"use client";

import React from "react";
import moment from "moment";
import { fmtCasino } from "./CasinoFilterButtons";

interface CasinoGameBreakdownSectionProps {
  gamesList: any[];
  filteredGames: any[];
  totalGameLossAbs: number;
  gameSort: "ALL" | "LOST" | "WON";
  onChangeGameSort: (sort: "ALL" | "LOST" | "WON") => void;
}

export function CasinoGameBreakdownSection({
  gamesList,
  filteredGames,
  totalGameLossAbs,
  gameSort,
  onChangeGameSort,
}: CasinoGameBreakdownSectionProps) {
  return (
    <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Game-by-Game Win &amp; Loss Breakdown
          </h3>
          <p className="text-[11px] text-slate-500">
            Exact profit or loss per game across all deposits and bonus funds
          </p>
        </div>
        <div className="flex items-center gap-1">
          {(
            [
              {
                key: "ALL",
                label: `All Games (${gamesList.length})`,
                active: "bg-amber-500 text-black border-amber-500",
              },
              {
                key: "LOST",
                label: `Lost (${gamesList.filter((g) => g.playerNet < 0).length})`,
                active: "bg-rose-600 text-white border-rose-600",
              },
              {
                key: "WON",
                label: `Won (${gamesList.filter((g) => g.playerNet > 0).length})`,
                active: "bg-emerald-600 text-white border-emerald-600",
              },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => onChangeGameSort(f.key)}
              className={`text-[11px] font-semibold h-7 px-2.5 rounded-[2px] border cursor-pointer ${
                gameSort === f.key
                  ? f.active
                  : "border-slate-700 bg-[#070b14] text-slate-300 hover:border-slate-500"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
              <th className="text-left font-semibold px-4 py-2">Game</th>
              <th className="text-center font-semibold px-3 py-2">
                Rounds (W / L)
              </th>
              <th className="text-right font-semibold px-3 py-2">Total Bet</th>
              <th className="text-right font-semibold px-3 py-2">Total Win</th>
              <th className="text-right font-semibold px-3 py-2">
                Player Net (Win / Loss)
              </th>
              <th className="text-left font-semibold px-3 py-2">Loss Share</th>
              <th className="text-right font-semibold px-4 py-2">
                Last Played
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredGames.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-500">
                  No game activity found for this filter.
                </td>
              </tr>
            ) : (
              filteredGames.map((g) => {
                const isLoss = g.playerNet < 0;
                const sharePct =
                  isLoss && totalGameLossAbs > 0
                    ? Math.round(
                        (Math.abs(g.playerNet) / totalGameLossAbs) * 100
                      )
                    : 0;
                return (
                  <tr
                    key={g.gameUid}
                    className="border-b border-slate-800/70 hover:bg-[#111a2e]"
                  >
                    <td className="px-4 py-2">
                      <div className="font-semibold text-white">
                        {g.gameName}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {g.provider ? `${g.provider} • ` : ""}UID {g.gameUid}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center font-mono">
                      <span className="text-white font-semibold">
                        {g.rounds}
                      </span>
                      <span className="text-slate-500 text-[10px] ml-1">
                        ({g.winRounds}W / {g.lossRounds}L)
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-amber-400">
                      ৳ {fmtCasino(g.totalBet)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-sky-400">
                      ৳ {fmtCasino(g.totalWin)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      <span
                        className={`font-bold px-1.5 py-0.5 rounded-[2px] border text-[11px] ${
                          g.playerNet > 0
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : g.playerNet < 0
                            ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                            : "border-slate-700 bg-slate-800 text-slate-300"
                        }`}
                      >
                        {g.playerNet > 0
                          ? `+৳ ${fmtCasino(g.playerNet)} WON`
                          : g.playerNet < 0
                          ? `-৳ ${fmtCasino(Math.abs(g.playerNet))} LOST`
                          : "৳ 0.00 EVEN"}
                      </span>
                    </td>
                    <td className="px-3 py-2 w-36">
                      {isLoss ? (
                        <div className="flex items-center gap-2 font-mono text-[10px] text-rose-300">
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-[1px] overflow-hidden">
                            <div
                              className="h-full bg-rose-500"
                              style={{ width: `${sharePct}%` }}
                            />
                          </div>
                          <span>{sharePct}%</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono text-emerald-400">
                          Profit
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-slate-400 whitespace-nowrap">
                      {moment(g.lastPlayedAt).format("DD MMM, hh:mm A")}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
