import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeletonLoader } from "@/components/loaders/table-loader";
import {
  GameStatusCell,
  PlatformAndLocationCell,
} from "./ActiveUserStatusCells";

interface ActiveUsersTableProps {
  users: any[];
  isFetching: boolean;
  isSubAdmin: boolean;
  totalFound: number;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onManualWithdraw: (user: any) => void;
}

export function ActiveUsersTable({
  users,
  isFetching,
  isSubAdmin,
  totalFound,
  page,
  totalPages,
  onPageChange,
  onManualWithdraw,
}: ActiveUsersTableProps) {
  if (isFetching) return <TableSkeletonLoader />;

  return (
    <>
      <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
        <Table>
          <TableHeader className="bg-gray-900/90 border-b border-gray-800">
            <TableRow className="border-gray-800 hover:bg-transparent">
              <TableHead className="font-semibold text-gray-300">
                Player ID &amp; Phone
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Live Status &amp; Game
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Platform &amp; Location
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Wallet Balance
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Total Bet &amp; Win
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Player Net Loss
              </TableHead>
              {!isSubAdmin && (
                <TableHead className="font-semibold text-gray-300">
                  GGR Deducted
                </TableHead>
              )}
              <TableHead className="font-semibold text-gray-300">
                Deposits / Withdraws
              </TableHead>
              <TableHead className="text-right font-semibold text-gray-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => {
              const balance = Number(user.wallet?.balance ?? 0);
              const totalBet = Number(user.bettingRecord?.totalBet ?? 0);
              const totalWin = Number(user.bettingRecord?.totalWin ?? 0);
              const playerLoss =
                user.bettingRecord?.playerNetLoss ??
                Math.max(0, totalBet - totalWin);
              const ggrCut = user.bettingRecord?.ggrDeducted ?? 0;
              const deposit = user.financials?.totalDeposit ?? 0;
              const withdraw = user.financials?.totalWithdraw ?? 0;

              return (
                <TableRow
                  key={user.id}
                  className="border-gray-800/80 hover:bg-gray-900/40 transition-colors"
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <Link
                        href={`/users/${user.id}`}
                        className="font-bold text-sm text-white hover:text-amber-400 transition-colors flex items-center gap-1.5"
                      >
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 text-xs flex items-center justify-center font-mono">
                          ♠
                        </span>
                        {user.playerId}
                      </Link>
                      <span className="text-xs text-gray-400 mt-0.5 font-mono">
                        {user.phone}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <GameStatusCell gameStatus={user.gameStatus} />
                  </TableCell>

                  <TableCell>
                    <PlatformAndLocationCell gameStatus={user.gameStatus} />
                  </TableCell>

                  <TableCell>
                    <span className="text-sm font-bold text-amber-400 font-mono">
                      ৳{" "}
                      {balance.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-gray-200">
                        Bet:{" "}
                        <strong className="text-amber-300">
                          ৳ {totalBet.toLocaleString()}
                        </strong>
                      </span>
                      <span className="text-gray-400">
                        Win:{" "}
                        <strong className="text-white">
                          ৳ {totalWin.toLocaleString()}
                        </strong>
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-xs font-bold text-amber-300 font-mono">
                      ৳{" "}
                      {playerLoss.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </TableCell>

                  {!isSubAdmin && (
                    <TableCell>
                      <Badge className="bg-rose-500/20 text-rose-300 border border-rose-500/40 font-mono text-xs">
                        -৳{" "}
                        {ggrCut.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </Badge>
                    </TableCell>
                  )}

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-emerald-400">
                        +৳ {deposit.toLocaleString()} dep
                      </span>
                      <span className="text-rose-400">
                        -৳ {withdraw.toLocaleString()} w/d
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/users/${user.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 text-xs bg-gray-900 border-gray-700 hover:bg-gray-800 text-white cursor-pointer"
                        >
                          <i className="fas fa-eye mr-1"></i> View
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Manual Withdraw"
                        onClick={() => onManualWithdraw(user)}
                        className="h-8 px-2 text-xs bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold cursor-pointer"
                      >
                        -৳
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {users.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center py-10 text-gray-500"
                >
                  No active users found matching this filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <div>
          Showing <span className="font-semibold text-white">{users.length}</span>{" "}
          of <span className="font-semibold text-white">{totalFound}</span>{" "}
          players (Page {page} of {totalPages})
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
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
            disabled={!totalFound || totalPages <= page}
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
    </>
  );
}
