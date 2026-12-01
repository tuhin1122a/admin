import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";
import { getManualWithdrawIds } from "@/lib/manualAdjustments";
import {
  getBdtMonthRange,
  getBdtTodayStart,
  getCurrentBdtYearMonth,
  getRecentBdtMonths,
  toBdtDateStr,
} from "@/lib/bdtMonth";
import { Prisma } from "@prisma/client";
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
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;
    if (currentRole !== "ADMIN" && currentRole !== "SUBADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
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

    const manualWithdrawIds = await getManualWithdrawIds({
      subAdminId: isSubAdmin ? currentAdminId : null,
    });

    // Role-based scoping: sub-admin only sees their own players and their financial traffic
    const baseUserWhere: any = isSubAdmin ? { subAdminId: currentAdminId } : {};
    const baseDepositWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId } }
      : {};
    const baseWithdrawWhere: any = {
      ...(isSubAdmin ? { user: { subAdminId: currentAdminId } } : {}),
      ...(manualWithdrawIds.length > 0 ? { id: { notIn: manualWithdrawIds } } : {}),
    };

    const { searchParams } = new URL(req.url);

    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const monthParam = (searchParams.get("month") || "").trim();

    const startDate = startDateParam ? new Date(startDateParam) : null;
    const endDate = endDateParam ? new Date(endDateParam) : null;

    const now = new Date();
    const currentBdtYm = getCurrentBdtYearMonth(now);
    const isAllTimeMonth = monthParam.toUpperCase() === "ALL";
    const monthRange = isAllTimeMonth
      ? null
      : getBdtMonthRange(monthParam || currentBdtYm);

    const selectedMonthMeta = isAllTimeMonth
      ? {
          month: "ALL",
          label: "All Time (Lifetime)",
          shortLabel: "All Time",
          isCurrentMonth: false,
          isAllTime: true,
        }
      : {
          month: monthRange!.yearMonth,
          label: monthRange!.label,
          shortLabel: monthRange!.shortLabel,
          isCurrentMonth: monthRange!.yearMonth === currentBdtYm,
          isAllTime: false,
        };

    const monthDateWhere = monthRange
      ? { createdAt: { gte: monthRange.start, lte: monthRange.end } }
      : {};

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
      selectedMonth: await countUsers({
        ...baseUserWhere,
        ...monthDateWhere,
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
      selectedMonth: await countUsers({
        ...baseUserWhere,
        ...monthDateWhere,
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
      selectedMonth: await countUsers({
        ...baseUserWhere,
        ...monthDateWhere,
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
      selectedMonth: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        ...monthDateWhere,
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
      selectedMonth: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        ...monthDateWhere,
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
      selectedMonth: await sumAmount(db.withdraw, {
        ...baseWithdrawWhere,
        ...monthDateWhere,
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
      selectedMonth: await sumAmount(db.deposit, {
        ...baseDepositWhere,
        ...monthDateWhere,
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
      selectedMonth: totalRevenue.selectedMonth - payoutsIssued.selectedMonth,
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
    const todayStart = getBdtTodayStart(now);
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
      monthBetAgg,
      last7DaysBetAgg,
      monthDepBonusAgg,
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
          where: { ...baseBetWhere, ...monthDateWhere },
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
        })
        .catch(() => ({
          _sum: { betAmount: 0, winAmount: 0 },
          _count: { id: 0 },
        })),
      db.betHistory
        .aggregate({
          where: { ...baseBetWhere, createdAt: { gte: last7Days } },
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
        })
        .catch(() => ({
          _sum: { betAmount: 0, winAmount: 0 },
          _count: { id: 0 },
        })),
      db.deposit
        .aggregate({
          where: {
            ...baseDepositWhere,
            ...monthDateWhere,
            status: "APPROVED",
          },
          _sum: { bonus: true },
        })
        .catch(() => ({ _sum: { bonus: 0 } })),
      db.betHistory
        .aggregate({
          where: { ...baseBetWhere, createdAt: { gte: todayStart } },
          _sum: { betAmount: true, winAmount: true },
        })
        .catch(() => ({ _sum: { betAmount: 0, winAmount: 0 } })),
      db.betHistory
        .findMany({
          where: { ...baseBetWhere, ...monthDateWhere },
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            user: { select: { id: true, phone: true, playerId: true } },
          },
        })
        .catch(() => []),
      db.deposit
        .findMany({
          where: { ...baseDepositWhere, ...monthDateWhere, trxID: { not: null } },
          orderBy: { createdAt: "desc" },
          take: 6,
          include: {
            user: { select: { id: true, phone: true, playerId: true } },
          },
        })
        .catch(() => []),
      db.withdraw
        .findMany({
          where: { ...baseWithdrawWhere, ...monthDateWhere },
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
          where: { ...baseBetWhere, ...monthDateWhere },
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
    const monthBetsTurnover = Number(monthBetAgg._sum.betAmount ?? 0);
    const monthPlayerWins = Number(monthBetAgg._sum.winAmount ?? 0);
    const last7DaysBetsTurnover = Number(last7DaysBetAgg._sum.betAmount ?? 0);
    const last7DaysPlayerWins = Number(last7DaysBetAgg._sum.winAmount ?? 0);
    const monthDepositBonus = Number(monthDepBonusAgg._sum.bonus ?? 0);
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
      monthBetsTurnover,
      monthPlayerWins,
      monthHouseEdge: Number((monthBetsTurnover - monthPlayerWins).toFixed(2)),
      monthRoundsPlayed: Number(monthBetAgg._count.id ?? 0),
      last7DaysBetsTurnover,
      last7DaysPlayerWins,
      last7DaysHouseEdge: Number((last7DaysBetsTurnover - last7DaysPlayerWins).toFixed(2)),
      last7DaysRoundsPlayed: Number(last7DaysBetAgg._count.id ?? 0),
      monthDepositBonus,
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
    const paymentFilter = searchParams.get("payment-filter") || "selectedMonth";
    const year = searchParams.get("year");

    let fromDate: Date = new Date(0);
    let toDate: Date = new Date();
    let labels: string[] = [];

    if (paymentFilter === "selectedMonth" && monthRange) {
      fromDate = monthRange.start;
      toDate = monthRange.end;
      const days = eachDayOfInterval({ start: fromDate, end: toDate });
      labels = days.map((d) => format(d, "MMM dd"));
    } else if (paymentFilter === "7days") {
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

    const [deposits, withdraws] = await Promise.all([
      db.deposit.findMany({
        where: {
          ...baseDepositWhere,
          status: "APPROVED",
          createdAt: { gte: fromDate, lte: toDate },
        },
        select: { amount: true, createdAt: true },
      }),
      db.withdraw.findMany({
        where: {
          ...baseWithdrawWhere,
          status: "APPROVED",
          createdAt: { gte: fromDate, lte: toDate },
        },
        select: { amount: true, createdAt: true },
      }),
    ]);

    let totalDeposits = 0;
    let totalWithdraws = 0;
    const depositByBdtDate = new Map<string, number>();
    const withdrawByBdtDate = new Map<string, number>();

    for (const d of deposits) {
      const amt = Number(d.amount ?? 0);
      totalDeposits += amt;
      const key = toBdtDateStr(d.createdAt);
      depositByBdtDate.set(key, (depositByBdtDate.get(key) ?? 0) + amt);
    }

    for (const w of withdraws) {
      const amt = Number(w.amount ?? 0);
      totalWithdraws += amt;
      const key = toBdtDateStr(w.createdAt);
      withdrawByBdtDate.set(key, (withdrawByBdtDate.get(key) ?? 0) + amt);
    }

    const days: {
      date: string;
      deposits: number;
      withdraws: number;
      revenue: number;
    }[] = [];

    const dayCount =
      paymentFilter === "selectedMonth" && monthRange
        ? monthRange.daysInMonth
        : paymentFilter === "7days"
        ? 7
        : paymentFilter === "lastMonth"
        ? 30
        : paymentFilter === "year" && year
        ? 365
        : 0;

    const allDatesSet = new Set<string>([
      ...depositByBdtDate.keys(),
      ...withdrawByBdtDate.keys(),
    ]);

    const datesToUse =
      paymentFilter === "all" || (paymentFilter === "selectedMonth" && !monthRange)
        ? Array.from(allDatesSet).sort()
        : paymentFilter === "selectedMonth" && monthRange
        ? Array.from({ length: monthRange.daysInMonth }, (_, i) =>
            `${monthRange.yearMonth}-${String(i + 1).padStart(2, "0")}`
          )
        : Array.from({ length: dayCount }, (_, i) =>
            toBdtDateStr(subDays(toDate, dayCount - 1 - i))
          );

    for (const dateStr of datesToUse) {
      const depositTotal = Number((depositByBdtDate.get(dateStr) ?? 0).toFixed(2));
      const withdrawTotal = Number((withdrawByBdtDate.get(dateStr) ?? 0).toFixed(2));

      days.push({
        date: dateStr,
        deposits: depositTotal,
        withdraws: withdrawTotal,
        revenue: Number((depositTotal - withdrawTotal).toFixed(2)),
      });
    }

    // Monthly Performance Ledger (Last 6 BDT months in UTC+6)
    const recentMonths = getRecentBdtMonths(6, now);
    const ledgerStart = getBdtMonthRange(recentMonths[recentMonths.length - 1].value).start;
    const subAdminFilterSql =
      isSubAdmin && currentAdminId
        ? Prisma.sql`AND u."subAdminId" = ${currentAdminId}`
        : Prisma.empty;
    const userSubAdminSql =
      isSubAdmin && currentAdminId
        ? Prisma.sql`AND "subAdminId" = ${currentAdminId}`
        : Prisma.empty;

    const [depMonths, wdMonths, betMonths, userMonths] = await Promise.all([
      db.$queryRaw<
        Array<{ ym: string; deposits: number; deposit_bonus: number; dep_count: number }>
      >(
        Prisma.sql`
          SELECT to_char((d."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(d."amount"), 0)::float AS deposits,
                 COALESCE(SUM(d."bonus"), 0)::float AS deposit_bonus,
                 COUNT(*)::int AS dep_count
          FROM "Deposit" d
          JOIN "User" u ON d."userId" = u."id"
          WHERE d."status" = 'APPROVED'
            AND d."createdAt" >= ${ledgerStart}
            ${subAdminFilterSql}
          GROUP BY 1
        `
      ).catch(() => []),
      db.$queryRaw<Array<{ ym: string; withdraws: number; wd_count: number }>>(
        Prisma.sql`
          SELECT to_char((w."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(w."amount"), 0)::float AS withdraws,
                 COUNT(*)::int AS wd_count
          FROM "Withdraw" w
          JOIN "User" u ON w."userId" = u."id"
          WHERE w."status" = 'APPROVED'
            AND w."createdAt" >= ${ledgerStart}
            AND NOT EXISTS (
              SELECT 1 FROM "Notification" n
              WHERE (n."title" = 'Manual Withdrawal Processed' OR n."metadata"->>'type' = 'manual_withdraw')
                AND n."metadata"->>'withdrawId' = w."id"
            )
            ${subAdminFilterSql}
          GROUP BY 1
        `
      ).catch(() => []),
      db.$queryRaw<
        Array<{ ym: string; total_bet: number; total_win: number; rounds: number }>
      >(
        Prisma.sql`
          SELECT to_char((b."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(b."betAmount"), 0)::float AS total_bet,
                 COALESCE(SUM(b."winAmount"), 0)::float AS total_win,
                 COUNT(*)::int AS rounds
          FROM "BetHistory" b
          JOIN "User" u ON b."userId" = u."id"
          WHERE b."createdAt" >= ${ledgerStart}
            ${subAdminFilterSql}
          GROUP BY 1
        `
      ).catch(() => []),
      db.$queryRaw<Array<{ ym: string; new_users: number }>>(
        Prisma.sql`
          SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COUNT(*)::int AS new_users
          FROM "User"
          WHERE "createdAt" >= ${ledgerStart}
            ${userSubAdminSql}
          GROUP BY 1
        `
      ).catch(() => []),
    ]);

    const depMap = new Map(depMonths.map((r) => [r.ym, r]));
    const wdMap = new Map(wdMonths.map((r) => [r.ym, r]));
    const betMap = new Map(betMonths.map((r) => [r.ym, r]));
    const userMap = new Map(userMonths.map((r) => [r.ym, r]));

    const monthlyLedger = recentMonths.map((m) => {
      const d = depMap.get(m.value);
      const w = wdMap.get(m.value);
      const b = betMap.get(m.value);
      const u = userMap.get(m.value);
      const dep = Number(d?.deposits ?? 0);
      const wd = Number(w?.withdraws ?? 0);
      const tb = Number(b?.total_bet ?? 0);
      const tw = Number(b?.total_win ?? 0);
      return {
        month: m.value,
        label: m.shortLabel,
        isCurrent: m.isCurrent,
        deposits: dep,
        depositCount: Number(d?.dep_count ?? 0),
        depositBonus: Number(d?.deposit_bonus ?? 0),
        withdraws: wd,
        withdrawCount: Number(w?.wd_count ?? 0),
        netCash: Number((dep - wd).toFixed(2)),
        totalBet: tb,
        totalWin: tw,
        casinoGgr: Number((tb - tw).toFixed(2)),
        rounds: Number(b?.rounds ?? 0),
        newUsers: Number(u?.new_users ?? 0),
      };
    });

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
      selectedMonthMeta,
      monthlyLedger,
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
