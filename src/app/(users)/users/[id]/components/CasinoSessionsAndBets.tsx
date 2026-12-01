"use client";

import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { GameSessionItem } from "@/type/user";
import {
  CasinoFilterButtons,
  fmtCasino,
  resultBadge,
  ResultFilter,
} from "./CasinoFilterButtons";

interface CasinoSessionsAndBetsProps {
  gameSessions?: GameSessionItem[];
  bets: any[];
  filteredBets: any[];
  betFilter: ResultFilter;
  onChangeBetFilter: (v: ResultFilter) => void;
  onOpenSession: (session: GameSessionItem) => void;
}

export function CasinoSessionsAndBets({
  gameSessions,
  bets,
  filteredBets,
  betFilter,
  onChangeBetFilter,
  onOpenSession,
}: CasinoSessionsAndBetsProps) {
  return (
    <>
      {/* Game Sessions */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Game Sessions
            </h3>
            <p className="text-[11px] text-slate-500">
              Entry / exit balance per game visit — click Rounds for detail
            </p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-[2px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            {gameSessions?.length ?? 0} SESSIONS
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
                <th className="text-left font-semibold px-4 py-2">Game</th>
                <th className="text-left font-semibold px-3 py-2">Time</th>
                <th className="text-right font-semibold px-3 py-2">Entry</th>
                <th className="text-right font-semibold px-3 py-2">Exit</th>
                <th className="text-right font-semibold px-3 py-2">Net P/L</th>
                <th className="text-right font-semibold px-3 py-2">
                  Bet / Win
                </th>
                <th className="text-center font-semibold px-3 py-2">Status</th>
                <th className="text-right font-semibold px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {!gameSessions || gameSessions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No game sessions recorded yet.
                  </td>
                </tr>
              ) : (
                gameSessions.map((session) => {
                  const net =
                    session.netProfit ??
                    (session.endBalance !== null
                      ? session.endBalance - session.startBalance
                      : 0);
                  const mins = session.endedAt
                    ? Math.max(
                        1,
                        Math.round(
                          (new Date(session.endedAt).getTime() -
                            new Date(session.startedAt).getTime()) /
                            60000
                        )
                      )
                    : null;
                  return (
                    <tr
                      key={session.id}
                      className="border-b border-slate-800/70 hover:bg-[#111a2e]"
                    >
                      <td className="px-4 py-2">
                        <div className="font-semibold text-white">
                          {session.gameName}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {session.provider ? `${session.provider} • ` : ""}UID{" "}
                          {session.gameUid}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-300">
                        <div>
                          {moment(session.startedAt).format("DD MMM, hh:mm A")}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {session.endedAt ? `${mins}m` : "In progress"}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-sky-400">
                        ৳ {fmtCasino(session.startBalance)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-white">
                        {session.endBalance !== null ? (
                          `৳ ${fmtCasino(session.endBalance)}`
                        ) : (
                          <span className="text-amber-400">Playing…</span>
                        )}
                      </td>
                      <td
                        className={`px-3 py-2 text-right font-mono tabular-nums font-bold ${
                          net >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {net >= 0 ? "+" : ""}৳ {fmtCasino(net)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        <div className="text-amber-400">
                          ৳ {fmtCasino(session.totalBet)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          ৳ {fmtCasino(session.totalWin)} •{" "}
                          {session.roundsCount} rds
                        </div>
                      </td>
                      <td className="px-3 py-2 text-center">
                        {session.status === "ACTIVE" ? (
                          <Badge className="rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] animate-pulse">
                            LIVE
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="rounded-[2px] border-slate-700 text-slate-400 text-[10px]"
                          >
                            DONE
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenSession(session)}
                          className="h-6 px-2 text-[11px] rounded-[2px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/35 cursor-pointer"
                        >
                          Rounds
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bet History */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Bet History
            </h3>
            <p className="text-[11px] text-slate-500">
              Last {bets.length} rounds (DB + live SoftAPI callbacks)
            </p>
          </div>
          <CasinoFilterButtons
            value={betFilter}
            onChange={onChangeBetFilter}
            counts={{
              all: bets.length,
              win: bets.filter((b) => b.status === "WIN").length,
              loss: bets.filter((b) => b.status === "LOSS").length,
            }}
          />
        </div>
        <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
                <th className="text-left font-semibold px-4 py-2">Round</th>
                <th className="text-left font-semibold px-3 py-2">Game</th>
                <th className="text-right font-semibold px-3 py-2">Stake</th>
                <th className="text-right font-semibold px-3 py-2">Multi</th>
                <th className="text-right font-semibold px-3 py-2">Payout</th>
                <th className="text-center font-semibold px-3 py-2">Result</th>
                <th className="text-right font-semibold px-3 py-2">
                  Balance After
                </th>
                <th className="text-right font-semibold px-4 py-2">Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredBets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No betting history for this filter.
                  </td>
                </tr>
              ) : (
                filteredBets.map((bet, idx) => (
                  <tr
                    key={`${bet.serialNumber}-${idx}`}
                    className="border-b border-slate-800/70 hover:bg-[#111a2e] font-mono"
                  >
                    <td className="px-4 py-1.5 text-white" title={bet.serialNumber}>
                      #{bet.gameRound || bet.serialNumber.slice(0, 14)}
                      {bet.freeSpinBonus && (
                        <span className="ml-1 text-[9px] px-1 rounded-[2px] bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          FS
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-1.5 font-sans">
                      <div className="text-white font-medium">
                        {bet.gameName}
                      </div>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-amber-400">
                      ৳ {fmtCasino(bet.betAmount)}
                    </td>
                    <td
                      className={`px-3 py-1.5 text-right tabular-nums ${
                        bet.multiplier > 1
                          ? "text-emerald-400 font-bold"
                          : "text-slate-500"
                      }`}
                    >
                      {bet.multiplier > 0
                        ? `${bet.multiplier.toFixed(2)}x`
                        : "0.00x"}
                    </td>
                    <td
                      className={`px-3 py-1.5 text-right tabular-nums ${
                        bet.winAmount > 0 ? "text-emerald-400" : "text-slate-500"
                      }`}
                    >
                      ৳ {fmtCasino(bet.winAmount)}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${resultBadge(
                          bet.status
                        )}`}
                      >
                        {bet.status}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-slate-300">
                      ৳ {fmtCasino(bet.creditAmount)}
                    </td>
                    <td className="px-4 py-1.5 text-right text-slate-500 whitespace-nowrap">
                      {moment(bet.createdAt).format("DD MMM, hh:mm:ss A")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
