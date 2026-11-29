/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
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
import { fmtTk, SubAdminItem } from "./types";

interface SubAgentModalsProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (open: boolean) => void;
  editAdmin: SubAdminItem | null;
  setEditAdmin: (agent: SubAdminItem | null) => void;
  balanceTarget: SubAdminItem | null;
  setBalanceTarget: (agent: SubAdminItem | null) => void;
  packages: any[];
  onRefresh: () => Promise<void>;
}

export default function SubAgentModals({
  isCreateOpen,
  setIsCreateOpen,
  editAdmin,
  setEditAdmin,
  balanceTarget,
  setBalanceTarget,
  packages,
  onRefresh,
}: SubAgentModalsProps) {
  // Create Modal state
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createAgentCode, setCreateAgentCode] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [createInitialCredit, setCreateInitialCredit] = useState("10000");
  const [creating, setCreating] = useState(false);

  // Edit Modal state
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Balance Adjust Modal state
  const [adjustType, setAdjustType] = useState<"ADD" | "DEDUCT">("ADD");
  const [paidCashInput, setPaidCashInput] = useState("3000");
  const [creditAmountInput, setCreditAmountInput] = useState("10000");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  useEffect(() => {
    if (editAdmin) {
      setEditName(editAdmin.name || "");
      setEditPhone(editAdmin.phone || "");
      setEditNewPassword("");
    }
  }, [editAdmin]);

  useEffect(() => {
    if (balanceTarget) {
      setAdjustType("ADD");
      setPaidCashInput("3000");
      setCreditAmountInput("10000");
      setAdjustNote("");
    }
  }, [balanceTarget]);

  const handleCreateSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName || !createEmail || !createPassword) {
      toast.error("Please fill in Name, Email and Password");
      return;
    }
    try {
      setCreating(true);
      const res = await fetch("/api/sub-admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName,
          email: createEmail,
          password: createPassword,
          agentCode: createAgentCode,
          phone: createPhone,
          initialCredit: Number(createInitialCredit) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        toast.error(data?.error || "Failed to create sub-admin");
        return;
      }
      toast.success("New Sub-Agent created with initial credit balance!");
      setIsCreateOpen(false);
      setCreateName("");
      setCreateEmail("");
      setCreatePassword("");
      setCreateAgentCode("");
      setCreatePhone("");
      setCreateInitialCredit("10000");
      await onRefresh();
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAdmin) return;
    try {
      setSavingEdit(true);
      const res = await fetch("/api/sub-admins", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editAdmin.id,
          name: editName,
          phone: editPhone,
          newPassword: editNewPassword.trim() ? editNewPassword.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        toast.error(data?.error || "Failed to update agent");
        return;
      }
      toast.success("Agent details updated successfully!");
      setEditAdmin(null);
      await onRefresh();
    } finally {
      setSavingEdit(false);
    }
  };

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
      setBalanceTarget(null);
      await onRefresh();
    } catch {
      toast.error("Network error");
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <>
      {/* 1. Direct Add / Deduct Sub-Agent Credit Modal */}
      <Dialog
        open={Boolean(balanceTarget)}
        onOpenChange={(open) => !open && setBalanceTarget(null)}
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
                onClick={() => setBalanceTarget(null)}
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

      {/* 2. Create Sub-Admin Modal */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Create New Sub-Agent</DialogTitle>
            <DialogDescription className="text-gray-400 text-xs">
              Add a new Sub-Agent with an initial credit balance (e.g. ৳10,000).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubAdmin} className="space-y-3.5 py-2">
            <div>
              <Label className="text-xs">Agent Name *</Label>
              <Input
                required
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                placeholder="e.g. Sub-Agent Dhaka"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Email Address *</Label>
              <Input
                type="email"
                required
                value={createEmail}
                onChange={(e) => setCreateEmail(e.target.value)}
                placeholder="e.g. agent101@example.com"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Password *</Label>
              <Input
                type="password"
                required
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Unique Agent Code</Label>
                <Input
                  value={createAgentCode}
                  onChange={(e) =>
                    setCreateAgentCode(e.target.value.toUpperCase())
                  }
                  placeholder="e.g. SUB102"
                  className="bg-gray-950 border-gray-800 mt-1 font-mono uppercase"
                />
              </div>
              <div>
                <Label className="text-xs">Phone Number</Label>
                <Input
                  value={createPhone}
                  onChange={(e) => setCreatePhone(e.target.value)}
                  placeholder="01700000000"
                  className="bg-gray-950 border-gray-800 mt-1 font-mono"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Initial Credit Balance (BDT ৳)</Label>
              <Input
                type="number"
                value={createInitialCredit}
                onChange={(e) => setCreateInitialCredit(e.target.value)}
                placeholder="10000"
                className="bg-gray-950 border-gray-800 mt-1 font-mono text-emerald-400 font-bold"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
                className="border-gray-700 bg-gray-800 text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={creating}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                {creating ? "Creating..." : "Create Sub-Agent"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 3. Edit Sub-Admin Modal */}
      <Dialog
        open={Boolean(editAdmin)}
        onOpenChange={(open) => !open && setEditAdmin(null)}
      >
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Edit Agent ({editAdmin?.name})</DialogTitle>
            <DialogDescription className="text-gray-400 text-xs">
              Update contact info or reset password for this sub-agent.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-3.5 py-2">
            <div>
              <Label className="text-xs">Agent Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Phone Number</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-gray-950 border-gray-800 mt-1 font-mono"
              />
            </div>
            <div>
              <Label className="text-xs">
                Reset Password (leave blank to keep current)
              </Label>
              <Input
                type="password"
                value={editNewPassword}
                onChange={(e) => setEditNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditAdmin(null)}
                className="border-gray-700 bg-gray-800 text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingEdit}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
