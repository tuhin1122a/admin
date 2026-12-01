const BDT_OFFSET_MS = 6 * 60 * 60 * 1000;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export interface BdtMonthOption {
  value: string; // YYYY-MM
  label: string; // e.g. "December 2026"
  shortLabel: string; // e.g. "Dec 2026"
  isCurrent: boolean;
}

/**
 * Returns the current Year-Month string ("YYYY-MM") in Bangladesh Time (UTC+6).
 */
export function getCurrentBdtYearMonth(now: Date = new Date()): string {
  const bdt = new Date(now.getTime() + BDT_OFFSET_MS);
  const year = bdt.getUTCFullYear();
  const month = String(bdt.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Returns the UTC Date representing 00:00:00.000 BDT (UTC+6) of the current BDT day.
 */
export function getBdtTodayStart(now: Date = new Date()): Date {
  const bdt = new Date(now.getTime() + BDT_OFFSET_MS);
  const y = bdt.getUTCFullYear();
  const m = String(bdt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(bdt.getUTCDate()).padStart(2, "0");
  return new Date(`${y}-${m}-${d}T00:00:00.000+06:00`);
}

/**
 * Formats a Date into "YYYY-MM-DD" in Bangladesh Time (UTC+6),
 * independent of the server's local timezone.
 */
export function toBdtDateStr(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const bdt = new Date(d.getTime() + BDT_OFFSET_MS);
  return bdt.toISOString().slice(0, 10);
}

/**
 * Parses "YYYY-MM" into exact UTC Date boundaries for that BDT calendar month.
 */
export function getBdtMonthRange(ym: string): {
  yearMonth: string;
  start: Date;
  end: Date;
  label: string;
  shortLabel: string;
  daysInMonth: number;
} {
  const match = /^(\d{4})-(\d{2})$/.exec(String(ym || "").trim());
  let year: number;
  let monthIndex: number; // 0-11

  if (match) {
    year = Number(match[1]);
    monthIndex = Math.min(11, Math.max(0, Number(match[2]) - 1));
  } else {
    const current = getCurrentBdtYearMonth();
    const [cy, cm] = current.split("-").map(Number);
    year = cy;
    monthIndex = cm - 1;
  }

  const mm = String(monthIndex + 1).padStart(2, "0");
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const ddEnd = String(daysInMonth).padStart(2, "0");

  const start = new Date(`${year}-${mm}-01T00:00:00.000+06:00`);
  const end = new Date(`${year}-${mm}-${ddEnd}T23:59:59.999+06:00`);

  return {
    yearMonth: `${year}-${mm}`,
    start,
    end,
    label: `${MONTH_NAMES[monthIndex]} ${year}`,
    shortLabel: `${SHORT_MONTH_NAMES[monthIndex]} ${year}`,
    daysInMonth,
  };
}

/**
 * Formats a "YYYY-MM" string into a human-readable month label.
 */
export function formatYearMonthLabel(ym: string): {
  label: string;
  shortLabel: string;
} {
  const match = /^(\d{4})-(\d{2})$/.exec(String(ym || "").trim());
  if (!match) return { label: ym, shortLabel: ym };
  const year = Number(match[1]);
  const idx = Math.min(11, Math.max(0, Number(match[2]) - 1));
  return {
    label: `${MONTH_NAMES[idx]} ${year}`,
    shortLabel: `${SHORT_MONTH_NAMES[idx]} ${year}`,
  };
}

/**
 * Lists the most recent `count` BDT months starting from the current BDT month.
 */
export function getRecentBdtMonths(count = 12, now: Date = new Date()): BdtMonthOption[] {
  const currentYm = getCurrentBdtYearMonth(now);
  const [startYear, startMonth] = currentYm.split("-").map(Number);
  const list: BdtMonthOption[] = [];

  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(startYear, startMonth - 1 - i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const value = `${y}-${String(m + 1).padStart(2, "0")}`;
    list.push({
      value,
      label: `${MONTH_NAMES[m]} ${y}`,
      shortLabel: `${SHORT_MONTH_NAMES[m]} ${y}`,
      isCurrent: value === currentYm,
    });
  }

  return list;
}
