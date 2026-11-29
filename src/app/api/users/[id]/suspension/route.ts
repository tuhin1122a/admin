import { auth } from "@/auth";
import { INTERNAL_SERVER_ERROR } from "@/error";
import { db } from "@/lib/db";
import { UserSuspensionInput } from "@/type/user";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export const PUT = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const currentRole = (session.user as any)?.role;
    const currentAdminId = session.user.id;

    if (currentRole === "SUBADMIN") {
      const targetUser = await db.user.findUnique({
        where: { id },
        select: { subAdminId: true },
      });
      if (!targetUser || targetUser.subAdminId !== currentAdminId) {
        return NextResponse.json(
          { error: "Forbidden: You can only manage your own assigned players" },
          { status: 403 }
        );
      }
    }

    const { actionType } = (await req.json()) as UserSuspensionInput;

    const payload: Prisma.UserUpdateInput = {};

    if (actionType == "BAN") {
      payload.isBanned = true;
      // Zero out the wallet balance for the banned user
      await db.wallet.updateMany({
        where: { userId: id },
        data: { balance: 0 },
      });
    } else if (actionType == "UNBAN") {
      payload.isBanned = false;
    } else {
      return NextResponse.json(
        { error: "No valid action type found" },
        { status: 400 }
      );
    }

    await db.user.update({
      where: {
        id,
      },
      data: payload,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: INTERNAL_SERVER_ERROR }, { status: 500 });
  }
};
