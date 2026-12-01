import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";

interface ActiveUsersFiltersProps {
  status: string;
  search: string;
  limit: number;
  isSubAdmin: boolean;
  onFilterChange: (name: string, value: any) => void;
}

export function ActiveUsersFilters({
  status,
  search,
  limit,
  isSubAdmin,
  onFilterChange,
}: ActiveUsersFiltersProps) {
  return (
    <Card className="bg-gray-900/80 border-gray-800">
      <CardContent className="p-4 space-y-4">
        <Tabs
          value={status}
          onValueChange={(val) => onFilterChange("status", val)}
        >
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto gap-1 p-1">
            <TabsTrigger
              value="active"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              All Active Players
            </TabsTrigger>
            <TabsTrigger
              value="playing"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              Live In-Game Now
            </TabsTrigger>
            <TabsTrigger
              value="today"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              Active Today (24h)
            </TabsTrigger>
            {!isSubAdmin && (
              <TabsTrigger
                value="top_ggr"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                Top GGR Consumed
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <Label className="text-xs text-gray-400">
              Search Player ID or Phone
            </Label>
            <div className="relative mt-1">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                placeholder="Search by phone or player ID..."
                className="pl-9 bg-gray-950 border-gray-800 text-sm"
                value={search}
                onChange={(e) => onFilterChange("search", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-gray-400">Rows per page</Label>
            <Select
              value={String(limit)}
              onValueChange={(val) => onFilterChange("limit", Number(val))}
            >
              <SelectTrigger className="mt-1 bg-gray-950 border-gray-800 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-800">
                <SelectItem value="15">15 per page</SelectItem>
                <SelectItem value="25">25 per page</SelectItem>
                <SelectItem value="50">50 per page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
