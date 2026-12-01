"use client";

import React from "react";
import { FaDice, FaGift } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import { CATEGORIES, PRESET_IMAGES } from "./constants";
import { LuckyWheelTab } from "./components/LuckyWheelTab";
import { PromoFormModal } from "./components/PromoFormModal";
import { PromotionsTable } from "./components/PromotionsTable";
import { usePromotions } from "./usePromotions";

export default function PromotionsPage() {
  const p = usePromotions();

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 text-xs font-black uppercase tracking-wider mb-1">
            <HiSparkles />
            <span>Promotion &amp; Bonus Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Promotions &amp; Lucky Wheel
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Configure casino offers for all players or targeted users, and set
            up the interactive Lucky Wheel.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-card rounded-xl border border-border">
          <button
            onClick={() => p.setActiveTab("promotions")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              p.activeTab === "promotions"
                ? "bg-blue-600 text-white shadow-md"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            <FaGift />
            <span>Promotion Offers ({p.promotions.length})</span>
          </button>
          <button
            onClick={() => p.setActiveTab("wheel")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              p.activeTab === "wheel"
                ? "bg-amber-500 text-black shadow-md font-black"
                : "text-muted-foreground hover:text-white"
            }`}
          >
            <FaDice />
            <span>Lucky Wheel</span>
          </button>
        </div>
      </div>

      {p.activeTab === "promotions" && (
        <PromotionsTable
          promotions={p.filteredList}
          loading={p.loading}
          searchQuery={p.searchQuery}
          onSearchChange={p.setSearchQuery}
          filterCategory={p.filterCategory}
          onFilterCategoryChange={p.setFilterCategory}
          onOpenCreate={p.handleOpenCreate}
          onOpenEdit={p.handleOpenEdit}
          onDeletePromo={p.handleDeletePromo}
          onToggleActive={p.handleToggleActive}
        />
      )}

      {p.activeTab === "wheel" && (
        <LuckyWheelTab
          wheelSetting={p.wheelSetting}
          setWheelSetting={p.setWheelSetting}
          recentSpins={p.recentSpins}
          savingWheel={p.savingWheel}
          onSaveWheel={p.handleSaveWheel}
          onSliceChange={p.handleSliceChange}
        />
      )}

      <PromoFormModal
        isOpen={p.isModalOpen}
        editingPromo={p.editingPromo}
        formData={p.formData}
        setFormData={p.setFormData}
        categories={CATEGORIES}
        presetImages={PRESET_IMAGES}
        userSearch={p.userSearch}
        setUserSearch={p.setUserSearch}
        userResults={p.userResults}
        selectedUsers={p.selectedUsers}
        onAddTargetUser={p.handleAddTargetUser}
        onRemoveTargetUser={p.handleRemoveTargetUser}
        onClose={() => p.setIsModalOpen(false)}
        onSubmit={p.handleSavePromo}
      />
    </div>
  );
}
