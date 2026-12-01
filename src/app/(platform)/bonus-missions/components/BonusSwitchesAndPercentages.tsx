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
import { FaLock, FaMobileAlt } from "react-icons/fa";
import { MdOutlineSavings, MdOutlineSecurity } from "react-icons/md";
import type { BonusMissionConfig } from "@/app/api/admin/bonus-missions/route";

interface BonusSwitchesAndPercentagesProps {
  config: BonusMissionConfig;
  updateConfig: (key: keyof BonusMissionConfig, value: any) => void;
}

export function BonusSwitchesAndPercentages({
  config,
  updateConfig,
}: BonusSwitchesAndPercentagesProps) {
  return (
    <>
      <Card className="border-gray-800 bg-gray-900/80 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-emerald-400">
            <MdOutlineSecurity className="text-xl" /> Master Page &amp; Feature
            Switches
          </CardTitle>
          <CardDescription className="text-gray-400">
            Enable or completely disable specific bonus pages and promotional
            features across the website and mobile app.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <div className="space-y-0.5">
              <Label className="font-semibold text-white">
                Mission Page (/mission)
              </Label>
              <p className="text-xs text-gray-400">
                When disabled, players cannot access or claim rewards from the
                Mission page
              </p>
            </div>
            <Switch
              checked={config.pageMissionsEnabled}
              onCheckedChange={(c) => updateConfig("pageMissionsEnabled", c)}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <div className="space-y-0.5">
              <Label className="font-semibold text-white">
                Reward Center (/rewardCenter)
              </Label>
              <p className="text-xs text-gray-400">
                When disabled, the daily check-in and reward center page is
                turned off
              </p>
            </div>
            <Switch
              checked={config.pageRewardCenterEnabled}
              onCheckedChange={(c) =>
                updateConfig("pageRewardCenterEnabled", c)
              }
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-1.5 font-semibold text-white">
                <FaMobileAlt className="text-blue-400" /> App Download ৳50
                Instant Bonus
              </Label>
              <p className="text-xs text-gray-400">
                Toggle the instant ৳50 free bonus for logging in via the mobile
                app
              </p>
            </div>
            <Switch
              checked={config.bonusAppDownloadEnabled}
              onCheckedChange={(c) =>
                updateConfig("bonusAppDownloadEnabled", c)
              }
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <div className="space-y-0.5">
              <Label className="font-semibold text-white">
                Lucky Wheel System
              </Label>
              <p className="text-xs text-gray-400">
                Enable or disable the daily Lucky Wheel spin feature for players
              </p>
            </div>
            <Switch
              checked={config.luckyWheelEnabled}
              onCheckedChange={(c) => updateConfig("luckyWheelEnabled", c)}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-emerald-900/40 bg-gray-900/80 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-emerald-400">
            <MdOutlineSavings className="text-xl" /> Deposit Bonus Percentages
            (%)
          </CardTitle>
          <CardDescription className="text-gray-400">
            Configure the First Deposit (Sign-in) Bonus % and Referral Deposit
            Bonus % given on player deposits. Set to 0 to disable deposit
            bonuses.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2 rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <Label className="font-semibold text-white">
              First Deposit (Sign-in) Bonus (%)
            </Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={config.signinDepositBonusPercent ?? 5}
              onChange={(e) =>
                updateConfig(
                  "signinDepositBonusPercent",
                  Number(e.target.value) || 0
                )
              }
              className="border-gray-700 bg-gray-900 text-white font-mono"
            />
            <p className="text-xs text-gray-400">
              Extra percentage added to a player&apos;s first approved deposit
              (or when overridden)
            </p>
          </div>

          <div className="space-y-2 rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <Label className="font-semibold text-white">
              Referral Deposit Bonus (%)
            </Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={config.referralDepositBonusPercent ?? 5}
              onChange={(e) =>
                updateConfig(
                  "referralDepositBonusPercent",
                  Number(e.target.value) || 0
                )
              }
              className="border-gray-700 bg-gray-900 text-white font-mono"
            />
            <p className="text-xs text-gray-400">
              Extra percentage added when a player selects Referral Deposit
              Bonus
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-amber-900/40 bg-gray-900/80 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-amber-400">
            <FaLock className="text-lg" /> Anti-Fraud: Deposit Requirement for
            Bonuses
          </CardTitle>
          <CardDescription className="text-gray-400">
            Require players to have a verified real deposit before claiming free
            bonuses or mission rewards.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <div className="space-y-0.5">
              <Label className="font-semibold text-white">
                Require Real Deposit Before Claiming
              </Label>
              <p className="text-xs text-gray-400">
                When enabled, users without an approved deposit cannot claim
                free bonuses or mission rewards
              </p>
            </div>
            <Switch
              checked={config.requireDepositToClaimBonus}
              onCheckedChange={(c) =>
                updateConfig("requireDepositToClaimBonus", c)
              }
            />
          </div>

          <div className="space-y-2 rounded-lg border border-gray-800 bg-gray-950/60 p-4">
            <Label className="font-semibold text-white">
              Minimum Deposit Amount to Unlock Rewards (৳)
            </Label>
            <Input
              type="number"
              min={0}
              value={config.minDepositRequiredToClaim}
              onChange={(e) =>
                updateConfig(
                  "minDepositRequiredToClaim",
                  Number(e.target.value) || 0
                )
              }
              className="border-gray-700 bg-gray-900 text-white"
            />
            <p className="text-xs text-gray-400">
              Minimum total approved deposit required on the player account to
              unlock reward claims
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
