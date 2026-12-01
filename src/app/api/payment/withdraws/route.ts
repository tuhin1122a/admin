import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { WithdrawApprovalInput } from "@/type/payment";
import { DepositStatus, Prisma } from "@prisma/client";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  const currentRole = (session?.user as any)?.role;
  const currentAdminId = session?.user?.id;

  const { searchParams } = new URL(req.url);

  const search = searchParams.get("search");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const card = searchParams.get("card");
  const minAmount = searchParams.get("minAmount");
  const maxAmount = searchParams.get("maxAmount");
  const status = searchParams.get("status") as DepositStatus & "ALL";
  const limit = parseInt(searchParams.get("limit") || "10");
  const page = parseInt(searchParams.get("page") || "1");
  // const cursor = searchParams.get("cursor");
  const where: Prisma.WithdrawWhereInput = {};

  // Sub-Admin can only view withdrawals of their own players
  if (currentRole === "SUBADMIN" && currentAdminId) {
    where.user = {
      ...((where.user as any) || {}),
      subAdminId: currentAdminId,
    } as any;
  }

  if (search) {
    where.OR = [
      {
        user: {
          phone: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  if (from || to) {
    const parsedFrom = from ? new Date(from) : undefined;
    const parsedTo = to ? new Date(to) : undefined;
    if (
      parsedTo &&
      !isNaN(parsedTo.getTime()) &&
      parsedTo.getHours() === 0 &&
      parsedTo.getMinutes() === 0 &&
      parsedTo.getSeconds() === 0
    ) {
      parsedTo.setHours(23, 59, 59, 999);
    }
    where.createdAt = {
      ...(parsedFrom && !isNaN(parsedFrom.getTime()) && { gte: parsedFrom }),
      ...(parsedTo && !isNaN(parsedTo.getTime()) && { lte: parsedTo }),
    };
  }

  if (card) {
    where.cardId = card;
  }

  if (minAmount || maxAmount) {
    where.amount = {
      ...(minAmount && { gte: parseFloat(minAmount) }),
      ...(maxAmount && { lte: parseFloat(maxAmount) }),
    };
  }

  if (status && status !== "ALL") {
    where.status = status;
  }

  try {
    const rawPaymentWallets = await db.paymentWallet.findMany({ where: {} });
    const paymentWallets = rawPaymentWallets.map((pw) => ({
      ...pw,
      walletLogo: getOfficialWalletLogo(pw.walletName, pw.walletLogo),
    }));
    const totalWithdrawsCount = await db.withdraw.count({
      where,
    });
    let withdraws = await db.withdraw.findMany({
      where,
      include: {
        user: {
          select: {
            phone: true,
            id: true,
            playerId: true,
          },
        },
        card: {
          include: {
            container: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
      skip: limit * (page - 1),
    });

    withdraws = withdraws.map((withdraw) => {
      const paymentWallet = paymentWallets.find(
        (pw) => pw.id == withdraw.card.paymentWalletid
      );
      const extendedCard = { ...withdraw.card, paymentWallet };
      return { ...withdraw, card: extendedCard };
    });

    return NextResponse.json({
      success: true,
      data: {
        withdraws: withdraws,
        totalFound: totalWithdrawsCount,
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

    const { withdrawId, actionType, message, remark, reason, note } =
      (await req.json()) as WithdrawApprovalInput & {
        remark?: string;
        reason?: string;
        note?: string;
      };
    const cleanRemark = String(
      message || remark || reason || note || ""
    ).trim();

    const withdraw = await db.withdraw.findUnique({
      where: { id: withdrawId },
      include: { user: true },
    });

    if (!withdraw)
      return NextResponse.json(
        { error: "Withdraw was not found" },
        { status: 404 }
      );

    if (
      currentRole === "SUBADMIN" &&
      withdraw.user?.subAdminId !== currentAdminId
    ) {
      return NextResponse.json(
        { error: "Forbidden: you can only manage your own players' withdraws" },
        { status: 403 }
      );
    }

    if (withdraw.status !== "PENDING") {
      return NextResponse.json(
        { error: "This withdrawal has already been processed" },
        { status: 400 }
      );
    }

    if (actionType !== "approve" && actionType !== "reject") {
      return NextResponse.json({ error: "Invalid actionType" }, { status: 400 });
    }

    const updated = await db.$transaction(async (tx) => {
      const res = await tx.withdraw.updateMany({
        where: { id: withdrawId, status: "PENDING" },
        data: { status: actionType === "approve" ? "APPROVED" : "REJECTED" },
      });
      if (res.count === 0) return false;

      if (actionType === "reject") {
        // Refund deducted withdrawal amount back to the player's wallet atomically
        await tx.wallet.update({
          where: { userId: withdraw.userId },
          data: { balance: { increment: withdraw.amount } },
        });
      }

      if (cleanRemark) {
        await tx.siteConfig
          .upsert({
            where: { key: `WITHDRAW_REMARK_${withdrawId}` },
            update: { value: cleanRemark },
            create: {
              key: `WITHDRAW_REMARK_${withdrawId}`,
              value: cleanRemark,
            },
          })
          .catch(() => {});
      }

      await tx.notification
        .create({
          data: {
            userId: withdraw.userId,
            title:
              actionType === "approve"
                ? "Withdrawal Approved!"
                : "Withdrawal Rejected & Refunded",
            description:
              actionType === "approve"
                ? `Your withdrawal of ৳${Number(withdraw.amount).toFixed(2)} has been approved and sent.${cleanRemark ? ` Note: ${cleanRemark}` : ""}`
                : cleanRemark
                ? `Your withdrawal of ৳${Number(withdraw.amount).toFixed(2)} was rejected and refunded. Reason: ${cleanRemark}`
                : `Your withdrawal of ৳${Number(withdraw.amount).toFixed(2)} was rejected and refunded to your wallet.`,
            icon: "MONEY",
            metadata: {
              withdrawId,
              ...(cleanRemark
                ? { remark: cleanRemark, reason: cleanRemark }
                : {}),
            },
          },
        })
        .catch(() => {});

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { error: "This withdrawal has already been processed" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
