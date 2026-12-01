"use client";

import React, { useState } from "react";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Flame, RefreshCw } from "lucide-react";
import { CatalogGameRow, ProviderRow } from "../types";

interface Props {
  providers: ProviderRow[];
  games: CatalogGameRow[];
  totalGames: number;
  loadingGames: boolean;
  selectedBrandId: string;
  setSelectedBrandId: (v: string) => void;
  gameSearch: string;
  setGameSearch: (v: string) => void;
  currencyOnly: boolean;
  setCurrencyOnly: (v: boolean) => void;
  gameOffset: number;
  updatingGameUid: string | null;
  togglingHotUid: string | null;
  launchingDemoUid: string | null;
  downloadingBulk: boolean;
  onLoadGames: (offset?: number, brand?: string, query?: string, curOnly?: boolean) => void;
  onUpdateGame: (g: CatalogGameRow, payload: Record<string, any>, msg?: string) => void;
  onToggleHot: (g: CatalogGameRow) => void;
  onDemoLaunch: (uid: string, name?: string) => void;
  onBulkDownload: () => void;
  onEditGame: (g: CatalogGameRow) => void;
}

export function GamesTab({
  providers,
  games,
  totalGames,
  loadingGames,
  selectedBrandId,
  setSelectedBrandId,
  gameSearch,
  setGameSearch,
  currencyOnly,
  setCurrencyOnly,
  gameOffset,
  updatingGameUid,
  togglingHotUid,
  launchingDemoUid,
  downloadingBulk,
  onLoadGames,
  onUpdateGame,
  onToggleHot,
  onDemoLaunch,
  onBulkDownload,
  onEditGame,
}: Props) {
  const [brokenImgs, setBrokenImgs] = useState<Record<string, boolean>>({});

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <CardTitle>All Games Explorer</CardTitle>
            <CardDescription className="text-xs">Browse all SoftAPI games, preview demos, and add or remove games from Hot Games.</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" disabled={downloadingBulk || games.length === 0} onClick={onBulkDownload} className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 text-xs h-8 cursor-pointer">
              {downloadingBulk ? <><RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />Downloading...</> : <><i className="fas fa-cloud-arrow-down mr-1.5 text-xs"></i>Download Images to Server</>}
            </Button>
            <div className="flex items-center space-x-2 bg-gray-800/80 px-3 py-1.5 rounded-md border border-gray-700">
              <Switch id="games-currency-only" checked={currencyOnly} onCheckedChange={(c) => { setCurrencyOnly(c); onLoadGames(0, selectedBrandId, gameSearch, c); }} />
              <Label htmlFor="games-currency-only" className="text-xs text-gray-300 cursor-pointer">Supported Currency Only</Label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4">
          <div className="md:col-span-5">
            <Label className="text-xs text-gray-400">Provider</Label>
            <Select value={selectedBrandId} onValueChange={(val) => { setSelectedBrandId(val); onLoadGames(0, val, gameSearch, currencyOnly); }}>
              <SelectTrigger className="w-full bg-gray-950 border-gray-800 mt-1"><SelectValue placeholder="Select Provider" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Providers</SelectItem>
                {providers.map((p) => (
                  <SelectItem key={p.brandId} value={p.brandId}>#{p.brandId} - {p.displayName} {!p.isActive ? "(Inactive)" : ""}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-5">
            <Label className="text-xs text-gray-400">Search Game Name or UID</Label>
            <Input value={gameSearch} onChange={(e) => setGameSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onLoadGames(0, selectedBrandId, gameSearch, currencyOnly); }} placeholder="e.g. Aviator, Super Ace, 737..." className="bg-gray-950 border-gray-800 mt-1" />
          </div>
          <div className="md:col-span-2 flex items-end">
            <Button onClick={() => onLoadGames(0, selectedBrandId, gameSearch, currencyOnly)} disabled={loadingGames} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
              {loadingGames ? "Loading..." : "Search Games"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {loadingGames ? (
          <div className="py-16 flex justify-center"><CookieLoader /></div>
        ) : games.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Showing {gameOffset + 1} – {Math.min(gameOffset + games.length, totalGames)} of {totalGames} games</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={gameOffset === 0} onClick={() => onLoadGames(Math.max(0, gameOffset - 24), selectedBrandId, gameSearch, currencyOnly)} className="border-gray-700 bg-gray-800">Previous</Button>
                <Button size="sm" variant="outline" disabled={gameOffset + 24 >= totalGames} onClick={() => onLoadGames(gameOffset + 24, selectedBrandId, gameSearch, currencyOnly)} className="border-gray-700 bg-gray-800">Next Page</Button>
              </div>
            </div>

            <div className="rounded-md border border-gray-800 overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-950/70">
                  <TableRow className="border-gray-800 hover:bg-transparent">
                    <TableHead className="w-[190px] text-gray-400">Serial</TableHead>
                    <TableHead className="text-gray-400">Game</TableHead>
                    <TableHead className="text-gray-400">UID</TableHead>
                    <TableHead className="text-gray-400">Provider</TableHead>
                    <TableHead className="text-gray-400">Category</TableHead>
                    <TableHead className="text-gray-400">Status</TableHead>
                    <TableHead className="text-right text-gray-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {games.map((g, idx) => {
                    const imgBroken = brokenImgs[g.game_uid];
                    const thumb = g.logo || `https://igamingapis.com/img/${g.game_uid}.png`;
                    const currentSerial = g.hasCustomOrder && g.sortOrder && g.sortOrder < 9999 ? g.sortOrder : g.providerSerial ?? gameOffset + idx + 1;
                    const isGameActive = g.isGameActive !== false;

                    return (
                      <TableRow key={`${g.game_uid}-${g.brand_id}`} className={`border-gray-800 transition-colors ${!isGameActive ? "bg-rose-950/10 opacity-70" : g.isHot ? "bg-amber-950/10 hover:bg-amber-950/20" : "hover:bg-gray-800/40"}`}>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Input
                              type="number"
                              min={1}
                              defaultValue={g.hasCustomOrder && g.sortOrder ? g.sortOrder : currentSerial}
                              key={`serial-${g.game_uid}-${g.sortOrder}-${currentSerial}`}
                              disabled={updatingGameUid === g.game_uid}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val) && val >= 1 && val !== g.sortOrder) {
                                  onUpdateGame(g, { sortOrder: Math.trunc(val) }, `"${g.name}" set to Serial #${Math.trunc(val)}`);
                                }
                              }}
                              onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                              className="h-7 w-14 px-1.5 text-xs font-mono bg-gray-950 border-gray-700"
                            />
                            <Button size="sm" variant="outline" disabled={updatingGameUid === g.game_uid} onClick={() => onUpdateGame(g, { action: "move-top" }, `"${g.name}" moved to #1`)} className="h-7 px-2 text-[10px] font-bold border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/15">#1 Top</Button>
                            {g.hasCustomOrder && (
                              <Button size="sm" variant="ghost" disabled={updatingGameUid === g.game_uid} onClick={() => onUpdateGame(g, { action: "reset-serial" }, `Reset serial for "${g.name}"`)} className="h-7 px-1.5 text-[10px] text-gray-400 hover:text-white">Reset</Button>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <div className="relative group cursor-pointer shrink-0" title="Click to change game image" onClick={() => onEditGame(g)}>
                              {!imgBroken && thumb ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={thumb} alt={g.name} className="w-11 h-11 rounded-lg object-cover bg-gray-800 border border-gray-700/60 group-hover:border-amber-400" onError={() => setBrokenImgs((prev) => ({ ...prev, [g.game_uid]: true }))} />
                              ) : (
                                <div className="w-11 h-11 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] font-bold text-amber-400">#{g.game_uid}</div>
                              )}
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center"><i className="fas fa-camera text-white text-xs"></i></div>
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-white text-sm truncate max-w-[220px]">{g.name}</span>
                                {g.isHot && <Badge className="text-[10px] px-1.5 py-0 bg-amber-500 text-black font-bold shrink-0">HOT</Badge>}
                              </div>
                              {g.hasCustomOrder && <span className="text-[10px] text-emerald-400 font-medium">Custom Serial #{currentSerial}</span>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="text-[11px] px-2 py-0.5 border-amber-500/30 text-amber-400 font-mono">{g.game_uid}</Badge></TableCell>
                        <TableCell><div className="text-xs text-gray-200 font-medium">{g.provider}{!g.providerActive && <span className="ml-1 text-rose-400">(Disabled)</span>}</div></TableCell>
                        <TableCell><Badge variant="secondary" className="text-[11px] capitalize bg-gray-800 text-gray-300">{g.category || "slots"}</Badge></TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch checked={isGameActive} disabled={updatingGameUid === g.game_uid} onCheckedChange={(c) => onUpdateGame(g, { isActive: c }, `"${g.name}" is now ${c ? "Active" : "Hidden"}`)} />
                            <span className={`text-xs font-semibold ${isGameActive ? "text-emerald-400" : "text-rose-400"}`}>{isGameActive ? "Active" : "Hidden"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button size="sm" variant="outline" onClick={() => onEditGame(g)} className="h-7 px-2 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer"><i className="fas fa-image mr-1 text-[10px]"></i>Edit</Button>
                            <Button size="sm" variant="outline" disabled={launchingDemoUid === g.game_uid} onClick={() => onDemoLaunch(g.game_uid, g.name)} className="h-7 px-2 text-xs border-gray-700">{launchingDemoUid === g.game_uid ? "..." : "Demo"}</Button>
                            <Button size="sm" disabled={togglingHotUid === g.game_uid} onClick={() => onToggleHot(g)} className={`h-7 px-2.5 text-xs font-semibold ${g.isHot ? "bg-amber-500 hover:bg-amber-600 text-black" : "bg-gray-800 hover:bg-emerald-600 text-white"}`}>
                              <Flame className="w-3.5 h-3.5 mr-1" />{g.isHot ? "Hot" : "+ Hot"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-gray-500 text-sm">No games found. Try selecting a provider or searching by game name / UID.</div>
        )}
      </CardContent>
    </Card>
  );
}
