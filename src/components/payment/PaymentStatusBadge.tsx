import React from "react";
import { DepositStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

export function PaymentStatusBadge({ status }: { status: DepositStatus }) {
  switch (status) {
    case "PENDING":
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>
      );
    case "APPROVED":
      return (
        <Badge className="bg-green-500 hover:bg-green-600">Approved</Badge>
      );
    case "REJECTED":
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>;
    default:
      return <Badge>Unknown</Badge>;
  }
}
