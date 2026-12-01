import { db } from "@/lib/db";

function extractAmount(meta: Record<string, any>, description?: string | null, keys = ["prize", "rewardAmount", "amount"]): number {
  for (const k of keys) {
    const val = Number(meta[k] ?? 0);
    if (val > 0 && !isNaN(val)) return val;
  }
  const match = (description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/) || (description || "").match(/([0-9]+(\.[0-9]+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

export async function fetchUserBonusAndAudit(options: {
  userId: string;
  isBanned: boolean;
  walletBalance: number;
  turnOver: number;
  totalDeposits: number;
  totalDepositBonus: number;
  approvedDepositsWithBonus: number;
  totalWithdraws: number;
  totalBet: number;
  totalWin: number;
}) {
  const {
    userId,
    isBanned,
    walletBalance,
    turnOver,
    totalDeposits,
    totalDepositBonus,
    approvedDepositsWithBonus,
    totalWithdraws,
    totalBet,
    totalWin,
  } = options;

  const [claimedSignin, claimedInvites, spinAgg, bonusAndManualNotifs] = await Promise.all([
    db.claimedSigninReward.findMany({ where: { userId }, include: { reward: true } }).catch(() => []),
    db.claimedInvitationReward.findMany({ where: { invitationBonus: { userId } }, include: { reward: true } }).catch(() => []),
    db.luckyWheelSpin.aggregate({ where: { userId, prizeValue: { gt: 0 } }, _sum: { prizeValue: true }, _count: { id: true } }).catch(() => ({ _sum: { prizeValue: 0 }, _count: { id: 0 } })),
    db.notification
      .findMany({
        where: {
          userId,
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
      })
      .catch(() => []),
  ]);

  let dailyBonus = (claimedSignin || []).reduce((sum: number, r: any) => sum + Number(r.reward?.prize ?? 0), 0);
  let dailyBonusCount = (claimedSignin || []).length;

  let referralBonus = (claimedInvites || []).reduce((sum: number, r: any) => sum + Number(r.reward?.prize ?? 0), 0);
  let referralBonusCount = (claimedInvites || []).length;

  let missionBonus = 0;
  let missionBonusCount = 0;
  let appDownloadBonus = 0;
  let appDownloadBonusCount = 0;
  let manualAdded = 0;
  let manualDeducted = 0;

  for (const notif of bonusAndManualNotifs || []) {
    const meta = (notif.metadata as Record<string, any>) || {};
    const mType = String(meta.type || "");

    if (notif.title === "Balance Added" || mType === "balance_added") {
      const amt = extractAmount(meta, notif.description, ["amount"]);
      if (amt > 0) manualAdded += amt;
    } else if (notif.title === "Manual Withdrawal Processed" || mType === "manual_withdraw") {
      const amt = Number(meta.amount ?? 0);
      if (amt > 0) manualDeducted += amt;
    } else if (mType === "REFERRAL_COMMISSION_CLAIM" || notif.title === "Referral Bonus Transfer") {
      const amt = extractAmount(meta, notif.description, ["amount"]);
      if (amt > 0) {
        referralBonus += amt;
        referralBonusCount += 1;
      }
    } else if (mType === "SIGNIN_CLAIM" || notif.title?.startsWith("Daily Check-in")) {
      const amt = extractAmount(meta, notif.description);
      if (amt > 0) {
        dailyBonus += amt;
        dailyBonusCount += 1;
      }
    } else if (mType === "MISSION_CLAIM" || notif.title?.startsWith("Mission Reward")) {
      const amt = extractAmount(meta, notif.description);
      if (amt > 0) {
        missionBonus += amt;
        missionBonusCount += 1;
      }
    } else if (mType === "APP_DOWNLOAD_BONUS" || notif.title?.includes("App Download")) {
      const amt = extractAmount(meta, notif.description);
      if (amt > 0) {
        appDownloadBonus += amt;
        appDownloadBonusCount += 1;
      }
    }
  }

  const spinBonus = Number((spinAgg as any)?._sum?.prizeValue ?? 0);
  const spinBonusCount = Number((spinAgg as any)?._count?.id ?? 0);
  const totalBonuses = totalDepositBonus + dailyBonus + referralBonus + missionBonus + spinBonus + appDownloadBonus;

  const totalLoss = Math.max(0, totalBet - totalWin);
  const netGamingResult = totalWin - totalBet;
  const currentBalance = isBanned ? 0 : walletBalance;

  return {
    bonusBreakdown: {
      depositBonus: totalDepositBonus,
      depositBonusCount: approvedDepositsWithBonus,
      dailyBonus,
      dailyBonusCount,
      referralBonus,
      referralBonusCount,
      missionBonus,
      missionBonusCount,
      spinBonus,
      spinBonusCount,
      appDownloadBonus,
      appDownloadBonusCount,
      totalBonuses,
    },
    balanceAudit: {
      currentBalance,
      turnOver,
      totalDeposits,
      totalWithdraws,
      manualAdded,
      manualDeducted,
      totalBonuses,
      totalBet,
      totalWin,
      totalLoss,
      netGamingResult,
      estimatedInflow: totalDeposits + manualAdded + totalBonuses + totalWin,
      estimatedOutflow: totalWithdraws + totalBet,
    },
  };
}
