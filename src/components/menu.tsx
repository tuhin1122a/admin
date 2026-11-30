/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useEffect, useState } from "react";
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
  icon: string;
  items: NavItem[];
}

const getGroupedNav = (isSubAdmin: boolean): NavSection[] => {
  if (isSubAdmin) {
    return [
      {
        category: "COMMAND CENTER",
        icon: "fa-gauge-high",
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
        icon: "fa-building-columns",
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
        icon: "fa-users",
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
        icon: "fa-user-gear",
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
      icon: "fa-gauge-high",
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
      icon: "fa-building-columns",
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
      icon: "fa-users",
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
      icon: "fa-dice",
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
      icon: "fa-bullhorn",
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
      icon: "fa-user-shield",
      items: [
        { label: "Admin Profile", link: "/account", icon: MdAccountCircle },
        { label: "Password", link: "/account/password", icon: PiPasswordBold },
        { label: "Email", link: "/account/email", icon: MdEmail },
      ],
    },
  ];
};

const STORAGE_KEY = "rk444_sidebar_collapsed_sections";

interface MenuProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Menu = ({ isOpen = false, onClose }: MenuProps) => {
  const pathname = usePathname();
  const currentUser = useCurrentUser();
  const isSubAdmin = (currentUser as any)?.role === "SUBADMIN";
  const sections = getGroupedNav(isSubAdmin);

  // Track which section categories are collapsed (false = expanded, true = collapsed)
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});

  // Load saved collapsed state from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCollapsedMap(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Automatically expand the section containing the current active route
  useEffect(() => {
    const activeSection = sections.find((sec) =>
      sec.items.some((item) => item.link === pathname)
    );
    if (activeSection) {
      setCollapsedMap((prev) => {
        if (!prev[activeSection.category]) return prev;
        const next = { ...prev, [activeSection.category]: false };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    }
  }, [pathname, isSubAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSection = (category: string) => {
    setCollapsedMap((prev) => {
      const next = { ...prev, [category]: !prev[category] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const allCollapsed = sections.every((s) => collapsedMap[s.category]);

  const toggleAllSections = () => {
    const nextState: Record<string, boolean> = {};
    for (const s of sections) {
      nextState[s.category] = !allCollapsed;
    }
    setCollapsedMap(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {}
  };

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
        {/* Top Sidebar Toolbar: Expand / Collapse All */}
        <div className="px-3 py-2 border-b border-[#1e293b] flex items-center justify-between bg-[#070b14]/60">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-mono">
            NAVIGATION
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleAllSections}
              className="px-1.5 py-0.5 rounded-[2px] bg-[#111827] border border-[#1e293b] hover:border-amber-500/40 text-[10px] font-mono text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
              title={allCollapsed ? "Expand All Sections" : "Collapse All Sections"}
            >
              <i
                className={`fa-solid ${
                  allCollapsed ? "fa-angles-down" : "fa-angles-up"
                } mr-1 text-[9px]`}
              />
              {allCollapsed ? "Expand All" : "Collapse All"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-[2px] text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            >
              <i className="fa-solid fa-xmark text-sm w-4 text-center"></i>
            </button>
          </div>
        </div>

        <nav className="p-2 pb-16 lg:pb-6 space-y-1.5">
          {sections.map((section) => {
            const isCollapsed = Boolean(collapsedMap[section.category]);
            const hasActiveChild = section.items.some(
              (item) => item.link === pathname
            );

            return (
              <div
                key={section.category}
                className="rounded-[3px] border border-[#1e293b]/70 bg-[#0c1220]/60 overflow-hidden"
              >
                {/* Clickable Section Header with Collapse Chevron */}
                <button
                  type="button"
                  onClick={() => toggleSection(section.category)}
                  className={`w-full px-2.5 py-2 flex items-center justify-between text-left transition-colors cursor-pointer select-none ${
                    hasActiveChild
                      ? "bg-[#131c2e] text-amber-400"
                      : "hover:bg-[#111827] text-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <i
                      className={`fa-solid ${section.icon} text-[11px] ${
                        hasActiveChild ? "text-amber-400" : "text-slate-500"
                      }`}
                    />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider truncate">
                      {section.category}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {isCollapsed && hasActiveChild && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    )}
                    <i
                      className={`fa-solid fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200 ${
                        isCollapsed ? "-rotate-90" : "rotate-0"
                      }`}
                    />
                  </span>
                </button>

                {/* Collapsible Section Items */}
                {!isCollapsed && (
                  <ul className="p-1.5 pt-0.5 space-y-0.5 border-t border-[#1e293b]/50">
                    {section.items.map((item) => {
                      const isActive = pathname === item.link;
                      const Icon = item.icon;
                      return (
                        <li key={item.link}>
                          <Link
                            href={item.link}
                            onClick={() => onClose && onClose()}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[2px] text-xs font-medium transition-all ${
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
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Menu;
