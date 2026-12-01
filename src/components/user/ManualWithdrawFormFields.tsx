"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign } from "lucide-react";

interface ManualWithdrawFormFieldsProps {
  amount: string;
  onAmountChange: (val: string) => void;
  currentBalance: number;
  withdrawAmount: number;
  isInsufficient: boolean;
  remainingBalance: number;
  paymentWallet: string;
  onPaymentWalletChange: (val: string) => void;
  walletNumber: string;
  onWalletNumberChange: (val: string) => void;
  accountHolderName: string;
  onAccountHolderNameChange: (val: string) => void;
  status: "APPROVED" | "PENDING";
  onStatusChange: (val: "APPROVED" | "PENDING") => void;
  note: string;
  onNoteChange: (val: string) => void;
}

export function ManualWithdrawFormFields({
  amount,
  onAmountChange,
  currentBalance,
  withdrawAmount,
  isInsufficient,
  remainingBalance,
  paymentWallet,
  onPaymentWalletChange,
  walletNumber,
  onWalletNumberChange,
  accountHolderName,
  onAccountHolderNameChange,
  status,
  onStatusChange,
  note,
  onNoteChange,
}: ManualWithdrawFormFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <div className="flex justify-between items-center">
          <Label className="text-xs text-gray-300">
            Withdraw Amount (BDT)
          </Label>
          {isInsufficient && (
            <span className="text-[11px] text-rose-400 font-medium">
              Exceeds balance!
            </span>
          )}
        </div>
        <div className="relative">
          <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <Input
            type="number"
            step="0.01"
            min="1"
            max={currentBalance}
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            placeholder="0.00"
            className={`bg-gray-950 pl-9 text-xs font-mono font-bold ${
              isInsufficient
                ? "border-rose-500 focus-visible:ring-rose-500 text-rose-300"
                : "border-gray-800 text-white"
            }`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[200, 500, 1000, 2000, 5000].map((val) => (
            <button
              type="button"
              key={val}
              onClick={() => onAmountChange(String(val))}
              className="px-2 py-0.5 rounded bg-gray-850 hover:bg-gray-800 text-[10px] text-gray-300 border border-gray-700 font-mono"
            >
              ৳{val}
            </button>
          ))}
          {currentBalance > 0 && (
            <button
              type="button"
              onClick={() => onAmountChange(String(currentBalance))}
              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-[10px] text-amber-300 border border-amber-500/40 font-mono font-semibold"
            >
              All (৳{currentBalance.toFixed(0)})
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-gray-300">Payment Method</Label>
          <Select value={paymentWallet} onValueChange={onPaymentWalletChange}>
            <SelectTrigger className="bg-gray-950 border-gray-800 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-800 text-white">
              <SelectItem value="bKash">bKash</SelectItem>
              <SelectItem value="Nagad">Nagad</SelectItem>
              <SelectItem value="Rocket">Rocket</SelectItem>
              <SelectItem value="Upay">Upay</SelectItem>
              <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
              <SelectItem value="Cash / Manual">Cash / Manual</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-gray-300">Wallet / Acc Number</Label>
          <Input
            value={walletNumber}
            onChange={(e) => onWalletNumberChange(e.target.value)}
            placeholder="017xxxxxxxx"
            className="bg-gray-950 border-gray-800 text-xs font-mono"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-gray-300">
            Account Holder Name (Optional)
          </Label>
          <Input
            value={accountHolderName}
            onChange={(e) => onAccountHolderNameChange(e.target.value)}
            placeholder="Name on account"
            className="bg-gray-950 border-gray-800 text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-gray-300">Withdrawal Status</Label>
          <Select
            value={status}
            onValueChange={(val) =>
              onStatusChange(val as "APPROVED" | "PENDING")
            }
          >
            <SelectTrigger className="bg-gray-950 border-gray-800 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-800 text-white">
              <SelectItem value="APPROVED">APPROVED (Processed)</SelectItem>
              <SelectItem value="PENDING">PENDING (Queued)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-gray-300">
          Admin Note / TrxID (Optional)
        </Label>
        <Input
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="e.g. Paid via bKash personal TrxID #..."
          className="bg-gray-950 border-gray-800 text-xs"
        />
      </div>

      {withdrawAmount > 0 && !isInsufficient && (
        <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800/80 text-xs space-y-1 font-mono">
          <div className="flex justify-between text-gray-400 text-[11px]">
            <span>Current Balance:</span>
            <span>৳ {currentBalance.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-rose-400 text-[11px]">
            <span>Withdraw Amount:</span>
            <span>- ৳ {withdrawAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-white font-bold border-t border-gray-800 pt-1 text-xs">
            <span>Remaining Balance:</span>
            <span className="text-emerald-400">
              ৳ {remainingBalance.toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
