"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { MonthlyGgrReport } from "@/lib/ggr/igamingGgr";

const fmt2 = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmt4 = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function GgrBillingPage() {
  const [month, setMonth] = useState(getCurrentMonth);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<MonthlyGgrReport | null>(null);

  const loadReport = useCallback(async (selectedMonth: string) => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/ggr-billing?month=${encodeURIComponent(selectedMonth)}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (res.ok && json?.success) {
        setReport(json.report);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport(month);
  }, [loadReport, month]);

  const totals = report?.totals;

  return (
    <div className="space-y-4 pb-10">
      {/* Header */}
      <div className="rounded-[4px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-amber-400" />
            <h1 className="text-lg font-extrabold text-white tracking-tight">
              GGR &amp; Billing — Monthly Provider Report
            </h1>
            <Badge className="rounded-[2px] bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-mono">
              6% CASINO • 13.5% 9WICKET
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Matches IGAMINGAPIS Monthly GGR Report: Loss = Bet - Win, Final GGR
            = Loss × Provider Rate.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-8 px-2.5 rounded-[3px] bg-[#070b14] border border-slate-700 text-xs font-mono text-white [color-scheme:dark]"
          />
          <Button
            size="sm"
            variant="outline"
            disabled={loading}
            onClick={() => loadReport(month)}
            className="h-8 rounded-[3px] border-slate-700 bg-[#070b14] text-white text-xs cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Bet ({report?.monthLabel || month})
          </span>
          <p className="text-xl font-bold font-mono text-white mt-1">
            ৳ {fmt2(totals?.bet)}
          </p>
          <span className="text-[10px] font-mono text-slate-500">
            {(totals?.rounds ?? 0).toLocaleString()} rounds
          </span>
        </div>

        <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Win
          </span>
          <p className="text-xl font-bold font-mono text-sky-400 mt-1">
            ৳ {fmt2(totals?.win)}
          </p>
        </div>

        <div className="rounded-[3px] border border-emerald-500/30 bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Player Loss (Bet - Win)
          </span>
          <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
            ৳ {fmt2(totals?.loss)}
          </p>
        </div>

        <div className="rounded-[3px] border border-amber-500/30 bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Final GGR Fee
          </span>
          <p className="text-xl font-bold font-mono text-amber-400 mt-1">
            ৳ {fmt4(totals?.finalGgr)}
          </p>
          <span className="text-[10px] font-mono text-slate-500">
            Debited: ৳{fmt4(totals?.debited)}
          </span>
        </div>

        <div className="rounded-[3px] border border-purple-500/30 bg-[#0c1220] p-3.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
            Net Profit After GGR
          </span>
          <p className="text-xl font-bold font-mono text-purple-300 mt-1">
            ৳ {fmt2(totals?.netAfterGgr)}
          </p>
        </div>
      </div>

      {/* By Provider Table */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="px-4 py-3 border-b border-[#1e293b] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              By Provider — {report?.monthLabel || month}
            </h2>
            <p className="text-[11px] text-slate-400">
              Loss = Bet - Win • Final GGR = Loss × Rate (0 if player won the
              month)
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {report?.providers.length ?? 0} Providers
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
                <th className="text-left font-semibold px-4 py-2.5">Provider</th>
                <th className="text-right font-semibold px-3 py-2.5">Bet</th>
                <th className="text-right font-semibold px-3 py-2.5">Win</th>
                <th className="text-right font-semibold px-3 py-2.5">Loss</th>
                <th className="text-center font-semibold px-3 py-2.5">Rate</th>
                <th className="text-right font-semibold px-3 py-2.5">
                  Debited
                </th>
                <th className="text-right font-semibold px-3 py-2.5">
                  Final GGR
                </th>
                <th className="text-right font-semibold px-4 py-2.5">Waived</th>
              </tr>
            </thead>
            <tbody>
              {loading && !report ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400">
                    Loading GGR report...
                  </td>
                </tr>
              ) : !report || report.providers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No betting records found for {month}.
                  </td>
                </tr>
              ) : (
                <>
                  {report.providers.map((row) => (
                    <tr
                      key={row.provider}
                      className="border-b border-slate-800/70 hover:bg-[#111a2e] font-mono"
                    >
                      <td className="px-4 py-2 font-sans font-semibold text-white">
                        {row.provider}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-200">
                        {fmt2(row.bet)}
                      </td>
                      <td className="px-3 py-2 text-right text-sky-400">
                        {fmt2(row.win)}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-semibold ${
                          row.loss >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {fmt2(row.loss)}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${
                            row.rate === 0.135
                              ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                              : "bg-slate-800 text-slate-300 border-slate-700"
                          }`}
                        >
                          {row.rateLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-slate-300">
                        {fmt4(row.debited)}
                      </td>
                      <td className="px-3 py-2 text-right font-bold text-amber-400">
                        {fmt4(row.finalGgr)}
                      </td>
                      <td className="px-4 py-2 text-right text-slate-400">
                        {fmt4(row.waived)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#070b14] border-t-2 border-amber-500/40 font-mono font-bold text-white">
                    <td className="px-4 py-2.5 font-sans uppercase text-amber-400">
                      TOTAL
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {fmt2(totals?.bet)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-sky-400">
                      {fmt2(totals?.win)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-emerald-400">
                      {fmt2(totals?.loss)}
                    </td>
                    <td className="px-3 py-2.5 text-center text-slate-500">
                      —
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {fmt4(totals?.debited)}
                    </td>
                    <td className="px-3 py-2.5 text-right text-amber-400">
                      {fmt4(totals?.finalGgr)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">
                      {fmt4(totals?.waived)}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
