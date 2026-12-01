"use client";

import React from "react";
import { FaShieldAlt, FaListUl } from "react-icons/fa";
import type { AppVersionConfig } from "./AppVersionForm";

interface AppVersionPreviewProps {
  config: AppVersionConfig;
}

export default function AppVersionPreview({ config }: AppVersionPreviewProps) {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-[#0f172a] border border-gray-800 space-y-3">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-wider flex items-center gap-2">
          <FaShieldAlt className="text-blue-400" />
          <span>Mobile In-App Modal Preview</span>
        </h3>

        {/* Mock Mobile Modal Frame */}
        <div className="p-5 rounded-2xl bg-[#0a1626] border border-[#234872] space-y-3 text-center shadow-inner">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white text-xl shadow-lg shadow-blue-500/30">
            🚀
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-400">
              {config.forceUpdate
                ? "MANDATORY SYSTEM UPDATE"
                : "NEW VERSION AVAILABLE"}
            </span>
            <h4 className="text-base font-black text-white">
              Update to v{config.latestVersion}
            </h4>
          </div>

          <div className="p-3 rounded-xl bg-[#06101c] border border-gray-800 text-left space-y-1 text-gray-300 text-[11px] font-medium leading-relaxed whitespace-pre-line max-h-32 overflow-y-auto">
            {config.releaseNotes || "• Bug fixes and performance improvements."}
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black text-xs uppercase tracking-wider shadow"
            >
              Update Now
            </button>
            {!config.forceUpdate && (
              <button
                type="button"
                className="w-full py-1 text-gray-400 text-xs font-bold hover:text-white"
              >
                Later
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Explanations */}
      <div className="p-4 rounded-2xl bg-[#0f172a] border border-gray-800 space-y-2 text-xs text-gray-300">
        <h4 className="font-bold text-white flex items-center gap-1.5">
          <FaListUl className="text-yellow-400" />
          <span>How It Works:</span>
        </h4>
        <p>
          1. Whenever you publish a new version and APK URL here, all installed
          mobile apps automatically receive the update prompt on launch.
        </p>
        <p>
          2. When <strong>Force Update ON</strong> is enabled, users must
          complete the update before using the app.
        </p>
      </div>
    </div>
  );
}
