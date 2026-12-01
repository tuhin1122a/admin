"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { MinusCircle, PlusCircle, ShieldAlert, Wallet } from "lucide-react";
import { toast } from "sonner";

const fmtTk = (n: number | null | undefined) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface Props {
  data: any;
  submitting: boolean;
  rateInput: string;
  setRateInput: (v: string) => void;
  onPostAction: (payload: Record<string, any>, okMsg?: string) => Promise<boolean>;
}

export function GgrBalanceAndControls({
  data,
  submitting,
  rateInput,
  setRateInput,
  onPostAction,
}: Props) {
  const [actionType, setActionType] = useState<"ADD" | "DEDUCT" | "SET_BALANCE">("ADD");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const isGamesPaused = Boolean(data?.isGamesPaused);

  const handleBalanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!Number.isFinite(num) || num <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }
    const ok = await onPostAction(
      { action: actionType, amount: num, note: note.trim() },
      "9xBaji GGR balance updated!"
    );
    if (ok) {
      setAmount("");
      setNote("");
    }
  };

  const handleUpdateRate = async () => {
    const num = parseFloat(rateInput);
    if (!Number.isFinite(num) || num <= 0 || num > 100) {
      toast.error("Please enter a valid percentage between 1 and 100");
      return;
    }
    await onPostAction({ action: "SET_RATE", ratePercent: num });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card className="lg:col-span-2 bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg text-white">Give or Adjust 9xBaji GGR Balance</CardTitle>
          <CardDescription className="text-xs text-gray-400">
            Any balance you add or set here updates live on the <strong>9xBaji Admin Dashboard</strong> immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBalanceSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs text-gray-300">Action Type</Label>
                <Select value={actionType} onValueChange={(v: any) => setActionType(v)}>
                  <SelectTrigger className="mt-1 bg-gray-950 border-gray-800"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-800">
                    <SelectItem value="ADD">+ Add GGR Balance (Top-up)</SelectItem>
                    <SelectItem value="DEDUCT">- Deduct GGR Balance</SelectItem>
                    <SelectItem value="SET_BALANCE">= Set Exact Remaining Balance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-gray-300">Amount (BDT ৳) *</Label>
                <Input type="number" step="0.01" placeholder="e.g. 5000" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 bg-gray-950 border-gray-800 font-mono" />
              </div>
              <div>
                <Label className="text-xs text-gray-300">Note / Reference</Label>
                <Input type="text" placeholder="e.g. bKash Top-up 5000 BDT" value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 bg-gray-950 border-gray-800" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-400">Quick Amount:</span>
              {[1000, 2000, 5000, 10000, 25000, 50000].map((preset) => (
                <Button key={preset} type="button" size="sm" variant="outline" onClick={() => setAmount(String(preset))} className="h-7 px-2.5 text-xs bg-gray-950 border-gray-800 hover:border-amber-500/40 text-amber-300 font-mono cursor-pointer">
                  ৳{preset.toLocaleString()}
                </Button>
              ))}
            </div>

            <Button type="submit" disabled={submitting} className={`w-full sm:w-auto font-semibold cursor-pointer ${actionType === "DEDUCT" ? "bg-rose-600 hover:bg-rose-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}>
              {actionType === "ADD" ? <><PlusCircle className="w-4 h-4 mr-1.5" />Add GGR Balance to 9xBaji</> : actionType === "DEDUCT" ? <><MinusCircle className="w-4 h-4 mr-1.5" />Deduct GGR Balance from 9xBaji</> : <><Wallet className="w-4 h-4 mr-1.5" />Set Exact 9xBaji GGR Balance</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Billing Rate &amp; Game Switch</span>
          </CardTitle>
          <CardDescription className="text-xs text-gray-400">Control 9xBaji&apos;s GGR deduction percentage and game access.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-xs text-gray-300">9xBaji GGR Deduction Rate (%)</Label>
            <div className="flex gap-2 mt-1">
              <Input type="number" step="0.5" min="1" max="100" value={rateInput} onChange={(e) => setRateInput(e.target.value)} className="bg-gray-950 border-gray-800 font-mono" />
              <Button type="button" onClick={handleUpdateRate} disabled={submitting} className="bg-amber-500 hover:bg-amber-600 text-black font-semibold cursor-pointer">Save {rateInput}%</Button>
            </div>
            <p className="text-[11px] text-gray-500 mt-1">Default is <strong>17%</strong> of net player gaming loss.</p>
          </div>

          <div className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-white">Pause All 9xBaji Games</div>
              <div className="text-[11px] text-gray-400">Instantly block game launches on 9xbaji.live</div>
            </div>
            <Switch checked={isGamesPaused} onCheckedChange={(checked) => onPostAction({ action: "TOGGLE_PAUSE", isGamesPaused: checked })} disabled={submitting} />
          </div>

          <div className="p-3 rounded-lg bg-gray-950/60 border border-gray-800/80 text-xs space-y-1 text-gray-400">
            <div className="flex justify-between"><span>9xBaji Total Players:</span><strong className="text-white font-mono">{data?.siteStats?.totalUsers ?? 0}</strong></div>
            <div className="flex justify-between"><span>9xBaji Approved Deposits:</span><strong className="text-emerald-400 font-mono">{fmtTk(data?.siteStats?.totalDeposits)}</strong></div>
            <div className="flex justify-between"><span>9xBaji Approved Withdraws:</span><strong className="text-rose-400 font-mono">{fmtTk(data?.siteStats?.totalWithdraws)}</strong></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
