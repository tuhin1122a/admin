"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addBalanceToUsers } from "@/action/add-balance";
import { toast } from "sonner";

interface UserQuickActionModalsProps {
  userId: string;
  userPhone: string;
  isAddBalanceOpen: boolean;
  onAddBalanceOpenChange: (open: boolean) => void;
  isNotifyOpen: boolean;
  onNotifyOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function UserQuickActionModals({
  userId,
  userPhone,
  isAddBalanceOpen,
  onAddBalanceOpenChange,
  isNotifyOpen,
  onNotifyOpenChange,
  onSuccess,
}: UserQuickActionModalsProps) {
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [rechargeMessage, setRechargeMessage] = useState("");
  const [isRecharging, setIsRecharging] = useState(false);

  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationIcon, setNotificationIcon] = useState("INFO");
  const [sendingNotification, setSendingNotification] = useState(false);

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(rechargeAmount);
    if (isNaN(num) || num <= 0) {
      toast.error("Please enter a valid recharge amount greater than 0");
      return;
    }
    try {
      setIsRecharging(true);
      await addBalanceToUsers({
        userIds: [userId],
        amount: rechargeAmount,
        message:
          rechargeMessage || `${rechargeAmount} BDT recharge added by admin`,
      });
      toast.success(
        `৳${rechargeAmount} successfully added to ${userPhone}'s balance!`
      );
      setRechargeAmount("");
      setRechargeMessage("");
      onAddBalanceOpenChange(false);
      onSuccess();
    } catch (err: any) {
      toast.error(err?.message || "Failed to add balance");
    } finally {
      setIsRecharging(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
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
          userId,
          title: notificationTitle.trim() || "Notice from Admin",
          description: desc,
          icon: notificationIcon,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success(`Notification sent to ${userPhone}!`);
        setNotificationTitle("");
        setNotificationMessage("");
        onNotifyOpenChange(false);
      } else {
        toast.error(json.error || "Failed to send notification");
      }
    } catch {
      toast.error("Network error while sending notification");
    } finally {
      setSendingNotification(false);
    }
  };

  return (
    <>
      <Dialog open={isAddBalanceOpen} onOpenChange={onAddBalanceOpenChange}>
        <DialogContent className="bg-[#0c1220] border-[#1e293b] text-white sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <i className="fas fa-plus-circle text-emerald-400"></i>
              Add Balance to {userPhone}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Credits player wallet with 1x turnover requirement.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecharge} className="space-y-3 pt-1">
            <div className="space-y-1">
              <Label className="text-xs text-slate-300">Amount (BDT)</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={rechargeAmount}
                onChange={(e) => setRechargeAmount(e.target.value)}
                className="rounded-[2px] bg-[#070b14] border-slate-700 text-white font-mono"
              />
              <div className="flex gap-1.5 pt-1">
                {[100, 500, 1000, 5000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setRechargeAmount(String(v))}
                    className="flex-1 text-[11px] font-mono py-1 rounded-[2px] border border-slate-700 bg-[#070b14] text-slate-300 hover:border-emerald-500/50 hover:text-emerald-400 cursor-pointer"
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
                placeholder="e.g. Manual top-up via bKash"
                value={rechargeMessage}
                onChange={(e) => setRechargeMessage(e.target.value)}
                className="rounded-[2px] bg-[#070b14] border-slate-700 text-white text-xs"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onAddBalanceOpenChange(false)}
                className="border-slate-700 bg-slate-800 text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!rechargeAmount || isRecharging}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                {isRecharging
                  ? "Processing..."
                  : `Add ৳${rechargeAmount || "0"}`}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isNotifyOpen} onOpenChange={onNotifyOpenChange}>
        <DialogContent className="bg-[#0c1220] border-[#1e293b] text-white sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-base flex items-center gap-2">
              <i className="fas fa-bell text-amber-400"></i>
              Send Notification to {userPhone}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Delivers an instant in-app notice to the player.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendNotification} className="space-y-3 pt-1">
            <div className="grid grid-cols-3 gap-2">
              <Input
                placeholder="Title (optional)"
                value={notificationTitle}
                onChange={(e) => setNotificationTitle(e.target.value)}
                className="col-span-2 h-8 rounded-[2px] bg-[#070b14] border-slate-700 text-white text-xs"
              />
              <select
                value={notificationIcon}
                onChange={(e) => setNotificationIcon(e.target.value)}
                className="h-8 rounded-[2px] bg-[#070b14] border border-slate-700 text-xs text-white px-2"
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
              onChange={(e) => setNotificationMessage(e.target.value)}
              className="rounded-[2px] bg-[#070b14] border-slate-700 text-white min-h-[84px] text-xs"
            />
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onNotifyOpenChange(false)}
                className="border-slate-700 bg-slate-800 text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!notificationMessage.trim() || sendingNotification}
                className="bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold cursor-pointer"
              >
                {sendingNotification ? "Sending..." : "Send Notice"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
