import React from "react";
import Image from "next/image";
import {
  FaEdit,
  FaGlobe,
  FaPlus,
  FaSearch,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import { CATEGORIES } from "../constants";

interface PromotionsTableProps {
  promotions: any[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (v: string) => void;
  filterCategory: string;
  onFilterCategoryChange: (v: string) => void;
  onOpenCreate: () => void;
  onOpenEdit: (promo: any) => void;
  onDeletePromo: (id: string) => void;
  onToggleActive: (promo: any) => void;
}

export function PromotionsTable({
  promotions,
  loading,
  searchQuery,
  onSearchChange,
  filterCategory,
  onFilterCategoryChange,
  onOpenCreate,
  onOpenEdit,
  onDeletePromo,
  onToggleActive,
}: PromotionsTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-3 text-muted-foreground text-xs" />
            <input
              type="text"
              placeholder="Search promotions by title or badge..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs bg-card border border-border rounded-xl text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => onFilterCategoryChange(e.target.value)}
            className="px-3 py-2 text-xs bg-card border border-border rounded-xl text-white focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onOpenCreate}
          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white text-xs font-black rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <FaPlus />
          <span>Create New Promotion</span>
        </button>
      </div>

      <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b border-border text-muted-foreground uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="p-3">Offer &amp; Banner</th>
                <th className="p-3">Category</th>
                <th className="p-3">Turnover / Min</th>
                <th className="p-3">Target Audience</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-muted-foreground"
                  >
                    Loading promotions...
                  </td>
                </tr>
              ) : promotions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-8 text-center text-muted-foreground"
                  >
                    No promotions found. Click &quot;+ Create New Promotion&quot;
                    to add one!
                  </td>
                </tr>
              ) : (
                promotions.map((promo) => (
                  <tr
                    key={promo.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-black/40 border border-border flex-shrink-0">
                          <Image
                            src={promo.image || "/promotion/promotion-1.jpg"}
                            alt={promo.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 max-w-xs sm:max-w-md">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-white truncate block">
                              {promo.title}
                            </span>
                            {promo.badge && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-yellow-500/20 text-yellow-400 border border-yellow-500/40">
                                {promo.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {promo.context} · {promo.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {promo.category}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="space-y-0.5 text-[11px]">
                        <div className="text-emerald-400 font-bold">
                          {promo.turnover || "1x Turnover"}
                        </div>
                        <div className="text-muted-foreground text-[10px]">
                          Min: {promo.minDeposit || "500 BDT"}
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      {promo.targetType === "SPECIFIC" ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            <FaUsers size={9} />
                            <span>
                              {promo.targetUserIds?.length || 0} Targeted
                              Players
                            </span>
                          </span>
                          {promo.targetUsers &&
                            promo.targetUsers.length > 0 && (
                              <div className="text-[10px] text-muted-foreground flex flex-wrap gap-1">
                                {promo.targetUsers
                                  .slice(0, 3)
                                  .map((u: any) => (
                                    <span
                                      key={u.id}
                                      className="bg-card px-1 rounded border border-border"
                                    >
                                      {u.phone || u.playerId}
                                    </span>
                                  ))}
                                {promo.targetUsers.length > 3 && (
                                  <span>
                                    +{promo.targetUsers.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <FaGlobe size={9} />
                          <span>All Players (Global)</span>
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => onToggleActive(promo)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all ${
                          promo.isActive
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-red-500/20 text-red-300 border border-red-500/40"
                        }`}
                      >
                        {promo.isActive ? "Active ✓" : "Inactive ✗"}
                      </button>
                    </td>

                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onOpenEdit(promo)}
                          className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white transition-all"
                          title="Edit Promotion"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => onDeletePromo(promo.id)}
                          className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white transition-all"
                          title="Delete Promotion"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
