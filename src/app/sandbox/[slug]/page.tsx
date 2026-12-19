"use client";

import { Suspense, useState } from "react";
import { PROJECT_ROOMS } from "@/data/portfolio";
import { useParams } from "next/navigation";
import {
  ShieldAlert,
  ShieldCheck,
  MapPin,
  AlertTriangle,
  ShoppingBag,
  MessageSquare,
  Feather,
  ThermometerSun,
  Send,
  Sparkles,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

function CyberGuardSandbox() {
  const [urlInput, setUrlInput] = useState("https://paypa1-secure-verify.xyz/login");
  const [scanResult, setScanResult] = useState<{
    verdict: string;
    score: number;
    tls: string;
    phash: string;
    ragNote: string;
  }>({
    verdict: "HIGH-RISK PHISHING",
    score: 94,
    tls: "Self-signed / Newly registered (2 days)",
    phash: "64-bit pHash 92% match to PayPal brand asset",
    ragNote: "SOC Copilot: Block domain at DNS sinkhole, revoke session tokens, and alert affected endpoints.",
  });

  const runScan = () => {
    const suspicious = /paypa1|login|verify|xyz|bit\.ly|free|bank/i.test(urlInput);
    setScanResult(
      suspicious
        ? {
            verdict: "HIGH-RISK PHISHING",
            score: 94,
            tls: "Mismatch CN & 2-day cert age",
            phash: "64-bit pHash 92% brand impersonation",
            ragNote: "SOC Copilot: DOM credential harvester detected. Recommend immediate quarantine & HIBP password audit.",
          }
        : {
            verdict: "VERIFIED SAFE",
            score: 8,
            tls: "Valid TLS 1.3 • EV Certificate",
            phash: "No brand impersonation detected",
            ragNote: "SOC Copilot: Clean DNS/TLS posture. Entropy & HIBP checks passed.",
          }
    );
  };

  return (
    <div className="min-h-screen bg-[#07050c] text-[#f4efe6] p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between border-b border-purple-500/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/25 border border-purple-400/50 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">CyberGuard AI — Live SOC & Phishing Sandbox</h1>
              <p className="text-xs text-purple-300/80">FastAPI + Scikit-learn Ensemble + 64-bit Perceptual Hash + RAG Copilot</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono">
            LIVE ENGINE
          </span>
        </div>

        <div className="flex gap-2">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm font-mono focus:outline-none focus:border-purple-400"
            placeholder="Enter URL to inspect..."
          />
          <button
            type="button"
            onClick={runScan}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-rose-600 text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 transition"
          >
            Scan URL
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] font-mono text-white/50 uppercase">Verdict</div>
            <div className={`text-lg font-bold mt-1 ${scanResult.score > 50 ? "text-rose-400" : "text-emerald-400"}`}>
              {scanResult.verdict}
            </div>
            <div className="text-xs text-white/60 mt-1">Threat Score: {scanResult.score}/100</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] font-mono text-white/50 uppercase">TLS & DNS Telemetry</div>
            <div className="text-sm font-medium mt-1 text-purple-200">{scanResult.tls}</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] font-mono text-white/50 uppercase">Perceptual Hashing</div>
            <div className="text-sm font-medium mt-1 text-amber-200">{scanResult.phash}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/35">
          <div className="flex items-center gap-2 text-xs font-mono text-purple-300 uppercase mb-1.5">
            <Sparkles className="w-4 h-4" />
            <span>RAG SOC Copilot Analysis</span>
          </div>
          <p className="text-sm text-white/85 leading-relaxed">{scanResult.ragNote}</p>
        </div>
      </div>
    </div>
  );
}

function SafePathSandbox() {
  const [hazards, setHazards] = useState([
    { id: 1, type: "Waterlogging", area: "NH-19 Outer Ring", severity: "High", time: "2m ago" },
    { id: 2, type: "Lane Closure", area: "GT Road Crossing", severity: "Medium", time: "7m ago" },
    { id: 3, type: "Accident Alert", area: "Ganga Barrage Approach", severity: "Critical", time: "Just now" },
  ]);
  const [newArea, setNewArea] = useState("");

  const reportHazard = () => {
    if (!newArea.trim()) return;
    setHazards((prev) => [
      { id: Date.now(), type: "Live GPS Hazard", area: newArea.trim(), severity: "High", time: "Just now" },
      ...prev,
    ]);
    setNewArea("");
  };

  return (
    <div className="min-h-screen bg-[#041014] text-[#f4efe6] p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between border-b border-teal-500/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/50 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-teal-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SafePath — Real-Time Road Hazard & GPS Feed</h1>
              <p className="text-xs text-teal-300/80">React + Node.js + MongoDB + WebSockets Live Telemetry</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-mono">
            WS CONNECTED
          </span>
        </div>

        <div className="flex gap-2">
          <input
            value={newArea}
            onChange={(e) => setNewArea(e.target.value)}
            placeholder="Report hazard location (e.g. Mall Road Junction)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-sm focus:outline-none focus:border-teal-400"
          />
          <button
            type="button"
            onClick={reportHazard}
            className="px-5 py-2.5 rounded-xl bg-teal-500 text-[#050508] text-xs font-bold uppercase tracking-wider hover:brightness-110 transition"
          >
            Broadcast Alert
          </button>
        </div>

        <div className="space-y-3">
          {hazards.map((h) => (
            <div
              key={h.id}
              className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-teal-500/25"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <div>
                  <div className="font-semibold text-sm">{h.type} — {h.area}</div>
                  <div className="text-xs text-white/55">Broadcasted via WebSocket • {h.time}</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-mono">
                {h.severity}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CampusKartSandbox() {
  const [tab, setTab] = useState<"market" | "feeds">("market");
  const items = [
    { title: "Arduino Mega + Sensor Kit", price: "₹850", seller: "Aarav • CSE 3rd Yr" },
    { title: "CLRS Algorithms Hardcover", price: "₹450", seller: "Neha • IT 2nd Yr" },
    { title: "Mechanical Keychron K2", price: "₹3,200", seller: "Rohan • ECE 4th Yr" },
  ];
  const feeds = [
    { tag: "INTERNSHIP", title: "SWE Intern @ FinTech Lab — Apply by Friday", time: "Live" },
    { tag: "HACKATHON", title: "Smart India Hackathon Internal Round — 500+ Teams", time: "Trending" },
    { tag: "PLACEMENT", title: "Backend Engineer Drive — Register on Portal", time: "2h ago" },
  ];

  return (
    <div className="min-h-screen bg-[#0c0904] text-[#f4efe6] p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold">CampusKart — Patented Campus Marketplace</h1>
              <p className="text-xs text-amber-300/80">React + Node.js + MongoDB + Live WebSocket Feeds</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("market")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono ${tab === "market" ? "bg-amber-500 text-black font-bold" : "bg-white/10"}`}
            >
              Marketplace
            </button>
            <button
              type="button"
              onClick={() => setTab("feeds")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono ${tab === "feeds" ? "bg-amber-500 text-black font-bold" : "bg-white/10"}`}
            >
              Live Feeds
            </button>
          </div>
        </div>

        {tab === "market" ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {items.map((item) => (
              <div key={item.title} className="p-4 rounded-xl bg-white/5 border border-amber-500/25 space-y-2">
                <div className="text-xs font-mono text-amber-300">{item.price}</div>
                <div className="font-semibold text-sm">{item.title}</div>
                <div className="text-xs text-white/60">{item.seller}</div>
                <div className="pt-2 flex items-center gap-1.5 text-xs text-amber-200">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Instant Chat Ready</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {feeds.map((f) => (
              <div key={f.title} className="p-4 rounded-xl bg-white/5 border border-amber-500/25 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">{f.tag}</span>
                  <div className="font-medium text-sm mt-1.5">{f.title}</div>
                </div>
                <span className="text-xs font-mono text-emerald-300">{f.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SwasthFarmSandbox() {
  const [question, setQuestion] = useState("How to prevent heat stress in Shed B?");
  const [answer, setAnswer] = useState(
    "Biosecurity AI: Maintain shed temperature between 21–24°C, increase misting cycles every 45 mins, and add electrolytes to drinking lines."
  );

  const askBot = () => {
    if (!question.trim()) return;
    setAnswer(
      `Biosecurity AI (${question}): Sanitize footbaths at all shed entrances, log daily feed/water intake in Firebase, and isolate symptomatic birds immediately.`
    );
  };

  return (
    <div className="min-h-screen bg-[#100408] text-[#f4efe6] p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between border-b border-rose-500/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center">
              <Feather className="w-5 h-5 text-rose-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SwasthFarm — 10,000+ Bird Telemetry & Biosecurity AI</h1>
              <p className="text-xs text-rose-300/80">HTML + CSS + JS + Firebase + AI Biosecurity Chatbot</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-mono">
            10,420 BIRDS MONITORED
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-xs text-white/55">Active Flock</div>
            <div className="text-2xl font-bold text-rose-300 mt-1">10,420</div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-xs text-white/55">Weather Alert</div>
            <div className="text-sm font-semibold text-amber-300 mt-1.5 flex items-center gap-1.5">
              <ThermometerSun className="w-4 h-4" /> 34°C Humidity Watch
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-xs text-white/55">Biosecurity Status</div>
            <div className="text-sm font-semibold text-emerald-400 mt-1.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> All Sheds Optimal
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/35 space-y-3">
          <div className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-lg bg-black/40 border border-white/15 text-sm"
            />
            <button
              type="button"
              onClick={askBot}
              className="px-4 py-2 rounded-lg bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Ask AI
            </button>
          </div>
          <p className="text-sm text-white/85">{answer}</p>
        </div>
      </div>
    </div>
  );
}

function SandboxContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "cyberguard-ai";
  return <ProjectBrowser key={slug} slug={slug} />;
}

function ProjectBrowser({ slug }: { slug: string }) {
  // Only auto-embed deployments configured for this project.
  const liveSiteUrl = PROJECT_ROOMS.find(project => project.id === slug)?.liveUrl ?? null;
  const [customUrl, setCustomUrl] = useState(liveSiteUrl ?? "");
  const [activeExternalUrl, setActiveExternalUrl] = useState(liveSiteUrl);
  const [attempt, setAttempt] = useState(0);
  const validUrl = URL.canParse(customUrl) && new URL(customUrl).protocol === "https:";

  return (
    <div className="min-h-screen bg-[#050508] text-[#f4efe6] flex flex-col">
      {/* Live Browser Sandbox Header */}
      <div className="px-4 py-2.5 bg-[#0e0b16] border-b border-white/15 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 font-mono text-xs text-white/70">
            live-sandbox://{slug}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-md">
          <input
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Optional: paste deployed https:// URL..."
            className="w-full px-3 py-1 rounded-md bg-black/50 border border-white/15 text-xs font-mono text-white/85 focus:outline-none focus:border-purple-400"
          />
          <button
            type="button"
            disabled={!validUrl}
            onClick={() => {
              setActiveExternalUrl(customUrl.trim());
              setAttempt(n => n + 1);
            }}
            className="px-2.5 py-1 rounded-md bg-purple-600/80 hover:bg-purple-500 text-white text-[11px] font-mono shrink-0"
          >
            Load
          </button>
          {activeExternalUrl && (
            <button
              type="button"
              onClick={() => setActiveExternalUrl(null)}
              className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white/80"
              title="Reset to Built-in Sandbox"
            >
              <RefreshCw className="inline w-3.5 h-3.5" /> Demo
            </button>
          )}
        </div>

        {(activeExternalUrl || liveSiteUrl) && (
          <a
            href={activeExternalUrl || liveSiteUrl || "#"}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/50 text-xs font-mono text-emerald-200 hover:bg-emerald-500/30 shrink-0"
          >
            <span>Open Live Site</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <div className="flex-1">
        {activeExternalUrl ? (
          <iframe
            key={attempt}
            src={activeExternalUrl}
            className="w-full h-[calc(100vh-48px)] border-0 bg-white"
            title={`${slug} live website`}
          />
        ) : slug === "cyberguard-ai" ? (
          <CyberGuardSandbox />
        ) : slug === "safepath" ? (
          <SafePathSandbox />
        ) : slug === "campuskart" ? (
          <CampusKartSandbox />
        ) : (
          <SwasthFarmSandbox />
        )}
      </div>
    </div>
  );
}

export default function SandboxPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050508]" />}>
      <SandboxContent />
    </Suspense>
  );
}
