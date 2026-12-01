import React from "react";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtTk } from "../types";

export function SubAgentTopupHistoryTable({
  requests,
}: {
  requests: any[];
}) {
  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base text-white">
          My Balance Purchase &amp; Top-Up History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
          <Table>
            <TableHeader className="bg-gray-900/90">
              <TableRow className="border-gray-800">
                <TableHead>Date</TableHead>
                <TableHead>Paid Cash → Credit Balance</TableHead>
                <TableHead>Gateway &amp; Receiver</TableHead>
                <TableHead>Sender &amp; TrxID</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((r) => (
                <TableRow key={r.id} className="border-gray-800/80">
                  <TableCell className="text-xs text-gray-400 font-mono">
                    {moment(r.createdAt).format("DD MMM YYYY, hh:mm A")}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className="text-amber-300">
                      Paid: {fmtTk(r.payAmount)}
                    </span>{" "}
                    →{" "}
                    <strong className="text-emerald-400">
                      Credit: {fmtTk(r.creditAmount)}
                    </strong>
                  </TableCell>
                  <TableCell className="text-xs text-gray-300 font-mono">
                    {r.paymentMethod} • {r.receiverNumber}
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    <span className="text-white">{r.senderNumber}</span> •{" "}
                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-[10px]">
                      {r.trxId}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        r.status === "APPROVED"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : r.status === "REJECTED"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-amber-500/20 text-amber-300"
                      }
                    >
                      {r.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-gray-500 text-xs"
                  >
                    No balance top-up requests submitted yet.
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
