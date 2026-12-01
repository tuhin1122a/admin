import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { fetchUserAggregates } from "@/lib/users/usersAggregates";
import {
  applyActivityFilter,
  formatUsersAndSummary,
} from "@/lib/users/usersFormatter";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentAdminId = session?.user?.id;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "all";
    const search = searchParams.get("search") || "";
    const agentFilter = searchParams.get("agentId");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "10", 10));

    const where: any = {};
    if (currentRole === "SUBADMIN") {
      where.subAdminId = currentAdminId;
    } else if (agentFilter) {
      where.subAdminId = agentFilter;
    }

    if (status === "banned") {
      where.isBanned = true;
    } else if (status === "unbanned") {
      where.isBanned = false;
    }

    if (search) {
      where.OR = [
        { playerId: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    const isActivityFilter = ["active", "playing", "today", "top_ggr"].includes(
      status
    );

    const rawUsers = await db.user.findMany({
      where,
      select: {
        id: true,
        playerId: true,
        phone: true,
        isBanned: true,
        canDeposit: true,
        canWithdraw: true,
        canPlayGame: true,
        canClaimBonus: true,
        createdAt: true,
        subAdminId: true,
        subAdmin: { select: { id: true, name: true, agentCode: true } },
        wallet: { select: { balance: true, currency: true, turnOver: true } },
        bettingRecord: { select: { totalBet: true, totalWin: true } },
      },
      orderBy: { createdAt: "desc" },
      ...(isActivityFilter ? {} : { skip: (page - 1) * limit, take: limit }),
    });

    const totalBaseCount = isActivityFilter
      ? rawUsers.length
      : await db.user.count({ where });

    const agg = await fetchUserAggregates(rawUsers.map((u) => u.id));
    const { formattedUsers, twentyFourHoursAgo, summary } =
      formatUsersAndSummary(rawUsers, agg, currentRole);

    const filteredUsers = applyActivityFilter(
      formattedUsers,
      status,
      twentyFourHoursAgo
    );
    const finalTotal = isActivityFilter ? filteredUsers.length : totalBaseCount;
    const paginatedUsers = isActivityFilter
      ? filteredUsers.slice((page - 1) * limit, page * limit)
      : filteredUsers;

    return NextResponse.json({
      success: true,
      total: finalTotal,
      page: +page,
      limit: +limit,
      summary,
      users: paginatedUsers,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}
