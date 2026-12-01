"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FaGift, FaSave, FaSpinner } from "react-icons/fa";
import {
  DEFAULT_BONUS_MISSION_CONFIG,
  BonusMissionConfig,
} from "@/app/api/admin/bonus-missions/route";
import { BonusSwitchesAndPercentages } from "./components/BonusSwitchesAndPercentages";
import { MissionRewardsAndCheckin } from "./components/MissionRewardsAndCheckin";

export default function BonusMissionsAdminPage() {
  const [config, setConfig] = useState<BonusMissionConfig>(
    DEFAULT_BONUS_MISSION_CONFIG
  );
  const [isSubAdmin, setIsSubAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/bonus-missions");
      const json = await res.json();
      if (json.success && json.config) {
        setConfig(json.config);
        setIsSubAdmin(Boolean(json.isSubAdmin));
      }
    } catch {
      toast.error("Failed to load bonus & mission settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/bonus-missions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Bonus & Mission Engine settings saved successfully!");
        if (json.config) setConfig(json.config);
      } else {
        toast.error(json.error || "Failed to save settings");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = (key: keyof BonusMissionConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <FaSpinner className="h-8 w-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white md:text-3xl">
            <FaGift className="text-emerald-400" />{" "}
            {isSubAdmin
              ? "My Players' Bonus & Mission Management"
              : "Bonus & Mission Control Engine"}
          </h1>
          <p className="text-sm text-gray-400">
            {isSubAdmin
              ? "Control all bonuses, deposit bonus percentages, daily check-in, and mission rewards for YOUR tagged players. Note: Bonuses claimed by your players are deducted from your Agent Credit Balance."
              : "Manage all platform bonuses, free rewards, and mission pages from one place. Enable, disable, or customize reward amounts anytime."}
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
        >
          {saving ? (
            <>
              <FaSpinner className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <FaSave className="mr-2 h-4 w-4" /> Save Settings
            </>
          )}
        </Button>
      </div>

      <BonusSwitchesAndPercentages
        config={config}
        updateConfig={updateConfig}
      />

      <MissionRewardsAndCheckin config={config} updateConfig={updateConfig} />

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          size="lg"
          className="bg-emerald-600 px-8 font-semibold text-white hover:bg-emerald-500"
        >
          {saving ? (
            <>
              <FaSpinner className="mr-2 h-4 w-4 animate-spin" /> Saving
              Changes...
            </>
          ) : (
            <>
              <FaSave className="mr-2 h-4 w-4" /> Save All Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
