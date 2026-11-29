/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "@/lib/db";

export interface AgentPaymentMethod {
  id: string;
  provider: string; // e.g. "bKash", "Nagad", "Rocket", "Upay"
  number: string;
  type: string; // e.g. "Send Money (Personal)" | "Cash Out (Agent)"
  instructions?: string;
  isActive: boolean;
}

export interface AgentBalancePackage {
  id: string;
  payAmount: number; // e.g. 3000
  creditAmount: number; // e.g. 10000
  label?: string;
}

export interface AgentTopupRequest {
  id: string;
  subAdminId: string;
  subAdminName: string;
  subAdminEmail: string;
  agentCode: string;
  payAmount: number;
  creditAmount: number;
  paymentMethod: string;
  receiverNumber: string;
  senderNumber: string;
  trxId: string;
  note?: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  processedAt?: string;
  processedBy?: string;
}

export interface AgentCreditAdjustment {
  id: string;
  subAdminId: string;
  type: "ADD" | "DEDUCT" | "TOPUP_APPROVED";
  amount: number;
  paidCashAmount?: number;
  note: string;
  createdBy: string;
  createdAt: string;
}

const KEY_AGENT_PAYMENT_METHODS = "SUBAGENT_MASTER_PAYMENT_METHODS";
const KEY_AGENT_PACKAGES = "SUBAGENT_BALANCE_PACKAGES";
const KEY_AGENT_TOPUP_REQUESTS = "SUBAGENT_TOPUP_REQUESTS";
const KEY_AGENT_CREDIT_PREFIX = "SUBAGENT_ALLOCATED_CREDIT_";
const KEY_AGENT_LEDGER_PREFIX = "SUBAGENT_CREDIT_LEDGER_";

const DEFAULT_PACKAGES: AgentBalancePackage[] = [
  { id: "pkg-1", payAmount: 1500, creditAmount: 5000, label: "Starter Pack" },
  { id: "pkg-2", payAmount: 3000, creditAmount: 10000, label: "Popular Pack" },
  { id: "pkg-3", payAmount: 6000, creditAmount: 20000, label: "Pro Pack" },
  { id: "pkg-4", payAmount: 15000, creditAmount: 50000, label: "VIP Master Pack" },
];

export async function getMasterAgentPaymentConfig(): Promise<{
  paymentMethods: AgentPaymentMethod[];
  packages: AgentBalancePackage[];
}> {
  const rows = await db.siteConfig
    .findMany({
      where: {
        key: { in: [KEY_AGENT_PAYMENT_METHODS, KEY_AGENT_PACKAGES] },
      },
    })
    .catch(() => []);

  const map = new Map<string, string>();
  for (const r of rows) map.set(r.key, r.value);

  let paymentMethods: AgentPaymentMethod[] = [];
  const rawMethods = map.get(KEY_AGENT_PAYMENT_METHODS);
  if (rawMethods) {
    try {
      const parsed = JSON.parse(rawMethods);
      if (Array.isArray(parsed)) paymentMethods = parsed;
    } catch {}
  }

  let packages: AgentBalancePackage[] = DEFAULT_PACKAGES;
  const rawPkgs = map.get(KEY_AGENT_PACKAGES);
  if (rawPkgs) {
    try {
      const parsed = JSON.parse(rawPkgs);
      if (Array.isArray(parsed) && parsed.length > 0) packages = parsed;
    } catch {}
  }

  return { paymentMethods, packages };
}

export async function saveMasterAgentPaymentConfig(params: {
  paymentMethods?: AgentPaymentMethod[];
  packages?: AgentBalancePackage[];
}) {
  const ops: Promise<any>[] = [];
  if (params.paymentMethods !== undefined) {
    ops.push(
      db.siteConfig.upsert({
        where: { key: KEY_AGENT_PAYMENT_METHODS },
        update: { value: JSON.stringify(params.paymentMethods) },
        create: {
          key: KEY_AGENT_PAYMENT_METHODS,
          value: JSON.stringify(params.paymentMethods),
        },
      })
    );
  }
  if (params.packages !== undefined) {
    ops.push(
      db.siteConfig.upsert({
        where: { key: KEY_AGENT_PACKAGES },
        update: { value: JSON.stringify(params.packages) },
        create: {
          key: KEY_AGENT_PACKAGES,
          value: JSON.stringify(params.packages),
        },
      })
    );
  }
  await Promise.all(ops);
}

/**
 * Computes exact Sub-Agent Credit Balance:
 * Available Balance = Allocated Credit (Bought/Given from Super Admin)
 *                   - Total Player Base Deposits Approved
 *                   - Total Player Bonuses Claimed (Deposit Bonus + Daily Check-in + Referral + Mission + Lucky Wheel + App Download)
 *                   - Manual Balance Added by this Sub-Agent
 *                   + Total Player Withdrawals Approved
 */
export async function getSubAgentBalanceSummary(subAdminId: string) {
  const creditKey = `${KEY_AGENT_CREDIT_PREFIX}${subAdminId}`;
  const ledgerKey = `${KEY_AGENT_LEDGER_PREFIX}${subAdminId}`;

  const [
    cfgRows,
    depositAgg,
    withdrawAgg,
    manualAndBonusNotifs,
    claimedInviteRewards,
    wheelSpinAgg,
  ] = await Promise.all([
    db.siteConfig
      .findMany({
        where: { key: { in: [creditKey, ledgerKey] } },
      })
      .catch(() => []),
    db.deposit
      .aggregate({
        where: {
          status: "APPROVED",
          user: { subAdminId },
        },
        _sum: {
          amount: true,
          bonus: true,
        },
      })
      .catch(() => ({ _sum: { amount: 0, bonus: 0 } })),
    db.withdraw
      .aggregate({
        where: {
          status: "APPROVED",
          user: { subAdminId },
        },
        _sum: { amount: true },
      })
      .catch(() => ({ _sum: { amount: 0 } })),
    db.notification
      .findMany({
        where: {
          user: { subAdminId },
          OR: [
            { title: "Balance Added" },
            { title: { startsWith: "Daily Check-in" } },
            { title: { startsWith: "Mission Reward" } },
            { title: { contains: "App Download" } },
            { title: "Referral Bonus Transfer" },
            { icon: "BONUS" },
          ],
        },
        select: {
          title: true,
          description: true,
          metadata: true,
        },
      })
      .catch(() => []),
    db.claimedInvitationReward
      .findMany({
        where: {
          invitationBonus: { user: { subAdminId } },
        },
        select: {
          reward: { select: { prize: true } },
        },
      })
      .catch(() => []),
    db.luckyWheelSpin
      .aggregate({
        where: {
          prizeValue: { gt: 0 },
          user: { subAdminId },
        },
        _sum: { prizeValue: true },
      })
      .catch(() => ({ _sum: { prizeValue: 0 } })),
  ]);

  const map = new Map<string, string>();
  for (const r of cfgRows) map.set(r.key, r.value);

  const allocatedCredit = Number(map.get(creditKey) ?? 0);

  let ledger: AgentCreditAdjustment[] = [];
  const rawLedger = map.get(ledgerKey);
  if (rawLedger) {
    try {
      const parsed = JSON.parse(rawLedger);
      if (Array.isArray(parsed)) ledger = parsed;
    } catch {}
  }

  let manualAddedByAgent = 0;
  let dailyCheckinBonus = 0;
  let missionBonus = 0;
  let appDownloadBonus = 0;
  let referralCommissionBonus = 0;

  for (const n of manualAndBonusNotifs) {
    const meta = (n.metadata as any) || {};
    const mType = String(meta.type || "");

    if (n.title === "Balance Added" || mType === "balance_added") {
      if (meta.adminId === subAdminId) {
        manualAddedByAgent += Number(meta.amount ?? 0);
      }
      continue;
    }

    let amt = Number(meta.prize ?? meta.rewardAmount ?? meta.amount ?? 0);
    if (!amt || isNaN(amt)) {
      const match = (n.description || "").match(/৳\s*([0-9]+(\.[0-9]+)?)/);
      if (match) amt = parseFloat(match[1]);
    }
    if (amt <= 0) continue;

    if (
      mType === "REFERRAL_COMMISSION_CLAIM" ||
      n.title === "Referral Bonus Transfer"
    ) {
      referralCommissionBonus += amt;
    } else if (
      mType === "MISSION_CLAIM" ||
      n.title?.startsWith("Mission Reward")
    ) {
      missionBonus += amt;
    } else if (
      mType === "APP_DOWNLOAD_BONUS" ||
      n.title?.includes("App Download")
    ) {
      appDownloadBonus += amt;
    } else if (
      mType === "SIGNIN_CLAIM" ||
      n.title?.startsWith("Daily Check-in")
    ) {
      dailyCheckinBonus += amt;
    }
  }

  const referralMilestoneBonus = claimedInviteRewards.reduce(
    (sum, r) => sum + Number(r.reward?.prize ?? 0),
    0
  );
  const luckyWheelBonus = Number(wheelSpinAgg._sum.prizeValue ?? 0);

  const totalPlayerBaseDeposits = Number(depositAgg._sum.amount ?? 0);
  const totalPlayerDepositBonuses = Number(depositAgg._sum.bonus ?? 0);
  const totalPlayerWithdrawals = Number(withdrawAgg._sum.amount ?? 0);

  const totalAllPlayerBonuses = Number(
    (
      totalPlayerDepositBonuses +
      dailyCheckinBonus +
      missionBonus +
      appDownloadBonus +
      referralCommissionBonus +
      referralMilestoneBonus +
      luckyWheelBonus
    ).toFixed(2)
  );

  const totalDeductedForDeposits = Number(
    (totalPlayerBaseDeposits + manualAddedByAgent).toFixed(2)
  );
  const totalReturnedFromWithdraws = Number(totalPlayerWithdrawals.toFixed(2));

  // Core Formula:
  // Available Balance = Allocated Credit - Player Deposits - All Player Bonuses + Player Withdrawals
  const availableBalance = Number(
    (
      allocatedCredit -
      totalDeductedForDeposits -
      totalAllPlayerBonuses +
      totalReturnedFromWithdraws
    ).toFixed(2)
  );

  return {
    subAdminId,
    allocatedCredit: Number(allocatedCredit.toFixed(2)),
    totalPlayerBaseDeposits: Number(totalPlayerBaseDeposits.toFixed(2)),
    totalPlayerDepositBonuses: Number(totalPlayerDepositBonuses.toFixed(2)),
    totalAllPlayerBonuses,
    bonusBreakdown: {
      depositBonus: Number(totalPlayerDepositBonuses.toFixed(2)),
      dailyCheckinBonus: Number(dailyCheckinBonus.toFixed(2)),
      referralBonus: Number(
        (referralCommissionBonus + referralMilestoneBonus).toFixed(2)
      ),
      missionBonus: Number(missionBonus.toFixed(2)),
      luckyWheelBonus: Number(luckyWheelBonus.toFixed(2)),
      appDownloadBonus: Number(appDownloadBonus.toFixed(2)),
    },
    manualAddedByAgent: Number(manualAddedByAgent.toFixed(2)),
    totalDeductedForDeposits,
    totalReturnedFromWithdraws,
    availableBalance,
    ledger,
  };
}

export async function adjustSubAgentCredit(params: {
  subAdminId: string;
  type: "ADD" | "DEDUCT" | "TOPUP_APPROVED";
  amount: number;
  paidCashAmount?: number;
  note: string;
  createdBy: string;
}) {
  const summary = await getSubAgentBalanceSummary(params.subAdminId);
  const delta =
    params.type === "DEDUCT"
      ? -Math.abs(params.amount)
      : Math.abs(params.amount);
  const nextAllocated = Number((summary.allocatedCredit + delta).toFixed(2));

  const newEntry: AgentCreditAdjustment = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    subAdminId: params.subAdminId,
    type: params.type,
    amount: Number(Math.abs(params.amount).toFixed(2)),
    ...(params.paidCashAmount
      ? { paidCashAmount: Number(params.paidCashAmount) }
      : {}),
    note: params.note,
    createdBy: params.createdBy,
    createdAt: new Date().toISOString(),
  };

  const nextLedger = [newEntry, ...summary.ledger].slice(0, 200);
  const creditKey = `${KEY_AGENT_CREDIT_PREFIX}${params.subAdminId}`;
  const ledgerKey = `${KEY_AGENT_LEDGER_PREFIX}${params.subAdminId}`;

  await Promise.all([
    db.siteConfig.upsert({
      where: { key: creditKey },
      update: { value: String(nextAllocated) },
      create: { key: creditKey, value: String(nextAllocated) },
    }),
    db.siteConfig.upsert({
      where: { key: ledgerKey },
      update: { value: JSON.stringify(nextLedger) },
      create: { key: ledgerKey, value: JSON.stringify(nextLedger) },
    }),
  ]);

  return getSubAgentBalanceSummary(params.subAdminId);
}

export async function getAllAgentTopupRequests(): Promise<AgentTopupRequest[]> {
  const row = await db.siteConfig
    .findUnique({ where: { key: KEY_AGENT_TOPUP_REQUESTS } })
    .catch(() => null);
  if (!row?.value) return [];
  try {
    const parsed = JSON.parse(row.value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveAllAgentTopupRequests(list: AgentTopupRequest[]) {
  await db.siteConfig.upsert({
    where: { key: KEY_AGENT_TOPUP_REQUESTS },
    update: { value: JSON.stringify(list.slice(0, 500)) },
    create: {
      key: KEY_AGENT_TOPUP_REQUESTS,
      value: JSON.stringify(list.slice(0, 500)),
    },
  });
}
