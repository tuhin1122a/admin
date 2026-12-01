import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { ExtenedDepositWallet } from "@/type/payment";
import UpdateGatewayModal from "../update-gateway-modal";

interface BankingGatewaysTableProps {
  data: ExtenedDepositWallet[];
  isSubAdminView: boolean;
  scope: string;
  onDelete: (id: string) => void;
}

export function BankingGatewaysTable({
  data,
  isSubAdminView,
  scope,
  onDelete,
}: BankingGatewaysTableProps) {
  const totalCount = data.length;
  const activeCount = data.filter((item) => item.isActive).length;
  const inactiveCount = totalCount - activeCount;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Total Gateways
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Active Gateways
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Inactive Gateways
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {inactiveCount}
            </div>
          </CardContent>
        </Card>
      </div>

      {data.length > 0 ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[70px]">Image</TableHead>
                <TableHead>Name</TableHead>
                {!isSubAdminView && scope === "all" && (
                  <TableHead>Owner / Agent</TableHead>
                )}
                <TableHead>Wallets Numbers</TableHead>
                <TableHead>Min / Max (৳)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Left Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((gateway) => {
                const isReady = Boolean(
                  gateway.minDeposit &&
                    gateway.maximumDeposit &&
                    gateway.trxType
                );
                return (
                  <TableRow key={gateway.id}>
                    <TableCell>
                      <div className="w-11 h-8 rounded-[3px] bg-white p-1 flex items-center justify-center border border-slate-700">
                        <img
                          src={getOfficialWalletLogo(
                            gateway.paymentWallet?.walletName,
                            gateway.paymentWallet?.walletLogo
                          )}
                          alt={gateway.paymentWallet?.walletName || "Gateway"}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium capitalize">
                      {gateway.paymentWallet?.walletName || "Unknown"}
                      <span className="block text-[11px] text-gray-400">
                        {gateway.trxType}
                      </span>
                    </TableCell>
                    {!isSubAdminView && scope === "all" && (
                      <TableCell>
                        {gateway.subAdmin ? (
                          <Badge
                            variant="outline"
                            className="bg-blue-500/10 text-blue-300 border-blue-500/30 font-mono text-xs"
                          >
                            {gateway.subAdmin.agentCode ||
                              gateway.subAdmin.name}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-gray-800 text-gray-300 border-gray-700 text-xs"
                          >
                            Default Site
                          </Badge>
                        )}
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {gateway.walletsNumber?.length > 0 ? (
                          gateway.walletsNumber.map((num, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="font-mono text-xs bg-gray-900 border-gray-700"
                            >
                              {num}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-red-400">
                            No numbers
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      ৳{Number(gateway.minDeposit).toLocaleString()} - ৳
                      {Number(gateway.maximumDeposit).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`${
                          gateway.isActive ? "text-emerald-700" : "text-red-500"
                        } text-sm`}
                      >
                        {gateway.isActive ? "Active" : "InActive"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        title={
                          isReady ? "Ready to manage Deposits" : undefined
                        }
                        className={
                          isReady
                            ? "bg-green-500/10 text-green-500 border-green-500/20"
                            : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                        }
                      >
                        {isReady ? "Ok" : "Action Required"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <UpdateGatewayModal
                          label={{
                            image: gateway.paymentWallet?.walletLogo || "",
                            name: gateway.paymentWallet?.walletName || "",
                            wallets: gateway.walletsNumber,
                          }}
                          defaultValues={{
                            maxDeposit: gateway.maximumDeposit.toString(),
                            minDeposit: gateway.minDeposit.toString(),
                            trxType: gateway.trxType,
                            instructions: gateway.instructions,
                            isActive: gateway.isActive,
                            wallets: gateway.walletsNumber,
                            warning: gateway.warning?.toString(),
                          }}
                          id={gateway.id}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="!rounded-button cursor-pointer whitespace-nowrap"
                          >
                            <i className="fas fa-edit mr-1"></i> Update
                          </Button>
                        </UpdateGatewayModal>

                        <Button
                          variant="destructive"
                          size="sm"
                          className="!rounded-button cursor-pointer whitespace-nowrap"
                          onClick={() => onDelete(gateway.id)}
                        >
                          <i className="fas fa-trash-alt mr-1"></i> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-8 border rounded-md text-sm text-gray-400">
          No Wallets Found for this account scope. Click &ldquo;Create New
          Gateway&rdquo; above to add one.
        </div>
      )}
    </>
  );
}
