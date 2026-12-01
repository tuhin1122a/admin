/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState } from "react";
import Link from "next/link";
import useCurrentUser from "@/hook/useCurrentUser";
import { logout } from "@/action/logout";
import { toast } from "sonner";
import HeaderAlertsMenu, {
  HeaderNotifData,
} from "@/components/header/HeaderAlertsMenu";
import HeaderProfileMenu from "@/components/header/HeaderProfileMenu";

interface HeaderProps {
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
}

const Header = ({ isMobileMenuOpen, onToggleMobileMenu }: HeaderProps) => {
  const [notifData, setNotifData] = useState<HeaderNotifData>({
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
        <HeaderAlertsMenu notifData={notifData} />
        <HeaderProfileMenu
          admin={admin}
          isSuperAdmin={isSuperAdmin}
          onLogout={handleLogout}
        />
      </div>
    </header>
  );
};

export default Header;
