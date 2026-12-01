"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

interface Props {
  recentCallbacks: any[];
  testLaunchUserId: string;
  onRefresh: () => void;
}

export function CallbacksTab({ recentCallbacks, testLaunchUserId, onRefresh }: Props) {
  const [simulating, setSimulating] = useState(false);

  const handleSimulate = async () => {
    try {
      setSimulating(true);
      const mockSerial = `TEST_SETTLE_${Date.now()}`;
      const res = await fetch("/api/softapi/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game_id: 737,
          game_uid: "737",
          game_round: `ROUND_${Math.floor(Math.random() * 90000 + 10000)}`,
          member_account: testLaunchUserId || "1001",
          bet_amount: 10,
          win_amount: 25,
          credit_amount: 1015,
          timestamp: String(Date.now()),
          serial_number: mockSerial,
          game_name: "Aviator (Simulated Test)",
        }),
      });
      if (res.ok) {
        toast.success(`Callback HTTP 200 OK! Serial ${mockSerial} processed.`);
        onRefresh();
      } else {
        toast.error(`Callback returned status ${res.status}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Simulation failed");
    } finally {
      setSimulating(false);
    }
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <CardTitle>Bet / Settle Callback Logs (Section 5)</CardTitle>
          <CardDescription>
            Real-time log of per-round settle POST notifications sent by SoftAPI to <code>/api/softapi/callback</code>. Idempotent on <code>serial_number</code>.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleSimulate}
            disabled={simulating}
            className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
          >
            {simulating ? "Testing..." : "Simulate Test Round Callback"}
          </Button>
          <Button variant="secondary" onClick={onRefresh}>
            Refresh Logs
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-gray-800">
              <TableHead>Time</TableHead>
              <TableHead>Serial Number</TableHead>
              <TableHead>Player (member_account)</TableHead>
              <TableHead>Game</TableHead>
              <TableHead>Bet</TableHead>
              <TableHead>Win</TableHead>
              <TableHead>Credit Balance</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentCallbacks?.length > 0 ? (
              recentCallbacks.map((cb: any, idx: number) => (
                <TableRow key={idx} className="border-gray-800">
                  <TableCell className="text-xs text-gray-400">
                    {new Date(cb.receivedAt).toLocaleTimeString()}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{cb.serial_number}</TableCell>
                  <TableCell className="font-medium">{cb.member_account}</TableCell>
                  <TableCell>
                    {cb.game_name || `#${cb.game_uid}`}
                    {cb.free_spin_bonus && (
                      <Badge className="ml-2 bg-purple-500/20 text-purple-300 text-[10px]">
                        Bonus: {cb.free_spin_bonus}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-amber-400">{cb.bet_amount}</TableCell>
                  <TableCell className="text-emerald-400">{cb.win_amount}</TableCell>
                  <TableCell className="font-bold text-white">{cb.credit_amount}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        cb.status === "PROCESSED"
                          ? "border-emerald-500/40 text-emerald-400"
                          : cb.status === "DUPLICATE"
                          ? "border-blue-500/40 text-blue-400"
                          : "border-amber-500/40 text-amber-400"
                      }
                    >
                      {cb.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                  No settle callbacks received yet. Click &ldquo;Simulate Test Round Callback&rdquo; above to test your receiver!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
