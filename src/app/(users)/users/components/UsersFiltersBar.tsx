import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UsersFiltersBarProps {
  search: string;
  status: string;
  limit: number;
  isSubAdmin: boolean;
  onFilterChange: (name: string, value: any) => void;
}

export function UsersFiltersBar({
  search,
  status,
  limit,
  isSubAdmin,
  onFilterChange,
}: UsersFiltersBarProps) {
  return (
    <div className="bg-gray-900/80 p-4 rounded-xl border border-gray-800">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2">
          <Label htmlFor="search" className="text-xs text-gray-400">
            Search Player ID or Phone
          </Label>
          <div className="relative mt-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 text-xs">
              <i className="fas fa-search"></i>
            </div>
            <Input
              id="search"
              type="text"
              placeholder="e.g. 1001, 01712345678..."
              className="pl-8 bg-gray-950 border-gray-800 text-sm"
              value={search}
              onChange={(e) => onFilterChange("search", e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="status-filter" className="text-xs text-gray-400">
            Account Status
          </Label>
          <Select
            value={status}
            onValueChange={(value) => onFilterChange("status", value)}
          >
            <SelectTrigger
              id="status-filter"
              className="mt-1 bg-gray-950 border-gray-800 text-sm"
            >
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-800">
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="active">Active Users</SelectItem>
              <SelectItem value="playing">Live In-Game Now</SelectItem>
              {!isSubAdmin && (
                <SelectItem value="top_ggr">Highest GGR Consumed</SelectItem>
              )}
              <SelectItem value="unbanned">Unbanned Only</SelectItem>
              <SelectItem value="banned">Banned Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="limit-filter" className="text-xs text-gray-400">
            Rows per page
          </Label>
          <Select
            value={String(limit)}
            onValueChange={(val) => onFilterChange("limit", Number(val))}
          >
            <SelectTrigger
              id="limit-filter"
              className="mt-1 bg-gray-950 border-gray-800 text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-800">
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="25">25 per page</SelectItem>
              <SelectItem value="50">50 per page</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
