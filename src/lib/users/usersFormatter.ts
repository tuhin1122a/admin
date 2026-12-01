import { parseDeviceLabel } from "./ipGeoAndDevice";
import type { fetchUserAggregates } from "./usersAggregates";

type Aggregates = Awaited<ReturnType<typeof fetchUserAggregates>>;

export function formatUsersAndSummary(
  rawUsers: any[],
  agg: Aggregates,
  currentRole?: string
) {
  const nowMs = Date.now();
  const fifteenMinutesAgo = nowMs - 15 * 60 * 1000;
  const thirtyMinutesAgo = nowMs - 30 * 60 * 1000;
  const twentyFourHoursAgo = nowMs - 24 * 60 * 60 * 1000;

  const formattedUsers = rawUsers.map((user) => {
    const balance = user.isBanned ? 0 : Number(user.wallet?.balance ?? 0);
    const currency = user.wallet?.currency || "BDT";
    const turnOver = Number(user.wallet?.turnOver ?? 0);

    const recordBet = Number(user.bettingRecord?.totalBet ?? 0);
    const recordWin = Number(user.bettingRecord?.totalWin ?? 0);
    const historyBet = agg.userBetSumFromHistoryMap.get(user.id) ?? 0;
    const historyWin = agg.userWinSumFromHistoryMap.get(user.id) ?? 0;

    const totalBet = Math.max(recordBet, historyBet);
    const totalWin = Math.max(recordWin, historyWin);
    const winRate =
      totalBet > 0 ? Number(((totalWin / totalBet) * 100).toFixed(2)) : 0;
    const playerNetLoss = Number(Math.max(0, totalBet - totalWin).toFixed(2));

    const netGgrFromHistory = Math.max(
      0,
      agg.userGgrFromBetsMap.get(user.id) ?? 0
    );
    const fallbackGgr = playerNetLoss * 0.06;
    const ggrDeducted =
      currentRole === "SUBADMIN"
        ? 0
        : Number(
            (historyBet > 0 ? netGgrFromHistory : fallbackGgr).toFixed(2)
          );

    const totalDeposit = agg.depositMap.get(user.id) ?? 0;
    const totalWithdraw = agg.withdrawMap.get(user.id) ?? 0;
    const netProfit = totalDeposit - totalWithdraw;

    const dailyBonus = agg.dailyBonusMap.get(user.id) ?? 0;
    const referralBonus = agg.referralBonusMap.get(user.id) ?? 0;
    const spinBonus = agg.spinBonusMap.get(user.id) ?? 0;
    const totalBonuses = dailyBonus + referralBonus + spinBonus;

    const latestBet = agg.latestBetMap.get(user.id);
    const activeSess = agg.sessionMap.get(user.id);
    const regDevice = agg.regDeviceMap.get(user.id);

    const betTimeMs = latestBet ? new Date(latestBet.createdAt).getTime() : 0;
    const sessTimeMs = activeSess?.updatedAt ?? 0;
    const latestActivityMs = Math.max(betTimeMs, sessTimeMs);

    const isPlaying = betTimeMs >= fifteenMinutesAgo;
    const isOnline =
      isPlaying ||
      sessTimeMs >= thirtyMinutesAgo ||
      betTimeMs >= thirtyMinutesAgo;
    const lastGameName = latestBet?.gameName;
    const lastActiveAt =
      latestActivityMs > 0
        ? new Date(latestActivityMs).toISOString()
        : undefined;

    const userAgent = activeSess?.userAgent || regDevice?.userAgent;
    const detectedPlatform =
      activeSess?.platform ||
      (userAgent && /okhttp|dart|reactnative|capacitor|wv\)/i.test(userAgent)
        ? "app"
        : "web");
    const ip = activeSess?.ip || regDevice?.ip;
    const resolvedGeo = ip ? agg.geoLookupMap.get(ip) : undefined;
    const location = activeSess?.location || resolvedGeo?.location;
    const isp = activeSess?.isp || resolvedGeo?.isp;
    const device =
      activeSess?.device || parseDeviceLabel(userAgent, detectedPlatform);

    return {
      id: user.id,
      playerId: user.playerId,
      phone: user.phone,
      isBanned: user.isBanned,
      canDeposit: user.canDeposit ?? true,
      canWithdraw: user.canWithdraw ?? true,
      canPlayGame: user.canPlayGame ?? true,
      canClaimBonus: user.canClaimBonus ?? true,
      createdAt: user.createdAt,
      wallet: { balance, currency, turnOver },
      bettingRecord: {
        totalBet,
        totalWin,
        winRate,
        playerNetLoss,
        ggrDeducted,
      },
      financials: { totalDeposit, totalWithdraw, netProfit },
      bonuses: { dailyBonus, referralBonus, spinBonus, totalBonuses },
      gameStatus: {
        isPlaying,
        isOnline,
        platform: detectedPlatform,
        device,
        ip,
        location,
        isp,
        lastGameName,
        lastActiveAt,
      },
      subAdmin: user.subAdmin
        ? {
            id: user.subAdmin.id,
            name: user.subAdmin.name,
            agentCode: user.subAdmin.agentCode,
          }
        : null,
    };
  });

  let livePlayingCount = 0;
  let onlineNowCount = 0;
  let activeTodayCount = 0;
  let appActiveCount = 0;
  let webActiveCount = 0;
  let totalPlayerNetLoss = 0;
  let totalGgrDeducted = 0;

  for (const u of formattedUsers) {
    totalPlayerNetLoss += u.bettingRecord.playerNetLoss ?? 0;
    totalGgrDeducted += u.bettingRecord.ggrDeducted ?? 0;
    if (u.gameStatus.isPlaying) livePlayingCount++;
    if (u.gameStatus.isOnline) onlineNowCount++;
    const isActiveUser =
      u.gameStatus.isOnline || Boolean(u.gameStatus.lastActiveAt);
    if (isActiveUser) {
      if (u.gameStatus.platform === "app") appActiveCount++;
      else webActiveCount++;
    }
    if (
      u.gameStatus.lastActiveAt &&
      new Date(u.gameStatus.lastActiveAt).getTime() >= twentyFourHoursAgo
    ) {
      activeTodayCount++;
    }
  }

  return {
    formattedUsers,
    twentyFourHoursAgo,
    summary: {
      livePlayingCount,
      onlineNowCount,
      activeTodayCount,
      appActiveCount,
      webActiveCount,
      isSubAdmin: currentRole === "SUBADMIN",
      totalPlayerNetLoss: Number(totalPlayerNetLoss.toFixed(2)),
      totalGgrDeducted:
        currentRole === "SUBADMIN" ? 0 : Number(totalGgrDeducted.toFixed(2)),
    },
  };
}

export function applyActivityFilter<T extends {
  gameStatus: { isPlaying: boolean; isOnline: boolean; lastActiveAt?: string };
  bettingRecord: { ggrDeducted: number; totalBet: number };
}>(users: T[], status: string, twentyFourHoursAgo: number): T[] {
  const sortByLastActive = (list: T[]) =>
    list.sort((a, b) => {
      const tA = a.gameStatus.lastActiveAt
        ? new Date(a.gameStatus.lastActiveAt).getTime()
        : 0;
      const tB = b.gameStatus.lastActiveAt
        ? new Date(b.gameStatus.lastActiveAt).getTime()
        : 0;
      return tB - tA;
    });

  if (status === "playing") {
    return users.filter((u) => u.gameStatus.isPlaying);
  }
  if (status === "active") {
    return sortByLastActive(
      users.filter((u) => u.gameStatus.isOnline || Boolean(u.gameStatus.lastActiveAt))
    );
  }
  if (status === "today") {
    return sortByLastActive(
      users.filter(
        (u) =>
          u.gameStatus.lastActiveAt &&
          new Date(u.gameStatus.lastActiveAt).getTime() >= twentyFourHoursAgo
      )
    );
  }
  if (status === "top_ggr") {
    return users
      .filter(
        (u) =>
          (u.bettingRecord.ggrDeducted ?? 0) > 0 || u.bettingRecord.totalBet > 0
      )
      .sort(
        (a, b) =>
          (b.bettingRecord.ggrDeducted ?? 0) -
          (a.bettingRecord.ggrDeducted ?? 0)
      );
  }
  return users;
}
