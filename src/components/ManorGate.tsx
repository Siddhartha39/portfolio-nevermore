"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Mail, Menu, Moon, Sun, Trophy, X } from "lucide-react";
import { PORTFOLIO_PROFILE as profile } from "@/data/portfolio";
import "./manor.css";

const stops = [
  ["Home", 0], ["Projects", .355], ["Certificates", .65],
  ["Skills", .755], ["Experience", .92],
] as const;

type Navigate = (progress: number) => void;

export function ManorNav({ progress, navigate, day, toggle }: {
  progress: number;
  navigate: Navigate;
  day: boolean;
  toggle: () => void;
}) {
  const [open, setOpen] = useState(false);
  const active = progress < .2 ? 0 : progress < .58 ? 1 : progress < .74 ? 2 : progress < .87 ? 3 : 4;
  function go(position: number) {
    setOpen(false);
    navigate(position);
  }
  return (
    <header className="manor-nav" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <button className="crest" aria-label="Back to the gate" onClick={() => go(0)}>
        <svg viewBox="0 0 64 68" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M32 2 59 34 32 66 5 34Z M32 9 55 34 32 59 9 34Z" strokeWidth=".8"/>
          <path d="m32 0 3 7-3 7-3-7zM0 34l7-2 6 2-6 2zm64 0-7-2-6 2 6 2zM32 68l3-7-3-7-3 7z" fill="currentColor"/>
        </svg>
        <span>SS</span>
      </button>
      <nav aria-label="Portfolio" className={open ? "expanded" : ""}>
        {stops.map(([label, position], i) => (
          <button key={label} aria-current={active === i ? "location" : undefined} onClick={() => go(position)}>{label}</button>
        ))}
        <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15}/></a>
      </nav>
      <div className="nav-actions">
        <button className="sun-switch" aria-label={day ? "Switch to night" : "Switch to day"} onClick={toggle}>
          {day ? <Moon size={19}/> : <Sun size={20}/>}
        </button>
        <a className="contact-link" href={`mailto:${profile.email}`}>Contact <ArrowUpRight size={16}/></a>
        <button className="menu-switch" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X/> : <Menu/>}
        </button>
      </div>
    </header>
  );
}

function Ambience() {
  const context = useRef<AudioContext | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { void context.current?.close(); }, []);
  async function toggle() {
    if (!context.current) {
      const audio = new AudioContext();
      context.current = audio;
      // Slow, independent swells over a quiet D minor chord.
      [73.42, 110, 146.83, 174.61, 220.25, 329.63].forEach((hz, i) => {
        const note = audio.createOscillator();
        const volume = audio.createGain();
        const swell = audio.createOscillator();
        const depth = audio.createGain();
        note.frequency.value = hz;
        swell.frequency.value = .035 + i * .014;
        depth.gain.value = .012 / (1 + i);
        volume.gain.value = depth.gain.value;
        swell.connect(depth).connect(volume.gain);
        note.connect(volume).connect(audio.destination);
        swell.start();
        note.start();
      });
    }
    const audio = context.current;
    if (playing) await audio.suspend();
    else await audio.resume();
    setPlaying(audio.state === "running");
  }
  return <button className="sound" aria-label="Ambient sound" onClick={toggle} aria-pressed={playing}>
    <span aria-hidden="true">{[6,14,21,10,17,7].map(h => <i key={h} style={{height:h, animationDelay: `-${h/10}s`}}/>)}</span>
    Sound {playing ? "on" : "off"}
  </button>;
}

export function ManorGate({ opacity, navigate, fly }: {
  opacity: number;
  navigate: Navigate;
  fly: () => void;
}) {
  return (
    <section className="manor-gate" style={{opacity}} inert={opacity < .45}>
      <div className="fireflies" aria-hidden="true">
        {Array.from({length: 32}, (_, i) => <i key={i} style={{
          left: (i * 37 % 99) + "%", top: (23 + i * 53 % 76) + "%",
          animationDuration: (6 + i % 7) + "s", animationDelay: -i * 1.37 + "s",
        }}/>)}
      </div>
      <div className="gate-copy">
        <div className="kicker"><span/> Interactive portfolio</div>
        <h1>Siddhartha <strong>Singh</strong></h1>
        <p>Full-Stack Developer <b>✦</b> AI/ML <b>✦</b> Cybersecurity</p>
        <div className="gate-actions">
          <button onClick={() => navigate(.355)}>Explore projects <ArrowRight size={18}/></button>
          <button onClick={fly}><Trophy size={17}/> Achievements</button>
        </div>
      </div>
      <footer>
        <div className="networks">
          <a href={profile.github} aria-label="GitHub" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.38.96.11-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.3 1.2-3.12-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.08.75.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/></svg>
          </a>
          <a href={profile.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor"><path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2ZM4.5 9h3v10.5h-3zM6 4a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 6 4Zm4 5v10.5h3v-5.4c0-3.1 3.6-3.3 3.6 0v5.4h3.1v-6c0-5.9-5.2-5-6.7-3V9Z"/></svg>
          </a>
          <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={22}/></a>
        </div>
        <button className="enter" onClick={() => navigate(.247)}>Scroll to enter <ChevronDown size={19}/></button>
        <Ambience/>
      </footer>
    </section>
  );
}
