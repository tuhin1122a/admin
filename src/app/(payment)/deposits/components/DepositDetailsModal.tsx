import React from "react";
import moment from "moment";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { PaymentStatusBadge } from "@/components/payment/PaymentStatusBadge";
import { ExtenedDeposit } from "@/type/payment";

interface DepositDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deposit: ExtenedDeposit | null;
  message: string;
  onMessageChange: (msg: string) => void;
  actionLoading: boolean;
  onAction: (depositId: string, actionType: "reject" | "approve") => void;
  onClose: () => void;
}

export function DepositDetailsModal({
  open,
  onOpenChange,
  deposit,
  message,
  onMessageChange,
  actionLoading,
  onAction,
  onClose,
}: DepositDetailsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Deposit Details</DialogTitle>
          <DialogDescription>
            Transaction ID: {deposit?.trxID}
          </DialogDescription>
        </DialogHeader>

        {deposit && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Transaction Information
                </h3>
                <div className="p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">
                      Transaction ID:
                    </span>
                    <span className="text-sm font-medium">{deposit.trxID}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Tracking ID:</span>
                    <span className="text-sm font-medium">
                      {deposit.trackingNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Amount:</span>
                    <span className="text-sm font-medium">
                      ৳{+deposit.amount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Status:</span>
                    <span>
                      <PaymentStatusBadge status={deposit.status} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Timestamp:</span>
                    <span className="text-sm font-medium">
                      {moment(deposit.createdAt).calendar()}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Payment Information
                </h3>
                <div className="p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">
                      Payment Method:
                    </span>
                    <span className="text-sm font-medium">
                      {deposit.wallet.paymentWallet.walletName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">
                      Account Details:
                    </span>
                    <span className="text-sm font-medium">
                      {deposit.walletNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">
                      Sender Account Number:
                    </span>
                    <span className="text-sm font-medium">
                      {deposit.senderNumber}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  User Information
                </h3>
                <div className="p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">User ID:</span>
                    <span className="text-sm font-medium">
                      {deposit.userId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Player Id:</span>
                    <span className="text-sm font-medium">
                      {deposit.user.playerId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Email:</span>
                    <span className="text-sm font-medium">****</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Phone:</span>
                    <span className="text-sm font-medium">
                      {deposit.user.phone}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Notes
                </h3>
                <div className="p-4 rounded-lg bg-input/30">
                  <p className="text-sm">Deposits</p>
                </div>
              </div>

              {deposit.status === "PENDING" && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Message to User
                  </h3>
                  <Textarea
                    disabled={actionLoading}
                    placeholder="Enter a message to the user about this deposit..."
                    value={message}
                    onChange={(e) => onMessageChange(e.target.value)}
                    className="resize-none"
                    rows={4}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between gap-2">
          {deposit?.status === "PENDING" ? (
            <>
              <Button
                variant="outline"
                disabled={actionLoading}
                onClick={onClose}
                className="!rounded-button whitespace-nowrap cursor-pointer order-last sm:order-first"
              >
                Cancel
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  disabled={actionLoading}
                  variant="destructive"
                  onClick={() => onAction(deposit.id, "reject")}
                  className="!rounded-button whitespace-nowrap cursor-pointer"
                >
                  <i className="fas fa-times-circle mr-2"></i>
                  Reject Deposit
                </Button>
                <Button
                  disabled={actionLoading}
                  onClick={() => onAction(deposit.id, "approve")}
                  className="bg-green-600 hover:bg-green-700 text-white !rounded-button whitespace-nowrap cursor-pointer"
                >
                  <i className="fas fa-check-circle mr-2"></i>
                  Approve Deposit
                </Button>
              </div>
            </>
          ) : (
            <Button
              variant="outline"
              onClick={onClose}
              className="ml-auto !rounded-button whitespace-nowrap cursor-pointer"
            >
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
