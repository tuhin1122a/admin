import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { INTERNAL_SERVER_ERROR } from "@/error";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const role = (session.user as any).role;
    const adminId = session.user.id;
    const isSubAdmin = role === "SUBADMIN";

    const { searchParams } = new URL(req.url);
    const status = (searchParams.get("status") || "ALL").toUpperCase();
    const q = (searchParams.get("q") || "").trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "30", 10))
    );
    const skip = (page - 1) * limit;

    const baseScope: Record<string, any> = {};
    if (isSubAdmin && adminId) {
      baseScope.user = { subAdminId: adminId };
    }

    const filterWhere: Record<string, any> = {
      ...baseScope,
    };

    if (status === "WIN" || status === "LOSS" || status === "REFUND") {
      filterWhere.status = status;
    }

    if (q) {
      filterWhere.OR = [
        { gameName: { contains: q, mode: "insensitive" } },
        { gameUid: { contains: q, mode: "insensitive" } },
        { serialNumber: { contains: q, mode: "insensitive" } },
        { gameRound: { contains: q, mode: "insensitive" } },
        { memberAccount: { contains: q, mode: "insensitive" } },
        {
          user: {
            OR: [
              { phone: { contains: q, mode: "insensitive" } },
              { playerId: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
            ],
          },
        },
      ];
    }

    const [rows, totalFiltered, aggregateAll, winCount, lossCount] =
      await Promise.all([
        db.betHistory.findMany({
          where: filterWhere,
          include: {
            user: {
              select: {
                id: true,
                phone: true,
                playerId: true,
                name: true,
                subAdminId: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        db.betHistory.count({ where: filterWhere }),
        db.betHistory.aggregate({
          where: baseScope,
          _sum: {
            betAmount: true,
            winAmount: true,
          },
          _count: {
            id: true,
          },
        }),
        db.betHistory.count({
          where: { ...baseScope, status: "WIN" },
        }),
        db.betHistory.count({
          where: { ...baseScope, status: "LOSS" },
        }),
      ]);

    const totalBet = Number(aggregateAll._sum.betAmount ?? 0);
    const totalWin = Number(aggregateAll._sum.winAmount ?? 0);
    const casinoNetProfit = Number((totalBet - totalWin).toFixed(2));
    const totalRounds = Number(aggregateAll._count.id ?? 0);

    const bets = rows.map((r) => {
      const bAmt = Number(r.betAmount);
      const wAmt = Number(r.winAmount);
      const mult = bAmt > 0 ? Number((wAmt / bAmt).toFixed(2)) : 0;
      return {
        id: r.id,
        serialNumber: r.serialNumber,
        userId: r.userId,
        userPhone: r.user?.phone || r.memberAccount,
        playerId: r.user?.playerId || r.memberAccount,
        userName: r.user?.name || "Player",
        gameUid: r.gameUid,
        gameName: r.gameName,
        provider: r.provider,
        brandId: r.brandId,
        category: r.category,
        gameRound: r.gameRound,
        betAmount: bAmt,
        winAmount: wAmt,
        multiplier: mult,
        creditAmount: Number(r.creditAmount),
        status: r.status,
        freeSpinBonus: r.freeSpinBonus,
        createdAt: r.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalBet,
        totalWin,
        casinoNetProfit,
        totalRounds,
        winCount,
        lossCount,
      },
      bets,
      total: totalFiltered,
      page,
      limit,
    });
  } catch (error) {
    console.error("GET /api/bet-history error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}

const OTHER_SITE_PREFIX = "99"; // 9xBaji prefix (foreign to RK444)
const OWN_SITE_PREFIX = "11"; // RK444 prefix

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const dryRun = searchParams.get("dryRun") === "1";

    const [allBets, allSessions] = await Promise.all([
      db.betHistory.findMany({
        select: {
          id: true,
          userId: true,
          memberAccount: true,
          gameUid: true,
          betAmount: true,
          winAmount: true,
          createdAt: true,
        },
      }),
      db.gameSession.findMany({
        select: {
          userId: true,
          gameUid: true,
          startedAt: true,
          endedAt: true,
          updatedAt: true,
        },
      }),
    ]);

    const sessionsByUser = new Map<string, typeof allSessions>();
    for (const s of allSessions) {
      const list = sessionsByUser.get(s.userId) || [];
      list.push(s);
      sessionsByUser.set(s.userId, list);
    }

    const foreignIds: string[] = [];
    let foreignBetSum = 0;

    for (const bet of allBets) {
      const digits = String(bet.memberAccount || "").replace(/\D/g, "");

      // Explicit own-site prefix -> always keep
      if (digits.startsWith(OWN_SITE_PREFIX) && digits.length >= 10) {
        continue;
      }

      // Explicit other-site prefix -> always foreign
      if (digits.startsWith(OTHER_SITE_PREFIX) && digits.length >= 10) {
        foreignIds.push(bet.id);
        foreignBetSum += Number(bet.betAmount ?? 0);
        continue;
      }

      // Legacy unprefixed bet: keep ONLY if this site has a matching GameSession for that user around bet time
      const userSessions = sessionsByUser.get(bet.userId) || [];
      const betMs = new Date(bet.createdAt).getTime();
      const hasMatchingSession = userSessions.some((s) => {
        const startMs = new Date(s.startedAt).getTime() - 5 * 60 * 1000;
        const endBase = s.endedAt || s.updatedAt || s.startedAt;
        const endMs = new Date(endBase).getTime() + 60 * 60 * 1000;
        return betMs >= startMs && betMs <= endMs;
      });

      if (!hasMatchingSession) {
        foreignIds.push(bet.id);
        foreignBetSum += Number(bet.betAmount ?? 0);
      }
    }

    if (dryRun) {
      return NextResponse.json({
        success: true,
        dryRun: true,
        totalBets: allBets.length,
        foreignCount: foreignIds.length,
        ownCount: allBets.length - foreignIds.length,
        foreignBetSum: Number(foreignBetSum.toFixed(2)),
      });
    }

    let deletedCount = 0;
    const chunkSize = 500;
    for (let i = 0; i < foreignIds.length; i += chunkSize) {
      const chunk = foreignIds.slice(i, i + chunkSize);
      const res = await db.betHistory.deleteMany({
        where: { id: { in: chunk } },
      });
      deletedCount += res.count;
    }

    return NextResponse.json({
      success: true,
      dryRun: false,
      deletedCount,
      remainingCount: allBets.length - deletedCount,
    });
  } catch (error) {
    console.error("DELETE /api/bet-history error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}
