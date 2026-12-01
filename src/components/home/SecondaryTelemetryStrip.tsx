import React from "react";
import Link from "next/link";
import { LivePulseStats } from "@/type/dashboard";

const fmtMoney = (n: number | undefined | null) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

interface SecondaryTelemetryStripProps {
  isAgent: boolean;
  totalUserWalletBalance?: number;
  totalPlayersVal: number;
  activePlayersVal: number;
  bannedPlayersVal: number;
  netCashVal: number;
  livePulse?: LivePulseStats;
}

export function SecondaryTelemetryStrip({
  isAgent,
  totalUserWalletBalance,
  totalPlayersVal,
  activePlayersVal,
  bannedPlayersVal,
  netCashVal,
  livePulse,
}: SecondaryTelemetryStripProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400">
            {isAgent ? "MY PLAYERS WALLET" : "PLAYERS WALLET LIABILITY"}
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-sky-400 mt-0.5">
            {fmtMoney(totalUserWalletBalance)}
          </div>
        </div>
        <i className="fa-solid fa-wallet text-sky-400/70 text-lg" />
      </div>

      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400">
            {isAgent ? "MY REGISTERED PLAYERS" : "TOTAL REGISTERED PLAYERS"}
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-white mt-0.5">
            {totalPlayersVal.toLocaleString()}{" "}
            <span className="text-[11px] text-emerald-400 font-normal">
              ({activePlayersVal} active)
            </span>
          </div>
        </div>
        <i className="fa-solid fa-users text-blue-400/70 text-lg" />
      </div>

      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400">
            LIVE IN-GAME NOW (15M)
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-emerald-400 mt-0.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            {livePulse?.liveInGameCount ?? 0} Playing
          </div>
        </div>
        <Link
          href="/active-users"
          className="text-[11px] font-mono text-amber-400 hover:underline"
        >
          View →
        </Link>
      </div>

      <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400">
            {isAgent ? "AGENCY NET P&L" : "SUSPENDED / BANNED"}
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-rose-400 mt-0.5">
            {isAgent
              ? fmtMoney(netCashVal)
              : `${bannedPlayersVal.toLocaleString()} Accounts`}
          </div>
        </div>
        <i className="fa-solid fa-shield-halved text-rose-400/70 text-lg" />
      </div>
    </div>
  );
}
