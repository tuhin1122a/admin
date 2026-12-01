import { db } from "@/lib/db";
import { getSubAgentBalanceSummary } from "@/lib/subAgentWallet";

export async function fetchFormattedSubAdmins(
  currentRole: string,
  currentId?: string
) {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://rk444.site";

  const where: any =
    currentRole === "SUBADMIN" ? { id: currentId } : { role: "SUBADMIN" };

  const subAdmins = await db.admin.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const subAdminIds = subAdmins.map((s) => s.id);

  const [
    usersBySubAdmin,
    walletsBySubAdmin,
    depositSums,
    withdrawSums,
    taggedUsers,
    balanceSummaries,
  ] = await Promise.all([
    db.user.groupBy({
      by: ["subAdminId"],
      where: { subAdminId: { in: subAdminIds } },
      _count: { id: true },
    }),
    db.depositWallet.groupBy({
      by: ["subAdminId"],
      where: { subAdminId: { in: subAdminIds } },
      _count: { id: true },
    }),
    db.deposit.groupBy({
      by: ["userId"],
      where: {
        status: "APPROVED",
        user: { subAdminId: { in: subAdminIds } },
      },
      _sum: { amount: true },
    }),
    db.withdraw.groupBy({
      by: ["userId"],
      where: {
        status: "APPROVED",
        user: { subAdminId: { in: subAdminIds } },
      },
      _sum: { amount: true },
    }),
    db.user.findMany({
      where: { subAdminId: { in: subAdminIds } },
      select: { id: true, subAdminId: true },
    }),
    Promise.all(subAdmins.map((sub) => getSubAgentBalanceSummary(sub.id))),
  ]);

  const playerCounts = new Map<string, number>();
  for (const u of usersBySubAdmin) {
    if (u.subAdminId) playerCounts.set(u.subAdminId, u._count.id);
  }

  const walletCounts = new Map<string, number>();
  for (const w of walletsBySubAdmin) {
    if (w.subAdminId) walletCounts.set(w.subAdminId, w._count.id);
  }

  const userToAgentMap = new Map<string, string>();
  for (const u of taggedUsers) {
    if (u.subAdminId) userToAgentMap.set(u.id, u.subAdminId);
  }

  const agentDeposits = new Map<string, number>();
  for (const d of depositSums) {
    const agentId = userToAgentMap.get(d.userId);
    if (agentId) {
      agentDeposits.set(
        agentId,
        (agentDeposits.get(agentId) ?? 0) + Number(d._sum.amount ?? 0)
      );
    }
  }

  const agentWithdraws = new Map<string, number>();
  for (const w of withdrawSums) {
    const agentId = userToAgentMap.get(w.userId);
    if (agentId) {
      agentWithdraws.set(
        agentId,
        (agentWithdraws.get(agentId) ?? 0) + Number(w._sum.amount ?? 0)
      );
    }
  }

  const balanceMap = new Map(
    balanceSummaries.map((b) => [b.subAdminId, b])
  );

  return subAdmins.map((sub) => {
    const code = sub.agentCode || `AGT${sub.id.slice(-4).toUpperCase()}`;
    const totalDep = agentDeposits.get(sub.id) ?? 0;
    const totalWd = agentWithdraws.get(sub.id) ?? 0;
    const bal = balanceMap.get(sub.id);
    return {
      id: sub.id,
      name: sub.name,
      email: sub.email,
      role: sub.role,
      agentCode: code,
      phone: sub.phone || "",
      isActive: sub.isActive,
      commissionRate: Number(sub.commissionRate ?? 0),
      referralLink: `${siteUrl.replace(/\/+$/, "")}/register?agent=${code}`,
      playerCount: playerCounts.get(sub.id) ?? 0,
      customWalletsCount: walletCounts.get(sub.id) ?? 0,
      totalDeposits: totalDep,
      totalWithdraws: totalWd,
      netProfit: totalDep - totalWd,
      availableBalance: bal?.availableBalance ?? 0,
      allocatedCredit: bal?.allocatedCredit ?? 0,
      totalAllPlayerBonuses: bal?.totalAllPlayerBonuses ?? 0,
      createdAt: sub.createdAt,
    };
  });
}
