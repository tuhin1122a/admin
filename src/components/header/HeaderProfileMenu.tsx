/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HeaderProfileMenuProps {
  admin: any;
  isSuperAdmin: boolean;
  onLogout: () => void;
}

export default function HeaderProfileMenu({
  admin,
  isSuperAdmin,
  onLogout,
}: HeaderProfileMenuProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <DropdownMenu open={isProfileOpen} onOpenChange={setIsProfileOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 px-2 rounded-[3px] bg-[#111827] border border-[#1e293b] hover:border-amber-500/40 flex items-center gap-2 cursor-pointer"
        >
          <Avatar className="h-5 w-5 rounded-[2px]">
            <AvatarImage src="" alt="Admin" />
            <AvatarFallback className="bg-amber-500 text-black font-bold text-[10px] rounded-[2px]">
              {isSuperAdmin ? "MA" : "AG"}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs font-mono font-semibold text-slate-200 hidden sm:inline truncate max-w-[110px]">
            {admin?.name || "Operator"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56 bg-[#0c1220] border-[#1e293b] rounded-[4px] text-white"
        align="end"
        forceMount
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-bold leading-none text-white">
              {admin?.name}
            </p>
            <p className="text-xs leading-none text-slate-400 font-mono">
              {admin?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#1e293b]" />
        <DropdownMenuItem className="cursor-pointer">
          <Link href="/account" className="w-full flex items-center">
            <i className="fa-solid fa-user mr-2 text-amber-400"></i> Profile
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer">
          <Link href="/account/password" className="w-full flex items-center">
            <i className="fa-solid fa-key mr-2 text-amber-400"></i> Security
            Password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-[#1e293b]" />
        <DropdownMenuItem className="cursor-pointer text-rose-400">
          <button
            onClick={onLogout}
            className="w-full text-left flex items-center"
          >
            <i className="fa-solid fa-right-from-bracket mr-2"></i> Logout
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
