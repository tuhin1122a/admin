"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FetchUserOutput, GameSessionItem } from "@/type/user";
import { toast } from "sonner";
import { fmtCasino, ResultFilter } from "./CasinoFilterButtons";
import { CasinoGameBreakdownSection } from "./CasinoGameBreakdownSection";
import { CasinoSessionsAndBets } from "./CasinoSessionsAndBets";
import { CasinoSessionRoundsModal } from "./CasinoSessionRoundsModal";

export function UserCasinoTab({ data }: { data: FetchUserOutput }) {
  const {
    bettingStatistics: s,
    gameBreakdown,
    gameSessions,
    betHistory,
    currentRole,
  } = data;
  const isAdmin = currentRole !== "SUBADMIN";

  const [gameSort, setGameSort] = useState<"ALL" | "LOST" | "WON">("ALL");
  const [betFilter, setBetFilter] = useState<ResultFilter>("ALL");
  const [selectedSession, setSelectedSession] =
    useState<GameSessionItem | null>(null);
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
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Casino Performance
            </h3>
            <p className="text-[11px] text-slate-500">
              Lifetime stake, payout and house P/L for this player
            </p>
          </div>
          {isAdmin && (
            <Link href="/casino-api">
              <Button
                size="sm"
                variant="outline"
                className="h-7 rounded-[2px] border-amber-500/40 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-[11px] cursor-pointer"
              >
                <i className="fas fa-gift mr-1.5"></i> Give Free Spins
              </Button>
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#1e293b]">
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Total Stake
            </span>
            <p className="text-xl font-bold font-mono tabular-nums text-amber-400 mt-1">
              ৳ {fmtCasino(s?.totalBet)}
            </p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Total Payout
            </span>
            <p className="text-xl font-bold font-mono tabular-nums text-sky-400 mt-1">
              ৳ {fmtCasino(s?.totalWin)}
            </p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              House Net P/L
            </span>
            <p
              className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                houseNet >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {houseNet >= 0 ? "+" : ""}৳ {fmtCasino(houseNet)}
            </p>
          </div>
          <div className="bg-[#0c1220] p-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              RTP / Win Rate
            </span>
            <p className="text-xl font-bold font-mono tabular-nums text-white mt-1">
              {s?.winRate ?? 0}%
            </p>
            <Progress
              value={Math.min(s?.winRate ?? 0, 100)}
              className="h-1.5 mt-2 bg-slate-800 rounded-[1px]"
            />
          </div>
        </div>
      </section>

      <CasinoGameBreakdownSection
        gamesList={gamesList}
        filteredGames={filteredGames}
        totalGameLossAbs={totalGameLossAbs}
        gameSort={gameSort}
        onChangeGameSort={setGameSort}
      />

      <CasinoSessionsAndBets
        gameSessions={gameSessions}
        bets={bets}
        filteredBets={filteredBets}
        betFilter={betFilter}
        onChangeBetFilter={setBetFilter}
        onOpenSession={handleOpenSession}
      />

      <CasinoSessionRoundsModal
        open={isSessionModalOpen}
        onOpenChange={setIsSessionModalOpen}
        selectedSession={selectedSession}
        sessionRounds={sessionRounds}
        filteredRounds={filteredRounds}
        sessionLoading={sessionLoading}
        roundFilter={roundFilter}
        onChangeRoundFilter={setRoundFilter}
      />
    </div>
  );
}
