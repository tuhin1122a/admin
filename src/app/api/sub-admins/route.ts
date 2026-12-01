import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { adjustSubAgentCredit } from "@/lib/subAgentWallet";
import { fetchFormattedSubAdmins } from "@/lib/subAgent/subAdminQueries";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const currentRole = (session.user as any)?.role;
    const currentId = session.user.id;
    if (currentRole !== "ADMIN" && currentRole !== "SUBADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const subAdmins = await fetchFormattedSubAdmins(currentRole, currentId);

    return NextResponse.json({
      success: true,
      subAdmins,
      isSubAdminView: currentRole === "SUBADMIN",
    });
  } catch (error: any) {
    console.error("Error fetching sub-admins:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch sub-admins" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Super Admin can create new Sub-Admins." },
        { status: 403 }
      );
    }

    const {
      name,
      email,
      password,
      agentCode,
      phone,
      commissionRate = 0,
      initialCredit = 0,
    } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required." },
        { status: 400 }
      );
    }

    const existingEmail = await db.admin.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });
    if (existingEmail) {
      return NextResponse.json(
        { error: "An admin or sub-admin with this email already exists." },
        { status: 400 }
      );
    }

    let finalAgentCode = String(
      agentCode || `AGT${Math.floor(1000 + Math.random() * 9000)}`
    )
      .trim()
      .toUpperCase();

    const existingCode = await db.admin.findUnique({
      where: { agentCode: finalAgentCode },
    });
    if (existingCode) {
      finalAgentCode = `${finalAgentCode}${Math.floor(
        10 + Math.random() * 90
      )}`;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newSubAdmin = await db.admin.create({
      data: {
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        password: hashedPassword,
        role: "SUBADMIN",
        agentCode: finalAgentCode,
        phone: phone ? String(phone).trim() : null,
        commissionRate: Number(commissionRate) || 0,
        isActive: true,
      },
    });

    const startCredit = Number(initialCredit) || 0;
    if (startCredit > 0) {
      await adjustSubAgentCredit({
        subAdminId: newSubAdmin.id,
        type: "ADD",
        amount: startCredit,
        note: "Initial credit balance assigned upon agent creation",
        createdBy:
          (session?.user as any)?.email ||
          (session?.user as any)?.name ||
          "Super Admin",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Sub-Admin agent created successfully!",
      subAdmin: {
        id: newSubAdmin.id,
        name: newSubAdmin.name,
        email: newSubAdmin.email,
        agentCode: newSubAdmin.agentCode,
      },
    });
  } catch (error: any) {
    console.error("Error creating sub-admin:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create sub-admin" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentId = session?.user?.id;

    const { id, name, phone, agentCode, isActive, commissionRate, newPassword } =
      await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Missing sub-admin ID" },
        { status: 400 }
      );
    }

    if (currentRole === "SUBADMIN" && currentId !== id) {
      return NextResponse.json(
        { error: "Unauthorized to edit other agents" },
        { status: 403 }
      );
    }

    const updateData: any = {};
    if (name) updateData.name = String(name).trim();
    if (phone !== undefined) {
      updateData.phone = phone ? String(phone).trim() : null;
    }

    if (currentRole === "ADMIN") {
      if (agentCode) {
        updateData.agentCode = String(agentCode).trim().toUpperCase();
      }
      if (isActive !== undefined) updateData.isActive = Boolean(isActive);
      if (commissionRate !== undefined) {
        updateData.commissionRate = Number(commissionRate);
      }
    }

    if (newPassword && String(newPassword).trim().length >= 6) {
      updateData.password = await bcrypt.hash(String(newPassword).trim(), 10);
    }

    const updated = await db.admin.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Sub-Admin updated successfully",
      subAdmin: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to update sub-admin" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    const currentRole = (session?.user as any)?.role;
    const currentId = session?.user?.id;

    if (currentRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Super Admin access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing sub-admin ID" },
        { status: 400 }
      );
    }

    if (id === currentId) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    await db.user.updateMany({
      where: { subAdminId: id },
      data: { subAdminId: null },
    });
    await db.depositWallet.deleteMany({ where: { subAdminId: id } });
    await db.admin.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Sub-Admin agent deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete sub-admin" },
      { status: 500 }
    );
  }
}
