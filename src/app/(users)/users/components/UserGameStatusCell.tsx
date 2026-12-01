import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";

export function UserAccountBadge({ isBanned }: { isBanned: boolean }) {
  if (isBanned) {
    return (
      <Badge
        variant="destructive"
        className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs"
      >
        Banned
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs"
    >
      Active
    </Badge>
  );
}

export function UserGameStatusCell({
  gameStatus,
}: {
  gameStatus?: {
    isPlaying: boolean;
    isOnline?: boolean;
    platform?: string;
    device?: string;
    ip?: string;
    location?: string;
    isp?: string;
    lastGameName?: string;
    lastActiveAt?: string;
  };
}) {
  if (!gameStatus) {
    return <span className="text-xs text-gray-500">Offline</span>;
  }

  const isApp = gameStatus.platform === "app";
  const platformBadge = isApp ? (
    <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[9px] px-1.5 py-0 font-semibold">
      APP
    </Badge>
  ) : (
    <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[9px] px-1.5 py-0 font-semibold">
      WEB
    </Badge>
  );

  const locationLine = (gameStatus.location || gameStatus.ip) && (
    <span
      className="text-[10px] text-emerald-300/90 mt-0.5 truncate max-w-[140px]"
      title={`${gameStatus.location || ""}${
        gameStatus.ip ? ` (${gameStatus.ip})` : ""
      }`}
    >
      📍 {gameStatus.location || gameStatus.ip}
    </span>
  );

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
          {platformBadge}
        </div>
        {gameStatus.lastGameName && (
          <span className="text-xs font-semibold text-amber-300 mt-1 truncate max-w-[140px]">
            {gameStatus.lastGameName}
          </span>
        )}
        {locationLine}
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
          {platformBadge}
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
        {locationLine}
      </div>
    );
  }

  if (gameStatus.lastActiveAt) {
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex rounded-full h-2 w-2 bg-amber-500/70"></span>
          <span className="text-xs text-gray-300">Active</span>
          {platformBadge}
        </div>
        <span
          className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[140px]"
          title={gameStatus.lastGameName}
        >
          {gameStatus.lastGameName ? `${gameStatus.lastGameName} • ` : ""}
          {moment(gameStatus.lastActiveAt).fromNow(true)} ago
        </span>
        {locationLine}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5">
        <span className="inline-flex rounded-full h-2 w-2 bg-gray-600"></span>
        <span className="text-xs text-gray-500">Offline</span>
        {gameStatus.ip && platformBadge}
      </div>
      {locationLine}
    </div>
  );
}
