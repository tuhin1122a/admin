"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreateSubAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefresh: () => Promise<void>;
}

export function CreateSubAgentModal({
  open,
  onOpenChange,
  onRefresh,
}: CreateSubAgentModalProps) {
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createAgentCode, setCreateAgentCode] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [createInitialCredit, setCreateInitialCredit] = useState("10000");
  const [creating, setCreating] = useState(false);

  const handleCreateSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName || !createEmail || !createPassword) {
      toast.error("Please fill in Name, Email and Password");
      return;
    }
    try {
      setCreating(true);
      const res = await fetch("/api/sub-admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createName,
          email: createEmail,
          password: createPassword,
          agentCode: createAgentCode,
          phone: createPhone,
          initialCredit: Number(createInitialCredit) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        toast.error(data?.error || "Failed to create sub-admin");
        return;
      }
      toast.success("New Sub-Agent created with initial credit balance!");
      onOpenChange(false);
      setCreateName("");
      setCreateEmail("");
      setCreatePassword("");
      setCreateAgentCode("");
      setCreatePhone("");
      setCreateInitialCredit("10000");
      await onRefresh();
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Create New Sub-Agent</DialogTitle>
          <DialogDescription className="text-gray-400 text-xs">
            Add a new Sub-Agent with an initial credit balance (e.g. ৳10,000).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateSubAdmin} className="space-y-3.5 py-2">
          <div>
            <Label className="text-xs">Agent Name *</Label>
            <Input
              required
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder="e.g. Sub-Agent Dhaka"
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Email Address *</Label>
            <Input
              type="email"
              required
              value={createEmail}
              onChange={(e) => setCreateEmail(e.target.value)}
              placeholder="e.g. agent101@example.com"
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Password *</Label>
            <Input
              type="password"
              required
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Unique Agent Code</Label>
              <Input
                value={createAgentCode}
                onChange={(e) =>
                  setCreateAgentCode(e.target.value.toUpperCase())
                }
                placeholder="e.g. SUB102"
                className="bg-gray-950 border-gray-800 mt-1 font-mono uppercase"
              />
            </div>
            <div>
              <Label className="text-xs">Phone Number</Label>
              <Input
                value={createPhone}
                onChange={(e) => setCreatePhone(e.target.value)}
                placeholder="01700000000"
                className="bg-gray-950 border-gray-800 mt-1 font-mono"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Initial Credit Balance (BDT ৳)</Label>
            <Input
              type="number"
              value={createInitialCredit}
              onChange={(e) => setCreateInitialCredit(e.target.value)}
              placeholder="10000"
              className="bg-gray-950 border-gray-800 mt-1 font-mono text-emerald-400 font-bold"
            />
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-gray-700 bg-gray-800 text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={creating}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              {creating ? "Creating..." : "Create Sub-Agent"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
