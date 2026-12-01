import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface BetSummaryStats {
  totalBet: number;
  totalWin: number;
  casinoNetProfit: number;
  totalRounds: number;
  winCount: number;
  lossCount: number;
}

const fmtTk = (val: number) =>
  `৳ ${val.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export function BetHistorySummaryCards({
  summary,
}: {
  summary: BetSummaryStats;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-gray-400 uppercase">
            Total Bet Turnover
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {fmtTk(summary.totalBet)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Across {summary.totalRounds} total rounds
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-gray-400 uppercase">
            Total Player Payouts (Wins)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {fmtTk(summary.totalWin)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Won rounds: {summary.winCount}
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-gray-400 uppercase">
            Net Bet Difference (Bets − Wins)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold font-mono ${
              summary.casinoNetProfit >= 0
                ? "text-emerald-400"
                : "text-rose-400"
            }`}
          >
            {summary.casinoNetProfit >= 0 ? "+" : ""}
            {fmtTk(summary.casinoNetProfit)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {summary.casinoNetProfit >= 0
              ? "House profit from bets"
              : "Player net ahead"}
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-medium text-gray-400 uppercase">
            Win / Loss Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 text-lg font-bold font-mono">
            <span className="text-emerald-400">{summary.winCount} W</span>
            <span className="text-gray-600">/</span>
            <span className="text-rose-400">{summary.lossCount} L</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Total logged rounds: {summary.totalRounds}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
