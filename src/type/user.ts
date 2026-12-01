

import { Prisma } from "@prisma/client";

export interface UsersFetchInput {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserTableItem {
  id: string;
  playerId: string;
  phone: string;
  isBanned: boolean;
  canDeposit?: boolean;
  canWithdraw?: boolean;
  canPlayGame?: boolean;
  canClaimBonus?: boolean;
  createdAt: Date | string;
  wallet: {
    balance: number;
    currency: string;
    turnOver?: number;
  } | null;
  bettingRecord: {
    totalBet: number;
    totalWin: number;
    winRate: number;
    playerNetLoss?: number;
    ggrDeducted?: number;
  } | null;
  financials: {
    totalDeposit: number;
    totalWithdraw: number;
    netProfit: number;
  };
  bonuses?: {
    dailyBonus: number;
    referralBonus: number;
    spinBonus: number;
    totalBonuses: number;
  };
  gameStatus: {
    isPlaying: boolean;
    isOnline?: boolean;
    platform?: "app" | "web" | string;
    device?: string;
    ip?: string;
    location?: string;
    isp?: string;
    lastGameName?: string;
    lastActiveAt?: string;
  };
  subAdmin?: {
    id: string;
    name: string;
    agentCode: string;
  } | null;
}

export interface UsersFetchOutput {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  summary?: {
    livePlayingCount: number;
    onlineNowCount: number;
    activeTodayCount: number;
    appActiveCount?: number;
    webActiveCount?: number;
    totalPlayerNetLoss: number;
    totalGgrDeducted: number;
  };
  users: UserTableItem[];
}

export interface BetHistoryItem {
  serialNumber: string;
  gameUid: string;
  gameName: string;
  gameRound?: string;
  betAmount: number;
  winAmount: number;
  multiplier: number;
  creditAmount: number;
  status: "WIN" | "LOSS" | "REFUND";
  freeSpinBonus?: string;
  createdAt: string;
}

export interface BonusBreakdown {
  depositBonus?: number;
  depositBonusCount?: number;
  dailyBonus: number;
  dailyBonusCount: number;
  referralBonus: number;
  referralBonusCount: number;
  missionBonus?: number;
  missionBonusCount?: number;
  spinBonus: number;
  spinBonusCount: number;
  appDownloadBonus?: number;
  appDownloadBonusCount?: number;
  totalBonuses: number;
}

export interface BalanceAudit {
  currentBalance: number;
  turnOver?: number;
  totalDeposits: number;
  totalWithdraws: number;
  manualAdded?: number;
  manualDeducted?: number;
  totalBonuses: number;
  totalBet: number;
  totalWin: number;
  totalLoss: number;
  netGamingResult: number;
  estimatedInflow: number;
  estimatedOutflow: number;
}

export interface BoundWithdrawalCard {
  id: string;
  walletNumber: string;
  cardNumber: string;
  paymentWalletId: string;
  walletName: string;
  isActive: boolean;
  createdAt: string;
}

export interface ReferredPlayerItem {
  id: string;
  playerId: string;
  phone: string;
  name: string;
  createdAt: string;
}

export interface GameBreakdownItem {
  gameUid: string;
  gameName: string;
  provider: string | null;
  rounds: number;
  winRounds: number;
  lossRounds: number;
  totalBet: number;
  totalWin: number;
  playerNet: number; // totalWin - totalBet
  lastPlayedAt: string;
}

export interface GameSessionItem {
  id: string;
  userId: string;
  gameUid: string;
  gameName: string;
  provider?: string | null;
  startBalance: number;
  endBalance: number | null;
  netProfit: number | null;
  totalBet: number;
  totalWin: number;
  roundsCount: number;
  status: "ACTIVE" | "COMPLETED" | string;
  startedAt: string;
  endedAt?: string | null;
}

export interface FetchUserOutput {
  success: boolean;
  currentRole?: "ADMIN" | "SUBADMIN" | string;
  user: Prisma.UserGetPayload<{ include: { wallet: true } }> & {
    subAdmin?: {
      id: string;
      name: string;
      agentCode: string | null;
      phone: string | null;
    } | null;
  };
  referrer?: {
    id: string;
    playerId: string;
    phone: string;
    name: string;
  } | null;
  referredUsers?: ReferredPlayerItem[];
  boundCards?: {
    hasTransactionPin: boolean;
    ownerName: string | null;
    cards: BoundWithdrawalCard[];
  };
  financialOverview: {
    totalDeposits: number;
    totalWithdraws: number;
    lastDeposits: number;
    lastDepositAt?: string | null;
    lastWithdraws: number;
    lastWithdrawAt?: string | null;
    approvedDepositsCount: number;
    approvedWithdrawsCount?: number;
    pendingDepositsCount?: number;
    pendingWithdrawsCount?: number;
  };
  bettingStatistics: {
    totalBet: number;
    totalWin: number;
    totalLosss: number;
    winRate: number;
  };
  bonusBreakdown?: BonusBreakdown;
  balanceAudit?: BalanceAudit;
  gameBreakdown?: GameBreakdownItem[];
  gameSessions?: GameSessionItem[];
  gameStatus?: {
    isPlaying: boolean;
    isOnline?: boolean;
    platform?: "app" | "web" | string;
    device?: string;
    ip?: string;
    location?: string;
    isp?: string;
    lastGameName?: string;
    lastActiveAt?: string;
  };
  latestTransactions: any[];
  betHistory?: BetHistoryItem[];
}
export interface UserSuspensionInput {
  id: string;
  actionType: "BAN" | "UNBAN";
}
