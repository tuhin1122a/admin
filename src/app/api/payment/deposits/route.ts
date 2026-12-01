import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import {
  approveDepositTransaction,
  buildDepositWhere,
} from "@/lib/payment/depositService";
import { DepositApprovalInput } from "@/type/payment";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  const currentRole = (session?.user as any)?.role;
  const currentAdminId = session?.user?.id;

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "10");
  const page = parseInt(searchParams.get("page") || "1");

  const where = await buildDepositWhere(
    searchParams,
    currentRole,
    currentAdminId
  );

  try {
    const rawPaymentWallets = await db.paymentWallet.findMany({ where: {} });
    const paymentWallets = rawPaymentWallets.map((pw) => ({
      ...pw,
      walletLogo: getOfficialWalletLogo(pw.walletName, pw.walletLogo),
    }));
    const totalDepositsCount = await db.deposit.count({
      where,
    });
    let deposits = await db.deposit.findMany({
      where,
      include: {
        user: {
          select: {
            phone: true,
            id: true,
            playerId: true,
          },
        },
        wallet: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
      skip: limit * (page - 1),
    });

    deposits = deposits.map((deposit) => {
      const paymentWallet = paymentWallets.find(
        (pw) => pw.id == deposit.wallet.paymentWalletId
      );
      const extendedWallet = { ...deposit.wallet, paymentWallet };
      return { ...deposit, wallet: extendedWallet };
    });

    return NextResponse.json({
      success: true,
      data: {
        deposits: deposits,
        totalFound: totalDepositsCount,
        limit,
        paymentWallets: paymentWallets,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Server error", error },
      { status: 500 }
    );
  }
}

export const PUT = async (req: Request) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    const { depositId, actionType } =
      (await req.json()) as DepositApprovalInput;

    const deposit = await db.deposit.findUnique({
      where: { id: depositId },
      include: { user: true },
    });

    if (!deposit)
      return NextResponse.json(
        { error: "Deposit was not found" },
        { status: 404 }
      );

    if (
      currentRole === "SUBADMIN" &&
      deposit.user?.subAdminId !== currentAdminId
    ) {
      return NextResponse.json(
        { error: "Forbidden: you can only manage your own players' deposits" },
        { status: 403 }
      );
    }

    if (deposit.status !== "PENDING") {
      return NextResponse.json(
        { error: "This deposit has already been processed" },
        { status: 400 }
      );
    }

    if (actionType == "approve") {
      // If player belongs to a Sub-Agent, verify Sub-Agent has enough available credit balance
      // Note: Both base deposit amount AND deposit bonus are deducted from Sub-Agent balance!
      const assignedAgentId = deposit.user?.subAdminId;
      if (assignedAgentId) {
        const agentBalance = await getSubAgentBalanceSummary(assignedAgentId);
        const totalRequiredAmt = Number(
          (Number(deposit.amount ?? 0) + Number(deposit.bonus ?? 0)).toFixed(2)
        );
        if (agentBalance.availableBalance < totalRequiredAmt) {
          return NextResponse.json(
            {
              error: `Insufficient Sub-Agent Balance! Available balance is ৳${agentBalance.availableBalance.toLocaleString()}, but this deposit + bonus requires ৳${totalRequiredAmt.toLocaleString()}. Please buy/top up balance from Super Admin first.`,
            },
            { status: 400 }
          );
        }
      }

      const result = await approveDepositTransaction(deposit, depositId);
      if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
    } else if (actionType == "reject") {
      await db.deposit.updateMany({
        where: { id: depositId, status: "PENDING" },
        data: { status: "REJECTED" },
      });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
