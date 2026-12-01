"use client";
import React, { useState } from "react";
import Link from "next/link";
import CookieLoader from "@/components/loaders/cookie-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ManualWithdrawModal } from "@/components/user/ManualWithdrawModal";
import { UserPasswordModal } from "@/components/user/UserPasswordModal";
import { useFetchUsersQuery } from "@/lib/features/usersApiSlice";
import { UsersFiltersBar } from "./components/UsersFiltersBar";
import { UsersTable } from "./components/UsersTable";

const Users: React.FC = () => {
  const [filter, setFilter] = useState({
    limit: 10,
    search: "",
    status: "all",
    page: 1,
  });

  const { data, isLoading, isFetching, refetch } = useFetchUsersQuery(filter);
  const users = data?.users;
  const totalFound = data?.total;
  const isSubAdmin = Boolean((data as any)?.summary?.isSubAdmin);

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

  return (
    <div className="space-y-6">
      <main className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <span>Users Management</span>
              <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30">
                {totalFound ?? 0} Total
              </Badge>
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Live balances, real-time in-game status, deposit/withdraw P&amp;L,
              and betting records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/recharge">
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                + Recharge User
              </Button>
            </Link>
            <Link href="/casino-api">
              <Button
                size="sm"
                variant="outline"
                className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
              >
                Casino API
              </Button>
            </Link>
          </div>
        </div>

        <UsersFiltersBar
          search={filter.search}
          status={filter.status}
          limit={filter.limit}
          isSubAdmin={isSubAdmin}
          onFilterChange={handleChangeFilterValues}
        />

        <UsersTable
          users={users}
          isFetching={isFetching}
          isSubAdmin={isSubAdmin}
          totalFound={totalFound}
          page={filter.page}
          limit={filter.limit}
          onPageChange={(nextPage) =>
            handleChangeFilterValues("page", nextPage)
          }
          onSelectPassword={setSelectedUserForPassword}
          onSelectWithdraw={setSelectedUserForWithdraw}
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
};

export default Users;
