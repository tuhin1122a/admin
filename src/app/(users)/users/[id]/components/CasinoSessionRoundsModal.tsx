"use client";

import React from "react";
import moment from "moment";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GameSessionItem } from "@/type/user";
import { FadeLoader } from "react-spinners";
import {
  CasinoFilterButtons,
  fmtCasino,
  resultBadge,
  ResultFilter,
} from "./CasinoFilterButtons";

interface CasinoSessionRoundsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedSession: GameSessionItem | null;
  sessionRounds: any[];
  filteredRounds: any[];
  sessionLoading: boolean;
  roundFilter: ResultFilter;
  onChangeRoundFilter: (v: ResultFilter) => void;
}

export function CasinoSessionRoundsModal({
  open,
  onOpenChange,
  selectedSession,
  sessionRounds,
  filteredRounds,
  sessionLoading,
  roundFilter,
  onChangeRoundFilter,
}: CasinoSessionRoundsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
                {moment(selectedSession?.startedAt).format(
                  "DD MMM YYYY, hh:mm A"
                )}{" "}
                {selectedSession?.endedAt
                  ? `→ ${moment(selectedSession.endedAt).format("hh:mm A")}`
                  : "(Live)"}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono bg-[#0c1220] p-2 rounded-[2px] border border-[#1e293b]">
              <div>
                <span className="text-slate-500 block text-[10px]">Entry</span>
                <span className="text-sky-400 font-bold">
                  ৳ {fmtCasino(selectedSession?.startBalance)}
                </span>
              </div>
              <span className="text-slate-600">→</span>
              <div>
                <span className="text-slate-500 block text-[10px]">Exit</span>
                <span className="text-white font-bold">
                  {selectedSession?.endBalance !== null &&
                  selectedSession?.endBalance !== undefined
                    ? `৳ ${fmtCasino(selectedSession.endBalance)}`
                    : "Active"}
                </span>
              </div>
            </div>
          </div>
          <div className="pt-2">
            <CasinoFilterButtons
              value={roundFilter}
              onChange={onChangeRoundFilter}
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
            <span className="text-xs text-slate-400">
              Fetching round details…
            </span>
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
                    <tr
                      key={idx}
                      className="border-b border-slate-800/70 hover:bg-[#0c1220]"
                    >
                      <td className="px-3 py-1.5 text-white">
                        #{round.gameRound || round.serialNumber?.slice(0, 14)}
                      </td>
                      <td className="px-3 py-1.5 text-right text-amber-400">
                        ৳ {fmtCasino(round.betAmount)}
                      </td>
                      <td
                        className={`px-3 py-1.5 text-right ${
                          round.multiplier > 1
                            ? "text-emerald-400 font-bold"
                            : "text-slate-500"
                        }`}
                      >
                        {Number(round.multiplier ?? 0).toFixed(2)}x
                      </td>
                      <td
                        className={`px-3 py-1.5 text-right ${
                          round.winAmount > 0
                            ? "text-emerald-400"
                            : "text-slate-500"
                        }`}
                      >
                        ৳ {fmtCasino(round.winAmount)}
                      </td>
                      <td className="px-3 py-1.5 text-center">
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] border ${resultBadge(
                            round.status
                          )}`}
                        >
                          {round.status}
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-300">
                        ৳ {fmtCasino(round.creditAmount)}
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-500">
                        {moment(round.createdAt).format("hh:mm:ss A")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
