import React from "react";
import Link from "next/link";
import moment from "moment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeletonLoader } from "@/components/loaders/table-loader";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Code2,
  Rocket,
} from "lucide-react";

function renderTypeBadge(type: string, status?: string) {
  if (type === "ERROR" || status === "ERROR") {
    return (
      <Badge className="bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1 w-fit">
        <AlertTriangle className="w-3 h-3 text-rose-400" />
        ERROR
      </Badge>
    );
  }
  if (type === "LAUNCH") {
    return (
      <Badge className="bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1 w-fit">
        <Rocket className="w-3 h-3 text-sky-400" />
        LAUNCH
      </Badge>
    );
  }
  if (type === "9W_TRANSFER") {
    return (
      <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1 w-fit">
        <ArrowRightLeft className="w-3 h-3 text-purple-400" />
        9WICKET
      </Badge>
    );
  }
  return (
    <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] px-1.5 py-0 font-semibold flex items-center gap-1 w-fit">
      <Activity className="w-3 h-3 text-emerald-400" />
      CALLBACK
    </Badge>
  );
}

interface SoftApiLogsTableProps {
  logs: any[];
  loading: boolean;
  hasData: boolean;
  totalFound: number;
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onSelectLog: (log: any) => void;
}

export function SoftApiLogsTable({
  logs,
  loading,
  hasData,
  totalFound,
  page,
  totalPages,
  onPageChange,
  onSelectLog,
}: SoftApiLogsTableProps) {
  if (loading && !hasData) return <TableSkeletonLoader />;

  return (
    <>
      <div className="overflow-x-auto border border-gray-800 rounded-xl bg-gray-950/60">
        <Table>
          <TableHeader className="bg-gray-900/90 border-b border-gray-800">
            <TableRow className="border-gray-800 hover:bg-transparent">
              <TableHead className="font-semibold text-gray-300">Time</TableHead>
              <TableHead className="font-semibold text-gray-300">
                Event Type
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Player Phone / ID
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Game &amp; Serial
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Bet / Win
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                Wallet Before → After
              </TableHead>
              <TableHead className="font-semibold text-gray-300">
                API Response Summary
              </TableHead>
              <TableHead className="text-right font-semibold text-gray-300">
                Payload
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => {
              const betAmt = Number(log.betAmount ?? 0);
              const winAmt = Number(log.winAmount ?? 0);
              const beforeAmt = Number(log.walletBefore ?? 0);
              const afterAmt = Number(log.walletAfter ?? log.creditAmount ?? 0);

              return (
                <TableRow
                  key={log.id}
                  className="border-gray-800/80 hover:bg-gray-900/40 transition-colors"
                >
                  <TableCell className="whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-xs font-mono text-white">
                        {moment(log.createdAt).format("hh:mm:ss A")}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {moment(log.createdAt).format("DD MMM")} •{" "}
                        {moment(log.createdAt).fromNow()}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>{renderTypeBadge(log.type, log.status)}</TableCell>

                  <TableCell>
                    <div className="flex flex-col">
                      {log.userId ? (
                        <Link
                          href={`/users/${log.userId}`}
                          className="text-xs font-bold text-amber-400 hover:underline font-mono"
                        >
                          {log.phone}
                        </Link>
                      ) : (
                        <span className="text-xs font-bold text-white font-mono">
                          {log.phone}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-500 font-mono">
                        acc: {log.memberAccount}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col max-w-[180px]">
                      <span
                        className="text-xs font-semibold text-white truncate"
                        title={log.gameName}
                      >
                        {log.gameName}{" "}
                        <span className="text-gray-400 font-mono text-[10px]">
                          (#{log.gameUid})
                        </span>
                      </span>
                      <span
                        className="text-[10px] text-gray-400 font-mono truncate"
                        title={log.serialNumber}
                      >
                        SN: {log.serialNumber}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col text-xs font-mono space-y-0.5">
                      <span className="text-amber-300">
                        Bet: ৳{betAmt.toFixed(2)}
                      </span>
                      <span
                        className={
                          winAmt > betAmt
                            ? "text-emerald-400 font-bold"
                            : "text-gray-400"
                        }
                      >
                        Win: ৳{winAmt.toFixed(2)}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs font-mono">
                      <span className="text-gray-400">
                        ৳{beforeAmt.toFixed(2)}
                      </span>
                      <span className="text-gray-600">→</span>
                      <span className="font-bold text-emerald-400">
                        ৳{afterAmt.toFixed(2)}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col max-w-[230px]">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-1.5 py-0 font-mono ${
                            log.status === "ERROR" || Number(log.code) !== 0
                              ? "border-rose-500/40 text-rose-400"
                              : "border-emerald-500/40 text-emerald-400"
                          }`}
                        >
                          code: {log.code ?? 0}
                        </Badge>
                        <span className="text-[11px] text-gray-300 truncate">
                          {log.roundResult}
                        </span>
                      </div>
                      <span
                        className="text-[11px] text-gray-400 truncate mt-0.5"
                        title={log.message}
                      >
                        {log.message}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onSelectLog(log)}
                      className="h-7 px-2 text-xs bg-gray-900 border-gray-700 hover:bg-gray-800 text-amber-300 font-mono cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5 mr-1" />
                      JSON
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            {logs.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-10 text-gray-500"
                >
                  No SoftAPI logs found matching your filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <div>
          Showing <span className="font-semibold text-white">{logs.length}</span>{" "}
          of <span className="font-semibold text-white">{totalFound}</span> logs
          (Page {page} of {totalPages})
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!totalFound || totalPages <= page}
            onClick={() => onPageChange(page + 1)}
            className="border-gray-700 bg-gray-900 text-white cursor-pointer"
          >
            Next
          </Button>
        </div>
      </div>
    </>
  );
}
