import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import {
  fetchStatementSources,
  resolveStatementDateFilter,
} from "@/lib/myStatement/statementQueries";
import { buildStatementRecords } from "@/lib/myStatement/statementRecordsBuilder";
import {
  computeStatementSummary,
  filterStatementRecords,
} from "@/lib/myStatement/statementSummaryBuilder";
import { NextRequest, NextResponse } from "next/server";

export type { StatementRecord } from "@/lib/myStatement/statementRecordsBuilder";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const filterType = (searchParams.get("type") || "ALL").toUpperCase();
    const period = (searchParams.get("period") || "ALL").toUpperCase();
    const fromParam = searchParams.get("from") || "";
    const toParam = searchParams.get("to") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(
      1,
      Math.min(100, parseInt(searchParams.get("limit") || "15", 10))
    );

    const createdAtFilter = resolveStatementDateFilter(
      period,
      fromParam,
      toParam
    );
    const isSubAdmin = currentRole === "SUBADMIN";
    const userScopeWhere: Record<string, any> =
      isSubAdmin && currentAdminId ? { subAdminId: currentAdminId } : {};

    const sources = await fetchStatementSources(
      createdAtFilter,
      userScopeWhere,
      isSubAdmin
    );
    const records = buildStatementRecords(sources);
    const summary = computeStatementSummary(
      records,
      isSubAdmin,
      sources.liveGgrBalance
    );
    const filtered = filterStatementRecords(records, filterType, search);

    const totalFound = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      success: true,
      summary,
      records: paginated,
      totalFound,
      page,
      limit,
    });
  } catch (error) {
    console.error("Error in GET /api/my-statement:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
}
