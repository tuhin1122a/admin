import { db } from "@/lib/db";
import { getBdtMonthRange, getRecentBdtMonths } from "@/lib/bdtMonth";
import { Prisma } from "@prisma/client";

export async function fetchMonthlyLedger(options: {
  now: Date;
  isSubAdmin: boolean;
  currentAdminId?: string | null;
}) {
  const { now, isSubAdmin, currentAdminId } = options;
  const recentMonths = getRecentBdtMonths(6, now);
  const ledgerStart = getBdtMonthRange(recentMonths[recentMonths.length - 1].value).start;

  const subAdminFilterSql =
    isSubAdmin && currentAdminId
      ? Prisma.sql`AND u."subAdminId" = ${currentAdminId}`
      : Prisma.empty;
  const userSubAdminSql =
    isSubAdmin && currentAdminId
      ? Prisma.sql`AND "subAdminId" = ${currentAdminId}`
      : Prisma.empty;

  const [depMonths, wdMonths, betMonths, userMonths] = await Promise.all([
    db
      .$queryRaw<
        Array<{ ym: string; deposits: number; deposit_bonus: number; dep_count: number }>
      >(
        Prisma.sql`
          SELECT to_char((d."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(d."amount"), 0)::float AS deposits,
                 COALESCE(SUM(d."bonus"), 0)::float AS deposit_bonus,
                 COUNT(*)::int AS dep_count
          FROM "Deposit" d
          JOIN "User" u ON d."userId" = u."id"
          WHERE d."status" = 'APPROVED'
            AND d."createdAt" >= ${ledgerStart}
            ${subAdminFilterSql}
          GROUP BY 1
        `
      )
      .catch(() => []),
    db
      .$queryRaw<Array<{ ym: string; withdraws: number; wd_count: number }>>(
        Prisma.sql`
          SELECT to_char((w."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(w."amount"), 0)::float AS withdraws,
                 COUNT(*)::int AS wd_count
          FROM "Withdraw" w
          JOIN "User" u ON w."userId" = u."id"
          WHERE w."status" = 'APPROVED'
            AND w."createdAt" >= ${ledgerStart}
            AND NOT EXISTS (
              SELECT 1 FROM "Notification" n
              WHERE (n."title" = 'Manual Withdrawal Processed' OR n."metadata"->>'type' = 'manual_withdraw')
                AND n."metadata"->>'withdrawId' = w."id"
            )
            ${subAdminFilterSql}
          GROUP BY 1
        `
      )
      .catch(() => []),
    db
      .$queryRaw<
        Array<{ ym: string; total_bet: number; total_win: number; rounds: number }>
      >(
        Prisma.sql`
          SELECT to_char((b."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COALESCE(SUM(b."betAmount"), 0)::float AS total_bet,
                 COALESCE(SUM(b."winAmount"), 0)::float AS total_win,
                 COUNT(*)::int AS rounds
          FROM "BetHistory" b
          JOIN "User" u ON b."userId" = u."id"
          WHERE b."createdAt" >= ${ledgerStart}
            ${subAdminFilterSql}
          GROUP BY 1
        `
      )
      .catch(() => []),
    db
      .$queryRaw<Array<{ ym: string; new_users: number }>>(
        Prisma.sql`
          SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM') AS ym,
                 COUNT(*)::int AS new_users
          FROM "User"
          WHERE "createdAt" >= ${ledgerStart}
            ${userSubAdminSql}
          GROUP BY 1
        `
      )
      .catch(() => []),
  ]);

  const depMap = new Map(depMonths.map((r) => [r.ym, r]));
  const wdMap = new Map(wdMonths.map((r) => [r.ym, r]));
  const betMap = new Map(betMonths.map((r) => [r.ym, r]));
  const userMap = new Map(userMonths.map((r) => [r.ym, r]));

  return recentMonths.map((m) => {
    const d = depMap.get(m.value);
    const w = wdMap.get(m.value);
    const b = betMap.get(m.value);
    const u = userMap.get(m.value);
    const dep = Number(d?.deposits ?? 0);
    const wd = Number(w?.withdraws ?? 0);
    const tb = Number(b?.total_bet ?? 0);
    const tw = Number(b?.total_win ?? 0);
    return {
      month: m.value,
      label: m.shortLabel,
      isCurrent: m.isCurrent,
      deposits: dep,
      depositCount: Number(d?.dep_count ?? 0),
      depositBonus: Number(d?.deposit_bonus ?? 0),
      withdraws: wd,
      withdrawCount: Number(w?.wd_count ?? 0),
      netCash: Number((dep - wd).toFixed(2)),
      totalBet: tb,
      totalWin: tw,
      casinoGgr: Number((tb - tw).toFixed(2)),
      rounds: Number(b?.rounds ?? 0),
      newUsers: Number(u?.new_users ?? 0),
    };
  });
}
