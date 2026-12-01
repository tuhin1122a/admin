import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  Trash2,
} from "lucide-react";
import type { BannerItem } from "../types";

interface BannersGridViewProps {
  banners: BannerItem[];
  togglingId: string | null;
  deletingId: string | null;
  onPreview: (url: string) => void;
  onToggleActive: (banner: BannerItem, nextActive: boolean) => void;
  onMoveOrder: (banner: BannerItem, direction: "up" | "down") => void;
  onEdit: (banner: BannerItem) => void;
  onDelete: (banner: BannerItem) => void;
}

export function BannersGridView({
  banners,
  togglingId,
  deletingId,
  onPreview,
  onToggleActive,
  onMoveOrder,
  onEdit,
  onDelete,
}: BannersGridViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {banners.map((b) => (
        <Card
          key={b.id}
          className={`bg-gray-900 border transition-all overflow-hidden ${
            b.isActive
              ? "border-emerald-500/40 shadow-lg shadow-emerald-950/20"
              : "border-gray-800 opacity-80 hover:opacity-100"
          }`}
        >
          <div className="relative aspect-[16/7] w-full bg-gray-950 overflow-hidden group">
            <img
              src={b.imageUrl}
              alt={b.title || "Banner"}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
              onClick={() => onPreview(b.imageUrl)}
            />

            <div className="absolute top-2 left-2 flex items-center gap-1.5">
              <Badge
                className={`text-[10px] font-bold ${
                  b.isActive
                    ? "bg-emerald-500 text-black"
                    : "bg-gray-800/90 text-gray-300 border border-gray-700"
                }`}
              >
                {b.isActive ? "ACTIVE" : "HIDDEN"}
              </Badge>
              <Badge className="bg-black/70 text-gray-300 border border-gray-700/60 font-mono text-[10px]">
                #{b.sortOrder}
              </Badge>
            </div>

            <div
              onClick={() => onPreview(b.imageUrl)}
              className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            >
              <span className="px-3 py-1.5 rounded-full bg-black/70 text-white text-xs flex items-center gap-1.5 border border-white/20">
                <Eye className="w-3.5 h-3.5" /> Click to View Full
              </span>
            </div>
          </div>

          <CardContent className="p-4 space-y-3">
            <div>
              <h3
                className="font-semibold text-white text-sm truncate"
                title={b.title || "Banner"}
              >
                {b.title || "Untitled Banner"}
              </h3>
              {b.linkUrl ? (
                <a
                  href={b.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-blue-400 hover:underline flex items-center gap-1 truncate mt-0.5"
                >
                  <ExternalLink className="w-3 h-3 shrink-0" />
                  <span className="truncate">{b.linkUrl}</span>
                </a>
              ) : (
                <span className="text-[11px] text-gray-500 italic">
                  No click link
                </span>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800">
              <div className="flex items-center gap-2">
                <Switch
                  checked={b.isActive}
                  disabled={togglingId === b.id}
                  onCheckedChange={(checked) => onToggleActive(b, checked)}
                />
                <span
                  className={`text-xs font-semibold ${
                    b.isActive ? "text-emerald-400" : "text-gray-400"
                  }`}
                >
                  {b.isActive ? "Live on Web" : "Hidden"}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onMoveOrder(b, "up")}
                  className="h-7 w-7 p-0 text-gray-400 hover:text-white"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onMoveOrder(b, "down")}
                  className="h-7 w-7 p-0 text-gray-400 hover:text-white"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
              <span className="text-[10px] text-gray-500 font-mono">
                {moment(b.createdAt).format("DD MMM YYYY")}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(b)}
                  className="h-7 px-2 text-xs border-gray-700 text-gray-300 hover:text-white"
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={deletingId === b.id}
                  onClick={() => onDelete(b)}
                  className="h-7 px-2 text-xs"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
