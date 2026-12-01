/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const groupByMonth = (data: any[]) => {
  const monthlySummary: Record<
    string,
    { date: string; deposits: number; withdraws: number; revenue: number }
  > = {};

  data.forEach((item) => {
    const date = parseISO(item.date);
    const month = format(date, "yyyy-MM");

    if (!monthlySummary[month]) {
      monthlySummary[month] = {
        date: `${month}-01`,
        deposits: 0,
        withdraws: 0,
        revenue: 0,
      };
    }

    monthlySummary[month].deposits += item.deposits;
    monthlySummary[month].withdraws += item.withdraws;
    monthlySummary[month].revenue += item.revenue;
  });

  return Object.values(monthlySummary);
};

const DepositWithdrawChart = ({
  data,
  filter,
}: {
  data: any[];
  filter: string;
}) => {
  const displayData = filter === "year" ? groupByMonth(data || []) : data || [];

  const totalDeposits = displayData.reduce((a, i) => a + (i.deposits || 0), 0);
  const totalWithdraws = displayData.reduce(
    (a, i) => a + (i.withdraws || 0),
    0
  );
  const totalRevenue = displayData.reduce((a, i) => a + (i.revenue || 0), 0);

  const formatLabel = (value: string) => {
    try {
      const date = parseISO(value);
      if (filter === "7days") return format(date, "EEE");
      if (filter === "lastMonth") return format(date, "dd MMM");
      if (filter === "year") return format(date, "MMM");
      return format(date, "dd MMM");
    } catch {
      return value;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
      {/* Left: Deposits vs Withdrawals Bar Chart */}
      <div className="p-3.5 bg-[#0c1220] rounded-[3px] border border-[#1e293b]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-white">
              CASHFLOW VOLUME (DEPOSITS VS WITHDRAWS)
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">
              Daily approved cashier inflow vs outflow ({filter})
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <span className="w-2.5 h-2.5 bg-emerald-500 inline-block rounded-[1px]" />
              Dep: ৳{Number(totalDeposits).toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-rose-400 font-bold">
              <span className="w-2.5 h-2.5 bg-rose-500 inline-block rounded-[1px]" />
              Wd: ৳{Number(totalWithdraws).toLocaleString()}
            </span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={displayData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
            <XAxis
              dataKey="date"
              tickFormatter={formatLabel}
              tick={{ fontSize: 10, fill: "#94a3b8" }}
            />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip
              labelFormatter={formatLabel}
              contentStyle={{
                background: "#070b14",
                border: "1px solid #1e293b",
                borderRadius: "3px",
                fontSize: "11px",
                fontFamily: "monospace",
              }}
            />
            <Bar
              dataKey="deposits"
              name="Deposits (৳)"
              fill="#10b981"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="withdraws"
              name="Withdraws (৳)"
              fill="#f43f5e"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Right: Net House Cash Revenue Area Chart */}
      <div className="p-3.5 bg-[#0c1220] rounded-[3px] border border-[#1e293b]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-xs font-mono font-extrabold uppercase tracking-wider text-white">
              NET HOUSE P&amp;L TREND (DEPOSIT − WITHDRAW)
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">
              Daily net operator cash margin ({filter})
            </p>
          </div>
          <span
            className={`text-xs font-mono font-black px-2 py-0.5 rounded-[2px] border ${
              totalRevenue >= 0
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-rose-500/15 text-rose-400 border-rose-500/30"
            }`}
          >
            Net: ৳{Number(totalRevenue).toLocaleString()}
          </span>
        </div>

        <ResponsiveContainer width="100%" height={240}>
          <AreaChart
            data={displayData}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
            <XAxis
              dataKey="date"
              tickFormatter={formatLabel}
              tick={{ fontSize: 10, fill: "#94a3b8" }}
            />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <Tooltip
              labelFormatter={formatLabel}
              contentStyle={{
                background: "#070b14",
                border: "1px solid #1e293b",
                borderRadius: "3px",
                fontSize: "11px",
                fontFamily: "monospace",
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Net P&L (৳)"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="url(#revGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DepositWithdrawChart;
