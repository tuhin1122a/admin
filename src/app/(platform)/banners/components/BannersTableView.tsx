import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { BannerItem } from "../types";

interface BannersTableViewProps {
  banners: BannerItem[];
  togglingId: string | null;
  deletingId: string | null;
  onPreview: (url: string) => void;
  onToggleActive: (banner: BannerItem, nextActive: boolean) => void;
  onMoveOrder: (banner: BannerItem, direction: "up" | "down") => void;
  onEdit: (banner: BannerItem) => void;
  onDelete: (banner: BannerItem) => void;
}

export function BannersTableView({
  banners,
  togglingId,
  deletingId,
  onPreview,
  onToggleActive,
  onMoveOrder,
  onEdit,
  onDelete,
}: BannersTableViewProps) {
  return (
    <Card className="bg-gray-900 border-gray-800 overflow-hidden">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-800 bg-gray-950/60">
              <TableHead className="w-[80px]">Order</TableHead>
              <TableHead>Banner Preview</TableHead>
              <TableHead>Title & Link</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {banners.map((b) => (
              <TableRow key={b.id} className="border-gray-800">
                <TableCell>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-xs font-bold text-amber-400">
                      #{b.sortOrder}
                    </span>
                    <div className="flex flex-col">
                      <button
                        onClick={() => onMoveOrder(b, "up")}
                        className="text-gray-500 hover:text-white leading-none"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onMoveOrder(b, "down")}
                        className="text-gray-500 hover:text-white leading-none"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div
                    className="w-28 h-12 rounded-md overflow-hidden bg-gray-950 border border-gray-800 cursor-pointer hover:border-amber-400 transition-colors shrink-0"
                    onClick={() => onPreview(b.imageUrl)}
                  >
                    <img
                      src={b.imageUrl}
                      alt={b.title || "Banner"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="min-w-[180px]">
                    <div className="font-semibold text-white text-xs truncate">
                      {b.title || "Untitled Banner"}
                    </div>
                    {b.linkUrl ? (
                      <a
                        href={b.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-blue-400 hover:underline truncate block"
                      >
                        {b.linkUrl}
                      </a>
                    ) : (
                      <span className="text-[10px] text-gray-500">
                        No click link
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={b.isActive}
                      disabled={togglingId === b.id}
                      onCheckedChange={(checked) => onToggleActive(b, checked)}
                    />
                    <Badge
                      className={`text-[10px] font-bold ${
                        b.isActive
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {b.isActive ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-gray-400 font-mono">
                  {moment(b.createdAt).format("DD MMM YYYY")}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onEdit(b)}
                      className="h-7 px-2 text-xs border-gray-700"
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
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
