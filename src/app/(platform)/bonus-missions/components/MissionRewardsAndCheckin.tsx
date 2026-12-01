import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FaCalendarCheck, FaCoins } from "react-icons/fa";
import type { BonusMissionConfig } from "@/app/api/admin/bonus-missions/route";

interface MissionItem {
  title: string;
  description: string;
  rewardKey: keyof BonusMissionConfig;
  enabledKey: keyof BonusMissionConfig;
  showDisabledBadge?: boolean;
}

const MISSION_ITEMS: MissionItem[] = [
  {
    title: "Daily Login Reward",
    description:
      "Free reward granted just for logging in. Keep disabled to prevent no-deposit free cash claims.",
    rewardKey: "dailyLoginReward",
    enabledKey: "dailyLoginEnabled",
    showDisabledBadge: true,
  },
  {
    title: "Daily First Deposit (৳500+)",
    description:
      "Extra cashback bonus when a player deposits at least ৳500 in a day",
    rewardKey: "dailyDeposit500Reward",
    enabledKey: "dailyDeposit500Enabled",
  },
  {
    title: "First Depositor Badge (First Ever Deposit)",
    description:
      "One-time achievement reward for completing the first approved deposit",
    rewardKey: "firstDepositBadgeReward",
    enabledKey: "firstDepositBadgeEnabled",
  },
  {
    title: "Turnover Sprint (৳1,000 Daily Bet)",
    description:
      "Reward for completing ৳1,000 in game betting turnover within a day",
    rewardKey: "dailyTurnoverReward",
    enabledKey: "dailyTurnoverEnabled",
  },
  {
    title: "Weekly Deposit Rush (৳5,000 Deposit)",
    description:
      "Weekly milestone reward for reaching ৳5,000 in total approved deposits",
    rewardKey: "weeklyDeposit5000Reward",
    enabledKey: "weeklyDeposit5000Enabled",
  },
  {
    title: "Invite Champion (Invite 2 Friends)",
    description: "Reward for inviting 2 new players via referral link",
    rewardKey: "weeklyInviteReward",
    enabledKey: "weeklyInviteEnabled",
  },
];

interface MissionRewardsAndCheckinProps {
  config: BonusMissionConfig;
  updateConfig: (key: keyof BonusMissionConfig, value: any) => void;
}

export function MissionRewardsAndCheckin({
  config,
  updateConfig,
}: MissionRewardsAndCheckinProps) {
  return (
    <>
      <Card className="border-gray-800 bg-gray-900/80 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-emerald-400">
            <FaCoins className="text-lg" /> Mission Rewards Settings &amp;
            Amounts
          </CardTitle>
          <CardDescription className="text-gray-400">
            Configure the reward amount and active status for each individual
            mission.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {MISSION_ITEMS.map((item) => {
            const isEnabled = Boolean(config[item.enabledKey]);
            return (
              <div
                key={item.rewardKey}
                className="flex flex-col justify-between gap-4 rounded-lg border border-gray-800 bg-gray-950/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">
                      {item.title}
                    </span>
                    {item.showDisabledBadge && !isEnabled && (
                      <span className="rounded bg-rose-950/60 px-2 py-0.5 text-[10px] font-medium text-rose-400">
                        DISABLED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-28">
                    <Label className="text-[10px] text-gray-400">
                      Reward (৳)
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      value={config[item.rewardKey] as number}
                      onChange={(e) =>
                        updateConfig(
                          item.rewardKey,
                          Number(e.target.value) || 0
                        )
                      }
                      className="border-gray-700 bg-gray-900 text-white"
                    />
                  </div>
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={(c) => updateConfig(item.enabledKey, c)}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="border-gray-800 bg-gray-900/80 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg text-emerald-400">
                <FaCalendarCheck className="text-lg" /> Daily Check-in (7-Day
                Reward Calendar)
              </CardTitle>
              <CardDescription className="text-gray-400">
                Configure the daily check-in reward amounts from Day 1 through
                Day 7.
              </CardDescription>
            </div>
            <Switch
              checked={config.dailyCheckinEnabled}
              onCheckedChange={(c) => updateConfig("dailyCheckinEnabled", c)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const key = `dailyCheckinDay${day}` as keyof BonusMissionConfig;
              return (
                <div
                  key={day}
                  className="rounded-lg border border-gray-800 bg-gray-950/60 p-3 text-center"
                >
                  <span className="text-xs font-semibold text-gray-400">
                    Day {day}
                  </span>
                  <div className="mt-2">
                    <Input
                      type="number"
                      min={0}
                      value={config[key] as number}
                      onChange={(e) =>
                        updateConfig(key, Number(e.target.value) || 0)
                      }
                      className="border-gray-700 bg-gray-900 text-center font-bold text-white"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
