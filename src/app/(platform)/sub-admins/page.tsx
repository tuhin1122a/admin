/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import moment from "moment";
import { toast } from "sonner";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Coins,
  Copy,
  CreditCard,
  PlusCircle,
  RefreshCw,
  Trash2,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";

interface SubAdminItem {
  id: string;
  name: string;
  email: string;
  role: string;
  agentCode: string;
  phone: string;
  isActive: boolean;
  commissionRate: number;
  referralLink: string;
  playerCount: number;
  customWalletsCount: number;
  totalDeposits: number;
  totalWithdraws: number;
  netProfit: number;
  availableBalance: number;
  allocatedCredit: number;
  createdAt: string;
}

const fmtTk = (n: number | null | undefined) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SubAdminsManagementPage() {
  const [loading, setLoading] = useState(true);
  const [subAdmins, setSubAdmins] = useState<SubAdminItem[]>([]);
  const [isSubAdminView, setIsSubAdminView] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);

  // Super Admin Tabs
  const [activeTab, setActiveTab] = useState("agents");

  // Create Agent Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createAgentCode, setCreateAgentCode] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [createInitialCredit, setCreateInitialCredit] = useState("10000");
  const [creating, setCreating] = useState(false);

  // Edit Agent Modal state
  const [editAdmin, setEditAdmin] = useState<SubAdminItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Direct Add/Deduct Balance Modal state (Super Admin -> Sub-Agent)
  const [balanceTarget, setBalanceTarget] = useState<SubAdminItem | null>(null);
  const [adjustType, setAdjustType] = useState<"ADD" | "DEDUCT">("ADD");
  const [paidCashInput, setPaidCashInput] = useState("");
  const [creditAmountInput, setCreditAmountInput] = useState("");
  const [adjustNote, setAdjustNote] = useState("");
  const [adjusting, setAdjusting] = useState(false);

  // Super Admin Payment Numbers & Packages Config state
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [newMethodProvider, setNewMethodProvider] = useState("bKash");
  const [newMethodNumber, setNewMethodNumber] = useState("");
  const [newMethodType, setNewMethodType] = useState("Send Money (Personal)");
  const [newPkgPay, setNewPkgPay] = useState("");
  const [newPkgCredit, setNewPkgCredit] = useState("");
  const [newPkgLabel, setNewPkgLabel] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  // Sub-Agent Self Top-up Form state
  const [selectedPkgId, setSelectedPkgId] = useState("");
  const [buyPayAmount, setBuyPayAmount] = useState("3000");
  const [buyCreditAmount, setBuyCreditAmount] = useState("10000");
  const [buyMethodId, setBuyMethodId] = useState("");
  const [buySenderNumber, setBuySenderNumber] = useState("");
  const [buyTrxId, setBuyTrxId] = useState("");
  const [buyNote, setBuyNote] = useState("");
  const [submittingTopup, setSubmittingTopup] = useState(false);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [subRes, walRes] = await Promise.all([
        fetch("/api/sub-admins", { cache: "no-store" }),
        fetch("/api/sub-admins/wallet", { cache: "no-store" }),
      ]);
      const subJson = await subRes.json();
      const walJson = await walRes.json();

      if (subJson?.success && subJson?.subAdmins) {
        setSubAdmins(subJson.subAdmins);
        setIsSubAdminView(Boolean(subJson.isSubAdminView));
      }
      if (walJson?.success) {
        setWalletData(walJson);
        setPaymentMethods(walJson.paymentMethods || []);
        setPackages(walJson.packages || []);
        if (walJson.paymentMethods?.length > 0 && !buyMethodId) {
          setBuyMethodId(walJson.paymentMethods[0].id);
        }
        if (walJson.packages?.length > 0 && !selectedPkgId) {
          const defPkg =
            walJson.packages.find((p: any) => p.payAmount === 3000) ||
            walJson.packages[0];
          setSelectedPkgId(defPkg.id);
          setBuyPayAmount(String(defPkg.payAmount));
          setBuyCreditAmount(String(defPkg.creditAmount));
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load agent data");
    } finally {
      setLoading(false);
    }
  }, [buyMethodId, selectedPkgId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleCopyText = (text: string, label = "Copied!") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  };

  // Super Admin: Create Sub-Admin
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
      await fetchAllData();
    } catch (err: any) {
      toast.error(err?.message || "Failed to create sub-admin");
    } finally {
      setCreating(false);
    }
  };

  // Super Admin: Direct Add/Deduct Agent Credit Balance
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
      setPaidCashInput("");
      setCreditAmountInput("");
      setAdjustNote("");
      await fetchAllData();
    } catch {
      toast.error("Network error");
    } finally {
      setAdjusting(false);
    }
  };

  // Super Admin: Approve / Reject Sub-Agent Top-Up Request
  const handleProcessTopupRequest = async (
    requestId: string,
    decision: "APPROVE" | "REJECT"
  ) => {
    try {
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PROCESS_TOPUP_REQUEST",
          requestId,
          decision,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        toast.success(json.message);
        await fetchAllData();
      } else {
        toast.error(json?.error || "Failed to process request");
      }
    } catch {
      toast.error("Network error");
    }
  };

  // Super Admin: Add or remove Master Payment Number / Package
  const handleAddPaymentMethod = async () => {
    if (!newMethodNumber.trim()) {
      toast.error("Please enter a payment phone/account number");
      return;
    }
    const nextMethods = [
      ...paymentMethods,
      {
        id: `pm-${Date.now()}`,
        provider: newMethodProvider,
        number: newMethodNumber.trim(),
        type: newMethodType,
        isActive: true,
      },
    ];
    try {
      setSavingConfig(true);
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_MASTER_CONFIG",
          paymentMethods: nextMethods,
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        setPaymentMethods(json.paymentMethods || nextMethods);
        setNewMethodNumber("");
        toast.success("Master payment number added for all Sub-Agents!");
      }
    } finally {
      setSavingConfig(false);
    }
  };

  const handleDeletePaymentMethod = async (id: string) => {
    const nextMethods = paymentMethods.filter((m) => m.id !== id);
    await fetch("/api/sub-admins/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_MASTER_CONFIG",
        paymentMethods: nextMethods,
      }),
    });
    setPaymentMethods(nextMethods);
    toast.success("Payment number removed");
  };

  const handleAddPackage = async () => {
    const pay = Number(newPkgPay);
    const cred = Number(newPkgCredit);
    if (!pay || !cred || pay <= 0 || cred <= 0) {
      toast.error("Enter valid Pay Amount and Credit Balance Amount");
      return;
    }
    const nextPkgs = [
      ...packages,
      {
        id: `pkg-${Date.now()}`,
        payAmount: pay,
        creditAmount: cred,
        label: newPkgLabel.trim() || `Pay ৳${pay} → Get ৳${cred}`,
      },
    ];
    const res = await fetch("/api/sub-admins/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_MASTER_CONFIG",
        packages: nextPkgs,
      }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      setPackages(json.packages || nextPkgs);
      setNewPkgPay("");
      setNewPkgCredit("");
      setNewPkgLabel("");
      toast.success("Balance package added!");
    }
  };

  const handleDeletePackage = async (id: string) => {
    const nextPkgs = packages.filter((p) => p.id !== id);
    await fetch("/api/sub-admins/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "SAVE_MASTER_CONFIG",
        packages: nextPkgs,
      }),
    });
    setPackages(nextPkgs);
    toast.success("Package removed");
  };

  // Sub-Agent: Submit Self Top-Up Request
  const handleSubAgentBuyBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedMethod = paymentMethods.find((m) => m.id === buyMethodId);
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
        await fetchAllData();
      } else {
        toast.error(json?.error || "Failed to submit request");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmittingTopup(false);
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
          newPassword: editNewPassword.trim()
            ? editNewPassword.trim()
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        toast.error(data?.error || "Failed to update agent");
        return;
      }
      toast.success("Agent details updated successfully!");
      setEditAdmin(null);
      await fetchAllData();
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteSubAdmin = async (id: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete Sub-Agent "${name}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/sub-admins?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data?.success) {
      toast.success(data.message || "Sub-Agent deleted");
      fetchAllData();
    } else {
      toast.error(data?.error || "Failed to delete sub-agent");
    }
  };

  if (loading && subAdmins.length === 0) {
    return (
      <div className="flex w-full h-[70vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  // ============================================================================
  // VIEW 1: SUB-AGENT VIEW (Buy Balance from Super Admin + Wallet Statement)
  // ============================================================================
  if (isSubAdminView) {
    const myAgent = subAdmins[0];
    const bal = walletData?.balanceSummary;
    const myRequests: any[] = walletData?.topupRequests || [];
    const selectedMethod = paymentMethods.find((m) => m.id === buyMethodId);

    return (
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-emerald-950/40 p-5 rounded-xl border border-emerald-500/30">
          <div>
            <div className="flex items-center gap-2">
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
              Buy credit balance from Super Admin. Player deposits deduct from
              your balance (bonuses are 100% free!), and player withdrawals add
              back to your balance.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAllData}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Refresh Balance
          </Button>
        </div>

        {/* 4 Balance Cards (2 per row on mobile, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="bg-gray-900/90 border-emerald-500/40 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1">
              <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between">
                <span>Available Credit Balance</span>
                <Wallet className="w-4 h-4 text-emerald-400" />
              </CardDescription>
              <CardTitle className="text-base sm:text-2xl font-extrabold text-emerald-400 font-mono truncate">
                {fmtTk(bal?.availableBalance)}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <p className="text-[10px] sm:text-xs text-gray-400">
                Ready for player deposits
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-amber-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1">
              <CardDescription className="text-[11px] sm:text-xs text-amber-300 font-semibold flex items-center justify-between">
                <span>Total Credit Bought</span>
                <Coins className="w-4 h-4 text-amber-400" />
              </CardDescription>
              <CardTitle className="text-base sm:text-2xl font-extrabold text-amber-400 font-mono truncate">
                {fmtTk(bal?.allocatedCredit)}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <p className="text-[10px] sm:text-xs text-gray-400">
                Received from Super Admin
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1">
              <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between">
                <span>Used on Player Deposits</span>
                <ArrowUpCircle className="w-4 h-4 text-rose-400" />
              </CardDescription>
              <CardTitle className="text-base sm:text-2xl font-extrabold text-rose-400 font-mono truncate">
                -{fmtTk(bal?.totalDeductedForDeposits)}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <p className="text-[10px] sm:text-xs text-gray-400">
                Bonuses ({fmtTk(bal?.totalPlayerDepositBonuses)}) not deducted
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-sky-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1">
              <CardDescription className="text-[11px] sm:text-xs text-sky-300 font-semibold flex items-center justify-between">
                <span>Added from Withdraws</span>
                <ArrowDownCircle className="w-4 h-4 text-sky-400" />
              </CardDescription>
              <CardTitle className="text-base sm:text-2xl font-extrabold text-sky-400 font-mono truncate">
                +{fmtTk(bal?.totalReturnedFromWithdraws)}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <p className="text-[10px] sm:text-xs text-gray-400">
                Player cashouts increase balance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Buy Credit Balance Form & Super Admin Payment Numbers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left: Super Admin Payment Numbers & Packages */}
          <Card className="bg-gray-900/90 border-gray-800">
            <CardHeader>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <span>Super Admin Payment Numbers</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-400">
                Send money to any of the numbers below and submit the TrxID to
                buy credit balance.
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
                      <span className="text-[11px] text-gray-400">
                        {pm.type}
                      </span>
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

              {/* Shareable Referral Link Box */}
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
                    className="w-full h-8 text-xs bg-blue-600 hover:bg-blue-500 text-white"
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
                {/* Package Grid */}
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

  // ============================================================================
  // VIEW 2: SUPER ADMIN VIEW (Manage Sub-Agents, Credit Balances, Top-Ups & Numbers)
  // ============================================================================
  const totalAgents = subAdmins.length;
  const totalAgentAvailableBalance = subAdmins.reduce(
    (acc, s) => acc + (s.availableBalance ?? 0),
    0
  );
  const totalPlayers = subAdmins.reduce((acc, s) => acc + s.playerCount, 0);
  const allTopupRequests: any[] = walletData?.topupRequests || [];
  const pendingTopups = allTopupRequests.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-blue-950/40 p-6 rounded-xl border border-blue-500/20">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full">
              Prepaid Sub-Agent Credit System
            </span>
            {pendingTopups.length > 0 && (
              <Badge className="bg-amber-500 text-black font-bold animate-pulse">
                {pendingTopups.length} Pending Agent Top-Up
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">
            Sub-Admins (Agents) &amp; Credit Balance Manager
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Sell credit balance to Sub-Agents (e.g. ৳3,000 for ৳10,000 credit).
            Player deposits deduct from their balance (bonuses are free), and
            player withdrawals add back to their balance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={fetchAllData}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
          >
            + Create New Sub-Agent
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards (2 per row on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gray-900/90 border-blue-500/30">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs text-blue-300 font-semibold flex items-center justify-between">
              <span>Total Sub-Agents</span>
              <Users className="w-4 h-4 text-blue-400" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-white font-mono">
              {totalAgents}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[11px] text-gray-400">
              {totalPlayers} tagged players
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-emerald-500/30">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs text-emerald-300 font-semibold flex items-center justify-between">
              <span>Agents&apos; Available Credit</span>
              <Wallet className="w-4 h-4 text-emerald-400" />
            </CardDescription>
            <CardTitle className="text-base sm:text-2xl font-extrabold text-emerald-400 font-mono truncate">
              {fmtTk(totalAgentAvailableBalance)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[11px] text-gray-400">
              Remaining across all agents
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-amber-500/30">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs text-amber-300 font-semibold flex items-center justify-between">
              <span>Pending Top-Up Requests</span>
              <Coins className="w-4 h-4 text-amber-400" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-amber-400 font-mono">
              {pendingTopups.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[11px] text-gray-400">
              {allTopupRequests.length} total requests
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-purple-500/30">
          <CardHeader className="p-3 sm:p-4 pb-1">
            <CardDescription className="text-xs text-purple-300 font-semibold flex items-center justify-between">
              <span>Master Payment Numbers</span>
              <CreditCard className="w-4 h-4 text-purple-400" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-purple-400 font-mono">
              {paymentMethods.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[11px] text-gray-400">
              Visible to all Sub-Agents
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Super Admin Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto gap-1 p-1 bg-gray-900 border border-gray-800">
          <TabsTrigger value="agents" className="py-2 text-xs sm:text-sm cursor-pointer">
            Sub-Agents &amp; Credit Balances ({totalAgents})
          </TabsTrigger>
          <TabsTrigger value="topups" className="py-2 text-xs sm:text-sm cursor-pointer">
            Agent Balance Top-Up Requests ({pendingTopups.length} Pending)
          </TabsTrigger>
          <TabsTrigger value="payment-config" className="py-2 text-xs sm:text-sm cursor-pointer">
            Master Payment Numbers &amp; Packages
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: SUB-AGENTS LIST & DIRECT CREDIT ADJUST */}
        <TabsContent value="agents">
          <Card className="bg-gray-900/90 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-white">
                Sub-Agent Accounts &amp; Live Credit Balances
              </CardTitle>
              <CardDescription className="text-xs text-gray-400">
                Click <strong>&ldquo;+ / - Credit Balance&rdquo;</strong> on any
                agent to sell/add credit (e.g. ৳10,000) or deduct balance.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
                <Table>
                  <TableHeader className="bg-gray-900/90">
                    <TableRow className="border-gray-800">
                      <TableHead>Agent Name &amp; Email</TableHead>
                      <TableHead>Code &amp; Link</TableHead>
                      <TableHead>Available Credit Balance</TableHead>
                      <TableHead>Player Deposits / Withdraws</TableHead>
                      <TableHead>Players &amp; Numbers</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subAdmins.map((sub) => (
                      <TableRow
                        key={sub.id}
                        className="border-gray-800/80 hover:bg-gray-900/40"
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-white text-sm">
                              {sub.name}
                            </span>
                            <span className="text-xs text-gray-400 font-mono">
                              {sub.email}
                            </span>
                            {sub.phone && (
                              <span className="text-[11px] text-gray-500 font-mono">
                                {sub.phone}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-xs">
                                {sub.agentCode}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  handleCopyText(
                                    sub.referralLink,
                                    `Copied link for ${sub.agentCode}!`
                                  )
                                }
                                className="h-6 px-2 text-[11px] text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                              >
                                <Copy className="w-3 h-3 mr-1" /> Copy Link
                              </Button>
                            </div>
                            <span className="text-[10px] text-gray-500 font-mono truncate max-w-[190px]">
                              {sub.referralLink}
                            </span>
                          </div>
                        </TableCell>

                        {/* Available Credit Balance */}
                        <TableCell>
                          <div className="flex flex-col">
                            <span
                              className={`text-sm font-extrabold font-mono ${
                                (sub.availableBalance ?? 0) > 0
                                  ? "text-emerald-400"
                                  : "text-rose-400"
                              }`}
                            >
                              {fmtTk(sub.availableBalance)}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              Bought: {fmtTk(sub.allocatedCredit)}
                            </span>
                          </div>
                        </TableCell>

                        {/* Deposits / Withdraws */}
                        <TableCell>
                          <div className="flex flex-col text-xs font-mono space-y-0.5">
                            <span className="text-rose-400">
                              -{fmtTk(sub.totalDeposits)} dep (used)
                            </span>
                            <span className="text-emerald-400">
                              +{fmtTk(sub.totalWithdraws)} w/d (added)
                            </span>
                          </div>
                        </TableCell>

                        {/* Players & Numbers */}
                        <TableCell>
                          <div className="flex flex-col space-y-1 text-xs">
                            <span className="text-white font-semibold">
                              {sub.playerCount} Players
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {sub.customWalletsCount} Banking Numbers
                            </span>
                          </div>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              onClick={() => {
                                setBalanceTarget(sub);
                                setAdjustType("ADD");
                                setPaidCashInput("3000");
                                setCreditAmountInput("10000");
                              }}
                              className="h-8 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                            >
                              <Coins className="w-3.5 h-3.5 mr-1" />
                              + / - Credit Balance
                            </Button>
                            <Link href={`/add-banking?subAdminId=${sub.id}`}>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-2 text-xs border-blue-500/30 text-blue-300 hover:bg-blue-500/10"
                              >
                                Banking
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditAdmin(sub);
                                setEditName(sub.name);
                                setEditPhone(sub.phone);
                                setEditNewPassword("");
                              }}
                              className="h-8 px-2 text-xs text-gray-300 hover:text-white"
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                handleDeleteSubAdmin(sub.id, sub.name)
                              }
                              className="h-8 px-2 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: SUB-AGENT TOP-UP REQUESTS */}
        <TabsContent value="topups">
          <Card className="bg-gray-900/90 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg text-white">
                Sub-Agent Balance Purchase Requests
              </CardTitle>
              <CardDescription className="text-xs text-gray-400">
                When a Sub-Agent sends money to your payment number and submits
                their TrxID, approve it here to credit their balance
                automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
                <Table>
                  <TableHeader className="bg-gray-900/90">
                    <TableRow className="border-gray-800">
                      <TableHead>Date</TableHead>
                      <TableHead>Sub-Agent</TableHead>
                      <TableHead>Paid Cash → Credit to Add</TableHead>
                      <TableHead>Payment Method &amp; Receiver</TableHead>
                      <TableHead>Sender &amp; TrxID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allTopupRequests.map((req) => (
                      <TableRow key={req.id} className="border-gray-800/80">
                        <TableCell className="text-xs text-gray-400 font-mono">
                          {moment(req.createdAt).format("DD MMM, hh:mm A")}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-white">
                              {req.subAdminName} ({req.agentCode})
                            </span>
                            <span className="text-[11px] text-gray-400 font-mono">
                              {req.subAdminEmail}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          <span className="text-amber-300 font-semibold">
                            Paid: {fmtTk(req.payAmount)}
                          </span>{" "}
                          →{" "}
                          <strong className="text-emerald-400 text-sm">
                            Credit: {fmtTk(req.creditAmount)}
                          </strong>
                        </TableCell>
                        <TableCell className="text-xs text-gray-300 font-mono">
                          {req.paymentMethod} • {req.receiverNumber}
                        </TableCell>
                        <TableCell className="text-xs font-mono">
                          <span className="text-white">{req.senderNumber}</span>{" "}
                          •{" "}
                          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-xs">
                            {req.trxId}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              req.status === "APPROVED"
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 text-xs"
                                : req.status === "REJECTED"
                                ? "bg-rose-500/20 text-rose-400 border-rose-500/40 text-xs"
                                : "bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs"
                            }
                          >
                            {req.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {req.status === "PENDING" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                onClick={() =>
                                  handleProcessTopupRequest(req.id, "APPROVE")
                                }
                                className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleProcessTopupRequest(req.id, "REJECT")
                                }
                                className="h-7 px-2.5 text-xs cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5 mr-1" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-gray-500">
                              {req.processedBy || "Processed"}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {allTopupRequests.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center py-8 text-gray-500"
                        >
                          No top-up requests from Sub-Agents yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: SUPER ADMIN PAYMENT NUMBERS & PACKAGES FOR SUB-AGENTS */}
        <TabsContent value="payment-config">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Master Payment Numbers */}
            <Card className="bg-gray-900/90 border-gray-800">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  Super Admin Payment Numbers (Visible to All Sub-Agents)
                </CardTitle>
                <CardDescription className="text-xs text-gray-400">
                  Add your bKash / Nagad / Rocket numbers here. All Sub-Agents
                  will see these numbers when buying credit balance.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <Label className="text-xs">Gateway</Label>
                    <Select
                      value={newMethodProvider}
                      onValueChange={setNewMethodProvider}
                    >
                      <SelectTrigger className="mt-1 bg-gray-950 border-gray-800">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-800">
                        <SelectItem value="bKash">bKash</SelectItem>
                        <SelectItem value="Nagad">Nagad</SelectItem>
                        <SelectItem value="Rocket">Rocket</SelectItem>
                        <SelectItem value="Upay">Upay</SelectItem>
                        <SelectItem value="Binance / USDT">
                          Binance / USDT
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Account Type</Label>
                    <Select
                      value={newMethodType}
                      onValueChange={setNewMethodType}
                    >
                      <SelectTrigger className="mt-1 bg-gray-950 border-gray-800">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-800">
                        <SelectItem value="Send Money (Personal)">
                          Send Money (Personal)
                        </SelectItem>
                        <SelectItem value="Cash Out (Agent)">
                          Cash Out (Agent)
                        </SelectItem>
                        <SelectItem value="Payment (Merchant)">
                          Payment (Merchant)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Phone / Wallet Number</Label>
                    <Input
                      placeholder="017XXXXXXXX"
                      value={newMethodNumber}
                      onChange={(e) => setNewMethodNumber(e.target.value)}
                      className="mt-1 bg-gray-950 border-gray-800 font-mono"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  disabled={savingConfig}
                  onClick={handleAddPaymentMethod}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  + Add Payment Number for Sub-Agents
                </Button>

                <div className="space-y-2 pt-2">
                  {paymentMethods.map((pm) => (
                    <div
                      key={pm.id}
                      className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                            {pm.provider}
                          </Badge>
                          <span className="font-mono font-bold text-white text-sm">
                            {pm.number}
                          </span>
                        </div>
                        <span className="text-[11px] text-gray-400">
                          {pm.type}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePaymentMethod(pm.id)}
                        className="text-rose-400 hover:bg-rose-500/10 h-8 w-8 p-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {paymentMethods.length === 0 && (
                    <p className="text-xs text-gray-500 text-center py-4">
                      No payment numbers added yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Balance Packages (e.g. Pay 3000 -> Get 10000) */}
            <Card className="bg-gray-900/90 border-gray-800">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  Sub-Agent Credit Packages (e.g. ৳3,000 = ৳10,000 Credit)
                </CardTitle>
                <CardDescription className="text-xs text-gray-400">
                  Configure preset packages that Sub-Agents can choose when
                  buying balance.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <Label className="text-xs">Agent Pays (৳)</Label>
                    <Input
                      type="number"
                      placeholder="3000"
                      value={newPkgPay}
                      onChange={(e) => setNewPkgPay(e.target.value)}
                      className="mt-1 bg-gray-950 border-gray-800 font-mono"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Agent Gets Credit (৳)</Label>
                    <Input
                      type="number"
                      placeholder="10000"
                      value={newPkgCredit}
                      onChange={(e) => setNewPkgCredit(e.target.value)}
                      className="mt-1 bg-gray-950 border-gray-800 font-mono"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Package Title</Label>
                    <Input
                      placeholder="Popular Pack"
                      value={newPkgLabel}
                      onChange={(e) => setNewPkgLabel(e.target.value)}
                      className="mt-1 bg-gray-950 border-gray-800"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleAddPackage}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                >
                  + Add Balance Package
                </Button>

                <div className="space-y-2 pt-2">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs text-amber-300 font-semibold">
                          {pkg.label}
                        </div>
                        <div className="text-sm font-mono text-white">
                          Pay{" "}
                          <strong className="text-amber-400">
                            ৳{Number(pkg.payAmount).toLocaleString()}
                          </strong>{" "}
                          → Get{" "}
                          <strong className="text-emerald-400">
                            ৳{Number(pkg.creditAmount).toLocaleString()} Credit
                          </strong>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePackage(pkg.id)}
                        className="text-rose-400 hover:bg-rose-500/10 h-8 w-8 p-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* DIRECT ADD / DEDUCT SUB-AGENT CREDIT MODAL */}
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
                  <SelectItem value="ADD">
                    + Add Credit Balance to Sub-Agent
                  </SelectItem>
                  <SelectItem value="DEDUCT">
                    - Deduct Credit Balance from Sub-Agent
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quick Package Presets */}
            {adjustType === "ADD" && (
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

      {/* CREATE SUB-ADMIN MODAL */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Create New Sub-Agent</DialogTitle>
            <DialogDescription className="text-gray-400 text-xs">
              Add a new Sub-Agent with an initial credit balance (e.g. ৳10,000).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubAdmin} className="space-y-4 py-2">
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
              <Label className="text-xs">
                Initial Credit Balance to Give (BDT ৳)
              </Label>
              <Input
                type="number"
                value={createInitialCredit}
                onChange={(e) => setCreateInitialCredit(e.target.value)}
                placeholder="10000"
                className="bg-gray-950 border-gray-800 mt-1 font-mono text-emerald-400 font-bold"
              />
            </div>
            <DialogFooter className="pt-3">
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

      {/* EDIT SUB-ADMIN MODAL */}
      <Dialog
        open={Boolean(editAdmin)}
        onOpenChange={(open) => !open && setEditAdmin(null)}
      >
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Edit Agent ({editAdmin?.name})</DialogTitle>
            <DialogDescription className="text-gray-400 text-xs">
              Update contact info or reset password for this sub-agent.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4 py-2">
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
            <DialogFooter className="pt-3">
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
    </div>
  );
}
