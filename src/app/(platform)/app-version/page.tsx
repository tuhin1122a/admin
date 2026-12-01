"use client";

import React, { useState, useEffect } from "react";
import {
  FaMobileAlt,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import AppVersionForm, {
  AppVersionConfig,
} from "./components/AppVersionForm";
import AppVersionPreview from "./components/AppVersionPreview";

export default function AppVersionPage() {
  const [config, setConfig] = useState<AppVersionConfig>({
    latestVersion: "1.0.5",
    versionCode: 6,
    minVersion: "1.0.0",
    forceUpdate: false,
    downloadUrl: "https://rk444.site/download/rk444.apk",
    releaseNotes:
      "• 1:1 Web-matched Deposit, Withdraw & Transaction History\n• New More/Settings & Personal Profile\n• 24/7 Tawk.to Live Support with 3D Agent Icon",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/app-version");
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setConfig({
            latestVersion: data.latestVersion || "1.0.0",
            versionCode: data.versionCode || 1,
            minVersion: data.minVersion || "1.0.0",
            forceUpdate: Boolean(data.forceUpdate),
            downloadUrl: data.downloadUrl || "https://rk444.site/app.apk",
            releaseNotes: data.releaseNotes || "",
          });
        }
      }
    } catch {
      setErrorMessage("Failed to load app version settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/app-version", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save settings");
      }

      setSuccessMessage(
        "✅ App update configuration published successfully! All active mobile apps will detect this update."
      );
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to update version configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 text-lg">
              <FaMobileAlt />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Mobile App Auto-Update Manager
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Manage Android mobile app versions, direct APK download URL, and
            mandatory auto-update settings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
            <FaCheckCircle />
            <span>
              {loading ? "Loading..." : `Active Version: v${config.latestVersion}`}
            </span>
          </span>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
          <FaCheckCircle className="text-base flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-2">
          <FaExclamationTriangle className="text-base flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AppVersionForm
          config={config}
          saving={saving}
          onChange={setConfig}
          onSubmit={handleSave}
        />
        <AppVersionPreview config={config} />
      </div>
    </div>
  );
}
