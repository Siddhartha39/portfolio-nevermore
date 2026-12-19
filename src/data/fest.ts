export interface ChapterInfo {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  accent: string;
  image: string;
  range: [number, number];
}

export interface ClubRoomInfo {
  id: string;
  name: string;
  tagline: string;
  accent: string;
  events: Array<{ title: string; date: string; prize: string; desc: string }>;
}

export const CLUB_ROOMS: ClubRoomInfo[] = [
  {
    id: "ai-guild",
    name: "AI & Coding Guild",
    tagline: "Algorithms, Agents & Midnight Sprints",
    accent: "#a855f7",
    events: [
      { title: "Midnight 36H Hackathon", date: "Day 1–2", prize: "₹3,00,000", desc: "Build autonomous AI & full-stack systems through the night." },
      { title: "Typewriter Algo Duel", date: "Day 2 • 10 AM", prize: "₹75,000", desc: "ICPC-style competitive programming gauntlet." },
      { title: "Autonomous AI Agents Lab", date: "Day 1 • 11 AM", prize: "Certificate", desc: "Hands-on workshop on tool-use & multi-agent workflows." },
      { title: "Prompt & Model Arena", date: "Day 3 • 11 AM", prize: "₹50,000", desc: "Optimize reasoning & latency on live benchmarks." },
    ],
  },
  {
    id: "robotics-lab",
    name: "Nightshade Robotics",
    tagline: "Combat Bots, Drones & Embedded Systems",
    accent: "#2dd4bf",
    events: [
      { title: "Poe Cup RoboWars", date: "Day 2 • 1 PM", prize: "₹2,00,000", desc: "15kg & 30kg combat robots clash in the obsidian arena." },
      { title: "Midnight FPV Drone GP", date: "Day 1 • 5 PM", prize: "₹1,00,000", desc: "High-speed neon obstacle course raced via FPV telemetry." },
      { title: "Hardware Buildathon", date: "Day 2–3 • 24H", prize: "₹1,20,000", desc: "ESP32, FPGA, and sensor kits provided on-site." },
      { title: "ROS2 Rover Navigation", date: "Day 3 • 10 AM", prize: "Certificate", desc: "SLAM mapping and LiDAR obstacle avoidance." },
    ],
  },
  {
    id: "cybersec-club",
    name: "CyberSec & CTF Society",
    tagline: "Cryptography, Exploits & Digital Forensics",
    accent: "#cbd5e1",
    events: [
      { title: "Nightshade ZeroDay CTF", date: "Day 1 • 10 PM", prize: "₹85,000", desc: "Jeopardy-style binary exploitation, web & crypto vault." },
      { title: "Forensics Mystery Trail", date: "Day 2 • 3 PM", prize: "₹45,000", desc: "Decode hidden artifacts across the Nevermore archives." },
      { title: "Red Team vs Blue Team", date: "Day 3 • 1 PM", prize: "₹60,000", desc: "Live attack-defense network simulation." },
      { title: "Zero-Trust Architecture", date: "Day 2 • 4 PM", prize: "Certificate", desc: "Practical security hardening workshop." },
    ],
  },
];

export const CHAPTERS: ChapterInfo[] = [
  {
    id: "main-gate",
    number: "CHAPTER I",
    name: "THE MAIN GATE",
    subtitle: "NEVERMORE ACADEMY",
    description:
      "Stand before the wrought-iron gates of Nevermore. Beyond the mist-shrouded towers lies Ignitia'27—three nights of nocturnal code, robotics, and mystery.",
    accent: "#d4af37",
    image: "/images/nevermore/nevermore-castle-real.jpg",
    range: [0, 0.22],
  },
  {
    id: "east-wing",
    number: "CHAPTER II",
    name: "THE CLUB HALLS",
    subtitle: "SOCIETIES & WORKSHOPS",
    description:
      "Turn through the candlelit East Wing where student clubs—AI Guild, Nightshade CyberSec, and Robotics—host live demos and midnight sprints.",
    accent: "#e11d48",
    image: "/images/nevermore/stained-glass-dorm.jpg",
    range: [0.22, 0.54],
  },
  {
    id: "grand-stairs",
    number: "CHAPTER III",
    name: "THE GRAND STAIRCASE",
    subtitle: "ASCEND THE MANOR",
    description:
      "Climb the creaking stone staircase beneath hanging iron chandeliers to reach the upper gallery of Ignitia'27.",
    accent: "#cbd5e1",
    image: "/images/nevermore/nightshade-library.jpg",
    range: [0.54, 0.78],
  },
  {
    id: "upper-floor",
    number: "CHAPTER IV",
    name: "THE UPPER GALLERY",
    subtitle: "STAIRS TO THE BANQUET HALL",
    description:
      "Cross the upper gallery, turn east, and descend the grand stairs into the candlelit Banquet & Parlour Hall.",
    accent: "#e11d48",
    image: "/images/nevermore/raven-ball-hall.jpg",
    range: [0.74, 0.88],
  },
  {
    id: "banquet-hall",
    number: "CHAPTER V",
    name: "THE BANQUET HALL",
    subtitle: "PARLOUR & GRAND FINALE",
    description:
      "Surround the grand dining hall lit by chandeliers and table lamps—featuring vintage parlour artifacts and your final invitation to Ignitia'27.",
    accent: "#d4af37",
    image: "/images/nevermore/raven-ball-hall.jpg",
    range: [0.88, 1.0],
  },
];

export interface FestItem {
  slug: string;
  title: string;
  category: string;
  prize: string;
  teamSize: string;
  date: string;
  accent: string;
  image: string;
  summary: string;
}

export const EVENTS: FestItem[] = [
  {
    slug: "raven-ball-night",
    title: "The Rave'n Midnight Pro-Night",
    category: "Pro-Night",
    prize: "Main Hall",
    teamSize: "All Passes",
    date: "Day 2 • 9:00 PM",
    accent: "#e11d48",
    image: "/images/nevermore/raven-ball-hall.jpg",
    summary: "Monochrome dress code, cello-synth fusion, and dramatic crimson projection mapping.",
  },
  {
    slug: "nevermore-keynote",
    title: "Outcast Founders & AI Summit",
    category: "Summit",
    prize: "Open Pass",
    teamSize: "Individual",
    date: "Day 1 • 11:00 AM",
    accent: "#a855f7",
    image: "/images/nevermore/nevermore-mansion.jpg",
    summary: "Unfiltered stories from unconventional builders who broke the mold in tech.",
  },
  {
    slug: "nightshade-expo",
    title: "Nightshade Secret Tech Expo",
    category: "Showcase",
    prize: "Exhibition",
    teamSize: "1–4",
    date: "All 3 Days",
    accent: "#2dd4bf",
    image: "/images/nevermore/nightshade-library.jpg",
    summary: "Interactive gothic-tech installations, VR mysteries, and autonomous drones.",
  },
  {
    slug: "poe-cup-pitch",
    title: "The Poe Cup Startup Pitch",
    category: "Venture",
    prize: "₹1,50,000",
    teamSize: "1–3",
    date: "Day 3 • 2:00 PM",
    accent: "#d4af37",
    image: "/images/nevermore/stained-glass-dorm.jpg",
    summary: "Present your boldest venture in a high-stakes pitch before alumni investors.",
  },
];

export const COMPETITIONS: FestItem[] = [
  {
    slug: "poe-cup-robowars",
    title: "Poe Cup RoboWars",
    category: "Robotics",
    prize: "₹2,00,000",
    teamSize: "2–5",
    date: "Day 2 • 1:00 PM",
    accent: "#e11d48",
    image: "/images/nevermore/raven-ball-hall.jpg",
    summary: "15kg & 30kg combat machines duel inside a reinforced obsidian arena.",
  },
  {
    slug: "hyde-cipher-ctf",
    title: "Nightshade ZeroDay CTF",
    category: "Cybersecurity",
    prize: "₹85,000",
    teamSize: "1–4",
    date: "Day 1 • 10:00 PM",
    accent: "#a855f7",
    image: "/images/nevermore/nightshade-library.jpg",
    summary: "Crack encrypted clues, exploit binaries, and uncover the hidden vault.",
  },
  {
    slug: "raven-drone-gp",
    title: "Midnight FPV Drone GP",
    category: "Aerospace",
    prize: "₹1,00,000",
    teamSize: "1–3",
    date: "Day 1 • 5:00 PM",
    accent: "#2dd4bf",
    image: "/images/nevermore/nevermore-mansion.jpg",
    summary: "Navigate mist-filled gothic arches at breakneck speed using FPV telemetry.",
  },
  {
    slug: "typewriter-algo",
    title: "Typewriter Algo Duel",
    category: "Programming",
    prize: "₹75,000",
    teamSize: "1–2",
    date: "Day 2 • 10:00 AM",
    accent: "#cbd5e1",
    image: "/images/nevermore/stained-glass-dorm.jpg",
    summary: "Pure algorithmic speed-coding under relentless clock pressure.",
  },
];

export const WORKSHOPS: FestItem[] = [
  {
    slug: "dark-agents-ai",
    title: "Autonomous AI Agents & Tool Use",
    category: "AI / ML",
    prize: "Certificate",
    teamSize: "Individual",
    date: "Day 1 • 11:00 AM",
    accent: "#a855f7",
    image: "/images/nevermore/stained-glass-dorm.jpg",
    summary: "Build reasoning agents, memory pipelines, and multi-step tool workflows.",
  },
  {
    slug: "gothic-shaders",
    title: "Atmospheric Three.js & GLSL Shaders",
    category: "Graphics",
    prize: "Certificate",
    teamSize: "Individual",
    date: "Day 2 • 11:00 AM",
    accent: "#e11d48",
    image: "/images/nevermore/raven-ball-hall.jpg",
    summary: "Craft stained-glass lighting, volumetric fog, and interactive 3D corridors.",
  },
  {
    slug: "autonomous-rovers",
    title: "ROS2 & Night-Vision Navigation",
    category: "Robotics",
    prize: "Certificate",
    teamSize: "Individual",
    date: "Day 3 • 10:00 AM",
    accent: "#2dd4bf",
    image: "/images/nevermore/nightshade-library.jpg",
    summary: "LiDAR mapping and autonomous obstacle avoidance on live rover kits.",
  },
];

export const HACKATHONS: FestItem[] = [
  {
    slug: "midnight-hack-36",
    title: "The Midnight 36H Hackathon",
    category: "Full-Stack & AI",
    prize: "₹3,00,000",
    teamSize: "2–4",
    date: "Day 1–2 • 36 Hours",
    accent: "#a855f7",
    image: "/images/nevermore/nevermore-mansion.jpg",
    summary: "Code from dusk till dawn across AI Systems, Security, and Creative Tech tracks.",
  },
  {
    slug: "alchemy-hardware",
    title: "Nightshade Hardware Buildathon",
    category: "Hardware",
    prize: "₹1,20,000",
    teamSize: "2–4",
    date: "Day 2–3 • 24 Hours",
    accent: "#2dd4bf",
    image: "/images/nevermore/nightshade-library.jpg",
    summary: "Microcontrollers, sensors, and 3D-printed enclosures provided on-site.",
  },
];

export const SPONSORS = [
  { name: "Nevermore Cloud", tier: "Title Partner", accent: "#a855f7" },
  { name: "RavenSec Labs", tier: "Cybersecurity Partner", accent: "#e11d48" },
  { name: "Nightshade Robotics", tier: "Hardware Partner", accent: "#2dd4bf" },
  { name: "Typewriter Ventures", tier: "Startup Arena Partner", accent: "#d4af37" },
  { name: "Moonlight Audio", tier: "Rave'n Pro-Night Partner", accent: "#cbd5e1" },
  { name: "Obsidian AI", tier: "Hackathon Partner", accent: "#9333ea" },
];

export const TEAM_CONTACTS = [
  { role: "Overall Coordinator", name: "Aarav Mehta", email: "aarav@ignitia.org", phone: "+91 98765 43210" },
  { role: "Head of Events & Tech", name: "Diya Sharma", email: "events@ignitia.org", phone: "+91 98765 43211" },
  { role: "Sponsorship & PR", name: "Rohan Verma", email: "sponsors@ignitia.org", phone: "+91 98765 43212" },
  { role: "Hospitality & Passes", name: "Ananya Nair", email: "hospitality@ignitia.org", phone: "+91 98765 43213" },
];

export const FAQ_ITEMS = [
  {
    num: "01",
    q: "What is Ignitia'27 — Nevermore Edition?",
    a: "Ignitia'27 is our 3-day flagship technical, cybersecurity, robotics, and cultural festival reimagined with a gothic-academia theme—featuring 36-hour hackathons, combat robotics, workshops, and The Rave'n Pro-Night.",
  },
  {
    num: "02",
    q: "Who can enter the gates of Ignitia'27?",
    a: "All undergraduate, postgraduate, and high-school students with a valid student ID can register. Inter-college squads are welcome across every hackathon and competition.",
  },
  {
    num: "03",
    q: "How do I claim my Nevermore Crest / Pass?",
    a: "Click Register Now to generate your unique Ignitia ID. From there, you can unlock individual competitions, workshop seats, or an All-Access Rave'n Pass.",
  },
  {
    num: "04",
    q: "Is accommodation available for outstation guests?",
    a: "Yes—outstation participants can opt for on-campus dormitory accommodation during registration, complete with 24/7 shuttle and dining access.",
  },
  {
    num: "05",
    q: "Do I need to bring my own hardware kits?",
    a: "No. Registered workshop and Nightshade Buildathon teams receive curated microcontroller and sensor kits at the venue.",
  },
  {
    num: "06",
    q: "Is there a dress code for The Rave'n Ball?",
    a: "Monochrome black, plum, or silver attire is encouraged for The Rave'n Midnight Pro-Night, though all festival pass holders are welcome as they are.",
  },
];
