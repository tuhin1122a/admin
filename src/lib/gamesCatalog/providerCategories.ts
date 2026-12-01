export interface SoftApiProviderRaw {
  brand_id: number;
  name: string;
  logo?: string;
  game_count?: number;
  currency_supported?: boolean;
}

export interface SoftApiGameRaw {
  game_id?: number;
  game_uid: string;
  brand_id: number | string;
  name: string;
  provider?: string;
  category?: string;
  logo?: string;
  currency_supported?: boolean;
}

export interface MergedProviderItem {
  brandId: string;
  name: string;
  customName: string | null;
  displayName: string;
  logo: string;
  category: string;
  categories: string[];
  isActive: boolean;
  sortOrder: number;
  gameCount: number;
  currencySupported: boolean;
}

interface CatalogCacheStore {
  providers: { fetchedAt: number; data: SoftApiProviderRaw[] } | null;
  games: Map<
    string,
    { fetchedAt: number; total: number; games: SoftApiGameRaw[] }
  >;
}

export const CACHE_TTL_MS = 5 * 60 * 1000;

const globalForCatalog = globalThis as unknown as {
  __adminGamesCatalogCache?: CatalogCacheStore;
};

if (!globalForCatalog.__adminGamesCatalogCache) {
  globalForCatalog.__adminGamesCatalogCache = {
    providers: null,
    games: new Map(),
  };
}

export const catalogCache = globalForCatalog.__adminGamesCatalogCache;

const LIVE_BRANDS = new Set([
  "55", "56", "58", "59", "60", "78", "88", "89", "114", "117", "121", "130",
  "132", "135",
]);
const SPORT_BRANDS = new Set([
  "46", "48", "83", "85", "94", "95", "118", "126", "141", "142",
]);
const FISHING_HYBRID_BRANDS = new Set([
  "49", "50", "51", "52", "84", "91", "99", "133",
]);
const ARCADE_BRANDS = new Set([
  "57", "100", "101", "104", "107", "111", "113", "139",
]);
const HYBRID_SLOTS_LIVE_BRANDS = new Set(["53", "54"]);

export const VALID_PROVIDER_CATEGORIES = [
  "slots",
  "live_dealers",
  "sport",
  "fishing",
  "arcade",
  "lottery",
  "card",
] as const;

export function inferProviderCategories(
  brandId: string,
  name: string
): { category: string; categories: string[] } {
  const id = String(brandId).trim();
  const lower = (name || "").toLowerCase();

  if (
    SPORT_BRANDS.has(id) ||
    lower.includes("sport") ||
    lower.includes("wicket") ||
    lower.includes("bti") ||
    lower.includes("saba")
  ) {
    return { category: "sport", categories: ["sport"] };
  }
  if (
    LIVE_BRANDS.has(id) ||
    lower.includes("live") ||
    lower.includes("evolution") ||
    lower.includes("ezugi") ||
    lower.includes("dreamgaming") ||
    lower.includes("yeebet") ||
    lower.includes("sexy") ||
    lower.includes("wm casino")
  ) {
    return { category: "live_dealers", categories: ["live_dealers"] };
  }
  if (HYBRID_SLOTS_LIVE_BRANDS.has(id)) {
    return { category: "slots", categories: ["slots", "live_dealers"] };
  }
  if (
    lower.includes("lotto") ||
    lower.includes("lottery") ||
    lower.includes("bingo") ||
    lower.includes("matka") ||
    lower.includes("keno")
  ) {
    return { category: "lottery", categories: ["lottery"] };
  }
  if (FISHING_HYBRID_BRANDS.has(id)) {
    return { category: "slots", categories: ["slots", "fishing"] };
  }
  if (
    ARCADE_BRANDS.has(id) ||
    lower.includes("spribe") ||
    lower.includes("smartsoft") ||
    lower.includes("turbo") ||
    lower.includes("inout") ||
    lower.includes("galaxsys")
  ) {
    return { category: "arcade", categories: ["arcade", "slots"] };
  }

  return { category: "slots", categories: ["slots"] };
}
