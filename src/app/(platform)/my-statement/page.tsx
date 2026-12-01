"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ManualWithdrawModal } from "@/components/user/ManualWithdrawModal";
import {
  FileSpreadsheet,
  MinusCircle,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import type { StatementRecord, StatementSummary } from "./types";
import { StatementSummaryCards } from "./components/StatementSummaryCards";
import { StatementFiltersBar } from "./components/StatementFiltersBar";
import { StatementTable } from "./components/StatementTable";

const DEFAULT_SUMMARY: StatementSummary = {
  totalGiven: 0,
  totalManualGiven: 0,
  totalDepositGiven: 0,
  totalBonusGiven: 0,
  givenCount: 0,
  manualGivenCount: 0,
  depositGivenCount: 0,
  bonusGivenCount: 0,
  totalTaken: 0,
  totalManualTaken: 0,
  totalWithdrawTaken: 0,
  takenCount: 0,
  manualTakenCount: 0,
  withdrawTakenCount: 0,
  netDifference: 0,
};

export default function MyStatementPage() {
  const [records, setRecords] = useState<StatementRecord[]>([]);
  const [summary, setSummary] = useState<StatementSummary>(DEFAULT_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [totalFound, setTotalFound] = useState(0);

  const [filterType, setFilterType] = useState<string>("ALL");
  const [period, setPeriod] = useState<string>("ALL");
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined,
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;

  const [isManualWithdrawOpen, setIsManualWithdrawOpen] = useState(false);

  const fetchStatement = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        type: filterType,
        period,
        search,
        page: String(page),
        limit: String(limit),
      });
      if (dateRange.from) {
        params.set("from", dateRange.from.toISOString());
        params.set("to", (dateRange.to || dateRange.from).toISOString());
      }
      const res = await fetch(`/api/my-statement?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data?.success) {
        setRecords(data.records || []);
        setSummary(data.summary || DEFAULT_SUMMARY);
        setTotalFound(data.totalFound || 0);
      }
    } catch (err) {
      console.error("Failed to load statement:", err);
    } finally {
      setLoading(false);
    }
  }, [filterType, period, dateRange, search, page, limit]);

  useEffect(() => {
    fetchStatement();
  }, [fetchStatement]);

  const totalPages = Math.max(1, Math.ceil(totalFound / limit));

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600/20 via-indigo-600/15 to-emerald-600/20 border border-blue-500/30 p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Badge className="bg-blue-500 text-white font-bold uppercase text-[10px] px-2 py-0.5">
                  Admin Ledger
                </Badge>
                <Badge
                  variant="outline"
                  className="border-emerald-500/40 text-emerald-300 text-[10px] font-mono"
                >
                  Financial Audit Trail
                </Badge>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2.5">
                <FileSpreadsheet className="w-7 h-7 text-blue-400 shrink-0" />
                <span>My Statement</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-2xl">
                Complete record of all funds given to players (Deposits, Manual
                Recharges, Bonuses) and taken from players (Withdrawals, Manual
                Deductions).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link href="/recharge">
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 mr-1.5" />
                  Give Balance (+৳)
                </Button>
              </Link>
              <Button
                size="sm"
                onClick={() => setIsManualWithdrawOpen(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer"
              >
                <MinusCircle className="w-4 h-4 mr-1.5" />
                Take Balance (-৳)
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchStatement}
                className="border-gray-700 bg-gray-900/80 text-gray-200 hover:text-white text-xs cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            </div>
          </div>
        </div>

        <StatementSummaryCards summary={summary} />

        <StatementFiltersBar
          filterType={filterType}
          onFilterTypeChange={(val) => {
            setFilterType(val);
            setPage(1);
          }}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          dateRange={dateRange}
          onDateRangeChange={(range) => {
            setDateRange(range);
            setPage(1);
          }}
          isCalendarOpen={isCalendarOpen}
          onCalendarOpenChange={setIsCalendarOpen}
          period={period}
          onPeriodChange={(val) => {
            setPeriod(val);
            setDateRange({ from: undefined, to: undefined });
            setPage(1);
          }}
        />

        <StatementTable
          records={records}
          loading={loading}
          totalFound={totalFound}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </main>

      <ManualWithdrawModal
        open={isManualWithdrawOpen}
        onOpenChange={setIsManualWithdrawOpen}
        allowUserSearch={true}
        onSuccess={() => fetchStatement()}
      />
    </div>
  );
}
