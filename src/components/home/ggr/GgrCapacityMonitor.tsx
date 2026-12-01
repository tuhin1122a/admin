import React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const formatGgrTk = (n: number | null | undefined, digits = 2) =>
  n === null || n === undefined || !Number.isFinite(n)
    ? "—"
    : `৳ ${Number(n).toLocaleString("en-IN", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}`;

function CapacityRing({ percent }: { percent: number }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const filled = Math.min(percent / 100, 1) * circ;
  const color =
    percent >= 90 ? "#ef4444" : percent >= 70 ? "#f59e0b" : "#10b981";
  return (
    <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0">
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke="#1f2937"
        strokeWidth="12"
      />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeDasharray={`${filled} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 70 70)"
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
      <text
        x="70"
        y="63"
        textAnchor="middle"
        fill={color}
        fontSize="20"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {percent.toFixed(1)}%
      </text>
      <text x="70" y="82" textAnchor="middle" fill="#6b7280" fontSize="11">
        capacity used
      </text>
    </svg>
  );
}

interface GgrCapacityMonitorProps {
  data: any;
  live: number | null;
}

export function GgrCapacityMonitor({ data, live }: GgrCapacityMonitorProps) {
  const capPct = data?.capacityUsedPercent;

  return (
    <Card className="bg-gray-900/90 border-amber-500/20 border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base text-white">
              Gameplay Capacity Monitor
            </CardTitle>
            <CardDescription>
              GGR balance ÷ 5% = max total user wallet allowed. When users&apos;
              total balance hits this limit, new game launches fail (code 12).
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className={
              capPct == null
                ? "border-gray-600 text-gray-400"
                : capPct >= 90
                ? "border-rose-500/40 text-rose-400 bg-rose-500/10"
                : capPct >= 70
                ? "border-amber-500/40 text-amber-400 bg-amber-500/10"
                : "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
            }
          >
            {capPct == null
              ? "N/A"
              : capPct >= 90
              ? "CRITICAL"
              : capPct >= 70
              ? "WARNING"
              : "HEALTHY"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
          {capPct != null && <CapacityRing percent={capPct} />}

          <div className="flex-1 space-y-3 w-full">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-400">
                <span>Users&apos; total wallet balance</span>
                <span className="font-mono text-white">
                  {formatGgrTk(data?.totalUserWalletBalance)} /{" "}
                  {formatGgrTk(data?.maxLaunchBalance, 0)}
                </span>
              </div>
              <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    (capPct ?? 0) >= 90
                      ? "bg-rose-500"
                      : (capPct ?? 0) >= 70
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(capPct ?? 0, 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
              <div className="bg-gray-950 rounded-lg p-3 border border-gray-800">
                <div className="text-[11px] text-gray-400 mb-1">GGR Balance</div>
                <div className="text-sm font-bold text-amber-400">
                  {formatGgrTk(live)}
                </div>
              </div>
              <div className="bg-gray-950 rounded-lg p-3 border border-gray-800">
                <div className="text-[11px] text-gray-400 mb-1">
                  Max Total User Balance
                </div>
                <div className="text-sm font-bold text-sky-400">
                  {formatGgrTk(data?.maxLaunchBalance, 0)}
                </div>
                <div className="text-[10px] text-gray-500">GGR ÷ 5%</div>
              </div>
              <div className="bg-gray-950 rounded-lg p-3 border border-gray-800">
                <div className="text-[11px] text-gray-400 mb-1">
                  Current User Total Balance
                </div>
                <div className="text-sm font-bold text-white">
                  {formatGgrTk(data?.totalUserWalletBalance)}
                </div>
                <div className="text-[10px] text-gray-500">
                  All users&apos; wallets combined
                </div>
              </div>
              <div
                className={`rounded-lg p-3 border ${
                  (data?.remainingCapacity ?? 0) < 5000
                    ? "bg-rose-950/40 border-rose-500/30"
                    : "bg-gray-950 border-gray-800"
                }`}
              >
                <div className="text-[11px] text-gray-400 mb-1">
                  Remaining Capacity
                </div>
                <div
                  className={`text-sm font-bold ${
                    (data?.remainingCapacity ?? 0) < 5000
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }`}
                >
                  {formatGgrTk(data?.remainingCapacity, 0)}
                </div>
                <div className="text-[10px] text-gray-500">
                  New deposits possible before code 12
                </div>
              </div>
            </div>

            <div className="bg-gray-950/50 rounded-lg p-3 border border-gray-800 text-xs text-gray-400 leading-relaxed">
              <strong className="text-gray-300">How It Works:</strong> Your GGR
              balance{" "}
              <span className="text-amber-400 font-mono">
                {formatGgrTk(live)}
              </span>
              {" → "}supports max player launch balance{" "}
              <span className="text-sky-400 font-mono">
                {formatGgrTk(data?.maxLaunchBalance, 0)}
              </span>
              {" (÷5%). "}Total active user wallet balance is currently{" "}
              <span className="text-white font-mono">
                {formatGgrTk(data?.totalUserWalletBalance)}
              </span>
              {", leaving "}
              <span className="text-emerald-400 font-mono">
                {formatGgrTk(data?.remainingCapacity, 0)}
              </span>{" "}
              in remaining deposit capacity before high-balance game launches
              are blocked.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
