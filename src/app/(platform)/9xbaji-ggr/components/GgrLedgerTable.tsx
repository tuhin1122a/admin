"use client";

import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const fmtTk = (n: number | null | undefined) =>
  `৳ ${Number(n ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function GgrLedgerTable({ ledger }: { ledger: any[] }) {
  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg text-white">9xBaji GGR Balance Transfer History</CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Complete audit log of all GGR credits added, deducted, or set for 9xBaji.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
          <Table>
            <TableHeader className="bg-gray-900/90 border-b border-gray-800">
              <TableRow className="border-gray-800">
                <TableHead className="text-gray-300">Date &amp; Time</TableHead>
                <TableHead className="text-gray-300">Action</TableHead>
                <TableHead className="text-gray-300">Amount</TableHead>
                <TableHead className="text-gray-300">Note / Reference</TableHead>
                <TableHead className="text-gray-300">By Admin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(ledger || []).map((entry: any) => (
                <TableRow key={entry.id} className="border-gray-800/80 hover:bg-gray-900/40">
                  <TableCell className="text-xs text-gray-300 font-mono whitespace-nowrap">
                    {moment(entry.createdAt).format("DD MMM YYYY, hh:mm:ss A")}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        entry.type === "ADD"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs"
                          : entry.type === "DEDUCT"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs"
                          : "bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs"
                      }
                    >
                      {entry.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono font-bold text-sm text-white">
                    {entry.type === "DEDUCT" ? "-" : "+"}
                    {fmtTk(entry.amount)}
                  </TableCell>
                  <TableCell className="text-xs text-gray-300">{entry.note}</TableCell>
                  <TableCell className="text-xs text-gray-400">{entry.createdBy}</TableCell>
                </TableRow>
              ))}
              {(!ledger || ledger.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    No GGR balance transfers recorded yet. Add an initial GGR balance above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
