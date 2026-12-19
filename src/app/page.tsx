"use client";

import { useEffect, useRef, useState } from "react";
import {
  DoorOpen,
  ExternalLink,
  KeyRound,
  Lightbulb,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { ManorGate, ManorNav } from "@/components/ManorGate";
import { NevermoreScene } from "@/components/NevermoreScene";
import { PatternLockModal } from "@/components/PatternLockModal";
import { VaultCodeModal } from "@/components/VaultCodeModal";
import {
  ACHIEVEMENTS,
  CHAPTERS,
  PROJECT_ROOMS,
} from "@/data/portfolio";

export default function HomePage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [lightsOn, setLightsOn] = useState(false);
  const [nearDoor, setNearDoor] = useState<string | null>(null);
  const [matOpen, setMatOpen] = useState(false);
  const [showVaultCodeModal, setShowVaultCodeModal] = useState(false);
  const [inSecretRoom, setInSecretRoom] = useState(false);
  const [lockerUnlocked, setLockerUnlocked] = useState(false);
  const [selectedLockerIndex, setSelectedLockerIndex] = useState<number | null>(null);
  const [showPatternModal, setShowPatternModal] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [inMysteryRoom, setInMysteryRoom] = useState(false);
  const [inCloudFlight, setInCloudFlight] = useState(false);
  const [showFlatSandbox, setShowFlatSandbox] = useState(false);
  const [mysteryMsg, setMysteryMsg] = useState<string | null>(null);
  const [isDayMode, setIsDayMode] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let previousWidth = window.innerWidth;
    let progressBeforeResize = 0;
    const update = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      progressBeforeResize = progress;
      setScrollProgress(progress);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    const onResize = () => {
      if (previousWidth !== window.innerWidth && trackRef.current) {
        const range = trackRef.current.offsetHeight - window.innerHeight;
        window.scrollTo({ top: progressBeforeResize * range, behavior: "instant" });
      }
      previousWidth = window.innerWidth;
      onScroll();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const activeChapter =
    CHAPTERS.find(
      (c) => scrollProgress >= c.range[0] && scrollProgress <= c.range[1]
    ) ?? CHAPTERS[0];

  const currentProject = PROJECT_ROOMS.find((p) => p.id === activeRoom) ?? null;
  const nearProject = PROJECT_ROOMS.find((p) => p.id === nearDoor) ?? null;

  const PROJECT_EXIT_PROGRESS: Record<string, number> = {
    "cyberguard-ai": 0.355,
    safepath: 0.445,
    campuskart: 0.525,
    swasthfarm: 0.575,
  };

  const restoreScrollProgress = (progress: number) => {
    const track = trackRef.current;
    if (track) {
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: progress * maxScroll,
        behavior: "instant" as ScrollBehavior,
      });
    }
    setScrollProgress(progress);
  };

  const handleExitProjectRoom = () => {
    setShowFlatSandbox(false);
    const exitProg = activeRoom
      ? (PROJECT_EXIT_PROGRESS[activeRoom] ?? 0.355)
      : 0.355;
    restoreScrollProgress(exitProg);
    setActiveRoom(null);
  };

  const enterProject = (id: string) => {
    setMysteryOpen(false);
    setMysteryMsg(null);
    restoreScrollProgress(.373);
    setActiveRoom(id);
  };

  const handleOpenMysteryDoor = () => {
    if (mysteryOpen) return;
    setMysteryOpen(true);
    setMysteryMsg("Skills Chamber opening…");
  };

  const handleStartCloudFlight = () => {
    setInCloudFlight(true);
    restoreScrollProgress(0.02);
  };

  const handleExitCloudFlight = () => {
    setInCloudFlight(false);
    restoreScrollProgress(0.92);
  };

  const navigate = (progress: number) => {
    setActiveRoom(null);
    setInSecretRoom(false);
    setInMysteryRoom(false);
    setMysteryOpen(false);
    setInCloudFlight(false);
    setShowFlatSandbox(false);
    setMysteryMsg(null);
    if (progress > 0) setLightsOn(true);
    const height = (trackRef.current?.offsetHeight ?? document.documentElement.scrollHeight) - window.innerHeight;
    window.scrollTo({
      top: progress * height,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const heroOpacity =
    activeRoom || inSecretRoom || inMysteryRoom || inCloudFlight
      ? 0
      : Math.max(0, 1 - scrollProgress * 8);
  const needsSwitch =
    !activeRoom &&
    !inSecretRoom &&
    !inMysteryRoom &&
    !inCloudFlight &&
    !lightsOn &&
    scrollProgress >= 0.222 &&
    scrollProgress < 0.92;
  const switchMissed = needsSwitch && scrollProgress >= 0.3;
  const inCorridor =
    !activeRoom &&
    !inSecretRoom &&
    !inMysteryRoom &&
    !inCloudFlight &&
    lightsOn &&
    scrollProgress > 0.227 &&
    scrollProgress < 0.94;
  const inFirstRoomScroll =
    inCorridor && scrollProgress >= 0.31 && scrollProgress <= 0.42;
  const inBanquetHall =
    !activeRoom &&
    !inSecretRoom &&
    !inMysteryRoom &&
    !inCloudFlight &&
    lightsOn &&
    scrollProgress >= 0.86 &&
    scrollProgress < 0.995;

  // Active achievement index during Cloud Flight based on scrollProgress
  const cloudAchIndex = Math.min(
    ACHIEVEMENTS.length - 1,
    Math.max(0, Math.floor(scrollProgress * ACHIEVEMENTS.length))
  );
  const activeAchievement = ACHIEVEMENTS[cloudAchIndex];

  return (
    <div className="relative bg-[#050508] text-[#f4efe6]">
      <ManorNav progress={scrollProgress} navigate={navigate} day={isDayMode}
        toggle={() => setIsDayMode(prev => !prev)} />

      {/* 3D Mansion, Project Rooms, Skills Mystery Chamber, Experience Hall & Cloud Broom Flight */}
      <NevermoreScene
        scrollProgress={scrollProgress}
        activeRoom={activeRoom}
        expandedSandbox={showFlatSandbox && !!(currentProject || inFirstRoomScroll)}
        onSelectRoom={enterProject}
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOn((prev) => !prev)}
        onNearDoor={setNearDoor}
        matOpen={matOpen}
        onClickVaultSwitch={() => {
          if (!matOpen) setShowVaultCodeModal(true);
        }}
        inSecretRoom={inSecretRoom}
        onEnterSecretRoom={setInSecretRoom}
        lockerUnlocked={lockerUnlocked}
        onClickLocker={(idx) => {
          if (!lockerUnlocked) {
            setSelectedLockerIndex(idx);
            setShowPatternModal(true);
          }
        }}
        hasKey={hasKey}
        onPickupKey={() => {
          setHasKey(true);
          setMysteryMsg(
            "Golden Key collected! Return to the Upper Gallery Mystery Door to unlock Skills."
          );
        }}
        mysteryOpen={mysteryOpen}
        inMysteryRoom={inMysteryRoom}
        onOpenMysteryDoor={handleOpenMysteryDoor}
        inCloudFlight={inCloudFlight}
        onPickupBroom={handleStartCloudFlight}
        onMysteryDoorReady={() => {
          setMysteryMsg(null);
          setInMysteryRoom(true);
        }}
        onClickPortraitShort={() => {}}
        firstRoomTour={false}
        onFinishFirstRoomTour={() => {}}
        isDayMode={isDayMode}
      />

      {showPatternModal && (
        <PatternLockModal
          lockerIndex={selectedLockerIndex}
          isCorrectLocker={selectedLockerIndex === 2}
          onSuccess={() => {
            setLockerUnlocked(true);
            setShowPatternModal(false);
          }}
          onClose={() => setShowPatternModal(false)}
        />
      )}

      {showVaultCodeModal && (
        <VaultCodeModal
          onSuccess={() => {
            setMatOpen(true);
            setShowVaultCodeModal(false);
            setMysteryMsg(
              "Secret Vault opened! Descend the stairs under the carpet."
            );
          }}
          onClose={() => setShowVaultCodeModal(false)}
        />
      )}

      {heroOpacity > 0 && (
        <ManorGate opacity={heroOpacity} navigate={navigate}
          fly={() => { setLightsOn(true); handleStartCloudFlight(); }} />
      )}

      {/* Darkness Switchboard Prompt */}
      {needsSwitch && (
        <div
          className={
            switchMissed
              ? "fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-none"
              : "fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md"
          }
        >
          <div className="pointer-events-auto w-full max-w-md p-5 rounded-2xl bg-[#0b0912]/95 border border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.32)] text-center">
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.26em] text-red-400 uppercase">
              {switchMissed
                ? "SWITCHBOARD MISSED • LIGHTS OFF"
                : "POWER OUTAGE IN THE FOYER"}
            </div>
            <p className="text-sm text-white/85 mt-1.5">
              It&apos;s pitch dark inside. Click the{" "}
              <span className="text-amber-300 font-semibold">Switchboard</span>{" "}
              on the left wall to illuminate Siddhartha&apos;s mansion.
            </p>
            <button
              type="button"
              onClick={() => setLightsOn(true)}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Flip Switchboard On</span>
            </button>
          </div>
        </div>
      )}

      {/* Door Click Instruction Toast for Project Rooms */}
      {inCorridor && nearProject && (
        <div className="door-hint fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md">
          <div className="w-full p-4 rounded-2xl bg-[#0b0912]/95 border border-white/20 text-left flex items-center justify-between gap-4 shadow-2xl">
            <div>
              <div
                className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] uppercase"
                style={{ color: nearProject.accent }}
              >
                PROJECT DOOR AHEAD • CLICK 3D DOOR TO ENTER
              </div>
              <div className="font-[family-name:var(--font-cinzel)] text-lg font-bold text-[#f4efe6] mt-0.5">
                {nearProject.name}
              </div>
              <div className="text-xs text-white/60">
                Click the 3D door to inspect this project &amp; its live wall sandbox, or keep scrolling.
              </div>
            </div>
            <DoorOpen
              className="w-6 h-6 shrink-0"
              style={{ color: nearProject.accent }}
            />
          </div>
        </div>
      )}

      {/* Mid-Scroll Chapter Story Card + Project Room Selector */}
      {inCorridor && (
        <>
          {!mysteryMsg && !inFirstRoomScroll && !inBanquetHall && (
          <details key={activeChapter.id} className="fixed right-4 sm:right-12 top-24 z-20 max-w-[82vw] sm:max-w-xs">
            <summary className="cursor-pointer rounded-lg border border-amber-200/30 bg-black/65 px-3 py-2 text-xs tracking-wider text-amber-100">
              {activeChapter.name}
            </summary>
            <div
              className="overflow-hidden rounded-2xl bg-[#0b0912]/92 border transition-colors duration-500 shadow-2xl"
              style={{ borderColor: `${activeChapter.accent}66` }}
            >
              <div className="p-3 sm:p-4">
                <div
                  className="font-[family-name:var(--font-jetbrains-mono)] text-[9px] sm:text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: activeChapter.accent }}
                >
                  {activeChapter.number} — {activeChapter.name}
                </div>
                <h2 className="font-[family-name:var(--font-cinzel)] text-base sm:text-2xl font-bold text-[#f4efe6] mt-0.5 sm:mt-1">
                  {activeChapter.subtitle}
                </h2>
                <p className="text-xs sm:text-sm text-white/70 mt-2 leading-relaxed">
                  {activeChapter.description}
                </p>
              </div>
            </div>
          </details>
          )}

          <div className={`project-selector ${inBanquetHall ? "in-banquet" : ""} fixed bottom-3 left-3 right-3 sm:left-auto sm:bottom-6 sm:right-12 z-30 flex flex-col items-center sm:items-end gap-1.5 sm:gap-2`}>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[9px] sm:text-[10px] tracking-[0.18em] sm:tracking-[0.22em] text-white/60 uppercase text-center sm:text-right">
              Choose a project or tap a door
            </div>
            <div className="flex flex-wrap justify-center sm:justify-end gap-1.5 sm:gap-2">
              {PROJECT_ROOMS.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => enterProject(proj.id)}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#0b0912]/95 border border-white/15 hover:border-[#d4af37] text-[10px] sm:text-xs font-[family-name:var(--font-jetbrains-mono)] text-[#f4efe6] transition-all shadow-lg"
                >
                  <DoorOpen
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5"
                    style={{ color: proj.accent }}
                  />
                  <span>{proj.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Grand Hall: Magical Broom Instruction Popup + Secret Vault Controls */}
      {inBanquetHall && (
        <>
          <div className="broom-card fixed top-28 sm:top-24 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-lg">
            <div className="p-4 rounded-2xl bg-[#0b0912]/95 border border-amber-400/60 shadow-[0_0_40px_rgba(212,175,55,0.28)] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-400/25 to-purple-500/25 border border-amber-400/60 flex items-center justify-center shrink-0 animate-pulse">
                  <Wand2 className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-amber-300 uppercase">
                    MAGICAL BROOMSTICK • CLICK TO PICK UP
                  </div>
                  <p className="text-xs text-white/85 mt-0.5 leading-relaxed">
                    Click the hovering{" "}
                    <span className="text-amber-300 font-semibold">
                      Magical Broomstick
                    </span>{" "}
                    in the hall to soar between the clouds &amp; unlock Achievements!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleStartCloudFlight}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pick Up Broom</span>
              </button>
            </div>
          </div>

          {!hasKey && (
            <div className="vault-action fixed bottom-20 left-6 sm:left-12 z-30 flex flex-wrap gap-2">
              {!matOpen ? (
                <button
                  type="button"
                  onClick={() => setShowVaultCodeModal(true)}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition shadow-2xl"
                >
                  Enter Secret Lever Code (Skills Key)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setInSecretRoom(true)}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition shadow-2xl"
                >
                  Descend Secret Stairs
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Cloud Flight Mode HUD */}
      {inCloudFlight && (
        <div className="room-hud fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/95 border border-amber-400/50 shadow-[0_0_50px_rgba(147,51,234,0.35)]">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-amber-300 uppercase flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                CLOUD FLIGHT • SCROLL TO FLY BROOM &amp; REVEAL ACHIEVEMENTS ({cloudAchIndex + 1}/{ACHIEVEMENTS.length})
              </span>
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-xl sm:text-2xl font-bold text-[#f4efe6] mt-1">
              {activeAchievement.badge}: {activeAchievement.title}
            </h2>
            <p className="text-xs text-white/75 mt-0.5">
              {activeAchievement.detail} ({activeAchievement.year})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeAchievement.certUrl && (
              <a
                href={activeAchievement.certUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.14em] hover:bg-amber-500/30 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Certificate</span>
              </a>
            )}
            {activeAchievement.certUrl2 && (
              <a
                href={activeAchievement.certUrl2}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.14em] hover:bg-amber-500/30 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Cert 2</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleExitCloudFlight}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
            >
              <X className="w-4 h-4" />
              <span>Return to Grand Hall</span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle status toast */}
      {mysteryMsg && !inSecretRoom && !inMysteryRoom && !inCloudFlight && (
        <div className="room-message fixed top-24 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-[#0b0912]/92 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-xs shadow-xl flex items-center gap-3">
          <span>{mysteryMsg}</span>
          <button
            type="button"
            onClick={() => setMysteryMsg(null)}
            className="text-white/60 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Inside Secret Room Under the Mat HUD */}
      {inSecretRoom && (
        <div className="room-hud fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/92 backdrop-blur-lg border border-amber-500/45 shadow-2xl">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-amber-400 uppercase">
              SECRET VAULT UNDER THE MAT • SCROLL TO EXPLORE
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              {hasKey
                ? "Golden Key Collected!"
                : lockerUnlocked
                ? "Locker #03 Unlocked — Pick Up the Key!"
                : "4 Locked Steel Lockers"}
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              {hasKey
                ? "Return upstairs to the Upper Gallery and click the Mystery Door to enter the Skills Chamber."
                : lockerUnlocked
                ? "Click the glowing Golden Key inside Locker #03 to pick it up."
                : "Click any of the 4 lockers on the wall and enter the 3×3 pattern to find the Golden Key."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lockerUnlocked && !hasKey && (
              <button
                type="button"
                onClick={() => {
                  setHasKey(true);
                  setMysteryMsg(
                    "Golden Key collected! Head back to the Upper Gallery Mystery Door."
                  );
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
              >
                <KeyRound className="w-4 h-4" />
                <span>Pick Up Golden Key</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                restoreScrollProgress(0.9);
                setInSecretRoom(false);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] hover:bg-white/20 transition"
            >
              <X className="w-4 h-4" />
              <span>Return to Hall</span>
            </button>
          </div>
        </div>
      )}

      {/* Inside Big Mystery Room HUD (Skills with Icons) */}
      {inMysteryRoom && (
        <div className="room-hud fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/92 backdrop-blur-lg border border-purple-500/45 shadow-2xl">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-purple-400 uppercase">
              SKILLS CHAMBER UNLOCKED • SCROLL TO EXPLORE 360°
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              Technical Arsenal &amp; Core Skills
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              Scroll 360° around the chamber to inspect Languages, Frameworks, AI/ML, Cybersecurity, Databases &amp; Coursework with icons.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              restoreScrollProgress(.755);
              setMysteryOpen(false);
              setInMysteryRoom(false);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
          >
            <X className="w-4 h-4" />
            <span>Exit Skills Chamber</span>
          </button>
        </div>
      )}

      {/* Scroll-Driven 1st Room Walkthrough Banner (with CyberGuard AI Action Buttons!) */}
      {inFirstRoomScroll && (
        <div className="tour-card fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-xl pointer-events-auto">
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0b0912]/95 border border-purple-500/55 text-center shadow-2xl">
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-purple-300 uppercase">
              PROJECT 01 • CYBERGUARD AI
            </div>
            <p className="text-xs text-white/85 mt-1">
              Scroll to rotate toward the{" "}
              <span className="text-amber-300 font-semibold">
                Full-Wall Live Sandbox
              </span>{" "}
              or use the quick actions below:
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  enterProject("cyberguard-ai");
                  restoreScrollProgress(0.75);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-amber-500/30 transition"
              >
                <Sparkles className="w-3 h-3" />
                <span className="wide-label">Face Sandbox Wall</span><span className="phone-label">View wall</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFlatSandbox(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-500/25 border border-purple-400/60 text-purple-100 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-bold uppercase tracking-[0.12em] hover:bg-purple-500/40 transition"
              >
                <span>Open sandbox</span>
              </button>
              {PROJECT_ROOMS[0].liveUrl && (
                <a
                  href={PROJECT_ROOMS[0].liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] hover:bg-emerald-500/30 transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Live Site</span>
                </a>
              )}
              {PROJECT_ROOMS[0].githubUrl && (
                <a
                  href={PROJECT_ROOMS[0].githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-white font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] hover:bg-white/20 transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inside 360° Project Room HUD (with Scroll-to-Wall Sandbox Instruction) */}
      {currentProject && (
        <div className="project-hud room-hud fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/95 border border-white/15 shadow-2xl">
          <div>
            <div
              className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] uppercase"
              style={{ color: currentProject.accent }}
            >
              <span className="wide-label">Scroll inside the wall to browse · Scroll outside to turn</span>
              <span className="phone-label">Swipe up or down to turn</span>
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              {currentProject.name}
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              {currentProject.tagline} • {currentProject.stack.join(" · ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => restoreScrollProgress(0.75)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.14em] hover:bg-amber-500/30 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="wide-label">Face Sandbox Wall</span><span className="phone-label">View wall</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFlatSandbox(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-purple-500/25 border border-purple-400/60 text-purple-100 font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.14em] hover:bg-purple-500/40 transition"
            >
              <span>Open sandbox</span>
            </button>
            {currentProject.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] hover:bg-emerald-500/30 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Site</span>
              </a>
            )}
            {currentProject.githubUrl && (
              <a
                href={currentProject.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] hover:bg-white/20 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleExitProjectRoom}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
            >
              <X className="w-4 h-4" />
              <span className="wide-label">Exit to Hallway</span><span className="phone-label">Exit</span>
            </button>
          </div>
        </div>
      )}

      {showFlatSandbox && (currentProject || inFirstRoomScroll) && (
        <div className="sandbox-bar fixed inset-x-0 top-0 h-16 z-[70] flex items-center justify-between gap-3 bg-[#0e0b16] px-4 border-b border-white/15">
          <span className="font-[family-name:var(--font-cinzel)] font-bold">
            {(currentProject ?? PROJECT_ROOMS[0]).name}
          </span>
          {(currentProject ?? PROJECT_ROOMS[0]).liveUrl && (
            <a
              href={(currentProject ?? PROJECT_ROOMS[0]).liveUrl}
              target="_blank"
              rel="noreferrer"
              className="sandbox-live"
            >
              Live site <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            onClick={() => setShowFlatSandbox(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-xs font-bold uppercase tracking-wider"
          >
            <X className="w-4 h-4" />
            <span className="wide-label">Back to 3D Room</span><span className="phone-label">Back</span>
          </button>
        </div>
      )}

      {/* Bottom-Left Persistent Chapter Ticker (hidden on mobile when corridor buttons are shown to prevent overlap) */}
      {heroOpacity === 0 && !activeRoom && !inCloudFlight && !inMysteryRoom && !inSecretRoom && (
        <div className={`fixed bottom-6 left-4 sm:left-12 z-30 pointer-events-none items-center gap-3 sm:gap-4 ${inCorridor ? "hidden sm:flex" : "flex"}`}>
          <div
            className="w-2.5 h-2.5 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: activeChapter.accent,
              boxShadow: `0 0 14px ${activeChapter.accent}`,
            }}
          />
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] tracking-[0.26em] text-[#f4efe6]/90 uppercase">
              {activeChapter.name}
            </div>
            <div className="mt-1.5 w-36 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${Math.round(scrollProgress * 100)}%`,
                  backgroundColor: activeChapter.accent,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Giant Scroll Track Driving the 3D Walkthrough & Cloud Flight */}
      <div
        ref={trackRef}
        className="manor-track relative h-[560vh] w-full pointer-events-none"
      />
    </div>
  );
}
