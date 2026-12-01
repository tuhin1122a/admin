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

export interface StatementSummary {
  totalGiven: number;
  totalManualGiven: number;
  totalDepositGiven: number;
  totalBonusGiven?: number;
  givenCount: number;
  manualGivenCount?: number;
  depositGivenCount?: number;
  bonusGivenCount?: number;
  totalTaken: number;
  totalManualTaken: number;
  totalWithdrawTaken: number;
  takenCount: number;
  manualTakenCount?: number;
  withdrawTakenCount?: number;
  netDifference: number;
  isSubAdmin?: boolean;
  ggrBalance?: number | null;
  bonusBreakdown?: {
    depositBonus: number;
    dailyCheckinBonus: number;
    referralBonus: number;
    missionCashbackBonus: number;
    luckyWheelBonus: number;
    appDownloadBonus: number;
  };
}
