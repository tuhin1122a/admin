/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Button } from "@/components/ui/button";
import { AdjustSubAgentCreditModal } from "../modals/AdjustSubAgentCreditModal";
import { SubAdminItem } from "../types";
import SubAgentDetailsHeader from "./components/SubAgentDetailsHeader";
import SubAgentDetailsStats from "./components/SubAgentDetailsStats";
import SubAgentDetailsTabs from "./components/SubAgentDetailsTabs";

export default function SubAgentDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [balanceTarget, setBalanceTarget] = useState<SubAdminItem | null>(null);

  const fetchDetails = useCallback(
    async (silent = false) => {
      if (!id) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetch(`/api/sub-admins/${id}`, { cache: "no-store" });
        const json = await res.json();
        if (res.ok && json.success) {
          setData(json);
        } else {
          toast.error(json.error || "Failed to load sub-agent details");
        }
      } catch {
        toast.error("Network error loading sub-agent details");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id]
  );

  useEffect(() => {
    fetchDetails(false);
  }, [fetchDetails]);

  if (loading) {
    return (
      <div className="flex w-full h-[70vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  if (!data?.agent) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center space-y-4">
        <p className="text-slate-300 text-sm">Sub-Agent not found.</p>
        <Link href="/sub-admins">
          <Button variant="outline">Back to Sub-Admins</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      <SubAgentDetailsHeader
        agent={data.agent}
        refreshing={refreshing}
        onRefresh={() => fetchDetails(true)}
        onOpenBalanceModal={() => setBalanceTarget(data.agent)}
      />

      <SubAgentDetailsStats
        agent={data.agent}
        balanceSummary={data.balanceSummary}
      />

      <SubAgentDetailsTabs
        players={data.players || []}
        userTxRecords={data.userTxRecords || []}
        ledger={data.balanceSummary?.ledger || []}
        topupRequests={data.topupRequests || []}
        deposits={data.deposits || []}
        withdraws={data.withdraws || []}
        bankingNumbers={data.bankingNumbers || []}
      />

      <AdjustSubAgentCreditModal
        balanceTarget={balanceTarget}
        onClose={() => setBalanceTarget(null)}
        packages={data.packages || []}
        onRefresh={() => fetchDetails(true)}
      />
    </div>
  );
}
