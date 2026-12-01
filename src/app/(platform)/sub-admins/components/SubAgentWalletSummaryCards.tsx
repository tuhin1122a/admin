import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Gift,
  Wallet,
} from "lucide-react";
import { fmtTk } from "../types";

export function SubAgentWalletSummaryCards({ bal }: { bal: any }) {
  const breakdown = bal?.bonusBreakdown || {};

  const cards = [
    {
      title: "Available Credit Balance",
      val: fmtTk(bal?.availableBalance),
      sub: `Total Bought: ${fmtTk(bal?.allocatedCredit)}`,
      color: "text-emerald-400",
      border: "border-emerald-500/40",
      icon: <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />,
    },
    {
      title: "Deducted for Deposits",
      val: `-${fmtTk(bal?.totalDeductedForDeposits)}`,
      sub: "Approved player deposits",
      color: "text-rose-400",
      border: "border-rose-500/30",
      icon: <ArrowUpCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    },
    {
      title: "Deducted for Bonuses",
      val: `-${fmtTk(bal?.totalAllPlayerBonuses)}`,
      sub: "All player bonuses claimed",
      color: "text-purple-400",
      border: "border-purple-500/30",
      icon: <Gift className="w-4 h-4 text-purple-400 shrink-0" />,
    },
    {
      title: "Added from Withdraws",
      val: `+${fmtTk(bal?.totalReturnedFromWithdraws)}`,
      sub: "Player cashouts add back",
      color: "text-sky-400",
      border: "border-sky-500/30",
      icon: <ArrowDownCircle className="w-4 h-4 text-sky-400 shrink-0" />,
    },
  ];

  const bonusItems = [
    ["Deposit Bonus", breakdown.depositBonus],
    ["Daily Check-in", breakdown.dailyCheckinBonus],
    ["Refer Bonus", breakdown.referralBonus],
    ["Missions", breakdown.missionBonus],
    ["Lucky Wheel", breakdown.luckyWheelBonus],
    ["App Bonus", breakdown.appDownloadBonus],
  ];

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c, i) => (
          <Card key={i} className={`bg-gray-900/90 ${c.border} shadow-md`}>
            <CardHeader className="p-3 sm:p-4 pb-1">
              <CardDescription className="text-[11px] sm:text-xs text-gray-300 font-semibold flex items-center justify-between">
                <span className="truncate">{c.title}</span>
                {c.icon}
              </CardDescription>
              <CardTitle
                className={`text-base sm:text-2xl font-extrabold font-mono truncate ${c.color}`}
              >
                {c.val}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <p className="text-[10px] sm:text-xs text-gray-400 truncate">
                {c.sub}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gray-900/80 border-purple-500/30">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-purple-400" />
              <span>
                Your Players&apos; Bonus Deductions Breakdown (Total: -
                {fmtTk(bal?.totalAllPlayerBonuses)})
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-gray-300">
              {bonusItems.map(([label, val]) => (
                <span key={String(label)}>
                  {label}:{" "}
                  <strong className="text-white">
                    {fmtTk(Number(val || 0))}
                  </strong>
                </span>
              ))}
            </div>
          </div>
          <Link href="/bonus-missions" className="shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="border-purple-500/40 text-purple-300 hover:bg-purple-500/10 text-xs cursor-pointer"
            >
              Configure / Turn Off Bonuses
            </Button>
          </Link>
        </CardContent>
      </Card>
    </>
  );
}
