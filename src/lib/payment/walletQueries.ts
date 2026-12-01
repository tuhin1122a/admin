import { db } from "@/lib/db";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { WalletCreateInput } from "@/type/payment";

export async function resolveWalletTarget(params: {
  currentRole?: string;
  currentAdminId?: string;
  subAdminIdParam?: string | null;
  agentCode?: string | null;
  userId?: string | null;
}) {
  const { currentRole, currentAdminId, subAdminIdParam, agentCode, userId } =
    params;
  let targetSubAdminId: string | null = null;
  let targetSubAdmin: {
    id: string;
    name: string;
    agentCode: string | null;
    email: string;
  } | null = null;

  if (currentRole === "SUBADMIN") {
    targetSubAdminId = currentAdminId || null;
    if (targetSubAdminId) {
      targetSubAdmin = await db.admin.findUnique({
        where: { id: targetSubAdminId },
        select: { id: true, name: true, agentCode: true, email: true },
      });
    }
  } else if (
    subAdminIdParam &&
    subAdminIdParam !== "default" &&
    subAdminIdParam !== "all"
  ) {
    targetSubAdminId = subAdminIdParam;
    targetSubAdmin = await db.admin.findUnique({
      where: { id: subAdminIdParam },
      select: { id: true, name: true, agentCode: true, email: true },
    });
  } else if (agentCode) {
    const agent = await db.admin.findFirst({
      where: {
        role: "SUBADMIN",
        isActive: true,
        agentCode: { equals: agentCode.trim(), mode: "insensitive" },
      },
      select: { id: true, name: true, agentCode: true, email: true },
    });
    if (agent) {
      targetSubAdminId = agent.id;
      targetSubAdmin = agent;
    }
  } else if (userId) {
    const user = await db.user.findFirst({
      where: {
        OR: [{ id: userId }, { playerId: userId }, { phone: userId }],
      },
      select: { subAdminId: true },
    });
    if (user?.subAdminId) targetSubAdminId = user.subAdminId;
  }

  return { targetSubAdminId, targetSubAdmin };
}

export async function fetchDepositWalletsForScope(params: {
  targetSubAdminId: string | null;
  hasSession: boolean;
  currentRole?: string;
  subAdminIdParam?: string | null;
}) {
  const { targetSubAdminId, hasSession, currentRole, subAdminIdParam } = params;

  if (targetSubAdminId) {
    const agentWallets = await db.depositWallet.findMany({
      where: { subAdminId: targetSubAdminId },
      include: {
        subAdmin: { select: { id: true, name: true, agentCode: true } },
      },
    });
    if (!hasSession) {
      const configuredActive = agentWallets.filter(
        (w) =>
          w.isActive &&
          Array.isArray(w.walletsNumber) &&
          w.walletsNumber.some((n: string) => String(n).trim().length > 0)
      );
      if (configuredActive.length === 0) {
        return db.depositWallet.findMany({
          where: { subAdminId: null, isActive: true },
        });
      }
      return configuredActive;
    }
    return agentWallets;
  }

  if (currentRole === "ADMIN") {
    return db.depositWallet.findMany({
      where: subAdminIdParam === "all" ? {} : { subAdminId: null },
      include: {
        subAdmin: { select: { id: true, name: true, agentCode: true } },
      },
    });
  }

  return db.depositWallet.findMany({
    where: { subAdminId: null, isActive: true },
  });
}

export async function createDepositWalletRecord(
  body: WalletCreateInput,
  cleanWallets: string[],
  effectiveSubAdminId: string | null
) {
  const {
    paymentWalletId,
    walletLogo,
    walletName,
    walletType,
    isActive,
    minDeposit,
    maxDeposit,
    trxType,
    instructions,
    warning,
  } = body;

  let resolvedPaymentWallet = paymentWalletId
    ? await db.paymentWallet.findUnique({ where: { id: paymentWalletId } })
    : null;

  if (!resolvedPaymentWallet && walletName) {
    resolvedPaymentWallet = await db.paymentWallet.findFirst({
      where: {
        walletName: { equals: walletName.trim(), mode: "insensitive" },
        walletType,
      },
    });
  }

  const existingMatching = await db.paymentWallet.findMany({
    where: {
      walletName: {
        equals: (resolvedPaymentWallet?.walletName || walletName).trim(),
        mode: "insensitive",
      },
      walletType: resolvedPaymentWallet?.walletType || walletType,
    },
    select: { id: true },
  });

  const existingWalletsId = existingMatching.map((w) => w.id);
  if (existingWalletsId.length > 0) {
    const duplicate = await db.depositWallet.findMany({
      where: {
        paymentWalletId: { in: existingWalletsId },
        walletsNumber: { hasSome: cleanWallets },
        subAdminId: effectiveSubAdminId,
      },
    });
    if (duplicate.length > 0) {
      return {
        error:
          "Wallet Number already exists for this payment method under this account",
        status: 400,
      };
    }
  }

  if (!resolvedPaymentWallet) {
    resolvedPaymentWallet = await db.paymentWallet.create({
      data: {
        walletLogo: getOfficialWalletLogo(walletName, walletLogo),
        walletName: walletName.trim(),
        walletType: walletType || "EWALLET",
      },
    });
  }

  const parsedMin = Number(minDeposit);
  const parsedMax = Number(maxDeposit);
  const safeMin = Number.isFinite(parsedMin) && parsedMin > 0 ? parsedMin : 100;
  const safeMax =
    Number.isFinite(parsedMax) && parsedMax >= safeMin ? parsedMax : 25000;

  await db.depositWallet.create({
    data: {
      paymentWalletId: resolvedPaymentWallet.id,
      walletsNumber: cleanWallets,
      instructions: instructions?.trim() || "",
      warning: warning?.trim() || "",
      trxType: trxType?.trim() || "send-money",
      minDeposit: safeMin,
      maximumDeposit: safeMax,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      subAdminId: effectiveSubAdminId,
    },
  });

  return { error: null, status: 201 };
}
