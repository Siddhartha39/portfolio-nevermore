import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SPONSORS } from "@/data/fest";
import { ArrowRight } from "lucide-react";

export default function SponsorsPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#f4efe6]">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 sm:px-10 pt-32 pb-24">
        <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.28em] text-[#a855f7] uppercase">
          PATRONS • IGNITIA&apos;27
        </div>
        <h1 className="font-[family-name:var(--font-cinzel)] text-4xl sm:text-6xl font-black tracking-[0.1em] text-[#f4efe6] mt-3">
          SPONSORS
        </h1>
        <p className="text-white/70 max-w-2xl mt-4 text-base sm:text-lg">
          Backed by the technology leaders, security pioneers, and cloud platforms empowering the Nevermore Edition.
        </p>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SPONSORS.map((s) => (
            <div
              key={s.name}
              className="rounded-2xl bg-[#0b0912]/85 border border-white/10 p-7 hover:border-[#a855f7]/45 transition-all"
            >
              <div
                className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] uppercase"
                style={{ color: s.accent }}
              >
                {s.tier}
              </div>
              <div className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-4">
                {s.name}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-[#0b0912]/85 border border-[#a855f7]/35 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-xl font-bold text-[#f4efe6]">
              Partner with Ignitia&apos;27
            </h2>
            <p className="text-sm text-white/65 mt-1">
              Sponsor a midnight hackathon track, host a workshop, or showcase your brand to 8,000+ students.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] font-bold text-xs uppercase tracking-[0.18em]"
          >
            <span>Get in Touch</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
