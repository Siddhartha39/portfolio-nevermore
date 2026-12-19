"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Feather, Mail, Code2, Globe, FileText } from "lucide-react";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";

const NAV_ITEMS = [
  { label: "Gate", progress: 0.0 },
  { label: "Projects", progress: 0.355 },
  { label: "Certificates", progress: 0.65 },
  { label: "Skills Vault", progress: 0.81 },
  { label: "Experience & Broom", progress: 0.92 },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  const scrollToProgress = (progress: number) => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.max(0, progress * docHeight), behavior: "smooth" });
    setOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-4 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Portfolio Crest Logo */}
        <Link href="/" className="pointer-events-auto flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#9333ea] to-[#e11d48] flex items-center justify-center shadow-[0_0_22px_rgba(147,51,234,0.5)] group-hover:scale-105 transition-transform border border-white/20">
            <Feather className="w-4 h-4 text-[#f4efe6]" />
          </div>
          <div className="leading-none">
            <div className="font-[family-name:var(--font-cinzel)] font-bold text-xs sm:text-sm tracking-[0.12em] sm:tracking-[0.2em] text-[#f4efe6]">
              SIDDHARTHA SINGH
            </div>
            <div className="hidden sm:block font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-[#a855f7] mt-0.5">
              3D PORTFOLIO • NEVERMORE
            </div>
          </div>
        </Link>

        {/* Center Translucent Pill Nav */}
        <nav className="pointer-events-auto hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#0b0912]/92 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.7)]">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToProgress(item.progress)}
              className="px-4 py-1.5 rounded-full font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-white/75 hover:text-[#f4efe6] hover:bg-[#9333ea]/20 transition-all"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Contact & Links */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5">
          <a
            href={`mailto:${PORTFOLIO_PROFILE.email}`}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-[11px] uppercase tracking-[0.18em] shadow-[0_0_24px_rgba(147,51,234,0.45)] hover:brightness-110 transition-all border border-white/15"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Hire / Contact</span>
          </a>

          <a
            href={PORTFOLIO_PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Resume"
            title="View Resume"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full bg-[#0b0912]/90 border border-amber-400/50 text-amber-300 hover:text-white hover:border-amber-300 transition font-[family-name:var(--font-jetbrains-mono)] text-[10px] sm:text-[11px] uppercase tracking-[0.14em]"
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Resume</span>
          </a>

          <a
            href={PORTFOLIO_PROFILE.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-full bg-[#0b0912]/80 border border-white/15 text-white/80 hover:text-white hover:border-[#a855f7]/60 transition"
          >
            <Code2 className="w-4 h-4" />
          </a>

          <a
            href={PORTFOLIO_PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="p-2 rounded-full bg-[#0b0912]/80 border border-white/15 text-white/80 hover:text-white hover:border-[#a855f7]/60 transition"
          >
            <Globe className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2 rounded-full bg-[#0b0912]/80 border border-white/15 text-white"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="pointer-events-auto lg:hidden mt-3 mx-auto max-w-md rounded-2xl bg-[#0b0912]/95 backdrop-blur-xl border border-white/15 p-4 flex flex-col gap-2 shadow-2xl">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToProgress(item.progress)}
              className="text-left px-4 py-2.5 rounded-xl font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-white/80 hover:bg-white/10 hover:text-white transition"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
