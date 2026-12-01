/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, Flame, RefreshCw, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { GgrBalanceAndControls } from "./components/GgrBalanceAndControls";
import { GgrRechargeSection } from "./components/GgrRechargeSection";
import { GgrLedgerTable } from "./components/GgrLedgerTable";

const fmtTk = (n: number | null | undefined) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function NineXBajiGgrControlPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rateInput, setRateInput] = useState("17");

  const fetchState = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetch("/api/9xbaji-ggr", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json?.success) {
        setData(json);
        if (json.ggrRatePercent) setRateInput(String(json.ggrRatePercent));
      } else if (!silent) {
        toast.error(json?.error || "Failed to load 9xBaji GGR state");
      }
    } catch (err: any) {
      if (!silent) toast.error(err?.message || "Network error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
    const timer = setInterval(() => fetchState(true), 12000);
    return () => clearInterval(timer);
  }, [fetchState]);

  const postAction = async (payload: Record<string, any>, fallbackOkMsg?: string) => {
    try {
      setSubmitting(true);
      const res = await fetch("/api/9xbaji-ggr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        setData(json);
        toast.success(json.message || fallbackOkMsg || "Updated!");
        return true;
      }
      toast.error(json?.error || "Action failed");
      return false;
    } catch {
      toast.error("Network error");
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex w-full h-[65vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  const remaining = Number(data?.remainingGgrBalance ?? 0);
  const allocated = Number(data?.allocatedCredit ?? 0);
  const netLoss = Number(data?.totalPlayerNetLoss ?? 0);
  const ggrConsumed = Number(data?.ggrConsumed ?? 0);
  const ratePercent = Number(data?.ggrRatePercent ?? 17);
  const masterProfit = Number(data?.masterNetProfitFromGgr ?? 0);
  const isGamesPaused = Boolean(data?.isGamesPaused);
  const isOutOfGgr = remaining <= 0;

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Coins className="w-6 h-6 text-amber-400" />
              <span>9xBaji GGR Master Billing Control</span>
              <Badge className={!isGamesPaused && !isOutOfGgr ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-rose-500/20 text-rose-400 border border-rose-500/40"}>
                {!isGamesPaused && !isOutOfGgr ? "GAMES ACTIVE" : isGamesPaused ? "PAUSED BY MASTER" : "OUT OF GGR (0 BALANCE)"}
              </Badge>
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Manage custom GGR credit for <strong>9xBaji (9xbaji.live)</strong>. Automatically deducts <strong>{ratePercent}%</strong> of player net gaming loss.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => fetchState()} className="border-gray-700 bg-gray-900 text-gray-200 hover:text-white cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />Refresh Live
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className={`bg-gray-900/90 shadow-md ${remaining > 0 ? "border-emerald-500/40" : "border-rose-500/50"}`}>
            <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
              <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between gap-1">
                <span className="truncate">9xBaji Live GGR Balance</span><Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
              </CardDescription>
              <CardTitle className={`text-base sm:text-xl md:text-2xl font-extrabold font-mono truncate ${remaining > 0 ? "text-emerald-400" : "text-rose-400"}`}>{fmtTk(remaining)}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0"><p className="text-[10px] sm:text-xs text-gray-400 truncate">Given Credit: {fmtTk(allocated)}</p></CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-amber-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
              <CardDescription className="text-[11px] sm:text-xs text-amber-300 font-semibold flex items-center justify-between gap-1">
                <span className="truncate">9xBaji Player Net Loss</span><TrendingDown className="w-4 h-4 text-amber-400 shrink-0" />
              </CardDescription>
              <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-amber-400 font-mono truncate">{fmtTk(netLoss)}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0"><p className="text-[10px] sm:text-xs text-gray-400 truncate">Bet: {fmtTk(data?.totalBet)} • Win: {fmtTk(data?.totalWin)}</p></CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
              <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between gap-1">
                <span className="truncate">GGR Deducted ({ratePercent}%)</span><Flame className="w-4 h-4 text-rose-400 shrink-0" />
              </CardDescription>
              <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-rose-400 font-mono truncate">-{fmtTk(ggrConsumed)}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0"><p className="text-[10px] sm:text-xs text-gray-400 truncate">{data?.totalRounds ?? 0} total game rounds</p></CardContent>
          </Card>

          <Card className="bg-gray-900/90 border-sky-500/30 shadow-md">
            <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
              <CardDescription className="text-[11px] sm:text-xs text-sky-300 font-semibold flex items-center justify-between gap-1">
                <span className="truncate">Your GGR Margin Profit</span><TrendingUp className="w-4 h-4 text-sky-400 shrink-0" />
              </CardDescription>
              <CardTitle className="text-base sm:text-xl md:text-2xl font-extrabold text-sky-400 font-mono truncate">+{fmtTk(masterProfit)}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0"><p className="text-[10px] sm:text-xs text-gray-400 truncate">SoftAPI Cost (~6%): {fmtTk(data?.actualSoftApiCost6Pct)}</p></CardContent>
          </Card>
        </div>

        <GgrBalanceAndControls data={data} submitting={submitting} rateInput={rateInput} setRateInput={setRateInput} onPostAction={postAction} />
        <GgrRechargeSection data={data} submitting={submitting} onPostAction={postAction} />
        <GgrLedgerTable ledger={data?.ledger || []} />
      </main>
    </div>
  );
}
