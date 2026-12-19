import { Navbar } from "@/components/Navbar";
import { FaqSection } from "@/components/FaqSection";
import { TEAM_CONTACTS } from "@/data/fest";
import { Mail, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#f4efe6]">
      <Navbar />
      <main className="max-w-5xl mx-auto px-6 sm:px-10 pt-32 pb-24">
        <div className="font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.28em] text-[#a855f7] uppercase">
          NIGHTSHADE COUNCIL • IGNITIA&apos;27
        </div>
        <h1 className="font-[family-name:var(--font-cinzel)] text-4xl sm:text-6xl font-black tracking-[0.1em] text-[#f4efe6] mt-3">
          CONTACT
        </h1>
        <p className="text-white/70 max-w-2xl mt-4 text-base sm:text-lg">
          Have questions about passes, accommodation, or sponsorships? Summon our student organizing heads directly.
        </p>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {TEAM_CONTACTS.map((member) => (
            <div
              key={member.email}
              className="rounded-2xl bg-[#0b0912]/85 border border-white/10 p-7 hover:border-[#a855f7]/40 transition-all"
            >
              <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-[#e11d48] uppercase">
                {member.role}
              </div>
              <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-2">
                {member.name}
              </h2>
              <div className="mt-5 space-y-2 text-sm text-white/70 font-[family-name:var(--font-jetbrains-mono)]">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#a855f7]" />
                  <span>{member.email}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#a855f7]" />
                  <span>{member.phone}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <FaqSection />
    </div>
  );
}
