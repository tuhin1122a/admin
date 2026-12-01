import { db } from "@/lib/db";
import { DepositStatus, Prisma } from "@prisma/client";

export async function buildDepositWhere(
  searchParams: URLSearchParams,
  currentRole?: string,
  currentAdminId?: string
): Promise<Prisma.DepositWhereInput> {
  const search = searchParams.get("search");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const gateway = searchParams.get("gateway");
  const minAmount = searchParams.get("minAmount");
  const maxAmount = searchParams.get("maxAmount");
  const status = searchParams.get("status") as DepositStatus & "ALL";

  const where: Prisma.DepositWhereInput = { trxID: { not: null } };

  // Sub-Admin can only view deposits from their own players
  if (currentRole === "SUBADMIN" && currentAdminId) {
    where.user = {
      ...((where.user as any) || {}),
      subAdminId: currentAdminId,
    } as any;
  }

  if (search) {
    where.OR = [
      { trxID: { contains: search, mode: "insensitive" } },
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

  if (gateway) {
    const paymentWallet = await db.paymentWallet.findFirst({
      where: { walletName: gateway },
    });
    if (paymentWallet) {
      where.wallet = {
        paymentWalletId: paymentWallet.id,
      };
    }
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

  return where;
}

export async function approveDepositTransaction(
  deposit: {
    id: string;
    trxID: string | null;
    amount: Prisma.Decimal | number;
    bonus: Prisma.Decimal | number | null;
    userId: string;
    user: { id: string; invitedById: string | null };
  },
  depositId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cleanTrx = deposit.trxID
    ? deposit.trxID.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 64)
    : "";
  if (cleanTrx) {
    // Enforce strict uniqueness: TrxID cannot be approved more than once across all deposits
    const alreadyApproved = await db.deposit.findFirst({
      where: {
        trxID: { equals: cleanTrx, mode: "insensitive" },
        status: "APPROVED",
        id: { not: depositId },
      },
    });
    if (alreadyApproved) {
      return {
        ok: false,
        error: `Transaction ID "${cleanTrx}" has already been approved for another deposit. Cannot approve duplicate TrxID!`,
      };
    }
  }

  let approved = false;
  try {
    approved = await db.$transaction(
      async (tx) => {
        if (cleanTrx) {
          const txDuplicate = await tx.deposit.findFirst({
            where: {
              trxID: { equals: cleanTrx, mode: "insensitive" },
              status: "APPROVED",
              id: { not: depositId },
            },
          });
          if (txDuplicate) {
            throw new Error(`DUPLICATE_TRX:${cleanTrx}`);
          }
          // Atomic PostgreSQL unique lock across Admin, Agent App, and SMS Auto-Match
          await tx.siteConfig.create({
            data: {
              key: `APPROVED_TRX_${cleanTrx}`,
              value: depositId,
            },
          });
        }

      // Conditional atomic status transition prevents double-crediting on concurrent clicks
      const statusUpdated = await tx.deposit.updateMany({
        where: { id: depositId, status: "PENDING" },
        data: { status: "APPROVED" },
      });

      if (statusUpdated.count === 0) {
        return false;
      }

      const previousApprovedCount = await tx.deposit.count({
        where: {
          userId: deposit.user.id,
          status: "APPROVED",
          id: { not: depositId },
        },
      });

      const totalCreditAmount = new Prisma.Decimal(
        (Number(deposit.amount || 0) + Number(deposit.bonus || 0)).toFixed(2)
      );

      await tx.wallet.update({
        where: { userId: deposit.user.id },
        data: {
          balance: { increment: totalCreditAmount },
          turnOver: { increment: totalCreditAmount },
          signinBonus: false,
        },
      });

      if (previousApprovedCount === 0 && deposit.user.invitedById) {
        await tx.invitationBonus
          .update({
            where: { userId: deposit.user.invitedById },
            data: {
              totalValidreferral: { increment: 1 },
            },
          })
          .catch(() => {});
      }

      return true;
    },
    { maxWait: 5000, timeout: 10000 }
    );
  } catch (err) {
    if (
      (err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002") ||
      (err instanceof Error && err.message.startsWith("DUPLICATE_TRX:"))
    ) {
      return {
        ok: false,
        error: `Transaction ID "${cleanTrx}" has already been approved.`,
      };
    }
    throw err;
  }

  if (!approved) {
    return { ok: false, error: "This deposit has already been processed" };
  }

  const [signinRewards, claimedSigninRewards] = await Promise.all([
    db.signinBonusRewards.findMany(),
    db.claimedSigninReward.findMany({
      where: { userId: deposit.user.id, isClamed: true },
    }),
  ]);

  const lastReward = signinRewards.find(
    (signinReward) =>
      !claimedSigninRewards.some(
        (claimed) => claimed.rewardId === signinReward.id
      )
  );

  if (lastReward && +deposit.amount >= lastReward.prize) {
    const existingClaim = await db.claimedSigninReward.findFirst({
      where: {
        userId: deposit.userId,
        depositId: deposit.id,
      },
    });

    if (!existingClaim) {
      try {
        await db.claimedSigninReward.create({
          data: {
            userId: deposit.userId,
            rewardId: lastReward.id,
            depositId: deposit.id,
          },
        });
      } catch (e) {
        if (
          !(
            e instanceof Prisma.PrismaClientKnownRequestError &&
            e.code === "P2002"
          )
        ) {
          throw e;
        }
      }
    }
  }

  return { ok: true };
}
