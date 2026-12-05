/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Coins, Copy } from "lucide-react";
import { fmtTk, SubAdminItem } from "./types";

interface SubAgentsTableTabProps {
  subAdmins: SubAdminItem[];
  onOpenBalanceModal: (agent: SubAdminItem) => void;
  onOpenEditModal: (agent: SubAdminItem) => void;
  onDeleteAgent: (id: string, name: string) => void;
}

export default function SubAgentsTableTab({
  subAdmins,
  onOpenBalanceModal,
  onOpenEditModal,
  onDeleteAgent,
}: SubAgentsTableTabProps) {
  const handleCopyText = (text: string, label = "Copied!") => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(label);
    }
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg text-white">
          Sub-Agent Accounts &amp; Live Credit Balances
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Click <strong>&ldquo;+ / - Credit Balance&rdquo;</strong> on any agent
          to sell/add credit (e.g. ৳10,000) or deduct balance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
          <Table>
            <TableHeader className="bg-gray-900/90">
              <TableRow className="border-gray-800">
                <TableHead>Agent Name &amp; Email</TableHead>
                <TableHead>Code &amp; Link</TableHead>
                <TableHead>Available Credit Balance</TableHead>
                <TableHead>Deposits / Bonuses / Withdraws</TableHead>
                <TableHead>Players &amp; Numbers</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subAdmins.map((sub) => (
                <TableRow
                  key={sub.id}
                  className="border-gray-800/80 hover:bg-gray-900/40"
                >
                  <TableCell>
                    <div className="flex flex-col">
                      <Link
                        href={`/sub-admins/${sub.id}`}
                        className="font-bold text-white hover:text-amber-400 hover:underline text-sm transition-colors"
                      >
                        {sub.name}
                      </Link>
                      <span className="text-xs text-gray-400 font-mono">
                        {sub.email}
                      </span>
                      {sub.phone && (
                        <span className="text-[11px] text-gray-500 font-mono">
                          {sub.phone}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-xs">
                          {sub.agentCode}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            handleCopyText(
                              sub.referralLink,
                              `Copied link for ${sub.agentCode}!`
                            )
                          }
                          className="h-6 px-2 text-[11px] text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                        >
                          <Copy className="w-3 h-3 mr-1" /> Copy Link
                        </Button>
                      </div>
                      <span className="text-[10px] text-gray-500 font-mono truncate max-w-[190px]">
                        {sub.referralLink}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      <span
                        className={`text-sm font-extrabold font-mono ${
                          (sub.availableBalance ?? 0) > 0
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {fmtTk(sub.availableBalance)}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Bought: {fmtTk(sub.allocatedCredit)}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-rose-400">
                        -{fmtTk(sub.totalDeposits)} dep (used)
                      </span>
                      <span className="text-purple-400">
                        -{fmtTk(sub.totalAllPlayerBonuses)} bonus (used)
                      </span>
                      <span className="text-emerald-400">
                        +{fmtTk(sub.totalWithdraws)} w/d (added)
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col space-y-1 text-xs">
                      <span className="text-white font-semibold">
                        {sub.playerCount} Players
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {sub.customWalletsCount} Banking Numbers
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/sub-admins/${sub.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-2.5 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-500/10 font-semibold cursor-pointer"
                        >
                          Details
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        onClick={() => onOpenBalanceModal(sub)}
                        className="h-8 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                      >
                        <Coins className="w-3.5 h-3.5 mr-1" />+ / - Credit
                        Balance
                      </Button>
                      <Link href={`/add-banking?subAdminId=${sub.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-2 text-xs border-blue-500/30 text-blue-300 hover:bg-blue-500/10"
                        >
                          Banking
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onOpenEditModal(sub)}
                        className="h-8 px-2 text-xs text-gray-300 hover:text-white"
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteAgent(sub.id, sub.name)}
                        className="h-8 px-2 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
