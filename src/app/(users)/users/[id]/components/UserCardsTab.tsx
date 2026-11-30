"use client";

import React, { useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Input } from "@/components/ui/input";
import { FetchUserOutput } from "@/type/user";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { toast } from "sonner";

interface Props {
  data: FetchUserOutput;
  onRefetch: () => void;
  onOpenPasswords: () => void;
}

export function UserCardsTab({ data, onRefetch, onOpenPasswords }: Props) {
  const { user, boundCards, referredUsers, referrer } = data;
  const cards = boundCards?.cards || [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const callApi = async (body: Record<string, unknown>, okMsg: string) => {
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(okMsg);
      onRefetch();
      return true;
    }
    toast.error(json.error || "Request failed");
    return false;
  };

  const handleSave = async (cardId: string) => {
    const v = editValue.trim();
    if (!/^01\d{9}$/.test(v)) {
      toast.error("Enter a valid 11-digit number starting with 01");
      return;
    }
    setBusyId(cardId);
    try {
      const ok = await callApi({ action: "UPDATE_CARD", cardId, walletNumber: v }, "Withdrawal number updated");
      if (ok) setEditingId(null);
    } catch {
      toast.error("Network error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (cardId: string, number: string) => {
    if (!window.confirm(`Remove bound wallet ${number}? The player will need to bind it again.`)) return;
    setBusyId(cardId);
    try {
      await callApi({ action: "DELETE_CARD", cardId }, `Wallet ${number} removed`);
    } catch {
      toast.error("Network error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      {/* Bound Withdrawal Wallets */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Bound Withdrawal Wallets</h3>
            <p className="text-[11px] text-slate-500">
              Numbers this player saved for cash-out {boundCards?.ownerName ? `• Owner: ${boundCards.ownerName}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border ${
                boundCards?.hasTransactionPin
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-400"
              }`}
            >
              {boundCards?.hasTransactionPin ? "PIN SET" : "NO PIN"}
            </span>
            <button
              type="button"
              onClick={onOpenPasswords}
              className="text-[11px] px-2 h-6 rounded-[2px] border border-slate-700 text-slate-300 hover:border-amber-500/50 hover:text-amber-400 cursor-pointer"
            >
              Reset PIN
            </button>
          </div>
        </div>

        {cards.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <i className="fas fa-wallet text-2xl text-slate-700 mb-2 block"></i>
            This player has not bound any withdrawal wallet yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {cards.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3 hover:bg-[#111a2e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getOfficialWalletLogo(c.walletName)}
                  alt={c.walletName}
                  className="w-9 h-9 rounded-[2px] object-contain bg-white p-1 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">{c.walletName}</span>
                    {!c.isActive && (
                      <span className="text-[9px] px-1 rounded-[2px] bg-slate-800 text-slate-400 border border-slate-700">INACTIVE</span>
                    )}
                  </div>
                  {editingId === c.id ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <Input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        maxLength={11}
                        className="h-7 w-40 rounded-[2px] bg-[#070b14] border-slate-700 text-white font-mono text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => handleSave(c.id)}
                        className="h-7 px-2 text-[10px] font-bold rounded-[2px] bg-amber-500 hover:bg-amber-400 text-black cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-7 px-1.5 text-[10px] text-slate-400 hover:text-white cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="font-mono text-sm text-slate-200 tabular-nums">{c.walletNumber}</div>
                  )}
                  <div className="text-[10px] text-slate-500 font-mono">Bound {moment(c.createdAt).format("DD MMM YYYY")}</div>
                </div>
                {editingId !== c.id && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c.id);
                        setEditValue(c.walletNumber);
                      }}
                      className="h-7 px-2 text-[11px] rounded-[2px] border border-slate-700 text-slate-300 hover:border-sky-500/50 hover:text-sky-400 cursor-pointer"
                    >
                      <i className="fas fa-pen mr-1 text-[9px]"></i>Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleDelete(c.id, c.walletNumber)}
                      className="h-7 px-2 text-[11px] rounded-[2px] border border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                    >
                      <i className="fas fa-trash mr-1 text-[9px]"></i>Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Referral Network */}
      <section className="rounded-[3px] border border-[#1e293b] bg-[#0c1220]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e293b]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Referral Network</h3>
            <p className="text-[11px] text-slate-500">Upline referrer and players invited by this account</p>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-sky-500/30 bg-sky-500/10 text-sky-400">
            {referredUsers?.length ?? 0} INVITED
          </span>
        </div>

        <div className="px-4 py-3 border-b border-slate-800/70 flex items-center justify-between text-xs">
          <span className="text-slate-400">Upline (Invited By)</span>
          {referrer ? (
            <Link href={`/users/${referrer.id}`} className="font-mono text-sky-400 hover:underline">
              {referrer.phone} • {referrer.playerId}
            </Link>
          ) : (
            <span className="font-mono text-slate-500">None (Organic Signup)</span>
          )}
        </div>

        <div className="max-h-[420px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0">
              <tr className="bg-[#070b14] text-[10px] uppercase tracking-wider text-slate-400 border-b border-[#1e293b]">
                <th className="text-left font-semibold px-4 py-2">Player</th>
                <th className="text-left font-semibold px-3 py-2">Player ID</th>
                <th className="text-right font-semibold px-4 py-2">Joined</th>
              </tr>
            </thead>
            <tbody>
              {!referredUsers || referredUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-10 text-slate-500">
                    No players invited yet.
                  </td>
                </tr>
              ) : (
                referredUsers.map((r) => (
                  <tr key={r.id} className="border-b border-slate-800/70 hover:bg-[#111a2e]">
                    <td className="px-4 py-2">
                      <Link href={`/users/${r.id}`} className="font-mono text-white hover:text-amber-400">
                        {r.phone}
                      </Link>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-400">{r.playerId}</td>
                    <td className="px-4 py-2 text-right font-mono text-slate-500">{moment(r.createdAt).format("DD MMM YYYY")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
