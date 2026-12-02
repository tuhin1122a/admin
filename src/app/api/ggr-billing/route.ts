import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { buildMonthlyIgamingGgrReport } from "@/lib/ggr/igamingGgr";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || undefined;
    const report = await buildMonthlyIgamingGgrReport(month);

    return NextResponse.json({ success: true, report });
  } catch (err) {
    console.error("GET /api/ggr-billing error:", err);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}
