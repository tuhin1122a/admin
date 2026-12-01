"use client";
import React, { useMemo, useState } from "react";
import * as echarts from "echarts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { sampleDeposits as deposits } from "./statisticsSampleData";

const PERIOD_LABELS: Record<string, string> = {
  today: "Today",
  week: "This Week",
  month: "This Month",
  year: "This Year",
};

const Statistics: React.FC = () => {
  const [statsDateFilter, setStatsDateFilter] = useState<string>("today");

  const stats = useMemo(
    () => ({
      totalRequests: deposits.length,
      approved: deposits.filter((d) => d.status === "approved").length,
      rejected: deposits.filter((d) => d.status === "rejected").length,
      pending: deposits.filter((d) => d.status === "pending").length,
    }),
    []
  );

  React.useEffect(() => {
    const chartDom = document.getElementById("deposits-chart");
    if (!chartDom) return;

    const myChart = echarts.init(chartDom);
    myChart.setOption({
      animation: false,
      tooltip: { trigger: "item" },
      legend: { top: "5%", left: "center" },
      series: [
        {
          name: "Deposits Status",
          type: "pie",
          radius: ["40%", "70%"],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 10, borderColor: "#fff", borderWidth: 2 },
          label: { show: false, position: "center" },
          emphasis: {
            label: { show: true, fontSize: 16, fontWeight: "bold" },
          },
          labelLine: { show: false },
          data: [
            {
              value: stats.approved,
              name: "Approved",
              itemStyle: { color: "#10b981" },
            },
            {
              value: stats.rejected,
              name: "Rejected",
              itemStyle: { color: "#ef4444" },
            },
            {
              value: stats.pending,
              name: "Pending",
              itemStyle: { color: "#f59e0b" },
            },
          ],
        },
      ],
    });
    return () => myChart.dispose();
  }, [stats]);

  const periodLabel = PERIOD_LABELS[statsDateFilter] || "This Year";

  const cards = [
    {
      title: "Total Deposits",
      value: stats.totalRequests,
      valueClass: "",
      trendClass: "text-green-500",
      icon: "fa-arrow-up",
      pct: "12%",
      hasMenu: true,
    },
    {
      title: "Approved Deposits",
      value: stats.approved,
      valueClass: "text-green-600",
      trendClass: "text-green-500",
      icon: "fa-arrow-up",
      pct: "8%",
    },
    {
      title: "Rejected Deposits",
      value: stats.rejected,
      valueClass: "text-red-600",
      trendClass: "text-red-500",
      icon: "fa-arrow-down",
      pct: "3%",
    },
    {
      title: "Pending Deposits",
      value: stats.pending,
      valueClass: "text-yellow-500",
      trendClass: "text-yellow-500",
      icon: "fa-minus",
      pct: "0%",
    },
  ];

  const rateBars = [
    {
      label: "Approval Rate",
      pct: Math.round((stats.approved / stats.totalRequests) * 100),
      textClass: "text-green-600",
      barClass: "bg-green-600",
    },
    {
      label: "Rejection Rate",
      pct: Math.round((stats.rejected / stats.totalRequests) * 100),
      textClass: "text-red-600",
      barClass: "bg-red-600",
    },
    {
      label: "Pending Rate",
      pct: Math.round((stats.pending / stats.totalRequests) * 100),
      textClass: "text-yellow-500",
      barClass: "bg-yellow-500",
    },
  ];

  const avgAmount = (
    deposits.reduce((sum, deposit) => sum + deposit.amount, 0) / deposits.length
  ).toFixed(2);

  return (
    <div>
      <header className="shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Deposits Management</h1>
            <div className="flex space-x-4">
              <Button
                variant="outline"
                className="!rounded-button whitespace-nowrap cursor-pointer"
              >
                <i className="fas fa-download mr-2"></i>
                Export Data
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white !rounded-button whitespace-nowrap cursor-pointer">
                <i className="fas fa-sync-alt mr-2"></i>
                Refresh Data
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cards.map((c) => (
            <Card key={c.title}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-medium text-gray-500">
                    {c.title}
                  </CardTitle>
                  {c.hasMenu ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 !rounded-button whitespace-nowrap cursor-pointer"
                        >
                          <i className="fas fa-ellipsis-v"></i>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {Object.entries(PERIOD_LABELS).map(([key, label]) => (
                          <DropdownMenuItem
                            key={key}
                            onClick={() => setStatsDateFilter(key)}
                          >
                            {label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 !rounded-button whitespace-nowrap cursor-pointer"
                    >
                      <i className="fas fa-ellipsis-v"></i>
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline">
                  <div className={`text-3xl font-bold ${c.valueClass}`}>
                    {c.value}
                  </div>
                  <div className={`ml-2 text-sm font-medium ${c.trendClass}`}>
                    <i className={`fas ${c.icon} mr-1`}></i>
                    {c.pct}
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">{periodLabel}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Deposits Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div id="deposits-chart" className="h-80"></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {rateBars.map((bar) => (
                <div key={bar.label} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{bar.label}</span>
                    <span className={`font-bold ${bar.textClass}`}>
                      {bar.pct}%
                    </span>
                  </div>
                  <div className="w-full rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full ${bar.barClass}`}
                      style={{ width: `${bar.pct}%` }}
                    ></div>
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t border-gray-200 mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Amount</span>
                  <span className="font-bold">${avgAmount}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Statistics;
