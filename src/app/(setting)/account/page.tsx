"use client";
import React, { useState, useTransition, useEffect, useCallback } from "react";
import { Separator } from "@/components/ui/separator";
import useCurrentUser from "@/hook/useCurrentUser";
import { nameChange } from "@/action/account";
import { toast } from "sonner";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { logout } from "@/action/logout";
import { ProfileCards } from "./components/ProfileCards";
import { AdminAccountsCard } from "./components/AdminAccountsCard";
import { CreateAdminModal } from "./components/CreateAdminModal";

const Account = () => {
  const admin = useCurrentUser();
  const profile = {
    name: admin?.name,
    email: admin?.email,
    accessType: "Admin",
    lastLogin: "May 25, 2025 at 10:45 AM",
    joinDate: "January 15, 2023",
    profileImage: "",
  };
  const [pending, startTr] = useTransition();
  const [nameEditable, setNameEditable] = useState(false);
  const [name, setName] = useState(profile.name);

  const isSuperAdmin = (admin as any)?.role === "ADMIN";
  const [adminAccounts, setAdminAccounts] = useState<any[]>([]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createRole, setCreateRole] = useState<"ADMIN" | "SUBADMIN">("ADMIN");
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [createAgentCode, setCreateAgentCode] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);

  const fetchAdminAccounts = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const res = await fetch("/api/admin/accounts");
      const data = await res.json();
      if (data?.success) setAdminAccounts(data.accounts || []);
    } catch (e) {
      console.error(e);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchAdminAccounts();
  }, [fetchAdminAccounts]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName || !createEmail || !createPassword) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      setCreatingAccount(true);
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName,
          email: createEmail,
          password: createPassword,
          role: createRole,
          phone: createPhone,
          agentCode: createAgentCode,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(data.message || "Admin account created successfully");
        setIsCreateModalOpen(false);
        setCreateName("");
        setCreateEmail("");
        setCreatePassword("");
        setCreatePhone("");
        setCreateAgentCode("");
        fetchAdminAccounts();
      } else {
        toast.error(data?.error || "Failed to create admin");
      }
    } catch {
      toast.error("Failed to create admin");
    } finally {
      setCreatingAccount(false);
    }
  };

  const handleDeleteAccount = async (
    id: string,
    accountName: string,
    role: string
  ) => {
    const roleLabel = role === "ADMIN" ? "Mother Admin" : "Sub-Admin";
    if (
      !confirm(
        `Are you sure you want to permanently delete ${roleLabel} "${accountName}"?`
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/accounts?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data?.success) {
        toast.success(data.message || "Account deleted successfully");
        fetchAdminAccounts();
      } else {
        toast.error(data?.error || "Failed to delete account");
      }
    } catch {
      toast.error("Failed to delete account");
    }
  };

  const handleNameChange = () => {
    startTr(() => {
      nameChange({ name: name! })
        .then((res) => {
          if (res.success) toast.success("Name updated successfully");
          else if (res.error) toast.error(res.error);
        })
        .catch(() => toast.error(INTERNAL_SERVER_ERROR));
      setNameEditable(false);
    });
  };

  const handleLogout = () => {
    if (confirm("Logout?")) {
      startTr(() => {
        logout().then((res) => {
          if (res.success) location.reload();
          else if (res.error) toast.error(res.error);
        });
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your account information
        </p>
        <Separator className="mt-4" />
      </div>

      <ProfileCards
        profile={profile}
        pending={pending}
        nameEditable={nameEditable}
        setNameEditable={setNameEditable}
        name={name}
        setName={setName}
        onNameChange={handleNameChange}
        onLogout={handleLogout}
      />

      {isSuperAdmin && (
        <AdminAccountsCard
          adminAccounts={adminAccounts}
          currentAdminId={admin?.id}
          onRefresh={fetchAdminAccounts}
          onOpenCreate={() => {
            setCreateRole("ADMIN");
            setIsCreateModalOpen(true);
          }}
          onDeleteAccount={handleDeleteAccount}
        />
      )}

      <CreateAdminModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        createRole={createRole}
        setCreateRole={setCreateRole}
        createName={createName}
        setCreateName={setCreateName}
        createEmail={createEmail}
        setCreateEmail={setCreateEmail}
        createPassword={createPassword}
        setCreatePassword={setCreatePassword}
        createAgentCode={createAgentCode}
        setCreateAgentCode={setCreateAgentCode}
        createPhone={createPhone}
        setCreatePhone={setCreatePhone}
        creatingAccount={creatingAccount}
        onSubmit={handleCreateAccount}
      />
    </div>
  );
};

export default Account;
