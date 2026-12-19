import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const orderId = String(body.orderId || "");
    const paymentId = String(body.paymentId || "");
    const signature = String(body.signature || "");
    const mode = String(body.mode || "demo");

    if (!orderId || !paymentId) {
      return NextResponse.json({ verified: false, error: "Missing orderId or paymentId" }, { status: 400 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (mode === "razorpay" && keySecret) {
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      if (expected !== signature) {
        return NextResponse.json({ verified: false, error: "Invalid payment signature" }, { status: 400 });
      }
      return NextResponse.json({ verified: true, mode: "razorpay", orderId, paymentId });
    }

    // Demo verification
    if (!orderId.startsWith("order_demo_") || !paymentId.startsWith("pay_demo_")) {
      return NextResponse.json({ verified: false, error: "Invalid demo payment tokens" }, { status: 400 });
    }

    return NextResponse.json({ verified: true, mode: "demo", orderId, paymentId });
  } catch {
    return NextResponse.json({ verified: false, error: "Verification failed" }, { status: 500 });
  }
}
