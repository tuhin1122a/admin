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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  CatalogProvidersStrip,
  ProviderItem,
} from "./CatalogProvidersStrip";
import { CatalogGamesGrid, GameItem } from "./CatalogGamesGrid";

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
        toast.error(
          data?.msg || `Demo failed (Code: ${data?.code ?? "Unknown"})`
        );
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
        toast.success(
          `Game Launched! Opening ${gameName || `Game #${gameUid}`}`
        );
        window.open(data.data.url, "_blank", "noopener,noreferrer");
      } else {
        toast.error(
          `Launch Failed (Code ${data?.code}): ${
            data?.msg ||
            "Check Token, 32-char Secret, IP Whitelist & GGR Wallet"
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
              Fetch live providers (/api/v1/providers), browse games
              (/api/v1/games), launch Demo free play or test encrypted launch.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 bg-gray-800/80 px-3 py-1.5 rounded-md border border-gray-700">
              <Switch
                id="currency-filter"
                checked={currencySupportedOnly}
                onCheckedChange={setCurrencySupportedOnly}
              />
              <Label
                htmlFor="currency-filter"
                className="text-xs text-gray-300 cursor-pointer"
              >
                Supported Currency Only (currency_supported=1)
              </Label>
            </div>
            <Button
              onClick={fetchProviders}
              disabled={loadingProviders}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loadingProviders ? "Loading..." : "Load Providers"}
            </Button>
            <Button
              onClick={() => fetchGames(0)}
              disabled={loadingGames}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loadingGames ? "Loading..." : "Load Games"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <CatalogProvidersStrip
          providers={providers}
          selectedBrandId={selectedBrandId}
          onSelectBrand={(bId) => {
            setSelectedBrandId(bId);
            fetchGames(0, bId, gameSearch);
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-gray-800/40 p-4 rounded-lg border border-gray-800">
          <div className="md:col-span-5">
            <Label className="text-xs text-gray-400">
              Search Game Name or UID (e.g. Aviator, 737)
            </Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={gameSearch}
                onChange={(e) => setGameSearch(e.target.value)}
                placeholder="Search games..."
                className="bg-gray-900 border-gray-700"
              />
              <Button
                onClick={() => fetchGames(0)}
                disabled={loadingGames}
                variant="secondary"
              >
                Search
              </Button>
            </div>
          </div>
          <div className="md:col-span-3">
            <Label className="text-xs text-gray-400">Brand ID Filter</Label>
            <Input
              value={selectedBrandId === "all" ? "" : selectedBrandId}
              onChange={(e) =>
                setSelectedBrandId(e.target.value.trim() || "all")
              }
              placeholder="All (or e.g. 12)"
              className="bg-gray-900 border-gray-700 mt-1"
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs text-gray-400">
              Test Launch User ID
            </Label>
            <Input
              value={testLaunchUserId}
              onChange={(e) => setTestLaunchUserId(e.target.value)}
              placeholder="1001"
              className="bg-gray-900 border-gray-700 mt-1"
            />
          </div>
          <div className="md:col-span-2">
            <Label className="text-xs text-gray-400">
              Test Starting Balance
            </Label>
            <Input
              type="number"
              value={testLaunchBalance}
              onChange={(e) => setTestLaunchBalance(e.target.value)}
              placeholder="1000"
              className="bg-gray-900 border-gray-700 mt-1"
            />
          </div>
        </div>

        <CatalogGamesGrid
          loadingGames={loadingGames}
          games={games}
          gameOffset={gameOffset}
          totalGames={totalGames}
          launchingGameUid={launchingGameUid}
          onPageChange={(offset) => fetchGames(offset)}
          onDemoLaunch={handleDemoLaunch}
          onRealTestLaunch={handleRealTestLaunch}
          onSelectGameForFreeSpins={onSelectGameForFreeSpins}
        />
      </CardContent>
    </Card>
  );
}
