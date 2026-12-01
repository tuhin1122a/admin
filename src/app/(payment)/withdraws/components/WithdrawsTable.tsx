import React from "react";
import moment from "moment";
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
import { PaymentStatusBadge } from "@/components/payment/PaymentStatusBadge";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { ExtenedWithdraw } from "@/type/payment";

interface WithdrawsTableProps {
  withdraws?: ExtenedWithdraw[];
  isFetching: boolean;
  totalFound?: number;
  page: number;
  limit: number;
  onPageChange: (nextPage: number) => void;
  onViewDetails: (withdraw: ExtenedWithdraw) => void;
}

export function WithdrawsTable({
  withdraws,
  isFetching,
  totalFound,
  page,
  limit,
  onPageChange,
  onViewDetails,
}: WithdrawsTableProps) {
  if (isFetching) return <TableSkeletonLoader />;

  const totalPages = Math.max(1, Math.ceil((totalFound || 0) / limit));

  return (
    <>
      <div className="overflow-x-auto border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Player ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment Gateway</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdraws?.map((withdraw) => (
              <TableRow key={withdraw.id}>
                <TableCell>{withdraw.user.playerId}</TableCell>
                <TableCell>৳{+withdraw.amount}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 capitalize">
                    <div className="w-10 h-7 rounded-[3px] bg-white p-1 flex items-center justify-center shrink-0">
                      <img
                        src={getOfficialWalletLogo(
                          withdraw.card.paymentWallet.walletName,
                          withdraw.card.paymentWallet.walletLogo
                        )}
                        alt={withdraw.card.paymentWallet.walletName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="font-semibold">
                      {withdraw.card.paymentWallet.walletName}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{moment(withdraw.createdAt).calendar()}</TableCell>
                <TableCell>
                  <PaymentStatusBadge status={withdraw.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails(withdraw)}
                    className="!rounded-button whitespace-nowrap cursor-pointer"
                  >
                    <i className="fas fa-eye mr-1"></i> View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {withdraws?.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  No withdraws found matching your filters
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-sm text-gray-500">
          Showing <span className="font-medium">{withdraws?.length || 0}</span>{" "}
          of <span className="font-medium">{totalFound || 0}</span> withdraws
          (Page {page} of {totalPages})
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
            className="!rounded-button whitespace-nowrap cursor-pointer"
          >
            <i className="fas fa-chevron-left mr-1"></i> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!totalFound || Math.ceil(totalFound / limit) <= page}
            onClick={() => {
              onPageChange(page + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="!rounded-button whitespace-nowrap cursor-pointer"
          >
            Next <i className="fas fa-chevron-right ml-1"></i>
          </Button>
        </div>
      </div>
    </>
  );
}
