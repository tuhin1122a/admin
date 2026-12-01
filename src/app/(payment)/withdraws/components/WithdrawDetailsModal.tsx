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
import { ExtenedWithdraw } from "@/type/payment";

interface WithdrawDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  withdraw: ExtenedWithdraw | null;
  message: string;
  onMessageChange: (msg: string) => void;
  actionLoading: boolean;
  onAction: (withdrawId: string, actionType: "reject" | "approve") => void;
  onClose: () => void;
}

export function WithdrawDetailsModal({
  open,
  onOpenChange,
  withdraw,
  message,
  onMessageChange,
  actionLoading,
  onAction,
  onClose,
}: WithdrawDetailsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Withdraw Details</DialogTitle>
          <DialogDescription />
        </DialogHeader>

        {withdraw && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Transaction Information
                </h3>
                <div className="p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Expire:</span>
                    <span className="text-sm font-medium">
                      {moment(withdraw.expire).calendar()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Amount:</span>
                    <span className="text-sm font-medium">
                      ৳{+withdraw.amount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Status:</span>
                    <span>
                      <PaymentStatusBadge status={withdraw.status} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Timestamp:</span>
                    <span className="text-sm font-medium">
                      {moment(withdraw.createdAt).calendar()}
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
                      Payment Method [Card]:
                    </span>
                    <span className="text-sm font-medium">
                      {withdraw.card.paymentWallet.walletName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Card Number:</span>
                    <span className="text-sm font-medium">
                      {withdraw.card.cardNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Payer Name :</span>
                    <span className="text-sm font-medium">
                      {withdraw.card.container.ownerName}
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
                      {withdraw.userId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Player Id:</span>
                    <span className="text-sm font-medium">
                      {withdraw.user.playerId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Email:</span>
                    <span className="text-sm font-medium">****</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Phone:</span>
                    <span className="text-sm font-medium">
                      {withdraw.user.phone}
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

              {withdraw.status === "PENDING" && (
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
          {withdraw?.status === "PENDING" ? (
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
                  onClick={() => onAction(withdraw.id, "reject")}
                  className="!rounded-button whitespace-nowrap cursor-pointer"
                >
                  <i className="fas fa-times-circle mr-2"></i>
                  Reject Withdraw
                </Button>
                <Button
                  disabled={actionLoading}
                  onClick={() => onAction(withdraw.id, "approve")}
                  className="bg-green-600 hover:bg-green-700 text-white !rounded-button whitespace-nowrap cursor-pointer"
                >
                  <i className="fas fa-check-circle mr-2"></i>
                  Approve Withdraw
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
