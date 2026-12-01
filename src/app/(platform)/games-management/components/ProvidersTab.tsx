"use client";

import React, { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { CATEGORY_OPTIONS, ProviderRow } from "../types";

interface Props {
  providers: ProviderRow[];
  syncingProviders: boolean;
  updatingBrandId: string | null;
  onUpdateField: (brandId: string, payload: Record<string, any>, msg?: string) => Promise<boolean>;
  onSetSerial: (brandId: string, serial: number, displayName?: string) => void;
  onMoveOrder: (brandId: string, dir: -1 | 1, displayName?: string) => void;
  onBulkToggle: (brandIds: string[], nextActive: boolean) => void;
  onEditProvider: (p: ProviderRow) => void;
  onOpenGames: (brandId: string) => void;
}

export function ProvidersTab({
  providers,
  syncingProviders,
  updatingBrandId,
  onUpdateField,
  onSetSerial,
  onMoveOrder,
  onBulkToggle,
  onEditProvider,
  onOpenGames,
}: Props) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return providers.filter((p) => {
      if (q) {
        const hit = p.name.toLowerCase().includes(q) || (p.customName || "").toLowerCase().includes(q) || p.brandId.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (catFilter !== "all") {
        const cats = p.categories?.length ? p.categories : [p.category];
        if (p.category !== catFilter && !cats.includes(catFilter)) return false;
      }
      if (statusFilter === "active" && !p.isActive) return false;
      if (statusFilter === "inactive" && p.isActive) return false;
      return true;
    });
  }, [providers, search, catFilter, statusFilter]);

  const filteredIds = filtered.map((p) => p.brandId);

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader className="pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Game Providers Control</CardTitle>
            <CardDescription className="text-xs">Inactive providers are automatically hidden from all player tabs, filters, and game lists.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => onBulkToggle(filteredIds, true)} disabled={syncingProviders || filteredIds.length === 0} className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10">
              Enable Filtered ({filteredIds.length})
            </Button>
            <Button size="sm" variant="outline" onClick={() => onBulkToggle(filteredIds, false)} disabled={syncingProviders || filteredIds.length === 0} className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10">
              Disable Filtered ({filteredIds.length})
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search provider name or Brand ID..." className="pl-9 bg-gray-950 border-gray-800" />
          </div>
          <div className="md:col-span-4">
            <Select value={catFilter} onValueChange={setCatFilter}>
              <SelectTrigger className="w-full bg-gray-950 border-gray-800"><SelectValue placeholder="Filter Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORY_OPTIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full bg-gray-950 border-gray-800"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border border-gray-800 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800">
                <TableHead className="w-[70px]">Serial</TableHead>
                <TableHead className="w-[80px]">Brand #</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead className="w-[165px]">Primary Category</TableHead>
                <TableHead className="w-[210px]">Serial Position</TableHead>
                <TableHead>Games</TableHead>
                <TableHead className="w-[140px]">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const logoBroken = brokenLogos[p.brandId];
                const globalIdx = providers.findIndex((item) => item.brandId === p.brandId);
                const serialNum = globalIdx >= 0 ? globalIdx + 1 : p.sortOrder;
                return (
                  <TableRow key={p.brandId} className={`border-gray-800/80 ${!p.isActive ? "opacity-65 bg-rose-950/10" : ""}`}>
                    <TableCell>
                      <Badge className={`font-mono text-xs ${serialNum === 1 ? "bg-amber-500 text-black font-bold" : serialNum <= 5 ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-gray-800 text-gray-300"}`}>
                        #{serialNum}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-amber-400 font-semibold">#{p.brandId}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {!logoBroken && p.logo ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={p.logo} alt={p.displayName} className="w-12 h-8 object-contain rounded bg-gray-950 p-1 border border-gray-800 shrink-0" onError={() => setBrokenLogos((prev) => ({ ...prev, [p.brandId]: true }))} />
                        ) : (
                          <div className="w-12 h-8 rounded bg-gray-800 flex items-center justify-center text-[10px] font-bold text-gray-300 shrink-0">{p.brandId}</div>
                        )}
                        <div>
                          <div className="font-semibold text-white text-sm">{p.displayName}</div>
                          {p.customName && p.customName !== p.name && <div className="text-[11px] text-gray-400">SoftAPI: {p.name}</div>}
                          {p.categories?.length > 1 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {p.categories.map((cat) => <span key={cat} className="text-[10px] px-1.5 rounded bg-gray-800 text-gray-300">{cat}</span>)}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select value={p.category} onValueChange={(val) => onUpdateField(p.brandId, { category: val }, `${p.displayName} category set to ${val}`)}>
                        <SelectTrigger className="h-8 text-xs bg-gray-950 border-gray-800"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {CATEGORY_OPTIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          min={1}
                          defaultValue={serialNum}
                          key={`${p.brandId}-${serialNum}-${p.sortOrder}`}
                          disabled={updatingBrandId === p.brandId}
                          onBlur={(e) => {
                            const nextSerial = Number(e.target.value);
                            if (Number.isFinite(nextSerial) && nextSerial >= 1 && nextSerial !== serialNum) {
                              onSetSerial(p.brandId, nextSerial, p.displayName);
                            }
                          }}
                          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                          className="h-8 w-16 text-xs font-mono bg-gray-950 border-gray-800"
                        />
                        <Button size="sm" variant="ghost" title="Move Up" disabled={updatingBrandId === p.brandId || globalIdx <= 0} onClick={() => onMoveOrder(p.brandId, -1, p.displayName)} className="h-7 w-7 p-0 text-gray-300 hover:text-white"><ArrowUp className="w-3.5 h-3.5" /></Button>
                        <Button size="sm" variant="ghost" title="Move Down" disabled={updatingBrandId === p.brandId || globalIdx < 0 || globalIdx >= providers.length - 1} onClick={() => onMoveOrder(p.brandId, 1, p.displayName)} className="h-7 w-7 p-0 text-gray-300 hover:text-white"><ArrowDown className="w-3.5 h-3.5" /></Button>
                        {serialNum !== 1 && (
                          <Button size="sm" variant="outline" disabled={updatingBrandId === p.brandId} onClick={() => onSetSerial(p.brandId, 1, p.displayName)} className="h-7 px-2 text-[10px] font-bold border-amber-500/40 text-amber-400 hover:bg-amber-500/15">#1 Top</Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-gray-300">{p.gameCount}</span>
                        {p.currencySupported && <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-emerald-500/30 text-emerald-400">BDT</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={p.isActive} disabled={updatingBrandId === p.brandId} onCheckedChange={(checked) => onUpdateField(p.brandId, { isActive: checked }, `${p.displayName} is now ${checked ? "Active" : "Inactive"}`)} />
                        <span className={`text-xs font-semibold ${p.isActive ? "text-emerald-400" : "text-rose-400"}`}>{p.isActive ? "Active" : "Inactive"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs border-gray-700" onClick={() => onEditProvider(p)}>Edit</Button>
                        <Button size="sm" variant="secondary" className="h-7 px-2 text-xs" onClick={() => onOpenGames(p.brandId)}>Games &amp; Serial</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center py-10 text-gray-500 text-sm">No providers match your filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
