/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { toast } from "sonner";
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
import { Trash2 } from "lucide-react";

interface SubAgentPackagesCardProps {
  packages: any[];
  onSavePackages: (nextPkgs: any[]) => Promise<any>;
  setPackages: (p: any[]) => void;
}

export default function SubAgentPackagesCard({
  packages,
  onSavePackages,
  setPackages,
}: SubAgentPackagesCardProps) {
  const [newPkgPay, setNewPkgPay] = useState("");
  const [newPkgCredit, setNewPkgCredit] = useState("");
  const [newPkgLabel, setNewPkgLabel] = useState("");

  const handleAddPackage = async () => {
    const pay = Number(newPkgPay);
    const cred = Number(newPkgCredit);
    if (!pay || !cred || pay <= 0 || cred <= 0) {
      toast.error("Enter valid Pay Amount and Credit Balance Amount");
      return;
    }
    const nextPkgs = [
      ...packages,
      {
        id: `pkg-${Date.now()}`,
        payAmount: pay,
        creditAmount: cred,
        label: newPkgLabel.trim() || `Pay ৳${pay} → Get ৳${cred}`,
      },
    ];
    const json = await onSavePackages(nextPkgs);
    if (json?.success) {
      setPackages(json.packages || nextPkgs);
      setNewPkgPay("");
      setNewPkgCredit("");
      setNewPkgLabel("");
      toast.success("Balance package added!");
    }
  };

  const handleDeletePackage = async (id: string) => {
    const nextPkgs = packages.filter((p) => p.id !== id);
    await onSavePackages(nextPkgs);
    setPackages(nextPkgs);
    toast.success("Package removed");
  };

  return (
    <Card className="bg-gray-900/90 border-gray-800">
      <CardHeader>
        <CardTitle className="text-base text-white">
          Sub-Agent Credit Packages (e.g. ৳3,000 = ৳10,000 Credit)
        </CardTitle>
        <CardDescription className="text-xs text-gray-400">
          Configure preset packages that Sub-Agents can choose when buying
          balance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <Label className="text-xs">Agent Pays (৳)</Label>
            <Input
              type="number"
              placeholder="3000"
              value={newPkgPay}
              onChange={(e) => setNewPkgPay(e.target.value)}
              className="mt-1 bg-gray-950 border-gray-800 font-mono"
            />
          </div>
          <div>
            <Label className="text-xs">Agent Gets Credit (৳)</Label>
            <Input
              type="number"
              placeholder="10000"
              value={newPkgCredit}
              onChange={(e) => setNewPkgCredit(e.target.value)}
              className="mt-1 bg-gray-950 border-gray-800 font-mono"
            />
          </div>
          <div>
            <Label className="text-xs">Package Title</Label>
            <Input
              placeholder="Popular Pack"
              value={newPkgLabel}
              onChange={(e) => setNewPkgLabel(e.target.value)}
              className="mt-1 bg-gray-950 border-gray-800"
            />
          </div>
        </div>
        <Button
          type="button"
          onClick={handleAddPackage}
          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
        >
          + Add Balance Package
        </Button>

        <div className="space-y-2 pt-2">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="p-3 rounded-lg bg-gray-950 border border-gray-800 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-amber-300 font-semibold">
                  {pkg.label}
                </div>
                <div className="text-sm font-mono text-white">
                  Pay{" "}
                  <strong className="text-amber-400">
                    ৳{Number(pkg.payAmount).toLocaleString()}
                  </strong>{" "}
                  → Get{" "}
                  <strong className="text-emerald-400">
                    ৳{Number(pkg.creditAmount).toLocaleString()} Credit
                  </strong>
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDeletePackage(pkg.id)}
                className="text-rose-400 hover:bg-rose-500/10 h-8 w-8 p-0 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
