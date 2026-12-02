import { db } from "@/lib/db";

export interface ProviderGgrRow {
  provider: string;
  bet: number;
  win: number;
  loss: number;
  rate: number;
  rateLabel: string;
  debited: number;
  finalGgr: number;
  waived: number;
  rounds: number;
}

export interface MonthlyGgrReport {
  month: string;
  monthLabel: string;
  providers: ProviderGgrRow[];
  totals: {
    bet: number;
    win: number;
    loss: number;
    debited: number;
    finalGgr: number;
    waived: number;
    netAfterGgr: number;
    rounds: number;
  };
}

export function getIgamingProviderRate(
  providerName?: string | null,
  gameUid?: string | null
): { rate: number; rateLabel: string } {
  const prov = String(providerName || "").trim().toUpperCase();
  const uid = String(gameUid || "").trim();
  if (uid === "11539" || prov === "9W" || prov.includes("9WICKET")) {
    return { rate: 0.135, rateLabel: "13.5%" };
  }
  return { rate: 0.06, rateLabel: "5% - 6%" };
}

function getMonthBounds(monthStr?: string) {
  const now = new Date();
  let year = now.getUTCFullYear();
  let monthIdx = now.getUTCMonth();

  if (monthStr && /^\d{4}-\d{2}$/.test(monthStr)) {
    const [y, m] = monthStr.split("-").map(Number);
    if (y >= 2020 && m >= 1 && m <= 12) {
      year = y;
      monthIdx = m - 1;
    }
  }

  // BD UTC+6 month boundaries
  const bdOffsetMs = 6 * 60 * 60 * 1000;
  const start = new Date(Date.UTC(year, monthIdx, 1, 0, 0, 0) - bdOffsetMs);
  const end = new Date(Date.UTC(year, monthIdx + 1, 1, 0, 0, 0) - bdOffsetMs);

  const month = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
  const monthLabel = new Date(Date.UTC(year, monthIdx, 1)).toLocaleString(
    "en-US",
    { month: "long", year: "numeric", timeZone: "UTC" }
  );

  return { month, monthLabel, start, end };
}

export async function buildMonthlyIgamingGgrReport(
  monthStr?: string
): Promise<MonthlyGgrReport> {
  const { month, monthLabel, start, end } = getMonthBounds(monthStr);

  const [bets, providerSettings, hotGames, gameSettings] = await Promise.all([
    db.betHistory.findMany({
      where: { createdAt: { gte: start, lt: end } },
      select: {
        gameUid: true,
        gameName: true,
        provider: true,
        brandId: true,
        betAmount: true,
        winAmount: true,
      },
    }),
    db.gameProviderSetting
      .findMany({ select: { brandId: true, name: true, customName: true } })
      .catch(() => []),
    db.hotGame
      .findMany({ select: { gameUid: true, providerName: true, brandId: true } })
      .catch(() => []),
    db.providerGameSetting
      .findMany({ select: { gameUid: true, brandId: true } })
      .catch(() => []),
  ]);

  const brandNameMap = new Map<string, string>();
  for (const p of providerSettings) {
    brandNameMap.set(p.brandId, p.customName || p.name);
  }
  const hotProviderMap = new Map<string, string>();
  for (const h of hotGames) {
    if (h.providerName) hotProviderMap.set(h.gameUid, h.providerName);
    else if (h.brandId && brandNameMap.has(h.brandId)) {
      hotProviderMap.set(h.gameUid, brandNameMap.get(h.brandId)!);
    }
  }
  const gameBrandMap = new Map<string, string>();
  for (const gs of gameSettings) {
    if (gs.brandId && brandNameMap.has(gs.brandId)) {
      gameBrandMap.set(gs.gameUid, brandNameMap.get(gs.brandId)!);
    }
  }

  const byProv = new Map<
    string,
    { bet: number; win: number; rounds: number; rate: number; rateLabel: string }
  >();

  for (const b of bets) {
    let prov = String(b.provider || "").trim();
    if (!prov && b.brandId && brandNameMap.has(b.brandId)) {
      prov = brandNameMap.get(b.brandId)!;
    }
    if (!prov && hotProviderMap.has(b.gameUid)) {
      prov = hotProviderMap.get(b.gameUid)!;
    }
    if (!prov && gameBrandMap.has(b.gameUid)) {
      prov = gameBrandMap.get(b.gameUid)!;
    }
    if (
      !prov &&
      (b.gameUid === "11539" ||
        String(b.gameName || "").toUpperCase().includes("9WICKET"))
    ) {
      prov = "9Wicket";
    }
    if (!prov) prov = "Other Providers";

    const { rate, rateLabel } = getIgamingProviderRate(prov, b.gameUid);
    const cur = byProv.get(prov) || {
      bet: 0,
      win: 0,
      rounds: 0,
      rate,
      rateLabel,
    };
    cur.bet += Number(b.betAmount ?? 0);
    cur.win += Number(b.winAmount ?? 0);
    cur.rounds += 1;
    byProv.set(prov, cur);
  }

  const providers: ProviderGgrRow[] = [];
  let totalBet = 0;
  let totalWin = 0;
  let totalLoss = 0;
  let totalDebited = 0;
  let totalFinalGgr = 0;
  let totalWaived = 0;
  let totalRounds = 0;

  for (const [provider, stat] of byProv.entries()) {
    const bet = Number(stat.bet.toFixed(2));
    const win = Number(stat.win.toFixed(2));
    const loss = Number((bet - win).toFixed(2));
    const rawFee = Number((loss * stat.rate).toFixed(4));
    const debited = rawFee > 0 ? rawFee : 0;
    const finalGgr = loss > 0 ? rawFee : 0;
    const waived = Number((debited - finalGgr).toFixed(4));

    totalBet += bet;
    totalWin += win;
    totalLoss += loss;
    totalDebited += debited;
    totalFinalGgr += finalGgr;
    totalWaived += waived;
    totalRounds += stat.rounds;

    providers.push({
      provider,
      bet,
      win,
      loss,
      rate: stat.rate,
      rateLabel: stat.rateLabel,
      debited,
      finalGgr,
      waived,
      rounds: stat.rounds,
    });
  }

  providers.sort((a, b) => b.loss - a.loss || b.bet - a.bet);

  return {
    month,
    monthLabel,
    providers,
    totals: {
      bet: Number(totalBet.toFixed(2)),
      win: Number(totalWin.toFixed(2)),
      loss: Number(totalLoss.toFixed(2)),
      debited: Number(totalDebited.toFixed(4)),
      finalGgr: Number(totalFinalGgr.toFixed(4)),
      waived: Number(totalWaived.toFixed(4)),
      netAfterGgr: Number((totalLoss - totalFinalGgr).toFixed(2)),
      rounds: totalRounds,
    },
  };
}
