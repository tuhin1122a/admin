import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { getManualWithdrawIds } from "@/lib/manualAdjustments";
import { fetchUserBonusAndAudit } from "@/lib/userProfile/bonusAndAudit";
import { fetchUserGamingDetails } from "@/lib/userProfile/gamingDetails";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const currentRole = (session.user as any)?.role || "ADMIN";
    const currentAdminId = session.user.id;
    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      include: {
        wallet: true,
        bettingRecord: true,
        subAdmin: { select: { id: true, name: true, agentCode: true, phone: true } },
        cardContainer: { include: { cards: { orderBy: { createdAt: "desc" } } } },
        invitedBy: { include: { user: { select: { id: true, playerId: true, phone: true, name: true } } } },
        Invitation: { include: { referredUsers: { select: { id: true, playerId: true, phone: true, name: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 50 } } },
      },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (currentRole === "SUBADMIN" && user.subAdminId !== currentAdminId) {
      return NextResponse.json({ error: "Forbidden: You can only view your own assigned players" }, { status: 403 });
    }
    if (user.isBanned && user.wallet) (user.wallet as any).balance = 0 as any;

    const [paymentWallets, manualWithdrawIds] = await Promise.all([
      db.paymentWallet.findMany().catch(() => []),
      getManualWithdrawIds({ userId: user.id }),
    ]);
    const pwMap = new Map(paymentWallets.map((pw) => [pw.id, pw.walletName]));
    const manualWithdrawIdSet = new Set(manualWithdrawIds);
    const gatewayWithdrawExclude = manualWithdrawIds.length > 0 ? { id: { notIn: manualWithdrawIds } } : {};

    const [depositAgg, withdrawAgg, approvedDepositsWithBonus, lastDepositRow, lastWithdrawRow, pendingDepositsCount, pendingWithdrawsCount, deposits, withdraws, manualAddNotifs] = await Promise.all([
      db.deposit.aggregate({ where: { userId: user.id, status: "APPROVED" }, _sum: { amount: true, bonus: true }, _count: { id: true } }).catch(() => ({ _sum: { amount: null, bonus: null }, _count: { id: 0 } })),
      db.withdraw.aggregate({ where: { userId: user.id, status: "APPROVED", ...gatewayWithdrawExclude }, _sum: { amount: true }, _count: { id: true } }).catch(() => ({ _sum: { amount: null }, _count: { id: 0 } })),
      db.deposit.count({ where: { userId: user.id, status: "APPROVED", bonus: { gt: 0 } } }).catch(() => 0),
      db.deposit.findFirst({ where: { userId: user.id, status: "APPROVED" }, select: { amount: true, createdAt: true }, orderBy: { createdAt: "desc" } }).catch(() => null),
      db.withdraw.findFirst({ where: { userId: user.id, status: "APPROVED", ...gatewayWithdrawExclude }, select: { amount: true, createdAt: true }, orderBy: { createdAt: "desc" } }).catch(() => null),
      db.deposit.count({ where: { userId: user.id, status: "PENDING" } }).catch(() => 0),
      db.withdraw.count({ where: { userId: user.id, status: "PENDING", ...gatewayWithdrawExclude } }).catch(() => 0),
      db.deposit.findMany({ where: { userId: user.id }, include: { wallet: true }, orderBy: { createdAt: "desc" }, take: 30 }).catch(() => []),
      db.withdraw.findMany({ where: { userId: user.id }, include: { card: true }, orderBy: { createdAt: "desc" }, take: 30 }).catch(() => []),
      db.notification.findMany({
        where: {
          userId: user.id,
          OR: [{ title: "Balance Added" }, { metadata: { path: ["type"], equals: "balance_added" } }],
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }).catch(() => []),
    ]);

    const totalDeposits = Number(depositAgg._sum.amount ?? 0);
    const totalWithdraws = Number(withdrawAgg._sum.amount ?? 0);
    const totalBet = Number(user.bettingRecord?.totalBet ?? 0);
    const totalWin = Number(user.bettingRecord?.totalWin ?? 0);
    const totalLoss = Math.max(0, totalBet - totalWin);
    const winRate = totalBet > 0 ? Number(((totalWin / totalBet) * 100).toFixed(2)) : 0;

    const latestTransactions = [
      ...(deposits || []).map((d: any) => ({
        id: d.id, amount: Number(d.amount ?? 0), bonus: Number(d.bonus ?? 0), type: "deposit", isManual: false, status: d.status,
        trxID: d.trxID || null, senderNumber: d.senderNumber || null, walletNumber: d.walletNumber || null,
        walletName: d.wallet?.paymentWalletId ? pwMap.get(d.wallet.paymentWalletId) || "E-Wallet" : "E-Wallet", createdAt: d.createdAt,
      })),
      ...(manualAddNotifs || []).map((n: any) => {
        const meta = (n.metadata as Record<string, any>) || {};
        return {
          id: `manual-${n.id}`, amount: Number(meta.amount ?? 0), bonus: 0, type: "deposit", isManual: true, status: "APPROVED",
          trxID: meta.note || "Manual Add", senderNumber: user.phone || null, walletNumber: null,
          walletName: "Manual", createdAt: n.createdAt,
        };
      }),
      ...(withdraws || []).map((w: any) => ({
        id: w.id, amount: Number(w.amount ?? 0), bonus: 0, type: "withdraw", isManual: manualWithdrawIdSet.has(w.id), status: w.status,
        trxID: null, senderNumber: null, walletNumber: w.card?.walletNumber || null,
        walletName: w.card?.paymentWalletid ? pwMap.get(w.card.paymentWalletid) || "E-Wallet" : "E-Wallet", createdAt: w.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 50);

    const [{ bonusBreakdown, balanceAudit }, gaming] = await Promise.all([
      fetchUserBonusAndAudit({
        userId: user.id,
        isBanned: user.isBanned,
        walletBalance: Number(user.wallet?.balance ?? 0),
        turnOver: Number(user.wallet?.turnOver ?? 0),
        totalDeposits,
        totalDepositBonus: Number(depositAgg._sum.bonus ?? 0),
        approvedDepositsWithBonus,
        totalWithdraws,
        totalBet,
        totalWin,
      }),
      fetchUserGamingDetails({ userId: user.id, playerId: user.playerId, phone: user.phone }),
    ]);

    const boundCards = {
      hasTransactionPin: Boolean(user.withdrawPassword || user.cardContainer?.password),
      ownerName: user.cardContainer?.ownerName || null,
      cards: (user.cardContainer?.cards || []).map((c: any) => ({
        id: c.id, walletNumber: c.walletNumber, cardNumber: c.cardNumber, paymentWalletId: c.paymentWalletid,
        walletName: pwMap.get(c.paymentWalletid) || "E-Wallet", isActive: Boolean(c.isActive),
        createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
      })),
    };

    const referrer = user.invitedBy?.user ? { id: user.invitedBy.user.id, playerId: user.invitedBy.user.playerId, phone: user.invitedBy.user.phone, name: user.invitedBy.user.name } : null;
    const referredUsers = (user.Invitation?.referredUsers || []).map((ru: any) => ({
      id: ru.id, playerId: ru.playerId, phone: ru.phone, name: ru.name,
      createdAt: ru.createdAt ? new Date(ru.createdAt).toISOString() : new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      currentRole,
      user,
      referrer,
      referredUsers,
      boundCards,
      financialOverview: {
        totalDeposits, totalWithdraws,
        lastDeposits: Number(lastDepositRow?.amount ?? 0),
        lastDepositAt: lastDepositRow?.createdAt ? lastDepositRow.createdAt.toISOString() : null,
        lastWithdraws: Number(lastWithdrawRow?.amount ?? 0),
        lastWithdrawAt: lastWithdrawRow?.createdAt ? lastWithdrawRow.createdAt.toISOString() : null,
        approvedDepositsCount: Number(depositAgg._count.id ?? 0),
        approvedWithdrawsCount: Number(withdrawAgg._count.id ?? 0),
        pendingDepositsCount, pendingWithdrawsCount,
      },
      bettingStatistics: { totalBet, totalWin, totalLosss: totalLoss, winRate },
      bonusBreakdown,
      balanceAudit,
      ...gaming,
      latestTransactions,
    });
  } catch (error: any) {
    console.error("CRITICAL ERROR in GET /api/users/[id]:", error);
    return NextResponse.json({ error: error?.message || INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};

export const PUT = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const currentRole = (session.user as any)?.role;
    const targetUser = await db.user.findUnique({ where: { id }, include: { cardContainer: true } });
    if (!targetUser) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (currentRole === "SUBADMIN" && targetUser.subAdminId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You can only manage your own assigned players" }, { status: 403 });
    }

    const { signinBonus, turnOver, action, cardId, walletNumber } = await req.json();
    if (typeof signinBonus === "boolean") {
      return NextResponse.json({ success: true, wallet: await db.wallet.update({ where: { userId: id }, data: { signinBonus } }) });
    }
    if (typeof turnOver === "number" && !isNaN(turnOver) && turnOver >= 0) {
      return NextResponse.json({ success: true, wallet: await db.wallet.update({ where: { userId: id }, data: { turnOver } }) });
    }

    if ((action === "UPDATE_CARD" || action === "DELETE_CARD") && cardId) {
      const card = await db.card.findFirst({ where: { id: String(cardId), containerId: targetUser.cardContainer?.id || "__none__" } });
      if (!card) return NextResponse.json({ error: "Bound withdrawal card not found for this player" }, { status: 404 });

      if (action === "UPDATE_CARD" && walletNumber) {
        const cleaned = String(walletNumber).trim();
        if (cleaned.length < 10) return NextResponse.json({ error: "Please enter a valid 11-digit wallet number" }, { status: 400 });
        return NextResponse.json({ success: true, card: await db.card.update({ where: { id: card.id }, data: { walletNumber: cleaned } }) });
      }
      if (action === "DELETE_CARD") {
        if ((await db.withdraw.count({ where: { cardId: card.id, status: "PENDING" } })) > 0) {
          return NextResponse.json({ error: "This wallet has a PENDING withdrawal request. Reject or approve it first." }, { status: 400 });
        }
        await db.withdraw.deleteMany({ where: { cardId: card.id } });
        await db.card.delete({ where: { id: card.id } });
        return NextResponse.json({ success: true });
      }
    }

    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  } catch (error: any) {
    console.error("PUT /api/users/[id] error:", error);
    return NextResponse.json({ error: error?.message || INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
