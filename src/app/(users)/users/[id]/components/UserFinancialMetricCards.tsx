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
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {/* 1. Live Wallet Balance + Turnover */}
      <div className="rounded-[3px] border border-emerald-500/30 bg-[#0c1220] p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Live Balance
          </span>
          <button
            type="button"
            onClick={onOpenManualWithdraw}
            className="text-[10px] font-mono text-rose-400 hover:underline cursor-pointer"
          >
            Deduct →
          </button>
        </div>
        <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400 my-1">
          ৳ {currentBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </p>

        {editingTurnover ? (
          <div className="flex items-center gap-1 pt-1">
            <Input
              type="number"
              min={0}
              value={turnoverInput}
              onChange={(e) => onTurnoverInputChange(e.target.value)}
              className="h-6 bg-[#070b14] border-slate-700 text-white font-mono text-[11px] px-1.5 rounded-[2px]"
            />
            <Button
              size="sm"
              disabled={savingTurnover}
              onClick={() => onSaveTurnover(parseFloat(turnoverInput || "0"))}
              className="h-6 px-2 text-[10px] bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-[2px]"
            >
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onCancelEditTurnover}
              className="h-6 px-1.5 text-[10px] text-slate-400"
            >
              ✕
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800/70">
            <span className="text-slate-400">
              Turnover:{" "}
              <strong
                className={`font-mono ${
                  currentTurnOver > 0 ? "text-amber-400" : "text-emerald-400"
                }`}
              >
                ৳{currentTurnOver.toLocaleString("en-IN")}
              </strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onStartEditTurnover}
                className="text-slate-300 hover:text-amber-400 underline cursor-pointer"
              >
                Edit
              </button>
              {currentTurnOver > 0 && (
                <button
                  type="button"
                  disabled={savingTurnover}
                  onClick={() => onSaveTurnover(0)}
                  className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Total Deposits */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Deposits
          </span>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-[2px] border border-emerald-500/20">
            {financialOverview?.approvedDepositsCount ?? 0} Approved
          </span>
        </div>
        <p className="text-2xl font-bold font-mono tabular-nums text-white my-1">
          ৳{" "}
          {Number(financialOverview?.totalDeposits ?? 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
          })}
        </p>
        <div className="text-[11px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/70">
          <span>
            Last: <strong className="text-emerald-400 font-mono">৳{Number(financialOverview?.lastDeposits ?? 0).toLocaleString("en-IN")}</strong>
          </span>
          <span>
            Manual: <strong className="text-emerald-300 font-mono">+৳{Number(balanceAudit?.manualAdded ?? 0).toLocaleString("en-IN")}</strong>
          </span>
        </div>
      </div>

      {/* 3. Total Withdrawals */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Withdrawals
          </span>
          <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-[2px] border border-rose-500/20">
            {financialOverview?.approvedWithdrawsCount ?? 0} Paid
          </span>
        </div>
        <p className="text-2xl font-bold font-mono tabular-nums text-rose-400 my-1">
          ৳{" "}
          {Number(financialOverview?.totalWithdraws ?? 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
          })}
        </p>
        <div className="text-[11px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/70">
          <span>
            Last: <strong className="text-rose-400 font-mono">৳{Number(financialOverview?.lastWithdraws ?? 0).toLocaleString("en-IN")}</strong>
          </span>
          <span>
            Manual: <strong className="text-rose-300 font-mono">-৳{Number(balanceAudit?.manualDeducted ?? 0).toLocaleString("en-IN")}</strong>
          </span>
        </div>
      </div>

      {/* 4. House Net P/L & Bonuses */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-3.5 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Net Flow (D - W)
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
        <p
          className={`text-2xl font-bold font-mono tabular-nums my-1 ${
            netCashFlow >= 0 ? "text-emerald-400" : "text-rose-400"
          }`}
        >
          {netCashFlow >= 0 ? "+" : ""}৳{" "}
          {netCashFlow.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </p>
        <div className="text-[11px] text-slate-400 flex justify-between pt-1 border-t border-slate-800/70">
          <span>
            Bonuses:{" "}
            <strong className="text-purple-300 font-mono">
              ৳{Number(bonusBreakdown?.totalBonuses ?? 0).toLocaleString("en-IN")}
            </strong>
          </span>
          <span>
            Pending: {financialOverview?.pendingDepositsCount ?? 0}D /{" "}
            {financialOverview?.pendingWithdrawsCount ?? 0}W
          </span>
        </div>
      </div>
    </div>
  );
}
