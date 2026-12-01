"use client";
import React, { useEffect, useState, useCallback } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useApprovalDepositMutation,
  useFetchDepostsQuery,
} from "@/lib/features/paymentApiSlice";
import { ExtenedDeposit } from "@/type/payment";
import CookieLoader from "@/components/loaders/cookie-loader";
import { toast } from "sonner";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { PaymentSummaryCards } from "@/components/payment/PaymentSummaryCards";
import {
  PaymentDateRange,
  PaymentFiltersBar,
} from "@/components/payment/PaymentFiltersBar";
import { DepositsTable } from "./components/DepositsTable";
import { DepositDetailsModal } from "./components/DepositDetailsModal";

const Deposits: React.FC = () => {
  const [filter, setFilter] = useState({
    gateway: "",
    from: "",
    to: "",
    limit: 10,
    maxAmount: 25000,
    minAmount: 0,
    search: "",
    status: "ALL",
    page: 1,
  });

  const { data, isLoading, isFetching } = useFetchDepostsQuery(filter);
  const deposits = data?.data.deposits;
  const totalFound = data?.data.totalFound;
  const paymentWallets = data?.data.paymentWallets;

  const [arrovalAPi, { isLoading: arrovalActionLoading }] =
    useApprovalDepositMutation();

  const [activeTab, setActiveTab] = useState("recent");
  const [selectedDeposit, setSelectedDeposit] = useState<ExtenedDeposit | null>(
    null
  );
  const [message, setMessage] = useState(
    "Your Deposit was successfully added "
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
    depositId: string,
    actionType: "reject" | "approve"
  ) => {
    const asyncAction = async () => {
      const response = await arrovalAPi({
        actionType,
        depositId,
        message,
      }).unwrap();
      if (response?.success) {
        setIsModalOpen(false);
        setSelectedDeposit(null);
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
    setSelectedDeposit(null);
  };

  const tableElement = (
    <DepositsTable
      deposits={deposits}
      isFetching={isFetching}
      totalFound={totalFound}
      page={filter.page}
      limit={filter.limit}
      onPageChange={(nextPage) => {
        closeDetailsModal();
        handleChangeFilterValues("page", nextPage);
      }}
      onViewDetails={(deposit) => {
        setSelectedDeposit(deposit);
        setIsModalOpen(true);
      }}
    />
  );

  return (
    <>
      {deposits && !isLoading && (
        <div>
          <main className="max-w-7xl mx-auto">
            <PaymentSummaryCards
              from={filter.from}
              to={filter.to}
              refreshTrigger={deposits}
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
                      <span className="hidden sm:inline">Recent Deposits</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="approved"
                      className="!rounded-button truncate cursor-pointer text-xs sm:text-sm px-1.5 sm:px-3"
                    >
                      <span className="sm:hidden">Approved</span>
                      <span className="hidden sm:inline">
                        Approved Deposits
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="rejected"
                      className="!rounded-button truncate cursor-pointer text-xs sm:text-sm px-1.5 sm:px-3"
                    >
                      <span className="sm:hidden">Rejected</span>
                      <span className="hidden sm:inline">
                        Rejected Deposits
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
                  gatewayValue={filter.gateway}
                  onGatewayChange={(val) =>
                    handleChangeFilterValues("gateway", val)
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

          <DepositDetailsModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            deposit={selectedDeposit}
            message={message}
            onMessageChange={setMessage}
            actionLoading={arrovalActionLoading}
            onAction={handleArroval}
            onClose={closeDetailsModal}
          />
        </div>
      )}

      {(!deposits || isLoading) && (
        <div className="flex w-full h-[85vh] justify-center items-center">
          <CookieLoader />
        </div>
      )}
    </>
  );
};

export default Deposits;
