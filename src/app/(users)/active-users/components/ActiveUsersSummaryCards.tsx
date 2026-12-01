import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Flame, Gamepad2, TrendingDown, Users } from "lucide-react";

interface ActiveUsersSummaryCardsProps {
  summary: any;
  isSubAdmin: boolean;
}

export function ActiveUsersSummaryCards({
  summary,
  isSubAdmin,
}: ActiveUsersSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <Card className="bg-gray-900/90 border-emerald-500/30 shadow-md">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
          <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between gap-1">
            <span className="truncate">Live In-Game Now</span>
            <Gamepad2 className="w-4 h-4 text-emerald-400 shrink-0" />
          </CardDescription>
          <CardTitle className="text-lg sm:text-2xl font-extrabold text-emerald-400 font-mono">
            {summary?.livePlayingCount ?? 0}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-0">
          <p className="text-[10px] sm:text-xs text-gray-400 truncate">
            Playing within last 15 mins
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-sky-500/30 shadow-md">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
          <CardDescription className="text-[11px] sm:text-xs text-sky-300 font-semibold flex items-center justify-between gap-1">
            <span className="truncate">Active Today (24h)</span>
            <Users className="w-4 h-4 text-sky-400 shrink-0" />
          </CardDescription>
          <CardTitle className="text-lg sm:text-2xl font-extrabold text-sky-400 font-mono">
            {summary?.activeTodayCount ?? 0}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-0">
          <p className="text-[10px] sm:text-xs text-gray-400 truncate">
            {summary?.onlineNowCount ?? 0} Online • App:{" "}
            <strong className="text-purple-300">
              {summary?.appActiveCount ?? 0}
            </strong>{" "}
            | Web:{" "}
            <strong className="text-blue-300">
              {summary?.webActiveCount ?? 0}
            </strong>
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-amber-500/30 shadow-md">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
          <CardDescription className="text-[11px] sm:text-xs text-amber-300 font-semibold flex items-center justify-between gap-1">
            <span className="truncate">Total Player Loss</span>
            <TrendingDown className="w-4 h-4 text-amber-400 shrink-0" />
          </CardDescription>
          <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-amber-400 font-mono truncate">
            ৳{" "}
            {(summary?.totalPlayerNetLoss ?? 0).toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-0">
          <p className="text-[10px] sm:text-xs text-gray-400 truncate">
            Net gaming loss by players
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
        <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
          <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between gap-1">
            <span className="truncate">
              {isSubAdmin ? "Online Right Now" : "Total GGR Deducted"}
            </span>
            <Flame className="w-4 h-4 text-rose-400 shrink-0" />
          </CardDescription>
          <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-rose-400 font-mono truncate">
            {isSubAdmin
              ? summary?.onlineNowCount ?? 0
              : `-৳ ${(summary?.totalGgrDeducted ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 pt-0">
          <p className="text-[10px] sm:text-xs text-gray-400 truncate">
            {isSubAdmin
              ? "Players active in last 30 mins"
              : "GGR fee deducted by SoftAPI"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
