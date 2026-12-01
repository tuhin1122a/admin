"use client";

import React, { useState } from "react";
import moment from "moment";
import { FetchUserOutput } from "@/type/user";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { toast } from "sonner";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

type TypeFilter = "ALL" | "deposit" | "withdraw";

const statusClass = (s: string) =>
  s === "APPROVED"
    ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
    : s === "PENDING"
    ? "border-amber-500/40 text-amber-400 bg-amber-500/10"
    : "border-rose-500/40 text-rose-400 bg-rose-500/10";

export function UserCashierTab({ data }: { data: FetchUserOutput }) {
  const txs = data.latestTransactions || [];
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");

  const filtered = txs.filter((t: any) =>
    typeFilter === "ALL" ? true : t.type === typeFilter
  );

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied: ${text}`);
  };

  const tabs: { key: TypeFilter; label: string }[] = [
    { key: "ALL", label: `All (${txs.length})` },
    { key: "deposit", label: `Deposits (${txs.filter((t: any) => t.type === "deposit").length})` },
    { key: "withdraw", label: `Withdrawals (${txs.filter((t: any) => t.type === "withdraw").length})` },
  ];

  return (
    <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Cashier History</h3>
          <p className="text-[11px] text-slate-500">Latest deposits & withdrawals with gateway, number and TrxID</p>
        </div>
        <div className="flex items-center gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTypeFilter(t.key)}
              className={`text-[11px] font-semibold h-7 px-2.5 rounded-[2px] border cursor-pointer ${
                typeFilter === t.key
                  ? "bg-amber-500 text-black border-amber-500"
                  : "border-slate-700 bg-[#070b14] text-slate-300 hover:border-slate-500"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
              <th className="text-left font-semibold px-4 py-2">Type</th>
              <th className="text-left font-semibold px-3 py-2">Gateway</th>
              <th className="text-left font-semibold px-3 py-2">Player Number</th>
              <th className="text-left font-semibold px-3 py-2">TrxID</th>
              <th className="text-right font-semibold px-3 py-2">Amount</th>
              <th className="text-right font-semibold px-3 py-2">Bonus</th>
              <th className="text-center font-semibold px-3 py-2">Status</th>
              <th className="text-right font-semibold px-4 py-2">Date / Time</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-10 text-slate-500">
                  No transactions found.
                </td>
              </tr>
            ) : (
              filtered.map((t: any) => {
                const isDep = t.type === "deposit";
                const number = isDep ? t.senderNumber : t.walletNumber;
                return (
                  <tr key={`${t.type}-${t.id}`} className="border-b border-slate-800/70 hover:bg-[#111a2e]">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${
                            isDep
                              ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                              : "border-sky-500/30 text-sky-400 bg-sky-500/10"
                          }`}
                        >
                          <i className={`fa-solid ${isDep ? "fa-arrow-down" : "fa-arrow-up"} mr-1`}></i>
                          {isDep ? "DEPOSIT" : "WITHDRAW"}
                        </span>
                        {t.isManual && (
                          <span className="text-[9px] font-mono font-bold px-1 py-0.5 rounded-[2px] border border-amber-500/40 bg-amber-500/15 text-amber-300">
                            MANUAL
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getOfficialWalletLogo(t.walletName)}
                          alt={t.walletName}
                          className="w-6 h-6 rounded-[2px] object-contain bg-white p-0.5"
                        />
                        <span className="text-slate-200 font-medium">{t.walletName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {number ? (
                        <button type="button" onClick={() => copy(number)} className="hover:text-amber-400 cursor-pointer">
                          {number}
                        </button>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">
                      {t.trxID ? (
                        <button type="button" onClick={() => copy(t.trxID)} className="hover:text-amber-400 cursor-pointer">
                          {t.trxID}
                        </button>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono tabular-nums font-bold ${isDep ? "text-emerald-400" : "text-rose-400"}`}>
                      {isDep ? "+" : "-"}৳ {fmt(t.amount)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-purple-300">
                      {Number(t.bonus ?? 0) > 0 ? `+৳ ${fmt(t.bonus)}` : <span className="text-slate-600">—</span>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${statusClass(t.status)}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-slate-400 whitespace-nowrap">
                      {moment(t.createdAt).format("DD MMM YYYY, hh:mm A")}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 border-t border-[#1e293b] text-[11px] text-slate-500">
        Showing {filtered.length} of latest {txs.length} transactions
      </div>
    </section>
  );
}
