import React from "react";
import moment from "moment";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Clock,
  Search,
} from "lucide-react";

interface SoftApiSummaryAndFiltersProps {
  summary: any;
  filter: {
    type: string;
    search: string;
    page: number;
    limit: number;
  };
  onFilterChange: (name: string, value: any) => void;
}

export function SoftApiSummaryAndFilters({
  summary,
  filter,
  onFilterChange,
}: SoftApiSummaryAndFiltersProps) {
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gray-900/90 border-emerald-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-emerald-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">Callbacks Today</span>
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-emerald-400 font-mono">
              {(summary?.todayCallbackCount ?? 0).toLocaleString()}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              HTTP 200 OK settle rounds today
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-sky-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-sky-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">Last SoftAPI Hit</span>
              <Clock className="w-4 h-4 text-sky-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-base sm:text-xl font-extrabold text-sky-400 font-mono truncate">
              {summary?.lastCallbackAt
                ? moment(summary.lastCallbackAt).fromNow()
                : "No hits"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              {summary?.lastCallbackAt
                ? moment(summary.lastCallbackAt).format("hh:mm:ss A")
                : "Waiting for traffic"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-purple-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-purple-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">9Wicket Open Sessions</span>
              <ArrowRightLeft className="w-4 h-4 text-purple-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-purple-400 font-mono">
              {summary?.open9WSessionsCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              In-Game Balance: ৳{" "}
              {(summary?.total9WLockedBalance ?? 0).toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-900/90 border-rose-500/30 shadow-md">
          <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
            <CardDescription className="text-[11px] sm:text-xs text-rose-300 font-semibold flex items-center justify-between gap-1">
              <span className="truncate">API Errors / Failed</span>
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            </CardDescription>
            <CardTitle className="text-lg sm:text-2xl font-extrabold text-rose-400 font-mono">
              {summary?.errorCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <p className="text-[10px] sm:text-xs text-gray-400 truncate">
              Launch or callback errors in buffer
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gray-900/80 border-gray-800">
        <CardContent className="p-4 space-y-4">
          <Tabs
            value={filter.type}
            onValueChange={(val) => onFilterChange("type", val)}
          >
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto gap-1 p-1">
              <TabsTrigger
                value="ALL"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                All API Logs
              </TabsTrigger>
              <TabsTrigger
                value="CALLBACK"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                Bet Callbacks
              </TabsTrigger>
              <TabsTrigger
                value="LAUNCH"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                Game Launch
              </TabsTrigger>
              <TabsTrigger
                value="9W_TRANSFER"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                9Wicket Transfer
              </TabsTrigger>
              <TabsTrigger
                value="ERROR"
                className="text-xs sm:text-sm py-1.5 px-2 truncate cursor-pointer"
              >
                Errors Only
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <Label className="text-xs text-gray-400">
                Search Phone, Game Name, Game UID, or Serial Number
              </Label>
              <div className="relative mt-1">
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  placeholder="Search player phone, game name, serial_number..."
                  className="pl-9 bg-gray-950 border-gray-800 text-sm"
                  value={filter.search}
                  onChange={(e) => onFilterChange("search", e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-gray-400">Rows per page</Label>
              <Select
                value={String(filter.limit)}
                onValueChange={(val) => onFilterChange("limit", Number(val))}
              >
                <SelectTrigger className="mt-1 bg-gray-950 border-gray-800 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-800">
                  <SelectItem value="25">25 per page</SelectItem>
                  <SelectItem value="50">50 per page</SelectItem>
                  <SelectItem value="100">100 per page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
