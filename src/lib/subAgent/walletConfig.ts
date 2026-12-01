/* eslint-disable @typescript-eslint/no-explicit-any */
import { db } from "@/lib/db";

export interface AgentPaymentMethod {
  id: string;
  provider: string;
  number: string;
  type: string;
  instructions?: string;
  isActive: boolean;
}

export interface AgentBalancePackage {
  id: string;
  payAmount: number;
  creditAmount: number;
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

export const KEY_AGENT_PAYMENT_METHODS = "SUBAGENT_MASTER_PAYMENT_METHODS";
export const KEY_AGENT_PACKAGES = "SUBAGENT_BALANCE_PACKAGES";
export const KEY_AGENT_TOPUP_REQUESTS = "SUBAGENT_TOPUP_REQUESTS";
export const KEY_AGENT_CREDIT_PREFIX = "SUBAGENT_ALLOCATED_CREDIT_";
export const KEY_AGENT_LEDGER_PREFIX = "SUBAGENT_CREDIT_LEDGER_";

const DEFAULT_PACKAGES: AgentBalancePackage[] = [
  { id: "pkg-1", payAmount: 1500, creditAmount: 5000, label: "Starter Pack" },
  { id: "pkg-2", payAmount: 3000, creditAmount: 10000, label: "Popular Pack" },
  { id: "pkg-3", payAmount: 6000, creditAmount: 20000, label: "Pro Pack" },
  {
    id: "pkg-4",
    payAmount: 15000,
    creditAmount: 50000,
    label: "VIP Master Pack",
  },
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

  const map = new Map<string, string>(rows.map((r) => [r.key, r.value]));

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
