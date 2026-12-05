/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtTk } from "../../types";

interface SubAgentDetailsTabsProps {
  players: any[];
  ledger: any[];
  topupRequests: any[];
  deposits: any[];
  withdraws: any[];
  bankingNumbers: any[];
}

const statusClass = (status: string) => {
  if (status === "APPROVED")
    return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  if (status === "REJECTED")
    return "bg-rose-500/15 text-rose-400 border-rose-500/30";
  return "bg-amber-500/15 text-amber-400 border-amber-500/30";
};

export default function SubAgentDetailsTabs({
  players,
  ledger,
  topupRequests,
  deposits,
  withdraws,
  bankingNumbers,
}: SubAgentDetailsTabsProps) {
  const [playerSearch, setPlayerSearch] = useState("");

  const filteredPlayers = players.filter((p) => {
    const q = playerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.phone?.toLowerCase().includes(q) ||
      p.playerId?.toLowerCase().includes(q)
    );
  });

  return (
    <Tabs defaultValue="players" className="w-full space-y-4">
      <TabsList className="bg-[#0c1220] border border-[#1e293b] p-1 h-auto flex-wrap justify-start">
        <TabsTrigger value="players" className="text-xs font-semibold">
          Players ({players.length})
        </TabsTrigger>
        <TabsTrigger value="ledger" className="text-xs font-semibold">
          Credit Ledger &amp; Top-ups ({ledger.length + topupRequests.length})
        </TabsTrigger>
        <TabsTrigger value="deposits" className="text-xs font-semibold">
          Deposits ({deposits.length})
        </TabsTrigger>
        <TabsTrigger value="withdraws" className="text-xs font-semibold">
          Withdraws ({withdraws.length})
        </TabsTrigger>
        <TabsTrigger value="banking" className="text-xs font-semibold">
          Banking Numbers ({bankingNumbers.length})
        </TabsTrigger>
      </TabsList>

      {/* PLAYERS TAB */}
      <TabsContent value="players" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Input
            value={playerSearch}
            onChange={(e) => setPlayerSearch(e.target.value)}
            placeholder="Search player by phone, ID, or name..."
            className="max-w-sm bg-[#0c1220] border-[#1e293b] text-xs"
          />
          <span className="text-xs font-mono text-slate-400">
            Showing {filteredPlayers.length} of {players.length}
          </span>
        </div>

        <div className="overflow-x-auto border border-[#1e293b] rounded-[3px] bg-[#0c1220]">
          <Table>
            <TableHeader className="bg-slate-900/90">
              <TableRow className="border-slate-800">
                <TableHead>Player</TableHead>
                <TableHead>Wallet Balance</TableHead>
                <TableHead>Turnover</TableHead>
                <TableHead>Total Bet / Win</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPlayers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-slate-400 text-xs"
                  >
                    No players found under this sub-agent.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPlayers.map((p) => (
                  <TableRow key={p.id} className="border-slate-800/70">
                    <TableCell>
                      <Link
                        href={`/users/${p.id}`}
                        className="flex flex-col hover:underline"
                      >
                        <span className="font-bold text-sky-400 text-xs">
                          {p.phone}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          ID: {p.playerId} • {p.name}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono font-bold text-emerald-400 text-xs">
                      {fmtTk(p.balance)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-amber-300">
                      {fmtTk(p.turnOver)}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <span className="text-slate-200">{fmtTk(p.totalBet)}</span>{" "}
                      /{" "}
                      <span className="text-emerald-400">
                        {fmtTk(p.totalWin)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          p.isBanned
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/30 text-[10px]"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]"
                        }
                      >
                        {p.isBanned ? "BANNED" : "ACTIVE"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-[11px] font-mono text-slate-400">
                      {new Date(p.createdAt).toLocaleDateString("en-GB")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      {/* CREDIT LEDGER & TOPUP REQUESTS TAB */}
      <TabsContent value="ledger" className="space-y-4">
        <div className="border border-[#1e293b] rounded-[3px] bg-[#0c1220] overflow-x-auto">
          <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-bold text-white uppercase font-mono">
            Credit Ledger History ({ledger.length})
          </div>
          <Table>
            <TableHeader className="bg-slate-900/90">
              <TableRow className="border-slate-800">
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Credit Amount</TableHead>
                <TableHead>Cash Paid</TableHead>
                <TableHead>Note</TableHead>
                <TableHead className="text-right">By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ledger.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-6 text-slate-400 text-xs"
                  >
                    No credit adjustments yet.
                  </TableCell>
                </TableRow>
              ) : (
                ledger.map((item) => (
                  <TableRow key={item.id} className="border-slate-800/70">
                    <TableCell className="text-[11px] font-mono text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          item.type === "DEDUCT"
                            ? "bg-rose-500/15 text-rose-400 border-rose-500/30 text-[10px]"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]"
                        }
                      >
                        {item.type}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`font-mono font-bold text-xs ${
                        item.type === "DEDUCT"
                          ? "text-rose-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {item.type === "DEDUCT" ? "-" : "+"}
                      {fmtTk(item.amount)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-amber-300">
                      {item.paidCashAmount ? fmtTk(item.paidCashAmount) : "-"}
                    </TableCell>
                    <TableCell className="text-xs text-slate-300">
                      {item.note || "-"}
                    </TableCell>
                    <TableCell className="text-right text-[11px] text-slate-400">
                      {item.createdBy}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="border border-[#1e293b] rounded-[3px] bg-[#0c1220] overflow-x-auto">
          <div className="px-4 py-2.5 border-b border-slate-800 text-xs font-bold text-white uppercase font-mono">
            Agent Top-up Requests ({topupRequests.length})
          </div>
          <Table>
            <TableHeader className="bg-slate-900/90">
              <TableRow className="border-slate-800">
                <TableHead>Date</TableHead>
                <TableHead>Method &amp; Sender</TableHead>
                <TableHead>TrxID</TableHead>
                <TableHead>Paid / Credit</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topupRequests.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-6 text-slate-400 text-xs"
                  >
                    No top-up requests submitted.
                  </TableCell>
                </TableRow>
              ) : (
                topupRequests.map((req) => (
                  <TableRow key={req.id} className="border-slate-800/70">
                    <TableCell className="text-[11px] font-mono text-slate-400">
                      {new Date(req.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-slate-200">
                      {req.paymentMethod} • {req.senderNumber}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-amber-300">
                      {req.trxId}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <span className="text-slate-300">
                        {fmtTk(req.payAmount)}
                      </span>{" "}
                      →{" "}
                      <span className="text-emerald-400 font-bold">
                        {fmtTk(req.creditAmount)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={`${statusClass(req.status)} text-[10px]`}
                      >
                        {req.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      {/* DEPOSITS TAB */}
      <TabsContent value="deposits">
        <div className="overflow-x-auto border border-[#1e293b] rounded-[3px] bg-[#0c1220]">
          <Table>
            <TableHeader className="bg-slate-900/90">
              <TableRow className="border-slate-800">
                <TableHead>Date</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Method &amp; TrxID</TableHead>
                <TableHead>Amount / Bonus</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deposits.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-slate-400 text-xs"
                  >
                    No player deposits found.
                  </TableCell>
                </TableRow>
              ) : (
                deposits.map((d) => (
                  <TableRow key={d.id} className="border-slate-800/70">
                    <TableCell className="text-[11px] font-mono text-slate-400">
                      {new Date(d.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/users/${d.user?.id}`}
                        className="text-xs font-bold text-sky-400 hover:underline"
                      >
                        {d.user?.phone || d.user?.playerId}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-slate-300">
                      {d.walletName} •{" "}
                      <span className="text-amber-300">{d.trxID || "-"}</span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      <span className="text-emerald-400 font-bold">
                        {fmtTk(d.amount)}
                      </span>
                      {d.bonus > 0 && (
                        <span className="text-purple-400 ml-1.5">
                          +{fmtTk(d.bonus)} bonus
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className={`${statusClass(d.status)} text-[10px]`}>
                        {d.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      {/* WITHDRAWS TAB */}
      <TabsContent value="withdraws">
        <div className="overflow-x-auto border border-[#1e293b] rounded-[3px] bg-[#0c1220]">
          <Table>
            <TableHeader className="bg-slate-900/90">
              <TableRow className="border-slate-800">
                <TableHead>Date</TableHead>
                <TableHead>Player</TableHead>
                <TableHead>Wallet &amp; Number</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {withdraws.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-slate-400 text-xs"
                  >
                    No player withdraws found.
                  </TableCell>
                </TableRow>
              ) : (
                withdraws.map((w) => (
                  <TableRow key={w.id} className="border-slate-800/70">
                    <TableCell className="text-[11px] font-mono text-slate-400">
                      {new Date(w.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/users/${w.user?.id}`}
                        className="text-xs font-bold text-sky-400 hover:underline"
                      >
                        {w.user?.phone || w.user?.playerId}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-slate-300">
                      {w.walletName} • {w.accountNumber || "-"}
                    </TableCell>
                    <TableCell className="font-mono font-bold text-rose-400 text-xs">
                      {fmtTk(w.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className={`${statusClass(w.status)} text-[10px]`}>
                        {w.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      {/* BANKING NUMBERS TAB */}
      <TabsContent value="banking">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {bankingNumbers.length === 0 ? (
            <div className="col-span-full text-center py-10 bg-[#0c1220] border border-[#1e293b] rounded-[3px] text-slate-400 text-xs">
              No custom banking numbers configured for this sub-agent.
            </div>
          ) : (
            bankingNumbers.map((b) => (
              <div
                key={b.id}
                className="bg-[#0c1220] border border-[#1e293b] rounded-[3px] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {b.walletLogo && (
                      <img
                        src={b.walletLogo}
                        alt={b.walletName}
                        className="w-6 h-6 rounded object-contain bg-white p-0.5"
                      />
                    )}
                    <span className="font-bold text-sm text-white">
                      {b.walletName}
                    </span>
                  </div>
                  <Badge
                    className={
                      b.isActive
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]"
                        : "bg-slate-700 text-slate-400 text-[10px]"
                    }
                  >
                    {b.isActive ? "ACTIVE" : "DISABLED"}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {b.numbers.map((num: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-xs text-amber-300"
                    >
                      {num}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] font-mono text-slate-400">
                  Min: {fmtTk(b.minDeposit)} • Max: {fmtTk(b.maximumDeposit)}
                </p>
              </div>
            ))
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
