"use client";

import React from "react";
import {
  FaAndroid,
  FaBell,
  FaDownload,
  FaExternalLinkAlt,
  FaHeadset,
  FaImage,
  FaRobot,
  FaShieldAlt,
} from "react-icons/fa";

const SUPPORT_CONSOLE_URL = "https://app.rk444.site";
const APK_DOWNLOAD_PATH = "/downloads/support-desk.apk";

const SupportPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Hero Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0b1326] via-[#101c36] to-[#08101e] border border-slate-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              24/7 LIVE SUPPORT HUB • RK444 & 9xBaji
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                <FaHeadset className="text-xl" />
              </span>
              Support Desk Agent App
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              Download the official Android Support Agent app for instant push
              notifications, custom Messenger-style alert sound, screenshot
              viewing, and live player chat management — even when the app is
              closed.
            </p>
          </div>

          <div className="flex flex-col gap-3 min-w-[230px]">
            <a
              href={APK_DOWNLOAD_PATH}
              download="Support-Desk-Agent.apk"
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/25 transition-all"
            >
              <FaDownload className="text-base" />
              Download Agent APK
            </a>

            <a
              href={SUPPORT_CONSOLE_URL}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <FaExternalLinkAlt className="text-amber-400" />
              Open Web Support Console
            </a>

            <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <FaAndroid className="text-emerald-400" />
              Android 7.0+ • Version 1.0.0 • Direct APK
            </div>
          </div>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <FaBell />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Instant Push & Sound
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            High-priority FCM push with custom Messenger-style chime & inline
            reply even when the app is closed.
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <FaImage />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Payment Screenshots
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            View player payment proofs in fullscreen zoom and send images back
            directly from your phone gallery.
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-500 flex items-center justify-center">
            <FaRobot />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Smart Bangla Bot
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Auto-replies to common Deposit, Withdraw & Bonus questions and
            smoothly hands over when an agent joins.
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-violet-500/15 text-violet-500 flex items-center justify-center">
            <FaShieldAlt />
          </div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Swipe & Multi-Site
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Right-swipe to archive, left-swipe to delete, long-press to remove a
            single message, with live Open/Waiting/Resolved counts.
          </p>
        </div>
      </div>

      {/* Quick Setup Guide */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Agent Setup Instructions
        </h2>
        <ol className="list-decimal list-inside text-xs text-slate-600 dark:text-slate-400 space-y-1.5 leading-relaxed">
          <li>
            Tap <strong>Download Agent APK</strong> above and install it on your
            Android phone (allow &ldquo;Install from unknown sources&rdquo; if
            prompted).
          </li>
          <li>
            Sign in using your Super Admin, Site Admin, or Sub-Agent email and
            password.
          </li>
          <li>
            Allow <strong>Notifications</strong> and{" "}
            <strong>Unrestricted Battery</strong> in app Settings so closed-app
            alerts ring instantly.
          </li>
        </ol>
      </div>
    </div>
  );
};

export default SupportPage;
