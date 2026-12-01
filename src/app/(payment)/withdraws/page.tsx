"use client";
import React, { useEffect, useState, useCallback } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useApprovalWithdrawMutation,
  useFetchWithdrawsQuery,
} from "@/lib/features/paymentApiSlice";
import { ExtenedWithdraw } from "@/type/payment";
import CookieLoader from "@/components/loaders/cookie-loader";
import { toast } from "sonner";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { ManualWithdrawModal } from "@/components/user/ManualWithdrawModal";
import { PaymentSummaryCards } from "@/components/payment/PaymentSummaryCards";
import {
  PaymentDateRange,
  PaymentFiltersBar,
} from "@/components/payment/PaymentFiltersBar";
import { WithdrawsTable } from "./components/WithdrawsTable";
import { WithdrawDetailsModal } from "./components/WithdrawDetailsModal";

const Withdraws: React.FC = () => {
  const [filter, setFilter] = useState({
    card: "",
    from: "",
    to: "",
    limit: 10,
    maxAmount: 25000,
    minAmount: 0,
    search: "",
    status: "ALL",
    page: 1,
  });

  const { data, isLoading, isFetching, refetch } = useFetchWithdrawsQuery(filter);
  const withdraws = data?.data.withdraws;
  const totalFound = data?.data.totalFound;
  const paymentWallets = data?.data.paymentWallets;

  const [isManualWithdrawOpen, setIsManualWithdrawOpen] = useState(false);
  const [arrovalAPi, { isLoading: arrovalActionLoading }] =
    useApprovalWithdrawMutation();

  const [activeTab, setActiveTab] = useState("recent");
  const [selectedWithdraw, setSelectedWithdraw] =
    useState<ExtenedWithdraw | null>(null);
  const [message, setMessage] = useState(
    "Your Withdraww was successfully added "
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState<PaymentDateRange>({
    from: undefined,
    to: undefined,
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleChangeFilterValues = useCallback((name: string, value: any) => {
    setFilter((state) => ({
      ...state,
      [name]: value,
      page: name === "page" ? Number(value) : 1,
    }));
  }, []);

  const handleArroval = (
    withdrawId: string,
    actionType: "reject" | "approve"
  ) => {
    const asyncAction = async () => {
      const response = await arrovalAPi({
        actionType,
        withdrawId,
        message,
      }).unwrap();
      if (response?.success) {
        setIsModalOpen(false);
        setSelectedWithdraw(null);
        setMessage("");
      }
      return response.success;
    };

    toast.promise(asyncAction(), {
      loading: "Updating...",
      success: () => (actionType == "approve" ? "Approved" : "Rejected"),
      error: (error: any) =>
        error?.data?.error
          ? `Error: ${error.data.error}`
          : INTERNAL_SERVER_ERROR,
    });
  };

  useEffect(() => {
    if (dateRange.from) {
      handleChangeFilterValues("from", dateRange.from.toISOString());
      handleChangeFilterValues(
        "to",
        (dateRange.to || dateRange.from).toISOString()
      );
    } else {
      handleChangeFilterValues("from", "");
      handleChangeFilterValues("to", "");
    }
  }, [dateRange, handleChangeFilterValues]);

  useEffect(() => {
    if (activeTab == "recent" && filter.status !== "ALL") {
      handleChangeFilterValues("status", "ALL");
    } else if (activeTab == "approved" && filter.status !== "APPROVED") {
      handleChangeFilterValues("status", "APPROVED");
    } else if (activeTab == "rejected" && filter.status !== "REJECTED") {
      handleChangeFilterValues("status", "REJECTED");
    }
  }, [activeTab, filter.status, handleChangeFilterValues]);

  const closeDetailsModal = () => {
    setIsModalOpen(false);
    setSelectedWithdraw(null);
  };

  const tableElement = (
    <WithdrawsTable
      withdraws={withdraws}
      isFetching={isFetching}
      totalFound={totalFound}
      page={filter.page}
      limit={filter.limit}
      onPageChange={(nextPage) => {
        closeDetailsModal();
        handleChangeFilterValues("page", nextPage);
      }}
      onViewDetails={(withdraw) => {
        setSelectedWithdraw(withdraw);
        setIsModalOpen(true);
      }}
    />
  );

  return (
    <>
      {withdraws && !isLoading && (
        <div>
          <main className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 mb-2">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  <span>Withdrawals Management</span>
                  <Badge className="bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    {totalFound ?? 0} Total
                  </Badge>
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  Manage player cash-out requests, approve or reject withdrawals,
                  or issue manual withdraws.
                </p>
              </div>
              <div>
                <Button
                  onClick={() => setIsManualWithdrawOpen(true)}
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                >
                  <i className="fas fa-plus-circle mr-1.5"></i> Manual Withdraw
                </Button>
              </div>
            </div>

            <PaymentSummaryCards
              from={filter.from}
              to={filter.to}
              refreshTrigger={withdraws}
            />

            <div className="shadow rounded-lg overflow-hidden">
              <Tabs defaultValue="recent" onValueChange={setActiveTab}>
                <div className="pt-6">
                  <TabsList className="grid w-full grid-cols-3 mb-6">
                    <TabsTrigger
                      value="recent"
                      className="!rounded-button truncate cursor-pointer text-xs sm:text-sm px-1.5 sm:px-3"
                    >
                      <span className="sm:hidden">Recent</span>
                      <span className="hidden sm:inline">Recent Withdraws</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="approved"
                      className="!rounded-button truncate cursor-pointer text-xs sm:text-sm px-1.5 sm:px-3"
                    >
                      <span className="sm:hidden">Approved</span>
                      <span className="hidden sm:inline">
                        Approved Withdraws
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="rejected"
                      className="!rounded-button truncate cursor-pointer text-xs sm:text-sm px-1.5 sm:px-3"
                    >
                      <span className="sm:hidden">Rejected</span>
                      <span className="hidden sm:inline">
                        Rejected Withdraws
                      </span>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <PaymentFiltersBar
                  search={filter.search}
                  onSearchChange={(val) =>
                    handleChangeFilterValues("search", val)
                  }
                  dateRange={dateRange}
                  onDateRangeChange={setDateRange}
                  isCalendarOpen={isCalendarOpen}
                  onCalendarOpenChange={setIsCalendarOpen}
                  gatewayValue={filter.card}
                  onGatewayChange={(val) =>
                    handleChangeFilterValues("card", val)
                  }
                  paymentWallets={paymentWallets}
                  minAmount={filter.minAmount}
                  maxAmount={filter.maxAmount}
                  onMinAmountChange={(val) =>
                    handleChangeFilterValues("minAmount", val)
                  }
                  onMaxAmountChange={(val) =>
                    handleChangeFilterValues("maxAmount", val)
                  }
                />

                <TabsContent value="recent" className="p-0">
                  {tableElement}
                </TabsContent>
                <TabsContent value="approved" className="p-0">
                  {tableElement}
                </TabsContent>
                <TabsContent value="rejected" className="p-0">
                  {tableElement}
                </TabsContent>
              </Tabs>
            </div>
          </main>

          <WithdrawDetailsModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            withdraw={selectedWithdraw}
            message={message}
            onMessageChange={setMessage}
            actionLoading={arrovalActionLoading}
            onAction={handleArroval}
            onClose={closeDetailsModal}
          />

          <ManualWithdrawModal
            open={isManualWithdrawOpen}
            onOpenChange={setIsManualWithdrawOpen}
            allowUserSearch={true}
            onSuccess={() => refetch()}
          />
        </div>
      )}

      {(!withdraws || isLoading) && (
        <div className="flex w-full h-[85vh] justify-center items-center">
          <CookieLoader />
        </div>
      )}
    </>
  );
};

export default Withdraws;
