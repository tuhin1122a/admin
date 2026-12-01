/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, Settings } from "lucide-react";
import { SubAdminItem } from "./types";
import { SubAgentWalletSummaryCards } from "./components/SubAgentWalletSummaryCards";
import { SubAgentTopupHistoryTable } from "./components/SubAgentTopupHistoryTable";
import { SubAgentPaymentNumbersCard } from "./components/SubAgentPaymentNumbersCard";
import { SubAgentBuyBalanceCard } from "./components/SubAgentBuyBalanceCard";

interface SubAgentSelfWalletViewProps {
  myAgent?: SubAdminItem;
  walletData: any;
  paymentMethods: any[];
  packages: any[];
  onRefresh: () => Promise<void>;
}

export default function SubAgentSelfWalletView({
  myAgent,
  walletData,
  paymentMethods,
  packages,
  onRefresh,
}: SubAgentSelfWalletViewProps) {
  const bal = walletData?.balanceSummary;
  const myRequests: any[] = walletData?.topupRequests || [];
  const defaultPkg =
    packages.find((p) => p.payAmount === 3000) || packages[0] || {};

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    defaultPkg.id || ""
  );
  const [buyPayAmount, setBuyPayAmount] = useState<string>(
    String(defaultPkg.payAmount || 3000)
  );
  const [buyCreditAmount, setBuyCreditAmount] = useState<string>(
    String(defaultPkg.creditAmount || 10000)
  );
  const [buyMethodId, setBuyMethodId] = useState<string>(
    paymentMethods[0]?.id || ""
  );
  const [buySenderNumber, setBuySenderNumber] = useState("");
  const [buyTrxId, setBuyTrxId] = useState("");
  const [submittingTopup, setSubmittingTopup] = useState(false);

  const selectedMethod = paymentMethods.find((m) => m.id === buyMethodId);

  const handleCopyText = (text: string, label = "Copied!") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  };

  const handleSubAgentBuyBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMethod) {
      return toast.error("Please select a Super Admin payment number");
    }
    if (!buySenderNumber.trim() || !buyTrxId.trim()) {
      return toast.error(
        "Please enter your Sender Number and Transaction ID (TrxID)"
      );
    }
    try {
      setSubmittingTopup(true);
      const res = await fetch("/api/sub-admins/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_TOPUP_REQUEST",
          payAmount: Number(buyPayAmount),
          creditAmount: Number(buyCreditAmount),
          paymentMethod: `${selectedMethod.provider} (${selectedMethod.type})`,
          receiverNumber: selectedMethod.number,
          senderNumber: buySenderNumber.trim(),
          trxId: buyTrxId.trim(),
        }),
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        toast.success(json.message);
        setBuyTrxId("");
        await onRefresh();
      } else {
        toast.error(json?.error || "Failed to submit request");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmittingTopup(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-emerald-950/40 p-5 rounded-xl border border-emerald-500/30">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Agent Code: {myAgent?.agentCode}
            </Badge>
            <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/40">
              Prepaid Agent Wallet
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-1.5">
            My Agent Credit Balance &amp; Self Top-Up
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Player deposits and all player bonuses deduct from your balance.
            Player withdrawals add back to your balance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/bonus-missions">
            <Button
              size="sm"
              className="bg-purple-600 hover:bg-purple-500 text-white font-semibold cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 mr-1.5" /> Manage Player Bonuses
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
        </div>
      </div>

      <SubAgentWalletSummaryCards bal={bal} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SubAgentPaymentNumbersCard
          myAgent={myAgent}
          paymentMethods={paymentMethods}
          buyMethodId={buyMethodId}
          onSelectMethod={setBuyMethodId}
          onCopy={handleCopyText}
        />
        <SubAgentBuyBalanceCard
          packages={packages}
          paymentMethods={paymentMethods}
          selectedPkgId={selectedPkgId}
          buyPayAmount={buyPayAmount}
          buyCreditAmount={buyCreditAmount}
          buyMethodId={buyMethodId}
          buySenderNumber={buySenderNumber}
          buyTrxId={buyTrxId}
          submittingTopup={submittingTopup}
          onSelectPackage={(pkg) => {
            setSelectedPkgId(pkg.id);
            setBuyPayAmount(String(pkg.payAmount));
            setBuyCreditAmount(String(pkg.creditAmount));
          }}
          onChangePayAmount={setBuyPayAmount}
          onChangeCreditAmount={setBuyCreditAmount}
          onChangeMethodId={setBuyMethodId}
          onChangeSenderNumber={setBuySenderNumber}
          onChangeTrxId={setBuyTrxId}
          onSubmit={handleSubAgentBuyBalance}
        />
      </div>

      <SubAgentTopupHistoryTable requests={myRequests} />
    </div>
  );
}
