"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Image as ImageIcon, Plus } from "lucide-react";

interface Props {
  isUrlModalOpen: boolean;
  setIsUrlModalOpen: (v: boolean) => void;
  urlImageUrl: string;
  setUrlImageUrl: (v: string) => void;
  urlTitle: string;
  setUrlTitle: (v: string) => void;
  urlLink: string;
  setUrlLink: (v: string) => void;
  addingViaUrl: boolean;
  onAddViaUrl: (e: React.FormEvent) => void;

  editingBanner: any | null;
  setEditingBanner: (b: any | null) => void;
  editImageUrl: string;
  setEditImageUrl: (v: string) => void;
  editTitle: string;
  setEditTitle: (v: string) => void;
  editLink: string;
  setEditLink: (v: string) => void;
  editSortOrder: number;
  setEditSortOrder: (v: number) => void;
  savingEdit: boolean;
  onSaveEdit: (e: React.FormEvent) => void;

  previewImage: string | null;
  setPreviewImage: (v: string | null) => void;
}

export function BannerModals({
  isUrlModalOpen,
  setIsUrlModalOpen,
  urlImageUrl,
  setUrlImageUrl,
  urlTitle,
  setUrlTitle,
  urlLink,
  setUrlLink,
  addingViaUrl,
  onAddViaUrl,
  editingBanner,
  setEditingBanner,
  editImageUrl,
  setEditImageUrl,
  editTitle,
  setEditTitle,
  editLink,
  setEditLink,
  editSortOrder,
  setEditSortOrder,
  savingEdit,
  onSaveEdit,
  previewImage,
  setPreviewImage,
}: Props) {
  return (
    <>
      {/* Add Via URL Dialog */}
      <Dialog open={isUrlModalOpen} onOpenChange={setIsUrlModalOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" />
              Add Banner via Image URL
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              Provide an external or hosted image URL to add to the banner carousel.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onAddViaUrl} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-300">Banner Image URL *</Label>
              <Input
                value={urlImageUrl}
                onChange={(e) => setUrlImageUrl(e.target.value)}
                placeholder="https://... or /uploads/..."
                className="bg-gray-950 border-gray-800 text-xs font-mono"
                required
              />
            </div>

            {urlImageUrl && (
              <div className="rounded-lg overflow-hidden border border-gray-800 bg-gray-950 aspect-[16/7]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={urlImageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://placehold.co/800x350/1a1a1a/cccccc?text=Invalid+Image+URL";
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs text-gray-300">Banner Title (Optional)</Label>
              <Input
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
                placeholder="e.g. 100% First Deposit Bonus"
                className="bg-gray-950 border-gray-800 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-gray-300">Target Link URL (Optional)</Label>
              <Input
                value={urlLink}
                onChange={(e) => setUrlLink(e.target.value)}
                placeholder="e.g. /promotions or https://..."
                className="bg-gray-950 border-gray-800 text-xs font-mono"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsUrlModalOpen(false)}
                className="border-gray-700 bg-gray-800 text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addingViaUrl || !urlImageUrl.trim()}
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs"
              >
                {addingViaUrl ? "Adding..." : "Add Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Banner Dialog */}
      <Dialog
        open={Boolean(editingBanner)}
        onOpenChange={(val) => !val && setEditingBanner(null)}
      >
        <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-amber-400" />
              Edit Banner
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-400">
              Update title, target link, sort order or replace image URL.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSaveEdit} className="space-y-4 py-2">
            <div className="rounded-lg overflow-hidden border border-gray-800 bg-gray-950 aspect-[16/7]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={editImageUrl || editingBanner?.imageUrl}
                alt="Banner preview"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-gray-300">Image URL</Label>
              <Input
                value={editImageUrl}
                onChange={(e) => setEditImageUrl(e.target.value)}
                placeholder="https://..."
                className="bg-gray-950 border-gray-800 text-xs font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-gray-300">Title</Label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Banner title"
                className="bg-gray-950 border-gray-800 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-gray-300">Target Link URL</Label>
                <Input
                  value={editLink}
                  onChange={(e) => setEditLink(e.target.value)}
                  placeholder="/promotions"
                  className="bg-gray-950 border-gray-800 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-gray-300">Sort Order</Label>
                <Input
                  type="number"
                  value={editSortOrder}
                  onChange={(e) => setEditSortOrder(Number(e.target.value))}
                  className="bg-gray-950 border-gray-800 text-xs font-mono"
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingBanner(null)}
                className="border-gray-700 bg-gray-800 text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingEdit}
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Full Preview Image Dialog */}
      <Dialog
        open={Boolean(previewImage)}
        onOpenChange={(val) => !val && setPreviewImage(null)}
      >
        <DialogContent className="bg-black/95 border-gray-800 text-white sm:max-w-[800px] p-2">
          {previewImage && (
            <div className="rounded-lg overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage}
                alt="Banner full view"
                className="max-h-[80vh] w-auto object-contain rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
