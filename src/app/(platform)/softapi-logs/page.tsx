/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, Terminal } from "lucide-react";
import { SoftApiSummaryAndFilters } from "./components/SoftApiSummaryAndFilters";
import { SoftApiLogsTable } from "./components/SoftApiLogsTable";
import { SoftApiPayloadModal } from "./components/SoftApiPayloadModal";

export default function SoftApiLogsPage() {
  const [filter, setFilter] = useState({
    type: "ALL",
    search: "",
    page: 1,
    limit: 25,
  });

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const fetchLogs = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setLoading(true);
        const qs = new URLSearchParams({
          type: filter.type,
          search: filter.search,
          page: String(filter.page),
          limit: String(filter.limit),
        });
        const res = await fetch(`/api/softapi/logs?${qs.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (json?.success) setData(json);
      } catch (err) {
        console.error("Failed to fetch SoftAPI logs:", err);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => fetchLogs(true), 10000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchLogs]);

  const handleChangeFilter = (name: string, value: any) => {
    setFilter((prev) => ({
      ...prev,
      [name]: value,
      page: name === "page" ? Number(value) : 1,
    }));
  };

  const logs: any[] = data?.logs || [];
  const totalFound = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalFound / filter.limit));

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Terminal className="w-6 h-6 text-emerald-400" />
              <span>SoftAPI Live Response &amp; Callback Logs</span>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {totalFound} Logs
              </Badge>
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Real-time decrypted SoftAPI requests, settle callbacks, game
              launch responses, and 9Wicket wallet transfers.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAutoRefresh((v) => !v)}
              className={`border-gray-700 text-xs cursor-pointer ${
                autoRefresh
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                  : "bg-gray-900 text-gray-400"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full mr-1.5 ${
                  autoRefresh ? "bg-emerald-400 animate-ping" : "bg-gray-500"
                }`}
              />
              {autoRefresh ? "Live Auto-Sync (10s)" : "Auto-Sync Off"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => fetchLogs()}
              className="border-gray-700 bg-gray-900 text-gray-200 hover:text-white cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Now
            </Button>
          </div>
        </div>

        <SoftApiSummaryAndFilters
          summary={data?.summary}
          filter={filter}
          onFilterChange={handleChangeFilter}
        />

        <SoftApiLogsTable
          logs={logs}
          loading={loading}
          hasData={Boolean(data)}
          totalFound={totalFound}
          page={filter.page}
          totalPages={totalPages}
          onPageChange={(nextPage) => handleChangeFilter("page", nextPage)}
          onSelectLog={setSelectedLog}
        />
      </main>

      <SoftApiPayloadModal
        selectedLog={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
