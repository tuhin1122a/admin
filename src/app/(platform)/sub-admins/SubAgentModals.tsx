/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { SubAdminItem } from "./types";
import { AdjustSubAgentCreditModal } from "./modals/AdjustSubAgentCreditModal";
import { CreateSubAgentModal } from "./modals/CreateSubAgentModal";
import { EditSubAgentModal } from "./modals/EditSubAgentModal";

interface SubAgentModalsProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (open: boolean) => void;
  editAdmin: SubAdminItem | null;
  setEditAdmin: (agent: SubAdminItem | null) => void;
  balanceTarget: SubAdminItem | null;
  setBalanceTarget: (agent: SubAdminItem | null) => void;
  packages: any[];
  onRefresh: () => Promise<void>;
}

export default function SubAgentModals({
  isCreateOpen,
  setIsCreateOpen,
  editAdmin,
  setEditAdmin,
  balanceTarget,
  setBalanceTarget,
  packages,
  onRefresh,
}: SubAgentModalsProps) {
  return (
    <>
      <AdjustSubAgentCreditModal
        balanceTarget={balanceTarget}
        onClose={() => setBalanceTarget(null)}
        packages={packages}
        onRefresh={onRefresh}
      />

      <CreateSubAgentModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onRefresh={onRefresh}
      />

      <EditSubAgentModal
        editAdmin={editAdmin}
        onClose={() => setEditAdmin(null)}
        onRefresh={onRefresh}
      />
    </>
  );
}
