"use client";

import React, { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FetchUserOutput } from "@/type/user";
import { FadeLoader } from "react-spinners";
import { toast } from "sonner";

interface UserProfileHeaderProps {
  data: FetchUserOutput;
  suspensionLoading: boolean;
  toggleLoading: boolean;
  onToggleSuspension: () => void;
  onToggleSigninBonus: () => void;
  onOpenRestrictions: () => void;
  onOpenPasswords: () => void;
  onOpenManualWithdraw: () => void;
  onSwitchTab: (tab: "OVERVIEW" | "CASINO" | "CASHIER" | "CARDS") => void;
  onRefetch: () => void;
}

export function UserProfileHeader({
  data,
  suspensionLoading,
  toggleLoading,
  onToggleSuspension,
  onToggleSigninBonus,
  onOpenRestrictions,
  onOpenPasswords,
  onOpenManualWithdraw,
  onSwitchTab,
  onRefetch,
}: UserProfileHeaderProps) {
  const { user, financialOverview, balanceAudit, gameStatus, referrer, boundCards } = data;
  const currentBalance = Number(balanceAudit?.currentBalance ?? user?.wallet?.balance ?? 0);
  const currentTurnOver = Number(balanceAudit?.turnOver ?? (user?.wallet as any)?.turnOver ?? 0);

  const [editingTurnover, setEditingTurnover] = useState(false);
  const [turnoverInput, setTurnoverInput] = useState(String(currentTurnOver));
  const [savingTurnover, setSavingTurnover] = useState(false);

  const copyToClipboard = (text: string, label = "Value") => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied: ${text}`);
  };

  const handleUpdateTurnover = async (nextValue: number) => {
    if (isNaN(nextValue) || nextValue < 0) {
      toast.error("Please enter a valid turnover amount (0 or higher)");
      return;
    }
    try {
      setSavingTurnover(true);
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turnOver: nextValue }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(
          nextValue === 0
            ? `Active turnover requirement cleared for ${user.phone}`
            : `Turnover requirement updated to ৳${nextValue.toLocaleString("en-IN")}`
        );
        setEditingTurnover(false);
        onRefetch();
      } else {
        toast.error(json.error || "Failed to update turnover");
      }
    } catch {
      toast.error("Network error while updating turnover");
    } finally {
      setSavingTurnover(false);
    }
  };

  const netCashFlow =
    Number(financialOverview?.totalDeposits ?? 0) -
    Number(financialOverview?.totalWithdraws ?? 0);

  return (
    <div className="space-y-4 mb-5">
      {/* Top Operator Action Bar */}
      <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-[3px] bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-lg font-mono">
            {user.phone?.slice(-2) || "PL"}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight font-mono">
                {user.phone}
              </h2>
              <Badge
                className={`rounded-[2px] text-[10px] font-bold uppercase px-2 py-0.5 ${
                  user.isBanned
                    ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                    : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                }`}
              >
                {user.isBanned ? "BANNED" : "ACTIVE"}
              </Badge>
              {gameStatus?.isPlaying ? (
                <Badge className="rounded-[2px] bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold animate-pulse">
                  ● PLAYING: {gameStatus.lastGameName || "CASINO"}
                </Badge>
              ) : gameStatus?.isOnline ? (
                <Badge className="rounded-[2px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px]">
                  ● ONLINE NOW
                </Badge>
              ) : null}
              {user.subAdmin ? (
                <Badge className="rounded-[2px] bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-mono">
                  AGENT: {user.subAdmin.agentCode || user.subAdmin.name}
                </Badge>
              ) : (
                <Badge className="rounded-[2px] bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-mono">
                  DIRECT MASTER PLAYER
                </Badge>
              )}
              {Number(financialOverview?.totalDeposits ?? 0) === 0 &&
                Number(data.bonusBreakdown?.totalBonuses ?? 0) > 0 && (
                  <Badge className="rounded-[2px] bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-mono">
                    BONUS-ONLY PLAYER
                  </Badge>
                )}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
              <span
                onClick={() => copyToClipboard(user.playerId, "Player ID")}
                className="font-mono text-slate-300 hover:text-amber-400 cursor-pointer flex items-center gap-1"
                title="Click to copy Player ID"
              >
                ID: <strong className="text-white">{user.playerId}</strong>
                <i className="fas fa-copy text-[10px] text-slate-500"></i>
              </span>
              <span className="text-slate-700">|</span>
              <span>
                Joined:{" "}
                <strong className="text-slate-300">
                  {moment(user.createdAt).format("DD MMM YYYY, hh:mm A")}
                </strong>
              </span>
              {gameStatus?.lastActiveAt && (
                <>
                  <span className="text-slate-700">|</span>
                  <span>
                    Last Seen:{" "}
                    <strong className="text-emerald-400">
                      {moment(gameStatus.lastActiveAt).fromNow()}
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Operator Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={onToggleSuspension}
            variant={suspensionLoading ? "outline" : "destructive"}
            className={`rounded-[3px] h-8 text-xs font-semibold cursor-pointer ${
              user.isBanned && !suspensionLoading
                ? "!bg-emerald-600 hover:!bg-emerald-700 text-white"
                : ""
            }`}
          >
            {!suspensionLoading ? (
              <i
                className={`fas ${
                  user.isBanned ? "fa-user-check" : "fa-user-slash"
                } mr-1.5`}
              ></i>
            ) : (
              <FadeLoader
                color="#fff"
                cssOverride={{ scale: 0.35, marginTop: "-25px" }}
              />
            )}
            {user.isBanned ? "Unban Player" : "Ban Player"}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onOpenRestrictions}
            className="rounded-[3px] h-8 text-xs border-indigo-500/40 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 cursor-pointer"
          >
            <i className="fas fa-shield-alt mr-1.5 text-indigo-400"></i>
            Restrictions
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onOpenPasswords}
            className="rounded-[3px] h-8 text-xs border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
          >
            <i className="fas fa-key mr-1.5 text-amber-400"></i>
            Passwords & PIN
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={onOpenManualWithdraw}
            className="rounded-[3px] h-8 text-xs border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <i className="fas fa-arrow-up mr-1.5 text-rose-400"></i>
            Manual Withdraw
          </Button>

          <Button
            size="sm"
            onClick={() => {
              onSwitchTab("OVERVIEW");
              setTimeout(() => {
                document
                  .getElementById("recharge-section")
                  ?.scrollIntoView({ behavior: "smooth" });
              }, 80);
            }}
            className="rounded-[3px] h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
          >
            <i className="fas fa-plus-circle mr-1.5"></i>
            Add Balance
          </Button>
        </div>
      </div>

      {/* Main Dossier & Live Financial Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Player Account Dossier (4 cols) */}
        <div className="lg:col-span-4 rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#1e293b] pb-2.5 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Player Security & Identity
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
                  onClick={() => copyToClipboard(user.referId, "Refer Code")}
                  className="font-mono text-slate-200 hover:text-amber-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{user.referId}</span>
                  <i className="fas fa-copy text-[10px] text-slate-500"></i>
                </button>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Location & IP:</span>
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
            <span className="text-slate-500 uppercase font-semibold">Permissions:</span>
            <div className="flex flex-wrap gap-1">
              <span
                className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
                  user.canDeposit !== false
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-400"
                }`}
              >
                Deposit: {user.canDeposit !== false ? "ON" : "OFF"}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
                  user.canWithdraw !== false
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-400"
                }`}
              >
                Withdraw: {user.canWithdraw !== false ? "ON" : "OFF"}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
                  user.canPlayGame !== false
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-400"
                }`}
              >
                Games: {user.canPlayGame !== false ? "ON" : "OFF"}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-[2px] border font-mono ${
                  user.canClaimBonus !== false
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-400"
                }`}
              >
                Bonus: {user.canClaimBonus !== false ? "ON" : "OFF"}
              </span>
            </div>
          </div>
        </div>

        {/* Right: 6 High-Density Operator Financial & Wagering Cards (8 cols) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {/* 1. Live Wallet Balance */}
          <div className="rounded-[3px] border border-emerald-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Current Balance
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                BDT WALLET
              </span>
            </div>
            <div className="my-2">
              <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                ৳ {currentBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center justify-between">
              <span>Withdrawable if Turnover = 0</span>
              <button
                type="button"
                onClick={onOpenManualWithdraw}
                className="text-rose-400 hover:underline font-medium cursor-pointer"
              >
                Deduct →
              </button>
            </div>
          </div>

          {/* 2. Active Wagering Turnover Requirement (with Clear / Edit Control) */}
          <div className="rounded-[3px] border border-amber-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Required Turnover (1x)
              </span>
              {currentTurnOver > 0 ? (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  LOCKED
                </span>
              ) : (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  CLEARED
                </span>
              )}
            </div>

            {editingTurnover ? (
              <div className="my-2 flex items-center gap-1.5">
                <Input
                  type="number"
                  min={0}
                  value={turnoverInput}
                  onChange={(e) => setTurnoverInput(e.target.value)}
                  className="h-7 bg-[#070b14] border-slate-700 text-white font-mono text-xs px-2 rounded-[2px]"
                />
                <Button
                  size="sm"
                  disabled={savingTurnover}
                  onClick={() => handleUpdateTurnover(parseFloat(turnoverInput || "0"))}
                  className="h-7 px-2 text-[10px] bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-[2px] cursor-pointer"
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingTurnover(false)}
                  className="h-7 px-1.5 text-[10px] text-slate-400 hover:text-white rounded-[2px] cursor-pointer"
                >
                  ✕
                </Button>
              </div>
            ) : (
              <div className="my-2">
                <p className="text-2xl font-bold font-mono tabular-nums text-amber-400">
                  ৳ {currentTurnOver.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setTurnoverInput(String(currentTurnOver));
                  setEditingTurnover(true);
                }}
                className="text-slate-300 hover:text-amber-400 underline cursor-pointer"
              >
                Edit Turnover
              </button>
              {currentTurnOver > 0 && (
                <button
                  type="button"
                  disabled={savingTurnover}
                  onClick={() => handleUpdateTurnover(0)}
                  className="px-2 py-0.5 rounded-[2px] bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-semibold cursor-pointer"
                >
                  Clear to ৳0
                </button>
              )}
            </div>
          </div>

          {/* 3. Total Gateway Deposits (excludes Manual Add) */}
          <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Gateway Deposits
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-[2px] border border-emerald-500/20">
                {financialOverview?.approvedDepositsCount ?? 0} Approved
              </span>
            </div>
            <div className="my-2">
              <p className="text-2xl font-bold font-mono tabular-nums text-white">
                ৳ {Number(financialOverview?.totalDeposits ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>
                Last: <strong className="text-emerald-400 font-mono">৳{Number(financialOverview?.lastDeposits ?? 0).toLocaleString("en-IN")}</strong>
              </span>
              <span>
                Manual: <strong className="text-emerald-300 font-mono">+৳{Number(balanceAudit?.manualAdded ?? 0).toLocaleString("en-IN")}</strong>
              </span>
            </div>
          </div>

          {/* 4. Total Gateway Withdrawals (excludes Manual Withdraw) */}
          <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Gateway Withdrawals
              </span>
              <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded-[2px] border border-rose-500/20">
                {financialOverview?.approvedWithdrawsCount ?? 0} Paid
              </span>
            </div>
            <div className="my-2">
              <p className="text-2xl font-bold font-mono tabular-nums text-rose-400">
                ৳ {Number(financialOverview?.totalWithdraws ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>
                Last: <strong className="text-rose-400 font-mono">৳{Number(financialOverview?.lastWithdraws ?? 0).toLocaleString("en-IN")}</strong>
              </span>
              <span>
                Manual: <strong className="text-rose-300 font-mono">-৳{Number(balanceAudit?.manualDeducted ?? 0).toLocaleString("en-IN")}</strong>
              </span>
            </div>
          </div>

          {/* 5. House Net Cash Profit (Deposits - Withdrawals) */}
          <div className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Net Cash Flow (D - W)
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border ${
                  netCashFlow >= 0
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                }`}
              >
                {netCashFlow >= 0 ? "HOUSE PROFIT" : "PLAYER AHEAD"}
              </span>
            </div>
            <div className="my-2">
              <p
                className={`text-2xl font-bold font-mono tabular-nums ${
                  netCashFlow >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {netCashFlow >= 0 ? "+" : ""}৳{" "}
                {netCashFlow.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>Pending Dep: {financialOverview?.pendingDepositsCount ?? 0}</span>
              <span>Pending Wd: {financialOverview?.pendingWithdrawsCount ?? 0}</span>
            </div>
          </div>

          {/* 6. All Bonuses Claimed */}
          <div className="rounded-[3px] border border-purple-500/30 bg-[#0c1220] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                Total Bonuses Claimed
              </span>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-500/15 px-1.5 py-0.5 rounded-[2px] border border-purple-500/30">
                6 CATEGORIES
              </span>
            </div>
            <div className="my-2">
              <p className="text-2xl font-bold font-mono tabular-nums text-purple-300">
                ৳{" "}
                {Number(data.bonusBreakdown?.totalBonuses ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="text-[11px] text-slate-400 flex justify-between">
              <span>Dep Bonus: ৳{Number(data.bonusBreakdown?.depositBonus ?? 0).toLocaleString("en-IN")}</span>
              <span>Other: ৳{Number((data.bonusBreakdown?.totalBonuses ?? 0) - (data.bonusBreakdown?.depositBonus ?? 0)).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
