"use client";

import React from "react";
import { FaHistory, FaSave } from "react-icons/fa";

interface Props {
  wheelSetting: any;
  setWheelSetting: (next: any) => void;
  recentSpins: any[];
  savingWheel: boolean;
  onSaveWheel: () => void;
  onSliceChange: (index: number, field: string, value: any) => void;
}

export function LuckyWheelTab({
  wheelSetting,
  setWheelSetting,
  recentSpins,
  savingWheel,
  onSaveWheel,
  onSliceChange,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <span className="text-yellow-400">🎡</span>
              <span>Lucky Wheel Configuration</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              Players can spin the lucky wheel on the promotion page to win real cash, match bonuses, and free spins.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
              <span>Wheel Status:</span>
              <input
                type="checkbox"
                checked={wheelSetting?.isActive !== false}
                onChange={(e) =>
                  setWheelSetting({ ...wheelSetting, isActive: e.target.checked })
                }
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
              <span className={wheelSetting?.isActive !== false ? "text-emerald-400" : "text-red-400"}>
                {wheelSetting?.isActive !== false ? "Enabled" : "Disabled"}
              </span>
            </label>

            <button
              onClick={onSaveWheel}
              disabled={savingWheel}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black text-xs font-black rounded-xl shadow-md active:scale-95 transition-all flex items-center gap-2"
            >
              <FaSave />
              <span>{savingWheel ? "Saving..." : "Save Wheel Config"}</span>
            </button>
          </div>
        </div>

        {/* General Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">
              Daily Free Spins Per Player
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={wheelSetting?.freeSpinsPerDay || 1}
              onChange={(e) =>
                setWheelSetting({
                  ...wheelSetting,
                  freeSpinsPerDay: parseInt(e.target.value) || 1,
                })
              }
              className="w-full px-3 py-2 text-xs bg-background border border-border rounded-xl text-white focus:outline-none focus:border-yellow-500"
            />
            <span className="text-[10px] text-muted-foreground">
              Number of free spins granted to each player every 24 hours.
            </span>
          </div>
        </div>

        {/* Slices Configuration Table */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-white uppercase tracking-wider">
            Wheel Slices &amp; Prizes (8 Wedges)
          </h4>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/50 border-b border-border text-[10px] text-muted-foreground uppercase font-black">
                <tr>
                  <th className="p-2.5">Slice #</th>
                  <th className="p-2.5">Prize Label</th>
                  <th className="p-2.5">Value (BDT/Count)</th>
                  <th className="p-2.5">Prize Type</th>
                  <th className="p-2.5">Slice Color</th>
                  <th className="p-2.5">Probability %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(wheelSetting?.slices || []).map((slice: any, idx: number) => (
                  <tr key={idx} className="hover:bg-muted/20">
                    <td className="p-2.5 font-bold text-white">#{idx + 1}</td>
                    <td className="p-2.5">
                      <input
                        type="text"
                        value={slice.label}
                        onChange={(e) => onSliceChange(idx, "label", e.target.value)}
                        className="px-2 py-1 text-xs bg-background border border-border rounded-lg text-white w-36"
                      />
                    </td>
                    <td className="p-2.5">
                      <input
                        type="number"
                        value={slice.value}
                        onChange={(e) =>
                          onSliceChange(idx, "value", parseFloat(e.target.value) || 0)
                        }
                        className="px-2 py-1 text-xs bg-background border border-border rounded-lg text-white w-24"
                      />
                    </td>
                    <td className="p-2.5">
                      <select
                        value={slice.type}
                        onChange={(e) => onSliceChange(idx, "type", e.target.value)}
                        className="px-2 py-1 text-xs bg-background border border-border rounded-lg text-white cursor-pointer"
                      >
                        <option value="CASH">CASH (Direct Wallet Credit)</option>
                        <option value="RESPIN">RESPIN (Free Spin Again)</option>
                        <option value="BLAST">BLAST (Bomb / No Win)</option>
                        <option value="BONUS">BONUS (Deposit Match)</option>
                        <option value="FREE_SPINS">FREE_SPINS (Game Spins)</option>
                        <option value="TRY_AGAIN">TRY_AGAIN (No Prize)</option>
                      </select>
                    </td>
                    <td className="p-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={slice.color || "#F59E0B"}
                          onChange={(e) => onSliceChange(idx, "color", e.target.value)}
                          className="w-7 h-7 rounded border border-border cursor-pointer bg-transparent"
                        />
                        <span className="text-[10px] text-muted-foreground font-mono">
                          {slice.color}
                        </span>
                      </div>
                    </td>
                    <td className="p-2.5">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={slice.probability}
                        onChange={(e) =>
                          onSliceChange(idx, "probability", parseInt(e.target.value) || 1)
                        }
                        className="px-2 py-1 text-xs bg-background border border-border rounded-lg text-white w-16"
                      />
                      <span className="ml-1 text-[10px] text-muted-foreground">%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Spin History Table */}
      <div className="rounded-2xl bg-card border border-border p-5 space-y-4">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          <FaHistory className="text-blue-400" />
          <span>Recent Player Spin History (Latest 25)</span>
        </h3>

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/50 border-b border-border text-[10px] text-muted-foreground uppercase font-black">
              <tr>
                <th className="p-2.5">Date &amp; Time</th>
                <th className="p-2.5">Player Phone</th>
                <th className="p-2.5">Player ID</th>
                <th className="p-2.5">Prize Won</th>
                <th className="p-2.5">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentSpins.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-muted-foreground">
                    No spin records yet. Spins will appear here in real-time!
                  </td>
                </tr>
              ) : (
                recentSpins.map((spin: any) => (
                  <tr key={spin.id} className="hover:bg-muted/20">
                    <td className="p-2.5 text-muted-foreground">
                      {new Date(spin.createdAt).toLocaleString()}
                    </td>
                    <td className="p-2.5 font-bold text-white">
                      {spin.user?.phone || "Unknown"}
                    </td>
                    <td className="p-2.5 text-blue-400 font-mono">
                      {spin.user?.playerId || "-"}
                    </td>
                    <td className="p-2.5 font-black text-yellow-400">
                      {spin.prizeLabel}
                    </td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted border border-border">
                        {spin.prizeType}
                      </span>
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
