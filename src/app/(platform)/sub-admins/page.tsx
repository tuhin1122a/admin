/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coins, CreditCard, RefreshCw, Users, Wallet } from "lucide-react";
import { fmtTk, SubAdminItem } from "./types";
import SubAgentSelfWalletView from "./SubAgentSelfWalletView";
import SubAgentsTableTab from "./SubAgentsTableTab";
import AgentTopupRequestsTab from "./AgentTopupRequestsTab";
import MasterPaymentConfigTab from "./MasterPaymentConfigTab";
import SubAgentModals from "./SubAgentModals";

export default function SubAdminsManagementPage() {
  const [loading, setLoading] = useState(true);
  const [subAdmins, setSubAdmins] = useState<SubAdminItem[]>([]);
  const [isSubAdminView, setIsSubAdminView] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("agents");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editAdmin, setEditAdmin] = useState<SubAdminItem | null>(null);
  const [balanceTarget, setBalanceTarget] = useState<SubAdminItem | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [subRes, walRes] = await Promise.all([
        fetch("/api/sub-admins", { cache: "no-store" }),
        fetch("/api/sub-admins/wallet", { cache: "no-store" }),
      ]);
      const [subJson, walJson] = await Promise.all([subRes.json(), walRes.json()]);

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

  const handleDeleteSubAdmin = async (id: string, name: string) => {
    if (!confirm(`Delete Sub-Agent "${name}"? This action cannot be undone.`)) return;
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

  const totalAgents = subAdmins.length;
  const totalAvailable = subAdmins.reduce((a, s) => a + (s.availableBalance ?? 0), 0);
  const totalPlayers = subAdmins.reduce((a, s) => a + s.playerCount, 0);
  const allTopupRequests: any[] = walletData?.topupRequests || [];
  const pendingTopups = allTopupRequests.filter((r) => r.status === "PENDING");

  const kpiCards = [
    {
      label: `Total Sub-Agents (${totalPlayers} players)`,
      val: totalAgents,
      color: "text-white",
      border: "border-blue-500/30",
      icon: <Users className="w-4 h-4 text-blue-400" />,
    },
    {
      label: "Agents' Available Credit",
      val: fmtTk(totalAvailable),
      color: "text-emerald-400",
      border: "border-emerald-500/30",
      icon: <Wallet className="w-4 h-4 text-emerald-400" />,
    },
    {
      label: `Pending Top-Ups (${allTopupRequests.length} total)`,
      val: pendingTopups.length,
      color: "text-amber-400",
      border: "border-amber-500/30",
      icon: <Coins className="w-4 h-4 text-amber-400" />,
    },
    {
      label: "Master Payment Numbers",
      val: paymentMethods.length,
      color: "text-purple-400",
      border: "border-purple-500/30",
      icon: <CreditCard className="w-4 h-4 text-purple-400" />,
    },
  ];

  return (
    <div className="space-y-6 pb-10">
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpiCards.map((c, idx) => (
          <Card key={idx} className={`bg-gray-900/90 ${c.border}`}>
            <CardHeader className="p-3 sm:p-4">
              <CardDescription className="text-xs text-gray-300 font-semibold flex items-center justify-between">
                <span className="truncate">{c.label}</span>
                {c.icon}
              </CardDescription>
              <CardTitle className={`text-base sm:text-2xl font-extrabold font-mono truncate ${c.color}`}>
                {c.val}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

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

        <TabsContent value="agents">
          <SubAgentsTableTab
            subAdmins={subAdmins}
            onOpenBalanceModal={setBalanceTarget}
            onOpenEditModal={setEditAdmin}
            onDeleteAgent={handleDeleteSubAdmin}
          />
        </TabsContent>

        <TabsContent value="topups">
          <AgentTopupRequestsTab requests={allTopupRequests} onRefresh={fetchAllData} />
        </TabsContent>

        <TabsContent value="payment-config">
          <MasterPaymentConfigTab
            paymentMethods={paymentMethods}
            packages={packages}
            setPaymentMethods={setPaymentMethods}
            setPackages={setPackages}
          />
        </TabsContent>
      </Tabs>

      <SubAgentModals
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
        editAdmin={editAdmin}
        setEditAdmin={setEditAdmin}
        balanceTarget={balanceTarget}
        setBalanceTarget={setBalanceTarget}
        packages={packages}
        onRefresh={fetchAllData}
      />
    </div>
  );
}
