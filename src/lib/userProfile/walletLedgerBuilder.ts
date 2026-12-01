import {
  collectRawLedgerEvents,
  getWindowStart,
  type LedgerSummary,
  type LedgerWindow,
  type UnifiedLedgerItem,
} from "./walletLedgerMappers";

export type {
  LedgerSourceType,
  LedgerSummary,
  LedgerWindow,
  UnifiedLedgerItem,
} from "./walletLedgerMappers";

export async function buildUserWalletLedger(
  userId: string,
  currentBalance: number,
  window: LedgerWindow = "24h"
): Promise<{ summary: LedgerSummary; items: UnifiedLedgerItem[] }> {
  const since = getWindowStart(window);
  const raw = await collectRawLedgerEvents(userId, since);
  raw.sort((a, b) => b.sortMs - a.sortMs);

  let running = Number(currentBalance.toFixed(2));
  let totalIn = 0;
  let totalOut = 0;
  let depSum = 0;
  let manAddSum = 0;
  let bonusSum = 0;
  let winSum = 0;
  let wdSum = 0;
  let manWdSum = 0;
  let betSum = 0;

  const items: UnifiedLedgerItem[] = raw.map((ev) => {
    const afterBalance = Number(running.toFixed(2));
    const beforeBalance = Number((running - ev.amount).toFixed(2));
    running = beforeBalance;

    if (ev.amount >= 0) totalIn += ev.amount;
    else totalOut += Math.abs(ev.amount);

    if (ev.type === "DEPOSIT") depSum += ev.amount;
    else if (ev.type === "MANUAL_ADD") manAddSum += ev.amount;
    else if (ev.type === "BONUS") bonusSum += ev.amount;
    else if (ev.type === "GAME_WIN") winSum += ev.amount;
    else if (ev.type === "WITHDRAW") wdSum += Math.abs(ev.amount);
    else if (ev.type === "MANUAL_WITHDRAW") manWdSum += Math.abs(ev.amount);
    else if (ev.type === "GAME_BET") betSum += Math.abs(ev.amount);

    return {
      id: ev.id,
      type: ev.type,
      category: ev.category,
      amount: Number(ev.amount.toFixed(2)),
      beforeBalance,
      afterBalance,
      details: ev.details,
      subDetails: ev.subDetails,
      createdAt: ev.createdAt,
    };
  });

  const netFlow = Number((totalIn - totalOut).toFixed(2));
  const openingBalance = Number((currentBalance - netFlow).toFixed(2));

  return {
    summary: {
      window,
      openingBalance,
      currentBalance: Number(currentBalance.toFixed(2)),
      totalIn: Number(totalIn.toFixed(2)),
      totalOut: Number(totalOut.toFixed(2)),
      netFlow,
      deposits: Number(depSum.toFixed(2)),
      manualAdd: Number(manAddSum.toFixed(2)),
      bonuses: Number(bonusSum.toFixed(2)),
      gameWins: Number(winSum.toFixed(2)),
      withdraws: Number(wdSum.toFixed(2)),
      manualWithdraw: Number(manWdSum.toFixed(2)),
      gameBets: Number(betSum.toFixed(2)),
    },
    items,
  };
}
