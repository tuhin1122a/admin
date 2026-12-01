export interface ProviderRow {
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

export interface CatalogGameRow {
  game_id?: number;
  game_uid: string;
  brand_id: string;
  name: string;
  originalName?: string;
  provider?: string;
  category?: string;
  logo?: string;
  currency_supported?: boolean;
  isHot: boolean;
  providerActive: boolean;
  sortOrder?: number;
  hasCustomOrder?: boolean;
  providerSerial?: number;
  isGameActive?: boolean;
}

export interface HotGameRow {
  id: string;
  gameUid: string;
  brandId: string;
  name: string;
  providerName: string | null;
  providerDisplayName?: string;
  providerActive?: boolean;
  category: string;
  img: string | null;
  isActive: boolean;
  sortOrder: number;
}

export const CATEGORY_OPTIONS = [
  { value: "slots", label: "Slots" },
  { value: "live_dealers", label: "Live Casino" },
  { value: "sport", label: "Sports" },
  { value: "fishing", label: "Fishing" },
  { value: "arcade", label: "Arcade" },
  { value: "lottery", label: "Lottery" },
  { value: "card", label: "Card" },
];

export function normalizeCategoryValue(raw?: string): string {
  const c = (raw || "").toLowerCase();
  if (c.includes("live") || c.includes("baccarat") || c.includes("roulette")) {
    return "live_dealers";
  }
  if (c.includes("fish") || c.includes("shoot")) return "fishing";
  if (c.includes("sport")) return "sport";
  if (c.includes("lottery") || c.includes("keno") || c.includes("bingo")) {
    return "lottery";
  }
  if (c.includes("arcade") || c.includes("crash") || c.includes("instant")) {
    return "arcade";
  }
  if (c.includes("card") || c.includes("poker")) return "card";
  return "slots";
}
