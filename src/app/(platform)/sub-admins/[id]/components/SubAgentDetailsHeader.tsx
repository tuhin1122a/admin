"use client";

import React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Coins, Copy, Landmark, RefreshCw } from "lucide-react";

interface SubAgentDetailsHeaderProps {
  agent: {
    id: string;
    name: string;
    email: string;
    phone: string;
    agentCode: string;
    isActive: boolean;
    referralLink: string;
    createdAt: string;
  };
  refreshing: boolean;
  onRefresh: () => void;
  onOpenBalanceModal: () => void;
}

export default function SubAgentDetailsHeader({
  agent,
  refreshing,
  onRefresh,
  onOpenBalanceModal,
}: SubAgentDetailsHeaderProps) {
  const handleCopy = (val: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val);
      toast.success(label);
    }
  };

  return (
    <div className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/sub-admins">
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-xs border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
            </Button>
          </Link>
          <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
            {agent.name}
          </h1>
          <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-xs">
            {agent.agentCode}
          </Badge>
          <Badge
            className={
              agent.isActive
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]"
                : "bg-rose-500/15 text-rose-400 border-rose-500/30 text-[10px]"
            }
          >
            {agent.isActive ? "ACTIVE" : "INACTIVE"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 font-mono">
          <span>{agent.email}</span>
          {agent.phone && <span>Phone: {agent.phone}</span>}
          <span>
            Joined: {new Date(agent.createdAt).toLocaleDateString("en-GB")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-[11px] text-slate-500 font-mono truncate max-w-[320px]">
            {agent.referralLink}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              handleCopy(agent.referralLink, "Referral link copied!")
            }
            className="h-6 px-2 text-[11px] text-amber-400 hover:bg-amber-500/10 cursor-pointer"
          >
            <Copy className="w-3 h-3 mr-1" /> Copy Referral Link
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={onOpenBalanceModal}
          className="h-9 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
        >
          <Coins className="w-4 h-4 mr-1.5" /> + / - Credit Balance
        </Button>
        <Link href={`/add-banking?subAdminId=${agent.id}`}>
          <Button
            size="sm"
            variant="outline"
            className="h-9 px-3 border-blue-500/40 text-blue-300 hover:bg-blue-500/10 text-xs cursor-pointer"
          >
            <Landmark className="w-4 h-4 mr-1.5" /> Manage Banking
          </Button>
        </Link>
        <Button
          size="sm"
          variant="outline"
          onClick={onRefresh}
          disabled={refreshing}
          className="h-9 px-3 border-slate-700 text-slate-200 hover:bg-slate-800 text-xs cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 mr-1.5 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>
    </div>
  );
}
