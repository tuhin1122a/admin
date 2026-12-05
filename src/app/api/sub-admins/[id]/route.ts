/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  getAllAgentTopupRequests,
  getMasterAgentPaymentConfig,
  getSubAgentBalanceSummary,
} from "@/lib/subAgentWallet";
import { getOfficialWalletLogo } from "@/lib/walletLogos";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = (session.user as any)?.role;
    const currentId = session.user.id;
    const { id } = await context.params;

    if (currentRole === "SUBADMIN" && currentId !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const agent = await db.admin.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        agentCode: true,
        isActive: true,
        commissionRate: true,
        createdAt: true,
      },
    });

    if (!agent || agent.role !== "SUBADMIN") {
      return NextResponse.json(
        { error: "Sub-Agent not found" },
        { status: 404 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "https://rk444.site";

    const [
      balanceSummary,
      allTopupRequests,
      masterConfig,
      totalPlayersCount,
      players,
      deposits,
      withdraws,
      depositWallets,
      paymentWallets,
      depositAggByUser,
      withdrawAggByUser,
      manualNotifs,
    ] = await Promise.all([
      getSubAgentBalanceSummary(id),
      getAllAgentTopupRequests(),
      getMasterAgentPaymentConfig(),
      db.user.count({ where: { subAdminId: id } }),
      db.user.findMany({
        where: { subAdminId: id },
        select: {
          id: true,
          name: true,
          phone: true,
          playerId: true,
          isBanned: true,
          createdAt: true,
          wallet: { select: { balance: true, turnOver: true } },
          bettingRecord: { select: { totalBet: true, totalWin: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      db.deposit.findMany({
        where: { user: { subAdminId: id } },
        include: {
          user: {
            select: { id: true, name: true, phone: true, playerId: true },
          },
          wallet: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      db.withdraw.findMany({
        where: { user: { subAdminId: id } },
        include: {
          user: {
            select: { id: true, name: true, phone: true, playerId: true },
          },
          card: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      db.depositWallet.findMany({
        where: { subAdminId: id },
        orderBy: { id: "desc" },
      }),
      db.paymentWallet.findMany(),
      db.deposit
        .groupBy({
          by: ["userId"],
          where: { status: "APPROVED", user: { subAdminId: id } },
          _sum: { amount: true, bonus: true },
          _count: { id: true },
        })
        .catch(() => []),
      db.withdraw
        .groupBy({
          by: ["userId"],
          where: { status: "APPROVED", user: { subAdminId: id } },
          _sum: { amount: true },
          _count: { id: true },
        })
        .catch(() => []),
      db.notification
        .findMany({
          where: {
            user: { subAdminId: id },
            OR: [
              { title: "Balance Added" },
              { title: "Manual Withdrawal Processed" },
            ],
          },
          include: {
            user: {
              select: { id: true, name: true, phone: true, playerId: true },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 500,
        })
        .catch(() => []),
    ]);

    const pwMap = new Map(
      paymentWallets.map((pw) => [
        pw.id,
        {
          walletName: pw.walletName,
          walletLogo: getOfficialWalletLogo(pw.walletName, pw.walletLogo),
        },
      ])
    );

    // Per-user Deposit & Withdraw aggregation (including manual adjustments)
    const userGatewayDepMap = new Map<string, { amount: number; count: number }>();
    for (const row of depositAggByUser) {
      userGatewayDepMap.set(row.userId, {
        amount: Number(row._sum.amount ?? 0),
        count: row._count.id,
      });
    }

    const userGatewayWdMap = new Map<string, { amount: number; count: number }>();
    for (const row of withdrawAggByUser) {
      userGatewayWdMap.set(row.userId, {
        amount: Number(row._sum.amount ?? 0),
        count: row._count.id,
      });
    }

    const userManualDepMap = new Map<string, { amount: number; count: number }>();
    const userManualWdMap = new Map<string, { amount: number; count: number }>();
    const manualWithdrawIds = new Set<string>();
    const userTxRecords: any[] = [];

    for (const n of manualNotifs) {
      const meta = (n.metadata as Record<string, any>) || {};
      const mType = String(meta.type || "");
      const u = n.user || {
        id: n.userId,
        name: "Player",
        phone: "N/A",
        playerId: "N/A",
      };

      if (n.title === "Balance Added" || mType === "balance_added") {
        let amt = Number(meta.amount ?? 0);
        if (!amt || isNaN(amt)) {
          const match = (n.description || "").match(/([0-9]+(\.[0-9]+)?)/);
          if (match) amt = parseFloat(match[1]);
        }
        if (amt <= 0) continue;

        const prev = userManualDepMap.get(u.id) || { amount: 0, count: 0 };
        userManualDepMap.set(u.id, {
          amount: Number((prev.amount + amt).toFixed(2)),
          count: prev.count + 1,
        });

        userTxRecords.push({
          id: `manual-dep-${n.id}`,
          type: "MANUAL_DEPOSIT",
          label: "Manual Deposit",
          amount: amt,
          bonus: 0,
          status: "APPROVED",
          method: "Manual Balance Add",
          reference: "DIRECT-ADD",
          note: meta.note || n.description || "",
          adminName: meta.adminName || agent.name,
          user: u,
          createdAt: n.createdAt.toISOString(),
        });
      } else if (
        n.title === "Manual Withdrawal Processed" ||
        mType === "manual_withdraw"
      ) {
        const amt = Number(meta.amount ?? 0);
        if (meta.withdrawId) manualWithdrawIds.add(String(meta.withdrawId));
        if (amt <= 0) continue;

        const prev = userManualWdMap.get(u.id) || { amount: 0, count: 0 };
        userManualWdMap.set(u.id, {
          amount: Number((prev.amount + amt).toFixed(2)),
          count: prev.count + 1,
        });

        userTxRecords.push({
          id: `manual-wd-${n.id}`,
          type: "MANUAL_WITHDRAW",
          label: "Manual Withdraw",
          amount: amt,
          bonus: 0,
          status: "APPROVED",
          method: meta.walletName
            ? `${meta.walletName}${meta.walletNumber ? ` (${meta.walletNumber})` : ""}`
            : "Manual Deduct",
          reference: meta.withdrawId
            ? `MWD-${String(meta.withdrawId).slice(-6).toUpperCase()}`
            : "DIRECT-DEDUCT",
          note: meta.note || n.description || "",
          adminName: meta.adminName || agent.name,
          user: u,
          createdAt: n.createdAt.toISOString(),
        });
      }
    }

    const code = agent.agentCode || `AGT${agent.id.slice(-4).toUpperCase()}`;
    const topupRequests = allTopupRequests.filter((r) => r.subAdminId === id);

    const formattedDeposits = deposits.map((d) => {
      const pw = pwMap.get(d.wallet.paymentWalletId);
      const rec = {
        id: d.id,
        amount: Number(d.amount ?? 0),
        bonus: Number(d.bonus ?? 0),
        trxID: d.trxID || "",
        senderNumber: d.senderNumber || "",
        status: d.status,
        walletName: pw?.walletName || "Wallet",
        walletLogo: pw?.walletLogo || "",
        walletNumber: d.wallet.walletsNumber?.[0] || "",
        user: d.user,
        createdAt: d.createdAt,
      };
      userTxRecords.push({
        id: `dep-${d.id}`,
        type: "DEPOSIT",
        label: "Deposit",
        amount: rec.amount,
        bonus: rec.bonus,
        status: rec.status,
        method: `${rec.walletName}${rec.senderNumber ? ` (${rec.senderNumber})` : ""}`,
        reference: rec.trxID || "-",
        note: rec.walletNumber ? `To: ${rec.walletNumber}` : "",
        adminName: agent.name,
        user: d.user,
        createdAt: d.createdAt.toISOString(),
      });
      return rec;
    });

    const formattedWithdraws = withdraws.map((w) => {
      const walletName = w.card?.paymentWalletid
        ? pwMap.get(w.card.paymentWalletid)?.walletName || "Wallet"
        : "Wallet";
      const rec = {
        id: w.id,
        amount: Number(w.amount ?? 0),
        status: w.status,
        accountNumber: w.card?.walletNumber || "",
        walletName,
        user: w.user,
        createdAt: w.createdAt,
      };
      if (!manualWithdrawIds.has(w.id)) {
        userTxRecords.push({
          id: `wd-${w.id}`,
          type: "WITHDRAW",
          label: "Withdraw",
          amount: rec.amount,
          bonus: 0,
          status: rec.status,
          method: `${rec.walletName}${rec.accountNumber ? ` (${rec.accountNumber})` : ""}`,
          reference: `WD-${w.id.slice(-6).toUpperCase()}`,
          note: "",
          adminName: agent.name,
          user: w.user,
          createdAt: w.createdAt.toISOString(),
        });
      }
      return rec;
    });

    userTxRecords.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const formattedPlayers = players.map((p) => {
      const totalBet = Number(p.bettingRecord?.totalBet ?? 0);
      const totalWin = Number(p.bettingRecord?.totalWin ?? 0);
      const gwDep = userGatewayDepMap.get(p.id) || { amount: 0, count: 0 };
      const manDep = userManualDepMap.get(p.id) || { amount: 0, count: 0 };
      const gwWd = userGatewayWdMap.get(p.id) || { amount: 0, count: 0 };
      const manWd = userManualWdMap.get(p.id) || { amount: 0, count: 0 };

      const totalDeposit = Number((gwDep.amount + manDep.amount).toFixed(2));
      // Gateway withdraw agg already includes withdraw table rows created by manual withdraw if any;
      // use max(gwWd.amount, manWd.amount) when manual withdraw wrote to withdraw table, otherwise sum safely:
      const totalWithdraw = Number(gwWd.amount.toFixed(2));
      const netDepositWithdraw = Number(
        (totalDeposit - totalWithdraw).toFixed(2)
      );

      return {
        id: p.id,
        name: p.name || "Player",
        phone: p.phone,
        playerId: p.playerId,
        isBanned: p.isBanned,
        balance: Number(p.wallet?.balance ?? 0),
        turnOver: Number(p.wallet?.turnOver ?? 0),
        totalBet,
        totalWin,
        netLoss: Number((totalBet - totalWin).toFixed(2)),
        gatewayDeposit: gwDep.amount,
        manualDeposit: manDep.amount,
        totalDeposit,
        depositCount: gwDep.count + manDep.count,
        gatewayWithdraw: gwWd.amount,
        manualWithdraw: manWd.amount,
        totalWithdraw,
        withdrawCount: gwWd.count,
        netDepositWithdraw,
        createdAt: p.createdAt,
      };
    });

    const formattedBanking = depositWallets.map((dw) => {
      const pw = pwMap.get(dw.paymentWalletId);
      return {
        id: dw.id,
        walletName: pw?.walletName || "Wallet",
        walletLogo: pw?.walletLogo || "",
        numbers: dw.walletsNumber || [],
        minDeposit: Number(dw.minDeposit ?? 0),
        maximumDeposit: Number(dw.maximumDeposit ?? 0),
        isActive: dw.isActive,
      };
    });

    const totalPlayersWalletBalance = Number(
      formattedPlayers
        .reduce((s, p) => s + (p.isBanned ? 0 : p.balance), 0)
        .toFixed(2)
    );

    const pendingDepositsCount = formattedDeposits.filter(
      (d) => d.status === "PENDING"
    ).length;
    const pendingWithdrawsCount = formattedWithdraws.filter(
      (w) => w.status === "PENDING"
    ).length;

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.name,
        email: agent.email,
        phone: agent.phone || "",
        agentCode: code,
        isActive: agent.isActive,
        commissionRate: Number(agent.commissionRate ?? 0),
        referralLink: `${siteUrl.replace(/\/+$/, "")}/register?agent=${code}`,
        createdAt: agent.createdAt,
        playerCount: totalPlayersCount,
        customWalletsCount: formattedBanking.length,
        totalDeposits: balanceSummary.totalPlayerBaseDeposits,
        totalWithdraws: balanceSummary.totalReturnedFromWithdraws,
        netProfit: Number(
          (
            balanceSummary.totalPlayerBaseDeposits -
            balanceSummary.totalReturnedFromWithdraws
          ).toFixed(2)
        ),
        availableBalance: balanceSummary.availableBalance,
        allocatedCredit: balanceSummary.allocatedCredit,
        totalAllPlayerBonuses: balanceSummary.totalAllPlayerBonuses,
        totalPlayersWalletBalance,
        pendingDepositsCount,
        pendingWithdrawsCount,
      },
      balanceSummary,
      topupRequests,
      packages: masterConfig.packages,
      players: formattedPlayers,
      userTxRecords,
      deposits: formattedDeposits,
      withdraws: formattedWithdraws,
      bankingNumbers: formattedBanking,
    });
  } catch (error: any) {
    console.error("GET /api/sub-admins/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load sub-agent details" },
      { status: 500 }
    );
  }
}
