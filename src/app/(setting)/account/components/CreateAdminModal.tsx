import React from "react";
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

interface CreateAdminModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  createRole: "ADMIN" | "SUBADMIN";
  setCreateRole: (r: "ADMIN" | "SUBADMIN") => void;
  createName: string;
  setCreateName: (v: string) => void;
  createEmail: string;
  setCreateEmail: (v: string) => void;
  createPassword: string;
  setCreatePassword: (v: string) => void;
  createAgentCode: string;
  setCreateAgentCode: (v: string) => void;
  createPhone: string;
  setCreatePhone: (v: string) => void;
  creatingAccount: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateAdminModal({
  open,
  onOpenChange,
  createRole,
  setCreateRole,
  createName,
  setCreateName,
  createEmail,
  setCreateEmail,
  createPassword,
  setCreatePassword,
  createAgentCode,
  setCreateAgentCode,
  createPhone,
  setCreatePhone,
  creatingAccount,
  onSubmit,
}: CreateAdminModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-gray-950 border border-gray-800 text-white">
        <DialogHeader className="border-b border-gray-800 pb-3">
          <DialogTitle className="text-lg text-white">
            Create Admin Account
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-400 mt-1">
            Create a new Mother Admin (full super-admin privileges) or Sub-Admin
            (agent) account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div>
            <Label className="text-xs font-medium text-gray-300">
              Account Role *
            </Label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <Button
                type="button"
                size="sm"
                variant={createRole === "ADMIN" ? "default" : "outline"}
                onClick={() => setCreateRole("ADMIN")}
                className={`text-xs ${
                  createRole === "ADMIN"
                    ? "bg-purple-600 text-white"
                    : "border-gray-700 bg-gray-900"
                }`}
              >
                👑 Mother Admin
              </Button>
              <Button
                type="button"
                size="sm"
                variant={createRole === "SUBADMIN" ? "default" : "outline"}
                onClick={() => setCreateRole("SUBADMIN")}
                className={`text-xs ${
                  createRole === "SUBADMIN"
                    ? "bg-blue-600 text-white"
                    : "border-gray-700 bg-gray-900"
                }`}
              >
                👤 Sub-Admin (Agent)
              </Button>
            </div>
          </div>

          <div>
            <Label
              htmlFor="adminName"
              className="text-xs font-medium text-gray-300"
            >
              Full Name *
            </Label>
            <Input
              id="adminName"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder="e.g. Master Admin 2"
              required
              className="mt-1 bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <div>
            <Label
              htmlFor="adminEmail"
              className="text-xs font-medium text-gray-300"
            >
              Email Address *
            </Label>
            <Input
              id="adminEmail"
              type="email"
              value={createEmail}
              onChange={(e) => setCreateEmail(e.target.value)}
              placeholder="admin2@example.com"
              required
              className="mt-1 bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <div>
            <Label
              htmlFor="adminPass"
              className="text-xs font-medium text-gray-300"
            >
              Password * (min 6 chars)
            </Label>
            <Input
              id="adminPass"
              type="password"
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="mt-1 bg-gray-900 border-gray-700 text-white"
            />
          </div>

          {createRole === "SUBADMIN" && (
            <div>
              <Label
                htmlFor="adminAgentCode"
                className="text-xs font-medium text-gray-300"
              >
                Agent Referral Code
              </Label>
              <Input
                id="adminAgentCode"
                value={createAgentCode}
                onChange={(e) => setCreateAgentCode(e.target.value)}
                placeholder="e.g. AGENT007"
                className="mt-1 bg-gray-900 border-gray-700 text-white uppercase font-mono"
              />
            </div>
          )}

          <div>
            <Label
              htmlFor="adminPhone"
              className="text-xs font-medium text-gray-300"
            >
              Phone Number (Optional)
            </Label>
            <Input
              id="adminPhone"
              value={createPhone}
              onChange={(e) => setCreatePhone(e.target.value)}
              placeholder="+880 1700 000000"
              className="mt-1 bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-gray-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-gray-700 text-gray-300 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={creatingAccount}
              className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              {creatingAccount
                ? "Creating..."
                : `Create ${
                    createRole === "ADMIN" ? "Mother Admin" : "Sub-Admin"
                  }`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
