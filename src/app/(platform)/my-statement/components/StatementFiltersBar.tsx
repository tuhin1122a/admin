import React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarIcon, Search, X } from "lucide-react";

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface StatementFiltersBarProps {
  filterType: string;
  onFilterTypeChange: (val: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  isCalendarOpen: boolean;
  onCalendarOpenChange: (open: boolean) => void;
  period: string;
  onPeriodChange: (val: string) => void;
}

export function StatementFiltersBar({
  filterType,
  onFilterTypeChange,
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  isCalendarOpen,
  onCalendarOpenChange,
  period,
  onPeriodChange,
}: StatementFiltersBarProps) {
  return (
    <Card className="bg-gray-900/80 border-gray-800">
      <CardContent className="p-4 space-y-4">
        <Tabs value={filterType} onValueChange={onFilterTypeChange}>
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto gap-1 p-1">
            <TabsTrigger
              value="ALL"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              All Records
            </TabsTrigger>
            <TabsTrigger
              value="GIVEN"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              Given (+৳)
            </TabsTrigger>
            <TabsTrigger
              value="TAKEN"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              Taken (-৳)
            </TabsTrigger>
            <TabsTrigger
              value="MANUAL"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
            >
              Manual Only
            </TabsTrigger>
            <TabsTrigger
              value="BONUS"
              className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer col-span-2 sm:col-span-1"
            >
              Bonuses
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs text-gray-400">
              Search User Phone, Player ID, TrxID or Note
            </Label>
            <div className="relative mt-1">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Search phone, player ID, TrxID or note..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 bg-gray-950 border-gray-800 text-sm"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-gray-400">Date Range Filter</Label>
            <div className="flex items-center gap-1.5 mt-1">
              <Popover open={isCalendarOpen} onOpenChange={onCalendarOpenChange}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full min-w-0 justify-start text-left font-normal bg-gray-950 border-gray-800 text-xs sm:text-sm overflow-hidden cursor-pointer"
                  >
                    <CalendarIcon className="w-3.5 h-3.5 mr-2 text-gray-400 shrink-0" />
                    <span className="truncate">
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        "Pick a date range"
                      )}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={dateRange}
                    onSelect={(range) => {
                      onDateRangeChange(
                        (range as DateRange) || {
                          from: undefined,
                          to: undefined,
                        }
                      );
                      if (range?.to) onCalendarOpenChange(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {dateRange.from && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onDateRangeChange({ from: undefined, to: undefined })
                  }
                  className="px-2 text-gray-400 hover:text-white shrink-0"
                  title="Clear Date Filter"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          <div>
            <Label className="text-xs text-gray-400">Quick Time Period</Label>
            <Select value={period} onValueChange={onPeriodChange}>
              <SelectTrigger className="mt-1 bg-gray-950 border-gray-800 text-sm">
                <SelectValue placeholder="All Time" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-800">
                <SelectItem value="ALL">All Time</SelectItem>
                <SelectItem value="TODAY">Today</SelectItem>
                <SelectItem value="YESTERDAY">Yesterday</SelectItem>
                <SelectItem value="7D">Last 7 Days</SelectItem>
                <SelectItem value="30D">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
