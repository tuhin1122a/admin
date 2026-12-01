"use client";

import React from "react";

export interface ProviderItem {
  brand_id: number;
  name: string;
  logo?: string;
  game_count?: number;
  currency_supported?: boolean;
}

interface CatalogProvidersStripProps {
  providers: ProviderItem[];
  selectedBrandId: string;
  onSelectBrand: (brandId: string) => void;
}

export function CatalogProvidersStrip({
  providers,
  selectedBrandId,
  onSelectBrand,
}: CatalogProvidersStripProps) {
  if (providers.length === 0) return null;

  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
        Active Providers ({providers.length}) — Click to filter games by
        brand_id
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-60 overflow-y-auto pr-1 scrollbar-sm">
        <button
          type="button"
          onClick={() => onSelectBrand("all")}
          className={`p-3 rounded-lg border text-left transition-all ${
            selectedBrandId === "all"
              ? "bg-amber-500/20 border-amber-500 text-white"
              : "bg-gray-800/60 border-gray-700/80 text-gray-300 hover:border-gray-600"
          }`}
        >
          <div className="font-bold text-sm">All Providers</div>
          <div className="text-xs text-gray-400 mt-1">Full Catalog</div>
        </button>
        {providers.map((p) => (
          <button
            type="button"
            key={p.brand_id}
            onClick={() => onSelectBrand(String(p.brand_id))}
            className={`p-3 rounded-lg border text-left transition-all flex flex-col justify-between ${
              selectedBrandId === String(p.brand_id)
                ? "bg-amber-500/20 border-amber-500 text-white"
                : "bg-gray-800/60 border-gray-700/80 text-gray-300 hover:border-gray-600"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-amber-400">
                #{p.brand_id}
              </span>
              {p.currency_supported && (
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              )}
            </div>
            <div className="font-semibold text-sm truncate mt-1">{p.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {p.game_count ?? 0} games
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
