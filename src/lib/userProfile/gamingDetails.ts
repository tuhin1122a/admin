import { db } from "@/lib/db";
import { getRecentCallbackLogs, toNumericUserId } from "@/lib/softapi";

export async function fetchUserGamingDetails(options: {
  userId: string;
  playerId: string;
  phone: string;
}) {
  const { userId, playerId, phone } = options;

  const [dbBets, activeSessRow, regDeviceRow, rawSessions, gameAllGroups, gameWinGroups] =
    await Promise.all([
      db.betHistory.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 }).catch(() => []),
      db.siteConfig.findUnique({ where: { key: `active_session:${userId}` } }).catch(() => null),
      db.siteConfig.findUnique({ where: { key: `USER_REG_DEVICE_${userId}` } }).catch(() => null),
      (db as any).gameSession
        ? (db as any).gameSession.findMany({ where: { userId }, orderBy: { startedAt: "desc" }, take: 50 }).catch(() => [])
        : Promise.resolve([]),
      db.betHistory
        .groupBy({
          by: ["gameUid", "gameName"],
          where: { userId },
          _sum: { betAmount: true, winAmount: true },
          _count: { id: true },
          _max: { createdAt: true },
          _min: { provider: true },
        })
        .catch(() => []),
      db.betHistory
        .groupBy({ by: ["gameUid"], where: { userId, status: "WIN" }, _count: { id: true } })
        .catch(() => []),
    ]);

  const seenSerials = new Set<string>();
  const betHistory: Array<Record<string, unknown>> = [];

  for (const row of dbBets || []) {
    seenSerials.add(row.serialNumber);
    const bAmt = Number(row.betAmount ?? 0);
    const wAmt = Number(row.winAmount ?? 0);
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
      multiplier: bAmt > 0 ? Number((wAmt / bAmt).toFixed(2)) : 0,
      creditAmount: Number(row.creditAmount ?? 0),
      status,
      freeSpinBonus: row.freeSpinBonus || undefined,
      createdAt: row.createdAt,
    });
  }

  let allLogs: any[] = [];
  try {
    allLogs = getRecentCallbackLogs();
  } catch {
    allLogs = [];
  }

  const numericUserId = toNumericUserId(playerId || userId);
  for (const l of allLogs || []) {
    if (seenSerials.has(l.serial_number)) continue;
    const acc = String(l.member_account).trim();
    if (acc !== playerId && acc !== userId && acc !== phone && acc !== String(numericUserId)) continue;
    const bAmt = Number(l.bet_amount ?? 0);
    const wAmt = Number(l.win_amount ?? 0);
    const status: "WIN" | "LOSS" | "REFUND" = wAmt > bAmt ? "WIN" : wAmt === bAmt && bAmt > 0 ? "REFUND" : "LOSS";
    betHistory.push({
      serialNumber: l.serial_number,
      gameUid: l.game_uid,
      gameName: l.game_name || `Game #${l.game_uid}`,
      gameRound: l.game_round,
      betAmount: bAmt,
      winAmount: wAmt,
      multiplier: bAmt > 0 ? Number((wAmt / bAmt).toFixed(2)) : 0,
      creditAmount: Number(l.credit_amount ?? 0),
      status,
      freeSpinBonus: l.free_spin_bonus,
      createdAt: l.receivedAt || l.timestamp,
    });
  }

  let activeSessData: any = null;
  let regDeviceData: any = null;
  try { if (activeSessRow?.value) activeSessData = JSON.parse(activeSessRow.value); } catch {}
  try { if (regDeviceRow?.value) regDeviceData = JSON.parse(regDeviceRow.value); } catch {}

  const rawIp = String(activeSessData?.ip || regDeviceData?.ip || "").replace(/^::ffff:/, "");
  let resolvedLocation = activeSessData?.location || undefined;
  let resolvedIsp = activeSessData?.isp || undefined;

  if (rawIp && !resolvedLocation && rawIp !== "unknown" && rawIp !== "127.0.0.1" && !rawIp.startsWith("192.168.") && !rawIp.startsWith("10.")) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const geoRes = await fetch(`http://ip-api.com/json/${encodeURIComponent(rawIp)}?fields=status,country,regionName,city,isp`, { signal: controller.signal });
      clearTimeout(timer);
      if (geoRes.ok) {
        const geoJson = await geoRes.json();
        if (geoJson?.status === "success") {
          resolvedLocation = [geoJson.city || geoJson.regionName || "", geoJson.country || ""].filter(Boolean).join(", ") || geoJson.country || undefined;
          resolvedIsp = geoJson.isp || undefined;
        }
      }
    } catch {}
  }

  const latestBetRow = dbBets[0];
  const betTimeMs = latestBetRow ? new Date(latestBetRow.createdAt).getTime() : 0;
  const sessTimeMs = Number(activeSessData?.updatedAt ?? 0);
  const latestActivityMs = Math.max(betTimeMs, sessTimeMs);
  const nowMs = Date.now();
  const isPlaying = betTimeMs >= nowMs - 15 * 60 * 1000;
  const isOnline = isPlaying || sessTimeMs >= nowMs - 30 * 60 * 1000 || betTimeMs >= nowMs - 30 * 60 * 1000;

  const ua = String(activeSessData?.userAgent || regDeviceData?.userAgent || "").toLowerCase();
  const platform = activeSessData?.platform || (ua && /okhttp|dart|reactnative|capacitor|wv\)/i.test(ua) ? "app" : "web");
  const device =
    activeSessData?.device ||
    (platform === "app"
      ? ua.includes("iphone") || ua.includes("ios") ? "iOS App" : "Android APK"
      : ua.includes("android") ? "Android Web" : ua.includes("iphone") || ua.includes("ipad") ? "iPhone Web" : ua.includes("windows") ? "Windows PC" : "Web Browser");

  const gameStatus = {
    isPlaying,
    isOnline,
    platform,
    device,
    ip: rawIp || undefined,
    location: resolvedLocation,
    isp: resolvedIsp,
    lastGameName: latestBetRow ? latestBetRow.gameName || `Game #${latestBetRow.gameUid}` : undefined,
    lastActiveAt: latestActivityMs > 0 ? new Date(latestActivityMs).toISOString() : undefined,
  };

  const gameSessions = (rawSessions || []).map((s: any) => ({
    id: s.id,
    userId: s.userId,
    gameUid: s.gameUid,
    gameName: s.gameName,
    provider: s.provider || null,
    startBalance: Number(s.startBalance ?? 0),
    endBalance: s.endBalance !== null && s.endBalance !== undefined ? Number(s.endBalance) : null,
    netProfit: s.netProfit !== null && s.netProfit !== undefined ? Number(s.netProfit) : null,
    totalBet: Number(s.totalBet ?? 0),
    totalWin: Number(s.totalWin ?? 0),
    roundsCount: Number(s.roundsCount ?? 0),
    status: (s.status || "COMPLETED") === "ACTIVE" && s.updatedAt && new Date(s.updatedAt).getTime() < nowMs - 15 * 60 * 1000 ? "COMPLETED" : s.status || "COMPLETED",
    startedAt: s.startedAt ? new Date(s.startedAt).toISOString() : new Date().toISOString(),
    endedAt: s.endedAt ? new Date(s.endedAt).toISOString() : null,
  }));

  const winCountByUid = new Map<string, number>((gameWinGroups as any[]).map((g) => [String(g.gameUid), Number(g._count?.id ?? 0)]));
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
        lastPlayedAt: g._max?.createdAt ? new Date(g._max.createdAt).toISOString() : new Date().toISOString(),
      };
    })
    .sort((a, b) => a.playerNet - b.playerNet);

  return { betHistory, gameStatus, gameSessions, gameBreakdown };
}
