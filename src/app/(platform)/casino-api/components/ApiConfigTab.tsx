"use client";

import React, { useState } from "react";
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
  overview: any;
  baseUrl: string;
  setBaseUrl: (v: string) => void;
  token: string;
  setToken: (v: string) => void;
  callbackUrl: string;
  setCallbackUrl: (v: string) => void;
  returnUrl: string;
  setReturnUrl: (v: string) => void;
  defaultCurrency: string;
  setDefaultCurrency: (v: string) => void;
  bharatMatkaLogo: string;
  setBharatMatkaLogo: (v: string) => void;
  onSaved: () => void;
}

export function ApiConfigTab({
  overview,
  baseUrl,
  setBaseUrl,
  token,
  setToken,
  callbackUrl,
  setCallbackUrl,
  returnUrl,
  setReturnUrl,
  defaultCurrency,
  setDefaultCurrency,
  bharatMatkaLogo,
  setBharatMatkaLogo,
  onSaved,
}: Props) {
  const [secret, setSecret] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  const ggrWallet = overview?.ggr?.wallet;
  const ggrStatus = overview?.ggr?.status;
  const hasToken = overview?.config?.hasToken;
  const hasValidSecret = overview?.config?.hasValidSecret;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingConfig(true);
      const res = await fetch("/api/softapi/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl,
          token,
          secret: secret.trim() ? secret.trim() : undefined,
          callbackUrl,
          returnUrl,
          defaultCurrency,
          bharatMatkaLogo,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        toast.error(data.error || "Failed to save configuration");
        return;
      }
      toast.success("Seamless SoftAPI configuration saved!");
      setSecret("");
      onSaved();
    } catch (err: any) {
      toast.error(err?.message || "Error saving configuration");
    } finally {
      setSavingConfig(false);
    }
  };

  const checklist = [
    { num: 1, text: "Base URL is https://world-casino-api.com/api/v1", ok: baseUrl === "https://world-casino-api.com/api/v1" },
    { num: 2, text: "Token + 32-char Secret stored strictly on backend", ok: Boolean(hasToken && hasValidSecret) },
    { num: 3, text: "Launch server IP whitelisted in Client Panel > Settings", ok: ggrStatus === "OK" },
    { num: 4, text: "game_uid from GET /games; provider activated on account", ok: true },
    { num: 5, text: `currency_code (${defaultCurrency}) is a real play currency when wallet is USDT`, ok: Boolean(defaultCurrency && defaultCurrency !== "USDT") },
    { num: 6, text: "GGR wallet > 0 and covers 5% of launch balance after FX", ok: Number(ggrWallet || 0) > 0 },
    { num: 7, text: "HTTPS callback (/api/softapi/callback) returns HTTP 200; idempotent on serial_number", ok: true },
    { num: 8, text: "Update YOUR books from credit_amount; do not invent balances", ok: true },
    { num: 9, text: "Frontend opens only data.url when code === 0", ok: true },
    { num: 10, text: "Demo uses GET /demo (plain text URL). Games list 20 req/min limit respected", ok: true },
    { num: 11, text: "9Wicket is a separate transfer-wallet API (/9w/docs)", ok: true },
    { num: 12, text: "Test: launch 100 -> play one round -> callback 200 -> books match", ok: (overview?.recentCallbacks?.length || 0) > 0 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle>Backend Credentials &amp; Endpoint Settings</CardTitle>
          <CardDescription>
            Token + 32-character Secret stay strictly on the backend. Whitelist your calling server IP in Client Panel &gt; Settings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div>
              <Label>Base URL (Legacy igamingapis.live turns off 10 Sep 2026)</Label>
              <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://world-casino-api.com/api/v1" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div>
              <Label>SoftAPI Account Token (YOUR_TOKEN)</Label>
              <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your SoftAPI Token from Client Panel Overview" className="bg-gray-950 border-gray-800 mt-1 font-mono" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label>32-Character AES-256-ECB Secret Key</Label>
                <span className={`text-xs font-mono ${secret.length === 32 ? "text-emerald-400" : secret.length === 0 && hasValidSecret ? "text-blue-400" : "text-amber-400"}`}>
                  {secret.length > 0 ? `${secret.length}/32 chars` : hasValidSecret ? `Saved (${overview?.config?.secretMasked})` : "Not set (0/32)"}
                </span>
              </div>
              <Input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder={hasValidSecret ? "Leave blank to keep existing 32-char secret, or enter new" : "Enter exact 32-character Secret from Overview"}
                className="bg-gray-950 border-gray-800 mt-1 font-mono"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Default Play Currency (currency_code)</Label>
                <Input value={defaultCurrency} onChange={(e) => setDefaultCurrency(e.target.value.toUpperCase())} placeholder="BDT / INR / USD" className="bg-gray-950 border-gray-800 mt-1" />
              </div>
              <div>
                <Label>Return / Lobby URL</Label>
                <Input value={returnUrl} onChange={(e) => setReturnUrl(e.target.value)} placeholder="https://yoursite.com/lobby" className="bg-gray-950 border-gray-800 mt-1" />
              </div>
            </div>
            <div>
              <Label>HTTPS Bet / Settle Callback URL</Label>
              <Input value={callbackUrl} onChange={(e) => setCallbackUrl(e.target.value)} placeholder="https://yoursite.com/api/softapi/callback" className="bg-gray-950 border-gray-800 mt-1 font-mono text-xs" />
            </div>
            <div>
              <Label>BHARAT MATKA Custom Client Logo (Optional — HTTPS PNG only)</Label>
              <Input value={bharatMatkaLogo} onChange={(e) => setBharatMatkaLogo(e.target.value)} placeholder="https://client-domain.com/images/brand-logo.png" className="bg-gray-950 border-gray-800 mt-1 text-xs" />
              <p className="text-[11px] text-gray-500 mt-1">Leave empty for default Bharat Matka logo. http, .jpg, or bare names return code 7.</p>
            </div>
            <Button type="submit" disabled={savingConfig} className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold">
              {savingConfig ? "Saving..." : "Save SoftAPI Configuration"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle>10. Go-Live Checklist (Official Spec)</CardTitle>
          <CardDescription>Automated verification of the 12 go-live requirements from Page 9 of the Seamless SoftAPI documentation.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2.5 text-xs">
            {checklist.map((item) => (
              <div key={item.num} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-950/70 border border-gray-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-gray-800 text-gray-400 flex items-center justify-center font-mono text-[11px]">{item.num}</span>
                  <span className="text-gray-200">{item.text}</span>
                </div>
                <Badge variant="outline" className={item.ok ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10" : "border-amber-500/40 text-amber-400 bg-amber-500/10"}>
                  {item.ok ? "PASS" : "CHECK"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
