/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useCurrentUser from "@/hook/useCurrentUser";
import { HiMiniUsers } from "react-icons/hi2";
import {
  MdAccountCircle,
  MdDashboard,
  MdEmail,
  MdOutlineAccountBalanceWallet,
} from "react-icons/md";
import { BiWorld } from "react-icons/bi";
import { CiBank } from "react-icons/ci";
import { FaCoins, FaGift, FaImage, FaMobile } from "react-icons/fa6";
import { IoMdCode } from "react-icons/io";
import { IoChatbubbles, IoGameController } from "react-icons/io5";
import {
  PiHandDepositFill,
  PiHandWithdrawFill,
  PiPasswordBold,
} from "react-icons/pi";

interface NavItem {
  label: string;
  link: string;
  icon: any;
  badge?: string;
}

interface NavSection {
  category: string;
  items: NavItem[];
}

const getGroupedNav = (isSubAdmin: boolean): NavSection[] => {
  if (isSubAdmin) {
    return [
      {
        category: "COMMAND CENTER",
        items: [
          { label: "Agency Overview", link: "/", icon: MdDashboard },
          {
            label: "My Statement Ledger",
            link: "/my-statement",
            icon: MdOutlineAccountBalanceWallet,
          },
          {
            label: "Buy Agent Credit",
            link: "/sub-admins",
            icon: FaCoins,
            badge: "WALLET",
          },
        ],
      },
      {
        category: "CASHIER & BANKING",
        items: [
          {
            label: "Player Deposits",
            link: "/deposits",
            icon: PiHandDepositFill,
          },
          {
            label: "Player Withdraws",
            link: "/withdraws",
            icon: PiHandWithdrawFill,
          },
          { label: "My Banking Numbers", link: "/add-banking", icon: CiBank },
        ],
      },
      {
        category: "PLAYERS & BETS",
        items: [
          { label: "All My Players", link: "/users", icon: HiMiniUsers },
          {
            label: "Live Active Players",
            link: "/active-users",
            icon: IoGameController,
            badge: "LIVE",
          },
          {
            label: "Casino Bet History",
            link: "/bet-history",
            icon: IoGameController,
          },
          {
            label: "Player Bonus Config",
            link: "/bonus-missions",
            icon: FaGift,
          },
        ],
      },
      {
        category: "ACCOUNT & SUPPORT",
        items: [
          { label: "Profile Account", link: "/account", icon: MdAccountCircle },
          {
            label: "Change Password",
            link: "/account/password",
            icon: PiPasswordBold,
          },
          { label: "Support Line", link: "/support", icon: IoChatbubbles },
        ],
      },
    ];
  }

  return [
    {
      category: "COMMAND CENTER",
      items: [
        { label: "Live Sportsbook & Casino", link: "/", icon: MdDashboard },
        {
          label: "Master Statement",
          link: "/my-statement",
          icon: MdOutlineAccountBalanceWallet,
        },
      ],
    },
    {
      category: "CASHIER & TREASURY",
      items: [
        {
          label: "Player Deposits",
          link: "/deposits",
          icon: PiHandDepositFill,
        },
        {
          label: "Player Withdrawals",
          link: "/withdraws",
          icon: PiHandWithdrawFill,
        },
        {
          label: "Direct User Recharge",
          link: "/recharge",
          icon: MdOutlineAccountBalanceWallet,
        },
        { label: "Banking Gateways", link: "/add-banking", icon: CiBank },
      ],
    },
    {
      category: "PLAYERS & AGENTS",
      items: [
        { label: "All Players", link: "/users", icon: HiMiniUsers },
        {
          label: "Live Active & GGR",
          link: "/active-users",
          icon: IoGameController,
          badge: "LIVE",
        },
        {
          label: "Sub-Admins (Agents)",
          link: "/sub-admins",
          icon: FaCoins,
          badge: "CREDIT",
        },
      ],
    },
    {
      category: "CASINO & GGR ENGINE",
      items: [
        {
          label: "Casino Bet History",
          link: "/bet-history",
          icon: IoGameController,
        },
        {
          label: "Games & Providers",
          link: "/games-management",
          icon: IoGameController,
        },
        { label: "SoftAPI & GGR Wallet", link: "/casino-api", icon: IoMdCode },
        {
          label: "9xBaji GGR Billing",
          link: "/9xbaji-ggr",
          icon: FaCoins,
          badge: "17%",
        },
        { label: "SoftAPI Webhook Logs", link: "/softapi-logs", icon: IoMdCode },
      ],
    },
    {
      category: "PROMOTIONS & PLATFORM",
      items: [
        {
          label: "Bonus & Mission Engine",
          link: "/bonus-missions",
          icon: FaCoins,
        },
        { label: "Promotions & Wheel", link: "/promotions", icon: FaGift },
        { label: "Banners & Sliders", link: "/banners", icon: FaImage },
        { label: "Site Limits & Config", link: "/site", icon: BiWorld },
        { label: "APK Version Control", link: "/app-version", icon: FaMobile },
        { label: "Support Line", link: "/support", icon: IoChatbubbles },
      ],
    },
    {
      category: "OPERATOR ACCOUNT",
      items: [
        { label: "Admin Profile", link: "/account", icon: MdAccountCircle },
        { label: "Password", link: "/account/password", icon: PiPasswordBold },
        { label: "Email", link: "/account/email", icon: MdEmail },
      ],
    },
  ];
};

interface MenuProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Menu = ({ isOpen = false, onClose }: MenuProps) => {
  const pathname = usePathname();
  const currentUser = useCurrentUser();
  const isSubAdmin = (currentUser as any)?.role === "SUBADMIN";
  const sections = getGroupedNav(isSubAdmin);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 top-14 bg-black/75 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-14 left-0 bottom-0 w-60 bg-[#0a0f1c] border-r border-[#1e293b] overflow-y-auto scrollbar-sm transition-transform duration-200 ease-in-out z-50 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-2.5 border-b border-[#1e293b] lg:hidden flex items-center justify-between">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">
            Operator Navigation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[2px] text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <i className="fa-solid fa-xmark text-sm w-4 text-center"></i>
          </button>
        </div>

        <nav className="p-2.5 pb-16 lg:pb-6 space-y-4">
          {sections.map((section) => (
            <div key={section.category}>
              <div className="px-2.5 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 font-mono">
                {section.category}
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.link;
                  const Icon = item.icon;
                  return (
                    <li key={item.link}>
                      <Link
                        href={item.link}
                        onClick={() => onClose && onClose()}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[3px] text-xs font-medium transition-all ${
                          isActive
                            ? "bg-amber-500/15 text-amber-400 border-l-2 border-amber-400 font-bold"
                            : "text-slate-300 hover:bg-[#131c2e] hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? "text-amber-400" : "text-slate-400"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-[2px] ${
                              item.badge === "LIVE"
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Menu;
