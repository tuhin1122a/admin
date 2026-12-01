"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { PaymentWalletType } from "@prisma/client";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { INTERNAL_SERVER_ERROR } from "@/error";
import {
  useDeleteWalletMutation,
  useFetchWalletsQuery,
} from "@/lib/features/paymentApiSlice";
import { ExtenedDepositWallet } from "@/type/payment";
import CreateGatewayModal from "./create-gateway-modal";
import { BankingGatewaysTable } from "./components/BankingGatewaysTable";

const BankingContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSubAdminId = searchParams.get("subAdminId") || undefined;

  const [scope, setScope] = useState<string>(urlSubAdminId || "default");

  useEffect(() => {
    setScope(urlSubAdminId || "default");
  }, [urlSubAdminId]);

  const queryArg =
    scope && scope !== "default" ? { subAdminId: scope } : undefined;
  const { data: wallets, isLoading } = useFetchWalletsQuery(queryArg);

  const isSubAdminView = Boolean(wallets?.data?.isSubAdminView);
  const targetSubAdmin = wallets?.data?.targetSubAdmin;
  const subAdmins = wallets?.data?.subAdmins || [];
  const templates = wallets?.data?.templates || [];

  const handleScopeChange = (nextScope: string) => {
    setScope(nextScope);
    if (nextScope === "default") {
      router.replace("/add-banking");
    } else {
      router.replace(`/add-banking?subAdminId=${encodeURIComponent(nextScope)}`);
    }
  };

  function getWalletByType(
    walletType: PaymentWalletType
  ): ExtenedDepositWallet[] {
    if (!wallets) return [];
    return wallets.data.wallets.filter(
      (wallet) => wallet.paymentWallet?.walletType === walletType
    );
  }

  const eWallets = getWalletByType("EWALLET");
  const hasActiveSubAdminNumbers = eWallets.some(
    (w) =>
      w.isActive &&
      Array.isArray(w.walletsNumber) &&
      w.walletsNumber.some((n) => String(n).trim().length > 0)
  );

  const [deleteWalletApi] = useDeleteWalletMutation();

  const handleDelete = (id: string) => {
    if (!window.confirm("are you sure to delete?")) return;
    const asyncAction = async () => {
      const response = await deleteWalletApi({ id }).unwrap();
      return response.success;
    };

    toast.promise(asyncAction(), {
      loading: "Deleting...",
      success: () => "Gateway Deleted",
      error: (error: any) =>
        error?.data?.error
          ? `Error: ${error.data.error}`
          : INTERNAL_SERVER_ERROR,
    });
  };

  return (
    <>
      {wallets && !isLoading && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
            <div>
              <h1 className="text-2xl font-bold">
                {isSubAdminView
                  ? "My Payment Numbers"
                  : targetSubAdmin
                  ? `Banking Numbers: ${targetSubAdmin.name} (${targetSubAdmin.agentCode})`
                  : scope === "all"
                  ? "All Banking Gateways"
                  : "Banking Management (Default Site)"}
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                {isSubAdminView
                  ? "Players registered under your agent link see your active payment numbers here."
                  : "Manage platform default deposit numbers or switch to inspect/set numbers for a specific Sub-Admin."}
              </p>
            </div>

            {!isSubAdminView && (
              <div className="flex flex-wrap items-center gap-2">
                {targetSubAdmin && (
                  <Link href="/sub-admins">
                    <Button variant="outline" size="sm">
                      Back to Sub-Admins
                    </Button>
                  </Link>
                )}
                <Select value={scope} onValueChange={handleScopeChange}>
                  <SelectTrigger className="w-[240px]">
                    <SelectValue placeholder="Filter Account Scope" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">
                      Default Platform Numbers
                    </SelectItem>
                    <SelectItem value="all">
                      All Gateways (Platform + Agents)
                    </SelectItem>
                    {subAdmins.map((sa) => (
                      <SelectItem key={sa.id} value={sa.id}>
                        Agent: {sa.name} ({sa.agentCode || "No Code"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {!isSubAdminView && targetSubAdmin && (
            <Alert className="border-blue-500/30 bg-blue-500/10 text-blue-100">
              <AlertTitle>
                Managing Banking Numbers for Agent: {targetSubAdmin.name} (
                {targetSubAdmin.agentCode})
              </AlertTitle>
              <AlertDescription className="text-blue-200 text-xs">
                Any gateway created here is assigned exclusively to{" "}
                {targetSubAdmin.agentCode}. If no active numbers exist with at
                least one wallet number, their players fall back to Default
                Platform Numbers.
              </AlertDescription>
            </Alert>
          )}

          {isSubAdminView && !hasActiveSubAdminNumbers && (
            <Alert className="border-amber-500/40 bg-amber-500/10 text-amber-100">
              <AlertTitle>
                Fallback Active — No Custom Payment Numbers Set
              </AlertTitle>
              <AlertDescription className="text-amber-200 text-xs">
                You have not set any active custom numbers yet. Right now, your
                players see Default Platform Numbers on Deposit. Click
                &ldquo;+ Create New Gateway&rdquo; below to set your own bKash /
                Nagad / Rocket numbers.
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="e-wallet" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger
                value="e-wallet"
                className="!rounded-button cursor-pointer truncate text-xs sm:text-sm px-1.5 sm:px-3"
              >
                E-Wallet
              </TabsTrigger>
              <TabsTrigger
                value="card-crypto"
                className="!rounded-button cursor-pointer truncate text-xs sm:text-sm px-1.5 sm:px-3"
              >
                Card &amp; Crypto
              </TabsTrigger>
              <TabsTrigger
                value="payment-methods"
                className="!rounded-button cursor-pointer truncate text-xs sm:text-sm px-1.5 sm:px-3"
              >
                <span className="sm:hidden">Methods</span>
                <span className="hidden sm:inline">Payment Methods</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="e-wallet">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">
                  E-Wallet Payment Gateways
                </h2>
                <CreateGatewayModal subAdminId={scope} templates={templates}>
                  <Button
                    variant="primary"
                    className="!rounded-button cursor-pointer whitespace-nowrap"
                  >
                    <i className="fas fa-plus mr-2"></i> Create New Gateway
                  </Button>
                </CreateGatewayModal>
              </div>
              <BankingGatewaysTable
                data={eWallets}
                isSubAdminView={isSubAdminView}
                scope={scope}
                onDelete={handleDelete}
              />
            </TabsContent>
            <TabsContent value="card-crypto">
              <span className="text-sm text-gray-400 block text-center pt-8">
                No Payment Gateway Found
              </span>
            </TabsContent>
            <TabsContent value="payment-methods">
              <span className="text-sm text-gray-400 block text-center pt-8">
                No Payment Gateway Found
              </span>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {(!wallets || isLoading) && (
        <div className="flex w-full h-[85vh] justify-center items-center">
          <CookieLoader />
        </div>
      )}
    </>
  );
};

const Banking = () => (
  <Suspense
    fallback={
      <div className="flex w-full h-[85vh] justify-center items-center">
        <CookieLoader />
      </div>
    }
  >
    <BankingContent />
  </Suspense>
);

export default Banking;
