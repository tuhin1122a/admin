import { db } from "@/lib/db";
import { getSoftApiConfig } from "@/lib/softapi";

export async function fetchLiveGgrBalance(): Promise<number | null> {
  try {
    const config = getSoftApiConfig();
    if (!config.token) return null;
    const res = await fetch(
      `${config.baseUrl}/ggr-balance?token=${encodeURIComponent(config.token)}`,
      { cache: "no-store", signal: AbortSignal.timeout(8000) }
    );
    const data = await res.json();
    if (Number(data?.code) === 0 && data?.data?.wallet !== undefined) {
      return Number(data.data.wallet);
    }
  } catch {
    // ignore
  }
  return null;
}

export function resolveStatementDateFilter(
  period: string,
  fromParam: string,
  toParam: string
) {
  let dateFrom: Date | undefined;
  let dateTo: Date | undefined;
  const now = new Date();

  if (fromParam) {
    const parsedFrom = new Date(fromParam);
    if (!isNaN(parsedFrom.getTime())) dateFrom = parsedFrom;
  }
  if (toParam) {
    const parsedTo = new Date(toParam);
    if (!isNaN(parsedTo.getTime())) {
      if (
        parsedTo.getHours() === 0 &&
        parsedTo.getMinutes() === 0 &&
        parsedTo.getSeconds() === 0
      ) {
        parsedTo.setHours(23, 59, 59, 999);
      }
      dateTo = parsedTo;
    }
  }

  if (!dateFrom && !dateTo) {
    if (period === "TODAY") {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === "YESTERDAY") {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      dateTo = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - 1,
        23,
        59,
        59,
        999
      );
    } else if (period === "7D") {
      dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "30D") {
      dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  if (!dateFrom && !dateTo) return undefined;
  return {
    ...(dateFrom && { gte: dateFrom }),
    ...(dateTo && { lte: dateTo }),
  };
}

export async function fetchStatementSources(
  createdAtFilter: { gte?: Date; lte?: Date } | undefined,
  userScopeWhere: Record<string, any>,
  isSubAdmin: boolean
) {
  const hasUserScope = Object.keys(userScopeWhere).length > 0;
  const userSelect = { id: true, phone: true, playerId: true, name: true };

  const [
    manualAndBonusNotifications,
    approvedDeposits,
    approvedWithdraws,
    claimedInviteRewards,
    luckyWheelSpins,
    liveGgrBalance,
    paymentWallets,
  ] = await Promise.all([
    db.notification.findMany({
      where: {
        ...(createdAtFilter && { createdAt: createdAtFilter }),
        ...(hasUserScope && { user: userScopeWhere }),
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
      include: { user: { select: userSelect } },
      orderBy: { createdAt: "desc" },
      take: 1500,
    }),
    db.deposit.findMany({
      where: {
        status: "APPROVED",
        ...(createdAtFilter && { createdAt: createdAtFilter }),
        ...(hasUserScope && { user: userScopeWhere }),
      },
      include: { user: { select: userSelect }, wallet: true },
      orderBy: { createdAt: "desc" },
      take: 1000,
    }),
    db.withdraw.findMany({
      where: {
        status: "APPROVED",
        ...(createdAtFilter && { createdAt: createdAtFilter }),
        ...(hasUserScope && { user: userScopeWhere }),
      },
      include: { user: { select: userSelect }, card: true },
      orderBy: { createdAt: "desc" },
      take: 1000,
    }),
    db.claimedInvitationReward
      .findMany({
        where: {
          ...(createdAtFilter && { createdAt: createdAtFilter }),
          ...(hasUserScope && { invitationBonus: { user: userScopeWhere } }),
        },
        include: {
          reward: true,
          invitationBonus: { include: { user: { select: userSelect } } },
        },
        orderBy: { createdAt: "desc" },
        take: 1000,
      })
      .catch(() => []),
    db.luckyWheelSpin
      .findMany({
        where: {
          prizeValue: { gt: 0 },
          ...(createdAtFilter && { createdAt: createdAtFilter }),
          ...(hasUserScope && { user: userScopeWhere }),
        },
        include: { user: { select: userSelect } },
        orderBy: { createdAt: "desc" },
        take: 1000,
      })
      .catch(() => []),
    isSubAdmin ? Promise.resolve(null) : fetchLiveGgrBalance(),
    db.paymentWallet.findMany(),
  ]);

  return {
    manualAndBonusNotifications,
    approvedDeposits,
    approvedWithdraws,
    claimedInviteRewards,
    luckyWheelSpins,
    liveGgrBalance,
    pwMap: new Map(paymentWallets.map((pw) => [pw.id, pw.walletName])),
  };
}
