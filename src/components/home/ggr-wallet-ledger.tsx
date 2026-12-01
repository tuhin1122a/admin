"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import CookieLoader from "@/components/loaders/cookie-loader";
import { toast } from "sonner";
import {
  formatGgrTk as tk,
  GgrCapacityMonitor,
} from "./ggr/GgrCapacityMonitor";
import { GgrDepositFormAndHistory } from "./ggr/GgrDepositFormAndHistory";

const LOW_BALANCE_KEY = "ggr-low-balance-threshold";

export default function GgrWalletLedger() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<"TOPUP" | "OPENING" | "ADJUSTMENT">("TOPUP");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bKash");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [lowThreshold, setLowThreshold] = useState(500);

  useEffect(() => {
    const saved = Number(localStorage.getItem(LOW_BALANCE_KEY));
    if (saved > 0) setLowThreshold(saved);
  }, []);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/softapi/topups", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Failed to load");
        setData(null);
      } else {
        setError(null);
        setData(json);
      }
    } catch (e: any) {
      setError(e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const hasOpening = (data?.entries || []).some(
    (e: any) => e.type === "OPENING"
  );

  useEffect(() => {
    if (data && !hasOpening && (data.entries || []).length === 0) {
      setType("OPENING");
      if (data.liveBalance !== null) setAmount(String(data.liveBalance));
    }
  }, [data, hasOpening]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch("/api/softapi/topups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          amount: Number(amount),
          method,
          reference,
          note,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json?.error || "Save failed");
        return;
      }
      toast.success(
        type === "OPENING"
          ? "Opening balance recorded"
          : type === "TOPUP"
          ? `Deposit of ${tk(Number(amount))} recorded`
          : "Adjustment recorded"
      );
      setAmount("");
      setReference("");
      setNote("");
      setType("TOPUP");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this entry? This changes your totals.")) return;
    const res = await fetch(`/api/softapi/topups?id=${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) toast.error(json?.error || "Delete failed");
    else {
      toast.success("Entry deleted");
      load();
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 flex justify-center">
        <CookieLoader />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="bg-gray-900/90 border-rose-500/30">
        <CardContent className="py-8 text-center space-y-3">
          <p className="text-rose-400 font-medium">{error}</p>
          <Button onClick={load} variant="secondary">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const t = data?.totals || {};
  const live = data?.liveBalance as number | null;
  const isLow = live !== null && live < lowThreshold;

  return (
    <div className="space-y-6">
      {isLow && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-bold text-rose-300">
              Low GGR balance: {tk(live)}
            </p>
            <p className="text-xs text-rose-200/80">
              Below your alert level of {tk(lowThreshold, 0)}. Players with a
              balance above {tk(data?.maxLaunchBalance, 0)} can no longer launch
              games (code 12). Top up soon.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          label="Live GGR Balance"
          value={tk(live)}
          sub="Fetched live from SoftAPI"
          accent="text-amber-400"
        />
        <Kpi
          label="Total Deposited"
          value={tk(t.totalFunded)}
          sub={`Opening ${tk(t.opening, 0)} + Top-ups ${tk(t.topups, 0)}${
            t.adjustments ? ` + Adj ${tk(t.adjustments, 0)}` : ""
          }`}
          accent="text-emerald-400"
        />
        <Kpi
          label="Total Used (GGR fees)"
          value={tk(t.used)}
          sub="Total deposited − live balance"
          accent="text-rose-400"
        />
        <Kpi
          label="Max Player Launch Balance"
          value={tk(data?.maxLaunchBalance, 0)}
          sub="Live balance ÷ 5% (above this → code 12)"
          accent="text-sky-400"
        />
      </div>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardContent className="pt-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-gray-300">
              Used{" "}
              <strong className="text-white">
                {t.usedPercent !== null && t.usedPercent !== undefined
                  ? `${t.usedPercent.toFixed(1)}%`
                  : "—"}
              </strong>{" "}
              of everything you deposited
            </span>
            <span className="text-xs text-gray-400">
              Avg usage/day: {tk(t.avgDailyUsage)} • Est. days left:{" "}
              <strong className="text-white">
                {t.daysLeft ? `${Math.floor(t.daysLeft)} days` : "—"}
              </strong>
              {t.lastTopupAt &&
                ` • Last top-up: ${new Date(t.lastTopupAt).toLocaleDateString()}`}
            </span>
          </div>
          <Progress value={t.usedPercent ?? 0} className="h-2.5" />
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Label htmlFor="low-th" className="text-xs text-gray-400">
              Low-balance alert below ৳
            </Label>
            <Input
              id="low-th"
              type="number"
              value={lowThreshold}
              onChange={(e) => {
                const v = Number(e.target.value);
                setLowThreshold(v);
                localStorage.setItem(LOW_BALANCE_KEY, String(v));
              }}
              className="w-28 h-7 bg-gray-950 border-gray-800 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      <GgrCapacityMonitor data={data} live={live} />

      <GgrDepositFormAndHistory
        type={type}
        setType={setType}
        hasOpening={hasOpening}
        amount={amount}
        setAmount={setAmount}
        method={method}
        setMethod={setMethod}
        reference={reference}
        setReference={setReference}
        note={note}
        setNote={setNote}
        saving={saving}
        onSubmit={submit}
        entries={data?.entries || []}
        onRefresh={load}
        onDelete={remove}
      />
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-400">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${accent}`}>{value}</div>
        <p className="text-[11px] text-gray-500 mt-1">{sub}</p>
      </CardContent>
    </Card>
  );
}
