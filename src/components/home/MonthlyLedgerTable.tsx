"use client";

import React from "react";
import { MonthlyLedgerItem } from "@/type/dashboard";

const fmtTk = (n: number | undefined | null) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

interface Props {
  ledger: MonthlyLedgerItem[];
  selectedMonth: string;
  onSelectMonth: (ym: string) => void;
}

export default function MonthlyLedgerTable({
  ledger,
  selectedMonth,
  onSelectMonth,
}: Props) {
  if (!ledger || ledger.length === 0) return null;

  return (
    <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] flex flex-col">
      <div className="px-3.5 py-2.5 border-b border-[#1e293b] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-[1px] bg-amber-400" />
          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-white">
            MONTHLY ACCOUNTING LEDGER (BDT UTC+6)
          </span>
          <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
            Click any month to inspect its full dashboard session
          </span>
        </div>
        <button
          type="button"
          onClick={() => onSelectMonth("ALL")}
          className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-[2px] border cursor-pointer ${
            selectedMonth === "ALL"
              ? "bg-amber-500 text-black border-amber-500"
              : "bg-[#070b14] text-slate-300 border-[#1e293b] hover:border-amber-500/50"
          }`}
        >
          VIEW ALL TIME
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#1e293b] bg-[#070b14] text-[10px] font-mono uppercase text-slate-400">
              <th className="py-2 px-3">Month Session</th>
              <th className="py-2 px-2 text-right">Deposits</th>
              <th className="py-2 px-2 text-right">Withdraws</th>
              <th className="py-2 px-2 text-right">Net Cash (D−W)</th>
              <th className="py-2 px-2 text-right">Dep Bonus</th>
              <th className="py-2 px-2 text-right">Casino Bet</th>
              <th className="py-2 px-2 text-right">Casino GGR</th>
              <th className="py-2 px-2 text-right">New Players</th>
              <th className="py-2 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e293b]/60 text-xs font-mono">
            {ledger.map((row) => {
              const isSelected = selectedMonth === row.month;
              return (
                <tr
                  key={row.month}
                  onClick={() => onSelectMonth(row.month)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-amber-500/10 hover:bg-amber-500/15"
                      : "hover:bg-[#131c2e]/70"
                  }`}
                >
                  <td className="py-2 px-3 font-bold text-white whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      )}
                      {row.label}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-right text-emerald-400 font-bold tabular-nums whitespace-nowrap">
                    {fmtTk(row.deposits)}
                    <span className="text-[10px] text-slate-500 font-normal ml-1">
                      ({row.depositCount})
                    </span>
                  </td>
                  <td className="py-2 px-2 text-right text-rose-400 font-bold tabular-nums whitespace-nowrap">
                    {fmtTk(row.withdraws)}
                    <span className="text-[10px] text-slate-500 font-normal ml-1">
                      ({row.withdrawCount})
                    </span>
                  </td>
                  <td
                    className={`py-2 px-2 text-right font-bold tabular-nums whitespace-nowrap ${
                      row.netCash >= 0 ? "text-amber-400" : "text-rose-400"
                    }`}
                  >
                    {row.netCash >= 0 ? "+" : ""}
                    {fmtTk(row.netCash)}
                  </td>
                  <td className="py-2 px-2 text-right text-purple-300 tabular-nums whitespace-nowrap">
                    {fmtTk(row.depositBonus)}
                  </td>
                  <td className="py-2 px-2 text-right text-cyan-300 tabular-nums whitespace-nowrap">
                    {fmtTk(row.totalBet)}
                  </td>
                  <td
                    className={`py-2 px-2 text-right font-bold tabular-nums whitespace-nowrap ${
                      row.casinoGgr >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {row.casinoGgr >= 0 ? "+" : ""}
                    {fmtTk(row.casinoGgr)}
                  </td>
                  <td className="py-2 px-2 text-right text-slate-200 tabular-nums">
                    {row.newUsers.toLocaleString()}
                  </td>
                  <td className="py-2 px-3 text-right whitespace-nowrap">
                    {row.isCurrent ? (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        LIVE MONTH
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                        CLOSED
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
