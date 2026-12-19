import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const amountInRupees = Number(body.amount);
    const passType = String(body.passType || "All-Access Nevermore Crest");

    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return NextResponse.json({ error: "Invalid payment amount" }, { status: 400 });
    }

    const amountPaise = Math.round(amountInRupees * 100);
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    // If Razorpay API keys are configured, create a real Razorpay order
    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: `ignitia_${Date.now()}`,
          notes: { passType },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return NextResponse.json(
          { error: "Razorpay order creation failed", details: errText },
          { status: 502 }
        );
      }

      const order = await rzpRes.json();
      return NextResponse.json({
        mode: "razorpay",
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId,
      });
    }

    // Demo Mode fallback when Razorpay API keys are not yet added
    return NextResponse.json({
      mode: "demo",
      orderId: `order_demo_${Date.now()}`,
      amount: amountPaise,
      currency: "INR",
      keyId: "rzp_test_demo",
    });
  } catch {
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 });
  }
}
