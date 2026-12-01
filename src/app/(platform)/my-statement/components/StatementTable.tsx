import React from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowDownLeft, ArrowUpRight, Gift, Loader2 } from "lucide-react";
import type { StatementRecord } from "../types";

interface StatementTableProps {
  records: StatementRecord[];
  loading: boolean;
  totalFound: number;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function StatementTable({
  records,
  loading,
  totalFound,
  page,
  totalPages,
  onPageChange,
}: StatementTableProps) {
  return (
    <Card className="bg-gray-950/70 border-gray-800 overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-gray-900/90 border-b border-gray-800">
            <TableRow className="border-gray-800">
              <TableHead className="text-gray-300 font-semibold">
                Date & Time
              </TableHead>
              <TableHead className="text-gray-300 font-semibold">Type</TableHead>
              <TableHead className="text-gray-300 font-semibold">User</TableHead>
              <TableHead className="text-gray-300 font-semibold">
                Amount
              </TableHead>
              <TableHead className="text-gray-300 font-semibold">
                Method & Ref
              </TableHead>
              <TableHead className="text-gray-300 font-semibold">
                Details / Note
              </TableHead>
              <TableHead className="text-right text-gray-300 font-semibold">
                By
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center">
                  <div className="flex items-center justify-center gap-2 text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                    <span>Loading statement records...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : records.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-gray-500"
                >
                  No statement records found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              records.map((rec) => {
                const isGiven = rec.direction === "GIVEN";
                const isManual =
                  rec.category === "MANUAL_ADD" ||
                  rec.category === "MANUAL_WITHDRAW";
                const isBonus = rec.category === "BONUS_CLAIMED";

                return (
                  <TableRow
                    key={rec.id}
                    className="border-gray-800/80 hover:bg-gray-900/40"
                  >
                    <TableCell className="whitespace-nowrap">
                      <div className="text-xs text-white font-mono">
                        {moment(rec.createdAt).format("DD MMM YYYY")}
                      </div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        {moment(rec.createdAt).format("hh:mm:ss A")}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        {isBonus ? (
                          <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[11px] whitespace-nowrap">
                            <Gift className="w-3 h-3 mr-1" />
                            Bonus
                          </Badge>
                        ) : isGiven ? (
                          <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] whitespace-nowrap">
                            <ArrowUpRight className="w-3 h-3 mr-1" />
                            Given
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] whitespace-nowrap">
                            <ArrowDownLeft className="w-3 h-3 mr-1" />
                            Taken
                          </Badge>
                        )}
                        <span
                          className={`text-[10px] font-medium ${
                            isBonus
                              ? "text-cyan-300"
                              : isManual
                              ? "text-amber-300"
                              : "text-gray-400"
                          }`}
                        >
                          {rec.categoryLabel}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Link
                        href={`/users/${rec.user.id}`}
                        className="hover:underline font-bold text-sm text-white hover:text-amber-400 block"
                      >
                        {rec.user.phone}
                      </Link>
                      <div className="text-[11px] text-gray-400 font-mono">
                        ID: {rec.user.playerId} • {rec.user.name}
                      </div>
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <span
                        className={`text-sm font-extrabold font-mono ${
                          isBonus
                            ? "text-cyan-400"
                            : isGiven
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {isGiven ? "+" : "-"} ৳{" "}
                        {rec.amount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="text-xs text-gray-200 font-medium">
                        {rec.method}
                      </div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        Ref: {rec.reference}
                      </div>
                    </TableCell>

                    <TableCell className="max-w-[240px]">
                      <p
                        className="text-xs text-gray-300 line-clamp-2"
                        title={rec.note}
                      >
                        {rec.note}
                      </p>
                    </TableCell>

                    <TableCell className="text-right whitespace-nowrap">
                      <Badge
                        variant="outline"
                        className="border-gray-700 text-gray-300 text-[10px] font-mono"
                      >
                        {rec.adminName}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-6 py-4 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <div>
          Showing{" "}
          <span className="font-semibold text-white">{records.length}</span> of{" "}
          <span className="font-semibold text-white">{totalFound}</span>{" "}
          statement records (Page {page} of {totalPages})
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => {
              onPageChange(Math.max(1, page - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            <i className="fas fa-chevron-left mr-1"></i> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => {
              onPageChange(page + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            Next <i className="fas fa-chevron-right ml-1"></i>
          </Button>
        </div>
      </div>
    </Card>
  );
}
