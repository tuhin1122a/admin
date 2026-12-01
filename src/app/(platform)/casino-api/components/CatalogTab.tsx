"use client";

import React, { useCallback, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import CookieLoader from "@/components/loaders/cookie-loader";
import { toast } from "sonner";

interface ProviderItem {
  brand_id: number;
  name: string;
  logo?: string;
  game_count?: number;
  currency_supported?: boolean;
}

interface GameItem {
  game_id: number;
  game_uid: string;
  brand_id: number;
  name: string;
  provider?: string;
  category?: string;
  logo?: string;
  currency_supported?: boolean;
}

interface Props {
  defaultCurrency: string;
  testLaunchUserId: string;
  setTestLaunchUserId: (val: string) => void;
  onSelectGameForFreeSpins: (gameUid: string, gameName: string) => void;
}

export function CatalogTab({
  defaultCurrency,
  testLaunchUserId,
  setTestLaunchUserId,
  onSelectGameForFreeSpins,
}: Props) {
  const [providers, setProviders] = useState<ProviderItem[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [games, setGames] = useState<GameItem[]>([]);
  const [totalGames, setTotalGames] = useState(0);
  const [loadingGames, setLoadingGames] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState<string>("all");
  const [gameSearch, setGameSearch] = useState("");
  const [currencySupportedOnly, setCurrencySupportedOnly] = useState(false);
  const [gameOffset, setGameOffset] = useState(0);
  const [launchingGameUid, setLaunchingGameUid] = useState<string | null>(null);
  const [testLaunchBalance, setTestLaunchBalance] = useState("1000");

  const fetchProviders = useCallback(async () => {
    try {
      setLoadingProviders(true);
      const params = new URLSearchParams({ type: "providers" });
      if (currencySupportedOnly) params.set("currency_supported", "1");
      const res = await fetch(`/api/softapi/catalog?${params.toString()}`);
      const data = await res.json();
      if (Number(data?.code) === 0 && data?.data?.providers) {
        setProviders(data.data.providers);
      } else if (data?.msg) {
        toast.warning(data.msg);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch providers");
    } finally {
      setLoadingProviders(false);
    }
  }, [currencySupportedOnly]);

  const fetchGames = useCallback(
    async (offsetVal = 0, brand = selectedBrandId, query = gameSearch) => {
      try {
        setLoadingGames(true);
        const params = new URLSearchParams({
          type: "games",
          limit: "24",
          offset: String(offsetVal),
        });
        if (brand && brand !== "all") params.set("brand_id", brand);
        if (query.trim()) params.set("q", query.trim());
        if (currencySupportedOnly) params.set("currency_supported", "1");

        const res = await fetch(`/api/softapi/catalog?${params.toString()}`);
        const data = await res.json();
        if (Number(data?.code) === 0 && data?.data?.games) {
          setGames(data.data.games);
          setTotalGames(Number(data.data.total || data.data.games.length));
          setGameOffset(offsetVal);
        } else if (data?.msg) {
          toast.warning(data.msg);
        }
      } catch (err: any) {
        toast.error(err?.message || "Failed to fetch games");
      } finally {
        setLoadingGames(false);
      }
    },
    [selectedBrandId, gameSearch, currencySupportedOnly]
  );

  const handleDemoLaunch = async (gameUid: string, gameName?: string) => {
    try {
      setLaunchingGameUid(`demo-${gameUid}`);
      const res = await fetch(
        `/api/softapi/catalog?type=demo&game_uid=${encodeURIComponent(gameUid)}`
      );
      const data = await res.json();
      if (Number(data?.code) === 0 && data?.data?.url) {
        toast.success(`Opening Demo for ${gameName || `Game #${gameUid}`}`);
        window.open(data.data.url, "_blank", "noopener,noreferrer");
      } else {
        toast.error(data?.msg || `Demo failed (Code: ${data?.code ?? "Unknown"})`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Demo launch error");
    } finally {
      setLaunchingGameUid(null);
    }
  };

  const handleRealTestLaunch = async (gameUid: string, gameName?: string) => {
    try {
      setLaunchingGameUid(`launch-${gameUid}`);
      const res = await fetch("/api/softapi/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: testLaunchUserId || 1001,
          balance: Number(testLaunchBalance || 100),
          game_uid: gameUid,
          currency_code: defaultCurrency,
        }),
      });
      const data = await res.json();
      if (Number(data?.code) === 0 && data?.data?.url) {
        toast.success(`Game Launched! Opening ${gameName || `Game #${gameUid}`}`);
        window.open(data.data.url, "_blank", "noopener,noreferrer");
      } else {
        toast.error(
          `Launch Failed (Code ${data?.code}): ${
            data?.msg || "Check Token, 32-char Secret, IP Whitelist & GGR Wallet"
          }`
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Launch request failed");
    } finally {
      setLaunchingGameUid(null);
    }
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>Game Providers &amp; Catalog Explorer</CardTitle>
            <CardDescription>
              Fetch live providers (/api/v1/providers), browse games (/api/v1/games), launch Demo free play or test encrypted launch.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 bg-gray-800/80 px-3 py-1.5 rounded-md border border-gray-700">
              <Switch
                id="currency-filter"
                checked={currencySupportedOnly}
                onCheckedChange={setCurrencySupportedOnly}
              />
              <Label htmlFor="currency-filter" className="text-xs text-gray-300 cursor-pointer">
                Supported Currency Only (currency_supported=1)
              </Label>
            </div>
            <Button onClick={fetchProviders} disabled={loadingProviders} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loadingProviders ? "Loading..." : "Load Providers"}
            </Button>
            <Button onClick={() => fetchGames(0)} disabled={loadingGames} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {loadingGames ? "Loading..." : "Load Games"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {providers.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
              Active Providers ({providers.length}) — Click to filter games by brand_id
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-60 overflow-y-auto pr-1 scrollbar-sm">
              <button
                type="button"
                onClick={() => {
                  setSelectedBrandId("all");
                  fetchGames(0, "all", gameSearch);
                }}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedBrandId === "all"
                    ? "bg-amber-500/20 border-amber-500 text-white"
                    : "bg-gray-800/60 border-gray-700/80 text-gray-300 hover:border-gray-600"
                }`}
              >
                <div className="font-bold text-sm">All Providers</div>
                <div className="text-xs text-gray-400 mt-1">Full Catalog</div>
              </button>
              {providers.map((p) => (
                <button
                  type="button"
                  key={p.brand_id}
                  onClick={() => {
                    const bId = String(p.brand_id);
                    setSelectedBrandId(bId);
                    fetchGames(0, bId, gameSearch);
                  }}
                  className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between ${
                    selectedBrandId === String(p.brand_id)
                      ? "bg-amber-500/20 border-amber-500 text-white"
                      : "bg-gray-800/60 border-gray-700/80 text-gray-300 hover:border-gray-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-amber-400">#{p.brand_id}</span>
                    {p.currency_supported && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                  </div>
                  <div className="font-semibold text-sm truncate mt-1">{p.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{p.game_count ?? 0} games</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-gray-800/40 p-4 rounded-lg border border-gray-800">
          <div className="md:col-span-5">
            <Label className="text-xs text-gray-400">Search Game Name or UID (e.g. Aviator, 737)</Label>
            <div className="flex gap-2 mt-1">
              <Input value={gameSearch} onChange={(e) => setGameSearch(e.target.value)} placeholder="Search games..." className="bg-gray-900 border-gray-700" />
              <Button onClick={() => fetchGames(0)} disabled={loadingGames} variant="secondary">Search</Button>
            </div>
          </div>
          <div className="md:col-span-3">
            <Label className="text-xs text-gray-400">Brand ID Filter</Label>
            <Input
              value={selectedBrandId === "all" ? "" : selectedBrandId}
              onChange={(e) => setSelectedBrandId(e.target.value.trim() || "all")}
              placeholder="All (or e.g. 12)"
              className="bg-gray-900 border-gray-700 mt-1"
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs text-gray-400">Test Launch User ID</Label>
            <Input value={testLaunchUserId} onChange={(e) => setTestLaunchUserId(e.target.value)} placeholder="1001" className="bg-gray-900 border-gray-700 mt-1" />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs text-gray-400">Test Starting Balance</Label>
            <Input type="number" value={testLaunchBalance} onChange={(e) => setTestLaunchBalance(e.target.value)} placeholder="1000" className="bg-gray-900 border-gray-700 mt-1" />
          </div>
        </div>

        {loadingGames ? (
          <div className="py-16 flex justify-center"><CookieLoader /></div>
        ) : games.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Showing {gameOffset + 1} – {Math.min(gameOffset + games.length, totalGames)} of {totalGames} games</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={gameOffset === 0} onClick={() => fetchGames(Math.max(0, gameOffset - 24))} className="border-gray-700 bg-gray-800">Previous</Button>
                <Button size="sm" variant="outline" disabled={gameOffset + 24 >= totalGames} onClick={() => fetchGames(gameOffset + 24)} className="border-gray-700 bg-gray-800">Next Page</Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {games.map((g) => (
                <div key={g.game_uid} className="rounded-xl border border-gray-800 bg-gray-950/70 overflow-hidden flex flex-col justify-between hover:border-amber-500/40 transition-all">
                  <div className="p-4 flex items-start gap-3">
                    {g.logo ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={g.logo} alt={g.name} className="w-14 h-14 rounded-lg object-cover bg-gray-800 shrink-0" />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold shrink-0">#{g.game_uid}</div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/30 text-amber-400">UID: {g.game_uid}</Badge>
                        {g.category && <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-gray-700 text-gray-400">{g.category}</Badge>}
                      </div>
                      <h4 className="font-semibold text-white text-sm truncate mt-1">{g.name}</h4>
                      <p className="text-xs text-gray-400 truncate">{g.provider || `Brand #${g.brand_id}`}</p>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 bg-gray-900 border-t border-gray-800 flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={launchingGameUid === `demo-${g.game_uid}`} onClick={() => handleDemoLaunch(g.game_uid, g.name)} className="flex-1 h-8 text-xs border-gray-700 hover:bg-gray-800">
                      {launchingGameUid === `demo-${g.game_uid}` ? "..." : "Demo"}
                    </Button>
                    <Button size="sm" disabled={launchingGameUid === `launch-${g.game_uid}`} onClick={() => handleRealTestLaunch(g.game_uid, g.name)} className="flex-1 h-8 text-xs bg-amber-500 hover:bg-amber-600 text-black font-semibold">
                      {launchingGameUid === `launch-${g.game_uid}` ? "..." : "Launch"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onSelectGameForFreeSpins(String(g.game_uid), g.name)} title="Give Free Spins on this game" className="h-8 px-2 text-xs text-emerald-400 hover:text-emerald-300">
                      +Spins
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl">
            <p className="text-gray-400 text-sm">
              Click <strong>&ldquo;Load Providers&rdquo;</strong> or <strong>&ldquo;Load Games&rdquo;</strong> above to browse the live SoftAPI catalog, or test Quick Launch with <strong>#737 (Aviator)</strong>:
            </p>
            <div className="flex justify-center gap-3 mt-4">
              <Button variant="outline" onClick={() => handleDemoLaunch("737", "Aviator")} className="border-amber-500/40 text-amber-400">Test Aviator Demo (#737)</Button>
              <Button onClick={() => handleRealTestLaunch("737", "Aviator")} className="bg-amber-500 hover:bg-amber-600 text-black font-semibold">Test Aviator Encrypted Launch (#737)</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
