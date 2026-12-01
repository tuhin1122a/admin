import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";
import { getManualWithdrawIds } from "@/lib/manualAdjustments";
import { getBdtMonthRange, getCurrentBdtYearMonth } from "@/lib/bdtMonth";
import { fetchLivePulseAndFeeds } from "@/lib/dashboard/livePulse";
import { buildCashflowChart } from "@/lib/dashboard/cashflowChart";
import { fetchMonthlyLedger } from "@/lib/dashboard/monthlyLedger";
import { subDays } from "date-fns";
import { NextRequest, NextResponse } from "next/server";

const sumAmount = async (model: any, where?: any) => {
  const result = await model.aggregate({ _sum: { amount: true }, where });
  return Number(result._sum.amount ?? 0);
};

async function countPeriodStats(baseWhere: any, last7Days: Date, last30Days: Date, monthDateWhere: any) {
  const [l7, l30, sm, all] = await Promise.all([
    db.user.count({ where: { ...baseWhere, createdAt: { gte: last7Days } } }),
    db.user.count({ where: { ...baseWhere, createdAt: { gte: last30Days } } }),
    db.user.count({ where: { ...baseWhere, ...monthDateWhere } }),
    db.user.count({ where: baseWhere }),
  ]);
  return { last7Days: l7, last30Days: l30, selectedMonth: sm, allTime: all };
}

async function sumPeriodStats(model: any, baseWhere: any, last7Days: Date, last30Days: Date, monthDateWhere: any) {
  const [l7, l30, sm, all] = await Promise.all([
    sumAmount(model, { ...baseWhere, createdAt: { gte: last7Days } }),
    sumAmount(model, { ...baseWhere, createdAt: { gte: last30Days } }),
    sumAmount(model, { ...baseWhere, ...monthDateWhere }),
    sumAmount(model, baseWhere),
  ]);
  return { last7Days: l7, last30Days: l30, selectedMonth: sm, allTime: all };
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;
    if (currentRole !== "ADMIN" && currentRole !== "SUBADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const isSubAdmin = currentRole === "SUBADMIN";

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://rk444.site";

    let subAdminInfo: any = null;
    if (isSubAdmin && currentAdminId) {
      const [adminRecord, bankingCount, agentBalance] = await Promise.all([
        db.admin.findUnique({ where: { id: currentAdminId } }),
        db.depositWallet.count({ where: { subAdminId: currentAdminId } }),
        getSubAgentBalanceSummary(currentAdminId),
      ]);
      if (adminRecord) {
        const code = adminRecord.agentCode || `AGT${adminRecord.id.slice(-4).toUpperCase()}`;
        subAdminInfo = {
          isSubAdmin: true,
          agentCode: code,
          commissionRate: Number(adminRecord.commissionRate ?? 0),
          phone: adminRecord.phone || "",
          referralLink: `${siteUrl.replace(/\/+$/, "")}/register?agent=${code}`,
          commissionEarned: agentBalance.availableBalance,
          myBankingCount: bankingCount,
          ...agentBalance,
        };
      }
    }

    const manualWithdrawIds = await getManualWithdrawIds({
      subAdminId: isSubAdmin ? currentAdminId : null,
    });

    const baseUserWhere: any = isSubAdmin ? { subAdminId: currentAdminId } : {};
    const baseDepositWhere: any = isSubAdmin ? { user: { subAdminId: currentAdminId } } : {};
    const baseWithdrawWhere: any = {
      ...(isSubAdmin ? { user: { subAdminId: currentAdminId } } : {}),
      ...(manualWithdrawIds.length > 0 ? { id: { notIn: manualWithdrawIds } } : {}),
    };
    const baseBetWhere: any = isSubAdmin ? { user: { subAdminId: currentAdminId } } : {};

    const { searchParams } = new URL(req.url);
    const startDateParam = searchParams.get("startDate");
    const endDateParam = searchParams.get("endDate");
    const monthParam = (searchParams.get("month") || "").trim();
    const paymentFilter = searchParams.get("payment-filter") || "selectedMonth";
    const year = searchParams.get("year");

    const now = new Date();
    const currentBdtYm = getCurrentBdtYearMonth(now);
    const isAllTimeMonth = monthParam.toUpperCase() === "ALL";
    const monthRange = isAllTimeMonth ? null : getBdtMonthRange(monthParam || currentBdtYm);

    const selectedMonthMeta = isAllTimeMonth
      ? { month: "ALL", label: "All Time (Lifetime)", shortLabel: "All Time", isCurrentMonth: false, isAllTime: true }
      : { month: monthRange!.yearMonth, label: monthRange!.label, shortLabel: monthRange!.shortLabel, isCurrentMonth: monthRange!.yearMonth === currentBdtYm, isAllTime: false };

    const monthDateWhere = monthRange ? { createdAt: { gte: monthRange.start, lte: monthRange.end } } : {};
    const last7Days = subDays(now, 7);
    const last30Days = subDays(now, 30);

    const walletWhere: any = isSubAdmin
      ? { user: { subAdminId: currentAdminId, isBanned: false } }
      : { OR: [{ user: { isBanned: false } }, { user: null }] };

    const [
      totalUsers,
      activeUsers,
      bannedUsers,
      totalRevenue,
      payoutsIssued,
      pendingWithdrawals,
      walletAgg,
      recentTransactions,
      pulseResult,
      chartResult,
      monthlyLedger,
    ] = await Promise.all([
      countPeriodStats(baseUserWhere, last7Days, last30Days, monthDateWhere),
      countPeriodStats({ ...baseUserWhere, isBanned: false }, last7Days, last30Days, monthDateWhere),
      countPeriodStats({ ...baseUserWhere, isBanned: true }, last7Days, last30Days, monthDateWhere),
      sumPeriodStats(db.deposit, { ...baseDepositWhere, status: "APPROVED" }, last7Days, last30Days, monthDateWhere),
      sumPeriodStats(db.withdraw, { ...baseWithdrawWhere, status: "APPROVED" }, last7Days, last30Days, monthDateWhere),
      sumPeriodStats(db.withdraw, { ...baseWithdrawWhere, status: "PENDING" }, last7Days, last30Days, monthDateWhere),
      db.wallet.aggregate({ where: walletWhere, _sum: { balance: true } }),
      db.deposit.findMany({ where: baseDepositWhere, orderBy: { createdAt: "desc" }, take: 7, include: { user: true } }),
      fetchLivePulseAndFeeds({ now, last7Days, monthDateWhere, baseDepositWhere, baseWithdrawWhere, baseBetWhere }),
      buildCashflowChart({ paymentFilter, year, monthRange, baseDepositWhere, baseWithdrawWhere }),
      fetchMonthlyLedger({ now, isSubAdmin, currentAdminId }),
    ]);

    const netAdminBalance = {
      last7Days: totalRevenue.last7Days - payoutsIssued.last7Days,
      last30Days: totalRevenue.last30Days - payoutsIssued.last30Days,
      selectedMonth: totalRevenue.selectedMonth - payoutsIssued.selectedMonth,
      allTime: totalRevenue.allTime - payoutsIssued.allTime,
    };

    let filteredData = undefined;
    if (startDateParam && endDateParam) {
      const startDate = new Date(startDateParam);
      const endDate = new Date(endDateParam);
      const [tu, au, bu, tr, pi, pw] = await Promise.all([
        db.user.count({ where: { ...baseUserWhere, createdAt: { gte: startDate, lte: endDate } } }),
        db.user.count({ where: { ...baseUserWhere, createdAt: { gte: startDate, lte: endDate }, isBanned: false } }),
        db.user.count({ where: { ...baseUserWhere, createdAt: { gte: startDate, lte: endDate }, isBanned: true } }),
        sumAmount(db.deposit, { ...baseDepositWhere, createdAt: { gte: startDate, lte: endDate }, status: "APPROVED" }),
        sumAmount(db.withdraw, { ...baseWithdrawWhere, createdAt: { gte: startDate, lte: endDate }, status: "APPROVED" }),
        sumAmount(db.withdraw, { ...baseWithdrawWhere, createdAt: { gte: startDate, lte: endDate }, status: "PENDING" }),
      ]);
      filteredData = { totalUsers: tu, activeUsers: au, bannedUsers: bu, totalRevenue: tr, payoutsIssued: pi, pendingWithdrawals: pw, successDeposits: tr };
    }

    return NextResponse.json({
      totalUsers,
      activeUsers,
      bannedUsers,
      totalRevenue,
      payoutsIssued,
      pendingWithdrawals,
      successDeposits: totalRevenue,
      totalUserWalletBalance: Number(walletAgg._sum.balance ?? 0),
      netAdminBalance,
      subAdminInfo,
      ...pulseResult,
      recentTransactions,
      selectedMonthMeta,
      monthlyLedger,
      ...chartResult,
      filteredData,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}
