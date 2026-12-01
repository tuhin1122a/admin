import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { getOfficialWalletLogo } from "@/lib/walletLogos";
import { WalletCreateInput, WalletUpdateInput } from "@/type/payment";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  createDepositWalletRecord,
  fetchDepositWalletsForScope,
  resolveWalletTarget,
} from "@/lib/payment/walletQueries";

export const POST = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;
    const body = (await req.json()) as WalletCreateInput;

    const cleanWallets = (body.wallets || [])
      .map((w) => String(w).trim())
      .filter(Boolean);
    if (cleanWallets.length === 0) {
      return NextResponse.json(
        { error: "At least one wallet number is required" },
        { status: 400 }
      );
    }

    const effectiveSubAdminId =
      currentRole === "SUBADMIN"
        ? currentAdminId || null
        : body.subAdminId &&
          body.subAdminId !== "default" &&
          body.subAdminId !== "all"
        ? body.subAdminId
        : null;

    if (effectiveSubAdminId && currentRole === "ADMIN") {
      const targetAgent = await db.admin.findFirst({
        where: { id: effectiveSubAdminId, role: "SUBADMIN" },
        select: { id: true },
      });
      if (!targetAgent) {
        return NextResponse.json(
          { error: "Selected Sub-Admin was not found" },
          { status: 404 }
        );
      }
    }

    const result = await createDepositWalletRecord(
      body,
      cleanWallets,
      effectiveSubAdminId
    );
    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Create payment wallet error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const subAdminIdParam = searchParams.get("subAdminId");
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentAdminId = session?.user?.id;

    const { targetSubAdminId, targetSubAdmin } = await resolveWalletTarget({
      currentRole,
      currentAdminId,
      subAdminIdParam,
      agentCode: searchParams.get("agentCode"),
      userId: searchParams.get("userId"),
    });

    const rawPaymentWallets = await db.paymentWallet.findMany();
    const paymentWallets = rawPaymentWallets.map((pw) => ({
      ...pw,
      walletLogo: getOfficialWalletLogo(pw.walletName, pw.walletLogo),
    }));

    const seenTemplateKeys = new Set<string>();
    const templates = paymentWallets.filter((pw) => {
      const key = `${pw.walletName.trim().toLowerCase()}::${pw.walletType}`;
      if (seenTemplateKeys.has(key)) return false;
      seenTemplateKeys.add(key);
      return true;
    });

    const depositsWallets = await fetchDepositWalletsForScope({
      targetSubAdminId,
      hasSession: Boolean(session?.user),
      currentRole,
      subAdminIdParam,
    });

    const subAdmins =
      currentRole === "ADMIN"
        ? await db.admin.findMany({
            where: { role: "SUBADMIN" },
            select: { id: true, name: true, agentCode: true },
            orderBy: { createdAt: "desc" },
          })
        : undefined;

    const allWallets = depositsWallets.map((dw) => ({
      ...dw,
      paymentWallet: paymentWallets.find((w) => w.id === dw.paymentWalletId),
    }));

    return NextResponse.json(
      {
        data: {
          wallets: allWallets,
          templates,
          targetSubAdmin,
          subAdmins,
          isSubAdminView: currentRole === "SUBADMIN",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch payment wallets error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};

export const PUT = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    const {
      id,
      maxDeposit,
      minDeposit,
      trxType,
      instructions,
      isActive,
      wallets,
      warning,
    } = (await req.json()) as WalletUpdateInput;

    if (
      maxDeposit === undefined ||
      minDeposit === undefined ||
      !trxType ||
      !id
    ) {
      return NextResponse.json({ error: "Invalid input type" }, { status: 400 });
    }

    const dpWallet = await db.depositWallet.findUnique({ where: { id } });
    if (!dpWallet) {
      return NextResponse.json({ error: "Wallet Not Found" }, { status: 404 });
    }
    if (currentRole === "SUBADMIN" && dpWallet.subAdminId !== currentAdminId) {
      return NextResponse.json(
        { error: "Forbidden: cannot modify another account's wallet" },
        { status: 403 }
      );
    }

    const payload: Prisma.DepositWalletUpdateInput = {
      maximumDeposit: maxDeposit,
      minDeposit,
      trxType,
      isActive,
      ...(instructions !== undefined && { instructions }),
      ...(warning !== undefined && { warning }),
      ...(wallets && {
        walletsNumber: wallets.map((w) => String(w).trim()).filter(Boolean),
      }),
    };

    await db.depositWallet.update({ where: { id }, data: payload });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Update payment wallet error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};

export const DELETE = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json(
        { error: "Wallet ID is required" },
        { status: 400 }
      );
    }

    const dpWallet = await db.depositWallet.findUnique({ where: { id } });
    if (!dpWallet) {
      return NextResponse.json({ error: "Wallet Not Found" }, { status: 404 });
    }
    if (currentRole === "SUBADMIN" && dpWallet.subAdminId !== currentAdminId) {
      return NextResponse.json(
        { error: "Forbidden: cannot delete another account's wallet" },
        { status: 403 }
      );
    }

    await db.depositWallet.delete({ where: { id } });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE wallet error:", error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
