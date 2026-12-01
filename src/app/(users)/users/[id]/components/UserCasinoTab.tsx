"use client";

import React, { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { FetchUserOutput, GameSessionItem } from "@/type/user";
import { FadeLoader } from "react-spinners";
import { toast } from "sonner";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

type ResultFilter = "ALL" | "WIN" | "LOSS";

const resultBadge = (status: string) =>
  status === "WIN"
    ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
    : status === "REFUND"
    ? "border-sky-500/40 text-sky-400 bg-sky-500/10"
    : "border-rose-500/40 text-rose-400 bg-rose-500/10";

function FilterButtons({
  value,
  onChange,
  counts,
}: {
  value: ResultFilter;
  onChange: (v: ResultFilter) => void;
  counts?: { all: number; win: number; loss: number };
}) {
  const items: { key: ResultFilter; label: string; active: string }[] = [
    { key: "ALL", label: `All${counts ? ` (${counts.all})` : ""}`, active: "bg-amber-500 text-black border-amber-500" },
    { key: "WIN", label: `Wins${counts ? ` (${counts.win})` : ""}`, active: "bg-emerald-600 text-white border-emerald-600" },
    { key: "LOSS", label: `Losses${counts ? ` (${counts.loss})` : ""}`, active: "bg-rose-600 text-white border-rose-600" },
  ];
  return (
    <div className="flex items-center gap-1">
      {items.map((i) => (
        <button
          key={i.key}
          type="button"
          onClick={() => onChange(i.key)}
          className={`text-[11px] font-semibold h-7 px-2.5 rounded-[2px] border cursor-pointer ${
            value === i.key ? i.active : "border-slate-700 bg-[#070b14] text-slate-300 hover:border-slate-500"
          }`}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

export function UserCasinoTab({ data }: { data: FetchUserOutput }) {
  const { bettingStatistics: s, gameBreakdown, gameSessions, betHistory, currentRole } = data;
  const isAdmin = currentRole !== "SUBADMIN";

  const [gameSort, setGameSort] = useState<"ALL" | "LOST" | "WON">("ALL");
  const [betFilter, setBetFilter] = useState<ResultFilter>("ALL");
  const [selectedSession, setSelectedSession] = useState<GameSessionItem | null>(null);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [sessionRounds, setSessionRounds] = useState<any[]>([]);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [roundFilter, setRoundFilter] = useState<ResultFilter>("ALL");

  const handleOpenSession = async (session: GameSessionItem) => {
    setSelectedSession(session);
    setIsSessionModalOpen(true);
    setSessionLoading(true);
    setSessionRounds([]);
    setRoundFilter("ALL");
    try {
      const res = await fetch(`/api/softapi/sessions/${session.id}/rounds`);
      const result = await res.json();
      if (result.success) setSessionRounds(result.rounds || []);
      else toast.error(result.message || "Failed to load session rounds");
    } catch {
      toast.error("Failed to fetch session rounds");
    } finally {
      setSessionLoading(false);
    }
  };

  const houseNet = Number(s?.totalBet ?? 0) - Number(s?.totalWin ?? 0);
  const gamesList = gameBreakdown || [];
  const totalGameLossAbs = gamesList
    .filter((g) => g.playerNet < 0)
    .reduce((sum, g) => sum + Math.abs(g.playerNet), 0);
  const filteredGames = gamesList
    .filter((g) => {
      if (gameSort === "LOST") return g.playerNet < 0;
      if (gameSort === "WON") return g.playerNet > 0;
      return true;
    })
    .sort((a, b) =>
      gameSort === "WON" ? b.playerNet - a.playerNet : a.playerNet - b.playerNet
    );

  const bets = betHistory || [];
  const filteredBets = bets.filter((b) =>
    betFilter === "ALL" ? true : b.status === betFilter
  );
  const filteredRounds = sessionRounds.filter((r) =>
    roundFilter === "ALL" ? true : r.status === roundFilter
  );

  return (
    <div className="space-y-4">
      {/* Stats strip */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Casino Performance</h3>
            <p className="text-[11px] text-slate-500">Lifetime stake, payout and house P/L for this player</p>
          </div>
          {isAdmin && (
            <Link href="/casino-api">
              <Button size="sm" variant="outline" className="h-7 rounded-[2px] border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-[11px] cursor-pointer">
                <i className="fas fa-gift mr-1.5"></i> Give Free Spins
              </Button>
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1e293b]">
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Stake</span>
            <p className="text-xl font-bold font-mono tabular-nums text-amber-400 mt-1">৳ {fmt(s?.totalBet)}</p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Payout</span>
            <p className="text-xl font-bold font-mono tabular-nums text-sky-400 mt-1">৳ {fmt(s?.totalWin)}</p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">House Net P/L</span>
            <p className={`text-xl font-bold font-mono tabular-nums mt-1 ${houseNet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {houseNet >= 0 ? "+" : ""}৳ {fmt(houseNet)}
            </p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">RTP / Win Rate</span>
            <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">{s?.winRate ?? 0}%</p>
            <Progress value={Math.min(s?.winRate ?? 0, 100)} className="h-1.5 mt-2 bg-slate-800 rounded-[1px]" />
          </div>
        </div>
      </section>

      {/* Game-by-Game Win & Loss Breakdown */}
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
                { key: "ALL", label: `All Games (${gamesList.length})`, active: "bg-amber-500 text-black border-amber-500" },
                { key: "LOST", label: `Lost (${gamesList.filter((g) => g.playerNet < 0).length})`, active: "bg-rose-600 text-white border-rose-600" },
                { key: "WON", label: `Won (${gamesList.filter((g) => g.playerNet > 0).length})`, active: "bg-emerald-600 text-white border-emerald-600" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setGameSort(f.key)}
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
                <th className="text-center font-semibold px-3 py-2">Rounds (W / L)</th>
                <th className="text-right font-semibold px-3 py-2">Total Bet</th>
                <th className="text-right font-semibold px-3 py-2">Total Win</th>
                <th className="text-right font-semibold px-3 py-2">Player Net (Win / Loss)</th>
                <th className="text-left font-semibold px-3 py-2">Loss Share</th>
                <th className="text-right font-semibold px-4 py-2">Last Played</th>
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
                      ? Math.round((Math.abs(g.playerNet) / totalGameLossAbs) * 100)
                      : 0;
                  return (
                    <tr key={g.gameUid} className="border-b border-slate-800/70 hover:bg-[#111a2e]">
                      <td className="px-4 py-2">
                        <div className="font-semibold text-white">{g.gameName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {g.provider ? `${g.provider} • ` : ""}UID {g.gameUid}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-center font-mono">
                        <span className="text-white font-semibold">{g.rounds}</span>
                        <span className="text-slate-500 text-[10px] ml-1">
                          ({g.winRounds}W / {g.lossRounds}L)
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-amber-400">
                        ৳ {fmt(g.totalBet)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-sky-400">
                        ৳ {fmt(g.totalWin)}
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
                          {g.playerNet > 0 ? `+৳ ${fmt(g.playerNet)} WON` : g.playerNet < 0 ? `-৳ ${fmt(Math.abs(g.playerNet))} LOST` : "৳ 0.00 EVEN"}
                        </span>
                      </td>
                      <td className="px-3 py-2 w-36">
                        {isLoss ? (
                          <div className="flex items-center gap-2 font-mono text-[10px] text-rose-300">
                            <div className="flex-1 h-1.5 bg-slate-800 rounded-[1px] overflow-hidden">
                              <div className="h-full bg-rose-500" style={{ width: `${sharePct}%` }} />
                            </div>
                            <span>{sharePct}%</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-mono text-emerald-400">Profit</span>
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

      {/* Game Sessions */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Game Sessions</h3>
            <p className="text-[11px] text-slate-500">Entry / exit balance per game visit — click Rounds for detail</p>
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
                <th className="text-right font-semibold px-3 py-2">Bet / Win</th>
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
                    (session.endBalance !== null ? session.endBalance - session.startBalance : 0);
                  const mins = session.endedAt
                    ? Math.max(1, Math.round((new Date(session.endedAt).getTime() - new Date(session.startedAt).getTime()) / 60000))
                    : null;
                  return (
                    <tr key={session.id} className="border-b border-slate-800/70 hover:bg-[#111a2e]">
                      <td className="px-4 py-2">
                        <div className="font-semibold text-white">{session.gameName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {session.provider ? `${session.provider} • ` : ""}UID {session.gameUid}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-mono text-slate-300">
                        <div>{moment(session.startedAt).format("DD MMM, hh:mm A")}</div>
                        <div className="text-[10px] text-slate-500">
                          {session.endedAt ? `${mins}m` : "In progress"}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-sky-400">৳ {fmt(session.startBalance)}</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-white">
                        {session.endBalance !== null ? `৳ ${fmt(session.endBalance)}` : <span className="text-amber-400">Playing…</span>}
                      </td>
                      <td className={`px-3 py-2 text-right font-mono tabular-nums font-bold ${net >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {net >= 0 ? "+" : ""}৳ {fmt(net)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums">
                        <div className="text-amber-400">৳ {fmt(session.totalBet)}</div>
                        <div className="text-[10px] text-slate-500">
                          ৳ {fmt(session.totalWin)} • {session.roundsCount} rds
                        </div>
                      </td>
                      <td className="px-3 py-2 text-center">
                        {session.status === "ACTIVE" ? (
                          <Badge className="rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] animate-pulse">LIVE</Badge>
                        ) : (
                          <Badge variant="outline" className="rounded-[2px] border-slate-700 text-slate-400 text-[10px]">DONE</Badge>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenSession(session)}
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
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Bet History</h3>
            <p className="text-[11px] text-slate-500">Last {bets.length} rounds (DB + live SoftAPI callbacks)</p>
          </div>
          <FilterButtons
            value={betFilter}
            onChange={setBetFilter}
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
                <th className="text-right font-semibold px-3 py-2">Balance After</th>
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
                  <tr key={`${bet.serialNumber}-${idx}`} className="border-b border-slate-800/70 hover:bg-[#111a2e] font-mono">
                    <td className="px-4 py-1.5 text-white" title={bet.serialNumber}>
                      #{bet.gameRound || bet.serialNumber.slice(0, 14)}
                      {bet.freeSpinBonus && (
                        <span className="ml-1 text-[9px] px-1 rounded-[2px] bg-purple-500/20 text-purple-300 border border-purple-500/30">FS</span>
                      )}
                    </td>
                    <td className="px-3 py-1.5 font-sans">
                      <div className="text-white font-medium">{bet.gameName}</div>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-amber-400">৳ {fmt(bet.betAmount)}</td>
                    <td className={`px-3 py-1.5 text-right tabular-nums ${bet.multiplier > 1 ? "text-emerald-400 font-bold" : "text-slate-500"}`}>
                      {bet.multiplier > 0 ? `${bet.multiplier.toFixed(2)}x` : "0.00x"}
                    </td>
                    <td className={`px-3 py-1.5 text-right tabular-nums ${bet.winAmount > 0 ? "text-emerald-400" : "text-slate-500"}`}>
                      ৳ {fmt(bet.winAmount)}
                    </td>
                    <td className="px-3 py-1.5 text-center">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${resultBadge(bet.status)}`}>
                        {bet.status}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-slate-300">৳ {fmt(bet.creditAmount)}</td>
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

      {/* Session Rounds Modal */}
      <Dialog open={isSessionModalOpen} onOpenChange={setIsSessionModalOpen}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto rounded-[3px] bg-[#070b14] border border-[#1e293b] text-white">
          <DialogHeader className="border-b border-[#1e293b] pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <DialogTitle className="text-base text-white flex items-center gap-2">
                  {selectedSession?.gameName}
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    UID {selectedSession?.gameUid}
                  </span>
                </DialogTitle>
                <DialogDescription className="text-[11px] text-slate-400 mt-1">
                  {moment(selectedSession?.startedAt).format("DD MMM YYYY, hh:mm A")}{" "}
                  {selectedSession?.endedAt ? `→ ${moment(selectedSession.endedAt).format("hh:mm A")}` : "(Live)"}
                </DialogDescription>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono bg-[#0c1220] p-2 rounded-[2px] border border-[#1e293b]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Entry</span>
                  <span className="text-sky-400 font-bold">৳ {fmt(selectedSession?.startBalance)}</span>
                </div>
                <span className="text-slate-600">→</span>
                <div>
                  <span className="text-slate-500 block text-[10px]">Exit</span>
                  <span className="text-white font-bold">
                    {selectedSession?.endBalance !== null && selectedSession?.endBalance !== undefined
                      ? `৳ ${fmt(selectedSession.endBalance)}`
                      : "Active"}
                  </span>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <FilterButtons
                value={roundFilter}
                onChange={setRoundFilter}
                counts={{
                  all: sessionRounds.length,
                  win: sessionRounds.filter((r) => r.status === "WIN").length,
                  loss: sessionRounds.filter((r) => r.status === "LOSS").length,
                }}
              />
            </div>
          </DialogHeader>

          {sessionLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <FadeLoader color="#f59e0b" />
              <span className="text-xs text-slate-400">Fetching round details…</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
                    <th className="text-left px-3 py-2">Round</th>
                    <th className="text-right px-3 py-2">Stake</th>
                    <th className="text-right px-3 py-2">Multi</th>
                    <th className="text-right px-3 py-2">Payout</th>
                    <th className="text-center px-3 py-2">Result</th>
                    <th className="text-right px-3 py-2">Balance</th>
                    <th className="text-right px-3 py-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRounds.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-500">
                        No round records for this session.
                      </td>
                    </tr>
                  ) : (
                    filteredRounds.map((round: any, idx: number) => (
                      <tr key={idx} className="border-b border-slate-800/70 hover:bg-[#0c1220]">
                        <td className="px-3 py-1.5 text-white">#{round.gameRound || round.serialNumber?.slice(0, 14)}</td>
                        <td className="px-3 py-1.5 text-right text-amber-400">৳ {fmt(round.betAmount)}</td>
                        <td className={`px-3 py-1.5 text-right ${round.multiplier > 1 ? "text-emerald-400 font-bold" : "text-slate-500"}`}>
                          {Number(round.multiplier ?? 0).toFixed(2)}x
                        </td>
                        <td className={`px-3 py-1.5 text-right ${round.winAmount > 0 ? "text-emerald-400" : "text-slate-500"}`}>
                          ৳ {fmt(round.winAmount)}
                        </td>
                        <td className="px-3 py-1.5 text-center">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${resultBadge(round.status)}`}>
                            {round.status}
                          </span>
                        </td>
                        <td className="px-3 py-1.5 text-right text-slate-300">৳ {fmt(round.creditAmount)}</td>
                        <td className="px-3 py-1.5 text-right text-slate-500">{moment(round.createdAt).format("hh:mm:ss A")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
