import React from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Search } from "lucide-react";

export interface AdminBetRow {
  id: string;
  serialNumber: string;
  userId: string;
  userPhone: string;
  playerId: string;
  userName: string;
  gameUid: string;
  gameName: string;
  gameRound?: string | null;
  betAmount: number;
  winAmount: number;
  multiplier: number;
  creditAmount: number;
  status: string;
  createdAt: string;
}

interface BetHistoryTableCardProps {
  bets: AdminBetRow[];
  loading: boolean;
  statusFilter: string;
  onStatusFilterChange: (st: string) => void;
  search: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export function BetHistoryTableCard({
  bets,
  loading,
  statusFilter,
  onStatusFilterChange,
  search,
  onSearchChange,
  onSearchSubmit,
  page,
  totalPages,
  total,
  onPageChange,
}: BetHistoryTableCardProps) {
  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader className="pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">All Bet Rounds</CardTitle>
            <CardDescription className="text-xs">
              Filter by Win/Loss or search by Player ID, Phone, Game Name, or
              Round ID.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "WIN", "LOSS", "REFUND"].map((st) => (
              <Button
                key={st}
                size="sm"
                variant={statusFilter === st ? "default" : "outline"}
                onClick={() => onStatusFilterChange(st)}
                className={`text-xs h-8 ${
                  statusFilter === st
                    ? "bg-amber-500 text-black font-bold"
                    : "border-gray-700 bg-gray-800 text-gray-300"
                }`}
              >
                {st === "ALL" ? "All Bets" : st}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3">
          <div className="md:col-span-9 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSearchSubmit();
              }}
              placeholder="Search by Player Phone, Player ID, Game Name, Game UID, or Round ID..."
              className="pl-9 bg-gray-950 border-gray-800"
            />
          </div>
          <div className="md:col-span-3">
            <Button
              onClick={onSearchSubmit}
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Search Bets
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="py-16 flex justify-center">
            <CookieLoader />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-md border border-gray-800 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800">
                    <TableHead>Player</TableHead>
                    <TableHead>Game</TableHead>
                    <TableHead>Round / Serial</TableHead>
                    <TableHead>Stake (Bet)</TableHead>
                    <TableHead>Multiplier</TableHead>
                    <TableHead>Payout (Win)</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Balance After</TableHead>
                    <TableHead className="text-right">Date &amp; Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bets.map((b) => (
                    <TableRow
                      key={b.id}
                      className="border-gray-800/80 hover:bg-gray-800/40"
                    >
                      <TableCell>
                        <Link
                          href={`/users/${b.userId}`}
                          className="flex flex-col hover:underline"
                        >
                          <span className="font-semibold text-blue-400 text-xs">
                            {b.userPhone}
                          </span>
                          <span className="text-[11px] text-gray-400 font-mono">
                            ID: {b.playerId}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-white text-xs">
                            {b.gameName}
                          </span>
                          <span className="text-[10px] text-amber-400 font-mono">
                            UID: {b.gameUid}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-300">
                        #{b.gameRound || b.serialNumber.slice(0, 14)}
                      </TableCell>
                      <TableCell className="font-mono font-semibold text-amber-400 text-xs">
                        ৳{" "}
                        {b.betAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        <span
                          className={
                            b.multiplier > 1
                              ? "text-emerald-400 font-bold"
                              : "text-gray-400"
                          }
                        >
                          {b.multiplier.toFixed(2)}x
                        </span>
                      </TableCell>
                      <TableCell className="font-mono font-semibold text-xs">
                        <span
                          className={
                            b.winAmount > 0
                              ? "text-emerald-400"
                              : "text-gray-500"
                          }
                        >
                          ৳{" "}
                          {b.winAmount.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-semibold ${
                            b.status === "WIN"
                              ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10"
                              : b.status === "REFUND"
                              ? "border-sky-500/40 text-sky-400 bg-sky-500/10"
                              : "border-rose-500/40 text-rose-400 bg-rose-500/10"
                          }`}
                        >
                          {b.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-gray-300">
                        ৳{" "}
                        {b.creditAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right text-xs text-gray-400 whitespace-nowrap">
                        {moment(b.createdAt).format("DD MMM, hh:mm:ss A")}
                      </TableCell>
                    </TableRow>
                  ))}

                  {bets.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className="text-center py-12 text-gray-500 text-sm"
                      >
                        No bet records found matching your filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>
                  Page {page} of {totalPages} ({total} total records)
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    className="border-gray-700 bg-gray-800"
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className="border-gray-700 bg-gray-800"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
