/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import {
  CustomGgrLedgerEntry,
  KEY_ALLOCATED,
  KEY_LEDGER,
  KEY_PAUSED,
  KEY_PAYMENT_METHODS,
  KEY_RATE,
  KEY_RECHARGE_REQUESTS,
  read9xBajiState,
  upsert9xConfig,
} from "./stateAndKeys";

async function handleReviewRequest(
  body: any,
  current: Awaited<ReturnType<typeof read9xBajiState>>,
  adminName: string
) {
  const requestId = String(body.requestId || "").trim();
  const decision = String(body.decision || "").toUpperCase();
  const rejectReason = String(body.rejectReason || "").trim();

  const requests = [...current.rechargeRequests];
  const idx = requests.findIndex((r: any) => r.id === requestId);
  if (idx < 0) {
    return NextResponse.json(
      { error: "Recharge request not found." },
      { status: 404 }
    );
  }
  if (requests[idx].status !== "PENDING") {
    return NextResponse.json(
      { error: "This request has already been processed." },
      { status: 400 }
    );
  }

  if (decision === "APPROVED") {
    const reqItem = requests[idx];
    const nextAllocated = Number(
      (current.allocatedCredit + Number(reqItem.amount)).toFixed(2)
    );
    requests[idx] = {
      ...reqItem,
      status: "APPROVED",
      reviewedAt: new Date().toISOString(),
      reviewedBy: adminName,
    };
    const newEntry: CustomGgrLedgerEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type: "ADD",
      amount: Number(reqItem.amount),
      note: `Approved 9xBaji GGR Recharge (${reqItem.methodName} • TrxID: ${reqItem.trxId})`,
      createdBy: adminName,
      createdAt: new Date().toISOString(),
    };
    const nextLedger = [newEntry, ...current.ledger].slice(0, 200);

    await Promise.all([
      upsert9xConfig(KEY_ALLOCATED, String(nextAllocated)),
      upsert9xConfig(KEY_LEDGER, JSON.stringify(nextLedger)),
      upsert9xConfig(KEY_RECHARGE_REQUESTS, JSON.stringify(requests)),
    ]);

    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: `Approved ৳${Number(reqItem.amount).toLocaleString()} GGR recharge for 9xBaji!`,
      ...updated,
    });
  }

  if (decision === "REJECTED") {
    requests[idx] = {
      ...requests[idx],
      status: "REJECTED",
      rejectReason: rejectReason || "Invalid TrxID or payment not received",
      reviewedAt: new Date().toISOString(),
      reviewedBy: adminName,
    };
    await upsert9xConfig(KEY_RECHARGE_REQUESTS, JSON.stringify(requests));
    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: "GGR recharge request rejected.",
      ...updated,
    });
  }

  return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
}

export async function handle9xBajiPostAction(body: any, adminName: string) {
  const action = String(body.action || "").toUpperCase();
  const amount = Number(body.amount ?? 0);
  const note = String(body.note || "").trim();
  const current = await read9xBajiState();

  if (action === "TOGGLE_PAUSE") {
    const nextPaused = Boolean(body.isGamesPaused);
    await upsert9xConfig(KEY_PAUSED, String(nextPaused));
    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: nextPaused
        ? "9xBaji game launches have been paused."
        : "9xBaji game launches are now active.",
      ...updated,
    });
  }

  if (action === "SET_RATE") {
    const nextRate = Number(body.ratePercent);
    if (!Number.isFinite(nextRate) || nextRate <= 0 || nextRate > 100) {
      return NextResponse.json(
        { error: "Rate must be between 1% and 100%" },
        { status: 400 }
      );
    }
    await upsert9xConfig(KEY_RATE, String(nextRate));
    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: `9xBaji GGR deduction rate updated to ${nextRate}%`,
      ...updated,
    });
  }

  if (action === "SAVE_METHOD") {
    const methodName = String(body.methodName || "").trim();
    const accountNumber = String(body.accountNumber || "").trim();
    if (!methodName || !accountNumber) {
      return NextResponse.json(
        { error: "Method name and account number are required." },
        { status: 400 }
      );
    }
    const newMethod = {
      id: `PM-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      methodName,
      accountNumber,
      accountType: String(body.accountType || "Personal").trim(),
      instructions: String(body.instructions || "").trim(),
      isActive: body.isActive !== false,
    };
    await upsert9xConfig(
      KEY_PAYMENT_METHODS,
      JSON.stringify([newMethod, ...current.paymentMethods])
    );
    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: `${methodName} (${accountNumber}) added for 9xBaji GGR recharge!`,
      ...updated,
    });
  }

  if (action === "DELETE_METHOD") {
    const id = String(body.id || "").trim();
    const nextMethods = current.paymentMethods.filter((m: any) => m.id !== id);
    await upsert9xConfig(KEY_PAYMENT_METHODS, JSON.stringify(nextMethods));
    const updated = await read9xBajiState();
    return NextResponse.json({
      success: true,
      message: "Payment method removed.",
      ...updated,
    });
  }

  if (action === "REVIEW_REQUEST") {
    return handleReviewRequest(body, current, adminName);
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { error: "Please enter a valid positive amount" },
      { status: 400 }
    );
  }

  let nextAllocated = current.allocatedCredit;
  let entryType: "ADD" | "DEDUCT" | "SET" = "ADD";

  if (action === "ADD") {
    nextAllocated = Number((current.allocatedCredit + amount).toFixed(2));
  } else if (action === "DEDUCT") {
    nextAllocated = Number((current.allocatedCredit - amount).toFixed(2));
    entryType = "DEDUCT";
  } else if (action === "SET_BALANCE") {
    nextAllocated = Number((current.ggrConsumed + amount).toFixed(2));
    entryType = "SET";
  } else {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const newEntry: CustomGgrLedgerEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: entryType,
    amount: Number(amount.toFixed(2)),
    note:
      note ||
      (entryType === "ADD"
        ? `Added ৳${amount} GGR balance from RK444 Master Admin`
        : entryType === "DEDUCT"
        ? `Deducted ৳${amount} GGR balance by RK444 Master Admin`
        : `Set 9xBaji remaining GGR balance to ৳${amount}`),
    createdBy: adminName,
    createdAt: new Date().toISOString(),
  };

  await Promise.all([
    upsert9xConfig(KEY_ALLOCATED, String(nextAllocated)),
    upsert9xConfig(
      KEY_LEDGER,
      JSON.stringify([newEntry, ...current.ledger].slice(0, 200))
    ),
  ]);

  const updated = await read9xBajiState();
  return NextResponse.json({
    success: true,
    message:
      entryType === "ADD"
        ? `Successfully added ৳${amount.toLocaleString()} GGR balance to 9xBaji!`
        : entryType === "DEDUCT"
        ? `Successfully deducted ৳${amount.toLocaleString()} GGR balance from 9xBaji!`
        : `9xBaji remaining GGR balance set to ৳${amount.toLocaleString()}!`,
    ...updated,
  });
}
