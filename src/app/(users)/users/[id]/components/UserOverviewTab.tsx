"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FetchUserOutput } from "@/type/user";
import { addBalanceToUsers } from "@/action/add-balance";
import { toast } from "sonner";
import { UserOverviewActionPanels } from "./UserOverviewActionPanels";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

interface Props {
  data: FetchUserOutput;
  onRefetch: () => void;
  onOpenManualWithdraw: () => void;
}

export function UserOverviewTab({
  data,
  onRefetch,
  onOpenManualWithdraw,
}: Props) {
  const { user, bonusBreakdown: b, balanceAudit: a } = data;

  const [rechargeAmount, setRechargeAmount] = useState("");
  const [rechargeMessage, setRechargeMessage] = useState("");
  const [isRecharging, setIsRecharging] = useState(false);

  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationIcon, setNotificationIcon] = useState("INFO");
  const [sendingNotification, setSendingNotification] = useState(false);
  const [userNotifications, setUserNotifications] = useState<any[]>([]);

  const fetchUserNotifications = useCallback(async () => {
    try {
      const res = await fetch(`/api/notifications?userId=${user.id}&limit=10`);
      const result = await res.json();
      if (result?.notifications) setUserNotifications(result.notifications);
    } catch {
      // ignore
    }
  }, [user.id]);

  useEffect(() => {
    fetchUserNotifications();
  }, [fetchUserNotifications]);

  const handleRecharge = async () => {
    const num = parseFloat(rechargeAmount);
    if (isNaN(num) || num <= 0) {
      toast.error("Please enter a valid recharge amount greater than 0");
      return;
    }
    try {
      setIsRecharging(true);
      await addBalanceToUsers({
        userIds: [user.id],
        amount: rechargeAmount,
        message:
          rechargeMessage || `${rechargeAmount} BDT recharge added by admin`,
      });
      toast.success(
        `৳${rechargeAmount} successfully added to ${user.phone}'s balance!`
      );
      setRechargeAmount("");
      setRechargeMessage("");
      onRefetch();
    } catch (err: any) {
      toast.error(err?.message || "Failed to add balance");
    } finally {
      setIsRecharging(false);
    }
  };

  const handleSendNotification = async () => {
    const desc = notificationMessage.trim();
    if (!desc) {
      toast.error("Please enter a message content");
      return;
    }
    try {
      setSendingNotification(true);
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          title: notificationTitle.trim() || "Notice from Admin",
          description: desc,
          icon: notificationIcon,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Notification sent to ${user.phone}!`);
        setNotificationTitle("");
        setNotificationMessage("");
        fetchUserNotifications();
      } else {
        toast.error(json.error || "Failed to send notification");
      }
    } catch {
      toast.error("Network error while sending notification");
    } finally {
      setSendingNotification(false);
    }
  };

  const bonusCards = [
    { label: "Deposit Bonus", value: b?.depositBonus, count: b?.depositBonusCount, unit: "deposits", color: "text-emerald-400", hint: "Bonus credited with approved deposits" },
    { label: "Daily Check-in", value: b?.dailyBonus, count: b?.dailyBonusCount, unit: "claims", color: "text-amber-400", hint: "Daily sign-in reward claims" },
    { label: "Referral Bonus", value: b?.referralBonus, count: b?.referralBonusCount, unit: "claims", color: "text-sky-400", hint: "Milestones + commission transfers" },
    { label: "Mission & Cashback", value: b?.missionBonus, count: b?.missionBonusCount, unit: "claims", color: "text-orange-400", hint: "Mission rewards & loss cashback" },
    { label: "Lucky Wheel", value: b?.spinBonus, count: b?.spinBonusCount, unit: "wins", color: "text-pink-400", hint: "Lucky wheel cash prizes" },
    { label: "App Download", value: b?.appDownloadBonus, count: b?.appDownloadBonusCount, unit: "claims", color: "text-violet-400", hint: "Instant APK install bonus" },
  ];

  const reconcile = [
    { label: "Gateway Deposits", value: a?.totalDeposits, sign: "+", color: "text-emerald-400" },
    { label: "Manual Added", value: a?.manualAdded, sign: "+", color: "text-emerald-300" },
    { label: "Bonuses Given", value: a?.totalBonuses, sign: "+", color: "text-purple-400" },
    { label: "Gateway Withdraws", value: a?.totalWithdraws, sign: "-", color: "text-rose-400" },
    { label: "Manual Withdraw", value: a?.manualDeducted, sign: "-", color: "text-rose-300" },
    { label: "Total Bets", value: a?.totalBet, sign: "", color: "text-amber-400" },
    { label: "Total Wins", value: a?.totalWin, sign: "", color: "text-sky-400" },
    { label: "Casino Net Loss", value: a?.totalLoss, sign: "", color: "text-red-400" },
  ];

  const totalFundsIn =
    Number(a?.totalDeposits ?? 0) +
    Number(a?.manualAdded ?? 0) +
    Number(a?.totalBonuses ?? 0);
  const topGames = (data.gameBreakdown || []).slice(0, 4);

  return (
    <div className="space-y-4">
      {/* Bonus Breakdown */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Bonus &amp; Reward Breakdown
            </h3>
            <p className="text-[11px] text-slate-500">
              All 6 bonus sources — matches My Statement
            </p>
          </div>
          <span className="text-xs font-mono px-2 py-1 rounded-[2px] bg-purple-500/15 text-purple-300 border border-purple-500/30">
            TOTAL: ৳ {fmt(b?.totalBonuses)}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px bg-[#1e293b]">
          {bonusCards.map((c) => (
            <div key={c.label} className="bg-[#0c1220] p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {c.label}
                </span>
                <span className={`text-[10px] font-mono ${c.color}`}>
                  {c.count ?? 0} {c.unit}
                </span>
              </div>
              <p className={`text-lg font-bold font-mono tabular-nums ${c.color}`}>
                ৳ {fmt(c.value)}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">{c.hint}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Source of Funds & Where It Went (Money Trail) */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Money Trail: Source of Funds &amp; Where It Went
            </h3>
            <p className="text-[11px] text-slate-500">
              Tracks Gateway Deposits, Manual Adds, and any Bonus Funds into
              each game
            </p>
          </div>
          <span className="text-xs font-mono px-2 py-1 rounded-[2px] bg-sky-500/15 text-sky-300 border border-sky-500/30">
            TOTAL PLAYABLE FUNDS: ৳ {fmt(totalFundsIn)}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-[2px] bg-[#070b14] border border-slate-800 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              1. Funds Credited To Player
            </div>
            <div className="flex flex-wrap items-center gap-2 text-slate-200">
              <span className="text-emerald-400">
                Gateway Dep: ৳{fmt(a?.totalDeposits)}
              </span>
              <span className="text-slate-600">+</span>
              <span className="text-emerald-300">
                Manual Add: ৳{fmt(a?.manualAdded)}
              </span>
              <span className="text-slate-600">+</span>
              <span className="text-purple-300">
                Bonuses: ৳{fmt(a?.totalBonuses)}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-[2px] bg-[#070b14] border border-slate-800 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              2. Top Games Played (Win / Loss)
            </div>
            {topGames.length === 0 ? (
              <div className="text-slate-500">No casino games played yet.</div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {topGames.map((g) => (
                  <span
                    key={g.gameUid}
                    className={`px-2 py-0.5 rounded-[2px] border text-[11px] ${
                      g.playerNet < 0
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    {g.gameName}: {g.playerNet >= 0 ? "+" : ""}৳
                    {fmt(g.playerNet)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Cash Flow Reconciliation */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Balance &amp; Cash Flow Reconciliation
            </h3>
            <p className="text-[11px] text-slate-500">
              Inflow (Deposits + Manual + Bonuses + Wins) vs Outflow (Withdraws
              + Bets)
            </p>
          </div>
          <div className="flex gap-3 text-xs font-mono">
            <span className="text-slate-400">
              IN:{" "}
              <strong className="text-emerald-400">
                ৳ {fmt(a?.estimatedInflow)}
              </strong>
            </span>
            <span className="text-slate-400">
              OUT:{" "}
              <strong className="text-rose-400">
                ৳ {fmt(a?.estimatedOutflow)}
              </strong>
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-px bg-[#1e293b]">
          {reconcile.map((r) => (
            <div key={r.label} className="bg-[#0c1220] p-3 text-center">
              <span className="text-[10px] uppercase tracking-wide text-slate-500 block mb-1">
                {r.label}
              </span>
              <span
                className={`text-sm font-bold font-mono tabular-nums ${r.color}`}
              >
                {r.sign}৳ {fmt(r.value)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <UserOverviewActionPanels
        userPhone={user.phone}
        currentBalance={a?.currentBalance}
        turnOver={a?.turnOver}
        rechargeAmount={rechargeAmount}
        rechargeMessage={rechargeMessage}
        isRecharging={isRecharging}
        onRechargeAmountChange={setRechargeAmount}
        onRechargeMessageChange={setRechargeMessage}
        onRecharge={handleRecharge}
        onOpenManualWithdraw={onOpenManualWithdraw}
        notificationTitle={notificationTitle}
        notificationMessage={notificationMessage}
        notificationIcon={notificationIcon}
        sendingNotification={sendingNotification}
        userNotifications={userNotifications}
        onNotificationTitleChange={setNotificationTitle}
        onNotificationMessageChange={setNotificationMessage}
        onNotificationIconChange={setNotificationIcon}
        onSendNotification={handleSendNotification}
      />
    </div>
  );
}
