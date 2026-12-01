/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { read9xBajiState } from "@/lib/ggr9xbaji/stateAndKeys";
import { handle9xBajiPostAction } from "@/lib/ggr9xbaji/postActions";

export type { CustomGgrLedgerEntry } from "@/lib/ggr9xbaji/stateAndKeys";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const state = await read9xBajiState();
    return NextResponse.json({
      success: true,
      ...state,
    });
  } catch (error: any) {
    console.error("[9xBaji GGR Control GET Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error?.message ||
          "Could not connect to 9xBaji database. Make sure container is on the same network.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any)?.role === "SUBADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const adminName =
      (session.user as any)?.email ||
      (session.user as any)?.name ||
      "Master Admin";

    return await handle9xBajiPostAction(body, adminName);
  } catch (error: any) {
    console.error("[9xBaji GGR Control POST Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to update 9xBaji GGR balance",
      },
      { status: 500 }
    );
  }
}
