"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Flame, Gamepad2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { CatalogGameRow, HotGameRow, ProviderRow, normalizeCategoryValue } from "./types";
import { ProvidersTab } from "./components/ProvidersTab";
import { GamesTab } from "./components/GamesTab";
import { HotGamesTab } from "./components/HotGamesTab";
import { EditGameModal, EditProviderModal } from "./components/GameModals";

export default function GamesManagementPage() {
  const [activeTab, setActiveTab] = useState("providers");
  const [providers, setProviders] = useState<ProviderRow[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [syncingProviders, setSyncingProviders] = useState(false);
  const [updatingBrandId, setUpdatingBrandId] = useState<string | null>(null);
  const [editingProvider, setEditingProvider] = useState<ProviderRow | null>(null);

  const [games, setGames] = useState<CatalogGameRow[]>([]);
  const [totalGames, setTotalGames] = useState(0);
  const [loadingGames, setLoadingGames] = useState(false);
  const [gamesLoadedOnce, setGamesLoadedOnce] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState("all");
  const [gameSearch, setGameSearch] = useState("");
  const [currencyOnly, setCurrencyOnly] = useState(false);
  const [gameOffset, setGameOffset] = useState(0);
  const [togglingHotUid, setTogglingHotUid] = useState<string | null>(null);
  const [updatingGameUid, setUpdatingGameUid] = useState<string | null>(null);
  const [launchingDemoUid, setLaunchingDemoUid] = useState<string | null>(null);
  const [downloadingBulk, setDownloadingBulk] = useState(false);
  const [editingGame, setEditingGame] = useState<CatalogGameRow | null>(null);

  const [hotGames, setHotGames] = useState<HotGameRow[]>([]);
  const [loadingHot, setLoadingHot] = useState(true);

  const loadProviders = useCallback(async (refresh = false) => {
    try {
      if (refresh) setSyncingProviders(true);
      else setLoadingProviders(true);
      const res = await fetch(`/api/games-management/providers${refresh ? "?refresh=1" : ""}`, { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.providers)) {
        setProviders(data.providers);
        if (data.syncWarning) toast.warning(data.syncWarning);
        else if (refresh) toast.success(`Synced ${data.providers.length} SoftAPI providers`);
      } else {
        toast.error(data?.error || "Failed to load providers");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load providers");
    } finally {
      setLoadingProviders(false);
      setSyncingProviders(false);
    }
  }, []);

  const loadHotGames = useCallback(async () => {
    try {
      setLoadingHot(true);
      const res = await fetch("/api/games-management/hot-games", { cache: "no-store" });
      const data = await res.json();
      if (data?.success && Array.isArray(data.hotGames)) setHotGames(data.hotGames);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load hot games");
    } finally {
      setLoadingHot(false);
    }
  }, []);

  const loadCatalogGames = useCallback(async (offsetVal = 0, brand = selectedBrandId, query = gameSearch, curOnly = currencyOnly) => {
    try {
      setLoadingGames(true);
      const params = new URLSearchParams({ limit: "24", offset: String(offsetVal) });
      if (brand && brand !== "all") params.set("brand_id", brand);
      if (query.trim()) params.set("q", query.trim());
      if (curOnly) params.set("currency_supported", "1");
      const res = await fetch(`/api/games-management/games?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      setGamesLoadedOnce(true);
      if (Array.isArray(data?.games)) {
        setGames(data.games);
        setTotalGames(Number(data.total || data.games.length));
        setGameOffset(offsetVal);
      }
      if (data?.error) toast.warning(data.error);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load games");
    } finally {
      setLoadingGames(false);
    }
  }, [selectedBrandId, gameSearch, currencyOnly]);

  useEffect(() => { loadProviders(false); loadHotGames(); }, [loadProviders, loadHotGames]);
  useEffect(() => { if (activeTab === "games" && !gamesLoadedOnce && !loadingGames) loadCatalogGames(0); }, [activeTab, gamesLoadedOnce, loadingGames, loadCatalogGames]);

  const activeProviderCount = useMemo(() => providers.filter((p) => p.isActive).length, [providers]);

  const updateProviderField = async (brandId: string, payload: Record<string, any>, successMsg?: string) => {
    try {
      setUpdatingBrandId(brandId);
      const res = await fetch("/api/games-management/providers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brandId, ...payload }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Failed to update provider"); return false; }
      setProviders((prev) => prev.map((p) => {
        if (p.brandId !== brandId) return p;
        const nextCat = payload.category ?? p.category;
        const nextCats = Array.isArray(payload.categories) ? payload.categories : payload.category ? Array.from(new Set([payload.category, ...(p.categories || []).filter(Boolean)])) : p.categories;
        const nextCustom = payload.customName !== undefined ? payload.customName || null : p.customName;
        return { ...p, isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : p.isActive, sortOrder: payload.sortOrder !== undefined ? Number(payload.sortOrder) : p.sortOrder, category: nextCat, categories: nextCats, customName: nextCustom, displayName: nextCustom || p.name, logo: payload.logo !== undefined ? payload.logo : p.logo };
      }).sort((a, b) => a.sortOrder - b.sortOrder));
      if (successMsg) toast.success(successMsg);
      return true;
    } catch (err: any) { toast.error(err?.message || "Update failed"); return false; } finally { setUpdatingBrandId(null); }
  };

  const handleSetProviderSerial = async (brandId: string, serial: number, displayName?: string) => {
    try {
      setUpdatingBrandId(brandId);
      const res = await fetch("/api/games-management/providers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "set-serial", brandId, serial: Math.max(1, Math.trunc(serial)) }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Failed to update serial"); return; }
      if (Array.isArray(data.providers)) setProviders(data.providers); else await loadProviders(false);
      toast.success(`${displayName || `Provider #${brandId}`} moved to Serial #${Math.max(1, Math.trunc(serial))}`);
    } catch (err: any) { toast.error(err?.message || "Failed to update serial"); } finally { setUpdatingBrandId(null); }
  };

  const handleMoveProviderOrder = (brandId: string, direction: -1 | 1, displayName?: string) => {
    const idx = providers.findIndex((p) => p.brandId === brandId);
    const next = idx + direction;
    if (idx >= 0 && next >= 0 && next < providers.length) handleSetProviderSerial(brandId, next + 1, displayName);
  };

  const handleBulkToggle = async (brandIds: string[], nextActive: boolean) => {
    if (brandIds.length === 0 || !window.confirm(`${nextActive ? "Enable" : "Disable"} ${brandIds.length} filtered provider(s)?`)) return;
    try {
      setSyncingProviders(true);
      const res = await fetch("/api/games-management/providers", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "bulk-active", brandIds, isActive: nextActive }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Bulk update failed"); return; }
      const idSet = new Set(brandIds);
      setProviders((prev) => prev.map((p) => (idSet.has(p.brandId) ? { ...p, isActive: nextActive } : p)));
      toast.success(`${nextActive ? "Enabled" : "Disabled"} ${brandIds.length} providers`);
    } catch (err: any) { toast.error(err?.message || "Bulk update failed"); } finally { setSyncingProviders(false); }
  };

  const handleUpdateProviderGame = async (game: CatalogGameRow, payload: Record<string, any>, successMsg?: string) => {
    const uid = String(game.game_uid);
    try {
      setUpdatingGameUid(uid);
      const res = await fetch("/api/games-management/games", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gameUid: uid, brandId: String(game.brand_id), name: game.name, img: game.logo || `https://igamingapis.com/img/${uid}.png`, category: normalizeCategoryValue(game.category), ...payload }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Failed to update game"); return; }
      if (successMsg) toast.success(successMsg);
      await loadCatalogGames(payload.action === "move-top" || payload.sortOrder === 1 ? 0 : gameOffset, selectedBrandId, gameSearch, currencyOnly);
    } catch (err: any) { toast.error(err?.message || "Failed to update game"); } finally { setUpdatingGameUid(null); }
  };

  const handleBulkDownloadImages = async () => {
    if (games.length === 0 || !confirm(`Download and sync images for ${games.length} games to your local server?`)) return;
    try {
      setDownloadingBulk(true);
      const res = await fetch("/api/games-management/sync-images", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ games: games.map((g) => ({ gameUid: g.game_uid, brandId: g.brand_id, name: g.name, logo: g.logo })) }) });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Images downloaded!");
        if (data.updatedGames) {
          const map = new Map<string, string>(data.updatedGames.map((u: any) => [u.gameUid, u.localUrl]));
          setGames((prev) => prev.map((g) => (map.has(g.game_uid) ? { ...g, logo: map.get(g.game_uid)! } : g)));
        }
      } else toast.error(data.error || "Failed to sync images");
    } catch { toast.error("Error during image download"); } finally { setDownloadingBulk(false); }
  };

  const handleToggleGameHot = async (game: CatalogGameRow) => {
    const uid = String(game.game_uid);
    try {
      setTogglingHotUid(uid);
      const res = await fetch("/api/games-management/hot-games", {
        method: game.isHot ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(game.isHot ? { gameUid: uid } : { gameUid: uid, brandId: String(game.brand_id), name: game.name, providerName: game.provider || "", category: normalizeCategoryValue(game.category), img: game.logo || `https://igamingapis.com/img/${uid}.png`, isActive: true }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Hot Games action failed"); return; }
      setGames((prev) => prev.map((g) => (g.game_uid === uid ? { ...g, isHot: !game.isHot } : g)));
      toast.success(game.isHot ? `Removed "${game.name}" from Hot Games` : `Added "${game.name}" to Hot Games`);
      await loadHotGames();
    } catch (err: any) { toast.error(err?.message || "Action failed"); } finally { setTogglingHotUid(null); }
  };

  const handleDemoLaunch = async (uid: string, name?: string) => {
    try {
      setLaunchingDemoUid(uid);
      const res = await fetch(`/api/softapi/catalog?type=demo&game_uid=${encodeURIComponent(uid)}`);
      const data = await res.json();
      if (Number(data?.code) === 0 && data?.data?.url) { toast.success(`Opening Demo: ${name || uid}`); window.open(data.data.url, "_blank", "noopener,noreferrer"); }
      else toast.error(data?.msg || "Demo not available");
    } catch (err: any) { toast.error(err?.message || "Demo launch failed"); } finally { setLaunchingDemoUid(null); }
  };

  const handleQuickAddHot = async (uid: string, name: string, category: string) => {
    try {
      const res = await fetch("/api/games-management/hot-games", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gameUid: uid, name: name || undefined, category, isActive: true }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Failed to add Hot Game"); return false; }
      toast.success(`Added Game #${uid} to Hot Games`);
      await loadHotGames();
      return true;
    } catch (err: any) { toast.error(err?.message || "Failed to add Hot Game"); return false; }
  };

  const handleUpdateHotGame = async (id: string, payload: Record<string, any>, msg?: string) => {
    try {
      const res = await fetch("/api/games-management/hot-games", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...payload }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Failed to update Hot Game"); return; }
      setHotGames((prev) => prev.map((h) => (h.id === id ? { ...h, ...payload } : h)).sort((a, b) => a.sortOrder - b.sortOrder));
      if (msg) toast.success(msg);
    } catch (err: any) { toast.error(err?.message || "Update failed"); }
  };

  const handleMoveHotGame = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= hotGames.length) return;
    const reordered = [...hotGames];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    setHotGames(updated);
    try {
      await fetch("/api/games-management/hot-games", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderedIds: updated.map((i) => i.id) }) });
      toast.success("Hot Games order saved");
    } catch { toast.error("Failed to save order"); loadHotGames(); }
  };

  const handleDeleteHotGame = async (row: HotGameRow) => {
    if (!window.confirm(`Remove "${row.name}" from Hot Games?`)) return;
    try {
      const res = await fetch("/api/games-management/hot-games", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: row.id }) });
      const data = await res.json();
      if (!res.ok || !data?.success) { toast.error(data?.error || "Delete failed"); return; }
      setHotGames((prev) => prev.filter((h) => h.id !== row.id));
      setGames((prev) => prev.map((g) => (g.game_uid === row.gameUid ? { ...g, isHot: false } : g)));
      toast.success("Removed from Hot Games");
    } catch (err: any) { toast.error(err?.message || "Delete failed"); }
  };

  if (loadingProviders && providers.length === 0) return <div className="flex w-full h-[80vh] justify-center items-center"><CookieLoader /></div>;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-gray-900 via-slate-900 to-emerald-950/40 p-6 rounded-xl border border-emerald-500/20">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">Casino Storefront Control</span>
            <span className="text-xs text-gray-400 font-mono">Live Sync with Player Site</span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1 flex items-center gap-2"><Gamepad2 className="w-6 h-6 text-emerald-400" />All Providers, Games &amp; Hot Games Manager</h1>
          <p className="text-sm text-gray-400 mt-0.5">Activate or deactivate SoftAPI game providers, organize categories &amp; display order, and curate Hot Games.</p>
        </div>
        <Button onClick={() => loadProviders(true)} disabled={syncingProviders} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <RefreshCw className={`w-4 h-4 mr-2 ${syncingProviders ? "animate-spin" : ""}`} />
          {syncingProviders ? "Syncing..." : "Sync SoftAPI Providers"}
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-900/90 border-gray-800"><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-gray-400 uppercase">Total Providers</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-white">{providers.length}</div></CardContent></Card>
        <Card className="bg-gray-900/90 border-gray-800"><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-gray-400 uppercase">Active Providers</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-emerald-400">{activeProviderCount}</div></CardContent></Card>
        <Card className="bg-gray-900/90 border-gray-800"><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-gray-400 uppercase">Inactive (Hidden)</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-rose-400">{providers.length - activeProviderCount}</div></CardContent></Card>
        <Card className="bg-gray-900/90 border-gray-800"><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-gray-400 uppercase">Curated Hot Games</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-amber-400 flex items-center gap-2"><Flame className="w-5 h-5" />{hotGames.filter((h) => h.isActive).length}<span className="text-xs font-normal text-gray-400">/ {hotGames.length} total</span></div></CardContent></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-gray-900 border border-gray-800 p-1 flex flex-wrap h-auto gap-1">
          <TabsTrigger value="providers" className="px-4 py-2">All Providers ({providers.length})</TabsTrigger>
          <TabsTrigger value="games" className="px-4 py-2">All Games Catalog</TabsTrigger>
          <TabsTrigger value="hot-games" className="px-4 py-2">Hot Games Manager ({hotGames.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-4">
          <ProvidersTab providers={providers} syncingProviders={syncingProviders} updatingBrandId={updatingBrandId} onUpdateField={updateProviderField} onSetSerial={handleSetProviderSerial} onMoveOrder={handleMoveProviderOrder} onBulkToggle={handleBulkToggle} onEditProvider={setEditingProvider} onOpenGames={(brandId) => { setSelectedBrandId(brandId); setActiveTab("games"); loadCatalogGames(0, brandId, gameSearch, currencyOnly); }} />
        </TabsContent>

        <TabsContent value="games" className="space-y-4">
          <GamesTab providers={providers} games={games} totalGames={totalGames} loadingGames={loadingGames} selectedBrandId={selectedBrandId} setSelectedBrandId={setSelectedBrandId} gameSearch={gameSearch} setGameSearch={setGameSearch} currencyOnly={currencyOnly} setCurrencyOnly={setCurrencyOnly} gameOffset={gameOffset} updatingGameUid={updatingGameUid} togglingHotUid={togglingHotUid} launchingDemoUid={launchingDemoUid} downloadingBulk={downloadingBulk} onLoadGames={loadCatalogGames} onUpdateGame={handleUpdateProviderGame} onToggleHot={handleToggleGameHot} onDemoLaunch={handleDemoLaunch} onBulkDownload={handleBulkDownloadImages} onEditGame={setEditingGame} />
        </TabsContent>

        <TabsContent value="hot-games" className="space-y-4">
          <HotGamesTab hotGames={hotGames} loadingHot={loadingHot} onQuickAdd={handleQuickAddHot} onUpdateHot={handleUpdateHotGame} onMoveHot={handleMoveHotGame} onDeleteHot={handleDeleteHotGame} onEditGame={setEditingGame} />
        </TabsContent>
      </Tabs>

      {editingProvider && <EditProviderModal key={editingProvider.brandId} provider={editingProvider} onClose={() => setEditingProvider(null)} onSave={updateProviderField} />}
      {editingGame && (
        <EditGameModal
          key={editingGame.game_uid}
          game={editingGame}
          onClose={() => setEditingGame(null)}
          onSaved={(uid, customName, img) => {
            setGames((prev) => prev.map((g) => (g.game_uid === uid ? { ...g, name: customName || g.originalName || g.name, logo: img || g.logo } : g)));
            setHotGames((prev) => prev.map((h) => (h.gameUid === uid ? { ...h, name: customName || h.name, img: img || h.img } : h)));
          }}
        />
      )}
    </div>
  );
}
