/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import { useFetchDashboardQuery } from "@/lib/features/dashboardApiSlice";
import Statistics from "@/components/home/statistics";
import CookieLoader from "@/components/loaders/cookie-loader";
import DepositWithdrowChart from "@/components/home/dp-wp-chart";
import SoftApiStatusBanner from "@/components/home/softapi-status-banner";
import SubAdminHeader from "@/components/home/sub-admin-header";
import AgentPayDownloadBanner from "@/components/home/agent-pay-download-banner";
import MonthlyLedgerTable from "@/components/home/MonthlyLedgerTable";
import { DashboardCommandBar } from "@/components/home/DashboardCommandBar";
import { LiveFeedsRow } from "@/components/home/LiveFeedsRow";
import { getCurrentBdtYearMonth, getRecentBdtMonths } from "@/lib/bdtMonth";

const App: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentBdtYearMonth()
  );
  const [paymentChartFilter, setPaymentChartFilter] = useState("selectedMonth");
  const monthOptions = getRecentBdtMonths(12);

  const handleSelectMonth = (nextMonth: string) => {
    setSelectedMonth(nextMonth);
    setPaymentChartFilter(nextMonth === "ALL" ? "all" : "selectedMonth");
  };

  const { data, isLoading, isFetching, refetch } = useFetchDashboardQuery({
    startDate: "",
    endDate: "",
    paymentFilter: paymentChartFilter,
    month: selectedMonth,
  });

  if (!data || isLoading) {
    return (
      <div className="flex w-full h-[80vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  const isSubAdmin = Boolean(data?.subAdminInfo?.isSubAdmin);
  const pulse = data?.livePulse;

  return (
    <div className="space-y-4 pb-10">
      <DashboardCommandBar
        isSubAdmin={isSubAdmin}
        agentCode={data.subAdminInfo?.agentCode}
        pulse={pulse}
        isFetching={isFetching}
        onRefetch={() => refetch()}
        selectedMonth={selectedMonth}
        selectedMonthMeta={data?.selectedMonthMeta}
        monthOptions={monthOptions}
        onSelectMonth={handleSelectMonth}
      />

      {isSubAdmin && data?.subAdminInfo ? (
        <SubAdminHeader info={data.subAdminInfo} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <SoftApiStatusBanner />
          <AgentPayDownloadBanner />
        </div>
      )}

      <Statistics
        totalUsers={data?.totalUsers}
        activeUsers={data?.activeUsers}
        bannedUsers={data?.bannedUsers}
        payoutsIssued={data?.payoutsIssued}
        pendingWithdrawals={data?.pendingWithdrawals}
        successDeposits={data?.successDeposits}
        totalRevenue={data?.totalRevenue}
        netAdminBalance={data?.netAdminBalance}
        totalUserWalletBalance={data?.totalUserWalletBalance}
        subAdminInfo={data?.subAdminInfo}
        livePulse={pulse}
        selectedMonthMeta={data?.selectedMonthMeta}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0c1220] border border-[#1e293b] px-3.5 py-2 rounded-[3px]">
          <span className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <i className="fa-solid fa-chart-column text-amber-400" />
            CASHIER &amp; P&amp;L ANALYTICS
          </span>
          <div className="flex items-center gap-1 bg-[#070b14] p-0.5 border border-[#1e293b] rounded-[2px]">
            {[
              {
                id: "selectedMonth",
                label:
                  data?.selectedMonthMeta?.shortLabel?.toUpperCase() ||
                  "THIS MONTH",
              },
              { id: "7days", label: "7 DAYS" },
              { id: "lastMonth", label: "30 DAYS" },
              { id: "all", label: "ALL TIME" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPaymentChartFilter(f.id)}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-[2px] cursor-pointer ${
                  paymentChartFilter === f.id
                    ? "bg-amber-500 text-black"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <DepositWithdrowChart
          data={data.depositWithdraw.data}
          filter={data.depositWithdraw.filter}
        />
      </div>

      <LiveFeedsRow
        recentBets={data?.recentBets || []}
        topGames={data?.topGames || []}
        recentCashier={data?.recentCashier || []}
      />

      {data?.monthlyLedger && (
        <MonthlyLedgerTable
          ledger={data.monthlyLedger}
          selectedMonth={selectedMonth}
          onSelectMonth={handleSelectMonth}
        />
      )}
    </div>
  );
};

export default App;
