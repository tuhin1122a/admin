import React from "react";
import Link from "next/link";
import moment from "moment";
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
import { UserAccountBadge, UserGameStatusCell } from "./UserGameStatusCell";

interface UsersTableProps {
  users?: any[];
  isFetching: boolean;
  isSubAdmin: boolean;
  totalFound?: number;
  page: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  onSelectPassword: (user: any) => void;
  onSelectWithdraw: (user: any) => void;
}

export function UsersTable({
  users,
  isFetching,
  isSubAdmin,
  totalFound,
  page,
  limit,
  onPageChange,
  onSelectPassword,
  onSelectWithdraw,
}: UsersTableProps) {
  if (isFetching) return <TableSkeletonLoader />;

  const totalPages = Math.max(1, Math.ceil((totalFound || 0) / limit));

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
                Live Status
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Current Balance
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Deposits / Withdraws
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Bonuses (Daily/Ref/Spin)
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Total Bet &amp; Win
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                {isSubAdmin ? "Player Net Loss" : "GGR Deducted & Loss"}
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Win Rate
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Account
              </TableHead>
              <TableHead className="text-right font-semibold text-gray-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.map((user) => {
              const balance = Number(user.wallet?.balance ?? 0);
              const totalBet = Number(user.bettingRecord?.totalBet ?? 0);
              const totalWin = Number(user.bettingRecord?.totalWin ?? 0);
              const winRate = user.bettingRecord?.winRate ?? 0;
              const deposit = user.financials?.totalDeposit ?? 0;
              const withdraw = user.financials?.totalWithdraw ?? 0;
              const netProfit = user.financials?.netProfit ?? 0;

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
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-gray-500">
                          Joined {moment(user.createdAt).format("DD MMM YYYY")}
                        </span>
                        {user.subAdmin ? (
                          <Badge className="bg-blue-500/15 text-blue-300 border-blue-500/30 text-[9px] px-1 py-0 font-mono">
                            Agent: {user.subAdmin.agentCode}
                          </Badge>
                        ) : (
                          <span className="text-[9px] text-gray-500 font-mono">
                            Direct
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <UserGameStatusCell gameStatus={user.gameStatus} />
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-amber-400 font-mono">
                        ৳{" "}
                        {balance.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                      <span className="text-[10px] text-gray-500 uppercase">
                        {user.wallet?.currency || "BDT"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-emerald-400">
                        + ৳ {deposit.toLocaleString()}{" "}
                        <span className="text-gray-500 text-[10px]">dep</span>
                      </span>
                      <span className="text-rose-400">
                        - ৳ {withdraw.toLocaleString()}{" "}
                        <span className="text-gray-500 text-[10px]">w/d</span>
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          netProfit >= 0 ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        Net: {netProfit >= 0 ? "+" : ""}৳{" "}
                        {netProfit.toLocaleString()}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-purple-300 font-semibold">
                        Total: ৳{" "}
                        {(user.bonuses?.totalBonuses ?? 0).toLocaleString()}
                      </span>
                      <div className="text-[10px] text-gray-400 flex flex-col">
                        <span>
                          Daily: ৳{" "}
                          {(user.bonuses?.dailyBonus ?? 0).toLocaleString()}
                        </span>
                        <span>
                          Refer: ৳{" "}
                          {(user.bonuses?.referralBonus ?? 0).toLocaleString()}
                        </span>
                        <span>
                          Spin: ৳{" "}
                          {(user.bonuses?.spinBonus ?? 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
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
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      {!isSubAdmin && (
                        <span className="text-rose-400 font-bold">
                          GGR: -৳{" "}
                          {(user.bettingRecord?.ggrDeducted ?? 0).toLocaleString(
                            "en-IN",
                            { minimumFractionDigits: 2 }
                          )}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-400">
                        User Loss: ৳{" "}
                        {(
                          user.bettingRecord?.playerNetLoss ??
                          Math.max(0, totalBet - totalWin)
                        ).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-mono text-xs ${
                        winRate > 100
                          ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                          : winRate >= 50
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                          : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      }`}
                    >
                      {winRate.toFixed(1)}%
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <UserAccountBadge isBanned={user.isBanned} />
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/users/${user.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2 text-xs bg-gray-900 border-gray-700 hover:bg-gray-800 text-white cursor-pointer"
                          title="View Profile & Stats"
                        >
                          <i className="fas fa-eye mr-1"></i> View
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Change Login & Withdraw Passwords"
                        onClick={() => onSelectPassword(user)}
                        className="h-8 px-2 text-xs bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 cursor-pointer"
                      >
                        <i className="fas fa-key text-[10px]"></i>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Manual Withdraw"
                        onClick={() => onSelectWithdraw(user)}
                        className="h-8 px-2 text-xs bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold cursor-pointer"
                      >
                        -৳
                      </Button>
                      <Link href="/recharge">
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Recharge / Add Balance"
                          className="h-8 px-2 text-xs bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-bold"
                        >
                          +৳
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {users?.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center py-10 text-gray-500"
                >
                  No users found matching your search filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <div>
          Showing{" "}
          <span className="font-semibold text-white">{users?.length || 0}</span>{" "}
          of{" "}
          <span className="font-semibold text-white">{totalFound || 0}</span>{" "}
          users (Page {page} of {totalPages})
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
