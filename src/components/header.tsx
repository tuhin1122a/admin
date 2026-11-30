/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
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
import useCurrentUser from "@/hook/useCurrentUser";
import Link from "next/link";
import { logout } from "@/action/logout";
import { toast } from "sonner";

interface HeaderProps {
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

const Header = ({ isMobileMenuOpen, onToggleMobileMenu }: HeaderProps) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifData, setNotifData] = useState<{
    pendingDeposits: number;
    pendingWithdraws: number;
    totalAlerts: number;
    recentNotifications: any[];
  }>({
    pendingDeposits: 0,
    pendingWithdraws: 0,
    totalAlerts: 0,
    recentNotifications: [],
  });

  const admin = useCurrentUser();

  const fetchAlerts = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (data?.success) {
        setNotifData({
          pendingDeposits: data.pendingDeposits || 0,
          pendingWithdraws: data.pendingWithdraws || 0,
          totalAlerts: data.totalAlerts || 0,
          recentNotifications: data.recentNotifications || [],
        });
      }
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 20000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  const handleLogout = () => {
    if (confirm("Logout from backoffice?")) {
      logout().then((res) => {
        if (res.success) {
          location.reload();
        } else if (res.error) {
          toast.error(res.error);
        }
      });
    }
  };

  const isSuperAdmin = (admin as any)?.role === "ADMIN";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-[#0a0f1c] border-b border-[#1e293b] flex items-center justify-between px-3 sm:px-4 lg:px-5 shadow-md">
      <div className="flex items-center gap-2.5 sm:gap-3">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden p-1.5 rounded-[3px] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <i
              className={`fa-solid ${
                isMobileMenuOpen ? "fa-xmark" : "fa-bars"
              } text-base w-5 text-center`}
            ></i>
          </button>
        )}

        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[3px] bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-black font-black text-base shadow-sm shrink-0">
            ♠
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-white uppercase">
                RK444{" "}
                <span className="text-amber-400">
                  {isSuperAdmin ? "MASTER" : "AGENT"}
                </span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-[2px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                LIVE OPS
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono leading-none hidden xs:block">
              iGaming Operator Backoffice
            </span>
          </div>
        </Link>
      </div>

      {/* Right Quick Cashier Pills & Alerts */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link href="/deposits" className="hidden md:flex">
          <div
            className={`flex items-center gap-2 px-2.5 py-1 rounded-[3px] border text-xs font-mono transition-colors ${
              notifData.pendingDeposits > 0
                ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300"
                : "bg-[#111827] border-[#1e293b] text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-arrow-down text-emerald-400 text-[11px]" />
            <span>DEPOSITS</span>
            <span
              className={`px-1.5 py-0.2 rounded-[2px] text-[10px] font-bold ${
                notifData.pendingDeposits > 0
                  ? "bg-emerald-500 text-black animate-pulse"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {notifData.pendingDeposits}
            </span>
          </div>
        </Link>

        <Link href="/withdraws" className="hidden md:flex">
          <div
            className={`flex items-center gap-2 px-2.5 py-1 rounded-[3px] border text-xs font-mono transition-colors ${
              notifData.pendingWithdraws > 0
                ? "bg-rose-950/60 border-rose-500/50 text-rose-300"
                : "bg-[#111827] border-[#1e293b] text-slate-400 hover:text-white"
            }`}
          >
            <i className="fa-solid fa-arrow-up text-rose-400 text-[11px]" />
            <span>PAYOUTS</span>
            <span
              className={`px-1.5 py-0.2 rounded-[2px] text-[10px] font-bold ${
                notifData.pendingWithdraws > 0
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {notifData.pendingWithdraws}
            </span>
          </div>
        </Link>

        <DropdownMenu open={isNotifOpen} onOpenChange={setIsNotifOpen}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative p-1.5 text-slate-300 hover:text-white rounded-[3px] bg-[#111827] border border-[#1e293b] hover:border-slate-700 transition-colors cursor-pointer"
              title="Notifications & Alerts"
            >
              <i className="fa-solid fa-bell text-sm"></i>
              {notifData.totalAlerts > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[9px] font-bold rounded-[2px] h-4 min-w-[16px] px-1 flex items-center justify-center animate-pulse">
                  {notifData.totalAlerts > 99 ? "99+" : notifData.totalAlerts}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-80 bg-[#0c1220] border-[#1e293b] rounded-[4px] text-white p-2"
            align="end"
            forceMount
          >
            <DropdownMenuLabel className="font-bold text-xs text-slate-300 uppercase tracking-wider flex items-center justify-between pb-2 border-b border-[#1e293b]">
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-bell text-amber-400"></i>
                Cashier &amp; System Alerts
              </span>
              {notifData.totalAlerts > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[2px] bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  {notifData.totalAlerts} Pending
                </span>
              )}
            </DropdownMenuLabel>

            <div className="py-2 space-y-1">
              <Link href="/deposits" onClick={() => setIsNotifOpen(false)}>
                <div className="p-2 rounded-[3px] hover:bg-slate-800/70 flex items-center justify-between transition-colors cursor-pointer">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[3px] bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">
                      <i className="fa-solid fa-arrow-down"></i>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">
                        Pending Deposits
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Approve player deposits
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold font-mono px-2 py-0.5 rounded-[2px] ${
                      notifData.pendingDeposits > 0
                        ? "bg-emerald-500 text-black"
                        : "text-slate-500"
                    }`}
                  >
                    {notifData.pendingDeposits}
                  </span>
                </div>
              </Link>

              <Link href="/withdraws" onClick={() => setIsNotifOpen(false)}>
                <div className="p-2 rounded-[3px] hover:bg-slate-800/70 flex items-center justify-between transition-colors cursor-pointer">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[3px] bg-rose-500/20 text-rose-400 flex items-center justify-center text-xs">
                      <i className="fa-solid fa-arrow-up"></i>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">
                        Pending Withdrawals
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Process player cash-outs
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold font-mono px-2 py-0.5 rounded-[2px] ${
                      notifData.pendingWithdraws > 0
                        ? "bg-rose-500 text-white"
                        : "text-slate-500"
                    }`}
                  >
                    {notifData.pendingWithdraws}
                  </span>
                </div>
              </Link>
            </div>

            <DropdownMenuSeparator className="bg-[#1e293b] my-1" />

            <div className="px-1 py-1">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Live Player Stream
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {notifData.recentNotifications.length > 0 ? (
                  notifData.recentNotifications.slice(0, 5).map((n: any) => (
                    <div
                      key={n.id}
                      className="p-1.5 rounded-[3px] bg-[#070b14] border border-[#1e293b] text-[11px] space-y-0.5"
                    >
                      <div className="flex justify-between items-center text-slate-300">
                        <span className="font-semibold text-amber-400 truncate max-w-[170px]">
                          {n.title}
                        </span>
                        <span className="text-[9px] text-slate-500 font-mono">
                          {n.user?.phone || "Player"}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-2">
                        {n.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-slate-500 py-2 text-center">
                    No recent notifications
                  </div>
                )}
              </div>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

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
              <Link
                href="/account/password"
                className="w-full flex items-center"
              >
                <i className="fa-solid fa-key mr-2 text-amber-400"></i> Security
                Password
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-[#1e293b]" />
            <DropdownMenuItem className="cursor-pointer text-rose-400">
              <button
                onClick={() => handleLogout()}
                className="w-full text-left flex items-center"
              >
                <i className="fa-solid fa-right-from-bracket mr-2"></i> Logout
              </button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
