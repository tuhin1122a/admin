"use client";

import React, { useEffect, useState } from "react";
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
import { SubAdminItem } from "../types";

interface EditSubAgentModalProps {
  editAdmin: SubAdminItem | null;
  onClose: () => void;
  onRefresh: () => Promise<void>;
}

export function EditSubAgentModal({
  editAdmin,
  onClose,
  onRefresh,
}: EditSubAgentModalProps) {
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editNewPassword, setEditNewPassword] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (editAdmin) {
      setEditName(editAdmin.name || "");
      setEditPhone(editAdmin.phone || "");
      setEditNewPassword("");
    }
  }, [editAdmin]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editAdmin) return;
    try {
      setSavingEdit(true);
      const res = await fetch("/api/sub-admins", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editAdmin.id,
          name: editName,
          phone: editPhone,
          newPassword: editNewPassword.trim()
            ? editNewPassword.trim()
            : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        toast.error(data?.error || "Failed to update agent");
        return;
      }
      toast.success("Agent details updated successfully!");
      onClose();
      await onRefresh();
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <Dialog open={Boolean(editAdmin)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gray-900 border-gray-800 text-white sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Edit Agent ({editAdmin?.name})</DialogTitle>
          <DialogDescription className="text-gray-400 text-xs">
            Update contact info or reset password for this sub-agent.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSaveEdit} className="space-y-3.5 py-2">
          <div>
            <Label className="text-xs">Agent Name</Label>
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Phone Number</Label>
            <Input
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="bg-gray-950 border-gray-800 mt-1 font-mono"
            />
          </div>
          <div>
            <Label className="text-xs">
              Reset Password (leave blank to keep current)
            </Label>
            <Input
              type="password"
              value={editNewPassword}
              onChange={(e) => setEditNewPassword(e.target.value)}
              placeholder="Enter new password"
              className="bg-gray-950 border-gray-800 mt-1"
            />
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-gray-700 bg-gray-800 text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={savingEdit}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
