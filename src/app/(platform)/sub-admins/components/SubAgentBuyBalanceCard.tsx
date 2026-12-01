/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusCircle } from "lucide-react";

interface SubAgentBuyBalanceCardProps {
  packages: any[];
  paymentMethods: any[];
  selectedPkgId: string;
  buyPayAmount: string;
  buyCreditAmount: string;
  buyMethodId: string;
  buySenderNumber: string;
  buyTrxId: string;
  submittingTopup: boolean;
  onSelectPackage: (pkg: any) => void;
  onChangePayAmount: (val: string) => void;
  onChangeCreditAmount: (val: string) => void;
  onChangeMethodId: (val: string) => void;
  onChangeSenderNumber: (val: string) => void;
  onChangeTrxId: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SubAgentBuyBalanceCard({
  packages,
  paymentMethods,
  selectedPkgId,
  buyPayAmount,
  buyCreditAmount,
  buyMethodId,
  buySenderNumber,
  buyTrxId,
  submittingTopup,
  onSelectPackage,
  onChangePayAmount,
  onChangeCreditAmount,
  onChangeMethodId,
  onChangeSenderNumber,
  onChangeTrxId,
  onSubmit,
}: SubAgentBuyBalanceCardProps) {
  return (
    <Card className="lg:col-span-2 bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg text-white">
          Buy Agent Credit Balance (Self Top-Up)
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Select a package (e.g. Pay ৳3,000 → Get ৳10,000 Credit Balance) and
          submit your TrxID.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {packages.map((pkg) => (
              <button
                type="button"
                key={pkg.id}
                onClick={() => onSelectPackage(pkg)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedPkgId === pkg.id
                    ? "bg-emerald-500/20 border-emerald-500 text-white"
                    : "bg-gray-950 border-gray-800 text-gray-300"
                }`}
              >
                <div className="text-[10px] text-amber-300 font-semibold uppercase">
                  {pkg.label || "Package"}
                </div>
                <div className="text-sm font-extrabold text-emerald-400 font-mono mt-0.5">
                  Get ৳{Number(pkg.creditAmount).toLocaleString()}
                </div>
                <div className="text-xs text-gray-300 font-mono mt-0.5">
                  Pay: ৳{Number(pkg.payAmount).toLocaleString()}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-300">
                Amount You Paid (BDT ৳)
              </Label>
              <Input
                type="number"
                value={buyPayAmount}
                onChange={(e) => onChangePayAmount(e.target.value)}
                className="mt-1 bg-gray-950 border-gray-800 font-mono text-amber-300 font-bold"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-300">
                Credit Balance to Receive (BDT ৳)
              </Label>
              <Input
                type="number"
                value={buyCreditAmount}
                onChange={(e) => onChangeCreditAmount(e.target.value)}
                className="mt-1 bg-gray-950 border-gray-800 font-mono text-emerald-400 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs text-gray-300">
                Super Admin Number *
              </Label>
              <Select value={buyMethodId} onValueChange={onChangeMethodId}>
                <SelectTrigger className="mt-1 bg-gray-950 border-gray-800 text-xs">
                  <SelectValue placeholder="Select number" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-800">
                  {paymentMethods.map((pm) => (
                    <SelectItem key={pm.id} value={pm.id}>
                      {pm.provider} — {pm.number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs text-gray-300">
                Your Sender Number *
              </Label>
              <Input
                required
                placeholder="017XXXXXXXX"
                value={buySenderNumber}
                onChange={(e) => onChangeSenderNumber(e.target.value)}
                className="mt-1 bg-gray-950 border-gray-800 font-mono"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-300">
                Transaction ID (TrxID) *
              </Label>
              <Input
                required
                placeholder="e.g. BDL8X92K1M"
                value={buyTrxId}
                onChange={(e) => onChangeTrxId(e.target.value.toUpperCase())}
                className="mt-1 bg-gray-950 border-gray-800 font-mono uppercase"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={submittingTopup || paymentMethods.length === 0}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            {submittingTopup
              ? "Submitting..."
              : `Submit Top-Up Request (Get ৳${Number(
                  buyCreditAmount || 0
                ).toLocaleString()})`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
