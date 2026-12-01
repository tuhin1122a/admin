import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatGgrTk } from "./GgrCapacityMonitor";

interface GgrDepositFormAndHistoryProps {
  type: "TOPUP" | "OPENING" | "ADJUSTMENT";
  setType: (v: "TOPUP" | "OPENING" | "ADJUSTMENT") => void;
  hasOpening: boolean;
  amount: string;
  setAmount: (v: string) => void;
  method: string;
  setMethod: (v: string) => void;
  reference: string;
  setReference: (v: string) => void;
  note: string;
  setNote: (v: string) => void;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
  entries: any[];
  onRefresh: () => void;
  onDelete: (id: string) => void;
}

export function GgrDepositFormAndHistory({
  type,
  setType,
  hasOpening,
  amount,
  setAmount,
  method,
  setMethod,
  reference,
  setReference,
  note,
  setNote,
  saving,
  onSubmit,
  entries,
  onRefresh,
  onDelete,
}: GgrDepositFormAndHistoryProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="bg-gray-900/90 border-gray-800">
        <CardHeader>
          <CardTitle className="text-base">Record a GGR Deposit</CardTitle>
          <CardDescription>
            After you top up your SoftAPI wallet, record it here so the
            dashboard tracks how much you have put in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <Label>Entry type</Label>
              <Select value={type} onValueChange={(v: any) => setType(v)}>
                <SelectTrigger className="bg-gray-950 border-gray-800 mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TOPUP">Top-up (deposit)</SelectItem>
                  {!hasOpening && (
                    <SelectItem value="OPENING">
                      Opening balance (one time)
                    </SelectItem>
                  )}
                  <SelectItem value="ADJUSTMENT">Adjustment (+ / −)</SelectItem>
                </SelectContent>
              </Select>
              {type === "OPENING" && (
                <p className="text-[11px] text-amber-400 mt-1">
                  Record the balance you already had before using this ledger
                  (pre-filled with the live balance).
                </p>
              )}
            </div>
            <div>
              <Label>Amount (৳)</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 5000"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div>
              <Label>Payment method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger className="bg-gray-950 border-gray-800 mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["bKash", "Nagad", "Rocket", "Bank", "USDT", "Other"].map(
                    (m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Transaction ID / Reference</Label>
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="TrxID or invoice no."
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <div>
              <Label>Note</Label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional"
                className="bg-gray-950 border-gray-800 mt-1"
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold"
            >
              {saving ? "Saving..." : "Save Entry"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 bg-gray-900/90 border-gray-800">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Deposit History</CardTitle>
            <CardDescription>
              Every GGR wallet deposit you recorded, with the live balance at
              that moment.
            </CardDescription>
          </div>
          <Button size="sm" variant="secondary" onClick={onRefresh}>
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800">
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Live bal. at entry</TableHead>
                <TableHead>By</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-gray-400"
                  >
                    No entries yet. Start by recording your opening balance.
                  </TableCell>
                </TableRow>
              ) : (
                entries.map((e: any) => (
                  <TableRow key={e.id} className="border-gray-800">
                    <TableCell className="text-xs text-gray-400 whitespace-nowrap">
                      {new Date(e.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          e.type === "TOPUP"
                            ? "border-emerald-500/40 text-emerald-400"
                            : e.type === "OPENING"
                            ? "border-sky-500/40 text-sky-400"
                            : "border-amber-500/40 text-amber-400"
                        }
                      >
                        {e.type}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`font-semibold ${
                        e.amount < 0 ? "text-rose-400" : "text-white"
                      }`}
                    >
                      {formatGgrTk(e.amount)}
                    </TableCell>
                    <TableCell className="text-xs">{e.method || "—"}</TableCell>
                    <TableCell className="text-xs font-mono">
                      {e.reference || "—"}
                      {e.note && (
                        <div className="text-[11px] text-gray-500 font-sans">
                          {e.note}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-gray-300">
                      {formatGgrTk(e.liveBalance)}
                    </TableCell>
                    <TableCell className="text-xs text-gray-400">
                      {e.createdBy || "—"}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(e.id)}
                        className="h-7 px-2 text-xs text-rose-400 hover:text-rose-300"
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
