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
    { label: "Deposit", enabled: user.canDeposit !== false },
    { label: "Withdraw", enabled: user.canWithdraw !== false },
    { label: "Games", enabled: user.canPlayGame !== false },
    { label: "Bonus", enabled: user.canClaimBonus !== false },
  ];

  return (
    <div className="lg:col-span-4 rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[#1e293b] pb-2.5 mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Player Security &amp; Identity
          </span>
          <Badge
            className={`rounded-[2px] text-[10px] ${
              gameStatus?.platform === "app"
                ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
            }`}
          >
            {gameStatus?.platform === "app"
              ? `APP (${gameStatus?.device || "Android APK"})`
              : `WEB (${gameStatus?.device || "Browser"})`}
          </Badge>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Assigned Agent:</span>
            {user.subAdmin ? (
              <span className="font-mono font-semibold text-amber-400">
                {user.subAdmin.name} ({user.subAdmin.agentCode || "AGENT"})
              </span>
            ) : (
              <span className="font-mono text-slate-300">
                Master Admin (Direct)
              </span>
            )}
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Invited By (Referrer):</span>
            {referrer ? (
              <Link
                href={`/users/${referrer.id}`}
                className="font-mono text-sky-400 hover:underline flex items-center gap-1"
              >
                <span>
                  {referrer.phone} ({referrer.playerId})
                </span>
                <i className="fas fa-external-link-alt text-[10px]"></i>
              </Link>
            ) : (
              <span className="text-slate-500 font-mono">None (Organic)</span>
            )}
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Own Refer Code:</span>
            <button
              type="button"
              onClick={() => onCopy(user.referId, "Refer Code")}
              className="font-mono text-slate-200 hover:text-amber-400 flex items-center gap-1.5 cursor-pointer"
            >
              <span>{user.referId}</span>
              <i className="fas fa-copy text-[10px] text-slate-500"></i>
            </button>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">Location &amp; IP:</span>
            <span className="font-mono text-slate-300 text-right">
              {gameStatus?.location || "Bangladesh"}
              {gameStatus?.ip ? ` • ${gameStatus.ip}` : ""}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
            <span className="text-slate-400">First Deposit Bonus:</span>
            <div className="flex items-center gap-1.5">
              {financialOverview?.approvedDepositsCount === 0 ? (
                <Badge className="rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] px-1.5 py-0">
                  Eligible (0 Deposits)
                </Badge>
              ) : user.wallet?.signinBonus ? (
                <Badge className="rounded-[2px] bg-sky-500/15 text-sky-400 border border-sky-500/30 text-[10px] px-1.5 py-0">
                  Active (Override)
                </Badge>
              ) : (
                <Badge className="rounded-[2px] bg-slate-800 text-slate-400 border border-slate-700 text-[10px] px-1.5 py-0">
                  Used / Inactive
                </Badge>
              )}
              {(financialOverview?.approvedDepositsCount ?? 0) > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={toggleLoading}
                  onClick={onToggleSigninBonus}
                  className="h-5 px-1.5 text-[10px] uppercase font-bold border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-[2px] cursor-pointer"
                >
                  {user.wallet?.signinBonus ? "Disable" : "Enable"}
                </Button>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-slate-400">Withdraw Security:</span>
            <div className="flex items-center gap-2">
              <Badge
                onClick={() => onSwitchTab("CARDS")}
                className="rounded-[2px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] cursor-pointer"
              >
                {boundCards?.cards?.length ?? 0} Bound Wallets
              </Badge>
              <Badge
                className={`rounded-[2px] text-[10px] ${
                  boundCards?.hasTransactionPin
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                }`}
              >
                {boundCards?.hasTransactionPin ? "PIN Set" : "No PIN"}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Restrictions Summary Pills */}
      <div className="mt-3 pt-2.5 border-t border-[#1e293b] flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
        <span className="text-slate-500 uppercase font-semibold">
          Permissions:
        </span>
        <div className="flex flex-wrap gap-1">
          {permissions.map((perm) => (
            <span
              key={perm.label}
              className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
                perm.enabled
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : "border-rose-500/40 bg-rose-500/15 text-rose-400"
              }`}
            >
              {perm.label}: {perm.enabled ? "ON" : "OFF"}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
