export type RevenuePayoutStat = {
  date: string;
  revenue: number;
  payouts: number;
};

export type DepositsWithdrawalsStat = {
  filter: string;
  from: string;
  to: string;
  data: {
    date: string;
    deposits: number;
    withdraws: number;
    revenue: number;
  }[];
};

export type RecentTransaction = {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  } | null;
};

export type PeriodStats = {
  last7Days: number;
  last30Days: number;
  selectedMonth?: number;
  allTime: number;
};

export type MonthlyLedgerItem = {
  month: string; // YYYY-MM
  label: string; // Dec 2026
  isCurrent: boolean;
  deposits: number;
  depositCount: number;
  depositBonus: number;
  withdraws: number;
  withdrawCount: number;
  netCash: number;
  totalBet: number;
  totalWin: number;
  casinoGgr: number;
  rounds: number;
  newUsers: number;
};

export type SelectedMonthMeta = {
  month: string; // "YYYY-MM" or "ALL"
  label: string;
  shortLabel: string;
  isCurrentMonth: boolean;
  isAllTime: boolean;
};

export type SubAdminDashboardInfo = {
  isSubAdmin: boolean;
  agentCode: string;
  commissionRate: number;
  phone: string;
  referralLink: string;
  commissionEarned: number;
  myBankingCount: number;
  availableBalance?: number;
  allocatedCredit?: number;
  totalDeductedForDeposits?: number;
  totalAllPlayerBonuses?: number;
  totalReturnedFromWithdraws?: number;
};

export type LivePulseStats = {
  todayDeposits: number;
  todayDepositsCount: number;
  todayWithdraws: number;
  todayWithdrawsCount: number;
  todayNetCash: number;
  pendingDepositsCount: number;
  pendingDepositsAmount: number;
  pendingWithdrawsCount: number;
  pendingWithdrawsAmount: number;
  liveInGameCount: number;
  totalBetsTurnover: number;
  totalPlayerWins: number;
  houseGamingEdge: number;
  totalRoundsPlayed: number;
  todayBetsTurnover: number;
  todayPlayerWins: number;
  todayHouseEdge: number;
  monthBetsTurnover?: number;
  monthPlayerWins?: number;
  monthHouseEdge?: number;
  monthRoundsPlayed?: number;
  monthDepositBonus?: number;
  last7DaysBetsTurnover?: number;
  last7DaysPlayerWins?: number;
  last7DaysHouseEdge?: number;
  last7DaysRoundsPlayed?: number;
};

export type TopCasinoGameItem = {
  gameName: string;
  gameUid: string;
  rounds: number;
  totalBet: number;
  totalWin: number;
  houseProfit: number;
};

export type LiveBetTickerItem = {
  id: string;
  playerPhone: string;
  playerId: string;
  userId: string;
  gameName: string;
  betAmount: number;
  winAmount: number;
  status: string;
  createdAt: string;
};

export type RecentCashierItem = {
  id: string;
  type: "DEPOSIT" | "WITHDRAW";
  amount: number;
  status: string;
  method: string;
  trxId: string;
  playerPhone: string;
  playerId: string;
  userId: string;
  createdAt: string;
};

export type DashboardOverviewResponse = {
  totalUsers: PeriodStats;
  activeUsers: PeriodStats;
  bannedUsers: PeriodStats;
  totalRevenue: PeriodStats;
  payoutsIssued: PeriodStats;
  pendingWithdrawals: PeriodStats;
  successDeposits: PeriodStats;
  totalUserWalletBalance?: number;
  netAdminBalance?: PeriodStats;
  subAdminInfo?: SubAdminDashboardInfo | null;
  livePulse?: LivePulseStats;
  topGames?: TopCasinoGameItem[];
  recentBets?: LiveBetTickerItem[];
  recentCashier?: RecentCashierItem[];
  conversionRate: number;
  revenue: number;
  depositWithdraw: DepositsWithdrawalsStat;
  recentTransactions: RecentTransaction[];
  selectedMonthMeta?: SelectedMonthMeta;
  monthlyLedger?: MonthlyLedgerItem[];
  filteredData?: {
    totalUsers: number;
    activeUsers: number;
    bannedUsers: number;
    totalRevenue: number;
    payoutsIssued: number;
    pendingWithdrawals: number;
    successDeposits: number;
  };
};

export type DashboardOverviewQueryParams = {
  startDate?: string;
  endDate?: string;
  paymentFilter?: string;
  month?: string; // "YYYY-MM" or "ALL"
};
