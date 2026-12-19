"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { CheckCircle2, CreditCard, Database } from "lucide-react";
import { RazorpayDemoModal } from "@/components/RazorpayDemoModal";
import { saveRegistration } from "@/lib/db";

const PASS_PRICES: Record<string, number> = {
  "All-Access Nevermore Crest": 799,
  "Midnight Hackathon Pass": 499,
  "The Rave'n Ball Pass": 599,
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RegisterPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [passType, setPassType] = useState("All-Access Nevermore Crest");
  const [ignitiaId, setIgnitiaId] = useState("");
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [orderInfo, setOrderInfo] = useState<{ orderId: string; amountRupees: number } | null>(null);
  const [paymentReceipt, setPaymentReceipt] = useState<{ orderId: string; paymentId: string } | null>(null);
  const [dbSaved, setDbSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedPrice = PASS_PRICES[passType] ?? 799;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !college.trim()) return;
    setErrorMsg(null);
    setCreatingOrder(true);
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: selectedPrice,
          passType,
          customer: { name, email, college },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.orderId) {
        setErrorMsg(data.error || "Could not initialize payment order.");
        return;
      }

      // If live/test Razorpay API keys are configured, launch the official Razorpay Checkout
      if (data.mode === "razorpay" && data.keyId) {
        const loaded = await loadRazorpayCheckoutScript();
        if (!loaded || !window.Razorpay) {
          setErrorMsg("Failed to load Razorpay Checkout SDK.");
          return;
        }
        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency || "INR",
          name: "IGNITIA'27 — PSIT",
          description: passType,
          order_id: data.orderId,
          prefill: { name, email },
          theme: { color: "#072654" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const vRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "razorpay",
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok && vData.verified) {
              const newId = `NVM-27-${Math.floor(1000 + Math.random() * 9000)}`;
              setPaymentReceipt({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
              });
              setIgnitiaId(newId);
              setSubmitted(true);
              const dbRes = await saveRegistration({
                ignitiaId: newId,
                name,
                email,
                college,
                passType,
                amountRupees: selectedPrice,
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                paymentMode: "razorpay",
                createdAt: new Date().toISOString(),
              });
              setDbSaved(dbRes.saved);
            } else {
              setErrorMsg(vData.error || "Payment signature verification failed.");
            }
          },
        });
        rzp.open();
        return;
      }

      setOrderInfo({ orderId: data.orderId, amountRupees: selectedPrice });
    } catch {
      setErrorMsg("Network error creating payment order.");
    } finally {
      setCreatingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050508] text-[#f4efe6] relative overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(147,51,234,0.25), transparent 50%), radial-gradient(circle at 80% 80%, rgba(225,29,72,0.16), transparent 50%)",
        }}
      />
      <Navbar />

      <main className="relative z-10 max-w-xl mx-auto px-6 pt-32 pb-24">
        <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.28em] text-[#a855f7] uppercase">
          CREST &amp; PASS • IGNITIA&apos;27
        </div>
        <h1 className="font-[family-name:var(--font-cinzel)] text-3xl sm:text-5xl font-black tracking-[0.1em] text-[#f4efe6] mt-3">
          REGISTER
        </h1>

        {submitted ? (
          <div className="mt-10 rounded-2xl bg-[#0b0912]/90 border border-[#a855f7]/45 p-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#a855f7] mx-auto mb-4" />
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6]">
              NEVERMORE CREST ISSUED
            </h2>
            <p className="text-white/70 text-sm mt-2">
              The gates are open for <span className="text-white font-semibold">{name}</span>.
            </p>
            <div className="my-6 py-4 px-6 rounded-xl bg-black/50 border border-white/10 font-[family-name:var(--font-jetbrains-mono)]">
              <div className="text-[10px] tracking-[0.24em] text-white/50">YOUR IGNITIA ID</div>
              <div className="text-2xl font-bold tracking-[0.18em] text-[#c084fc] mt-1">
                {ignitiaId}
              </div>
              <div className="text-xs text-white/60 mt-1">{passType}</div>
              {paymentReceipt && (
                <div className="mt-3 pt-3 border-t border-white/10 text-[11px] text-emerald-300 space-y-1">
                  <div>PAYMENT VERIFIED (DEMO) • ₹{selectedPrice}</div>
                  <div className="text-white/50">Payment ID: {paymentReceipt.paymentId}</div>
                  {dbSaved && (
                    <div className="inline-flex items-center gap-1.5 text-purple-300 pt-1">
                      <Database className="w-3.5 h-3.5" />
                      <span>Synced to Firebase Database</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-xs uppercase tracking-[0.18em]"
            >
              Explore Portals
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl bg-[#0b0912]/85 border border-white/10 p-6 sm:p-8 space-y-5"
          >
            <div>
              <label className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wednesday Addams"
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-white/30 focus:outline-none focus:border-[#a855f7]"
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2">
                College Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@nevermore.edu"
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-white/30 focus:outline-none focus:border-[#a855f7]"
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2">
                Institute / Academy
              </label>
              <input
                type="text"
                required
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="Nevermore Academy"
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-white/30 focus:outline-none focus:border-[#a855f7]"
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2">
                Crest Tier
              </label>
              <select
                value={passType}
                onChange={(e) => setPassType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white focus:outline-none focus:border-[#a855f7]"
              >
                <option value="All-Access Nevermore Crest">All-Access Nevermore Crest (₹799)</option>
                <option value="Midnight Hackathon Pass">Midnight Hackathon Pass (₹499)</option>
                <option value="The Rave'n Ball Pass">The Rave&apos;n Ball Pass (₹599)</option>
              </select>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-4 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={creatingOrder}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:brightness-110 transition disabled:opacity-60"
            >
              <CreditCard className="w-4 h-4" />
              <span>
                {creatingOrder ? "Initializing Gateway..." : `Proceed to Pay ₹${selectedPrice} (Demo)`}
              </span>
            </button>
          </form>
        )}
      </main>

      {orderInfo && (
        <RazorpayDemoModal
          orderId={orderInfo.orderId}
          amountRupees={orderInfo.amountRupees}
          passType={passType}
          customerName={name}
          customerEmail={email}
          onSuccess={async (receipt) => {
            const newId = `NVM-27-${Math.floor(1000 + Math.random() * 9000)}`;
            setPaymentReceipt(receipt);
            setOrderInfo(null);
            setIgnitiaId(newId);
            setSubmitted(true);
            const dbRes = await saveRegistration({
              ignitiaId: newId,
              name,
              email,
              college,
              passType,
              amountRupees: selectedPrice,
              orderId: receipt.orderId,
              paymentId: receipt.paymentId,
              paymentMode: "demo",
              createdAt: new Date().toISOString(),
            });
            setDbSaved(dbRes.saved);
          }}
          onClose={() => setOrderInfo(null)}
        />
      )}
    </div>
  );
}
