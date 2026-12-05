"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Gamepad2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import useCurrentUser from "@/hook/useCurrentUser";
import {
  BetHistorySummaryCards,
  BetSummaryStats,
} from "./components/BetHistorySummaryCards";
import {
  AdminBetRow,
  BetHistoryTableCard,
} from "./components/BetHistoryTableCard";

export default function AdminBetHistoryPage() {
  const currentUser = useCurrentUser();
  const isSuperAdmin = (currentUser as any)?.role === "ADMIN";
  const [cleaning, setCleaning] = useState(false);
  const [bets, setBets] = useState<AdminBetRow[]>([]);
  const [summary, setSummary] = useState<BetSummaryStats>({
    totalBet: 0,
    totalWin: 0,
    casinoNetProfit: 0,
    totalRounds: 0,
    winCount: 0,
    lossCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 30;

  const loadBets = useCallback(
    async (pageNum = page, statusVal = statusFilter, query = search) => {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          page: String(pageNum),
          limit: String(limit),
          status: statusVal,
        });
        if (query.trim()) params.set("q", query.trim());
        const res = await fetch(`/api/bet-history?${params.toString()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (data?.success) {
          setBets(data.bets || []);
          if (data.summary) setSummary(data.summary);
          setTotal(Number(data.total || 0));
          setPage(pageNum);
        }
      } catch (err) {
        console.error("Failed to load bet history:", err);
      } finally {
        setLoading(false);
      }
    },
    [page, statusFilter, search]
  );

  useEffect(() => {
    loadBets(1, statusFilter, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleCleanForeignBets = async () => {
    try {
      setCleaning(true);
      const previewRes = await fetch("/api/bet-history?dryRun=1", {
        method: "DELETE",
      });
      const preview = await previewRes.json();
      if (!previewRes.ok || !preview.success) {
        toast.error(preview.error || "Failed to scan foreign bets");
        return;
      }

      if (!preview.foreignCount) {
        toast.success("No other-site bets found! Your bet history is clean.");
        return;
      }

      const ok = window.confirm(
        `Found ${preview.foreignCount} foreign bets from the other site (Total Bet: ৳${Number(
          preview.foreignBetSum || 0
        ).toLocaleString()}).\n\nYour own site bets (${preview.ownCount}) will be kept safe.\n\nDelete these ${preview.foreignCount} other-site bets?`
      );
      if (!ok) return;

      const delRes = await fetch("/api/bet-history", { method: "DELETE" });
      const delData = await delRes.json();
      if (delRes.ok && delData.success) {
        toast.success(
          `Cleaned ${delData.deletedCount} other-site bets! Remaining: ${delData.remainingCount}`
        );
        loadBets(1, statusFilter, search);
      } else {
        toast.error(delData.error || "Cleanup failed");
      }
    } catch {
      toast.error("Network error while cleaning foreign bets");
    } finally {
      setCleaning(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-amber-950/30 p-6 rounded-xl border border-amber-500/20">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-amber-400" />
            Casino &amp; Sports Bet History
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Real-time round-by-round player bets, multipliers, wins, and
            post-round wallet balances.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isSuperAdmin && (
            <Button
              onClick={handleCleanForeignBets}
              disabled={cleaning || loading}
              variant="outline"
              className="border-rose-500/40 text-rose-400 hover:bg-rose-500/10 font-semibold cursor-pointer"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {cleaning ? "Scanning..." : "Clean Other Site Bets"}
            </Button>
          )}
          <Button
            onClick={() => loadBets(page, statusFilter, search)}
            disabled={loading}
            className="bg-amber-500 hover:bg-amber-600 text-black font-semibold cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Refresh Bets
          </Button>
        </div>
      </div>

      <BetHistorySummaryCards summary={summary} />

      <BetHistoryTableCard
        bets={bets}
        loading={loading}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={() => loadBets(1, statusFilter, search)}
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={(nextPage) => loadBets(nextPage, statusFilter, search)}
      />
    </div>
  );
}
