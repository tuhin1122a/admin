import { db } from "@/lib/db";
import { getBdtTodayStart } from "@/lib/bdtMonth";

export async function fetchLivePulseAndFeeds(options: {
  now: Date;
  last7Days: Date;
  monthDateWhere: any;
  baseDepositWhere: any;
  baseWithdrawWhere: any;
  baseBetWhere: any;
}) {
  const {
    now,
    last7Days,
    monthDateWhere,
    baseDepositWhere,
    baseWithdrawWhere,
    baseBetWhere,
  } = options;

  const todayStart = getBdtTodayStart(now);
  const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);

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
        where: { ...baseDepositWhere, status: "APPROVED", createdAt: { gte: todayStart } },
        _sum: { amount: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
    db.withdraw
      .aggregate({
        where: { ...baseWithdrawWhere, status: "APPROVED", createdAt: { gte: todayStart } },
        _sum: { amount: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
    db.deposit
      .aggregate({
        where: { ...baseDepositWhere, status: "PENDING", trxID: { not: null } },
        _sum: { amount: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { amount: 0 }, _count: { id: 0 } })),
    db.withdraw
      .aggregate({
        where: { ...baseWithdrawWhere, status: "PENDING" },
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
      .catch(() => ({ _sum: { betAmount: 0, winAmount: 0 }, _count: { id: 0 } })),
    db.betHistory
      .aggregate({
        where: { ...baseBetWhere, ...monthDateWhere },
        _sum: { betAmount: true, winAmount: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { betAmount: 0, winAmount: 0 }, _count: { id: 0 } })),
    db.betHistory
      .aggregate({
        where: { ...baseBetWhere, createdAt: { gte: last7Days } },
        _sum: { betAmount: true, winAmount: true },
        _count: { id: true },
      })
      .catch(() => ({ _sum: { betAmount: 0, winAmount: 0 }, _count: { id: 0 } })),
    db.deposit
      .aggregate({
        where: { ...baseDepositWhere, ...monthDateWhere, status: "APPROVED" },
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
        include: { user: { select: { id: true, phone: true, playerId: true } } },
      })
      .catch(() => []),
    db.deposit
      .findMany({
        where: { ...baseDepositWhere, ...monthDateWhere, trxID: { not: null } },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { user: { select: { id: true, phone: true, playerId: true } } },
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
    monthDepositBonus: Number(monthDepBonusAgg._sum.bonus ?? 0),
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
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);

  return { livePulse, topGames, recentBets, recentCashier };
}
