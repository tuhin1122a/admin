"use client";

import React, { useState } from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FetchUserOutput } from "@/type/user";
import { FadeLoader } from "react-spinners";
import { toast } from "sonner";
import { UserIdentityDossierCard } from "./UserIdentityDossierCard";
import { UserFinancialMetricCards } from "./UserFinancialMetricCards";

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
  const { user, financialOverview, balanceAudit, gameStatus } = data;
  const currentBalance = Number(
    balanceAudit?.currentBalance ?? user?.wallet?.balance ?? 0
  );
  const currentTurnOver = Number(
    balanceAudit?.turnOver ?? (user?.wallet as any)?.turnOver ?? 0
  );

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
            : `Turnover requirement updated to ৳${nextValue.toLocaleString(
                "en-IN"
              )}`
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
            Passwords &amp; PIN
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
        <UserIdentityDossierCard
          data={data}
          toggleLoading={toggleLoading}
          onCopy={copyToClipboard}
          onToggleSigninBonus={onToggleSigninBonus}
          onSwitchTab={onSwitchTab}
        />
        <UserFinancialMetricCards
          data={data}
          currentBalance={currentBalance}
          currentTurnOver={currentTurnOver}
          netCashFlow={netCashFlow}
          editingTurnover={editingTurnover}
          turnoverInput={turnoverInput}
          savingTurnover={savingTurnover}
          onTurnoverInputChange={setTurnoverInput}
          onStartEditTurnover={() => {
            setTurnoverInput(String(currentTurnOver));
            setEditingTurnover(true);
          }}
          onCancelEditTurnover={() => setEditingTurnover(false)}
          onSaveTurnover={handleUpdateTurnover}
          onOpenManualWithdraw={onOpenManualWithdraw}
        />
      </div>
    </div>
  );
}
