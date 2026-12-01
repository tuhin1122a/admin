"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fmtTk, SubAdminItem } from "../types";

interface AdjustSubAgentCreditModalProps {
  balanceTarget: SubAdminItem | null;
  onClose: () => void;
  packages: any[];
  onRefresh: () => Promise<void>;
}

export function AdjustSubAgentCreditModal({
  balanceTarget,
  onClose,
  packages,
  onRefresh,
}: AdjustSubAgentCreditModalProps) {
  const [adjustType, setAdjustType] = useState<"ADD" | "DEDUCT">("ADD");
  const [paidCashInput, setPaidCashInput] = useState("3000");
  const [creditAmountInput, setCreditAmountInput] = useState("10000");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    if (balanceTarget) {
      setAdjustType("ADD");
      setPaidCashInput("3000");
      setCreditAmountInput("10000");
      setAdjustNote("");
    }
  }, [balanceTarget]);

  const handleDirectAdjustCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceTarget) return;
    const creditNum = Number(creditAmountInput);
    if (!Number.isFinite(creditNum) || creditNum <= 0) {
      toast.error("Please enter a valid credit amount greater than 0");
      return;
    }
    try {
      setAdjusting(true);
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "DIRECT_ADJUST_CREDIT",
          subAdminId: balanceTarget.id,
          adjustType,
          creditAmount: creditNum,
          paidCashAmount: Number(paidCashInput) || 0,
          note: adjustNote,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        toast.error(json?.error || "Failed to update balance");
        return;
      }
      toast.success(json.message);
      onClose();
      await onRefresh();
    } catch {
      toast.error("Network error");
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(balanceTarget)}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>
            Manage Credit Balance — {balanceTarget?.name} (
            {balanceTarget?.agentCode})
          </DialogTitle>
          <DialogDescription className="text-gray-400 text-xs">
            Current Available Balance:{" "}
            <strong className="text-emerald-400 font-mono">
              {fmtTk(balanceTarget?.availableBalance)}
            </strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleDirectAdjustCredit} className="space-y-4 py-2">
          <div>
            <Label className="text-xs">Action</Label>
            <Select
              value={adjustType}
              onValueChange={(v: any) => setAdjustType(v)}
            >
              <SelectTrigger className="mt-1 bg-gray-950 border-gray-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-800">
                <SelectItem value="ADD">+ Add Credit Balance</SelectItem>
                <SelectItem value="DEDUCT">- Deduct Credit Balance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {adjustType === "ADD" && packages.length > 0 && (
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">
                Quick Presets (Pay → Credit):
              </Label>
              <div className="flex flex-wrap gap-2">
                {packages.map((p) => (
                  <Button
                    key={p.id}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPaidCashInput(String(p.payAmount));
                      setCreditAmountInput(String(p.creditAmount));
                    }}
                    className="h-7 px-2 text-xs bg-gray-950 border-gray-800 text-emerald-300 font-mono cursor-pointer"
                  >
                    ৳{p.payAmount} → ৳{p.creditAmount}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Cash Paid by Agent (৳)</Label>
              <Input
                type="number"
                placeholder="e.g. 3000"
                value={paidCashInput}
                onChange={(e) => setPaidCashInput(e.target.value)}
                className="bg-gray-950 border-gray-800 mt-1 font-mono"
              />
            </div>
            <div>
              <Label className="text-xs">Credit Balance to Give (৳) *</Label>
              <Input
                type="number"
                required
                placeholder="e.g. 10000"
                value={creditAmountInput}
                onChange={(e) => setCreditAmountInput(e.target.value)}
                className="bg-gray-950 border-gray-800 mt-1 font-mono text-emerald-400 font-bold"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs">Note / Reference</Label>
            <Input
              placeholder="e.g. Paid 3000 BDT via bKash -> 10000 Credit"
              value={adjustNote}
              onChange={(e) => setAdjustNote(e.target.value)}
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-gray-700 bg-gray-800 text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={adjusting}
              className={
                adjustType === "DEDUCT"
                  ? "bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
              }
            >
              {adjusting
                ? "Saving..."
                : adjustType === "ADD"
                ? `+ Add ৳${Number(creditAmountInput || 0).toLocaleString()} Credit`
                : `- Deduct ৳${Number(creditAmountInput || 0).toLocaleString()}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
