import React from "react";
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
import { UserTableRow } from "./UserTableRow";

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
            {users?.map((user) => (
              <UserTableRow
                key={user.id}
                user={user}
                isSubAdmin={isSubAdmin}
                onSelectPassword={onSelectPassword}
                onSelectWithdraw={onSelectWithdraw}
              />
            ))}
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
