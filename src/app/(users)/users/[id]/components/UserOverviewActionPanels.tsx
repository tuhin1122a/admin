"use client";

import React from "react";
import moment from "moment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fmt = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2 });

interface UserOverviewActionPanelsProps {
  userPhone: string;
  currentBalance?: number | null;
  turnOver?: number | null;
  rechargeAmount: string;
  rechargeMessage: string;
  isRecharging: boolean;
  onRechargeAmountChange: (v: string) => void;
  onRechargeMessageChange: (v: string) => void;
  onRecharge: () => void;
  onOpenManualWithdraw: () => void;
  notificationTitle: string;
  notificationMessage: string;
  notificationIcon: string;
  sendingNotification: boolean;
  userNotifications: any[];
  onNotificationTitleChange: (v: string) => void;
  onNotificationMessageChange: (v: string) => void;
  onNotificationIconChange: (v: string) => void;
  onSendNotification: () => void;
}

export function UserOverviewActionPanels({
  userPhone,
  currentBalance,
  turnOver,
  rechargeAmount,
  rechargeMessage,
  isRecharging,
  onRechargeAmountChange,
  onRechargeMessageChange,
  onRecharge,
  onOpenManualWithdraw,
  notificationTitle,
  notificationMessage,
  notificationIcon,
  sendingNotification,
  userNotifications,
  onNotificationTitleChange,
  onNotificationMessageChange,
  onNotificationIconChange,
  onSendNotification,
}: UserOverviewActionPanelsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Recharge */}
      <section
        id="recharge-section"
        className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] flex flex-col"
      >
        <div className="px-4 py-3 border-b border-[#1e293b]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <i className="fas fa-plus-circle text-emerald-400"></i> Add Balance
          </h3>
          <p className="text-[11px] text-slate-500">
            Credit funds to {userPhone}
          </p>
        </div>
        <div className="p-4 space-y-3 flex-1">
          <div className="space-y-1">
            <Label className="text-xs text-slate-300">Amount (BDT)</Label>
            <Input
              type="number"
              placeholder="Enter amount"
              value={rechargeAmount}
              onChange={(e) => onRechargeAmountChange(e.target.value)}
              className="rounded-[2px] bg-[#070b14] border-slate-700 text-white font-mono"
            />
            <div className="flex gap-1 pt-1">
              {[100, 500, 1000, 5000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => onRechargeAmountChange(String(v))}
                  className="flex-1 text-[10px] font-mono py-1 rounded-[2px] border border-slate-700 bg-[#070b14] text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 cursor-pointer"
                >
                  ৳{v}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-slate-300">
              Admin Note (Optional)
            </Label>
            <Input
              placeholder="e.g. Deposit via bKash TrxID #..."
              value={rechargeMessage}
              onChange={(e) => onRechargeMessageChange(e.target.value)}
              className="rounded-[2px] bg-[#070b14] border-slate-700 text-white text-xs"
            />
          </div>
        </div>
        <div className="p-4 pt-0">
          <Button
            onClick={onRecharge}
            disabled={!rechargeAmount || isRecharging}
            className="w-full rounded-[3px] bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
          >
            <i
              className={`fas ${
                isRecharging ? "fa-spinner fa-spin" : "fa-plus-circle"
              } mr-2`}
            ></i>
            {isRecharging
              ? "Processing..."
              : `Add ৳${rechargeAmount || "0"} Balance`}
          </Button>
        </div>
      </section>

      {/* Manual Withdraw */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] flex flex-col">
        <div className="px-4 py-3 border-b border-[#1e293b]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <i className="fas fa-money-bill-wave text-rose-400"></i> Manual
            Withdrawal
          </h3>
          <p className="text-[11px] text-slate-500">
            Deduct balance and record a manual payout
          </p>
        </div>
        <div className="p-4 space-y-3 flex-1">
          <div className="p-3 rounded-[2px] bg-[#070b14] border border-slate-800 flex justify-between text-xs">
            <span className="text-slate-400">Current Balance</span>
            <span className="font-bold font-mono text-emerald-400">
              ৳ {fmt(currentBalance)}
            </span>
          </div>
          <div className="p-3 rounded-[2px] bg-[#070b14] border border-slate-800 flex justify-between text-xs">
            <span className="text-slate-400">Pending Turnover</span>
            <span
              className={`font-bold font-mono ${
                (turnOver ?? 0) > 0 ? "text-amber-400" : "text-slate-500"
              }`}
            >
              ৳ {fmt(turnOver)}
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Deducts money from the player wallet, records the receiving
            bKash/Nagad number and logs it in My Statement.
          </p>
        </div>
        <div className="p-4 pt-0">
          <Button
            onClick={onOpenManualWithdraw}
            className="w-full rounded-[3px] bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
          >
            <i className="fas fa-arrow-up mr-2"></i> Open Manual Withdraw
          </Button>
        </div>
      </section>

      {/* Notification */}
      <section
        id="notification-section"
        className="rounded-[3px] border border-[#1e293b] bg-[#0c1220] flex flex-col"
      >
        <div className="px-4 py-3 border-b border-[#1e293b]">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
            <i className="fas fa-bell text-amber-400"></i> Send Notification
          </h3>
          <p className="text-[11px] text-slate-500">
            In-app message to {userPhone}
          </p>
        </div>
        <div className="p-4 space-y-2.5 flex-1">
          <div className="grid grid-cols-3 gap-2">
            <Input
              placeholder="Title (optional)"
              value={notificationTitle}
              onChange={(e) => onNotificationTitleChange(e.target.value)}
              className="col-span-2 h-8 rounded-[2px] bg-[#070b14] border-slate-700 text-white text-xs"
            />
            <select
              value={notificationIcon}
              onChange={(e) => onNotificationIconChange(e.target.value)}
              className="h-8 rounded-[2px] bg-[#070b14] border border-slate-700 text-xs text-white px-2 focus:outline-none focus:border-amber-400"
            >
              <option value="INFO">Info</option>
              <option value="BELL">Bell</option>
              <option value="BONUS">Bonus</option>
              <option value="MONEY">Money</option>
              <option value="WARNING">Alert</option>
            </select>
          </div>
          <Textarea
            placeholder="Message content *"
            value={notificationMessage}
            onChange={(e) => onNotificationMessageChange(e.target.value)}
            className="rounded-[2px] bg-[#070b14] border-slate-700 text-white min-h-[64px] text-xs"
          />
          {userNotifications.length > 0 && (
            <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
              {userNotifications.slice(0, 4).map((n: any) => (
                <div
                  key={n.id}
                  className="p-1.5 rounded-[2px] bg-[#070b14] border border-slate-800 text-[10px]"
                >
                  <div className="flex justify-between">
                    <span className="font-semibold text-amber-300 truncate max-w-[160px]">
                      {n.title}
                    </span>
                    <span className="text-slate-500 font-mono">
                      {moment(n.createdAt).fromNow()}
                    </span>
                  </div>
                  <p className="text-slate-400 truncate">{n.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 pt-0">
          <Button
            onClick={onSendNotification}
            disabled={!notificationMessage.trim() || sendingNotification}
            className="w-full rounded-[3px] bg-amber-500 hover:bg-amber-400 text-black font-semibold cursor-pointer"
          >
            <i
              className={`fas ${
                sendingNotification ? "fa-spinner fa-spin" : "fa-paper-plane"
              } mr-2`}
            ></i>
            {sendingNotification ? "Sending..." : "Send Notification"}
          </Button>
        </div>
      </section>
    </div>
  );
}
