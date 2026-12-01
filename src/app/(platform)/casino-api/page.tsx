"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CookieLoader from "@/components/loaders/cookie-loader";
import GgrWalletLedger from "@/components/home/ggr-wallet-ledger";
import { toast } from "sonner";

import { CatalogTab } from "./components/CatalogTab";
import { FreeRoundsTab } from "./components/FreeRoundsTab";
import { CallbacksTab } from "./components/CallbacksTab";
import { GgrRatesTab } from "./components/GgrRatesTab";
import { ApiConfigTab } from "./components/ApiConfigTab";

export default function CasinoSoftApiPage() {
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("wallet");

  const [baseUrl, setBaseUrl] = useState("https://world-casino-api.com/api/v1");
  const [token, setToken] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [returnUrl, setReturnUrl] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState("BDT");
  const [bharatMatkaLogo, setBharatMatkaLogo] = useState("");

  const [testLaunchUserId, setTestLaunchUserId] = useState("1001");
  const [frGameUid, setFrGameUid] = useState("737");

  const fetchOverview = useCallback(async () => {
    try {
      setLoadingOverview(true);
      const res = await fetch("/api/softapi/overview");
      const data = await res.json();
      setOverview(data);
      if (data?.config) {
        setBaseUrl(data.config.baseUrl || "https://world-casino-api.com/api/v1");
        setToken(data.config.token || "");
        setCallbackUrl(
          data.config.callbackUrl ||
            (typeof window !== "undefined"
              ? `${window.location.origin}/api/softapi/callback`
              : "https://yoursite.com/api/softapi/callback")
        );
        setReturnUrl(data.config.returnUrl || "https://yoursite.com/lobby");
        setDefaultCurrency(data.config.defaultCurrency || "BDT");
        setBharatMatkaLogo(data.config.bharatMatkaLogo || "");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load SoftAPI overview");
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  if (loadingOverview && !overview) {
    return (
      <div className="flex w-full h-[80vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  const ggrWallet = overview?.ggr?.wallet;
  const ggrStatus = overview?.ggr?.status;
  const hasToken = overview?.config?.hasToken;
  const hasValidSecret = overview?.config?.hasValidSecret;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-amber-950/40 p-6 rounded-xl border border-amber-500/20">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full">
              Seamless SoftAPI v1
            </span>
            <span className="text-xs text-gray-400 font-mono">world-casino-api.com</span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">
            Casino, Slots &amp; Sports API Control Center
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage GGR billing wallet, AES-256-ECB game launches, PG/PP/JILI free spins, providers catalog &amp; settle callbacks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/games-management"
            className="inline-flex items-center justify-center rounded-md text-sm font-semibold px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            Manage Providers &amp; Hot Games
          </Link>
          <Button variant="outline" onClick={fetchOverview} className="border-gray-700 bg-gray-800/80 hover:bg-gray-700 text-white">
            Refresh Status
          </Button>
          <Button onClick={() => setActiveTab("config")} className="bg-amber-500 hover:bg-amber-600 text-black font-semibold">
            API Settings
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-400">GGR Billing Wallet</CardTitle>
            <Badge
              variant="outline"
              className={
                ggrStatus === "OK"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                  : ggrStatus === "LOW"
                  ? "bg-red-500/10 text-red-400 border-red-500/30"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/30"
              }
            >
              {ggrStatus || "UNSET"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {ggrWallet !== null && ggrWallet !== undefined ? `৳ ${Number(ggrWallet).toLocaleString()}` : "—"}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {overview?.ggr?.message || "Requires > 0 and >= 5% of player launch balance"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-400">AES-256-ECB Credentials</CardTitle>
            <Badge variant="outline" className={hasToken && hasValidSecret ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-rose-500/10 text-rose-400 border-rose-500/30"}>
              {hasToken && hasValidSecret ? "READY" : "ACTION NEEDED"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-white">
              {hasToken ? "Token Set" : "No Token"} • {overview?.config?.secretLength || 0}/32 Chars
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {hasValidSecret ? `Secret (${overview?.config?.secretMasked}) valid for PKCS7` : "Secret must be exact 32 characters from Overview"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-400">Play Currency &amp; Mode</CardTitle>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">SEAMLESS</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-400">{defaultCurrency}</div>
            <p className="text-xs text-gray-400 mt-1 truncate">Base: {overview?.config?.baseUrl}</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-gray-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-400">Settle Callback Receiver</CardTitle>
            <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/30">HTTP 200 OK</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {overview?.recentCallbacks?.length || 0}{" "}
              <span className="text-sm font-normal text-gray-400">recent logs</span>
            </div>
            <p className="text-xs text-gray-400 mt-1 truncate">Endpoint: /api/softapi/callback</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-gray-900 border border-gray-800 p-1 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="wallet" className="px-4 py-2">GGR Wallet &amp; Deposits (৳)</TabsTrigger>
          <TabsTrigger value="catalog" className="px-4 py-2">Providers &amp; Games Catalog</TabsTrigger>
          <TabsTrigger value="free-rounds" className="px-4 py-2">Free Spins (PG / PP / JILI)</TabsTrigger>
          <TabsTrigger value="callbacks" className="px-4 py-2">Bet / Settle Callbacks</TabsTrigger>
          <TabsTrigger value="ggr-rates" className="px-4 py-2">GGR Rates &amp; Currencies</TabsTrigger>
          <TabsTrigger value="config" className="px-4 py-2">API Config &amp; Go-Live Checklist</TabsTrigger>
        </TabsList>

        <TabsContent value="wallet">
          <GgrWalletLedger />
        </TabsContent>

        <TabsContent value="catalog" className="space-y-6">
          <CatalogTab
            defaultCurrency={defaultCurrency}
            testLaunchUserId={testLaunchUserId}
            setTestLaunchUserId={setTestLaunchUserId}
            onSelectGameForFreeSpins={(uid, name) => {
              setFrGameUid(uid);
              setActiveTab("free-rounds");
              toast.info(`Selected Game UID ${uid} (${name}) for Free Spins`);
            }}
          />
        </TabsContent>

        <TabsContent value="free-rounds" className="space-y-6">
          <FreeRoundsTab initialGameUid={frGameUid} defaultCurrency={defaultCurrency} />
        </TabsContent>

        <TabsContent value="callbacks" className="space-y-6">
          <CallbacksTab
            recentCallbacks={overview?.recentCallbacks || []}
            testLaunchUserId={testLaunchUserId}
            onRefresh={fetchOverview}
          />
        </TabsContent>

        <TabsContent value="ggr-rates" className="space-y-6">
          <GgrRatesTab overview={overview} />
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
          <ApiConfigTab
            overview={overview}
            baseUrl={baseUrl}
            setBaseUrl={setBaseUrl}
            token={token}
            setToken={setToken}
            callbackUrl={callbackUrl}
            setCallbackUrl={setCallbackUrl}
            returnUrl={returnUrl}
            setReturnUrl={setReturnUrl}
            defaultCurrency={defaultCurrency}
            setDefaultCurrency={setDefaultCurrency}
            bharatMatkaLogo={bharatMatkaLogo}
            setBharatMatkaLogo={setBharatMatkaLogo}
            onSaved={fetchOverview}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
