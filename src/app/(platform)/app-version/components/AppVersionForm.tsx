"use client";

import React from "react";
import { FaDownload, FaSave, FaRocket } from "react-icons/fa";

export interface AppVersionConfig {
  latestVersion: string;
  versionCode: number;
  minVersion: string;
  forceUpdate: boolean;
  downloadUrl: string;
  releaseNotes: string;
}

interface AppVersionFormProps {
  config: AppVersionConfig;
  saving: boolean;
  onChange: (next: AppVersionConfig) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function AppVersionForm({
  config,
  saving,
  onChange,
  onSubmit,
}: AppVersionFormProps) {
  return (
    <div className="lg:col-span-2">
      <form
        onSubmit={onSubmit}
        className="p-5 sm:p-6 rounded-2xl bg-[#0f172a] border border-gray-800 space-y-5 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <FaRocket className="text-yellow-400" />
            <span>Publish New App Version</span>
          </h2>
          <span className="text-[11px] text-gray-400 font-medium">
            Changes apply instantly on mobile
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Latest Version */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">
              Latest Version Name (e.g. 1.0.1, 1.1.0) *
            </label>
            <input
              type="text"
              required
              value={config.latestVersion}
              onChange={(e) =>
                onChange({ ...config, latestVersion: e.target.value })
              }
              placeholder="e.g. 1.0.1"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1e293b] border border-gray-700 text-white text-xs font-semibold focus:border-blue-500 outline-none"
            />
          </div>

          {/* Version Code */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">
              Version Code (Integer: 1, 2, 3...) *
            </label>
            <input
              type="number"
              min="1"
              required
              value={config.versionCode}
              onChange={(e) =>
                onChange({
                  ...config,
                  versionCode: Number(e.target.value) || 1,
                })
              }
              placeholder="e.g. 2"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1e293b] border border-gray-700 text-white text-xs font-semibold focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Minimum Version */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">
              Minimum Supported Version
            </label>
            <input
              type="text"
              value={config.minVersion}
              onChange={(e) =>
                onChange({ ...config, minVersion: e.target.value })
              }
              placeholder="e.g. 1.0.0"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1e293b] border border-gray-700 text-white text-xs font-semibold focus:border-blue-500 outline-none"
            />
          </div>

          {/* Force Update Toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 flex items-center justify-between">
              <span>Force Update</span>
              <span
                className={
                  config.forceUpdate
                    ? "text-red-400 font-bold"
                    : "text-gray-400"
                }
              >
                {config.forceUpdate ? "MANDATORY" : "OPTIONAL"}
              </span>
            </label>
            <div
              onClick={() =>
                onChange({ ...config, forceUpdate: !config.forceUpdate })
              }
              className={`w-full p-2.5 rounded-xl border cursor-pointer flex items-center justify-between select-none transition-all ${
                config.forceUpdate
                  ? "bg-red-500/10 border-red-500/40 text-red-300"
                  : "bg-[#1e293b] border-gray-700 text-gray-400"
              }`}
            >
              <span className="text-xs font-bold">
                {config.forceUpdate
                  ? "🔒 Force Update ON (App requires update to open)"
                  : "🔓 Optional (Users can skip and update later)"}
              </span>
              <input
                type="checkbox"
                checked={config.forceUpdate}
                onChange={() => {}}
                className="w-4 h-4 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Direct APK Download URL */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-300">
            Direct APK Download Link *
          </label>
          <div className="relative">
            <input
              type="url"
              required
              value={config.downloadUrl}
              onChange={(e) =>
                onChange({ ...config, downloadUrl: e.target.value })
              }
              placeholder="https://rk444.site/app.apk"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#1e293b] border border-gray-700 text-white text-xs font-semibold focus:border-blue-500 outline-none"
            />
            <span className="absolute left-3 top-3 text-gray-400 text-xs">
              <FaDownload />
            </span>
          </div>
          <p className="text-[11px] text-gray-400">
            When a player taps &quot;Update Now&quot; in the mobile app, this
            APK URL will download and install directly.
          </p>
        </div>

        {/* Release Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-300">
            Release Notes / What&apos;s New
          </label>
          <textarea
            rows={4}
            value={config.releaseNotes}
            onChange={(e) =>
              onChange({ ...config, releaseNotes: e.target.value })
            }
            placeholder="• 24H Lucky Wheel added&#10;• New dynamic bonuses&#10;• Faster crash & slots load times"
            className="w-full p-3 rounded-xl bg-[#1e293b] border border-gray-700 text-white text-xs font-medium focus:border-blue-500 outline-none"
          />
        </div>

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            <FaSave />
            <span>
              {saving ? "Publishing Update..." : "Publish App Update"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
