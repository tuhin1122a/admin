import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface DashboardCommandBarProps {
  isSubAdmin: boolean;
  agentCode?: string;
  pulse: any;
  isFetching: boolean;
  onRefetch: () => void;
  selectedMonth: string;
  selectedMonthMeta: any;
  monthOptions: {
    value: string;
    label: string;
    shortLabel: string;
    isCurrent?: boolean;
  }[];
  onSelectMonth: (nextMonth: string) => void;
}

export function DashboardCommandBar({
  isSubAdmin,
  agentCode,
  pulse,
  isFetching,
  onRefetch,
  selectedMonth,
  selectedMonthMeta,
  monthOptions,
  onSelectMonth,
}: DashboardCommandBarProps) {
  return (
    <>
      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-[3px] bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 text-lg font-black shrink-0">
            <i className="fa-solid fa-tower-broadcast" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
                {isSubAdmin
                  ? `AGENCY COMMAND CENTER (${agentCode})`
                  : "RK444 SPORTSBOOK & CASINO COMMAND CENTER"}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-[2px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                REAL-TIME FEED
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {isSubAdmin
                ? "Live player deposits, withdrawals, bonus deductions & casino bet activity"
                : "Live casino GGR monitor, cashier queue, game telemetry & real-time bet ticker"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/deposits">
            <Button
              size="sm"
              className="h-8 px-3 rounded-[3px] bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-arrow-down mr-1.5" />
              Deposits ({pulse?.pendingDepositsCount ?? 0})
            </Button>
          </Link>
          <Link href="/withdraws">
            <Button
              size="sm"
              className="h-8 px-3 rounded-[3px] bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-arrow-up mr-1.5" />
              Withdraws ({pulse?.pendingWithdrawsCount ?? 0})
            </Button>
          </Link>
          <Link href="/active-users">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 rounded-[3px] bg-[#111827] border-[#1e293b] text-amber-400 hover:bg-amber-500/10 font-mono text-xs font-bold cursor-pointer"
            >
              <i className="fa-solid fa-gamepad mr-1.5" />
              In-Game ({pulse?.liveInGameCount ?? 0})
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            onClick={onRefetch}
            className="h-8 px-2.5 rounded-[3px] bg-[#111827] border-[#1e293b] text-slate-200 hover:text-white font-mono text-xs cursor-pointer"
          >
            <i
              className={`fa-solid fa-rotate mr-1 ${
                isFetching ? "animate-spin text-amber-400" : ""
              }`}
            />
            Sync
          </Button>
        </div>
      </div>

      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <i className="fa-solid fa-calendar-days" />
            MONTHLY SESSION:
          </span>
          <span className="text-xs font-mono font-bold text-white">
            {selectedMonthMeta?.label || "Current Month"}
          </span>
          {selectedMonthMeta?.isCurrentMonth ? (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              LIVE MONTH (BDT)
            </span>
          ) : selectedMonthMeta?.isAllTime ? (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-sky-500/15 text-sky-300 border border-sky-500/30">
              LIFETIME TOTAL
            </span>
          ) : (
            <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-[2px] bg-slate-800 text-slate-300 border border-slate-700">
              ARCHIVED MONTH
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {monthOptions.slice(0, 4).map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onSelectMonth(m.value)}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] border cursor-pointer transition-colors ${
                selectedMonth === m.value
                  ? "bg-amber-500 text-black border-amber-500"
                  : "bg-[#070b14] text-slate-300 border-[#1e293b] hover:border-amber-500/40"
              }`}
            >
              {m.isCurrent ? `${m.shortLabel} (LIVE)` : m.shortLabel}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onSelectMonth("ALL")}
            className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] border cursor-pointer transition-colors ${
              selectedMonth === "ALL"
                ? "bg-amber-500 text-black border-amber-500"
                : "bg-[#070b14] text-slate-300 border-[#1e293b] hover:border-amber-500/40"
            }`}
          >
            ALL TIME
          </button>
          <select
            value={selectedMonth}
            onChange={(e) => onSelectMonth(e.target.value)}
            aria-label="Select Month"
            className="h-7 px-2 text-[11px] font-mono font-semibold bg-[#070b14] text-slate-200 border border-[#1e293b] rounded-[2px] focus:outline-none focus:border-amber-400 cursor-pointer"
          >
            {monthOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label} {m.isCurrent ? "(Current)" : ""}
              </option>
            ))}
            <option value="ALL">All Time (Lifetime)</option>
          </select>
        </div>
      </div>
    </>
  );
}
