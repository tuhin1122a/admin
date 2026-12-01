"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { CATEGORY_OPTIONS, CatalogGameRow, ProviderRow } from "../types";

interface ProviderModalProps {
  provider: ProviderRow | null;
  onClose: () => void;
  onSave: (brandId: string, payload: Record<string, any>, msg?: string) => Promise<boolean>;
}

export function EditProviderModal({ provider, onClose, onSave }: ProviderModalProps) {
  const [customName, setCustomName] = useState(provider?.customName || "");
  const [logo, setLogo] = useState(provider?.logo || "");
  const [category, setCategory] = useState(provider?.category || "slots");
  const [categories, setCategories] = useState<string[]>(
    provider?.categories?.length ? provider.categories : [provider?.category || "slots"]
  );
  const [sortOrder, setSortOrder] = useState(String(provider?.sortOrder ?? 0));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider) return;
    setSaving(true);
    const cleanedCats = Array.from(new Set([category, ...categories.filter(Boolean)]));
    const ok = await onSave(
      provider.brandId,
      {
        customName: customName.trim(),
        logo: logo.trim(),
        category,
        categories: cleanedCats,
        sortOrder: Number(sortOrder) || 0,
      },
      `Updated ${customName.trim() || provider.name}`
    );
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Dialog open={Boolean(provider)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Edit Provider #{provider?.brandId} ({provider?.name})</DialogTitle>
          <DialogDescription className="text-xs text-gray-400">
            Customize player-facing display name, logo, categories, and sort order.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div>
            <Label className="text-xs">Custom Display Name (Optional)</Label>
            <Input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder={provider?.name} className="bg-gray-950 border-gray-800 mt-1" />
          </div>
          <div>
            <Label className="text-xs">Logo URL</Label>
            <Input value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://..." className="bg-gray-950 border-gray-800 mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Primary Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full bg-gray-950 border-gray-800 mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Sort Order</Label>
              <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="bg-gray-950 border-gray-800 mt-1 font-mono" />
            </div>
          </div>
          <div>
            <Label className="text-xs mb-2 block">Show in Additional Tabs</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((c) => {
                const selected = c.value === category || categories.includes(c.value);
                return (
                  <button
                    type="button"
                    key={c.value}
                    onClick={() => {
                      if (c.value === category) return;
                      setCategories((prev) => prev.includes(c.value) ? prev.filter((item) => item !== c.value) : [...prev, c.value]);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${selected ? "bg-emerald-500/20 border-emerald-500 text-emerald-300" : "bg-gray-950 border-gray-800 text-gray-400"}`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="border-gray-700 bg-gray-800 text-white">Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white">{saving ? "Saving..." : "Save Changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface GameModalProps {
  game: CatalogGameRow | null;
  onClose: () => void;
  onSaved: (gameUid: string, customName: string, img: string) => void;
}

export function EditGameModal({ game, onClose, onSaved }: GameModalProps) {
  const [customName, setCustomName] = useState(game && game.name !== game.originalName ? game.name : "");
  const [img, setImg] = useState(game ? game.logo || `https://igamingapis.com/img/${game.game_uid}.png` : "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        setImg(data.url);
        toast.success("Image uploaded successfully!");
      } else {
        toast.error(data.error || "Failed to upload image");
      }
    } catch {
      toast.error("Error uploading file");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!game) return;
    try {
      setSaving(true);
      const res = await fetch("/api/games-management/games", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameUid: game.game_uid,
          brandId: game.brand_id,
          name: game.name,
          customName: customName.trim() || null,
          img: img.trim() || null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Game "${game.name}" updated!`);
        onSaved(game.game_uid, customName.trim(), img.trim());
        onClose();
      } else {
        toast.error(data.error || "Failed to save game edit");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={Boolean(game)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><i className="fas fa-image text-amber-400"></i> Edit Game: {game?.name}</DialogTitle>
          <DialogDescription className="text-xs text-gray-400">
            UID: <span className="font-mono text-amber-400 font-bold">#{game?.game_uid}</span> | Provider: {game?.provider}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-950 border border-gray-800">
            <div className="text-[11px] font-medium text-gray-400 mb-2">Image Preview</div>
            {img ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={img} alt={game?.name} className="w-24 h-24 rounded-xl object-cover border-2 border-amber-500/40 shadow-lg" onError={(e) => { (e.target as HTMLImageElement).src = `https://igamingapis.com/img/${game?.game_uid}.png`; }} />
            ) : (
              <div className="w-24 h-24 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-xs text-gray-400">No Image</div>
            )}
          </div>
          <div className="p-3 rounded-lg bg-gray-950/60 border border-gray-800">
            <Label className="text-xs text-gray-200 font-semibold mb-1.5 flex items-center gap-1.5">
              <i className="fas fa-upload text-amber-400 text-xs"></i> Option 1: Upload from Device
            </Label>
            <input type="file" id="game-image-upload" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif" onChange={handleFileUpload} className="hidden" />
            <Button type="button" variant="outline" disabled={uploading} onClick={() => document.getElementById("game-image-upload")?.click()} className="w-full h-9 border-dashed border-gray-700 hover:border-amber-500 hover:bg-amber-500/10 text-xs text-gray-300">
              <i className={`fas ${uploading ? "fa-spinner fa-spin" : "fa-cloud-upload-alt"} mr-2 text-amber-400`}></i>
              {uploading ? "Uploading to Server..." : "Choose File to Upload directly to Server"}
            </Button>
          </div>
          <div>
            <Label className="text-xs text-gray-200 font-semibold mb-1">Option 2: Paste Image Link / URL</Label>
            <Input value={img} onChange={(e) => setImg(e.target.value)} placeholder="https://... or /uploads/games/..." className="bg-gray-950 border-gray-800 text-xs font-mono" />
          </div>
          <div>
            <Label className="text-xs text-gray-200 font-semibold mb-1">Custom Game Display Name (Optional)</Label>
            <Input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder={game?.originalName || game?.name} className="bg-gray-950 border-gray-800 text-xs" />
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="border-gray-700 bg-gray-800 text-white">Cancel</Button>
            <Button type="submit" disabled={saving || uploading} className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs">{saving ? "Saving..." : "Save Image & Name"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
