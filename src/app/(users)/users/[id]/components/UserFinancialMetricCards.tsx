"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FetchUserOutput } from "@/type/user";

interface UserFinancialMetricCardsProps {
  data: FetchUserOutput;
  currentBalance: number;
  currentTurnOver: number;
  netCashFlow: number;
  editingTurnover: boolean;
  turnoverInput: string;
  savingTurnover: boolean;
  onTurnoverInputChange: (val: string) => void;
  onStartEditTurnover: () => void;
  onCancelEditTurnover: () => void;
  onSaveTurnover: (nextValue: number) => void;
  onOpenManualWithdraw: () => void;
}

export function UserFinancialMetricCards({
  data,
  currentBalance,
  currentTurnOver,
  netCashFlow,
  editingTurnover,
  turnoverInput,
  savingTurnover,
  onTurnoverInputChange,
  onStartEditTurnover,
  onCancelEditTurnover,
  onSaveTurnover,
  onOpenManualWithdraw,
}: UserFinancialMetricCardsProps) {
  const { financialOverview, balanceAudit, bonusBreakdown } = data;

  return (
    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {/* 1. Live Wallet Balance */}
      <div className="rounded-[3px] border border-emerald-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Current Balance
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            BDT WALLET
          </span>
        </div>
        <div className="my-2">
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            ৳{" "}
            {currentBalance.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex items-center justify-between">
          <span>Withdrawable if Turnover = 0</span>
          <button
            type="button"
            onClick={onOpenManualWithdraw}
            className="text-rose-400 hover:underline font-medium cursor-pointer"
          >
            Deduct →
          </button>
        </div>
      </div>

      {/* 2. Active Wagering Turnover Requirement */}
      <div className="rounded-[3px] border border-amber-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Required Turnover (1x)
          </span>
          {currentTurnOver > 0 ? (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-amber-500/20 text-amber-300 border border-amber-500/40">
              LOCKED
            </span>
          ) : (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              CLEARED
            </span>
          )}
        </div>

        {editingTurnover ? (
          <div className="my-2 flex items-center gap-1.5">
            <Input
              type="number"
              min={0}
              value={turnoverInput}
              onChange={(e) => onTurnoverInputChange(e.target.value)}
              className="h-7 bg-[#070b14] border-slate-700 text-white font-mono text-xs px-2 rounded-[2px]"
            />
            <Button
              size="sm"
              disabled={savingTurnover}
              onClick={() => onSaveTurnover(parseFloat(turnoverInput || "0"))}
              className="h-7 px-2 text-[10px] bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-[2px] cursor-pointer"
            >
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onCancelEditTurnover}
              className="h-7 px-1.5 text-[10px] text-slate-400 hover:text-white rounded-[2px] cursor-pointer"
            >
              ✕
            </Button>
          </div>
        ) : (
          <div className="my-2">
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-400">
              ৳{" "}
              {currentTurnOver.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={onStartEditTurnover}
            className="text-slate-300 hover:text-amber-400 underline cursor-pointer"
          >
            Edit Turnover
          </button>
          {currentTurnOver > 0 && (
            <button
              type="button"
              disabled={savingTurnover}
              onClick={() => onSaveTurnover(0)}
              className="px-2 py-0.5 rounded-[2px] bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold cursor-pointer"
            >
              Clear to ৳0
            </button>
          )}
        </div>
      </div>

      {/* 3. Total Gateway Deposits */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Gateway Deposits
          </span>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-[2px] border border-emerald-500/20">
            {financialOverview?.approvedDepositsCount ?? 0} Approved
          </span>
        </div>
        <div className="my-2">
          <p className="text-2xl font-bold font-mono tabular-nums text-white">
            ৳{" "}
            {Number(financialOverview?.totalDeposits ?? 0).toLocaleString(
              "en-IN",
              { minimumFractionDigits: 2 }
            )}
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex justify-between">
          <span>
            Last:{" "}
            <strong className="text-emerald-400 font-mono">
              ৳
              {Number(financialOverview?.lastDeposits ?? 0).toLocaleString(
                "en-IN"
              )}
            </strong>
          </span>
          <span>
            Manual:{" "}
            <strong className="text-emerald-300 font-mono">
              +৳{Number(balanceAudit?.manualAdded ?? 0).toLocaleString("en-IN")}
            </strong>
          </span>
        </div>
      </div>

      {/* 4. Total Gateway Withdrawals */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Gateway Withdrawals
          </span>
          <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-[2px] border border-rose-500/20">
            {financialOverview?.approvedWithdrawsCount ?? 0} Paid
          </span>
        </div>
        <div className="my-2">
          <p className="text-2xl font-bold font-mono tabular-nums text-rose-400">
            ৳{" "}
            {Number(financialOverview?.totalWithdraws ?? 0).toLocaleString(
              "en-IN",
              { minimumFractionDigits: 2 }
            )}
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex justify-between">
          <span>
            Last:{" "}
            <strong className="text-rose-400 font-mono">
              ৳
              {Number(financialOverview?.lastWithdraws ?? 0).toLocaleString(
                "en-IN"
              )}
            </strong>
          </span>
          <span>
            Manual:{" "}
            <strong className="text-rose-300 font-mono">
              -৳
              {Number(balanceAudit?.manualDeducted ?? 0).toLocaleString(
                "en-IN"
              )}
            </strong>
          </span>
        </div>
      </div>

      {/* 5. Net Cash Flow */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Net Cash Flow (D - W)
          </span>
          <span
            className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border ${
              netCashFlow >= 0
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
            }`}
          >
            {netCashFlow >= 0 ? "HOUSE PROFIT" : "PLAYER AHEAD"}
          </span>
        </div>
        <div className="my-2">
          <p
            className={`text-2xl font-bold font-mono tabular-nums ${
              netCashFlow >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {netCashFlow >= 0 ? "+" : ""}৳{" "}
            {netCashFlow.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex justify-between">
          <span>Pending Dep: {financialOverview?.pendingDepositsCount ?? 0}</span>
          <span>
            Pending Wd: {financialOverview?.pendingWithdrawsCount ?? 0}
          </span>
        </div>
      </div>

      {/* 6. All Bonuses Claimed */}
      <div className="rounded-[3px] border border-purple-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
            Total Bonuses Claimed
          </span>
          <span className="text-[10px] font-mono text-purple-300 bg-purple-500/15 px-1.5 py-0.5 rounded-[2px] border border-purple-500/30">
            6 CATEGORIES
          </span>
        </div>
        <div className="my-2">
          <p className="text-2xl font-bold font-mono tabular-nums text-purple-300">
            ৳{" "}
            {Number(bonusBreakdown?.totalBonuses ?? 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex justify-between">
          <span>
            Dep Bonus: ৳
            {Number(bonusBreakdown?.depositBonus ?? 0).toLocaleString("en-IN")}
          </span>
          <span>
            Other: ৳
            {Number(
              (bonusBreakdown?.totalBonuses ?? 0) -
                (bonusBreakdown?.depositBonus ?? 0)
            ).toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}
