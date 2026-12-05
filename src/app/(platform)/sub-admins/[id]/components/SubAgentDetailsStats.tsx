"use client";

import React from "react";
import { fmtTk } from "../../types";

interface SubAgentDetailsStatsProps {
  agent: {
    playerCount: number;
    customWalletsCount: number;
    totalPlayersWalletBalance: number;
    pendingDepositsCount: number;
    pendingWithdrawsCount: number;
    netProfit: number;
  };
  balanceSummary: {
    availableBalance: number;
    allocatedCredit: number;
    totalPlayerBaseDeposits: number;
    manualAddedByAgent: number;
    totalAllPlayerBonuses: number;
    totalReturnedFromWithdraws: number;
    bonusBreakdown: {
      depositBonus: number;
      dailyCheckinBonus: number;
      referralBonus: number;
      missionBonus: number;
      luckyWheelBonus: number;
      appDownloadBonus: number;
    };
  };
}

export default function SubAgentDetailsStats({
  agent,
  balanceSummary,
}: SubAgentDetailsStatsProps) {
  const b = balanceSummary.bonusBreakdown;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-[#0c1220] border border-emerald-500/30 rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Available Credit
          </p>
          <p
            className={`text-lg font-black font-mono mt-1 ${
              balanceSummary.availableBalance > 0
                ? "text-emerald-400"
                : "text-rose-400"
            }`}
          >
            {fmtTk(balanceSummary.availableBalance)}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Bought: {fmtTk(balanceSummary.allocatedCredit)}
          </p>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Player Deposits
          </p>
          <p className="text-lg font-black font-mono text-rose-400 mt-1">
            -{fmtTk(balanceSummary.totalPlayerBaseDeposits)}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Manual: {fmtTk(balanceSummary.manualAddedByAgent)} • Pend:{" "}
            {agent.pendingDepositsCount}
          </p>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Player Bonuses
          </p>
          <p className="text-lg font-black font-mono text-purple-400 mt-1">
            -{fmtTk(balanceSummary.totalAllPlayerBonuses)}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Deducted from agent credit
          </p>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Player Withdraws
          </p>
          <p className="text-lg font-black font-mono text-emerald-400 mt-1">
            +{fmtTk(balanceSummary.totalReturnedFromWithdraws)}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Returned • Pend: {agent.pendingWithdrawsCount}
          </p>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Net Cashflow
          </p>
          <p
            className={`text-lg font-black font-mono mt-1 ${
              agent.netProfit >= 0 ? "text-amber-400" : "text-rose-400"
            }`}
          >
            {fmtTk(agent.netProfit)}
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Deposit - Withdraw
          </p>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3">
          <p className="text-[10px] font-mono uppercase text-slate-400">
            Players &amp; Wallets
          </p>
          <p className="text-lg font-black font-mono text-sky-400 mt-1">
            {agent.playerCount} Players
          </p>
          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
            Player Bal: {fmtTk(agent.totalPlayersWalletBalance)} •{" "}
            {agent.customWalletsCount} Nos
          </p>
        </div>
      </div>

      {/* 6-Category Bonus Deduction Breakdown */}
      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono">
        <span className="text-[10px] uppercase font-bold text-purple-400">
          Bonus Breakdown:
        </span>
        <span className="text-slate-300">
          Deposit: <strong className="text-white">{fmtTk(b.depositBonus)}</strong>
        </span>
        <span className="text-slate-300">
          Check-in:{" "}
          <strong className="text-white">{fmtTk(b.dailyCheckinBonus)}</strong>
        </span>
        <span className="text-slate-300">
          Referral:{" "}
          <strong className="text-white">{fmtTk(b.referralBonus)}</strong>
        </span>
        <span className="text-slate-300">
          Mission:{" "}
          <strong className="text-white">{fmtTk(b.missionBonus)}</strong>
        </span>
        <span className="text-slate-300">
          Wheel:{" "}
          <strong className="text-white">{fmtTk(b.luckyWheelBonus)}</strong>
        </span>
        <span className="text-slate-300">
          App:{" "}
          <strong className="text-white">{fmtTk(b.appDownloadBonus)}</strong>
        </span>
      </div>
    </div>
  );
}
