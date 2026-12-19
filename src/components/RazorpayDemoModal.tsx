"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";

interface RazorpayDemoModalProps {
  orderId: string;
  amountRupees: number;
  passType: string;
  customerName: string;
  customerEmail: string;
  onSuccess: (result: { orderId: string; paymentId: string }) => void;
  onClose: () => void;
}

type PayMethod = "upi" | "card" | "netbanking" | "wallet";

export function RazorpayDemoModal({
  orderId,
  amountRupees,
  passType,
  customerName,
  customerEmail,
  onSuccess,
  onClose,
}: RazorpayDemoModalProps) {
  const [method, setMethod] = useState<PayMethod>("upi");
  const [processing, setProcessing] = useState(false);
  const [failedMsg, setFailedMsg] = useState<string | null>(null);
  const [upiId, setUpiId] = useState("nevermore@okaxis");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [selectedWallet, setSelectedWallet] = useState("PhonePe");

  const handleDemoPay = async () => {
    setFailedMsg(null);
    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 850));
      const paymentId = `pay_demo_${Math.random().toString(36).slice(2, 10)}`;
      const res = await fetch("/api/payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "demo",
          orderId,
          paymentId,
          signature: "demo_signature",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setFailedMsg(data.error || "Demo verification failed.");
        setProcessing(false);
        return;
      }
      onSuccess({ orderId, paymentId });
    } catch {
      setFailedMsg("Network error while verifying demo payment.");
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white text-slate-900 overflow-hidden shadow-2xl border border-slate-200">
        {/* Authentic Razorpay Top Header */}
        <div className="bg-[#072654] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1e40af] border border-blue-300/30 flex items-center justify-center font-bold text-lg tracking-wider">
              IG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base">IGNITIA&apos;27 • PSIT</span>
                <span className="px-2 py-0.5 rounded bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-semibold uppercase tracking-wide">
                  Razorpay Trusted
                </span>
              </div>
              <div className="text-xs text-blue-100/80 mt-0.5">{passType}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-blue-200">
                Total Amount
              </div>
              <div className="text-xl font-bold">₹{amountRupees}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Split Layout: Left Payment Options + Right Active Method */}
        <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] min-h-[380px]">
          {/* Left Sidebar: Payment Options */}
          <div className="bg-slate-50 border-b sm:border-b-0 sm:border-r border-slate-200 p-3 space-y-1.5">
            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Payment Options
            </div>
            {[
              { id: "upi" as const, label: "UPI / QR", sub: "GPay, PhonePe, Paytm", icon: QrCode },
              { id: "card" as const, label: "Cards", sub: "Visa, Mastercard, RuPay", icon: CreditCard },
              { id: "netbanking" as const, label: "Netbanking", sub: "All Indian banks", icon: Building2 },
              { id: "wallet" as const, label: "Wallet", sub: "PhonePe, Amazon Pay", icon: Wallet },
            ].map(({ id, label, sub, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-2.5 transition ${
                  method === id
                    ? "bg-white border border-blue-600/40 shadow-sm text-blue-700"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${method === id ? "text-blue-600" : "text-slate-500"}`} />
                <div>
                  <div className="text-xs font-semibold">{label}</div>
                  <div className="text-[10px] text-slate-500">{sub}</div>
                </div>
              </button>
            ))}

            <div className="pt-3 px-2 border-t border-slate-200 mt-3 text-[10px] text-slate-500 space-y-0.5">
              <div className="truncate font-medium text-slate-700">{customerName}</div>
              <div className="truncate">{customerEmail}</div>
              <div className="truncate font-mono text-[9px] text-slate-400">{orderId}</div>
            </div>
          </div>

          {/* Right Panel: Selected Payment Method */}
          <div className="p-5 flex flex-col justify-between bg-white">
            <div className="space-y-4">
              {method === "upi" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-800">UPI / QR Payment</div>
                    <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      Instant
                    </span>
                  </div>

                  {/* QR Code Box */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-4">
                    <div className="w-24 h-24 shrink-0 bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-center">
                      {/* Crisp SVG Demo QR Matrix */}
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <rect width="100" height="100" fill="#fff" />
                        <rect x="6" y="6" width="26" height="26" fill="none" stroke="#0f172a" strokeWidth="6" />
                        <rect x="14" y="14" width="10" height="10" fill="#0f172a" />
                        <rect x="68" y="6" width="26" height="26" fill="none" stroke="#0f172a" strokeWidth="6" />
                        <rect x="76" y="14" width="10" height="10" fill="#0f172a" />
                        <rect x="6" y="68" width="26" height="26" fill="none" stroke="#0f172a" strokeWidth="6" />
                        <rect x="14" y="76" width="10" height="10" fill="#0f172a" />
                        <path
                          d="M42 10h8v8h-8zM54 14h6v10h-6zM42 26h12v6H42zM10 42h14v6H10zM30 42h10v14H30zM46 42h14v8H46zM66 42h8v14h-8zM80 42h12v8H80zM44 58h12v10H44zM62 62h16v8H62zM84 58h8v16h-8zM42 74h10v16H42zM58 76h12v14H58zM76 80h16v10H76z"
                          fill="#0f172a"
                        />
                      </svg>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-slate-800">
                        Scan QR with any UPI App
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Google Pay, PhonePe, Paytm, BHIM
                      </div>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleDemoPay}
                        className="mt-1 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition disabled:opacity-60"
                      >
                        {processing ? "Verifying QR..." : `Simulate QR Scan (Pay ₹${amountRupees})`}
                      </button>
                    </div>
                  </div>

                  {/* Or UPI ID */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Or Pay via UPI ID / Mobile Number
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="username@okaxis"
                          className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-blue-600"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleDemoPay}
                        className="px-4 py-2 rounded-lg bg-[#072654] hover:bg-[#0b3575] text-white text-xs font-semibold transition disabled:opacity-60"
                      >
                        Verify &amp; Pay
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {method === "card" && (
                <div className="space-y-3">
                  <div className="text-sm font-bold text-slate-800">Add Card Details (Demo)</div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      defaultValue="4111 1111 1111 1111"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        defaultValue="12/29"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        defaultValue="123"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Card Holder&apos;s Name
                    </label>
                    <input
                      type="text"
                      defaultValue={customerName}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              )}

              {method === "netbanking" && (
                <div className="space-y-3">
                  <div className="text-sm font-bold text-slate-800">Select Bank</div>
                  <div className="grid grid-cols-2 gap-2">
                    {["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Bank", "Yes Bank"].map(
                      (b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left transition ${
                            selectedBank === b
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-slate-200 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          {b}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {method === "wallet" && (
                <div className="space-y-3">
                  <div className="text-sm font-bold text-slate-800">Select Wallet</div>
                  <div className="grid grid-cols-2 gap-2">
                    {["PhonePe", "Amazon Pay", "Paytm", "Freecharge"].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedWallet(w)}
                        className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left transition ${
                          selectedWallet === w
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {failedMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{failedMsg}</span>
                </div>
              )}
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200 space-y-2">
              <button
                type="button"
                disabled={processing}
                onClick={handleDemoPay}
                className="w-full py-2.5 rounded-lg bg-[#072654] hover:bg-[#0b3575] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{processing ? "Processing Payment..." : `Pay Now ₹${amountRupees}`}</span>
              </button>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Secured by Razorpay (Demo Mode)</span>
                </div>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => setFailedMsg("Payment declined in demo test. Click Pay Now to retry.")}
                  className="text-slate-400 hover:text-red-600 underline"
                >
                  Test Failure
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
