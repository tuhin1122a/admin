"use client";

import React, { useState } from "react";
import Link from "next/link";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ManualWithdrawModal } from "@/components/user/ManualWithdrawModal";
import { UserPasswordModal } from "@/components/user/UserPasswordModal";
import { useFetchUsersQuery } from "@/lib/features/usersApiSlice";
import { Activity, RefreshCw } from "lucide-react";
import { ActiveUsersSummaryCards } from "./components/ActiveUsersSummaryCards";
import { ActiveUsersFilters } from "./components/ActiveUsersFilters";
import { ActiveUsersTable } from "./components/ActiveUsersTable";

export default function ActiveUsersPage() {
  const [filter, setFilter] = useState({
    limit: 15,
    search: "",
    status: "active",
    page: 1,
  });

  const { data, isLoading, isFetching, refetch } = useFetchUsersQuery(filter);
  const users = data?.users || [];
  const totalFound = data?.total || 0;
  const summary: any = data?.summary;
  const isSubAdmin = Boolean(summary?.isSubAdmin);

  const [selectedUserForPassword, setSelectedUserForPassword] =
    useState<any>(null);
  const [selectedUserForWithdraw, setSelectedUserForWithdraw] =
    useState<any>(null);

  const handleChangeFilterValues = (name: string, value: any) => {
    setFilter((state) => ({
      ...state,
      [name]: value,
      page: name === "page" ? Number(value) : 1,
    }));
  };

  const totalPages = Math.max(1, Math.ceil(totalFound / filter.limit));

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Activity className="w-6 h-6 text-emerald-400" />
              <span>
                {isSubAdmin
                  ? "My Active Players Tracker"
                  : "Active Users & Player GGR Tracker"}
              </span>
              <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {totalFound} Found
              </Badge>
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              {isSubAdmin
                ? "Real-time online players, active in-game sessions, and player activity."
                : "Real-time online players, active in-game sessions, and exact GGR fee consumed per player."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              className="border-gray-700 bg-gray-900 text-gray-200 hover:text-white cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${
                  isFetching ? "animate-spin" : ""
                }`}
              />
              Refresh Live
            </Button>
            <Link href="/users">
              <Button
                size="sm"
                variant="outline"
                className="border-blue-500/40 text-blue-400 hover:bg-blue-500/10"
              >
                All Users
              </Button>
            </Link>
          </div>
        </div>

        <ActiveUsersSummaryCards summary={summary} isSubAdmin={isSubAdmin} />

        <ActiveUsersFilters
          status={filter.status}
          search={filter.search}
          limit={filter.limit}
          isSubAdmin={isSubAdmin}
          onFilterChange={handleChangeFilterValues}
        />

        <ActiveUsersTable
          users={users}
          isFetching={isFetching}
          isSubAdmin={isSubAdmin}
          totalFound={totalFound}
          page={filter.page}
          totalPages={totalPages}
          onPageChange={(nextPage) =>
            handleChangeFilterValues("page", nextPage)
          }
          onManualWithdraw={setSelectedUserForWithdraw}
        />
      </main>

      {(!data || isLoading) && (
        <div className="flex w-full h-[60vh] justify-center items-center">
          <CookieLoader />
        </div>
      )}

      <UserPasswordModal
        open={Boolean(selectedUserForPassword)}
        onOpenChange={(open) => !open && setSelectedUserForPassword(null)}
        user={selectedUserForPassword}
        onSuccess={() => refetch()}
      />

      <ManualWithdrawModal
        open={Boolean(selectedUserForWithdraw)}
        onOpenChange={(open) => !open && setSelectedUserForWithdraw(null)}
        user={selectedUserForWithdraw}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
