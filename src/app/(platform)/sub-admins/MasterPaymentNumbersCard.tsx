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

interface MasterPaymentNumbersCardProps {
  paymentMethods: any[];
  savingConfig: boolean;
  onSaveMethods: (nextMethods: any[]) => Promise<any>;
  setPaymentMethods: (m: any[]) => void;
}

export default function MasterPaymentNumbersCard({
  paymentMethods,
  savingConfig,
  onSaveMethods,
  setPaymentMethods,
}: MasterPaymentNumbersCardProps) {
  const [newMethodProvider, setNewMethodProvider] = useState("bKash");
  const [newMethodNumber, setNewMethodNumber] = useState("");
  const [newMethodType, setNewMethodType] = useState("Send Money (Personal)");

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
    const json = await onSaveMethods(nextMethods);
    if (json?.success) {
      setPaymentMethods(json.paymentMethods || nextMethods);
      setNewMethodNumber("");
      toast.success("Master payment number added for all Sub-Agents!");
    }
  };

  const handleDeletePaymentMethod = async (id: string) => {
    const nextMethods = paymentMethods.filter((m) => m.id !== id);
    await onSaveMethods(nextMethods);
    setPaymentMethods(nextMethods);
    toast.success("Payment number removed");
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base text-white">
          Super Admin Payment Numbers (Visible to All Sub-Agents)
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Add your bKash / Nagad / Rocket numbers here. All Sub-Agents will see
          these numbers when buying credit balance.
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
  );
}
