"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ImageIcon,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { BannerModals } from "./components/BannerModals";
import { BannerStatsRow } from "./components/BannerStatsRow";
import { BannerUploadPreview } from "./components/BannerUploadPreview";
import { BannersGridView } from "./components/BannersGridView";
import { BannersTableView } from "./components/BannersTableView";
import { useBanners } from "./useBanners";

export default function BannersPage() {
  const b = useBanners();
  const activeCount = b.banners.filter((item) => item.isActive).length;
  const draftCount = b.banners.length - activeCount;

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600/20 via-orange-600/10 to-purple-600/20 border border-amber-500/20 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-amber-500 text-black font-bold uppercase tracking-wider text-[11px] px-2 py-0.5">
                  Web & Mobile App
                </Badge>
                <Badge
                  variant="outline"
                  className="border-amber-500/30 text-amber-300 font-mono text-[11px]"
                >
                  <Sparkles className="w-3 h-3 mr-1" /> Auto-Synced to Player
                  Slider
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <ImageIcon className="w-8 h-8 text-amber-400" />
                Website Banners & Sliders
              </h1>
              <p className="text-sm text-gray-300 mt-1.5 max-w-2xl leading-relaxed">
                Add, manage, activate or deactivate homepage slider banners. All
                banners remain saved on your server so you can toggle them active
                or remove them anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                onClick={() => b.fileInputRef.current?.click()}
                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <UploadCloud className="w-4 h-4 mr-1.5" /> Upload Images
              </Button>
              <Button
                variant="outline"
                onClick={() => b.setIsUrlModalOpen(true)}
                className="border-gray-700 bg-gray-900/80 hover:bg-gray-800 text-white text-xs cursor-pointer"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Add Image URL
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={b.fetchBanners}
                className="text-gray-400 hover:text-white"
                title="Refresh"
              >
                <RefreshCw
                  className={`w-4 h-4 ${b.loading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </div>
        </div>

        <BannerStatsRow
          totalCount={b.banners.length}
          activeCount={activeCount}
          draftCount={draftCount}
        />

        <input
          type="file"
          ref={b.fileInputRef}
          multiple
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif"
          onChange={b.handleFilesSelected}
          className="hidden"
        />

        <BannerUploadPreview
          selectedFiles={b.selectedFiles}
          filePreviews={b.filePreviews}
          uploadingFiles={b.uploadingFiles}
          onClear={b.clearSelectedFiles}
          onUpload={b.handleUploadFiles}
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white">All Banners</h2>
            <Badge
              variant="outline"
              className="text-xs border-gray-700 text-gray-300"
            >
              {b.banners.length} Total
            </Badge>
          </div>
          <div className="flex items-center gap-1.5 bg-gray-950 border border-gray-800 rounded-lg p-1">
            <Button
              size="sm"
              variant={b.viewMode === "grid" ? "secondary" : "ghost"}
              onClick={() => b.setViewMode("grid")}
              className="h-7 px-2 text-xs"
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant={b.viewMode === "table" ? "secondary" : "ghost"}
              onClick={() => b.setViewMode("table")}
              className="h-7 px-2 text-xs"
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {b.viewMode === "grid" && (
          <BannersGridView
            banners={b.banners}
            togglingId={b.togglingId}
            deletingId={b.deletingId}
            onPreview={b.setPreviewImage}
            onToggleActive={b.handleToggleActive}
            onMoveOrder={b.handleMoveOrder}
            onEdit={b.openEditModal}
            onDelete={b.handleDeleteBanner}
          />
        )}

        {b.viewMode === "table" && (
          <BannersTableView
            banners={b.banners}
            togglingId={b.togglingId}
            deletingId={b.deletingId}
            onPreview={b.setPreviewImage}
            onToggleActive={b.handleToggleActive}
            onMoveOrder={b.handleMoveOrder}
            onEdit={b.openEditModal}
            onDelete={b.handleDeleteBanner}
          />
        )}

        {b.banners.length === 0 && !b.loading && (
          <Card className="bg-gray-900 border-gray-800 py-12 text-center">
            <CardContent className="space-y-3">
              <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mx-auto text-amber-400">
                <ImageIcon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">
                No Banners Added Yet
              </h3>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                Upload multiple banner images or paste image links to display in
                the website homepage slider carousel.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <Button
                  onClick={() => b.fileInputRef.current?.click()}
                  className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs"
                >
                  <UploadCloud className="w-4 h-4 mr-1.5" /> Upload Image Files
                </Button>
                <Button
                  variant="outline"
                  onClick={() => b.setIsUrlModalOpen(true)}
                  className="border-gray-700 text-white text-xs"
                >
                  <Plus className="w-4 h-4 mr-1.5" /> Add Image URL
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <BannerModals
        isUrlModalOpen={b.isUrlModalOpen}
        setIsUrlModalOpen={b.setIsUrlModalOpen}
        urlImageUrl={b.urlImageUrl}
        setUrlImageUrl={b.setUrlImageUrl}
        urlTitle={b.urlTitle}
        setUrlTitle={b.setUrlTitle}
        urlLink={b.urlLink}
        setUrlLink={b.setUrlLink}
        addingViaUrl={b.addingViaUrl}
        onAddViaUrl={b.handleAddViaUrl}
        editingBanner={b.editingBanner}
        setEditingBanner={b.setEditingBanner}
        editImageUrl={b.editImageUrl}
        setEditImageUrl={b.setEditImageUrl}
        editTitle={b.editTitle}
        setEditTitle={b.setEditTitle}
        editLink={b.editLink}
        setEditLink={b.setEditLink}
        editSortOrder={b.editSortOrder}
        setEditSortOrder={b.setEditSortOrder}
        savingEdit={b.savingEdit}
        onSaveEdit={b.handleSaveEdit}
        previewImage={b.previewImage}
        setPreviewImage={b.setPreviewImage}
      />
    </div>
  );
}
