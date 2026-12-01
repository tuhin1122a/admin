import React from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search } from "lucide-react";

interface ManualWithdrawUserPickerProps {
  allowUserSearch: boolean;
  selectedUser: any;
  currentBalance: number;
  searchQuery: string;
  searching: boolean;
  searchResults: any[];
  onSearch: (q: string) => void;
  onSelectUser: (u: any) => void;
}

export function ManualWithdrawUserPicker({
  allowUserSearch,
  selectedUser,
  currentBalance,
  searchQuery,
  searching,
  searchResults,
  onSearch,
  onSelectUser,
}: ManualWithdrawUserPickerProps) {
  if (allowUserSearch && !selectedUser) {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs text-gray-300">Search User</Label>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Enter user phone number or player ID..."
            className="bg-gray-950 border-gray-800 pl-9 text-xs"
          />
        </div>
        {searching && (
          <div className="text-[11px] text-gray-400">Searching...</div>
        )}
        {searchResults.length > 0 && (
          <div className="bg-gray-950 border border-gray-800 rounded-lg max-h-40 overflow-y-auto divide-y divide-gray-800">
            {searchResults.map((u) => (
              <div
                key={u.id}
                onClick={() => onSelectUser(u)}
                className="p-2 text-xs flex justify-between items-center hover:bg-gray-800/60 cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-white">
                    {u.phone} ({u.playerId})
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {u.name || "Player"}
                  </div>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px]">
                  ৳ {Number(u.wallet?.balance ?? 0).toFixed(2)}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex justify-between items-center">
      <div>
        <div className="text-xs font-semibold text-white">
          {selectedUser?.name || "Player"}
        </div>
        <div className="text-[11px] text-gray-400 font-mono">
          {selectedUser?.phone || selectedUser?.playerId}
        </div>
      </div>
      <div className="text-right">
        <div className="text-[10px] text-gray-400">Current Balance</div>
        <div className="text-sm font-bold text-emerald-400 font-mono">
          ৳ {currentBalance.toFixed(2)}
        </div>
      </div>
    </div>
  );
}
