"use client";

import React from "react";

export const fmtCasino = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

export type ResultFilter = "ALL" | "WIN" | "LOSS";

export const resultBadge = (status: string) =>
  status === "WIN"
    ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
    : status === "REFUND"
    ? "border-sky-500/40 text-sky-400 bg-sky-500/10"
    : "border-rose-500/40 text-rose-400 bg-rose-500/10";

export function CasinoFilterButtons({
  value,
  onChange,
  counts,
}: {
  value: ResultFilter;
  onChange: (v: ResultFilter) => void;
  counts?: { all: number; win: number; loss: number };
}) {
  const items: { key: ResultFilter; label: string; active: string }[] = [
    {
      key: "ALL",
      label: `All${counts ? ` (${counts.all})` : ""}`,
      active: "bg-amber-500 text-black border-amber-500",
    },
    {
      key: "WIN",
      label: `Wins${counts ? ` (${counts.win})` : ""}`,
      active: "bg-emerald-600 text-white border-emerald-600",
    },
    {
      key: "LOSS",
      label: `Losses${counts ? ` (${counts.loss})` : ""}`,
      active: "bg-rose-600 text-white border-rose-600",
    },
  ];
  return (
    <div className="flex items-center gap-1">
      {items.map((i) => (
        <button
          key={i.key}
          type="button"
          onClick={() => onChange(i.key)}
          className={`text-[11px] font-semibold h-7 px-2.5 rounded-[2px] border cursor-pointer ${
            value === i.key
              ? i.active
              : "border-slate-700 bg-[#070b14] text-slate-300 hover:border-slate-500"
          }`}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}
