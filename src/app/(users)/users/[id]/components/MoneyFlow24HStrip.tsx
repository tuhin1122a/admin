"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import type {
  LedgerSummary,
  LedgerWindow,
} from "@/lib/userProfile/walletLedgerBuilder";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

interface MoneyFlow24HStripProps {
  summary: LedgerSummary | null;
  windowVal: LedgerWindow;
  loading: boolean;
  onChangeWindow: (w: LedgerWindow) => void;
  onRefresh: () => void;
}

export function MoneyFlow24HStrip({
  summary,
  windowVal,
  loading,
  onChangeWindow,
  onRefresh,
}: MoneyFlow24HStripProps) {
  const windows: { key: LedgerWindow; label: string }[] = [
    { key: "24h", label: "Last 24 Hours" },
    { key: "today", label: "Today" },
    { key: "7d", label: "7 Days" },
    { key: "all", label: "All Time" },
  ];

  return (
    <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Money Flow: Where Funds Came From &amp; Went
          </h3>
          <p className="text-[11px] text-slate-400">
            Real-time Opening + Inflow - Outflow = Live Wallet Balance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {windows.map((w) => (
            <button
              key={w.key}
              type="button"
              onClick={() => onChangeWindow(w.key)}
              className={`h-7 px-2.5 text-[11px] font-semibold rounded-[2px] border cursor-pointer transition-colors ${
                windowVal === w.key
                  ? "bg-amber-500 text-black border-amber-500"
                  : "bg-[#070b14] text-slate-300 border-slate-700 hover:border-slate-500"
              }`}
            >
              {w.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="h-7 px-2 text-[11px] rounded-[2px] border border-slate-700 bg-[#070b14] text-slate-300 hover:text-white cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1e293b]">
        {/* Opening */}
        <div className="bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Opening Balance
          </span>
          <p className="text-xl font-bold font-mono tabular-nums text-slate-200 mt-1">
            ৳ {fmt(summary?.openingBalance)}
          </p>
          <p className="text-[10px] text-slate-500 mt-1">
            Before selected window
          </p>
        </div>

        {/* Money In */}
        <div className="bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            + Money In
          </span>
          <p className="text-xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            +৳ {fmt(summary?.totalIn)}
          </p>
          <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-2">
            <span>Dep: ৳{fmt(summary?.deposits)}</span>
            <span>Man: ৳{fmt(summary?.manualAdd)}</span>
            <span>Bon: ৳{fmt(summary?.bonuses)}</span>
            <span>Win: ৳{fmt(summary?.gameWins)}</span>
          </div>
        </div>

        {/* Money Out */}
        <div className="bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
            - Money Out
          </span>
          <p className="text-xl font-bold font-mono tabular-nums text-rose-400 mt-1">
            -৳ {fmt(summary?.totalOut)}
          </p>
          <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-2">
            <span>W/D: ৳{fmt(summary?.withdraws)}</span>
            <span>Man: ৳{fmt(summary?.manualWithdraw)}</span>
            <span>Bet: ৳{fmt(summary?.gameBets)}</span>
          </div>
        </div>

        {/* Closing / Live */}
        <div className="bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            = Live Balance
          </span>
          <p className="text-xl font-bold font-mono tabular-nums text-amber-400 mt-1">
            ৳ {fmt(summary?.currentBalance)}
          </p>
          <p className="text-[10px] font-mono text-slate-400 mt-1">
            Net Change:{" "}
            <span
              className={
                (summary?.netFlow ?? 0) >= 0
                  ? "text-emerald-400"
                  : "text-rose-400"
              }
            >
              {(summary?.netFlow ?? 0) >= 0 ? "+" : ""}৳{fmt(summary?.netFlow)}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
