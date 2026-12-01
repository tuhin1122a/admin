"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Props {
  initialGameUid: string;
  defaultCurrency: string;
}

export function FreeRoundsTab({ initialGameUid, defaultCurrency }: Props) {
  const [userIdentifier, setUserIdentifier] = useState("");
  const [gameUid, setGameUid] = useState(initialGameUid || "737");
  const [bonusCode, setBonusCode] = useState("WELCOME01");
  const [currency, setCurrency] = useState(defaultCurrency || "BDT");
  const [totalBet, setTotalBet] = useState("5");
  const [rounds, setRounds] = useState("10");
  const [durationHours, setDurationHours] = useState("48");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (initialGameUid) setGameUid(initialGameUid);
  }, [initialGameUid]);

  useEffect(() => {
    if (defaultCurrency) setCurrency(defaultCurrency);
  }, [defaultCurrency]);

  const handleAction = async (action: "create" | "cancel") => {
    if (!userIdentifier.trim() || !gameUid.trim() || !bonusCode.trim()) {
      toast.error("Please fill in Player ID/Phone, Game UID, and Bonus Code.");
      return;
    }
    try {
      setSubmitting(true);
      setResult(null);
      const res = await fetch("/api/softapi/free-rounds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          user_identifier: userIdentifier.trim(),
          game_uid: gameUid.trim(),
          bonus_code: bonusCode.trim(),
          currency_code: currency.trim(),
          total_bet: totalBet.trim(),
          rounds: Number(rounds),
          duration_hours: Number(durationHours),
        }),
      });
      const data = await res.json();
      setResult(data);
      if (Number(data?.code) === 0) {
        toast.success(
          action === "create"
            ? `Free rounds created! Bonus: ${bonusCode}`
            : `Unused free rounds cancelled for ${bonusCode}`
        );
      } else {
        toast.error(data?.msg || `Request returned code ${data?.code}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Free rounds request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 bg-gray-900/90 border-gray-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Free Spins / Free Rounds Manager (Section 4b)</CardTitle>
              <CardDescription>
                Supported on <strong>PG Soft, Pragmatic Play (PP), and JILI</strong> slots. Give a player free spins on one slot or cancel unused rounds.
              </CardDescription>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              PG • PP • JILI
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Player ID / Phone / Numeric user_id *</Label>
              <Input value={userIdentifier} onChange={(e) => setUserIdentifier(e.target.value)} placeholder="e.g. 1001 or player phone/playerId" className="bg-gray-950 border-gray-800 mt-1" />
              <p className="text-[11px] text-gray-500 mt-1">Automatically maps database user or numeric player ID.</p>
            </div>
            <div>
              <Label>SoftAPI Game UID (PG, PP, or JILI slot) *</Label>
              <Input value={gameUid} onChange={(e) => setGameUid(e.target.value)} placeholder="e.g. 737" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div>
              <Label>Bonus Code (A-Z, 0-9, _, - max 64 chars) *</Label>
              <Input value={bonusCode} onChange={(e) => setBonusCode(e.target.value)} placeholder="e.g. WELCOME01" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div>
              <Label>Play Currency *</Label>
              <Input value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} placeholder="BDT / INR / USD" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div>
              <Label>Stake of One Free Spin (total_bet) *</Label>
              <Input value={totalBet} onChange={(e) => setTotalBet(e.target.value)} placeholder="e.g. 4" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div>
              <Label>Number of Free Rounds (1 to 500) *</Label>
              <Input type="number" min={1} max={500} value={rounds} onChange={(e) => setRounds(e.target.value)} className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div className="md:col-span-2">
              <Label>Validity Duration (Hours from now)</Label>
              <Input type="number" min={1} value={durationHours} onChange={(e) => setDurationHours(e.target.value)} className="bg-gray-950 border-gray-800 mt-1" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button disabled={submitting} onClick={() => handleAction("create")} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
              {submitting ? "Processing..." : "Create Free Rounds (/free-rounds/create)"}
            </Button>
            <Button variant="destructive" disabled={submitting} onClick={() => handleAction("cancel")}>
              Cancel Unused Rounds (/free-rounds/cancel)
            </Button>
          </div>

          {result && (
            <div className="mt-4 p-4 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono overflow-x-auto">
              <div className="text-gray-400 mb-1">API Response:</div>
              <pre className="text-emerald-400">{JSON.stringify(result, null, 2)}</pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base">How Free Rounds Work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs text-gray-300 leading-relaxed">
          <p>1. <strong>Supported Providers:</strong> Free spin is supported on <strong>PG, PP, and JILI</strong> slots (not available for 9Wicket).</p>
          <p>2. <strong>Flow:</strong> Call <code>/free-rounds/create</code> first, then when the player opens that <code>game_uid</code> as usual, the provider automatically displays the free spins!</p>
          <p>3. <strong>Settle Callback:</strong> When a free spin settles, the bet callback includes <code>free_spin_bonus: &quot;YOUR_BONUS_CODE&quot;</code>.</p>
          <p>4. <strong>Cancellation:</strong> Cancel unused rounds at any time with the exact same <code>user_id</code>, <code>game_uid</code>, and <code>bonus_code</code>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
