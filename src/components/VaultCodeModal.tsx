"use client";

import { useState } from "react";
import { KeyRound, X } from "lucide-react";

interface VaultCodeModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

const TARGET_CODE = "4729";

export function VaultCodeModal({ onSuccess, onClose }: VaultCodeModalProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const pressDigit = (d: string) => {
    setError(false);
    if (code.length >= 4) return;
    const next = code + d;
    setCode(next);
    if (next.length === 4) {
      if (next === TARGET_CODE) {
        setTimeout(onSuccess, 180);
      } else {
        setTimeout(() => {
          setError(true);
          setCode("");
        }, 320);
      }
    }
  };

  return (
    <div className="manor-dialog fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xs rounded-2xl bg-[#0e0a14] border border-teal-400/40 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.2em] text-teal-300 uppercase">
            <KeyRound className="w-4 h-4" />
            <span>SECRET LEVER CODE</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-white/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-white/65 mt-2">
          Enter the 4-digit code found inside the{" "}
          <span className="text-teal-300 font-semibold">Nightshade Robotics</span>{" "}
          club room to open the secret vault.
        </p>

        <div className="mt-4 py-3 rounded-xl bg-black/60 border border-white/15 text-center font-[family-name:var(--font-jetbrains-mono)] text-2xl tracking-[0.45em] text-amber-300">
          {code.padEnd(4, "•")}
        </div>

        {error && (
          <div className="mt-2 text-center text-xs font-[family-name:var(--font-jetbrains-mono)] text-red-400">
            Incorrect code!
          </div>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"].map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (key === "C") {
                    setCode("");
                    setError(false);
                  } else if (key === "⌫") {
                    setCode((p) => p.slice(0, -1));
                  } else {
                    pressDigit(key);
                  }
                }}
                className="py-3 rounded-xl bg-white/10 hover:bg-teal-500/25 border border-white/10 font-[family-name:var(--font-jetbrains-mono)] text-sm font-bold text-white transition"
              >
                {key}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
