import type { fetchStatementSources } from "./statementQueries";

export interface StatementRecord {
  id: string;
  direction: "GIVEN" | "TAKEN";
  category:
    | "MANUAL_ADD"
    | "DEPOSIT_APPROVED"
    | "MANUAL_WITHDRAW"
    | "WITHDRAW_APPROVED"
    | "BONUS_CLAIMED";
  categoryLabel: string;
  amount: number;
  user: {
    id: string;
    phone: string;
    playerId: string;
    name: string;
  };
  method: string;
  reference: string;
  note: string;
  adminName: string;
  createdAt: string;
}

type StatementSources = Awaited<ReturnType<typeof fetchStatementSources>>;

function formatUser(u: any, fallbackId = "N/A") {
  return {
    id: u?.id || fallbackId,
    phone: u?.phone || "N/A",
    playerId: u?.playerId || "N/A",
    name: u?.name || "Player",
  };
}

export function buildStatementRecords(sources: StatementSources): StatementRecord[] {
  const manualWithdrawIds = new Set<string>();
  const records: StatementRecord[] = [];

  for (const notif of sources.manualAndBonusNotifications) {
    const meta = (notif.metadata as Record<string, any>) || {};
    const mType = String(meta.type || "");
    const user = formatUser(notif.user, notif.userId);

    if (notif.title === "Balance Added" || mType === "balance_added") {
      let amt = Number(meta.amount ?? 0);
      if (!amt || isNaN(amt)) {
        const match = (notif.description || "").match(/([0-9]+(\.[0-9]+)?)/);
        if (match) amt = parseFloat(match[1]);
      }
      if (amt <= 0) continue;

      records.push({
        id: `manual-add-${notif.id}`,
        direction: "GIVEN",
        category: "MANUAL_ADD",
        categoryLabel: "Manual Deposit",
        amount: amt,
        user,
        method: "Admin Manual Recharge",
        reference: "DIRECT-ADD",
        note: meta.note || notif.description || "Manual balance added by Admin",
        adminName: meta.adminName || "Admin",
        createdAt: notif.createdAt.toISOString(),
      });
    } else if (
      notif.title === "Manual Withdrawal Processed" ||
      mType === "manual_withdraw"
    ) {
      const amt = Number(meta.amount ?? 0);
      if (meta.withdrawId) manualWithdrawIds.add(String(meta.withdrawId));
      if (amt <= 0) continue;

      records.push({
        id: `manual-wd-${notif.id}`,
        direction: "TAKEN",
        category: "MANUAL_WITHDRAW",
        categoryLabel: "Manual Withdraw",
        amount: amt,
        user,
        method: meta.walletName
          ? `${meta.walletName}${meta.walletNumber ? ` (${meta.walletNumber})` : ""}`
          : "Admin Manual Deduct",
        reference: meta.withdrawId
          ? `MWD-${String(meta.withdrawId).slice(-6).toUpperCase()}`
          : "DIRECT-DEDUCT",
        note:
          meta.note ||
          notif.description ||
          "Manual withdrawal processed by Admin",
        adminName: meta.adminName || "Admin",
        createdAt: notif.createdAt.toISOString(),
      });
    } else if (
      mType === "REFERRAL_COMMISSION_CLAIM" ||
      notif.title === "Referral Bonus Transfer"
    ) {
      let amt = Number(meta.amount ?? 0);
      if (!amt || isNaN(amt)) {
        const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
        if (match) amt = parseFloat(match[1]);
      }
      if (amt <= 0) continue;
      const dep5 = Number(meta.depositBonus5Percent ?? 0);
      const loss10 = Number(meta.lossBonus10Percent ?? 0);

      records.push({
        id: `bonus-refcomm-${notif.id}`,
        direction: "GIVEN",
        category: "BONUS_CLAIMED",
        categoryLabel: "Referral Commission & Cashback",
        amount: amt,
        user,
        method: "Referral Commission (5% Dep + 10% Loss Cashback)",
        reference: "REF-COMMISSION",
        note:
          dep5 > 0 || loss10 > 0
            ? `Referral commission transferred: ৳${amt.toFixed(2)} (5% Deposit: ৳${dep5.toFixed(2)}, 10% Loss Cashback: ৳${loss10.toFixed(2)})`
            : `Referral commission transferred to main wallet: ৳${amt.toFixed(2)}`,
        adminName: "System Bonus",
        createdAt: notif.createdAt.toISOString(),
      });
    } else if (
      mType === "SIGNIN_CLAIM" ||
      notif.title?.startsWith("Daily Check-in") ||
      mType === "MISSION_CLAIM" ||
      notif.title?.startsWith("Mission Reward") ||
      mType === "APP_DOWNLOAD_BONUS" ||
      notif.title?.includes("App Download")
    ) {
      let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
      if (!amt || isNaN(amt)) {
        const match = (notif.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
        if (match) amt = parseFloat(match[1]);
      }
      if (amt <= 0) continue;

      const isMission =
        mType === "MISSION_CLAIM" || notif.title?.startsWith("Mission Reward");
      const isAppBonus =
        mType === "APP_DOWNLOAD_BONUS" || notif.title?.includes("App Download");
      const bonusSource = isMission
        ? "Mission & Cashback Bonus"
        : isAppBonus
        ? "App Download Bonus"
        : "Daily Check-in Bonus";

      records.push({
        id: `bonus-notif-${notif.id}`,
        direction: "GIVEN",
        category: "BONUS_CLAIMED",
        categoryLabel: bonusSource,
        amount: amt,
        user,
        method: bonusSource,
        reference: meta.missionId || (meta.day ? `DAY-${meta.day}` : "BONUS"),
        note: `${notif.title} (৳${amt.toFixed(2)})`,
        adminName: "System Bonus",
        createdAt: notif.createdAt.toISOString(),
      });
    }
  }

  for (const inv of sources.claimedInviteRewards as any[]) {
    const amt = Number(inv.reward?.prize ?? 0);
    if (amt <= 0) continue;
    records.push({
      id: `bonus-ref-${inv.id}`,
      direction: "GIVEN",
      category: "BONUS_CLAIMED",
      categoryLabel: "Referral Milestone Bonus",
      amount: amt,
      user: formatUser(inv.invitationBonus?.user, inv.invitationBonus?.userId),
      method: "Referral Milestone",
      reference: `TARGET-${inv.reward?.targetReferral ?? 1}`,
      note: `Referral milestone reward claimed (Target: ${inv.reward?.targetReferral ?? 1} referrals, Prize: ৳${amt.toFixed(2)})`,
      adminName: "System Bonus",
      createdAt: inv.createdAt.toISOString(),
    });
  }

  for (const spin of sources.luckyWheelSpins as any[]) {
    const amt = Number(spin.prizeValue ?? 0);
    if (amt <= 0) continue;
    records.push({
      id: `bonus-spin-${spin.id}`,
      direction: "GIVEN",
      category: "BONUS_CLAIMED",
      categoryLabel: "Lucky Wheel Bonus",
      amount: amt,
      user: formatUser(spin.user, spin.userId),
      method: "Lucky Wheel Spin",
      reference: `SPIN-${spin.id.slice(-6).toUpperCase()}`,
      note: `Lucky Wheel prize: ${spin.prizeLabel || `৳${amt.toFixed(2)}`}`,
      adminName: "System Bonus",
      createdAt: spin.createdAt.toISOString(),
    });
  }

  for (const dep of sources.approvedDeposits) {
    const amt = Number(dep.amount ?? 0);
    const bonus = Number(dep.bonus ?? 0);
    const gatewayName = dep.wallet?.paymentWalletId
      ? sources.pwMap.get(dep.wallet.paymentWalletId) || "Gateway"
      : "Gateway";
    const user = formatUser(dep.user, dep.userId);
    const ref = dep.trxID || dep.trackingNumber || dep.id.slice(-8);

    records.push({
      id: `dep-${dep.id}`,
      direction: "GIVEN",
      category: "DEPOSIT_APPROVED",
      categoryLabel: "Deposit Approved",
      amount: amt,
      user,
      method: `${gatewayName} (${dep.walletNumber || "N/A"})`,
      reference: ref,
      note: `Approved deposit ৳${amt.toFixed(2)}${dep.senderNumber ? ` from ${dep.senderNumber}` : ""}`,
      adminName: "Admin / Auto",
      createdAt: dep.createdAt.toISOString(),
    });

    if (bonus > 0) {
      records.push({
        id: `dep-bonus-${dep.id}`,
        direction: "GIVEN",
        category: "BONUS_CLAIMED",
        categoryLabel: "Deposit Bonus",
        amount: bonus,
        user,
        method: `Deposit Bonus (${dep.bonusFor || "Promo"})`,
        reference: ref,
        note: `Bonus ৳${bonus.toFixed(2)} on deposit of ৳${amt.toFixed(2)}`,
        adminName: "System Bonus",
        createdAt: dep.createdAt.toISOString(),
      });
    }
  }

  for (const wd of sources.approvedWithdraws) {
    if (manualWithdrawIds.has(wd.id)) continue;
    const amt = Number(wd.amount ?? 0);
    const gatewayName = wd.card?.paymentWalletid
      ? sources.pwMap.get(wd.card.paymentWalletid) || "Withdraw"
      : "Withdraw";

    records.push({
      id: `wd-${wd.id}`,
      direction: "TAKEN",
      category: "WITHDRAW_APPROVED",
      categoryLabel: "Withdraw Approved",
      amount: amt,
      user: formatUser(wd.user, wd.userId),
      method: `${gatewayName} (${wd.card?.walletNumber || wd.card?.cardNumber || "N/A"})`,
      reference: `WD-${wd.id.slice(-8).toUpperCase()}`,
      note: `Player withdrawal of ৳${amt.toFixed(2)} to ${wd.card?.walletNumber || "account"}`,
      adminName: "Admin",
      createdAt: wd.createdAt.toISOString(),
    });
  }

  records.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return records;
}
