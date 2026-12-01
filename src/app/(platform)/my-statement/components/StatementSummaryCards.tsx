import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowDownLeft, ArrowUpRight, Gift, Wallet } from "lucide-react";
import type { StatementSummary } from "../types";

interface StatementSummaryCardsProps {
  summary: StatementSummary;
}

const formatTk = (amount: number) =>
  `৳ ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export function StatementSummaryCards({
  summary,
}: StatementSummaryCardsProps) {
  const bonusItems = summary.bonusBreakdown
    ? [
        { label: "Deposit Bonus", value: summary.bonusBreakdown.depositBonus },
        {
          label: "Daily Check-in",
          value: summary.bonusBreakdown.dailyCheckinBonus,
        },
        {
          label: "Refer & Commission",
          value: summary.bonusBreakdown.referralBonus,
        },
        {
          label: "Mission & Cashback",
          value: summary.bonusBreakdown.missionCashbackBonus,
        },
        {
          label: "Lucky Wheel Spin",
          value: summary.bonusBreakdown.luckyWheelBonus,
        },
        { label: "App Download", value: summary.bonusBreakdown.appDownloadBonus },
      ]
    : [];

  return (
    <>
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gray-900/90 border-emerald-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">Total Deposit</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-emerald-400 font-mono truncate">
              {formatTk(summary.totalDepositGiven)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              {summary.depositGivenCount ?? 0} Approved Deposit
              {(summary.depositGivenCount ?? 0) !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">Total Withdraw</span>
              <ArrowDownLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-rose-400 font-mono truncate">
              {formatTk(summary.totalWithdrawTaken)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              {summary.withdrawTakenCount ?? 0} Approved Withdraw
              {(summary.withdrawTakenCount ?? 0) !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-cyan-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-cyan-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">Total Bonus</span>
              <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-cyan-400 font-mono truncate">
              {formatTk(summary.totalBonusGiven ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              {summary.bonusGivenCount ?? 0} Bonus Claim
              {(summary.bonusGivenCount ?? 0) !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-amber-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-amber-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">
                {summary.isSubAdmin ? "Net Balance Used" : "GGR Balance"}
              </span>
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-amber-400 font-mono truncate">
              {summary.isSubAdmin
                ? formatTk(summary.netDifference)
                : summary.ggrBalance !== null &&
                  summary.ggrBalance !== undefined
                ? formatTk(summary.ggrBalance)
                : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              {summary.isSubAdmin
                ? "Total Given − Total Withdraws"
                : "Live Casino GGR Wallet"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* All Bonus Categories Breakdown Bar */}
      {summary.bonusBreakdown && (
        <Card className="bg-gray-900/70 border-cyan-500/20">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-cyan-400" />
                All Bonus Categories Breakdown
              </span>
              <span className="text-xs font-mono text-gray-400">
                Total:{" "}
                <strong className="text-cyan-400">
                  {formatTk(summary.totalBonusGiven ?? 0)}
                </strong>
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {bonusItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-gray-950/80 border border-gray-800 p-2.5"
                >
                  <div className="text-[10px] text-gray-400 truncate">
                    {item.label}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white font-mono mt-0.5">
                    {formatTk(item.value)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
