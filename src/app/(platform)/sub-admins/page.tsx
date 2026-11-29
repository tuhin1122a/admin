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
  CheckCircle2,
  Coins,
  Copy,
  CreditCard,
  RefreshCw,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { fmtTk, SubAdminItem } from "./types";
import SubAgentSelfWalletView from "./SubAgentSelfWalletView";
import MasterPaymentConfigTab from "./MasterPaymentConfigTab";

export default function SubAdminsManagementPage() {
  const [loading, setLoading] = useState(true);
  const [subAdmins, setSubAdmins] = useState<SubAdminItem[]>([]);
  const [isSubAdminView, setIsSubAdminView] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);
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

  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);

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
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load agent data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleCopyText = (text: string, label = "Copied!") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  };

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
    } finally {
      setCreating(false);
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

  const handleProcessTopupRequest = async (
    requestId: string,
    decision: "APPROVE" | "REJECT"
  ) => {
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

  // Render modular Sub-Agent Self Wallet View when logged in as SUBADMIN
  if (isSubAdminView) {
    return (
      <SubAgentSelfWalletView
        myAgent={subAdmins[0]}
        walletData={walletData}
        paymentMethods={paymentMethods}
        packages={packages}
        onRefresh={fetchAllData}
      />
    );
  }

  // Super Admin View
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
            Player deposits and all player bonuses deduct from their balance,
            and player withdrawals add back to their balance.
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

      {/* 4 KPI Cards */}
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
          <TabsTrigger
            value="agents"
            className="py-2 text-xs sm:text-sm cursor-pointer"
          >
            Sub-Agents &amp; Credit Balances ({totalAgents})
          </TabsTrigger>
          <TabsTrigger
            value="topups"
            className="py-2 text-xs sm:text-sm cursor-pointer"
          >
            Agent Balance Top-Up Requests ({pendingTopups.length} Pending)
          </TabsTrigger>
          <TabsTrigger
            value="payment-config"
            className="py-2 text-xs sm:text-sm cursor-pointer"
          >
            Master Payment Numbers &amp; Packages
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: SUB-AGENTS LIST */}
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
                      <TableHead>Deposits / Bonuses / Withdraws</TableHead>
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

                        <TableCell>
                          <div className="flex flex-col text-xs font-mono space-y-0.5">
                            <span className="text-rose-400">
                              -{fmtTk(sub.totalDeposits)} dep (used)
                            </span>
                            <span className="text-purple-400">
                              -{fmtTk(sub.totalAllPlayerBonuses)} bonus (used)
                            </span>
                            <span className="text-emerald-400">
                              +{fmtTk(sub.totalWithdraws)} w/d (added)
                            </span>
                          </div>
                        </TableCell>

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
                Approve Sub-Agent TrxID requests here to credit their balance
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

        {/* TAB 3: MASTER PAYMENT NUMBERS & PACKAGES */}
        <TabsContent value="payment-config">
          <MasterPaymentConfigTab
            paymentMethods={paymentMethods}
            packages={packages}
            setPaymentMethods={setPaymentMethods}
            setPackages={setPackages}
          />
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
