import Link from "next/link";
import { ArrowRight, Calendar, Users, Trophy } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import type { FestItem } from "@/data/fest";

interface FestPortalPageProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: FestItem[];
}

export function FestPortalPage({
  eyebrow,
  title,
  subtitle,
  items,
}: FestPortalPageProps) {
  return (
    <div className="min-h-screen bg-[#050508] text-[#f4efe6] relative overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(147,51,234,0.22), transparent 45%), radial-gradient(circle at 80% 70%, rgba(225,29,72,0.16), transparent 50%)",
        }}
      />

      <Navbar />

      <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pt-32 pb-24">
        <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.28em] text-[#a855f7] uppercase">
          {eyebrow}
        </div>
        <h1 className="font-[family-name:var(--font-cinzel)] text-4xl sm:text-6xl font-black tracking-[0.1em] text-[#f4efe6] mt-3">
          {title}
        </h1>
        <p className="text-white/70 max-w-2xl mt-4 text-base sm:text-lg leading-relaxed">
          {subtitle}
        </p>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <div
              key={item.slug}
              className="group relative overflow-hidden rounded-2xl bg-[#0b0912]/85 border border-white/10 hover:border-[#a855f7]/45 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-[#0b0912]/35 to-transparent" />
                </div>

                <div className="p-6 sm:p-7 pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="px-3 py-1 rounded-full font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.2em] border"
                      style={{
                        color: item.accent,
                        borderColor: `${item.accent}55`,
                        backgroundColor: `${item.accent}15`,
                      }}
                    >
                      {item.category}
                    </span>
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-white/50 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.date}
                    </span>
                  </div>

                  <h2 className="font-[family-name:var(--font-cinzel)] text-xl sm:text-2xl font-bold text-[#f4efe6] mt-4 group-hover:text-[#c084fc] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-white/65 mt-2.5 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5 text-xs font-[family-name:var(--font-jetbrains-mono)] text-white/70">
                  <span className="flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-[#a855f7]" />
                    {item.prize}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#e11d48]" />
                    {item.teamSize}
                  </span>
                </div>

                <Link
                  href={`/register?track=${item.slug}`}
                  className="inline-flex items-center gap-2 font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.18em] text-[#c084fc] hover:text-white transition-colors"
                >
                  <span>Enter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
