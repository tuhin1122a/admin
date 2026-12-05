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
        take: 100,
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
        take: 100,
      }),
      db.depositWallet.findMany({
        where: { subAdminId: id },
        orderBy: { id: "desc" },
      }),
      db.paymentWallet.findMany(),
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

    const code = agent.agentCode || `AGT${agent.id.slice(-4).toUpperCase()}`;
    const topupRequests = allTopupRequests.filter((r) => r.subAdminId === id);

    const formattedPlayers = players.map((p) => {
      const totalBet = Number(p.bettingRecord?.totalBet ?? 0);
      const totalWin = Number(p.bettingRecord?.totalWin ?? 0);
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
        createdAt: p.createdAt,
      };
    });

    const formattedDeposits = deposits.map((d) => {
      const pw = pwMap.get(d.wallet.paymentWalletId);
      return {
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
    });

    const formattedWithdraws = withdraws.map((w) => ({
      id: w.id,
      amount: Number(w.amount ?? 0),
      status: w.status,
      accountNumber: w.card?.walletNumber || "",
      walletName: w.card?.paymentWalletid
        ? pwMap.get(w.card.paymentWalletid)?.walletName || "Wallet"
        : "Wallet",
      user: w.user,
      createdAt: w.createdAt,
    }));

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
