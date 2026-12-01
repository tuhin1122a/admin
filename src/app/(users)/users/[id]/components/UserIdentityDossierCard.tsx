"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FetchUserOutput } from "@/type/user";

interface UserIdentityDossierCardProps {
  data: FetchUserOutput;
  toggleLoading: boolean;
  onCopy: (text: string, label?: string) => void;
  onToggleSigninBonus: () => void;
  onSwitchTab: (tab: "OVERVIEW" | "CASINO" | "CASHIER" | "CARDS") => void;
}

export function UserIdentityDossierCard({
  data,
  toggleLoading,
  onCopy,
  onToggleSigninBonus,
  onSwitchTab,
}: UserIdentityDossierCardProps) {
  const { user, financialOverview, gameStatus, referrer, boundCards } = data;

  const permissions = [
    { label: "Dep", enabled: user.canDeposit !== false },
    { label: "W/D", enabled: user.canWithdraw !== false },
    { label: "Game", enabled: user.canPlayGame !== false },
    { label: "Bonus", enabled: user.canClaimBonus !== false },
  ];

  return (
    <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Device:</span>
          <Badge
            className={`rounded-[2px] text-[10px] ${
              gameStatus?.platform === "app"
                ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
            }`}
          >
            {gameStatus?.platform === "app"
              ? `APP (${gameStatus?.device || "Android"})`
              : `WEB (${gameStatus?.device || "Browser"})`}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">IP:</span>
          <span className="font-mono text-slate-300">
            {gameStatus?.location || "BD"}
            {gameStatus?.ip ? ` • ${gameStatus.ip}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Refer:</span>
          <button
            type="button"
            onClick={() => onCopy(user.referId, "Refer Code")}
            className="font-mono text-slate-200 hover:text-amber-400 cursor-pointer"
          >
            {user.referId} <i className="fas fa-copy text-[10px] text-slate-500"></i>
          </button>
          {referrer && (
            <Link href={`/users/${referrer.id}`} className="text-sky-400 hover:underline font-mono">
              (by {referrer.phone})
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">1st Dep Bonus:</span>
          {financialOverview?.approvedDepositsCount === 0 ? (
            <span className="text-[10px] font-mono text-emerald-400">Eligible</span>
          ) : (
            <span className="text-[10px] font-mono text-slate-400">
              {user.wallet?.signinBonus ? "Active" : "Used"}
            </span>
          )}
          {(financialOverview?.approvedDepositsCount ?? 0) > 0 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={toggleLoading}
              onClick={onToggleSigninBonus}
              className="h-5 px-1.5 text-[10px] border border-slate-700 text-slate-300 hover:bg-slate-800 rounded-[2px] cursor-pointer"
            >
              {user.wallet?.signinBonus ? "Off" : "On"}
            </Button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSwitchTab("CARDS")}
            className="text-[11px] font-mono text-slate-300 hover:text-amber-400 cursor-pointer underline"
          >
            {boundCards?.cards?.length ?? 0} Wallets
          </button>
          <span
            className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border ${
              boundCards?.hasTransactionPin
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-amber-500/10 text-amber-400 border-amber-500/30"
            }`}
          >
            {boundCards?.hasTransactionPin ? "PIN Set" : "No PIN"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 text-[10px]">
        {permissions.map((perm) => (
          <span
            key={perm.label}
            className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
              perm.enabled
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/40 bg-rose-500/15 text-rose-400"
            }`}
          >
            {perm.label}:{perm.enabled ? "ON" : "OFF"}
          </span>
        ))}
      </div>
    </div>
  );
}
