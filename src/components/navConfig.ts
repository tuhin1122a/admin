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
