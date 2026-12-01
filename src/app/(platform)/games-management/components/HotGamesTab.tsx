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
import { ArrowDown, ArrowUp, Sparkles, Trash2 } from "lucide-react";
import { CATEGORY_OPTIONS, CatalogGameRow, HotGameRow } from "../types";

interface Props {
  hotGames: HotGameRow[];
  loadingHot: boolean;
  onQuickAdd: (uid: string, name: string, category: string) => Promise<boolean>;
  onUpdateHot: (id: string, payload: Record<string, any>, msg?: string) => void;
  onMoveHot: (index: number, direction: -1 | 1) => void;
  onDeleteHot: (row: HotGameRow) => void;
  onEditGame: (game: CatalogGameRow) => void;
}

export function HotGamesTab({
  hotGames,
  loadingHot,
  onQuickAdd,
  onUpdateHot,
  onMoveHot,
  onDeleteHot,
  onEditGame,
}: Props) {
  const [quickUid, setQuickUid] = useState("");
  const [quickName, setQuickName] = useState("");
  const [quickCategory, setQuickCategory] = useState("slots");
  const [adding, setAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickUid.trim()) return;
    setAdding(true);
    const ok = await onQuickAdd(quickUid.trim(), quickName.trim(), quickCategory);
    setAdding(false);
    if (ok) {
      setQuickUid("");
      setQuickName("");
    }
  };

  const openEditor = (hg: HotGameRow) => {
    onEditGame({
      game_uid: hg.gameUid,
      name: hg.name,
      originalName: hg.name,
      logo: hg.img || `https://igamingapis.com/img/${hg.gameUid}.png`,
      provider: hg.providerDisplayName || hg.providerName || `Brand #${hg.brandId}`,
      brand_id: String(hg.brandId),
      category: hg.category,
      sortOrder: hg.sortOrder,
      isHot: true,
      isGameActive: hg.isActive,
      hasCustomOrder: false,
      providerActive: hg.providerActive !== false,
    });
  };

  return (
    <div className="space-y-4">
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-400" />Quick Add Game to Hot Games</CardTitle>
          <CardDescription className="text-xs">Enter a SoftAPI Game UID directly or pick from All Games Catalog.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-3">
              <Label className="text-xs text-gray-400">Game UID *</Label>
              <Input required value={quickUid} onChange={(e) => setQuickUid(e.target.value)} placeholder="e.g. 737" className="bg-gray-950 border-gray-800 mt-1 font-mono" />
            </div>
            <div className="md:col-span-4">
              <Label className="text-xs text-gray-400">Game Name (Optional auto-lookup)</Label>
              <Input value={quickName} onChange={(e) => setQuickName(e.target.value)} placeholder="e.g. Aviator" className="bg-gray-950 border-gray-800 mt-1" />
            </div>
            <div className="md:col-span-3">
              <Label className="text-xs text-gray-400">Category</Label>
              <Select value={quickCategory} onValueChange={setQuickCategory}>
                <SelectTrigger className="w-full bg-gray-950 border-gray-800 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 flex items-end">
              <Button type="submit" disabled={adding} className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold">{adding ? "Adding..." : "+ Add Hot"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg">Curated Hot Games List</CardTitle>
          <CardDescription className="text-xs">Players see active Hot Games on Home and /hot in the exact order listed here.</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingHot ? (
            <div className="py-10 flex justify-center"><CookieLoader /></div>
          ) : (
            <div className="rounded-md border border-gray-800 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead className="w-[120px]">Order</TableHead>
                    <TableHead>Game</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead className="w-[150px]">Category</TableHead>
                    <TableHead className="w-[130px]">Visible</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hotGames.map((hg, idx) => (
                    <TableRow key={hg.id} className={`border-gray-800/80 ${!hg.isActive || hg.providerActive === false ? "opacity-65" : ""}`}>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled={idx === 0} onClick={() => onMoveHot(idx, -1)}><ArrowUp className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled={idx === hotGames.length - 1} onClick={() => onMoveHot(idx, 1)}><ArrowDown className="w-3.5 h-3.5" /></Button>
                          <span className="font-mono text-xs text-gray-400 ml-1">#{idx + 1}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative group cursor-pointer shrink-0" title="Click to edit image" onClick={() => openEditor(hg)}>
                            {hg.img ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={hg.img} alt={hg.name} className="w-11 h-11 rounded-md object-cover bg-gray-800 shrink-0 border border-gray-700/60 group-hover:border-amber-400" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                            ) : (
                              <div className="w-11 h-11 rounded-md bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] font-bold text-amber-400">#{hg.gameUid}</div>
                            )}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 rounded-md flex items-center justify-center"><i className="fas fa-camera text-white text-xs"></i></div>
                          </div>
                          <div>
                            <div className="font-semibold text-white text-sm">{hg.name}</div>
                            <div className="text-xs font-mono text-amber-400">UID: {hg.gameUid}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-gray-300">{hg.providerDisplayName || hg.providerName || `Brand #${hg.brandId}`}</span>
                          {hg.providerActive === false && <Badge variant="outline" className="w-fit text-[10px] border-rose-500/40 text-rose-400">Provider Disabled</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select value={hg.category} onValueChange={(val) => onUpdateHot(hg.id, { category: val }, "Category updated")}>
                          <SelectTrigger className="h-8 text-xs bg-gray-950 border-gray-800"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {CATEGORY_OPTIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch checked={hg.isActive} onCheckedChange={(checked) => onUpdateHot(hg.id, { isActive: checked }, `${hg.name} is now ${checked ? "Visible" : "Hidden"}`)} />
                          <span className={`text-xs ${hg.isActive ? "text-emerald-400" : "text-gray-400"}`}>{hg.isActive ? "Active" : "Hidden"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer" onClick={() => openEditor(hg)}>
                            <i className="fas fa-image mr-1 text-[10px]"></i> Edit
                          </Button>
                          <Button size="sm" variant="destructive" className="h-8 px-2.5 text-xs" onClick={() => onDeleteHot(hg)}>
                            <Trash2 className="w-3.5 h-3.5 mr-1" />Remove
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {hotGames.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center py-10 text-gray-500 text-sm">No Hot Games added yet.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
