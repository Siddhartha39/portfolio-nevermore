"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Minus } from "lucide-react";
import { FAQ_ITEMS } from "@/data/fest";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative z-20 min-h-screen bg-[#050508] border-t border-white/10 px-6 sm:px-12 py-24 flex flex-col justify-between"
    >
      <div className="max-w-4xl mx-auto w-full">
        <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.28em] text-[#a855f7] uppercase mb-3">
          THE ARCHIVES • FAQ
        </div>
        <h2 className="font-[family-name:var(--font-cinzel)] text-4xl sm:text-6xl font-extrabold tracking-[0.1em] text-[#f4efe6] mb-12">
          QUESTIONS
        </h2>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.num} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left group"
                >
                  <div className="flex items-center gap-5">
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.2em] text-[#e11d48]">
                      {item.num}
                    </span>
                    <span className="text-base sm:text-lg font-medium text-[#f4efe6] group-hover:text-[#c084fc] transition-colors">
                      {item.q}
                    </span>
                  </div>
                  <span className="shrink-0 w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-white/70 group-hover:border-[#a855f7] group-hover:text-[#c084fc] transition-colors">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <p className="mt-4 pl-10 pr-4 text-sm sm:text-base text-white/65 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-white/50">
              THE RAVEN&apos;S GATE AWAITS
            </p>
            <p className="text-white/80 text-sm mt-1">
              Claim your Ignitia&apos;27 Nevermore Crest and unlock your event slots.
            </p>
          </div>

          <Link
            href="/register"
            className="gothic-glow inline-flex items-center gap-4 px-7 py-3.5 rounded-full bg-[#0b0912] border border-[#a855f7]/60 text-[#f4efe6] font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.22em] uppercase hover:bg-[#9333ea]/20 transition-all"
          >
            <span>REGISTER NOW</span>
            <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white flex items-center justify-center">
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full mt-20 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-[family-name:var(--font-jetbrains-mono)] text-white/40">
        <span>IGNITIA&apos;27 — NEVERMORE EDITION</span>
        <div className="flex items-center gap-6">
          <Link href="/events" className="hover:text-white transition-colors">
            Events
          </Link>
          <Link href="/sponsors" className="hover:text-white transition-colors">
            Sponsors
          </Link>
          <Link href="/contact" className="hover:text-white transition-colors">
            Contact
          </Link>
        </div>
      </div>
    </section>
  );
}
