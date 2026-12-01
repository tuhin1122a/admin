/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { useFetchDashboardQuery } from "@/lib/features/dashboardApiSlice";
import Statistics from "@/components/home/statistics";
import CookieLoader from "@/components/loaders/cookie-loader";
import DepositWithdrowChart from "@/components/home/dp-wp-chart";
import SoftApiStatusBanner from "@/components/home/softapi-status-banner";
import SubAdminHeader from "@/components/home/sub-admin-header";
import AgentPayDownloadBanner from "@/components/home/agent-pay-download-banner";
import MonthlyLedgerTable from "@/components/home/MonthlyLedgerTable";
import { getCurrentBdtYearMonth, getRecentBdtMonths } from "@/lib/bdtMonth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const fmtTk = (n: number | undefined | null) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const App: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentBdtYearMonth()
  );
  const [paymentChartFilter, setPaymentChartFilter] = useState("selectedMonth");
  const monthOptions = getRecentBdtMonths(12);

  const handleSelectMonth = (nextMonth: string) => {
    setSelectedMonth(nextMonth);
    setPaymentChartFilter(nextMonth === "ALL" ? "all" : "selectedMonth");
  };

  const { data, isLoading, isFetching, refetch } = useFetchDashboardQuery({
    startDate: "",
    endDate: "",
    paymentFilter: paymentChartFilter,
    month: selectedMonth,
  });

  if (!data || isLoading) {
    return (
      <div className="flex w-full h-[80vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  const isSubAdmin = Boolean(data?.subAdminInfo?.isSubAdmin);
  const pulse = data?.livePulse;
  const topGames = data?.topGames || [];
  const recentBets = data?.recentBets || [];
  const recentCashier = data?.recentCashier || [];

  return (
    <div className="space-y-4 pb-10">
      {/* Top Operator Command Bar */}
      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-[3px] bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 text-lg font-black shrink-0">
            <i className="fa-solid fa-tower-broadcast" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
                {isSubAdmin
                  ? `AGENCY COMMAND CENTER (${data.subAdminInfo?.agentCode})`
                  : "RK444 SPORTSBOOK & CASINO COMMAND CENTER"}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-[2px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                REAL-TIME FEED
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {isSubAdmin
                ? "Live player deposits, withdrawals, bonus deductions & casino bet activity"
                : "Live casino GGR monitor, cashier queue, game telemetry & real-time bet ticker"}
            </p>
          </div>
        </div>

        {/* Quick Operator Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/deposits">
            <Button
              size="sm"
              className="h-8 px-3 rounded-[3px] bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-arrow-down mr-1.5" />
              Deposits ({pulse?.pendingDepositsCount ?? 0})
            </Button>
          </Link>
          <Link href="/withdraws">
            <Button
              size="sm"
              className="h-8 px-3 rounded-[3px] bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-arrow-up mr-1.5" />
              Withdraws ({pulse?.pendingWithdrawsCount ?? 0})
            </Button>
          </Link>
          <Link href="/active-users">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 rounded-[3px] bg-[#111827] border-[#1e293b] text-amber-400 hover:bg-amber-500/10 font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-gamepad mr-1.5" />
              In-Game ({pulse?.liveInGameCount ?? 0})
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            onClick={() => refetch()}
            className="h-8 px-2.5 rounded-[3px] bg-[#111827] border-[#1e293b] text-slate-200 hover:text-white font-mono text-xs cursor-pointer"
          >
            <i
              className={`fa-solid fa-rotate mr-1 ${
                isFetching ? "animate-spin text-amber-400" : ""
              }`}
            />
            Sync
          </Button>
        </div>
      </div>

      {/* Monthly Session Switcher Bar (BDT UTC+6) */}
      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <i className="fa-solid fa-calendar-days" />
            MONTHLY SESSION:
          </span>
          <span className="text-xs font-mono font-bold text-white">
            {data?.selectedMonthMeta?.label || "Current Month"}
          </span>
          {data?.selectedMonthMeta?.isCurrentMonth ? (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              LIVE MONTH (BDT)
            </span>
          ) : data?.selectedMonthMeta?.isAllTime ? (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-sky-500/15 text-sky-300 border border-sky-500/30">
              LIFETIME TOTAL
            </span>
          ) : (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-slate-800 text-slate-300 border border-slate-700">
              ARCHIVED MONTH
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {monthOptions.slice(0, 4).map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => handleSelectMonth(m.value)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] border cursor-pointer transition-colors ${
                selectedMonth === m.value
                  ? "bg-amber-500 text-black border-amber-500"
                  : "bg-[#070b14] text-slate-300 border-[#1e293b] hover:border-amber-500/40"
              }`}
            >
              {m.isCurrent ? `${m.shortLabel} (LIVE)` : m.shortLabel}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleSelectMonth("ALL")}
            className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] border cursor-pointer transition-colors ${
              selectedMonth === "ALL"
                ? "bg-amber-500 text-black border-amber-500"
                : "bg-[#070b14] text-slate-300 border-[#1e293b] hover:border-amber-500/40"
            }`}
          >
            ALL TIME
          </button>
          <select
            value={selectedMonth}
            onChange={(e) => handleSelectMonth(e.target.value)}
            aria-label="Select Month"
            className="h-7 px-2 text-[11px] font-mono font-semibold bg-[#070b14] text-slate-200 border border-[#1e293b] rounded-[2px] focus:outline-none focus:border-amber-400 cursor-pointer"
          >
            {monthOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label} {m.isCurrent ? "(Current)" : ""}
              </option>
            ))}
            <option value="ALL">All Time (Lifetime)</option>
          </select>
        </div>
      </div>

      {/* Sub-Admin Agency Header OR Super Admin SoftAPI & APK Banners */}
      {isSubAdmin && data?.subAdminInfo ? (
        <SubAdminHeader info={data.subAdminInfo} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <SoftApiStatusBanner />
          <AgentPayDownloadBanner />
        </div>
      )}

      {/* Main Financial & Casino Telemetry Cards */}
      <Statistics
        totalUsers={data?.totalUsers}
        activeUsers={data?.activeUsers}
        bannedUsers={data?.bannedUsers}
        payoutsIssued={data?.payoutsIssued}
        pendingWithdrawals={data?.pendingWithdrawals}
        successDeposits={data?.successDeposits}
        totalRevenue={data?.totalRevenue}
        netAdminBalance={data?.netAdminBalance}
        totalUserWalletBalance={data?.totalUserWalletBalance}
        subAdminInfo={data?.subAdminInfo}
        livePulse={pulse}
        selectedMonthMeta={data?.selectedMonthMeta}
      />

      {/* Cashflow Charts + Top Played Casino Games */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0c1220] border border-[#1e293b] px-3.5 py-2 rounded-[3px]">
          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <i className="fa-solid fa-chart-column text-amber-400" />
            CASHIER &amp; P&amp;L ANALYTICS
          </span>
          <div className="flex items-center gap-1 bg-[#070b14] p-0.5 border border-[#1e293b] rounded-[2px]">
            {[
              { id: "selectedMonth", label: data?.selectedMonthMeta?.shortLabel?.toUpperCase() || "THIS MONTH" },
              { id: "7days", label: "7 DAYS" },
              { id: "lastMonth", label: "30 DAYS" },
              { id: "all", label: "ALL TIME" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPaymentChartFilter(f.id)}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] cursor-pointer ${
                  paymentChartFilter === f.id
                    ? "bg-amber-500 text-black"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <DepositWithdrowChart
          data={data.depositWithdraw.data}
          filter={data.depositWithdraw.filter}
        />
      </div>

      {/* Bottom 3-Column Live iGaming Feeds: Live Bet Ticker | Top Games | Live Cashier Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* 1. Live Casino Bet Ticker (5 cols) */}
        <div className="lg:col-span-5 bg-[#0c1220] border border-[#1e293b] rounded-[3px] flex flex-col">
          <div className="px-3.5 py-2.5 border-b border-[#1e293b] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-white">
                LIVE CASINO BET TICKER
              </span>
            </div>
            <Link
              href="/bet-history"
              className="text-[11px] font-mono text-amber-400 hover:underline"
            >
              All Bets →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] bg-[#070b14] text-[10px] font-mono uppercase text-slate-400">
                  <th className="py-2 px-3">Player</th>
                  <th className="py-2 px-2">Game</th>
                  <th className="py-2 px-2 text-right">Stake</th>
                  <th className="py-2 px-3 text-right">Win / Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]/60 text-xs font-mono">
                {recentBets.map((b) => (
                  <tr
                    key={b.id}
                    className="hover:bg-[#131c2e]/60 transition-colors"
                  >
                    <td className="py-2 px-3">
                      <Link
                        href={`/users/${b.userId}`}
                        className="text-blue-400 hover:underline font-bold block truncate max-w-[105px]"
                      >
                        {b.playerPhone}
                      </Link>
                      <span className="text-[10px] text-slate-500">
                        {moment(b.createdAt).format("hh:mm:ss A")}
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <span className="text-white font-semibold truncate block max-w-[120px]">
                        {b.gameName}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right text-amber-300 font-bold">
                      {fmtTk(b.betAmount)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <span
                        className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold border ${
                          b.winAmount > b.betAmount
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                            : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                        }`}
                      >
                        {b.winAmount > 0 ? `+${fmtTk(b.winAmount)}` : "LOSS"}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentBets.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-slate-500 text-xs"
                    >
                      No casino bets recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Top Played Casino Games by Turnover (3 cols) */}
        <div className="lg:col-span-3 bg-[#0c1220] border border-[#1e293b] rounded-[3px] flex flex-col">
          <div className="px-3.5 py-2.5 border-b border-[#1e293b] flex items-center justify-between">
            <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
              <i className="fa-solid fa-fire text-amber-400" />
              HOT GAMES P&amp;L
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              BY TURNOVER
            </span>
          </div>
          <div className="p-3 space-y-2.5 flex-1">
            {topGames.map((g, idx) => (
              <div
                key={`${g.gameUid}-${idx}`}
                className="p-2.5 bg-[#070b14] border border-[#1e293b] rounded-[3px] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-[2px] bg-amber-500/20 text-amber-400 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white truncate">
                      {g.gameName}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                    {g.rounds} rounds • Stake: {fmtTk(g.totalBet)}
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono">
                  <div
                    className={`text-xs font-bold ${
                      g.houseProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {g.houseProfit >= 0 ? "+" : ""}
                    {fmtTk(g.houseProfit)}
                  </div>
                  <div className="text-[9px] text-slate-500 uppercase">
                    House Net
                  </div>
                </div>
              </div>
            ))}
            {topGames.length === 0 && (
              <div className="py-8 text-center text-slate-500 text-xs font-mono">
                No game rounds played yet.
              </div>
            )}
          </div>
        </div>

        {/* 3. Live Cashier Stream: Deposits & Withdrawals (4 cols) */}
        <div className="lg:col-span-4 bg-[#0c1220] border border-[#1e293b] rounded-[3px] flex flex-col">
          <div className="px-3.5 py-2.5 border-b border-[#1e293b] flex items-center justify-between">
            <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
              <i className="fa-solid fa-money-bill-transfer text-emerald-400" />
              RECENT CASHIER STREAM
            </span>
            <Link
              href="/my-statement"
              className="text-[11px] font-mono text-amber-400 hover:underline"
            >
              Statement →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1e293b] bg-[#070b14] text-[10px] font-mono uppercase text-slate-400">
                  <th className="py-2 px-3">Type / Player</th>
                  <th className="py-2 px-2">TrxID</th>
                  <th className="py-2 px-2 text-right">Amount</th>
                  <th className="py-2 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]/60 text-xs font-mono">
                {recentCashier.map((c) => (
                  <tr
                    key={`${c.type}-${c.id}`}
                    className="hover:bg-[#131c2e]/60 transition-colors"
                  >
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1 py-0.2 text-[9px] font-bold rounded-[2px] ${
                            c.type === "DEPOSIT"
                              ? "bg-emerald-500/20 text-emerald-400"
                              : "bg-rose-500/20 text-rose-400"
                          }`}
                        >
                          {c.type === "DEPOSIT" ? "DEP" : "WD"}
                        </span>
                        <Link
                          href={`/users/${c.userId}`}
                          className="text-white hover:text-amber-400 font-bold truncate max-w-[95px]"
                        >
                          {c.playerPhone}
                        </Link>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {moment(c.createdAt).fromNow()}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-[11px] text-slate-300 truncate max-w-[90px]">
                      {c.trxId}
                    </td>
                    <td
                      className={`py-2 px-2 text-right font-bold ${
                        c.type === "DEPOSIT"
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {c.type === "DEPOSIT" ? "+" : "-"}
                      {fmtTk(c.amount)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <Badge
                        className={`rounded-[2px] text-[9px] px-1.5 py-0 font-mono ${
                          c.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                            : c.status === "REJECTED"
                            ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                            : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                        }`}
                      >
                        {c.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {recentCashier.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-slate-500 text-xs"
                    >
                      No cashier transactions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Monthly Performance & Accounting Ledger (6-Month BDT Comparison) */}
      {data?.monthlyLedger && (
        <MonthlyLedgerTable
          ledger={data.monthlyLedger}
          selectedMonth={selectedMonth}
          onSelectMonth={handleSelectMonth}
        />
      )}
    </div>
  );
};

export default App;
