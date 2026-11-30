import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";
import {
  endOfYear,
  startOfYear,
  subDays,
  format,
  eachDayOfInterval,
  eachMonthOfInterval,
} from "date-fns";
import { NextRequest, NextResponse } from "next/server";

// Count users with optional filters
const countUsers = async (where?: any) => {
  return db.user.count({ where });
};

// Sum amounts for models with optional filters
const sumAmount = async (model: any, where?: any) => {
  const result = await model.aggregate({
    _sum: { amount: true },
    where,
  });
  return Number(result._sum.amount ?? 0);
};

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentAdminId = session?.user?.id;
    const isSubAdmin = currentRole === "SUBADMIN";

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://rk444.site";

    let subAdminInfo = null;

    if (isSubAdmin && currentAdminId) {
      const [adminRecord, bankingCount, agentBalance] = await Promise.all([
        db.admin.findUnique({
          where: { id: currentAdminId },
        }),
        db.depositWallet.count({
          where: { subAdminId: currentAdminId },
        }),
        getSubAgentBalanceSummary(currentAdminId),
      ]);
      if (adminRecord) {
        const code =
          adminRecord.agentCode || `AGT${adminRecord.id.slice(-4).toUpperCase()}`;
        subAdminInfo = {
          isSubAdmin: true,
          agentCode: code,
          commissionRate: Number(adminRecord.commissionRate ?? 0),
          phone: adminRecord.phone || "",
          referralLink: `${siteUrl.replace(/\/+$/, "")}/register?agent=${code}`,
          commissionEarned: agentBalance.availableBalance,
          myBankingCount: bankingCount,
          availableBalance: agentBalance.availableBalance,
          allocatedCredit: agentBalance.allocatedCredit,
          totalDeductedForDeposits: agentBalance.totalDeductedForDeposits,
          totalAllPlayerBonuses: agentBalance.totalAllPlayerBonuses,
          totalReturnedFromWithdraws: agentBalance.totalReturnedFromWithdraws,
        };
      }
    }

    // Role-based scoping: sub-admin only sees their own players and their financial traffic
    const baseUserWhere: any = isSubAdmin ? { subAdminId: currentAdminId } : {};
    const baseDepositWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId } }
      : {};
    const baseWithdrawWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId } }
      : {};

    const { searchParams } = new URL(req.url);

    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");

    const startDate = startDateParam ? new Date(startDateParam) : null;
    const endDate = endDateParam ? new Date(endDateParam) : null;

    const now = new Date();
    const last7Days = subDays(now, 7);
    const last30Days = subDays(now, 30);

    // Stats
    const totalUsers = {
      last7Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last7Days },
      }),
      last30Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last30Days },
      }),
      allTime: await countUsers(baseUserWhere),
    };

    const activeUsers = {
      last7Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last7Days },
        isBanned: false,
      }),
      last30Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last30Days },
        isBanned: false,
      }),
      allTime: await countUsers({ ...baseUserWhere, isBanned: false }),
    };

    const bannedUsers = {
      last7Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last7Days },
        isBanned: true,
      }),
      last30Days: await countUsers({
        ...baseUserWhere,
        createdAt: { gte: last30Days },
        isBanned: true,
      }),
      allTime: await countUsers({ ...baseUserWhere, isBanned: true }),
    };

    const totalRevenue = {
      last7Days: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        createdAt: { gte: last7Days },
        status: "APPROVED",
      }),
      last30Days: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        createdAt: { gte: last30Days },
        status: "APPROVED",
      }),
      allTime: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        status: "APPROVED",
      }),
    };

    const payoutsIssued = {
      last7Days: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        createdAt: { gte: last7Days },
        status: "APPROVED",
      }),
      last30Days: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        createdAt: { gte: last30Days },
        status: "APPROVED",
      }),
      allTime: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        status: "APPROVED",
      }),
    };

    const pendingWithdrawals = {
      last7Days: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        createdAt: { gte: last7Days },
        status: "PENDING",
      }),
      last30Days: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        createdAt: { gte: last30Days },
        status: "PENDING",
      }),
      allTime: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        status: "PENDING",
      }),
    };

    const successDeposits = {
      last7Days: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        createdAt: { gte: last7Days },
        status: "APPROVED",
      }),
      last30Days: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        createdAt: { gte: last30Days },
        status: "APPROVED",
      }),
      allTime: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        status: "APPROVED",
      }),
    };

    const walletWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId, isBanned: false } }
      : { OR: [{ user: { isBanned: false } }, { user: null }] };

    const walletAgg = await db.wallet.aggregate({
      where: walletWhere,
      _sum: { balance: true },
    });
    const totalUserWalletBalance = Number(walletAgg._sum.balance ?? 0);
    const netAdminBalance = {
      last7Days: totalRevenue.last7Days - payoutsIssued.last7Days,
      last30Days: totalRevenue.last30Days - payoutsIssued.last30Days,
      allTime: totalRevenue.allTime - payoutsIssued.allTime,
    };

    // Sub-Admin uses prepaid credit balance instead of commission percentage
    if (subAdminInfo && subAdminInfo.availableBalance !== undefined) {
      subAdminInfo.commissionEarned = subAdminInfo.availableBalance;
    }

    // Recent transactions (latest 7)
    const recentTransactions = await db.deposit.findMany({
      where: baseDepositWhere,
      orderBy: { createdAt: "desc" },
      take: 7,
      include: { user: true },
    });

    // ── LIVE PULSE, CASINO BETTING METRICS, TOP GAMES & LIVE TICKERS ──
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
    const baseBetWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId } }
      : {};

    const [
      todayDepAgg,
      todayWdAgg,
      pendingDepAgg,
      pendingWdAgg,
      allBetAgg,
      todayBetAgg,
      recentBetRows,
      recentDepRows,
      recentWdRows,
      topGameGroups,
      livePlayersGroup,
    ] = await Promise.all([
      db.deposit
        .aggregate({
          where: {
            ...baseDepositWhere,
            status: "APPROVED",
            createdAt: { gte: todayStart },
          },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
      db.withdraw
        .aggregate({
          where: {
            ...baseWithdrawWhere,
            status: "APPROVED",
            createdAt: { gte: todayStart },
          },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
      db.deposit
        .aggregate({
          where: {
            ...baseDepositWhere,
            status: "PENDING",
            trxID: { not: null },
          },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
      db.withdraw
        .aggregate({
          where: {
            ...baseWithdrawWhere,
            status: "PENDING",
          },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
      db.betHistory
        .aggregate({
          where: baseBetWhere,
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
        })
        .catch(() => ({
          _sum: { betAmount: 0, winAmount: 0 },
          _count: { id: 0 },
        })),
      db.betHistory
        .aggregate({
          where: { ...baseBetWhere, createdAt: { gte: todayStart } },
          _sum: { betAmount: true, winAmount: true },
        })
        .catch(() => ({ _sum: { betAmount: 0, winAmount: 0 } })),
      db.betHistory
        .findMany({
          where: baseBetWhere,
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            user: { select: { id: true, phone: true, playerId: true } },
          },
        })
        .catch(() => []),
      db.deposit
        .findMany({
          where: { ...baseDepositWhere, trxID: { not: null } },
          orderBy: { createdAt: "desc" },
          take: 6,
          include: {
            user: { select: { id: true, phone: true, playerId: true } },
          },
        })
        .catch(() => []),
      db.withdraw
        .findMany({
          where: baseWithdrawWhere,
          orderBy: { createdAt: "desc" },
          take: 6,
          include: {
            user: { select: { id: true, phone: true, playerId: true } },
            card: true,
          },
        })
        .catch(() => []),
      db.betHistory
        .groupBy({
          by: ["gameName", "gameUid"],
          where: baseBetWhere,
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
          orderBy: { _sum: { betAmount: "desc" } },
          take: 6,
        })
        .catch(() => []),
      db.betHistory
        .groupBy({
          by: ["userId"],
          where: { ...baseBetWhere, createdAt: { gte: fifteenMinsAgo } },
        })
        .catch(() => []),
    ]);

    const todayDeposits = Number(todayDepAgg._sum.amount ?? 0);
    const todayWithdraws = Number(todayWdAgg._sum.amount ?? 0);
    const totalBetsTurnover = Number(allBetAgg._sum.betAmount ?? 0);
    const totalPlayerWins = Number(allBetAgg._sum.winAmount ?? 0);
    const todayBetsTurnover = Number(todayBetAgg._sum.betAmount ?? 0);
    const todayPlayerWins = Number(todayBetAgg._sum.winAmount ?? 0);

    const livePulse = {
      todayDeposits,
      todayDepositsCount: Number(todayDepAgg._count.id ?? 0),
      todayWithdraws,
      todayWithdrawsCount: Number(todayWdAgg._count.id ?? 0),
      todayNetCash: Number((todayDeposits - todayWithdraws).toFixed(2)),
      pendingDepositsCount: Number(pendingDepAgg._count.id ?? 0),
      pendingDepositsAmount: Number(pendingDepAgg._sum.amount ?? 0),
      pendingWithdrawsCount: Number(pendingWdAgg._count.id ?? 0),
      pendingWithdrawsAmount: Number(pendingWdAgg._sum.amount ?? 0),
      liveInGameCount: livePlayersGroup.length,
      totalBetsTurnover,
      totalPlayerWins,
      houseGamingEdge: Number((totalBetsTurnover - totalPlayerWins).toFixed(2)),
      totalRoundsPlayed: Number(allBetAgg._count.id ?? 0),
      todayBetsTurnover,
      todayPlayerWins,
      todayHouseEdge: Number((todayBetsTurnover - todayPlayerWins).toFixed(2)),
    };

    const topGames = (topGameGroups as any[]).map((g) => {
      const b = Number(g._sum?.betAmount ?? 0);
      const w = Number(g._sum?.winAmount ?? 0);
      return {
        gameName: g.gameName || `Game #${g.gameUid}`,
        gameUid: g.gameUid || "",
        rounds: Number(g._count?.id ?? 0),
        totalBet: b,
        totalWin: w,
        houseProfit: Number((b - w).toFixed(2)),
      };
    });

    const recentBets = recentBetRows.map((b) => ({
      id: b.id,
      playerPhone: b.user?.phone || b.memberAccount,
      playerId: b.user?.playerId || b.memberAccount,
      userId: b.userId,
      gameName: b.gameName || `Game #${b.gameUid}`,
      betAmount: Number(b.betAmount ?? 0),
      winAmount: Number(b.winAmount ?? 0),
      status: b.status,
      createdAt: b.createdAt.toISOString(),
    }));

    const recentCashier = [
      ...recentDepRows.map((d) => ({
        id: d.id,
        type: "DEPOSIT" as const,
        amount: Number(d.amount ?? 0),
        status: d.status,
        method: d.walletNumber || "Mobile Banking",
        trxId: d.trxID || d.trackingNumber || d.id.slice(-6),
        playerPhone: d.user?.phone || "Player",
        playerId: d.user?.playerId || "",
        userId: d.userId,
        createdAt: d.createdAt.toISOString(),
      })),
      ...recentWdRows.map((w) => ({
        id: w.id,
        type: "WITHDRAW" as const,
        amount: Number(w.amount ?? 0),
        status: w.status,
        method: w.card?.walletNumber || "Payout",
        trxId: `WD-${w.id.slice(-6).toUpperCase()}`,
        playerPhone: w.user?.phone || "Player",
        playerId: w.user?.playerId || "",
        userId: w.userId,
        createdAt: w.createdAt.toISOString(),
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 10);

    // Custom date filter data
    let filteredData = undefined;
    if (startDate && endDate) {
      filteredData = {
        totalUsers: await countUsers({
          ...baseUserWhere,
          createdAt: { gte: startDate, lte: endDate },
        }),
        activeUsers: await countUsers({
          ...baseUserWhere,
          createdAt: { gte: startDate, lte: endDate },
          isBanned: false,
        }),
        bannedUsers: await countUsers({
          ...baseUserWhere,
          createdAt: { gte: startDate, lte: endDate },
          isBanned: true,
        }),
        totalRevenue: await sumAmount(db.deposit, {
          ...baseDepositWhere,
          createdAt: { gte: startDate, lte: endDate },
          status: "APPROVED",
        }),
        payoutsIssued: await sumAmount(db.withdraw, {
          ...baseWithdrawWhere,
          createdAt: { gte: startDate, lte: endDate },
          status: "APPROVED",
        }),
        pendingWithdrawals: await sumAmount(db.withdraw, {
          ...baseWithdrawWhere,
          createdAt: { gte: startDate, lte: endDate },
          status: "PENDING",
        }),
        successDeposits: await sumAmount(db.deposit, {
          ...baseDepositWhere,
          createdAt: { gte: startDate, lte: endDate },
          status: "APPROVED",
        }),
      };
    }

    // deposit and withdraw chart
    const paymentFilter = searchParams.get("payment-filter") || "7days";
    const year = searchParams.get("year");

    let fromDate: Date = new Date(0);
    let toDate: Date = new Date();
    let labels: string[] = [];

    if (paymentFilter === "7days") {
      fromDate = subDays(toDate, 6);
      const days = eachDayOfInterval({ start: fromDate, end: toDate });
      labels = days.map((d) => format(d, "EEE"));
    } else if (paymentFilter === "lastMonth") {
      const today = new Date();
      toDate = subDays(today, 1);
      fromDate = subDays(toDate, 29);
      const days = eachDayOfInterval({ start: fromDate, end: toDate });
      labels = days.map((d) => format(d, "MMM dd"));
    } else if (paymentFilter === "year" && year) {
      fromDate = startOfYear(new Date(parseInt(year), 0));
      toDate = endOfYear(fromDate);
      const months = eachMonthOfInterval({ start: fromDate, end: toDate });
      labels = months.map((m) => format(m, "MMM"));
    } else {
      fromDate = new Date(0);
    }

    const deposits = await db.deposit.findMany({
      where: {
        ...baseDepositWhere,
        status: "APPROVED",
        createdAt: {
          gte: fromDate,
          lte: toDate,
        },
      },
    });

    const withdraws = await db.withdraw.findMany({
      where: {
        ...baseWithdrawWhere,
        status: "APPROVED",
        createdAt: {
          gte: fromDate,
          lte: toDate,
        },
      },
    });

    let totalDeposits = 0;
    let totalWithdraws = 0;
    const revenueMap: Record<string, number> = {};
    const getLabel = (date: Date) => {
      if (paymentFilter === "7days") return format(date, "EEE");
      if (paymentFilter === "lastMonth") return format(date, "MMM dd");
      if (paymentFilter === "year") return format(date, "MMM");
      return format(date, "yyyy-MM-dd");
    };

    for (const label of labels) {
      revenueMap[label] = 0;
    }

    deposits.forEach((d: any) => {
      const label = getLabel(d.createdAt);
      totalDeposits += d.amount.toNumber();
      if (revenueMap[label] !== undefined) {
        revenueMap[label] += d.amount.toNumber();
      }
    });

    withdraws.forEach((w: any) => {
      const label = getLabel(w.createdAt);
      totalWithdraws += w.amount.toNumber();
      if (revenueMap[label] !== undefined) {
        revenueMap[label] -= w.amount.toNumber();
      }
    });


    const days: {
      date: string;
      deposits: number;
      withdraws: number;
      revenue: number;
    }[] = [];

    const dayCount =
      paymentFilter === "7days"
        ? 7
        : paymentFilter === "lastMonth"
        ? 30
        : paymentFilter === "year" && year
        ? 365
        : 0; // 'all' will be calculated from data

    const allDatesSet = new Set<string>();

    // collect all unique dates in data for 'all'
    if (paymentFilter === "all") {
      deposits.forEach((d: any) =>
        allDatesSet.add(format(d.createdAt, "yyyy-MM-dd"))
      );
      withdraws.forEach((w: any) =>
        allDatesSet.add(format(w.createdAt, "yyyy-MM-dd"))
      );
    }

    const datesToUse =
      paymentFilter === "all"
        ? Array.from(allDatesSet).sort()
        : Array.from({ length: dayCount }, (_, i) =>
            format(subDays(toDate, dayCount - 1 - i), "yyyy-MM-dd")
          );

    for (const dateStr of datesToUse) {
      const dailyDeposits = deposits.filter(
        (d: any) => format(d.createdAt, "yyyy-MM-dd") === dateStr
      );
      const dailyWithdraws = withdraws.filter(
        (w: any) => format(w.createdAt, "yyyy-MM-dd") === dateStr
      );

      const depositTotal = dailyDeposits.reduce(
        (sum: any, d: any) => sum + d.amount.toNumber(),
        0
      );
      const withdrawTotal = dailyWithdraws.reduce(
        (sum: any, w: any) => sum + w.amount.toNumber(),
        0
      );

      days.push({
        date: dateStr,
        deposits: depositTotal,
        withdraws: withdrawTotal,
        revenue: depositTotal - withdrawTotal,
      });
    }

    // Final response
    return NextResponse.json({
      totalUsers,
      activeUsers,
      bannedUsers,
      totalRevenue,
      payoutsIssued,
      pendingWithdrawals,
      successDeposits,
      totalUserWalletBalance,
      netAdminBalance,
      subAdminInfo,
      livePulse,
      topGames,
      recentBets,
      recentCashier,
      recentTransactions,
      depositWithdraw: {
        filter: paymentFilter,
        from: fromDate,
        to: toDate,
        data: days,
      },
      revenue: totalDeposits - totalWithdraws,

      filteredData,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}
