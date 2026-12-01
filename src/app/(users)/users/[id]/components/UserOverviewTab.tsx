"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FetchUserOutput } from "@/type/user";
import type {
  LedgerSummary,
  LedgerWindow,
  UnifiedLedgerItem,
} from "@/lib/userProfile/walletLedgerBuilder";
import { MoneyFlow24HStrip } from "./MoneyFlow24HStrip";
import { UnifiedWalletLedger } from "./UnifiedWalletLedger";

interface Props {
  data: FetchUserOutput;
  onRefetch?: () => void;
  onOpenManualWithdraw?: () => void;
}

export function UserOverviewTab({ data }: Props) {
  const { user } = data;
  const [windowVal, setWindowVal] = useState<LedgerWindow>("24h");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<LedgerSummary | null>(null);
  const [items, setItems] = useState<UnifiedLedgerItem[]>([]);

  const fetchLedger = useCallback(
    async (win: LedgerWindow) => {
      try {
        setLoading(true);
        const res = await fetch(
          `/api/users/${user.id}/ledger?window=${encodeURIComponent(win)}`,
          { cache: "no-store" }
        );
        const json = await res.json();
        if (res.ok && json?.success) {
          setSummary(json.summary || null);
          setItems(json.items || []);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    },
    [user.id]
  );

  useEffect(() => {
    fetchLedger(windowVal);
  }, [fetchLedger, windowVal, data.balanceAudit?.currentBalance]);

  return (
    <div className="space-y-4">
      <MoneyFlow24HStrip
        summary={summary}
        windowVal={windowVal}
        loading={loading}
        onChangeWindow={setWindowVal}
        onRefresh={() => fetchLedger(windowVal)}
      />

      <UnifiedWalletLedger items={items} loading={loading} />
    </div>
  );
}
