/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import {
  LivePulseStats,
  PeriodStats,
  SelectedMonthMeta,
  SubAdminDashboardInfo,
} from "@/type/dashboard";
import { useState } from "react";
import Link from "next/link";

const fmtMoney = (n: number | undefined | null) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const Statistics = ({
  totalRevenue,
  activeUsers,
  bannedUsers,
  totalUsers,
  payoutsIssued,
  pendingWithdrawals,
  netAdminBalance,
  totalUserWalletBalance,
  subAdminInfo,
  livePulse,
  selectedMonthMeta,
}: {
  totalUsers?: PeriodStats;
  activeUsers?: PeriodStats;
  bannedUsers?: PeriodStats;
  totalRevenue?: PeriodStats;
  payoutsIssued?: PeriodStats;
  pendingWithdrawals?: PeriodStats;
  successDeposits?: PeriodStats;
  netAdminBalance?: PeriodStats;
  totalUserWalletBalance?: number;
  subAdminInfo?: SubAdminDashboardInfo | null;
  livePulse?: LivePulseStats;
  selectedMonthMeta?: SelectedMonthMeta;
}) => {
  const isAgent = Boolean(subAdminInfo?.isSubAdmin);
  const [period, setPeriod] = useState<"selectedMonth" | "7days" | "all">("selectedMonth");

  const getVal = (stat?: PeriodStats) => {
    if (!stat) return 0;
    if (period === "7days") return stat.last7Days;
    if (period === "selectedMonth") return stat.selectedMonth ?? stat.allTime;
    return stat.allTime;
  };

  const monthTag = selectedMonthMeta?.isAllTime
    ? "ALL TIME"
    : selectedMonthMeta?.shortLabel?.toUpperCase() || "THIS MONTH";

  const showMonthlyCasino = period === "selectedMonth" && !selectedMonthMeta?.isAllTime;
  const show7DayCasino = period === "7days";
  const casinoTurnover = show7DayCasino
    ? livePulse?.last7DaysBetsTurnover ?? 0
    : showMonthlyCasino
    ? livePulse?.monthBetsTurnover ?? 0
    : livePulse?.totalBetsTurnover ?? 0;
  const casinoWins = show7DayCasino
    ? livePulse?.last7DaysPlayerWins ?? 0
    : showMonthlyCasino
    ? livePulse?.monthPlayerWins ?? 0
    : livePulse?.totalPlayerWins ?? 0;
  const casinoEdge = show7DayCasino
    ? livePulse?.last7DaysHouseEdge ?? 0
    : showMonthlyCasino
    ? livePulse?.monthHouseEdge ?? 0
    : livePulse?.houseGamingEdge ?? 0;
  const casinoRounds = show7DayCasino
    ? livePulse?.last7DaysRoundsPlayed ?? 0
    : showMonthlyCasino
    ? livePulse?.monthRoundsPlayed ?? 0
    : livePulse?.totalRoundsPlayed ?? 0;

  const depositsVal = getVal(totalRevenue);
  const withdrawsVal = getVal(payoutsIssued);
  const netCashVal = getVal(netAdminBalance);
  const totalPlayersVal = getVal(totalUsers);
  const activePlayersVal = getVal(activeUsers);
  const bannedPlayersVal = getVal(bannedUsers);

  return (
    <div className="space-y-3 mb-5">
      {/* Section Header & Period Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0c1220] border border-[#1e293b] px-3.5 py-2 rounded-[3px]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-[1px] bg-amber-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200 font-mono">
            {isAgent
              ? "AGENCY FINANCIAL & GAMING TELEMETRY"
              : "SPORTSBOOK & CASINO EXECUTIVE TELEMETRY"}
          </span>
        </div>
        <div className="flex items-center gap-1 bg-[#070b14] p-0.5 border border-[#1e293b] rounded-[2px]">
          {(
            [
              ["selectedMonth", monthTag],
              ["7days", "7 DAYS"],
              ["all", "ALL TIME"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPeriod(key)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] transition-colors cursor-pointer ${
                period === key
                  ? "bg-amber-500 text-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ROW 1: 4 Primary Financial & Gaming Hero Terminals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Total Approved Deposits */}
        <div className="bg-[#0c1220] border border-[#1e293b] border-l-4 border-l-emerald-500 rounded-[3px] p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              {isAgent ? "MY PLAYERS DEPOSITS" : "TOTAL CASH DEPOSITS"}
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-[2px]">
              INFLOW
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-400 my-1.5 truncate">
            {fmtMoney(depositsVal)}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#1e293b]/80">
            <span>
              Today:{" "}
              <strong className="text-white">
                {fmtMoney(livePulse?.todayDeposits)}
              </strong>{" "}
              ({livePulse?.todayDepositsCount ?? 0})
            </span>
            <Link
              href="/deposits"
              className="text-emerald-400 hover:underline font-bold"
            >
              Pending: {livePulse?.pendingDepositsCount ?? 0} →
            </Link>
          </div>
        </div>

        {/* Card 2: Total Approved Withdrawals */}
        <div className="bg-[#0c1220] border border-[#1e293b] border-l-4 border-l-rose-500 rounded-[3px] p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              {isAgent ? "MY PLAYERS WITHDRAWS" : "TOTAL PAYOUTS ISSUED"}
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-[2px]">
              OUTFLOW
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-rose-400 my-1.5 truncate">
            {fmtMoney(withdrawsVal)}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#1e293b]/80">
            <span>
              Today:{" "}
              <strong className="text-white">
                {fmtMoney(livePulse?.todayWithdraws)}
              </strong>{" "}
              ({livePulse?.todayWithdrawsCount ?? 0})
            </span>
            <Link
              href="/withdraws"
              className="text-rose-400 hover:underline font-bold"
            >
              Queue: {livePulse?.pendingWithdrawsCount ?? 0} (
              {fmtMoney(livePulse?.pendingWithdrawsAmount)})
            </Link>
          </div>
        </div>

        {/* Card 3: Net Cash Flow OR Sub-Agent Credit Balance */}
        {isAgent && subAdminInfo ? (
          <div className="bg-[#0c1220] border border-[#1e293b] border-l-4 border-l-amber-400 rounded-[3px] p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                MY AGENT CREDIT BALANCE
              </span>
              <Link
                href="/sub-admins"
                className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-amber-500 text-black rounded-[2px]"
              >
                + TOP UP
              </Link>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono text-amber-400 my-1.5 truncate">
              {fmtMoney(subAdminInfo.availableBalance)}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#1e293b]/80">
              <span>
                Bought:{" "}
                <strong className="text-white">
                  {fmtMoney(subAdminInfo.allocatedCredit)}
                </strong>
              </span>
              <span className="text-purple-400">
                Bonus Used: -{fmtMoney(subAdminInfo.totalAllPlayerBonuses)}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-[#0c1220] border border-[#1e293b] border-l-4 border-l-amber-400 rounded-[3px] p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                NET CASH FLOW (DEP − WD)
              </span>
              <span
                className={`px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] border ${
                  netCashVal >= 0
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                }`}
              >
                {netCashVal >= 0 ? "PROFIT" : "DEFICIT"}
              </span>
            </div>
            <div
              className={`text-xl sm:text-2xl font-black font-mono my-1.5 truncate ${
                netCashVal >= 0 ? "text-amber-400" : "text-rose-400"
              }`}
            >
              {netCashVal >= 0 ? "+" : ""}
              {fmtMoney(netCashVal)}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#1e293b]/80">
              <span>
                Today Net:{" "}
                <strong
                  className={
                    (livePulse?.todayNetCash ?? 0) >= 0
                      ? "text-emerald-400"
                      : "text-rose-400"
                  }
                >
                  {fmtMoney(livePulse?.todayNetCash)}
                </strong>
              </span>
              <Link
                href="/my-statement"
                className="text-amber-400 hover:underline font-bold"
              >
                Ledger →
              </Link>
            </div>
          </div>
        )}

        {/* Card 4: Casino Turnover & House Win */}
        <div className="bg-[#0c1220] border border-[#1e293b] border-l-4 border-l-cyan-400 rounded-[3px] p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              CASINO BET TURNOVER
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded-[2px]">
              {casinoRounds.toLocaleString()} ROUNDS
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-cyan-400 my-1.5 truncate">
            {fmtMoney(casinoTurnover)}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-[#1e293b]/80">
            <span>
              Wins:{" "}
              <strong className="text-white">
                {fmtMoney(casinoWins)}
              </strong>
            </span>
            <span
              className={
                casinoEdge >= 0
                  ? "text-emerald-400 font-bold"
                  : "text-rose-400 font-bold"
              }
            >
              GGR: {casinoEdge >= 0 ? "+" : ""}
              {fmtMoney(casinoEdge)}
            </span>
          </div>
        </div>
      </div>

      {/* ROW 2: 4 Compact Secondary Telemetry Strips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              {isAgent ? "MY PLAYERS WALLET" : "PLAYERS WALLET LIABILITY"}
            </div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-sky-400 mt-0.5">
              {fmtMoney(totalUserWalletBalance)}
            </div>
          </div>
          <i className="fa-solid fa-wallet text-sky-400/70 text-lg" />
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              {isAgent ? "MY REGISTERED PLAYERS" : "TOTAL REGISTERED PLAYERS"}
            </div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-white mt-0.5">
              {totalPlayersVal.toLocaleString()}{" "}
              <span className="text-[11px] text-emerald-400 font-normal">
                ({activePlayersVal} active)
              </span>
            </div>
          </div>
          <i className="fa-solid fa-users text-blue-400/70 text-lg" />
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              LIVE IN-GAME NOW (15M)
            </div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {livePulse?.liveInGameCount ?? 0} Playing
            </div>
          </div>
          <Link
            href="/active-users"
            className="text-[11px] font-mono text-amber-400 hover:underline"
          >
            View →
          </Link>
        </div>

        <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              {isAgent ? "AGENCY NET P&L" : "SUSPENDED / BANNED"}
            </div>
            <div className="text-base sm:text-lg font-extrabold font-mono text-rose-400 mt-0.5">
              {isAgent
                ? fmtMoney(netCashVal)
                : `${bannedPlayersVal.toLocaleString()} Accounts`}
            </div>
          </div>
          <i className="fa-solid fa-shield-halved text-rose-400/70 text-lg" />
        </div>
      </div>
    </div>
  );
};

export default Statistics;
