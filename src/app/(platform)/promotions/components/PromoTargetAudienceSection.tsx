"use client";

import React from "react";
import { FaSearch, FaTimes, FaUsers } from "react-icons/fa";

interface PromoTargetAudienceSectionProps {
  targetType: string;
  onTargetTypeChange: (type: "ALL" | "SPECIFIC") => void;
  userSearch: string;
  setUserSearch: (val: string) => void;
  userResults: any[];
  selectedUsers: any[];
  onAddTargetUser: (u: any) => void;
  onRemoveTargetUser: (id: string) => void;
}

export function PromoTargetAudienceSection({
  targetType,
  onTargetTypeChange,
  userSearch,
  setUserSearch,
  userResults,
  selectedUsers,
  onAddTargetUser,
  onRemoveTargetUser,
}: PromoTargetAudienceSectionProps) {
  return (
    <div className="p-3.5 rounded-xl bg-background border border-border space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-extrabold text-white text-xs flex items-center gap-2">
          <FaUsers className="text-blue-400" />
          <span>Target Audience Setting</span>
        </span>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="targetType"
              value="ALL"
              checked={targetType === "ALL"}
              onChange={() => onTargetTypeChange("ALL")}
              className="accent-blue-500"
            />
            <span className="text-white font-bold">All Players (Global)</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="targetType"
              value="SPECIFIC"
              checked={targetType === "SPECIFIC"}
              onChange={() => onTargetTypeChange("SPECIFIC")}
              className="accent-purple-500"
            />
            <span className="text-purple-400 font-bold">Specific Players</span>
          </label>
        </div>
      </div>

      {targetType === "SPECIFIC" && (
        <div className="space-y-2 pt-2 border-t border-border">
          <label className="block text-[11px] text-muted-foreground font-bold">
            Search and Select Players (by Phone, Player ID, or Name):
          </label>
          <div className="relative">
            <FaSearch className="absolute left-3 top-2.5 text-muted-foreground text-xs" />
            <input
              type="text"
              placeholder="Type phone or player ID..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-card border border-border rounded-xl text-white text-xs focus:outline-none focus:border-purple-500"
            />

            {userResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-card border border-border rounded-xl shadow-xl z-20 divide-y divide-border">
                {userResults.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onAddTargetUser(u)}
                    className="w-full p-2.5 text-left hover:bg-muted/50 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-bold text-white">{u.phone}</span>
                      <span className="text-muted-foreground ml-2">
                        ID: {u.playerId}
                      </span>
                    </div>
                    <span className="text-[10px] text-purple-400 font-bold">
                      + Select
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedUsers.length === 0 ? (
              <span className="text-[11px] text-yellow-400">
                ⚠️ No players selected yet. Search above to add specific
                players.
              </span>
            ) : (
              selectedUsers.map((u) => (
                <span
                  key={u.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-bold"
                >
                  <span>{u.phone || u.playerId}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveTargetUser(u.id)}
                    className="hover:text-red-400 ml-1"
                  >
                    <FaTimes size={10} />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
