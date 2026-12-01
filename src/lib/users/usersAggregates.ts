import { db } from "@/lib/db";
import {
  getCategoryGgrRate,
  isPublicIp,
  resolveIpBatch,
} from "./ipGeoAndDevice";

export interface UserSessionInfo {
  updatedAt: number;
  platform: string;
  ip?: string;
  location?: string;
  isp?: string;
  device?: string;
  userAgent?: string;
}

export async function fetchUserAggregates(userIds: string[]) {
  const sessionKeys = userIds.map((id) => `active_session:${id}`);
  const regDeviceKeys = userIds.map((id) => `USER_REG_DEVICE_${id}`);

  const [
    depositSums,
    withdrawSums,
    signinList,
    inviteList,
    spinSums,
    userBets,
    activeSessionRows,
    regDeviceRows,
  ] = await Promise.all([
    db.deposit.groupBy({
      by: ["userId"],
      where: { userId: { in: userIds }, status: "APPROVED" },
      _sum: { amount: true },
    }),
    db.withdraw.groupBy({
      by: ["userId"],
      where: { userId: { in: userIds }, status: "APPROVED" },
      _sum: { amount: true },
    }),
    db.claimedSigninReward
      .findMany({
        where: { userId: { in: userIds } },
        select: { userId: true, reward: { select: { prize: true } } },
      })
      .catch(() => []),
    db.claimedInvitationReward
      .findMany({
        where: { invitationBonus: { userId: { in: userIds } } },
        select: {
          invitationBonus: { select: { userId: true } },
          reward: { select: { prize: true } },
        },
      })
      .catch(() => []),
    db.luckyWheelSpin
      .groupBy({
        by: ["userId"],
        where: { userId: { in: userIds } },
        _sum: { prizeValue: true },
      })
      .catch(() => []),
    db.betHistory
      .findMany({
        where: { userId: { in: userIds } },
        select: {
          userId: true,
          gameName: true,
          gameUid: true,
          provider: true,
          category: true,
          betAmount: true,
          winAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.siteConfig
      .findMany({
        where: { key: { in: sessionKeys } },
        select: { key: true, value: true },
      })
      .catch(() => []),
    db.siteConfig
      .findMany({
        where: { key: { in: regDeviceKeys } },
        select: { key: true, value: true },
      })
      .catch(() => []),
  ]);

  const depositMap = new Map<string, number>();
  for (const d of depositSums) {
    depositMap.set(d.userId, Number(d._sum.amount ?? 0));
  }

  const withdrawMap = new Map<string, number>();
  for (const w of withdrawSums) {
    withdrawMap.set(w.userId, Number(w._sum.amount ?? 0));
  }

  const dailyBonusMap = new Map<string, number>();
  for (const r of signinList as any[]) {
    const uId = r.userId;
    dailyBonusMap.set(
      uId,
      (dailyBonusMap.get(uId) ?? 0) + Number(r.reward?.prize ?? 0)
    );
  }

  const referralBonusMap = new Map<string, number>();
  for (const r of inviteList as any[]) {
    const uId = r.invitationBonus?.userId;
    if (uId) {
      referralBonusMap.set(
        uId,
        (referralBonusMap.get(uId) ?? 0) + Number(r.reward?.prize ?? 0)
      );
    }
  }

  const spinBonusMap = new Map<string, number>();
  for (const s of spinSums as any[]) {
    spinBonusMap.set(s.userId, Number(s._sum?.prizeValue ?? 0));
  }

  const regDeviceMap = new Map<
    string,
    { ip?: string; userAgent?: string; registeredAt?: string }
  >();
  for (const row of regDeviceRows) {
    const uid = row.key.replace("USER_REG_DEVICE_", "");
    try {
      const parsed = JSON.parse(row.value);
      if (parsed) {
        regDeviceMap.set(uid, {
          ip: parsed.ip ? String(parsed.ip).replace(/^::ffff:/, "") : undefined,
          userAgent: parsed.userAgent,
          registeredAt: parsed.registeredAt,
        });
      }
    } catch {
      // ignore invalid json
    }
  }

  const sessionMap = new Map<string, UserSessionInfo>();
  const ipsNeedingGeo: string[] = [];

  for (const row of activeSessionRows) {
    const uid = row.key.replace("active_session:", "");
    try {
      const parsed = JSON.parse(row.value);
      if (parsed?.updatedAt) {
        const cleanIp = parsed.ip
          ? String(parsed.ip).replace(/^::ffff:/, "")
          : undefined;
        if (cleanIp && !parsed.location && isPublicIp(cleanIp)) {
          ipsNeedingGeo.push(cleanIp);
        }
        sessionMap.set(uid, {
          updatedAt: Number(parsed.updatedAt),
          platform: parsed.platform || "web",
          ip: cleanIp,
          location: parsed.location || undefined,
          isp: parsed.isp || undefined,
          device: parsed.device || undefined,
          userAgent: parsed.userAgent || undefined,
        });
      }
    } catch {
      // ignore invalid json
    }
  }

  for (const [, reg] of regDeviceMap) {
    if (reg.ip && isPublicIp(reg.ip)) ipsNeedingGeo.push(reg.ip);
  }

  const geoLookupMap = await resolveIpBatch(ipsNeedingGeo);

  const latestBetMap = new Map<string, { gameName: string; createdAt: Date }>();
  const userGgrFromBetsMap = new Map<string, number>();
  const userBetSumFromHistoryMap = new Map<string, number>();
  const userWinSumFromHistoryMap = new Map<string, number>();

  for (const bet of userBets) {
    const uid = bet.userId;
    if (!latestBetMap.has(uid)) {
      latestBetMap.set(uid, {
        gameName: bet.gameName || `Game #${bet.gameUid}`,
        createdAt: bet.createdAt,
      });
    }

    const bAmt = Number(bet.betAmount ?? 0);
    const wAmt = Number(bet.winAmount ?? 0);
    userBetSumFromHistoryMap.set(
      uid,
      (userBetSumFromHistoryMap.get(uid) ?? 0) + bAmt
    );
    userWinSumFromHistoryMap.set(
      uid,
      (userWinSumFromHistoryMap.get(uid) ?? 0) + wAmt
    );

    const netRoundLoss = bAmt - wAmt;
    const rate = getCategoryGgrRate(bet.category, bet.gameUid, bet.provider);
    userGgrFromBetsMap.set(
      uid,
      (userGgrFromBetsMap.get(uid) ?? 0) + netRoundLoss * rate
    );
  }

  return {
    depositMap,
    withdrawMap,
    dailyBonusMap,
    referralBonusMap,
    spinBonusMap,
    regDeviceMap,
    sessionMap,
    geoLookupMap,
    latestBetMap,
    userGgrFromBetsMap,
    userBetSumFromHistoryMap,
    userWinSumFromHistoryMap,
  };
}
