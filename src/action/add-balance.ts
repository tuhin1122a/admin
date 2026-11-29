"use server";

import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";
import { addBalanceSchema } from "@/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function searchUsers(searchTerm: string) {
  if (!searchTerm.trim()) return [];
  const session = await auth();
  if (!session?.user) return [];
  const currentRole = (session.user as any)?.role;
  const adminId = session.user.id;

  return await db.user.findMany({
    where: {
      ...(currentRole === "SUBADMIN" ? { subAdminId: adminId } : {}),
      OR: [
        { phone: { contains: searchTerm, mode: "insensitive" } },
        { playerId: { contains: searchTerm, mode: "insensitive" } },
      ],
    },
    take: 10,
  });
}

export async function addBalanceToUsers(
  data: z.infer<typeof addBalanceSchema>
) {
  const { userIds, amount, message } = data;
  const amountDecimal = parseFloat(amount);

  if (userIds.length === 0) {
    throw new Error("At least one user must be selected");
  }

  if (!Number.isFinite(amountDecimal) || amountDecimal <= 0) {
    throw new Error("Amount must be greater than 0");
  }

  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  const adminName = session?.user?.name || session?.user?.email || "Admin";
  const adminId = session?.user?.id || null;
  const currentRole = (session?.user as any)?.role;

  if (currentRole === "SUBADMIN" && adminId) {
    // Verify all target users belong to this Sub-Admin
    const ownedCount = await db.user.count({
      where: {
        id: { in: userIds },
        subAdminId: adminId,
      },
    });
    if (ownedCount !== userIds.length) {
      throw new Error(
        "Forbidden: You can only add balance to your own assigned players."
      );
    }

    const totalNeeded = amountDecimal * userIds.length;
    const agentBal = await getSubAgentBalanceSummary(adminId);
    if (agentBal.availableBalance < totalNeeded) {
      throw new Error(
        `Insufficient Agent Balance! Your available balance is ৳${agentBal.availableBalance.toLocaleString()}, but ৳${totalNeeded.toLocaleString()} is required.`
      );
    }
  }

  // Start a transaction
  const result = await db.$transaction(async (tx) => {
    // Clear any leftover turnover if user's balance was 0 (or < 1 BDT) before adding new balance
    await tx.wallet.updateMany({
      where: { userId: { in: userIds }, balance: { lt: 1 } },
      data: { turnOver: 0 },
    });

    // Update all wallets with balance + 1x turnover requirement
    await tx.wallet.updateMany({
      where: { userId: { in: userIds } },
      data: {
        balance: { increment: amountDecimal },
        turnOver: { increment: amountDecimal },
      },
    });

    // Create notifications
    const notifications = userIds.map((userId) => ({
      title: "Balance Added",
      description:
        message ||
        `৳${amountDecimal.toFixed(2)} has been added to your wallet (1x Turnover: ৳${amountDecimal.toFixed(2)}).`,
      userId,
      metadata: {
        amount: amountDecimal,
        turnoverAdded: amountDecimal,
        type: "balance_added",
        note: message || "Manual balance added by Admin",
        adminId,
        adminName,
      },
    }));

    await tx.notification.createMany({
      data: notifications,
    });

    return { count: userIds.length, amount: amountDecimal };
  });

  revalidatePath("/api/add-balance");
  return result;
}
