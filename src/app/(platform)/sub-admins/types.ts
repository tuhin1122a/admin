export interface SubAdminItem {
  id: string;
  name: string;
  email: string;
  role: string;
  agentCode: string;
  phone: string;
  isActive: boolean;
  commissionRate: number;
  referralLink: string;
  playerCount: number;
  customWalletsCount: number;
  totalDeposits: number;
  totalWithdraws: number;
  netProfit: number;
  availableBalance: number;
  allocatedCredit: number;
  totalAllPlayerBonuses?: number;
  createdAt: string;
}

export const fmtTk = (n: number | null | undefined) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
