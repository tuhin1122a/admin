import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import {
  getEnrichedManagedGames,
  moveGameToTop,
  reorderBrandGames,
  updateSingleGameSetting,
} from "@/lib/games/gamesManagementService";
import { NextRequest, NextResponse } from "next/server";

function isSuperAdmin(session: any) {
  return Boolean(session?.user && (session.user as any).role === "ADMIN");
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!isSuperAdmin(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const result = await getEnrichedManagedGames({
      brandId: searchParams.get("brand_id") || undefined,
      q: (searchParams.get("q") || "").trim(),
      currencySupported: searchParams.get("currency_supported") === "1",
      limit: Math.min(Math.max(Number(searchParams.get("limit") || 24), 1), 100),
      offset: Math.max(Number(searchParams.get("offset") || 0), 0),
      refresh: searchParams.get("refresh") === "1",
    });

    return NextResponse.json(result.body, { status: result.status });
  } catch (err) {
    console.error("GET /api/games-management/games error:", err);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!isSuperAdmin(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    if (body?.action === "reorder" && Array.isArray(body.games) && body.brandId) {
      await reorderBrandGames(String(body.brandId).trim(), body.games);
      return NextResponse.json({ success: true });
    }

    const gameUid = String(body?.gameUid || "").trim();
    const brandId = String(body?.brandId || "").trim();
    if (!gameUid || !brandId) {
      return NextResponse.json(
        { error: "gameUid and brandId are required" },
        { status: 400 }
      );
    }

    if (body?.action === "move-top") {
      await moveGameToTop(brandId, gameUid, {
        name: body.name,
        img: body.img,
        category: body.category,
      });
      return NextResponse.json({ success: true, sortOrder: 1 });
    }

    if (body?.action === "reset-serial") {
      await db.providerGameSetting.updateMany({
        where: { gameUid },
        data: { sortOrder: 9999 },
      });
      return NextResponse.json({ success: true, sortOrder: 9999 });
    }

    const saved = await updateSingleGameSetting(body, gameUid, brandId);
    return NextResponse.json({ success: true, gameSetting: saved });
  } catch (err) {
    console.error("PATCH /api/games-management/games error:", err);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}

export const POST = PATCH;
export const PUT = PATCH;
