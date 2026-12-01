import React from "react";
import moment from "moment";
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

interface AdminAccountsCardProps {
  adminAccounts: any[];
  currentAdminId?: string;
  onRefresh: () => void;
  onOpenCreate: () => void;
  onDeleteAccount: (id: string, name: string, role: string) => void;
}

export function AdminAccountsCard({
  adminAccounts,
  currentAdminId,
  onRefresh,
  onOpenCreate,
  onDeleteAccount,
}: AdminAccountsCardProps) {
  return (
    <Card className="shadow-md mt-8 bg-primary border-gray-800">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <CardTitle className="text-xl text-white flex items-center gap-2">
            <span>Admin &amp; Management Accounts</span>
            <Badge className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs">
              {adminAccounts.length} Total
            </Badge>
          </CardTitle>
          <p className="text-xs text-gray-400 mt-1">
            Manage Mother Admins (Super Admins) and Sub-Admins with full
            creation and deletion controls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            className="border-gray-700 bg-gray-800 text-white text-xs cursor-pointer"
          >
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={onOpenCreate}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs !rounded-button cursor-pointer"
          >
            <i className="fas fa-plus mr-1.5"></i> Create Mother Admin
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-800 hover:bg-transparent">
                <TableHead className="font-semibold text-gray-300">
                  Name &amp; Email
                </TableHead>
                <TableHead className="font-semibold text-gray-300">
                  Role
                </TableHead>
                <TableHead className="font-semibold text-gray-300">
                  Identifier / Phone
                </TableHead>
                <TableHead className="font-semibold text-gray-300">
                  Created At
                </TableHead>
                <TableHead className="text-right font-semibold text-gray-300">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {adminAccounts.map((acc) => {
                const isMe = acc.id === currentAdminId;
                return (
                  <TableRow
                    key={acc.id}
                    className="border-gray-800/80 hover:bg-gray-800/40"
                  >
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-white text-sm flex items-center gap-1.5">
                          {acc.name}
                          {isMe && (
                            <Badge className="bg-blue-500/20 text-blue-300 text-[10px] px-1.5 py-0 border border-blue-500/30">
                              You (Current)
                            </Badge>
                          )}
                        </span>
                        <span className="text-xs text-gray-400 font-mono mt-0.5">
                          {acc.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`text-xs ${
                          acc.role === "ADMIN"
                            ? "bg-purple-600/20 text-purple-300 border border-purple-500/30"
                            : "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                        }`}
                      >
                        {acc.role === "ADMIN" ? "Mother Admin" : "Sub-Admin"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-gray-400">
                      {acc.role === "SUBADMIN" && acc.agentCode && (
                        <span className="text-amber-400 block font-semibold">
                          Agent: {acc.agentCode}
                        </span>
                      )}
                      {acc.phone ? acc.phone : "No phone"}
                    </TableCell>
                    <TableCell className="text-xs text-gray-400">
                      {moment(acc.createdAt).format("DD MMM YYYY")}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isMe}
                        onClick={() =>
                          onDeleteAccount(acc.id, acc.name, acc.role)
                        }
                        className={`h-8 px-2.5 text-xs ${
                          isMe
                            ? "text-gray-600 cursor-not-allowed"
                            : "text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                        }`}
                        title={
                          isMe
                            ? "You cannot delete your own logged-in account"
                            : "Delete account"
                        }
                      >
                        <i className="fas fa-trash-alt mr-1"></i> Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
