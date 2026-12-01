import { db } from "@/lib/db";

/**
 * Fetches the Withdraw IDs created by Admin/Sub-Admin Manual Withdrawals
 * so they can be excluded from player Gateway Withdrawal totals and tracked separately.
 */
export async function getManualWithdrawIds(options?: {
  userId?: string;
  subAdminId?: string | null;
}): Promise<string[]> {
  try {
    const rows = await db.notification.findMany({
      where: {
        ...(options?.userId ? { userId: options.userId } : {}),
        ...(options?.subAdminId ? { user: { subAdminId: options.subAdminId } } : {}),
        OR: [
          { title: "Manual Withdrawal Processed" },
          {
            metadata: {
              path: ["type"],
              equals: "manual_withdraw",
            },
          },
        ],
      },
      select: { metadata: true },
    });

    const ids: string[] = [];
    for (const r of rows) {
      const meta = (r.metadata as Record<string, any>) || {};
      if (meta.withdrawId) {
        ids.push(String(meta.withdrawId));
      }
    }
    return Array.from(new Set(ids));
  } catch {
    return [];
  }
}
