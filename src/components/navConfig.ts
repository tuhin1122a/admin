/* eslint-disable @typescript-eslint/no-explicit-any */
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

export interface NavItem {
  label: string;
  link: string;
  icon: any;
  badge?: string;
}

export interface NavSection {
  category: string;
  icon: string;
  items: NavItem[];
}

export const getGroupedNav = (isSubAdmin: boolean): NavSection[] => {
  if (isSubAdmin) {
    return [
      {
        category: "DASHBOARD",
        icon: "fa-gauge-high",
        items: [
          { label: "Dashboard", link: "/", icon: MdDashboard },
          {
            label: "My Statement",
            link: "/my-statement",
            icon: MdOutlineAccountBalanceWallet,
          },
          {
            label: "Buy Balance",
            link: "/sub-admins",
            icon: FaCoins,
            badge: "WALLET",
          },
        ],
      },
      {
        category: "DEPOSIT & WITHDRAW",
        icon: "fa-building-columns",
        items: [
          {
            label: "Deposits",
            link: "/deposits",
            icon: PiHandDepositFill,
          },
          {
            label: "Withdraws",
            link: "/withdraws",
            icon: PiHandWithdrawFill,
          },
          {
            label: "My Payment Numbers",
            link: "/add-banking",
            icon: CiBank,
          },
        ],
      },
      {
        category: "USERS & GAMES",
        icon: "fa-users",
        items: [
          { label: "My Users", link: "/users", icon: HiMiniUsers },
          {
            label: "Live Playing Users",
            link: "/active-users",
            icon: IoGameController,
            badge: "LIVE",
          },
          {
            label: "Bet History",
            link: "/bet-history",
            icon: IoGameController,
          },
          {
            label: "Bonus Settings",
            link: "/bonus-missions",
            icon: FaGift,
          },
        ],
      },
      {
        category: "ACCOUNT",
        icon: "fa-user-gear",
        items: [
          { label: "My Profile", link: "/account", icon: MdAccountCircle },
          {
            label: "Password",
            link: "/account/password",
            icon: PiPasswordBold,
          },
          { label: "Live Support", link: "/support", icon: IoChatbubbles, badge: "APP" },
        ],
      },
    ];
  }

  return [
    {
      category: "DASHBOARD",
      icon: "fa-gauge-high",
      items: [
        { label: "Dashboard", link: "/", icon: MdDashboard },
        {
          label: "My Statement",
          link: "/my-statement",
          icon: MdOutlineAccountBalanceWallet,
        },
      ],
    },
    {
      category: "DEPOSIT & WITHDRAW",
      icon: "fa-building-columns",
      items: [
        {
          label: "Deposits",
          link: "/deposits",
          icon: PiHandDepositFill,
        },
        {
          label: "Withdraws",
          link: "/withdraws",
          icon: PiHandWithdrawFill,
        },
        {
          label: "Add User Balance",
          link: "/recharge",
          icon: MdOutlineAccountBalanceWallet,
        },
        { label: "Payment Numbers", link: "/add-banking", icon: CiBank },
      ],
    },
    {
      category: "USERS & AGENTS",
      icon: "fa-users",
      items: [
        { label: "All Users", link: "/users", icon: HiMiniUsers },
        {
          label: "Live Playing Users",
          link: "/active-users",
          icon: IoGameController,
          badge: "LIVE",
        },
        {
          label: "Sub-Admins",
          link: "/sub-admins",
          icon: FaCoins,
          badge: "CREDIT",
        },
      ],
    },
    {
      category: "GAMES & API",
      icon: "fa-dice",
      items: [
        {
          label: "Bet History",
          link: "/bet-history",
          icon: IoGameController,
        },
        {
          label: "Game List",
          link: "/games-management",
          icon: IoGameController,
        },
        { label: "Casino API", link: "/casino-api", icon: IoMdCode },
        {
          label: "GGR & Billing",
          link: "/ggr-billing",
          icon: FaCoins,
          badge: "6%",
        },
        {
          label: "9xBaji GGR Billing",
          link: "/9xbaji-ggr",
          icon: FaCoins,
          badge: "17%",
        },
        { label: "API Logs", link: "/softapi-logs", icon: IoMdCode },
      ],
    },
    {
      category: "BONUS & SETTINGS",
      icon: "fa-bullhorn",
      items: [
        {
          label: "Bonus Settings",
          link: "/bonus-missions",
          icon: FaCoins,
        },
        { label: "Promotions", link: "/promotions", icon: FaGift },
        { label: "Banners", link: "/banners", icon: FaImage },
        { label: "Site Settings", link: "/site", icon: BiWorld },
        { label: "App Update", link: "/app-version", icon: FaMobile },
        { label: "Live Support", link: "/support", icon: IoChatbubbles, badge: "APP" },
      ],
    },
    {
      category: "ACCOUNT",
      icon: "fa-user-shield",
      items: [
        { label: "My Profile", link: "/account", icon: MdAccountCircle },
        { label: "Password", link: "/account/password", icon: PiPasswordBold },
        { label: "Email", link: "/account/email", icon: MdEmail },
      ],
    },
  ];
};
