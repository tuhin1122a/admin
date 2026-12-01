import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, Smartphone } from "lucide-react";

export function PlatformAndLocationCell({
  gameStatus,
}: {
  gameStatus?: {
    platform?: string;
    device?: string;
    ip?: string;
    location?: string;
    isp?: string;
  };
}) {
  const isApp = gameStatus?.platform === "app";
  const deviceLabel =
    gameStatus?.device || (isApp ? "Android APK" : "Web Browser");
  const locationLabel = gameStatus?.location || "Bangladesh";
  const ipLabel = gameStatus?.ip;

  return (
    <div className="flex flex-col space-y-1">
      <div className="flex items-center gap-1.5">
        {isApp ? (
          <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1">
            <Smartphone className="w-3 h-3 text-purple-400" />
            APP ({deviceLabel})
          </Badge>
        ) : (
          <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1">
            <Globe className="w-3 h-3 text-blue-400" />
            WEB ({deviceLabel})
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-1 text-[11px] text-emerald-300 font-medium">
        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
        <span className="truncate max-w-[155px]" title={locationLabel}>
          {locationLabel}
        </span>
      </div>
      {ipLabel && (
        <span
          className="text-[10px] text-gray-400 font-mono truncate max-w-[155px]"
          title={gameStatus?.isp ? `${ipLabel} (${gameStatus.isp})` : ipLabel}
        >
          IP: {ipLabel}
          {gameStatus?.isp ? ` • ${gameStatus.isp}` : ""}
        </span>
      )}
    </div>
  );
}

export function GameStatusCell({
  gameStatus,
}: {
  gameStatus?: {
    isPlaying: boolean;
    isOnline?: boolean;
    platform?: string;
    lastGameName?: string;
    lastActiveAt?: string;
  };
}) {
  if (!gameStatus) {
    return <span className="text-xs text-gray-500">Offline</span>;
  }

  if (gameStatus.isPlaying) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] px-1.5 py-0 font-medium">
            In-Game
          </Badge>
        </div>
        {gameStatus.lastGameName && (
          <span className="text-xs font-semibold text-amber-300 mt-1 truncate max-w-[140px]">
            {gameStatus.lastGameName}
          </span>
        )}
      </div>
    );
  }

  if (gameStatus.isOnline) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex rounded-full h-2 w-2 bg-sky-400 animate-pulse"></span>
          <Badge className="bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[11px] px-1.5 py-0 font-medium">
            Online
          </Badge>
        </div>
        <span
          className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[140px]"
          title={gameStatus.lastGameName}
        >
          {gameStatus.lastGameName ? `${gameStatus.lastGameName} • ` : ""}
          {gameStatus.lastActiveAt
            ? `${moment(gameStatus.lastActiveAt).fromNow(true)} ago`
            : "Active now"}
        </span>
      </div>
    );
  }

  if (gameStatus.lastActiveAt) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex rounded-full h-2 w-2 bg-amber-500/70"></span>
          <span className="text-xs text-gray-300">Active</span>
        </div>
        <span
          className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[140px]"
          title={gameStatus.lastGameName}
        >
          {gameStatus.lastGameName ? `${gameStatus.lastGameName} • ` : ""}
          {moment(gameStatus.lastActiveAt).fromNow(true)} ago
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-flex rounded-full h-2 w-2 bg-gray-600"></span>
      <span className="text-xs text-gray-500">Offline</span>
    </div>
  );
}
