import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import {
  buildUserWalletLedger,
  LedgerWindow,
} from "@/lib/userProfile/walletLedgerBuilder";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role || "ADMIN";
    const currentAdminId = session.user.id;
    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        subAdminId: true,
        isBanned: true,
        wallet: { select: { balance: true } },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (currentRole === "SUBADMIN" && user.subAdminId !== currentAdminId) {
      return NextResponse.json(
        { error: "Forbidden: You can only view your own assigned players" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const rawWindow = searchParams.get("window") || "24h";
    const validWindow: LedgerWindow =
      rawWindow === "today" || rawWindow === "7d" || rawWindow === "all"
        ? rawWindow
        : "24h";

    const currentBalance = user.isBanned
      ? 0
      : Number(user.wallet?.balance ?? 0);

    const ledger = await buildUserWalletLedger(
      user.id,
      currentBalance,
      validWindow
    );

    return NextResponse.json({
      success: true,
      ...ledger,
    });
  } catch (error) {
    console.error("GET /api/users/[id]/ledger error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
