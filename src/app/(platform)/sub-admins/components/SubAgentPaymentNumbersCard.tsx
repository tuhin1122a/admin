/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Copy, CreditCard } from "lucide-react";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { SubAdminItem } from "../types";

interface SubAgentPaymentNumbersCardProps {
  myAgent?: SubAdminItem;
  paymentMethods: any[];
  buyMethodId: string;
  onSelectMethod: (id: string) => void;
  onCopy: (text: string, label?: string) => void;
}

export function SubAgentPaymentNumbersCard({
  myAgent,
  paymentMethods,
  buyMethodId,
  onSelectMethod,
  onCopy,
}: SubAgentPaymentNumbersCardProps) {
  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-400" />
          <span>Super Admin Payment Numbers</span>
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Send money to any number below and submit the TrxID to buy credit
          balance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {paymentMethods.map((pm) => (
          <div
            key={pm.id}
            onClick={() => onSelectMethod(pm.id)}
            className={`p-3 rounded-xl border cursor-pointer transition-all ${
              buyMethodId === pm.id
                ? "bg-emerald-500/15 border-emerald-500/50"
                : "bg-gray-950 border-gray-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-6 rounded-[2px] bg-white p-0.5 flex items-center justify-center shrink-0">
                  <img
                    src={getOfficialWalletLogo(pm.provider)}
                    alt={pm.provider}
                    className="w-full h-full object-contain"
                  />
                </div>
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs">
                  {pm.provider}
                </Badge>
              </div>
              <span className="text-[11px] text-gray-400">{pm.type}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-base font-bold font-mono text-white">
                {pm.number}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(pm.number, `Copied ${pm.provider}: ${pm.number}`);
                }}
                className="h-7 px-2 text-xs text-emerald-400"
              >
                <Copy className="w-3.5 h-3.5 mr-1" /> Copy
              </Button>
            </div>
          </div>
        ))}
        {myAgent && (
          <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 space-y-1.5 mt-4">
            <div className="text-xs font-semibold text-blue-300">
              Your Player Registration Link:
            </div>
            <div className="text-[11px] font-mono text-white bg-gray-950 p-2 rounded border border-gray-800 truncate">
              {myAgent.referralLink}
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                onCopy(myAgent.referralLink, "Referral link copied!")
              }
              className="w-full h-8 text-xs bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
            >
              Copy Referral Link
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
