"use client";

import { useState } from "react";
import { Lock, RotateCcw, X } from "lucide-react";

interface PatternLockModalProps {
  lockerIndex?: number | null;
  isCorrectLocker?: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

const TARGET_PATTERN = [1, 2, 5, 8, 9];

const DOT_POSITIONS: Record<number, { x: number; y: number }> = {
  1: { x: 48, y: 48 },
  2: { x: 132, y: 48 },
  3: { x: 216, y: 48 },
  4: { x: 48, y: 132 },
  5: { x: 132, y: 132 },
  6: { x: 216, y: 132 },
  7: { x: 48, y: 216 },
  8: { x: 132, y: 216 },
  9: { x: 216, y: 216 },
};

export function PatternLockModal({
  lockerIndex,
  isCorrectLocker = true,
  onSuccess,
  onClose,
}: PatternLockModalProps) {
  const [selected, setSelected] = useState<number[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [error, setError] = useState(false);
  const [wrongLocker, setWrongLocker] = useState(false);

  const addNode = (id: number) => {
    setError(false);
    setWrongLocker(false);
    setSelected((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length === TARGET_PATTERN.length) {
        const matches = next.every((v, idx) => v === TARGET_PATTERN[idx]);
        if (matches) {
          if (isCorrectLocker) {
            setTimeout(onSuccess, 180);
          } else {
            setTimeout(() => {
              setWrongLocker(true);
              setSelected([]);
            }, 220);
          }
        } else {
          setTimeout(() => {
            setError(true);
            setSelected([]);
          }, 300);
        }
      }
      return next;
    });
  };

  return (
    <div className="manor-dialog fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#0e0a14] border border-amber-500/40 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.2em] text-amber-400 uppercase">
            <Lock className="w-4 h-4" />
            <span>
              {lockerIndex !== null && lockerIndex !== undefined
                ? `LOCKER #0${lockerIndex + 1} • PATTERN`
                : "LOCKER PATTERN"}
            </span>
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
          Draw or click the 5-dot lock pattern found inside the{" "}
          <span className="text-purple-300 font-semibold">AI &amp; Coding Guild</span>{" "}
          club room.
        </p>

        {/* 3x3 Interactive Pattern Grid */}
        <div
          className="relative mx-auto mt-5 w-full max-w-[264px] aspect-square rounded-xl bg-black/50 border border-white/10 select-none touch-none"
          onPointerMove={(event) => {
            if (!drawing) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = (event.clientX - bounds.left) * 264 / bounds.width;
            const y = (event.clientY - bounds.top) * 264 / bounds.height;
            for (const [id, dot] of Object.entries(DOT_POSITIONS)) {
              if (Math.hypot(dot.x - x, dot.y - y) < 24) addNode(Number(id));
            }
          }}
          onPointerCancel={() => setDrawing(false)}
          onPointerUp={() => setDrawing(false)}
          onPointerLeave={() => setDrawing(false)}
        >
          <svg
            viewBox="0 0 264 264"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {selected.length > 1 && (
              <polyline
                fill="none"
                stroke={error ? "#ef4444" : "#fbbf24"}
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={selected
                  .map((id) => `${DOT_POSITIONS[id].x},${DOT_POSITIONS[id].y}`)
                  .join(" ")}
              />
            )}
          </svg>

          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => {
            const pos = DOT_POSITIONS[id];
            const active = selected.includes(id);
            return (
              <button
                key={id}
                type="button"
                onPointerDown={() => {
                  setDrawing(true);
                  addNode(id);
                }}
                onClick={e => { if (e.detail === 0) addNode(id); }}
                style={{ left: `${pos.x / 264 * 100}%`, top: `${pos.y / 264 * 100}%`, translate: "-50% -50%" }}
                className={`absolute w-10 h-10 rounded-full flex items-center justify-center font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold transition-all ${
                  active
                    ? "bg-amber-400 text-[#050508] scale-110 shadow-[0_0_18px_rgba(251,191,36,0.75)]"
                    : "bg-white/10 text-white/60 border border-white/20 hover:border-amber-400/60"
                }`}
              >
                {id}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs font-[family-name:var(--font-jetbrains-mono)]">
          <span className={error || wrongLocker ? "text-red-400" : "text-white/50"}>
            {wrongLocker
              ? "Wrong locker! Try another locker."
              : error
              ? "Wrong pattern! Try again."
              : selected.length > 0
              ? `Sequence: ${selected.join(" → ")}`
              : "Connect 5 dots"}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelected([]);
              setError(false);
              setWrongLocker(false);
            }}
            className="inline-flex items-center gap-1 text-amber-300 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
