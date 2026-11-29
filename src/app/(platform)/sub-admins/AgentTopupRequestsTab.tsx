/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import moment from "moment";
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
import { CheckCircle2, XCircle } from "lucide-react";
import { fmtTk } from "./types";

interface AgentTopupRequestsTabProps {
  requests: any[];
  onRefresh: () => Promise<void>;
}

export default function AgentTopupRequestsTab({
  requests,
  onRefresh,
}: AgentTopupRequestsTabProps) {
  const handleProcessTopupRequest = async (
    requestId: string,
    decision: "APPROVE" | "REJECT"
  ) => {
    const res = await fetch("/api/sub-admins/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "PROCESS_TOPUP_REQUEST",
        requestId,
        decision,
      }),
    });
    const json = await res.json();
    if (res.ok && json?.success) {
      toast.success(json.message);
      await onRefresh();
    } else {
      toast.error(json?.error || "Failed to process request");
    }
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-lg text-white">
          Sub-Agent Balance Purchase Requests
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Approve Sub-Agent TrxID requests here to credit their balance
          automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
          <Table>
            <TableHeader className="bg-gray-900/90">
              <TableRow className="border-gray-800">
                <TableHead>Date</TableHead>
                <TableHead>Sub-Agent</TableHead>
                <TableHead>Paid Cash → Credit to Add</TableHead>
                <TableHead>Payment Method &amp; Receiver</TableHead>
                <TableHead>Sender &amp; TrxID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((req) => (
                <TableRow key={req.id} className="border-gray-800/80">
                  <TableCell className="text-xs text-gray-400 font-mono">
                    {moment(req.createdAt).format("DD MMM, hh:mm A")}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white">
                        {req.subAdminName} ({req.agentCode})
                      </span>
                      <span className="text-[11px] text-gray-400 font-mono">
                        {req.subAdminEmail}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className="text-amber-300 font-semibold">
                      Paid: {fmtTk(req.payAmount)}
                    </span>{" "}
                    →{" "}
                    <strong className="text-emerald-400 text-sm">
                      Credit: {fmtTk(req.creditAmount)}
                    </strong>
                  </TableCell>
                  <TableCell className="text-xs text-gray-300 font-mono">
                    {req.paymentMethod} • {req.receiverNumber}
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    <span className="text-white">{req.senderNumber}</span> •{" "}
                    <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 font-mono text-xs">
                      {req.trxId}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        req.status === "APPROVED"
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 text-xs"
                          : req.status === "REJECTED"
                          ? "bg-rose-500/20 text-rose-400 border-rose-500/40 text-xs"
                          : "bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs"
                      }
                    >
                      {req.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {req.status === "PENDING" ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          onClick={() =>
                            handleProcessTopupRequest(req.id, "APPROVE")
                          }
                          className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleProcessTopupRequest(req.id, "REJECT")
                          }
                          className="h-7 px-2.5 text-xs cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-gray-500">
                        {req.processedBy || "Processed"}
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {requests.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-gray-500"
                  >
                    No top-up requests from Sub-Agents yet.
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
