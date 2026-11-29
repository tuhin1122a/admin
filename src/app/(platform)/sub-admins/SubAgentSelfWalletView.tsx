/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Copy,
  CreditCard,
  Gift,
  PlusCircle,
  RefreshCw,
  Settings,
  Wallet,
} from "lucide-react";
import { fmtTk, SubAdminItem } from "./types";

interface SubAgentSelfWalletViewProps {
  myAgent?: SubAdminItem;
  walletData: any;
  paymentMethods: any[];
  packages: any[];
  onRefresh: () => Promise<void>;
}

export default function SubAgentSelfWalletView({
  myAgent,
  walletData,
  paymentMethods,
  packages,
  onRefresh,
}: SubAgentSelfWalletViewProps) {
  const bal = walletData?.balanceSummary;
  const myRequests: any[] = walletData?.topupRequests || [];
  const breakdown = bal?.bonusBreakdown || {};

  const defaultPkg =
    packages.find((p) => p.payAmount === 3000) || packages[0] || {};

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    defaultPkg.id || ""
  );
  const [buyPayAmount, setBuyPayAmount] = useState<string>(
    String(defaultPkg.payAmount || 3000)
  );
  const [buyCreditAmount, setBuyCreditAmount] = useState<string>(
    String(defaultPkg.creditAmount || 10000)
  );
  const [buyMethodId, setBuyMethodId] = useState<string>(
    paymentMethods[0]?.id || ""
  );
  const [buySenderNumber, setBuySenderNumber] = useState("");
  const [buyTrxId, setBuyTrxId] = useState("");
  const [buyNote, setBuyNote] = useState("");
  const [submittingTopup, setSubmittingTopup] = useState(false);

  const selectedMethod = paymentMethods.find((m) => m.id === buyMethodId);

  const handleCopyText = (text: string, label = "Copied!") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  };

  const handleSubAgentBuyBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) {
      toast.error("Please select a Super Admin payment number");
      return;
    }
    if (!buySenderNumber.trim() || !buyTrxId.trim()) {
      toast.error("Please enter your Sender Number and Transaction ID (TrxID)");
      return;
    }
    try {
      setSubmittingTopup(true);
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_TOPUP_REQUEST",
          payAmount: Number(buyPayAmount),
          creditAmount: Number(buyCreditAmount),
          paymentMethod: `${selectedMethod.provider} (${selectedMethod.type})`,
          receiverNumber: selectedMethod.number,
          senderNumber: buySenderNumber.trim(),
          trxId: buyTrxId.trim(),
          note: buyNote.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        toast.success(json.message);
        setBuyTrxId("");
        setBuyNote("");
        await onRefresh();
      } else {
        toast.error(json?.error || "Failed to submit request");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmittingTopup(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-emerald-950/40 p-5 rounded-xl border border-emerald-500/30">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Agent Code: {myAgent?.agentCode}
            </Badge>
            <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/40">
              Prepaid Agent Wallet
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-1.5">
            My Agent Credit Balance &amp; Self Top-Up
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Player deposits and all player bonuses deduct from your balance.
            Player withdrawals add back to your balance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/bonus-missions">
            <Button
              size="sm"
              className="bg-purple-600 hover:bg-purple-500 text-white font-semibold cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 mr-1.5" />
              Manage Player Bonuses
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* 4 Balance Cards (2 per row on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gray-900/90 border-emerald-500/40 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between">
              <span className="truncate">Available Credit Balance</span>
              <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-2xl font-extrabold text-emerald-400 font-mono truncate">
              {fmtTk(bal?.availableBalance)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              Total Bought: {fmtTk(bal?.allocatedCredit)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between">
              <span className="truncate">Deducted for Deposits</span>
              <ArrowUpCircle className="w-4 h-4 text-rose-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-2xl font-extrabold text-rose-400 font-mono truncate">
              -{fmtTk(bal?.totalDeductedForDeposits)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              Approved player deposits
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-purple-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-[11px] sm:text-xs text-purple-300 font-semibold flex items-center justify-between">
              <span className="truncate">Deducted for Bonuses</span>
              <Gift className="w-4 h-4 text-purple-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-2xl font-extrabold text-purple-400 font-mono truncate">
              -{fmtTk(bal?.totalAllPlayerBonuses)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              All bonuses claimed by your players
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-sky-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-[11px] sm:text-xs text-sky-300 font-semibold flex items-center justify-between">
              <span className="truncate">Added from Withdraws</span>
              <ArrowDownCircle className="w-4 h-4 text-sky-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-2xl font-extrabold text-sky-400 font-mono truncate">
              +{fmtTk(bal?.totalReturnedFromWithdraws)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              Player cashouts increase balance
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Player Bonus Deduction Breakdown Bar */}
      <Card className="bg-gray-900/80 border-purple-500/30">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
              <Gift className="w-4 h-4 text-purple-400" />
              <span>
                Your Players&apos; Bonus Deductions Breakdown (Total: -
                {fmtTk(bal?.totalAllPlayerBonuses)})
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-gray-300">
              <span>
                Deposit Bonus:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.depositBonus)}
                </strong>
              </span>
              <span>
                Daily Check-in:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.dailyCheckinBonus)}
                </strong>
              </span>
              <span>
                Refer Bonus:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.referralBonus)}
                </strong>
              </span>
              <span>
                Missions:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.missionBonus)}
                </strong>
              </span>
              <span>
                Lucky Wheel:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.luckyWheelBonus)}
                </strong>
              </span>
              <span>
                App Bonus:{" "}
                <strong className="text-white">
                  {fmtTk(breakdown.appDownloadBonus)}
                </strong>
              </span>
            </div>
          </div>
          <Link href="/bonus-missions" className="shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="border-purple-500/40 text-purple-300 hover:bg-purple-500/10 text-xs cursor-pointer"
            >
              Configure / Turn Off Bonuses
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Buy Credit Balance Form & Super Admin Payment Numbers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Super Admin Payment Numbers */}
        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <span>Super Admin Payment Numbers</span>
            </CardTitle>
            <CardDescription className="text-xs text-gray-400">
              Send money to any of the numbers below and submit the TrxID to buy
              credit balance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {paymentMethods.length > 0 ? (
              paymentMethods.map((pm) => (
                <div
                  key={pm.id}
                  onClick={() => setBuyMethodId(pm.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    buyMethodId === pm.id
                      ? "bg-emerald-500/15 border-emerald-500/50"
                      : "bg-gray-950 border-gray-800 hover:border-gray-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs">
                      {pm.provider}
                    </Badge>
                    <span className="text-[11px] text-gray-400">{pm.type}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-base font-bold font-mono text-white">
                      {pm.number}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyText(
                          pm.number,
                          `Copied ${pm.provider}: ${pm.number}`
                        );
                      }}
                      className="h-7 px-2 text-xs text-emerald-400 hover:bg-emerald-500/10"
                    >
                      <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-xs text-gray-400 text-center">
                Super Admin has not added payment numbers yet. Please contact
                Super Admin.
              </div>
            )}

            {myAgent && (
              <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 space-y-1.5 mt-4">
                <div className="text-xs font-semibold text-blue-300">
                  Your Player Registration Link:
                </div>
                <div className="text-[11px] font-mono text-white bg-gray-950 p-2 rounded border border-gray-800 truncate">
                  {myAgent.referralLink}
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    handleCopyText(
                      myAgent.referralLink,
                      "Referral link copied!"
                    )
                  }
                  className="w-full h-8 text-xs bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                >
                  Copy Referral Link
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right 2 Columns: Buy Balance Package & Submit TrxID */}
        <Card className="lg:col-span-2 bg-gray-900/90 border-gray-800">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg text-white">
              Buy Agent Credit Balance (Self Top-Up)
            </CardTitle>
            <CardDescription className="text-xs text-gray-400">
              Select a package below (e.g. Pay ৳3,000 → Receive ৳10,000 Credit
              Balance) and submit your payment TrxID.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubAgentBuyBalance} className="space-y-4">
              <div>
                <Label className="text-xs text-gray-300">
                  1. Select Balance Package
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-1.5">
                  {packages.map((pkg) => {
                    const isSelected = selectedPkgId === pkg.id;
                    return (
                      <button
                        type="button"
                        key={pkg.id}
                        onClick={() => {
                          setSelectedPkgId(pkg.id);
                          setBuyPayAmount(String(pkg.payAmount));
                          setBuyCreditAmount(String(pkg.creditAmount));
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/20 border-emerald-500 text-white shadow-md"
                            : "bg-gray-950 border-gray-800 text-gray-300 hover:border-gray-700"
                        }`}
                      >
                        <div className="text-[10px] text-amber-300 font-semibold uppercase">
                          {pkg.label || "Package"}
                        </div>
                        <div className="text-sm sm:text-base font-extrabold text-emerald-400 font-mono mt-0.5">
                          Get ৳{Number(pkg.creditAmount).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-300 font-mono mt-0.5">
                          Pay: ৳{Number(pkg.payAmount).toLocaleString()}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-300">
                    Amount You Paid (BDT ৳)
                  </Label>
                  <Input
                    type="number"
                    value={buyPayAmount}
                    onChange={(e) => setBuyPayAmount(e.target.value)}
                    className="mt-1 bg-gray-950 border-gray-800 font-mono text-amber-300 font-bold"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-300">
                    Credit Balance You Will Receive (BDT ৳)
                  </Label>
                  <Input
                    type="number"
                    value={buyCreditAmount}
                    onChange={(e) => setBuyCreditAmount(e.target.value)}
                    className="mt-1 bg-gray-950 border-gray-800 font-mono text-emerald-400 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs text-gray-300">
                    Super Admin Number *
                  </Label>
                  <Select value={buyMethodId} onValueChange={setBuyMethodId}>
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
                    onChange={(e) => setBuySenderNumber(e.target.value)}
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
                    onChange={(e) => setBuyTrxId(e.target.value.toUpperCase())}
                    className="mt-1 bg-gray-950 border-gray-800 font-mono uppercase"
                  />
                </div>
              </div>

              {selectedMethod && (
                <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                  Send{" "}
                  <strong className="text-white font-mono">
                    ৳{Number(buyPayAmount || 0).toLocaleString()}
                  </strong>{" "}
                  to Super Admin&apos;s{" "}
                  <strong>
                    {selectedMethod.provider} ({selectedMethod.type})
                  </strong>{" "}
                  number{" "}
                  <strong className="text-amber-300 font-mono">
                    {selectedMethod.number}
                  </strong>{" "}
                  to receive{" "}
                  <strong className="text-emerald-400 font-mono">
                    ৳{Number(buyCreditAmount || 0).toLocaleString()}
                  </strong>{" "}
                  in your Agent Credit Balance.
                </div>
              )}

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
      </div>

      {/* Sub-Agent Top-Up Request History */}
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base text-white">
            My Balance Purchase &amp; Top-Up History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
            <Table>
              <TableHeader className="bg-gray-900/90">
                <TableRow className="border-gray-800">
                  <TableHead>Date</TableHead>
                  <TableHead>Paid Cash → Credit Balance</TableHead>
                  <TableHead>Gateway &amp; Receiver</TableHead>
                  <TableHead>Sender &amp; TrxID</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myRequests.map((r) => (
                  <TableRow key={r.id} className="border-gray-800/80">
                    <TableCell className="text-xs text-gray-400 font-mono">
                      {moment(r.createdAt).format("DD MMM YYYY, hh:mm A")}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <span className="text-amber-300">
                        Paid: {fmtTk(r.payAmount)}
                      </span>{" "}
                      →{" "}
                      <strong className="text-emerald-400">
                        Credit: {fmtTk(r.creditAmount)}
                      </strong>
                    </TableCell>
                    <TableCell className="text-xs text-gray-300 font-mono">
                      {r.paymentMethod} • {r.receiverNumber}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      <span className="text-white">{r.senderNumber}</span> •{" "}
                      <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-[10px]">
                        {r.trxId}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          r.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 text-xs"
                            : r.status === "REJECTED"
                            ? "bg-rose-500/20 text-rose-400 border-rose-500/40 text-xs"
                            : "bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs"
                        }
                      >
                        {r.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {myRequests.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-gray-500 text-xs"
                    >
                      No balance top-up requests submitted yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
