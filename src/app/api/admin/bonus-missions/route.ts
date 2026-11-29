import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export interface BonusMissionConfig {
  pageMissionsEnabled: boolean;
  pageRewardCenterEnabled: boolean;
  bonusAppDownloadEnabled: boolean;
  bonusAppDownloadAmount: number;
  luckyWheelEnabled: boolean;

  requireDepositToClaimBonus: boolean;
  minDepositRequiredToClaim: number;

  dailyLoginReward: number;
  dailyLoginEnabled: boolean;
  dailyDeposit500Reward: number;
  dailyDeposit500Enabled: boolean;
  firstDepositBadgeReward: number;
  firstDepositBadgeEnabled: boolean;
  dailyTurnoverReward: number;
  dailyTurnoverEnabled: boolean;
  weeklyDeposit5000Reward: number;
  weeklyDeposit5000Enabled: boolean;
  weeklyInviteReward: number;
  weeklyInviteEnabled: boolean;
  achieveInvite5Reward: number;
  achieveInvite5Enabled: boolean;

  dailyCheckinEnabled: boolean;
  dailyCheckinDay1: number;
  dailyCheckinDay2: number;
  dailyCheckinDay3: number;
  dailyCheckinDay4: number;
  dailyCheckinDay5: number;
  dailyCheckinDay6: number;
  dailyCheckinDay7: number;

  signinDepositBonusPercent: number;
  referralDepositBonusPercent: number;
}

export const DEFAULT_BONUS_MISSION_CONFIG: BonusMissionConfig = {
  pageMissionsEnabled: true,
  pageRewardCenterEnabled: true,
  bonusAppDownloadEnabled: false,
  bonusAppDownloadAmount: 0,
  luckyWheelEnabled: true,

  requireDepositToClaimBonus: true,
  minDepositRequiredToClaim: 100,

  dailyLoginReward: 0,
  dailyLoginEnabled: false,
  dailyDeposit500Reward: 50,
  dailyDeposit500Enabled: true,
  firstDepositBadgeReward: 100,
  firstDepositBadgeEnabled: true,
  dailyTurnoverReward: 60,
  dailyTurnoverEnabled: true,
  weeklyDeposit5000Reward: 300,
  weeklyDeposit5000Enabled: true,
  weeklyInviteReward: 500,
  weeklyInviteEnabled: true,
  achieveInvite5Reward: 600,
  achieveInvite5Enabled: true,

  dailyCheckinEnabled: true,
  dailyCheckinDay1: 10,
  dailyCheckinDay2: 10,
  dailyCheckinDay3: 10,
  dailyCheckinDay4: 10,
  dailyCheckinDay5: 10,
  dailyCheckinDay6: 10,
  dailyCheckinDay7: 50,

  signinDepositBonusPercent: 5,
  referralDepositBonusPercent: 5,
};

const SITE_CONFIG_KEY = "BONUS_MISSION_ENGINE_CONFIG";

function getConfigKeyForSession(role?: string, adminId?: string | null): string {
  if (role === "SUBADMIN" && adminId) {
    return `${SITE_CONFIG_KEY}_SUBADMIN_${adminId}`;
  }
  return SITE_CONFIG_KEY;
}

export async function GET() {
  try {
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentId = session?.user?.id;
    const targetKey = getConfigKeyForSession(currentRole, currentId);

    const [globalEntry, agentEntry, bonusRow] = await Promise.all([
      db.siteConfig.findUnique({ where: { key: SITE_CONFIG_KEY } }),
      targetKey !== SITE_CONFIG_KEY
        ? db.siteConfig.findUnique({ where: { key: targetKey } })
        : Promise.resolve(null),
      db.bonus.findFirst().catch(() => null),
    ]);

    let config: BonusMissionConfig = {
      ...DEFAULT_BONUS_MISSION_CONFIG,
      signinDepositBonusPercent: Number(bonusRow?.signinBonus ?? 5),
      referralDepositBonusPercent: Number(bonusRow?.referralBonus ?? 5),
    };

    if (globalEntry?.value) {
      try {
        config = { ...config, ...JSON.parse(globalEntry.value) };
      } catch {}
    }

    if (agentEntry?.value) {
      try {
        config = { ...config, ...JSON.parse(agentEntry.value) };
      } catch {}
    }

    return NextResponse.json({
      success: true,
      isSubAdmin: currentRole === "SUBADMIN",
      config,
    });
  } catch (error: any) {
    console.error("GET /api/admin/bonus-missions error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load config" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = (session.user as any)?.role;
    const currentId = session.user.id;
    const targetKey = getConfigKeyForSession(currentRole, currentId);

    const body = await req.json();
    const configToSave: BonusMissionConfig = {
      ...DEFAULT_BONUS_MISSION_CONFIG,
      ...body,
    };

    await db.siteConfig.upsert({
      where: { key: targetKey },
      create: {
        key: targetKey,
        value: JSON.stringify(configToSave),
      },
      update: {
        value: JSON.stringify(configToSave),
      },
    });

    // If Super Admin, also sync global Bonus table percentages
    if (currentRole !== "SUBADMIN") {
      const existingBonus = await db.bonus.findFirst().catch(() => null);
      if (existingBonus) {
        await db.bonus
          .update({
            where: { id: existingBonus.id },
            data: {
              signinBonus: Math.round(
                Number(configToSave.signinDepositBonusPercent ?? 5)
              ),
              referralBonus: Math.round(
                Number(configToSave.referralDepositBonusPercent ?? 5)
              ),
            },
          })
          .catch(() => {});
      }
    }

    return NextResponse.json({
      success: true,
      message:
        currentRole === "SUBADMIN"
          ? "Your Players' Bonus & Mission settings updated successfully!"
          : "Bonus & Mission Engine settings updated successfully",
      config: configToSave,
    });
  } catch (error: any) {
    console.error("POST /api/admin/bonus-missions error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to save config" },
      { status: 500 }
    );
  }
}
