"use client";

import React, { useState } from "react";
import moment from "moment";
import type {
  LedgerSourceType,
  UnifiedLedgerItem,
} from "@/lib/userProfile/walletLedgerBuilder";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

type FilterCat = "ALL" | "DEPOSIT" | "WITHDRAW" | "MANUAL" | "BONUS" | "GAME";

const badgeStyle: Record<LedgerSourceType, { label: string; cls: string }> = {
  DEPOSIT: {
    label: "DEPOSIT",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  WITHDRAW: {
    label: "WITHDRAW",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
  MANUAL_ADD: {
    label: "MANUAL ADD",
    cls: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  },
  MANUAL_WITHDRAW: {
    label: "MANUAL W/D",
    cls: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  },
  BONUS: {
    label: "BONUS",
    cls: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  },
  GAME_BET: {
    label: "GAME BET",
    cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  GAME_WIN: {
    label: "GAME WIN",
    cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
};

interface UnifiedWalletLedgerProps {
  items: UnifiedLedgerItem[];
  loading: boolean;
}

export function UnifiedWalletLedger({
  items,
  loading,
}: UnifiedWalletLedgerProps) {
  const [filter, setFilter] = useState<FilterCat>("ALL");
  const [visibleLimit, setVisibleLimit] = useState(50);

  const filtered =
    filter === "ALL" ? items : items.filter((i) => i.category === filter);
  const shown = filtered.slice(0, visibleLimit);

  const pills: { key: FilterCat; label: string }[] = [
    { key: "ALL", label: `All (${items.length})` },
    {
      key: "DEPOSIT",
      label: `Deposits (${items.filter((i) => i.category === "DEPOSIT").length})`,
    },
    {
      key: "WITHDRAW",
      label: `Withdraws (${items.filter((i) => i.category === "WITHDRAW").length})`,
    },
    {
      key: "MANUAL",
      label: `Manual (${items.filter((i) => i.category === "MANUAL").length})`,
    },
    {
      key: "BONUS",
      label: `Bonuses (${items.filter((i) => i.category === "BONUS").length})`,
    },
    {
      key: "GAME",
      label: `Games (${items.filter((i) => i.category === "GAME").length})`,
    },
  ];

  return (
    <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Unified Wallet Passbook / Ledger
          </h3>
          <p className="text-[11px] text-slate-400">
            Chronological balance audit (Before → After) across all sources
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {pills.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setFilter(p.key);
                setVisibleLimit(50);
              }}
              className={`h-7 px-2 text-[11px] font-semibold rounded-[2px] border cursor-pointer ${
                filter === p.key
                  ? "bg-amber-500 text-black border-amber-500"
                  : "bg-[#070b14] text-slate-300 border-slate-700 hover:border-slate-500"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
              <th className="text-left font-semibold px-4 py-2.5">Time</th>
              <th className="text-left font-semibold px-3 py-2.5">Source</th>
              <th className="text-left font-semibold px-3 py-2.5">Details</th>
              <th className="text-right font-semibold px-3 py-2.5">
                In / Out (+/-)
              </th>
              <th className="text-right font-semibold px-4 py-2.5">
                Balance (Before → After)
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && items.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-slate-400">
                  Loading wallet ledger...
                </td>
              </tr>
            ) : shown.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-slate-500">
                  No wallet movements found in this time window.
                </td>
              </tr>
            ) : (
              shown.map((row) => {
                const badge = badgeStyle[row.type];
                const isCredit = row.amount >= 0;
                return (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-[#111a2e]"
                  >
                    <td className="px-4 py-2 font-mono text-slate-400 whitespace-nowrap">
                      {moment(row.createdAt).format("DD MMM, hh:mm:ss A")}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="text-white font-medium">
                        {row.details}
                      </div>
                      {row.subDetails && (
                        <div className="text-[10px] font-mono text-slate-500 truncate max-w-[260px]">
                          {row.subDetails}
                        </div>
                      )}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                        isCredit ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {isCredit ? "+" : "-"}৳ {fmt(Math.abs(row.amount))}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="text-slate-400">
                        ৳{fmt(row.beforeBalance)}
                      </span>
                      <span className="text-slate-600 mx-1.5">→</span>
                      <span className="text-white font-bold">
                        ৳{fmt(row.afterBalance)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > shown.length && (
        <div className="p-3 text-center border-t border-[#1e293b]">
          <button
            type="button"
            onClick={() => setVisibleLimit((v) => v + 50)}
            className="text-xs font-semibold text-amber-400 hover:underline cursor-pointer"
          >
            Load more ({filtered.length - shown.length} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
