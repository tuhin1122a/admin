"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CookieLoader from "@/components/loaders/cookie-loader";

export interface GameItem {
  game_id: number;
  game_uid: string;
  brand_id: number;
  name: string;
  provider?: string;
  category?: string;
  logo?: string;
  currency_supported?: boolean;
}

interface CatalogGamesGridProps {
  loadingGames: boolean;
  games: GameItem[];
  gameOffset: number;
  totalGames: number;
  launchingGameUid: string | null;
  onPageChange: (nextOffset: number) => void;
  onDemoLaunch: (gameUid: string, gameName?: string) => void;
  onRealTestLaunch: (gameUid: string, gameName?: string) => void;
  onSelectGameForFreeSpins: (gameUid: string, gameName: string) => void;
}

export function CatalogGamesGrid({
  loadingGames,
  games,
  gameOffset,
  totalGames,
  launchingGameUid,
  onPageChange,
  onDemoLaunch,
  onRealTestLaunch,
  onSelectGameForFreeSpins,
}: CatalogGamesGridProps) {
  if (loadingGames) {
    return (
      <div className="py-16 flex justify-center">
        <CookieLoader />
      </div>
    );
  }

  if (games.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl">
        <p className="text-gray-400 text-sm">
          Click <strong>&ldquo;Load Providers&rdquo;</strong> or{" "}
          <strong>&ldquo;Load Games&rdquo;</strong> above to browse the live
          SoftAPI catalog, or test Quick Launch with{" "}
          <strong>#737 (Aviator)</strong>:
        </p>
        <div className="flex justify-center gap-3 mt-4">
          <Button
            variant="outline"
            onClick={() => onDemoLaunch("737", "Aviator")}
            className="border-amber-500/40 text-amber-400"
          >
            Test Aviator Demo (#737)
          </Button>
          <Button
            onClick={() => onRealTestLaunch("737", "Aviator")}
            className="bg-amber-500 hover:bg-amber-600 text-black font-semibold"
          >
            Test Aviator Encrypted Launch (#737)
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          Showing {gameOffset + 1} –{" "}
          {Math.min(gameOffset + games.length, totalGames)} of {totalGames}{" "}
          games
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={gameOffset === 0}
            onClick={() => onPageChange(Math.max(0, gameOffset - 24))}
            className="border-gray-700 bg-gray-800"
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={gameOffset + 24 >= totalGames}
            onClick={() => onPageChange(gameOffset + 24)}
            className="border-gray-700 bg-gray-800"
          >
            Next Page
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {games.map((g) => (
          <div
            key={g.game_uid}
            className="rounded-xl border border-gray-800 bg-gray-950/70 overflow-hidden flex flex-col justify-between hover:border-amber-500/40 transition-all"
          >
            <div className="p-4 flex items-start gap-3">
              {g.logo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={g.logo}
                  alt={g.name}
                  className="w-14 h-14 rounded-lg object-cover bg-gray-800 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold shrink-0">
                  #{g.game_uid}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 border-amber-500/30 text-amber-400"
                  >
                    UID: {g.game_uid}
                  </Badge>
                  {g.category && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 border-gray-700 text-gray-400"
                    >
                      {g.category}
                    </Badge>
                  )}
                </div>
                <h4 className="font-semibold text-white text-sm truncate mt-1">
                  {g.name}
                </h4>
                <p className="text-xs text-gray-400 truncate">
                  {g.provider || `Brand #${g.brand_id}`}
                </p>
              </div>
            </div>
            <div className="px-4 py-2.5 bg-gray-900 border-t border-gray-800 flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={launchingGameUid === `demo-${g.game_uid}`}
                onClick={() => onDemoLaunch(g.game_uid, g.name)}
                className="flex-1 h-8 text-xs border-gray-700 hover:bg-gray-800"
              >
                {launchingGameUid === `demo-${g.game_uid}` ? "..." : "Demo"}
              </Button>
              <Button
                size="sm"
                disabled={launchingGameUid === `launch-${g.game_uid}`}
                onClick={() => onRealTestLaunch(g.game_uid, g.name)}
                className="flex-1 h-8 text-xs bg-amber-500 hover:bg-amber-600 text-black font-semibold"
              >
                {launchingGameUid === `launch-${g.game_uid}`
                  ? "..."
                  : "Launch"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  onSelectGameForFreeSpins(String(g.game_uid), g.name)
                }
                title="Give Free Spins on this game"
                className="h-8 px-2 text-xs text-emerald-400 hover:text-emerald-300"
              >
                +Spins
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
