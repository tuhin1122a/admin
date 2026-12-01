import React from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";

const fmtTk = (n: number | undefined | null) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

interface LiveFeedsRowProps {
  recentBets: any[];
  topGames: any[];
  recentCashier: any[];
}

export function LiveFeedsRow({
  recentBets,
  topGames,
  recentCashier,
}: LiveFeedsRowProps) {
  return (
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
  );
}
