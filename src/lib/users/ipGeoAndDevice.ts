const MAX_IP_GEO_CACHE = 5000;
const globalIpGeoCache = globalThis as unknown as {
  __adminIpGeoCache?: Map<
    string,
    { location: string; isp?: string; cachedAt: number }
  >;
};
const adminIpGeoCache =
  globalIpGeoCache.__adminIpGeoCache ??
  new Map<string, { location: string; isp?: string; cachedAt: number }>();
globalIpGeoCache.__adminIpGeoCache = adminIpGeoCache;

function cacheIpGeo(
  ip: string,
  entry: { location: string; isp?: string; cachedAt: number }
) {
  if (adminIpGeoCache.size >= MAX_IP_GEO_CACHE) {
    const oldest = adminIpGeoCache.keys().next().value;
    if (oldest) adminIpGeoCache.delete(oldest);
  }
  adminIpGeoCache.set(ip, entry);
}

export function parseDeviceLabel(userAgent?: string, platform?: string): string {
  const ua = (userAgent || "").toLowerCase();
  if (platform === "app") {
    if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ios")) {
      return "iOS App";
    }
    return "Android APK";
  }
  if (!ua) return "Web Browser";
  if (
    ua.includes("okhttp") ||
    ua.includes("dart") ||
    ua.includes("reactnative") ||
    ua.includes("capacitor") ||
    ua.includes("wv)")
  ) {
    return "Android APK";
  }
  if (ua.includes("android")) return "Android Web";
  if (ua.includes("iphone") || ua.includes("ipad")) return "iPhone Web";
  if (ua.includes("windows")) return "Windows PC";
  if (ua.includes("macintosh") || ua.includes("mac os")) return "Mac Web";
  if (ua.includes("linux")) return "Linux Web";
  return "Web Browser";
}

export function isPublicIp(ip?: string): boolean {
  if (!ip || ip === "unknown" || ip === "127.0.0.1" || ip === "::1") return false;
  if (
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("172.16.") ||
    ip.startsWith("172.17.") ||
    ip.startsWith("172.18.") ||
    ip.startsWith("172.19.") ||
    ip.startsWith("172.2") ||
    ip.startsWith("172.3")
  ) {
    return false;
  }
  return true;
}

export async function resolveIpBatch(
  ips: string[]
): Promise<Map<string, { location: string; isp?: string }>> {
  const result = new Map<string, { location: string; isp?: string }>();
  const now = Date.now();
  const toFetch: string[] = [];

  for (const rawIp of ips) {
    const ip = rawIp.trim();
    if (!isPublicIp(ip)) continue;
    const cached = adminIpGeoCache.get(ip);
    if (cached && now - cached.cachedAt < 24 * 60 * 60 * 1000) {
      result.set(ip, { location: cached.location, isp: cached.isp });
    } else if (!toFetch.includes(ip)) {
      toFetch.push(ip);
    }
  }

  if (toFetch.length > 0) {
    const batch = toFetch.slice(0, 100);
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(
        "http://ip-api.com/batch?fields=status,query,country,regionName,city,isp",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(batch),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          for (const item of rows) {
            if (item?.status === "success" && item?.query) {
              const city = item.city || item.regionName || "";
              const country = item.country || "";
              const location =
                [city, country].filter(Boolean).join(", ") ||
                country ||
                "Unknown";
              const entry = {
                location,
                isp: item.isp || undefined,
                cachedAt: now,
              };
              cacheIpGeo(item.query, entry);
              result.set(item.query, { location, isp: entry.isp });
            }
          }
        }
      }
    } catch {
      // ignore geo batch timeout
    }
  }

  return result;
}

export function getCategoryGgrRate(
  category?: string | null,
  gameUid?: string | null,
  provider?: string | null
): number {
  const uid = String(gameUid || "").trim();
  const prov = String(provider || "").trim().toUpperCase();
  const cat = String(category || "").trim().toLowerCase();

  if (uid === "11539" || prov === "9W" || prov.includes("9WICKET")) {
    return 0.135;
  }
  if (prov.includes("IG ORIGINAL") || cat.includes("original")) {
    return 0;
  }
  if (
    cat.includes("live") ||
    prov.includes("EVOLUTION") ||
    prov.includes("EZUGI")
  ) {
    return 0.08;
  }
  if (cat.includes("sport")) {
    return 0.07;
  }
  if (
    cat.includes("crash") ||
    cat.includes("arcade") ||
    cat.includes("table") ||
    cat.includes("fish")
  ) {
    return 0.065;
  }
  return 0.06;
}
