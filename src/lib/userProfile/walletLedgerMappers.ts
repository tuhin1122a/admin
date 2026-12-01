import { db } from "@/lib/db";
import { getManualWithdrawIds } from "@/lib/manualAdjustments";

export type LedgerWindow = "24h" | "today" | "7d" | "all";
export type LedgerSourceType =
  | "DEPOSIT"
  | "WITHDRAW"
  | "MANUAL_ADD"
  | "MANUAL_WITHDRAW"
  | "BONUS"
  | "GAME_BET"
  | "GAME_WIN";

export interface UnifiedLedgerItem {
  id: string;
  type: LedgerSourceType;
  category: "DEPOSIT" | "WITHDRAW" | "MANUAL" | "BONUS" | "GAME";
  amount: number;
  beforeBalance: number;
  afterBalance: number;
  details: string;
  subDetails?: string;
  createdAt: string;
}

export interface LedgerSummary {
  window: LedgerWindow;
  openingBalance: number;
  currentBalance: number;
  totalIn: number;
  totalOut: number;
  netFlow: number;
  deposits: number;
  manualAdd: number;
  bonuses: number;
  gameWins: number;
  withdraws: number;
  manualWithdraw: number;
  gameBets: number;
}

export type RawLedgerEvent = Omit<
  UnifiedLedgerItem,
  "beforeBalance" | "afterBalance"
> & {
  sortMs: number;
};

export function getWindowStart(window: LedgerWindow): Date | null {
  const now = Date.now();
  if (window === "24h") return new Date(now - 24 * 60 * 60 * 1000);
  if (window === "7d") return new Date(now - 7 * 24 * 60 * 60 * 1000);
  if (window === "today") {
    const bdOffset = 6 * 60 * 60 * 1000;
    const dayMs = 24 * 60 * 60 * 1000;
    const bdStart = Math.floor((now + bdOffset) / dayMs) * dayMs - bdOffset;
    return new Date(bdStart);
  }
  return null;
}

export async function collectRawLedgerEvents(
  userId: string,
  since: Date | null
): Promise<RawLedgerEvent[]> {
  const dateWhere = since ? { createdAt: { gte: since } } : {};

  const [
    manualWithdrawIds,
    paymentWallets,
    deposits,
    withdraws,
    notifications,
    wheelSpins,
    inviteRewards,
    bets,
  ] = await Promise.all([
    getManualWithdrawIds({ userId }),
    db.paymentWallet.findMany().catch(() => []),
    db.deposit
      .findMany({
        where: { userId, status: "APPROVED", ...dateWhere },
        include: { wallet: true },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.withdraw
      .findMany({
        where: { userId, status: "APPROVED", ...dateWhere },
        include: { card: true },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.notification
      .findMany({
        where: {
          userId,
          ...dateWhere,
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
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.luckyWheelSpin
      .findMany({
        where: { userId, prizeValue: { gt: 0 }, ...dateWhere },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.claimedInvitationReward
      .findMany({
        where: {
          invitationBonus: { userId },
          ...(since ? { claimedAt: { gte: since } } : {}),
        },
        include: { reward: true },
        orderBy: { claimedAt: "desc" },
      })
      .catch(() => []),
    db.betHistory
      .findMany({
        where: { userId, ...dateWhere },
        orderBy: { createdAt: "desc" },
        take: 400,
      })
      .catch(() => []),
  ]);

  const manualWdSet = new Set(manualWithdrawIds);
  const pwMap = new Map(paymentWallets.map((p) => [p.id, p.walletName]));
  const raw: RawLedgerEvent[] = [];

  for (const d of deposits) {
    const amt = Number(d.amount ?? 0);
    const bonus = Number(d.bonus ?? 0);
    const method = d.wallet?.paymentWalletId
      ? pwMap.get(d.wallet.paymentWalletId) || "Gateway"
      : "Gateway";
    const ts = new Date(d.createdAt).getTime();
    if (amt > 0) {
      raw.push({
        id: `dep-${d.id}`,
        type: "DEPOSIT",
        category: "DEPOSIT",
        amount: amt,
        details: `${method} Deposit`,
        subDetails: d.trxID ? `TrxID: ${d.trxID}` : d.trackingNumber,
        createdAt: new Date(d.createdAt).toISOString(),
        sortMs: ts,
      });
    }
    if (bonus > 0) {
      raw.push({
        id: `dep-bonus-${d.id}`,
        type: "BONUS",
        category: "BONUS",
        amount: bonus,
        details: `Deposit Bonus (${d.bonusFor || "Promo"})`,
        subDetails: d.trxID ? `TrxID: ${d.trxID}` : undefined,
        createdAt: new Date(ts + 1).toISOString(),
        sortMs: ts + 1,
      });
    }
  }

  for (const w of withdraws) {
    if (manualWdSet.has(w.id)) continue;
    const amt = Number(w.amount ?? 0);
    const method = w.card?.paymentWalletid
      ? pwMap.get(w.card.paymentWalletid) || "Gateway"
      : "Gateway";
    if (amt > 0) {
      raw.push({
        id: `wd-${w.id}`,
        type: "WITHDRAW",
        category: "WITHDRAW",
        amount: -amt,
        details: `${method} Withdrawal`,
        subDetails: w.card?.walletNumber || w.card?.cardNumber || undefined,
        createdAt: new Date(w.createdAt).toISOString(),
        sortMs: new Date(w.createdAt).getTime(),
      });
    }
  }

  for (const n of notifications) {
    const meta = (n.metadata as Record<string, any>) || {};
    const mType = String(meta.type || "");
    const ts = new Date(n.createdAt).getTime();

    if (n.title === "Balance Added" || mType === "balance_added") {
      const amt = Number(meta.amount ?? 0);
      if (amt > 0) {
        raw.push({
          id: `man-add-${n.id}`,
          type: "MANUAL_ADD",
          category: "MANUAL",
          amount: amt,
          details: "Admin Manual Add",
          subDetails: String(meta.note || meta.adminName || "Manual credit"),
          createdAt: new Date(n.createdAt).toISOString(),
          sortMs: ts,
        });
      }
      continue;
    }

    if (n.title === "Manual Withdrawal Processed" || mType === "manual_withdraw") {
      const amt = Number(meta.amount ?? 0);
      if (amt > 0) {
        raw.push({
          id: `man-wd-${n.id}`,
          type: "MANUAL_WITHDRAW",
          category: "MANUAL",
          amount: -amt,
          details: `Admin Manual Withdraw (${meta.walletName || "Manual"})`,
          subDetails: meta.walletNumber
            ? `${meta.walletNumber}${meta.note ? ` • ${meta.note}` : ""}`
            : meta.note || undefined,
          createdAt: new Date(n.createdAt).toISOString(),
          sortMs: ts,
        });
      }
      continue;
    }

    let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
    if (!amt || isNaN(amt)) {
      const m = (n.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
      if (m) amt = parseFloat(m[1]);
    }
    if (amt > 0) {
      raw.push({
        id: `bonus-notif-${n.id}`,
        type: "BONUS",
        category: "BONUS",
        amount: amt,
        details: n.title || "Bonus Reward",
        subDetails: n.description?.slice(0, 60) || undefined,
        createdAt: new Date(n.createdAt).toISOString(),
        sortMs: ts,
      });
    }
  }

  for (const spin of wheelSpins) {
    const amt = Number(spin.prizeValue ?? 0);
    if (amt > 0) {
      raw.push({
        id: `spin-${spin.id}`,
        type: "BONUS",
        category: "BONUS",
        amount: amt,
        details: "Lucky Wheel Prize",
        subDetails: spin.prizeLabel || undefined,
        createdAt: new Date(spin.createdAt).toISOString(),
        sortMs: new Date(spin.createdAt).getTime(),
      });
    }
  }

  for (const inv of inviteRewards) {
    const amt = Number(inv.reward?.prize ?? 0);
    if (amt > 0) {
      raw.push({
        id: `inv-${inv.id}`,
        type: "BONUS",
        category: "BONUS",
        amount: amt,
        details: "Referral Milestone Bonus",
        createdAt: new Date(inv.claimedAt).toISOString(),
        sortMs: new Date(inv.claimedAt).getTime(),
      });
    }
  }

  for (const b of bets) {
    const betAmt = Number(b.betAmount ?? 0);
    const winAmt = Number(b.winAmount ?? 0);
    const ts = new Date(b.createdAt).getTime();
    if (betAmt > 0) {
      raw.push({
        id: `bet-${b.id}`,
        type: "GAME_BET",
        category: "GAME",
        amount: -betAmt,
        details: `${b.gameName} (Bet)`,
        subDetails: b.gameRound ? `Round #${b.gameRound}` : undefined,
        createdAt: new Date(b.createdAt).toISOString(),
        sortMs: ts,
      });
    }
    if (winAmt > 0) {
      raw.push({
        id: `win-${b.id}`,
        type: "GAME_WIN",
        category: "GAME",
        amount: winAmt,
        details: `${b.gameName} (Win)`,
        subDetails:
          betAmt > 0
            ? `${(winAmt / betAmt).toFixed(2)}x${b.gameRound ? ` • #${b.gameRound}` : ""}`
            : undefined,
        createdAt: new Date(ts + 1).toISOString(),
        sortMs: ts + 1,
      });
    }
  }

  return raw;
}
