import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { getManualWithdrawIds } from "@/lib/manualAdjustments";
import { getRecentCallbackLogs, toNumericUserId } from "@/lib/softapi";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role || "ADMIN";
    const currentAdminId = session.user.id;
    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      include: {
        wallet: true,
        bettingRecord: true,
        subAdmin: {
          select: {
            id: true,
            name: true,
            agentCode: true,
            phone: true,
          },
        },
        cardContainer: {
          include: {
            cards: {
              orderBy: { createdAt: "desc" },
            },
          },
        },
        invitedBy: {
          include: {
            user: {
              select: {
                id: true,
                playerId: true,
                phone: true,
                name: true,
              },
            },
          },
        },
        Invitation: {
          include: {
            referredUsers: {
              select: {
                id: true,
                playerId: true,
                phone: true,
                name: true,
                createdAt: true,
              },
              orderBy: { createdAt: "desc" },
              take: 50,
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (currentRole === "SUBADMIN" && user.subAdminId !== currentAdminId) {
      return NextResponse.json(
        { error: "Forbidden: You can only view your own assigned players" },
        { status: 403 }
      );
    }

    if (user.isBanned && user.wallet) {
      (user.wallet as any).balance = 0 as any;
    }

    // Fetch payment wallets map & manual withdraw IDs (to separate manual payouts from gateway withdraws)
    const [paymentWallets, manualWithdrawIds] = await Promise.all([
      db.paymentWallet.findMany().catch(() => []),
      getManualWithdrawIds({ userId: user.id }),
    ]);
    const pwMap = new Map(paymentWallets.map((pw) => [pw.id, pw.walletName]));
    const manualWithdrawIdSet = new Set(manualWithdrawIds);
    const gatewayWithdrawExclude =
      manualWithdrawIds.length > 0 ? { id: { notIn: manualWithdrawIds } } : {};

    // 1. Deposits and Withdraws aggregates (Gateway only; manual tracked separately)
    const [depositAgg, withdrawAgg, approvedDepositsWithBonus] = await Promise.all([
      db.deposit
        .aggregate({
          where: { userId: user.id, status: "APPROVED" },
          _sum: { amount: true, bonus: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: null, bonus: null }, _count: { id: 0 } })),
      db.withdraw
        .aggregate({
          where: { userId: user.id, status: "APPROVED", ...gatewayWithdrawExclude },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => ({ _sum: { amount: null }, _count: { id: 0 } })),
      db.deposit
        .count({
          where: { userId: user.id, status: "APPROVED", bonus: { gt: 0 } },
        })
        .catch(() => 0),
    ]);

    const totalDeposits = Number(depositAgg._sum.amount ?? 0);
    const totalDepositBonus = Number(depositAgg._sum.bonus ?? 0);
    const approvedDepositsCount = Number(depositAgg._count.id ?? 0);
    const totalWithdraws = Number(withdrawAgg._sum.amount ?? 0);
    const approvedWithdrawsCount = Number(withdrawAgg._count.id ?? 0);

    // 2. Last deposit & withdraw + pending counts (Gateway only)
    const [lastDepositRow, lastWithdrawRow, pendingDepositsCount, pendingWithdrawsCount] =
      await Promise.all([
        db.deposit
          .findFirst({
            where: { userId: user.id, status: "APPROVED" },
            select: { amount: true, createdAt: true },
            orderBy: { createdAt: "desc" },
          })
          .catch(() => null),
        db.withdraw
          .findFirst({
            where: { userId: user.id, status: "APPROVED", ...gatewayWithdrawExclude },
            select: { amount: true, createdAt: true },
            orderBy: { createdAt: "desc" },
          })
          .catch(() => null),
        db.deposit
          .count({ where: { userId: user.id, status: "PENDING" } })
          .catch(() => 0),
        db.withdraw
          .count({ where: { userId: user.id, status: "PENDING", ...gatewayWithdrawExclude } })
          .catch(() => 0),
      ]);

    const lastDeposits = Number(lastDepositRow?.amount ?? 0);
    const lastDepositAt = lastDepositRow?.createdAt
      ? lastDepositRow.createdAt.toISOString()
      : null;
    const lastWithdraws = Number(lastWithdrawRow?.amount ?? 0);
    const lastWithdrawAt = lastWithdrawRow?.createdAt
      ? lastWithdrawRow.createdAt.toISOString()
      : null;

    // 3. Recent deposits and withdraws (up to 30 each) with gateway details
    const [deposits, withdraws] = await Promise.all([
      db.deposit
        .findMany({
          where: { userId: user.id },
          include: { wallet: true },
          orderBy: { createdAt: "desc" },
          take: 30,
        })
        .catch(() => []),
      db.withdraw
        .findMany({
          where: { userId: user.id },
          include: { card: true },
          orderBy: { createdAt: "desc" },
          take: 30,
        })
        .catch(() => []),
    ]);

    const taggedDeposits = (deposits || []).map((d: any) => ({
      id: d.id,
      amount: Number(d.amount ?? 0),
      bonus: Number(d.bonus ?? 0),
      type: "deposit",
      status: d.status,
      trxID: d.trxID || null,
      senderNumber: d.senderNumber || null,
      walletNumber: d.walletNumber || null,
      walletName: d.wallet?.paymentWalletId
        ? pwMap.get(d.wallet.paymentWalletId) || "E-Wallet"
        : "E-Wallet",
      createdAt: d.createdAt,
    }));

    const taggedWithdraws = (withdraws || []).map((w: any) => ({
      id: w.id,
      amount: Number(w.amount ?? 0),
      bonus: 0,
      type: "withdraw",
      isManual: manualWithdrawIdSet.has(w.id),
      status: w.status,
      trxID: null,
      senderNumber: null,
      walletNumber: w.card?.walletNumber || null,
      walletName: w.card?.paymentWalletid
        ? pwMap.get(w.card.paymentWalletid) || "E-Wallet"
        : "E-Wallet",
      createdAt: w.createdAt,
    }));

    const latestTransactions = [...taggedDeposits, ...taggedWithdraws]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 40);

    // 4. Real Betting Statistics from database
    const totalBet = Number(user.bettingRecord?.totalBet ?? 0);
    const totalWin = Number(user.bettingRecord?.totalWin ?? 0);
    const totalLoss = Math.max(0, totalBet - totalWin);
    const winRate =
      totalBet > 0 ? Number(((totalWin / totalBet) * 100).toFixed(2)) : 0;
    const netGamingResult = totalWin - totalBet;

    // 5. Full 6-Category Bonus Tracking + Manual Balance Adjustments
    const [claimedSignin, claimedInvites, spinAgg, bonusAndManualNotifs] =
      await Promise.all([
        db.claimedSigninReward
          .findMany({
            where: { userId: user.id },
            include: { reward: true },
          })
          .catch(() => []),
        db.claimedInvitationReward
          .findMany({
            where: { invitationBonus: { userId: user.id } },
            include: { reward: true },
          })
          .catch(() => []),
        db.luckyWheelSpin
          .aggregate({
            where: { userId: user.id, prizeValue: { gt: 0 } },
            _sum: { prizeValue: true },
            _count: { id: true },
          })
          .catch(() => ({ _sum: { prizeValue: 0 }, _count: { id: 0 } })),
        db.notification
          .findMany({
            where: {
              userId: user.id,
              OR: [
                { title: "Balance Added" },
                { title: "Manual Withdrawal Processed" },
                { title: { startsWith: "Daily Check-in" } },
                { title: { startsWith: "Mission Reward" } },
                { title: { contains: "App Download" } },
                { title: "Referral Bonus Transfer" },
                { icon: "BONUS" },
              ],
            },
          })
          .catch(() => []),
      ]);

    let dailyBonus = (claimedSignin || []).reduce(
      (sum: number, r: any) => sum + Number(r.reward?.prize ?? 0),
      0
    );
    let dailyBonusCount = (claimedSignin || []).length;

    let referralBonus = (claimedInvites || []).reduce(
      (sum: number, r: any) => sum + Number(r.reward?.prize ?? 0),
      0
    );
    let referralBonusCount = (claimedInvites || []).length;

    let missionBonus = 0;
    let missionBonusCount = 0;

    let appDownloadBonus = 0;
    let appDownloadBonusCount = 0;

    let manualAdded = 0;
    let manualDeducted = 0;

    for (const notif of bonusAndManualNotifs || []) {
      const meta = (notif.metadata as Record<string, any>) || {};
      const mType = String(meta.type || "");

      if (notif.title === "Balance Added" || mType === "balance_added") {
        let amt = Number(meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (notif.description || "").match(/([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt > 0) manualAdded += amt;
      } else if (
        notif.title === "Manual Withdrawal Processed" ||
        mType === "manual_withdraw"
      ) {
        const amt = Number(meta.amount ?? 0);
        if (amt > 0) manualDeducted += amt;
      } else if (
        mType === "REFERRAL_COMMISSION_CLAIM" ||
        notif.title === "Referral Bonus Transfer"
      ) {
        let amt = Number(meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt > 0) {
          referralBonus += amt;
          referralBonusCount += 1;
        }
      } else if (
        mType === "SIGNIN_CLAIM" ||
        notif.title?.startsWith("Daily Check-in")
      ) {
        let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt > 0) {
          dailyBonus += amt;
          dailyBonusCount += 1;
        }
      } else if (
        mType === "MISSION_CLAIM" ||
        notif.title?.startsWith("Mission Reward")
      ) {
        let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt > 0) {
          missionBonus += amt;
          missionBonusCount += 1;
        }
      } else if (
        mType === "APP_DOWNLOAD_BONUS" ||
        notif.title?.includes("App Download")
      ) {
        let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt > 0) {
          appDownloadBonus += amt;
          appDownloadBonusCount += 1;
        }
      }
    }

    const totalSpinBonus = Number((spinAgg as any)?._sum?.prizeValue ?? 0);
    const spinBonusCount = Number((spinAgg as any)?._count?.id ?? 0);

    const totalBonuses =
      totalDepositBonus +
      dailyBonus +
      referralBonus +
      missionBonus +
      totalSpinBonus +
      appDownloadBonus;

    const currentWalletBalance = user.isBanned
      ? 0
      : Number(user.wallet?.balance ?? 0);
    const activeTurnOver = Number(user.wallet?.turnOver ?? 0);

    const bonusBreakdown = {
      depositBonus: totalDepositBonus,
      depositBonusCount: approvedDepositsWithBonus,
      dailyBonus,
      dailyBonusCount,
      referralBonus,
      referralBonusCount,
      missionBonus,
      missionBonusCount,
      spinBonus: totalSpinBonus,
      spinBonusCount,
      appDownloadBonus,
      appDownloadBonusCount,
      totalBonuses,
    };

    const balanceAudit = {
      currentBalance: currentWalletBalance,
      turnOver: activeTurnOver,
      totalDeposits,
      totalWithdraws,
      manualAdded,
      manualDeducted,
      totalBonuses,
      totalBet,
      totalWin,
      totalLoss,
      netGamingResult,
      estimatedInflow: totalDeposits + manualAdded + totalBonuses + totalWin,
      estimatedOutflow: totalWithdraws + totalBet,
    };

    // 6. Load database BetHistory for this user
    const dbBets = await db.betHistory
      .findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 100,
      })
      .catch(() => []);

    const seenSerials = new Set<string>();
    const betHistory: Array<Record<string, unknown>> = [];

    for (const row of dbBets || []) {
      seenSerials.add(row.serialNumber);
      const bAmt = Number(row.betAmount ?? 0);
      const wAmt = Number(row.winAmount ?? 0);
      const mult = bAmt > 0 ? Number((wAmt / bAmt).toFixed(2)) : 0;
      const status: "WIN" | "LOSS" | "REFUND" =
        row.status === "WIN" || row.status === "REFUND"
          ? (row.status as "WIN" | "REFUND")
          : wAmt > bAmt
          ? "WIN"
          : wAmt === bAmt && bAmt > 0
          ? "REFUND"
          : "LOSS";

      betHistory.push({
        serialNumber: row.serialNumber,
        gameUid: row.gameUid,
        gameName: row.gameName || `Game #${row.gameUid}`,
        gameRound: row.gameRound || "",
        betAmount: bAmt,
        winAmount: wAmt,
        multiplier: mult,
        creditAmount: Number(row.creditAmount ?? 0),
        status,
        freeSpinBonus: row.freeSpinBonus || undefined,
        createdAt: row.createdAt,
      });
    }

    // 7. SoftAPI recent callback logs
    let allLogs: any[] = [];
    try {
      allLogs = getRecentCallbackLogs();
    } catch {
      allLogs = [];
    }

    const numericUserId = toNumericUserId(user.playerId || user.id);
    const userLogs = (allLogs || []).filter((l) => {
      if (seenSerials.has(l.serial_number)) return false;
      const acc = String(l.member_account).trim();
      return (
        acc === user.playerId ||
        acc === user.id ||
        acc === user.phone ||
        acc === String(numericUserId)
      );
    });

    for (const l of userLogs) {
      const bAmt = Number(l.bet_amount ?? 0);
      const wAmt = Number(l.win_amount ?? 0);
      const mult = bAmt > 0 ? Number((wAmt / bAmt).toFixed(2)) : 0;
      let status: "WIN" | "LOSS" | "REFUND" = "LOSS";
      if (wAmt > bAmt) status = "WIN";
      else if (wAmt === bAmt && bAmt > 0) status = "REFUND";

      betHistory.push({
        serialNumber: l.serial_number,
        gameUid: l.game_uid,
        gameName: l.game_name || `Game #${l.game_uid}`,
        gameRound: l.game_round,
        betAmount: bAmt,
        winAmount: wAmt,
        multiplier: mult,
        creditAmount: Number(l.credit_amount ?? 0),
        status,
        freeSpinBonus: l.free_spin_bonus,
        createdAt: l.receivedAt || l.timestamp,
      });
    }

    // 8. Live Active Session / Device / Location
    const [activeSessRow, regDeviceRow] = await Promise.all([
      db.siteConfig
        .findUnique({ where: { key: `active_session:${user.id}` } })
        .catch(() => null),
      db.siteConfig
        .findUnique({ where: { key: `USER_REG_DEVICE_${user.id}` } })
        .catch(() => null),
    ]);

    let activeSessData: any = null;
    let regDeviceData: any = null;
    try {
      if (activeSessRow?.value) activeSessData = JSON.parse(activeSessRow.value);
    } catch {}
    try {
      if (regDeviceRow?.value) regDeviceData = JSON.parse(regDeviceRow.value);
    } catch {}

    const rawIp = String(activeSessData?.ip || regDeviceData?.ip || "").replace(
      /^::ffff:/,
      ""
    );
    let resolvedLocation = activeSessData?.location || undefined;
    let resolvedIsp = activeSessData?.isp || undefined;

    if (
      rawIp &&
      !resolvedLocation &&
      rawIp !== "unknown" &&
      rawIp !== "127.0.0.1" &&
      !rawIp.startsWith("192.168.") &&
      !rawIp.startsWith("10.")
    ) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1800);
        const geoRes = await fetch(
          `http://ip-api.com/json/${encodeURIComponent(rawIp)}?fields=status,country,regionName,city,isp`,
          { signal: controller.signal }
        );
        clearTimeout(timer);
        if (geoRes.ok) {
          const geoJson = await geoRes.json();
          if (geoJson?.status === "success") {
            const city = geoJson.city || geoJson.regionName || "";
            const country = geoJson.country || "";
            resolvedLocation =
              [city, country].filter(Boolean).join(", ") || country || undefined;
            resolvedIsp = geoJson.isp || undefined;
          }
        }
      } catch {}
    }

    const latestBetRow = dbBets[0];
    const betTimeMs = latestBetRow
      ? new Date(latestBetRow.createdAt).getTime()
      : 0;
    const sessTimeMs = Number(activeSessData?.updatedAt ?? 0);
    const latestActivityMs = Math.max(betTimeMs, sessTimeMs);
    const nowMs = Date.now();
    const isPlaying = betTimeMs >= nowMs - 15 * 60 * 1000;
    const isOnline =
      isPlaying ||
      sessTimeMs >= nowMs - 30 * 60 * 1000 ||
      betTimeMs >= nowMs - 30 * 60 * 1000;

    const ua = String(
      activeSessData?.userAgent || regDeviceData?.userAgent || ""
    ).toLowerCase();
    const platform =
      activeSessData?.platform ||
      (ua && /okhttp|dart|reactnative|capacitor|wv\)/i.test(ua) ? "app" : "web");
    const device =
      activeSessData?.device ||
      (platform === "app"
        ? ua.includes("iphone") || ua.includes("ios")
          ? "iOS App"
          : "Android APK"
        : ua.includes("android")
        ? "Android Web"
        : ua.includes("iphone") || ua.includes("ipad")
        ? "iPhone Web"
        : ua.includes("windows")
        ? "Windows PC"
        : "Web Browser");

    const gameStatus = {
      isPlaying,
      isOnline,
      platform,
      device,
      ip: rawIp || undefined,
      location: resolvedLocation,
      isp: resolvedIsp,
      lastGameName: latestBetRow
        ? latestBetRow.gameName || `Game #${latestBetRow.gameUid}`
        : undefined,
      lastActiveAt:
        latestActivityMs > 0
          ? new Date(latestActivityMs).toISOString()
          : undefined,
    };

    let rawSessions: any[] = [];
    try {
      if ((db as any).gameSession) {
        rawSessions = await (db as any).gameSession.findMany({
          where: { userId: id },
          orderBy: { startedAt: "desc" },
          take: 50,
        });
      }
    } catch (sessionErr: any) {
      console.warn("GameSession table query skipped:", sessionErr?.message);
      rawSessions = [];
    }

    const gameSessions = (rawSessions || []).map((s: any) => ({
      id: s.id,
      userId: s.userId,
      gameUid: s.gameUid,
      gameName: s.gameName,
      provider: s.provider || null,
      startBalance: Number(s.startBalance ?? 0),
      endBalance:
        s.endBalance !== null && s.endBalance !== undefined
          ? Number(s.endBalance)
          : null,
      netProfit:
        s.netProfit !== null && s.netProfit !== undefined
          ? Number(s.netProfit)
          : null,
      totalBet: Number(s.totalBet ?? 0),
      totalWin: Number(s.totalWin ?? 0),
      roundsCount: Number(s.roundsCount ?? 0),
      // A session with no new rounds for 15+ minutes is effectively finished
      status:
        (s.status || "COMPLETED") === "ACTIVE" &&
        s.updatedAt &&
        new Date(s.updatedAt).getTime() < Date.now() - 15 * 60 * 1000
          ? "COMPLETED"
          : s.status || "COMPLETED",
      startedAt: s.startedAt
        ? new Date(s.startedAt).toISOString()
        : new Date().toISOString(),
      endedAt: s.endedAt ? new Date(s.endedAt).toISOString() : null,
    }));

    // 9. Bound Withdrawal Cards & Referrals
    const boundCards = {
      hasTransactionPin: Boolean(
        user.withdrawPassword || user.cardContainer?.password
      ),
      ownerName: user.cardContainer?.ownerName || null,
      cards: (user.cardContainer?.cards || []).map((c: any) => ({
        id: c.id,
        walletNumber: c.walletNumber,
        cardNumber: c.cardNumber,
        paymentWalletId: c.paymentWalletid,
        walletName: pwMap.get(c.paymentWalletid) || "E-Wallet",
        isActive: Boolean(c.isActive),
        createdAt: c.createdAt
          ? new Date(c.createdAt).toISOString()
          : new Date().toISOString(),
      })),
    };

    const referrer = user.invitedBy?.user
      ? {
          id: user.invitedBy.user.id,
          playerId: user.invitedBy.user.playerId,
          phone: user.invitedBy.user.phone,
          name: user.invitedBy.user.name,
        }
      : null;

    const referredUsers = (user.Invitation?.referredUsers || []).map(
      (ru: any) => ({
        id: ru.id,
        playerId: ru.playerId,
        phone: ru.phone,
        name: ru.name,
        createdAt: ru.createdAt
          ? new Date(ru.createdAt).toISOString()
          : new Date().toISOString(),
      })
    );

    // 10. Game-by-Game Win/Loss Breakdown (tracks where Deposit OR Bonus funds were won/lost)
    const [gameAllGroups, gameWinGroups] = await Promise.all([
      db.betHistory
        .groupBy({
          by: ["gameUid", "gameName"],
          where: { userId: user.id },
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
          _max: { createdAt: true },
          _min: { provider: true },
        })
        .catch(() => []),
      db.betHistory
        .groupBy({
          by: ["gameUid"],
          where: { userId: user.id, status: "WIN" },
          _count: { id: true },
        })
        .catch(() => []),
    ]);

    const winCountByUid = new Map<string, number>(
      (gameWinGroups as any[]).map((g) => [String(g.gameUid), Number(g._count?.id ?? 0)])
    );

    const gameBreakdown = (gameAllGroups as any[])
      .map((g) => {
        const rounds = Number(g._count?.id ?? 0);
        const winRounds = winCountByUid.get(String(g.gameUid)) ?? 0;
        const tBet = Number(g._sum?.betAmount ?? 0);
        const tWin = Number(g._sum?.winAmount ?? 0);
        return {
          gameUid: String(g.gameUid),
          gameName: String(g.gameName || `Game #${g.gameUid}`),
          provider: g._min?.provider ? String(g._min.provider) : null,
          rounds,
          winRounds,
          lossRounds: Math.max(0, rounds - winRounds),
          totalBet: tBet,
          totalWin: tWin,
          playerNet: Number((tWin - tBet).toFixed(2)),
          lastPlayedAt: g._max?.createdAt
            ? new Date(g._max.createdAt).toISOString()
            : new Date().toISOString(),
        };
      })
      .sort((a, b) => a.playerNet - b.playerNet); // Biggest losses first

    return NextResponse.json({
      success: true,
      currentRole,
      user,
      referrer,
      referredUsers,
      boundCards,
      financialOverview: {
        totalDeposits,
        totalWithdraws,
        lastDeposits,
        lastDepositAt,
        lastWithdraws,
        lastWithdrawAt,
        approvedDepositsCount,
        approvedWithdrawsCount,
        pendingDepositsCount,
        pendingWithdrawsCount,
      },
      bettingStatistics: {
        totalBet,
        totalWin,
        totalLosss: totalLoss,
        winRate,
      },
      bonusBreakdown,
      balanceAudit,
      gameBreakdown,
      gameSessions,
      gameStatus,
      latestTransactions,
      betHistory,
    });
  } catch (error: any) {
    console.error("CRITICAL ERROR in GET /api/users/[id]:", error);
    return NextResponse.json(
      {
        error: error?.message || INTERNAL_SERVER_ERROR,
      },
      { status: 500 }
    );
  }
};

export const PUT = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    const targetUser = await db.user.findUnique({
      where: { id },
      include: { cardContainer: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (currentRole === "SUBADMIN" && targetUser.subAdminId !== currentAdminId) {
      return NextResponse.json(
        { error: "Forbidden: You can only manage your own assigned players" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { signinBonus, turnOver, action, cardId, walletNumber } = body;

    // 1. Update First Deposit Bonus Flag
    if (typeof signinBonus === "boolean") {
      const updatedWallet = await db.wallet.update({
        where: { userId: id },
        data: { signinBonus },
      });
      return NextResponse.json({ success: true, wallet: updatedWallet });
    }

    // 2. Update or Reset Required Wagering Turnover
    if (typeof turnOver === "number" && !isNaN(turnOver) && turnOver >= 0) {
      const updatedWallet = await db.wallet.update({
        where: { userId: id },
        data: { turnOver },
      });
      return NextResponse.json({ success: true, wallet: updatedWallet });
    }

    // 3. Edit a Bound Withdrawal Card Number
    if (action === "UPDATE_CARD" && cardId && walletNumber) {
      const card = await db.card.findFirst({
        where: {
          id: String(cardId),
          containerId: targetUser.cardContainer?.id || "__none__",
        },
      });
      if (!card) {
        return NextResponse.json(
          { error: "Bound withdrawal card not found for this player" },
          { status: 404 }
        );
      }
      const cleaned = String(walletNumber).trim();
      if (cleaned.length < 10) {
        return NextResponse.json(
          { error: "Please enter a valid 11-digit wallet number" },
          { status: 400 }
        );
      }
      const updatedCard = await db.card.update({
        where: { id: card.id },
        data: { walletNumber: cleaned },
      });
      return NextResponse.json({ success: true, card: updatedCard });
    }

    // 4. Delete / Unbind a Bound Withdrawal Card
    if (action === "DELETE_CARD" && cardId) {
      const card = await db.card.findFirst({
        where: {
          id: String(cardId),
          containerId: targetUser.cardContainer?.id || "__none__",
        },
      });
      if (!card) {
        return NextResponse.json(
          { error: "Bound withdrawal card not found for this player" },
          { status: 404 }
        );
      }
      const linkedWithdraws = await db.withdraw.count({
        where: { cardId: card.id },
      });
      if (linkedWithdraws > 0) {
        // Delete linked historical withdraws or detach if needed; to preserve withdraw history, toggle isActive or delete if none pending
        const pendingLinked = await db.withdraw.count({
          where: { cardId: card.id, status: "PENDING" },
        });
        if (pendingLinked > 0) {
          return NextResponse.json(
            {
              error:
                "This wallet has a PENDING withdrawal request. Reject or approve it first before removing the wallet.",
            },
            { status: 400 }
          );
        }
        await db.withdraw.deleteMany({ where: { cardId: card.id } });
      }
      await db.card.delete({ where: { id: card.id } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  } catch (error: any) {
    console.error("PUT /api/users/[id] error:", error);
    return NextResponse.json(
      { error: error?.message || INTERNAL_SERVER_ERROR },
      { status: 500 }
    );
  }
};
