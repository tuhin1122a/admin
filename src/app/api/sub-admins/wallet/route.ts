/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  adjustSubAgentCredit,
  AgentBalancePackage,
  AgentPaymentMethod,
  AgentTopupRequest,
  getAllAgentTopupRequests,
  getMasterAgentPaymentConfig,
  getSubAgentBalanceSummary,
  saveAllAgentTopupRequests,
  saveMasterAgentPaymentConfig,
} from "@/lib/subAgentWallet";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentRole = (session.user as any)?.role;
    const currentId = session.user.id;
    const { searchParams } = new URL(req.url);
    const targetSubAdminId = searchParams.get("subAdminId");

    const [{ paymentMethods, packages }, allRequests] = await Promise.all([
      getMasterAgentPaymentConfig(),
      getAllAgentTopupRequests(),
    ]);

    if (currentRole === "SUBADMIN" && currentId) {
      const balanceSummary = await getSubAgentBalanceSummary(currentId);
      const myRequests = allRequests.filter((r) => r.subAdminId === currentId);
      const activeMethods = paymentMethods.filter((m) => m.isActive);

      return NextResponse.json({
        success: true,
        isSubAdmin: true,
        balanceSummary,
        paymentMethods: activeMethods,
        packages,
        topupRequests: myRequests,
      });
    }

    // Super Admin view
    let selectedBalanceSummary = null;
    if (targetSubAdminId) {
      selectedBalanceSummary = await getSubAgentBalanceSummary(targetSubAdminId);
    }

    const pendingCount = allRequests.filter((r) => r.status === "PENDING").length;

    return NextResponse.json({
      success: true,
      isSubAdmin: false,
      paymentMethods,
      packages,
      topupRequests: allRequests,
      pendingCount,
      selectedBalanceSummary,
    });
  } catch (error: any) {
    console.error("[Sub-Agent Wallet GET Error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to load wallet data" },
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
    const currentId = session.user.id!;
    const adminName =
      (session.user as any)?.email || (session.user as any)?.name || "Admin";

    const body = await req.json();
    const action = String(body.action || "").toUpperCase();

    // 1. Sub-Agent submits a Buy Balance / Top-Up Request
    if (action === "SUBMIT_TOPUP_REQUEST") {
      const payAmount = Number(body.payAmount ?? 0);
      const creditAmount = Number(body.creditAmount ?? 0);
      const paymentMethod = String(body.paymentMethod || "").trim();
      const receiverNumber = String(body.receiverNumber || "").trim();
      const senderNumber = String(body.senderNumber || "").trim();
      const trxId = String(body.trxId || "").trim().toUpperCase();
      const note = String(body.note || "").trim();

      if (payAmount <= 0 || creditAmount <= 0) {
        return NextResponse.json(
          { error: "Please select a valid package or enter a valid amount" },
          { status: 400 }
        );
      }
      if (!paymentMethod || !receiverNumber || !senderNumber || !trxId) {
        return NextResponse.json(
          {
            error:
              "Payment method, sender number, receiver number, and TrxID are required",
          },
          { status: 400 }
        );
      }

      const allRequests = await getAllAgentTopupRequests();
      const duplicate = allRequests.find(
        (r) =>
          r.trxId.toUpperCase() === trxId &&
          (r.status === "APPROVED" || r.status === "PENDING")
      );
      if (duplicate) {
        return NextResponse.json(
          { error: `This Transaction ID (${trxId}) has already been submitted.` },
          { status: 400 }
        );
      }

      const subAdmin = await db.admin.findUnique({ where: { id: currentId } });
      if (!subAdmin) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
      }

      const newReq: AgentTopupRequest = {
        id: `REQ-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        subAdminId: subAdmin.id,
        subAdminName: subAdmin.name,
        subAdminEmail: subAdmin.email,
        agentCode: subAdmin.agentCode || `AGT${subAdmin.id.slice(-4).toUpperCase()}`,
        payAmount,
        creditAmount,
        paymentMethod,
        receiverNumber,
        senderNumber,
        trxId,
        note,
        status: "PENDING",
        createdAt: new Date().toISOString(),
      };

      await saveAllAgentTopupRequests([newReq, ...allRequests]);

      return NextResponse.json({
        success: true,
        message: `Top-up request for ৳${creditAmount.toLocaleString()} submitted! Waiting for Super Admin approval.`,
        request: newReq,
      });
    }

    // All remaining actions require Super Admin (ADMIN)
    if (currentRole !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Super Admin can perform this action" },
        { status: 403 }
      );
    }

    // 2. Super Admin Approves or Rejects a Sub-Agent Top-Up Request
    if (action === "PROCESS_TOPUP_REQUEST") {
      const requestId = String(body.requestId || "").trim();
      const decision = String(body.decision || "").toUpperCase(); // APPROVE | REJECT
      const customCreditAmount = body.creditAmount
        ? Number(body.creditAmount)
        : undefined;

      const allRequests = await getAllAgentTopupRequests();
      const idx = allRequests.findIndex((r) => r.id === requestId);
      if (idx === -1) {
        return NextResponse.json(
          { error: "Top-up request not found" },
          { status: 404 }
        );
      }

      const target = allRequests[idx];
      if (target.status !== "PENDING") {
        return NextResponse.json(
          { error: "This request has already been processed" },
          { status: 400 }
        );
      }

      if (decision === "APPROVE") {
        const finalCredit =
          customCreditAmount && customCreditAmount > 0
            ? customCreditAmount
            : target.creditAmount;

        await adjustSubAgentCredit({
          subAdminId: target.subAdminId,
          type: "TOPUP_APPROVED",
          amount: finalCredit,
          paidCashAmount: target.payAmount,
          note: `Top-up Approved (${target.paymentMethod} TrxID: ${target.trxId}, Paid: ৳${target.payAmount} → Credited: ৳${finalCredit})`,
          createdBy: adminName,
        });

        allRequests[idx] = {
          ...target,
          creditAmount: finalCredit,
          status: "APPROVED",
          processedAt: new Date().toISOString(),
          processedBy: adminName,
        };
        await saveAllAgentTopupRequests(allRequests);

        return NextResponse.json({
          success: true,
          message: `Approved! ৳${finalCredit.toLocaleString()} added to ${target.subAdminName}'s balance.`,
        });
      } else {
        allRequests[idx] = {
          ...target,
          status: "REJECTED",
          processedAt: new Date().toISOString(),
          processedBy: adminName,
        };
        await saveAllAgentTopupRequests(allRequests);

        return NextResponse.json({
          success: true,
          message: `Top-up request from ${target.subAdminName} rejected.`,
        });
      }
    }

    // 3. Super Admin directly Adds or Deducts Sub-Agent Credit Balance
    if (action === "DIRECT_ADJUST_CREDIT") {
      const subAdminId = String(body.subAdminId || "").trim();
      const adjustType =
        String(body.adjustType || "ADD").toUpperCase() === "DEDUCT"
          ? "DEDUCT"
          : "ADD";
      const creditAmount = Number(body.creditAmount ?? 0);
      const paidCashAmount = Number(body.paidCashAmount ?? 0);
      const note = String(body.note || "").trim();

      if (!subAdminId || !Number.isFinite(creditAmount) || creditAmount <= 0) {
        return NextResponse.json(
          { error: "Valid Sub-Agent and credit amount are required" },
          { status: 400 }
        );
      }

      const updatedSummary = await adjustSubAgentCredit({
        subAdminId,
        type: adjustType,
        amount: creditAmount,
        paidCashAmount: paidCashAmount > 0 ? paidCashAmount : undefined,
        note:
          note ||
          (adjustType === "ADD"
            ? `Super Admin added ৳${creditAmount.toLocaleString()} balance${
                paidCashAmount > 0 ? ` (Paid ৳${paidCashAmount.toLocaleString()})` : ""
              }`
            : `Super Admin deducted ৳${creditAmount.toLocaleString()} balance`),
        createdBy: adminName,
      });

      return NextResponse.json({
        success: true,
        message:
          adjustType === "ADD"
            ? `Added ৳${creditAmount.toLocaleString()} to agent balance!`
            : `Deducted ৳${creditAmount.toLocaleString()} from agent balance!`,
        balanceSummary: updatedSummary,
      });
    }

    // 4. Super Admin saves Master Payment Numbers & Balance Packages for all Sub-Agents
    if (action === "SAVE_MASTER_CONFIG") {
      const paymentMethods: AgentPaymentMethod[] | undefined = Array.isArray(
        body.paymentMethods
      )
        ? body.paymentMethods
        : undefined;
      const packages: AgentBalancePackage[] | undefined = Array.isArray(
        body.packages
      )
        ? body.packages
        : undefined;

      await saveMasterAgentPaymentConfig({ paymentMethods, packages });
      const fresh = await getMasterAgentPaymentConfig();

      return NextResponse.json({
        success: true,
        message: "Sub-Agent payment numbers and packages saved!",
        ...fresh,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("[Sub-Agent Wallet POST Error]:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Operation failed" },
      { status: 500 }
    );
  }
}
