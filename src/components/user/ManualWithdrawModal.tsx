"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { ManualWithdrawUserPicker } from "./ManualWithdrawUserPicker";
import { ManualWithdrawFormFields } from "./ManualWithdrawFormFields";

interface ManualWithdrawModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: {
    id: string;
    phone?: string;
    playerId?: string;
    name?: string;
    wallet?: {
      balance?: number | string;
    } | null;
  } | null;
  allowUserSearch?: boolean;
  onSuccess?: (result?: any) => void;
}

export function ManualWithdrawModal({
  open,
  onOpenChange,
  user: initialUser,
  allowUserSearch = false,
  onSuccess,
}: ManualWithdrawModalProps) {
  const [selectedUser, setSelectedUser] = useState<any>(initialUser || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const [amount, setAmount] = useState("");
  const [paymentWallet, setPaymentWallet] = useState("bKash");
  const [walletNumber, setWalletNumber] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [status, setStatus] = useState<"APPROVED" | "PENDING">("APPROVED");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialUser) {
      setSelectedUser(initialUser);
      if (initialUser.phone) setWalletNumber(initialUser.phone);
      if (initialUser.name) setAccountHolderName(initialUser.name);
    }
  }, [initialUser]);

  const currentBalance = Number(
    selectedUser?.wallet?.balance ?? selectedUser?.balance ?? 0
  );
  const withdrawAmount = parseFloat(amount) || 0;
  const isInsufficient = withdrawAmount > currentBalance;
  const remainingBalance = Math.max(0, currentBalance - withdrawAmount);

  const handleSearchUsers = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim() || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      setSearching(true);
      const res = await fetch(
        `/api/users?search=${encodeURIComponent(query)}&limit=5`
      );
      const data = await res.json();
      if (data?.users) setSearchResults(data.users);
    } catch {
      // ignore
    } finally {
      setSearching(false);
    }
  };

  const handleSelectUserFromSearch = (u: any) => {
    setSelectedUser(u);
    setWalletNumber(u.phone || "");
    setAccountHolderName(u.name || "Player");
    setSearchResults([]);
    setSearchQuery("");
  };

  const resetForm = () => {
    setAmount("");
    setNote("");
    if (!initialUser) {
      setSelectedUser(null);
      setWalletNumber("");
      setAccountHolderName("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser?.id) {
      return toast.error("Please select a user to withdraw from");
    }
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
      return toast.error("Please enter a valid withdrawal amount greater than 0");
    }
    if (withdrawAmount > currentBalance) {
      return toast.error(
        `User balance (৳${currentBalance.toFixed(
          2
        )}) is insufficient for this withdrawal`
      );
    }
    if (!walletNumber.trim()) {
      return toast.error("Please provide the recipient wallet/account number");
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/payment/withdraws/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          amount: withdrawAmount,
          walletName: paymentWallet,
          walletNumber: walletNumber.trim(),
          accountHolderName: accountHolderName.trim() || undefined,
          status,
          note: note.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          data.message || "Manual withdrawal processed successfully!"
        );
        resetForm();
        onOpenChange(false);
        onSuccess?.(data);
      } else {
        toast.error(data.error || "Failed to process manual withdrawal");
      }
    } catch {
      toast.error("Network error while submitting manual withdrawal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) resetForm();
        onOpenChange(val);
      }}
    >
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <ArrowUpRight className="w-5 h-5 text-rose-400" />
            Manual User Withdrawal
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-400">
            Deduct player balance and create a registered manual withdrawal
            record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <ManualWithdrawUserPicker
            allowUserSearch={allowUserSearch}
            selectedUser={selectedUser}
            currentBalance={currentBalance}
            searchQuery={searchQuery}
            searching={searching}
            searchResults={searchResults}
            onSearch={handleSearchUsers}
            onSelectUser={handleSelectUserFromSearch}
          />

          <ManualWithdrawFormFields
            amount={amount}
            onAmountChange={setAmount}
            currentBalance={currentBalance}
            withdrawAmount={withdrawAmount}
            isInsufficient={isInsufficient}
            remainingBalance={remainingBalance}
            paymentWallet={paymentWallet}
            onPaymentWalletChange={setPaymentWallet}
            walletNumber={walletNumber}
            onWalletNumberChange={setWalletNumber}
            accountHolderName={accountHolderName}
            onAccountHolderNameChange={setAccountHolderName}
            status={status}
            onStatusChange={setStatus}
            note={note}
            onNoteChange={setNote}
          />

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-gray-700 bg-gray-800 text-white text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                submitting ||
                !selectedUser ||
                withdrawAmount <= 0 ||
                isInsufficient ||
                !walletNumber.trim()
              }
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
            >
              {submitting
                ? "Processing..."
                : `Execute Withdrawal (৳${withdrawAmount || 0})`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
