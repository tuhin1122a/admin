"use client";
import React, { useState } from "react";
import CookieLoader from "@/components/loaders/cookie-loader";
import { INTERNAL_SERVER_ERROR } from "@/error";
import {
  useFetchUserQuery,
  useSuspensionMutation,
  useUpdateSigninBonusMutation,
} from "@/lib/features/usersApiSlice";
import { toast } from "sonner";

import { ManualWithdrawModal } from "@/components/user/ManualWithdrawModal";
import { UserPasswordModal } from "@/components/user/UserPasswordModal";
import { UserRestrictionsModal } from "@/components/user/UserRestrictionsModal";

import { UserProfileHeader } from "./components/UserProfileHeader";
import { UserOverviewTab } from "./components/UserOverviewTab";
import { UserCasinoTab } from "./components/UserCasinoTab";
import { UserCashierTab } from "./components/UserCashierTab";
import { UserCardsTab } from "./components/UserCardsTab";

type ProfileTab = "OVERVIEW" | "CASINO" | "CASHIER" | "CARDS";

const Details = ({ userId }: { userId: string }) => {
  const { data, isLoading, refetch } = useFetchUserQuery({ id: userId });
  const [activeTab, setActiveTab] = useState<ProfileTab>("OVERVIEW");

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isRestrictionsModalOpen, setIsRestrictionsModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);

  const [suspensionApi, { isLoading: suspensionLoading }] = useSuspensionMutation();
  const [updateSigninBonus, { isLoading: toggleLoading }] = useUpdateSigninBonusMutation();

  if (!data || isLoading) {
    return (
      <div className="flex w-full h-[85vh] justify-center items-center">
        <CookieLoader />
      </div>
    );
  }

  const user = data.user;

  const handleError = (error: any) => {
    toast.error(error?.data?.error || INTERNAL_SERVER_ERROR);
  };

  const handleSuspension = () => {
    const actionType = user.isBanned ? "UNBAN" : "BAN";
    suspensionApi({ actionType, id: user.id })
      .unwrap()
      .then(() => toast.success(`Player ${actionType === "BAN" ? "banned" : "unbanned"}`))
      .catch(handleError);
  };

  const handleToggleSigninBonus = () => {
    const nextStatus = !user.wallet?.signinBonus;
    updateSigninBonus({ id: user.id, signinBonus: nextStatus })
      .unwrap()
      .then((res) => {
        if (res.success) {
          toast.success(`First deposit bonus ${nextStatus ? "activated" : "deactivated"} for this player.`);
        }
      })
      .catch(handleError);
  };

  const tabs: { key: ProfileTab; label: string; icon: string; count?: number }[] = [
    { key: "OVERVIEW", label: "Overview & Wallet", icon: "fa-chart-pie" },
    { key: "CASINO", label: "Casino Bets & Sessions", icon: "fa-dice", count: data.betHistory?.length ?? 0 },
    { key: "CASHIER", label: "Deposits & Withdrawals", icon: "fa-money-bill-transfer", count: data.latestTransactions?.length ?? 0 },
    { key: "CARDS", label: "Bound Wallets & Referrals", icon: "fa-wallet", count: data.boundCards?.cards?.length ?? 0 },
  ];

  return (
    <div>
      <UserProfileHeader
        data={data}
        suspensionLoading={suspensionLoading}
        toggleLoading={toggleLoading}
        onToggleSuspension={handleSuspension}
        onToggleSigninBonus={handleToggleSigninBonus}
        onOpenRestrictions={() => setIsRestrictionsModalOpen(true)}
        onOpenPasswords={() => setIsPasswordModalOpen(true)}
        onOpenManualWithdraw={() => setIsWithdrawModalOpen(true)}
        onSwitchTab={setActiveTab}
        onRefetch={refetch}
      />

      {/* Operator Tabs */}
      <div className="flex overflow-x-auto border-b border-[#1e293b] mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
              activeTab === t.key
                ? "border-amber-500 text-amber-400 bg-amber-500/5"
                : "border-transparent text-slate-400 hover:text-white hover:bg-[#0c1220]"
            }`}
          >
            <i className={`fas ${t.icon} text-[11px]`}></i>
            {t.label}
            {typeof t.count === "number" && (
              <span
                className={`text-[10px] font-mono px-1.5 rounded-[2px] ${
                  activeTab === t.key ? "bg-amber-500/20 text-amber-300" : "bg-slate-800 text-slate-400"
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === "OVERVIEW" && (
        <UserOverviewTab
          data={data}
          onRefetch={refetch}
          onOpenManualWithdraw={() => setIsWithdrawModalOpen(true)}
        />
      )}
      {activeTab === "CASINO" && <UserCasinoTab data={data} />}
      {activeTab === "CASHIER" && <UserCashierTab data={data} />}
      {activeTab === "CARDS" && (
        <UserCardsTab
          data={data}
          onRefetch={refetch}
          onOpenPasswords={() => setIsPasswordModalOpen(true)}
        />
      )}

      <UserPasswordModal
        open={isPasswordModalOpen}
        onOpenChange={setIsPasswordModalOpen}
        user={{ id: user.id, phone: user.phone, playerId: user.playerId, name: user.name }}
        onSuccess={() => refetch()}
      />

      <ManualWithdrawModal
        open={isWithdrawModalOpen}
        onOpenChange={setIsWithdrawModalOpen}
        user={{
          id: user.id,
          phone: user.phone,
          playerId: user.playerId,
          name: user.name,
          wallet: { balance: Number(user.wallet?.balance ?? 0) },
        }}
        onSuccess={() => refetch()}
      />

      <UserRestrictionsModal
        isOpen={isRestrictionsModalOpen}
        onClose={() => setIsRestrictionsModalOpen(false)}
        user={user as any}
        onUpdated={() => refetch()}
      />
    </div>
  );
};

export default Details;
