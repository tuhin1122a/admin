import { db } from "@/lib/db";
import { toBdtDateStr } from "@/lib/bdtMonth";
import { endOfYear, startOfYear, subDays } from "date-fns";

export async function buildCashflowChart(options: {
  paymentFilter: string;
  year: string | null;
  monthRange: { yearMonth: string; start: Date; end: Date; daysInMonth: number } | null;
  baseDepositWhere: any;
  baseWithdrawWhere: any;
}) {
  const { paymentFilter, year, monthRange, baseDepositWhere, baseWithdrawWhere } = options;

  let fromDate: Date = new Date(0);
  let toDate: Date = new Date();

  if (paymentFilter === "selectedMonth" && monthRange) {
    fromDate = monthRange.start;
    toDate = monthRange.end;
  } else if (paymentFilter === "7days") {
    fromDate = subDays(toDate, 6);
  } else if (paymentFilter === "lastMonth") {
    toDate = subDays(new Date(), 1);
    fromDate = subDays(toDate, 29);
  } else if (paymentFilter === "year" && year) {
    fromDate = startOfYear(new Date(parseInt(year), 0));
    toDate = endOfYear(fromDate);
  }

  const [deposits, withdraws] = await Promise.all([
    db.deposit.findMany({
      where: {
        ...baseDepositWhere,
        status: "APPROVED",
        createdAt: { gte: fromDate, lte: toDate },
      },
      select: { amount: true, createdAt: true },
    }),
    db.withdraw.findMany({
      where: {
        ...baseWithdrawWhere,
        status: "APPROVED",
        createdAt: { gte: fromDate, lte: toDate },
      },
      select: { amount: true, createdAt: true },
    }),
  ]);

  let totalDeposits = 0;
  let totalWithdraws = 0;
  const depositByBdtDate = new Map<string, number>();
  const withdrawByBdtDate = new Map<string, number>();

  for (const d of deposits) {
    const amt = Number(d.amount ?? 0);
    totalDeposits += amt;
    const key = toBdtDateStr(d.createdAt);
    depositByBdtDate.set(key, (depositByBdtDate.get(key) ?? 0) + amt);
  }

  for (const w of withdraws) {
    const amt = Number(w.amount ?? 0);
    totalWithdraws += amt;
    const key = toBdtDateStr(w.createdAt);
    withdrawByBdtDate.set(key, (withdrawByBdtDate.get(key) ?? 0) + amt);
  }

  const dayCount =
    paymentFilter === "selectedMonth" && monthRange
      ? monthRange.daysInMonth
      : paymentFilter === "7days"
      ? 7
      : paymentFilter === "lastMonth"
      ? 30
      : paymentFilter === "year" && year
      ? 365
      : 0;

  const allDatesSet = new Set<string>([
    ...depositByBdtDate.keys(),
    ...withdrawByBdtDate.keys(),
  ]);

  const datesToUse =
    paymentFilter === "all" || (paymentFilter === "selectedMonth" && !monthRange)
      ? Array.from(allDatesSet).sort()
      : paymentFilter === "selectedMonth" && monthRange
      ? Array.from({ length: monthRange.daysInMonth }, (_, i) =>
          `${monthRange.yearMonth}-${String(i + 1).padStart(2, "0")}`
        )
      : Array.from({ length: dayCount }, (_, i) =>
          toBdtDateStr(subDays(toDate, dayCount - 1 - i))
        );

  const days = datesToUse.map((dateStr) => {
    const depositTotal = Number((depositByBdtDate.get(dateStr) ?? 0).toFixed(2));
    const withdrawTotal = Number((withdrawByBdtDate.get(dateStr) ?? 0).toFixed(2));
    return {
      date: dateStr,
      deposits: depositTotal,
      withdraws: withdrawTotal,
      revenue: Number((depositTotal - withdrawTotal).toFixed(2)),
    };
  });

  return {
    depositWithdraw: {
      filter: paymentFilter,
      from: fromDate,
      to: toDate,
      data: days,
    },
    revenue: totalDeposits - totalWithdraws,
  };
}
