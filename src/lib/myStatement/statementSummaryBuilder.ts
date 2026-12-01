import type { StatementRecord } from "./statementRecordsBuilder";

export function computeStatementSummary(
  records: StatementRecord[],
  isSubAdmin: boolean,
  liveGgrBalance: number | null
) {
  let totalGiven = 0;
  let totalManualGiven = 0;
  let totalDepositGiven = 0;
  let totalBonusGiven = 0;
  let givenCount = 0;
  let manualGivenCount = 0;
  let depositGivenCount = 0;
  let bonusGivenCount = 0;

  const bonusBreakdown = {
    depositBonus: 0,
    dailyCheckinBonus: 0,
    referralBonus: 0,
    missionCashbackBonus: 0,
    luckyWheelBonus: 0,
    appDownloadBonus: 0,
  };

  let totalTaken = 0;
  let totalManualTaken = 0;
  let totalWithdrawTaken = 0;
  let takenCount = 0;
  let manualTakenCount = 0;
  let withdrawTakenCount = 0;

  for (const r of records) {
    if (r.direction === "GIVEN") {
      totalGiven += r.amount;
      givenCount++;
      if (r.category === "MANUAL_ADD") {
        totalManualGiven += r.amount;
        manualGivenCount++;
      } else if (r.category === "BONUS_CLAIMED") {
        totalBonusGiven += r.amount;
        bonusGivenCount++;
        if (r.categoryLabel === "Deposit Bonus") {
          bonusBreakdown.depositBonus += r.amount;
        } else if (r.categoryLabel === "Daily Check-in Bonus") {
          bonusBreakdown.dailyCheckinBonus += r.amount;
        } else if (
          r.categoryLabel === "Referral Milestone Bonus" ||
          r.categoryLabel === "Referral Commission & Cashback"
        ) {
          bonusBreakdown.referralBonus += r.amount;
        } else if (r.categoryLabel === "Mission & Cashback Bonus") {
          bonusBreakdown.missionCashbackBonus += r.amount;
        } else if (r.categoryLabel === "Lucky Wheel Bonus") {
          bonusBreakdown.luckyWheelBonus += r.amount;
        } else if (r.categoryLabel === "App Download Bonus") {
          bonusBreakdown.appDownloadBonus += r.amount;
        }
      } else {
        totalDepositGiven += r.amount;
        depositGivenCount++;
      }
    } else {
      totalTaken += r.amount;
      takenCount++;
      if (r.category === "MANUAL_WITHDRAW") {
        totalManualTaken += r.amount;
        manualTakenCount++;
      } else {
        totalWithdrawTaken += r.amount;
        withdrawTakenCount++;
      }
    }
  }

  return {
    totalGiven: Number(totalGiven.toFixed(2)),
    totalManualGiven: Number(totalManualGiven.toFixed(2)),
    totalDepositGiven: Number(totalDepositGiven.toFixed(2)),
    totalBonusGiven: Number(totalBonusGiven.toFixed(2)),
    givenCount,
    manualGivenCount,
    depositGivenCount,
    bonusGivenCount,
    totalTaken: Number(totalTaken.toFixed(2)),
    totalManualTaken: Number(totalManualTaken.toFixed(2)),
    totalWithdrawTaken: Number(totalWithdrawTaken.toFixed(2)),
    takenCount,
    manualTakenCount,
    withdrawTakenCount,
    netDifference: Number((totalGiven - totalTaken).toFixed(2)),
    isSubAdmin,
    ggrBalance:
      !isSubAdmin && liveGgrBalance !== null
        ? Number(liveGgrBalance.toFixed(2))
        : null,
    bonusBreakdown: {
      depositBonus: Number(bonusBreakdown.depositBonus.toFixed(2)),
      dailyCheckinBonus: Number(bonusBreakdown.dailyCheckinBonus.toFixed(2)),
      referralBonus: Number(bonusBreakdown.referralBonus.toFixed(2)),
      missionCashbackBonus: Number(
        bonusBreakdown.missionCashbackBonus.toFixed(2)
      ),
      luckyWheelBonus: Number(bonusBreakdown.luckyWheelBonus.toFixed(2)),
      appDownloadBonus: Number(bonusBreakdown.appDownloadBonus.toFixed(2)),
    },
  };
}

export function filterStatementRecords(
  records: StatementRecord[],
  filterType: string,
  search: string
) {
  return records.filter((r) => {
    if (filterType === "GIVEN" && r.direction !== "GIVEN") return false;
    if (filterType === "TAKEN" && r.direction !== "TAKEN") return false;
    if (
      filterType === "MANUAL" &&
      r.category !== "MANUAL_ADD" &&
      r.category !== "MANUAL_WITHDRAW"
    ) {
      return false;
    }
    if (filterType === "BONUS" && r.category !== "BONUS_CLAIMED") {
      return false;
    }
    if (search) {
      const hay =
        `${r.user.phone} ${r.user.playerId} ${r.user.name} ${r.reference} ${r.method} ${r.note} ${r.categoryLabel}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });
}
