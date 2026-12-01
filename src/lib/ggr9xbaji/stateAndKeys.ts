/* eslint-disable @typescript-eslint/no-explicit-any */
import { get9xBajiDb } from "@/lib/db9xbaji";

export interface CustomGgrLedgerEntry {
  id: string;
  type: "ADD" | "DEDUCT" | "SET";
  amount: number;
  note: string;
  createdBy: string;
  createdAt: string;
}

export const KEY_ALLOCATED = "CUSTOM_GGR_ALLOCATED_TOTAL";
export const KEY_RATE = "CUSTOM_GGR_RATE_PERCENT";
export const KEY_PAUSED = "CUSTOM_GGR_PAUSE_GAMES";
export const KEY_LEDGER = "CUSTOM_GGR_LEDGER_HISTORY";
export const KEY_PAYMENT_METHODS = "CUSTOM_GGR_PAYMENT_METHODS";
export const KEY_RECHARGE_REQUESTS = "CUSTOM_GGR_RECHARGE_REQUESTS";

export async function upsert9xConfig(key: string, value: string) {
  const db9x = get9xBajiDb();
  return db9x.siteConfig.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

function parseJsonArray<T = any>(raw?: string): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function read9xBajiState() {
  const db9x = get9xBajiDb();

  const [configRows, betRows, userCount, depositAgg, withdrawAgg] =
    await Promise.all([
      db9x.siteConfig
        .findMany({
          where: {
            key: {
              in: [
                KEY_ALLOCATED,
                KEY_RATE,
                KEY_PAUSED,
                KEY_LEDGER,
                KEY_PAYMENT_METHODS,
                KEY_RECHARGE_REQUESTS,
              ],
            },
          },
        })
        .catch(() => []),
      db9x.betHistory
        .findMany({
          select: {
            userId: true,
            betAmount: true,
            winAmount: true,
            createdAt: true,
          },
        })
        .catch(() => []),
      db9x.user.count().catch(() => 0),
      db9x.deposit
        .aggregate({
          where: { status: "APPROVED" },
          _sum: { amount: true },
        })
        .catch(() => ({ _sum: { amount: 0 } })),
      db9x.withdraw
        .aggregate({
          where: { status: "APPROVED" },
          _sum: { amount: true },
        })
        .catch(() => ({ _sum: { amount: 0 } })),
    ]);

  const cfgMap = new Map<string, string>(
    configRows.map((r) => [r.key, r.value])
  );

  const allocatedCredit = Number(cfgMap.get(KEY_ALLOCATED) ?? 0);
  const ggrRatePercent = Number(cfgMap.get(KEY_RATE) ?? 17) || 17;
  const isGamesPaused = cfgMap.get(KEY_PAUSED) === "true";
  const ledger = parseJsonArray<CustomGgrLedgerEntry>(cfgMap.get(KEY_LEDGER));
  const paymentMethods = parseJsonArray(cfgMap.get(KEY_PAYMENT_METHODS));
  const rechargeRequests = parseJsonArray(cfgMap.get(KEY_RECHARGE_REQUESTS));

  let totalBet = 0;
  let totalWin = 0;
  for (const b of betRows) {
    totalBet += Number(b.betAmount ?? 0);
    totalWin += Number(b.winAmount ?? 0);
  }

  const totalPlayerNetLoss = Number(Math.max(0, totalBet - totalWin).toFixed(2));
  const ggrConsumedAt17Pct = Number(
    (totalPlayerNetLoss * (ggrRatePercent / 100)).toFixed(2)
  );
  const actualSoftApiCost6Pct = Number((totalPlayerNetLoss * 0.06).toFixed(2));
  const masterNetProfitFromGgr = Number(
    (ggrConsumedAt17Pct - actualSoftApiCost6Pct).toFixed(2)
  );
  const remainingGgrBalance = Number(
    (allocatedCredit - ggrConsumedAt17Pct).toFixed(2)
  );

  return {
    allocatedCredit: Number(allocatedCredit.toFixed(2)),
    ggrRatePercent,
    isGamesPaused,
    isOutOfGgr: remainingGgrBalance <= 0,
    totalRounds: betRows.length,
    totalBet: Number(totalBet.toFixed(2)),
    totalWin: Number(totalWin.toFixed(2)),
    totalPlayerNetLoss,
    ggrConsumed: ggrConsumedAt17Pct,
    actualSoftApiCost6Pct,
    masterNetProfitFromGgr,
    remainingGgrBalance,
    siteStats: {
      totalUsers: userCount,
      totalDeposits: Number(depositAgg._sum.amount ?? 0),
      totalWithdraws: Number(withdrawAgg._sum.amount ?? 0),
    },
    ledger,
    paymentMethods,
    rechargeRequests,
  };
}
