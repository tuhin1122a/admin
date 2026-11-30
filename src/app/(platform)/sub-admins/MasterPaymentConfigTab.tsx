/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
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
import { Trash2 } from "lucide-react";
import { getOfficialWalletLogo } from "@/lib/walletLogos";

interface MasterPaymentConfigTabProps {
  paymentMethods: any[];
  packages: any[];
  setPaymentMethods: (m: any[]) => void;
  setPackages: (p: any[]) => void;
}

export default function MasterPaymentConfigTab({
  paymentMethods,
  packages,
  setPaymentMethods,
  setPackages,
}: MasterPaymentConfigTabProps) {
  const [newMethodProvider, setNewMethodProvider] = useState("bKash");
  const [newMethodNumber, setNewMethodNumber] = useState("");
  const [newMethodType, setNewMethodType] = useState("Send Money (Personal)");
  const [newPkgPay, setNewPkgPay] = useState("");
  const [newPkgCredit, setNewPkgCredit] = useState("");
  const [newPkgLabel, setNewPkgLabel] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Master Payment Numbers */}
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base text-white">
            Super Admin Payment Numbers (Visible to All Sub-Agents)
          </CardTitle>
          <CardDescription className="text-xs text-gray-400">
            Add your bKash / Nagad / Rocket numbers here. All Sub-Agents will
            see these numbers when buying credit balance.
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
                  <SelectItem value="Binance / USDT">Binance / USDT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Account Type</Label>
              <Select value={newMethodType} onValueChange={setNewMethodType}>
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
                <div className="flex items-center gap-3">
                  <div className="w-11 h-8 rounded-[3px] bg-white p-1 flex items-center justify-center shrink-0">
                    <img
                      src={getOfficialWalletLogo(pm.provider)}
                      alt={pm.provider}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                        {pm.provider}
                      </Badge>
                      <span className="font-mono font-bold text-white text-sm">
                        {pm.number}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-400">{pm.type}</span>
                  </div>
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

      {/* Balance Packages */}
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base text-white">
            Sub-Agent Credit Packages (e.g. ৳3,000 = ৳10,000 Credit)
          </CardTitle>
          <CardDescription className="text-xs text-gray-400">
            Configure preset packages that Sub-Agents can choose when buying
            balance.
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
  );
}
