"use client";

import { useEffect, useState } from "react";
import { Feather } from "lucide-react";

export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setHidden(true), 240);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#050508] flex flex-col items-center justify-center transition-opacity duration-500 ${
        progress === 100 ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative flex items-center justify-center mb-6">
        <div className="w-20 h-20 rounded-full border border-[#a855f7]/50 bg-[#9333ea]/10 flex items-center justify-center shadow-[0_0_50px_rgba(147,51,234,0.45)]">
          <Feather className="w-9 h-9 text-[#f4efe6]" />
        </div>
        <div
          className="absolute -inset-3 rounded-full border border-dashed border-[#e11d48]/40 animate-spin"
          style={{ animationDuration: "8s" }}
        />
      </div>

      <div className="font-[family-name:var(--font-cinzel)] text-2xl font-bold tracking-[0.32em] text-[#f4efe6] mb-2">
        SIDDHARTHA SINGH
      </div>

      <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.25em] text-[#a855f7]">
        ENTERING 3D PORTFOLIO {String(progress).padStart(3, "0")}%
      </div>

      <div className="mt-4 w-52 h-0.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#9333ea] via-[#cbd5e1] to-[#e11d48] transition-all duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
