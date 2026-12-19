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

export interface ProjectRoomInfo {
  id: string;
  name: string;
  tagline: string;
  stack: string[];
  accent: string;
  sandboxPath: string;
  liveUrl?: string;
  githubUrl?: string;
  highlights: Array<{ title: string; desc: string; tag: string }>;
}

export interface CertificateSpec {
  id: string;
  issuer: string;
  title: string;
  subtitle: string;
  year: string;
  accent: string;
  certUrl?: string;
}

export interface SkillCategorySpec {
  id: string;
  title: string;
  accent: string;
  items: Array<{ name: string; iconKey: string }>;
}

export interface ExperienceSpec {
  id: string;
  role: string;
  company: string;
  period: string;
  accent: string;
  bullets: string[];
}

export interface AchievementSpec {
  id: string;
  badge: string;
  title: string;
  detail: string;
  year: string;
  accent: string;
  certUrl?: string;
  certUrl2?: string;
}

export const PORTFOLIO_PROFILE = {
  name: "Siddhartha Singh",
  role: "Full-Stack, AI/ML & Security Engineer",
  phone: "+91 9335692970",
  email: "6387siddhartha@gmail.com",
  college: "Pranveer Singh Institute of Technology, Kanpur",
  degree: "B.Tech. in Computer Science Engineering • CGPA: 7.3/10",
  graduation: "Sep 2024 – Jul 2028",
  location: "Kanpur, Uttar Pradesh",
  github: "https://github.com/Siddhartha39",
  linkedin: "https://www.linkedin.com/in/siddhartha-singh-3939s",
  portfolioUrl: "https://siddharthaportfolio3939.vercel.app/",
  resumeUrl: "https://drive.google.com/file/d/1Y-Zm8PpR7j4_a__4mFnIQ4BZe8_vtXxu/view",
};

export const PROJECT_ROOMS: ProjectRoomInfo[] = [
  {
    id: "cyberguard-ai",
    name: "CyberGuard AI",
    tagline: "Phishing Detector, SOC Copilot & Real-Time Security Suite",
    stack: ["Python", "React", "FastAPI", "Scikit-learn", "NLP", "RAG"],
    accent: "#a855f7",
    sandboxPath: "/sandbox/cyberguard-ai?live=https%3A%2F%2Fcyberguard-aii.vercel.app%2F",
    liveUrl: "https://cyberguard-aii.vercel.app/",
    githubUrl: "https://github.com/Siddhartha39/Cyberguard-AI",
    highlights: [
      {
        title: "Ensemble Phishing & Brand Impersonation Engine",
        desc: "Combines URL analysis, ensemble ML, DNS/TLS inspection, and 64-bit perceptual hashing to flag malicious domains.",
        tag: "ML + SECURITY",
      },
      {
        title: "RAG-Powered SOC Copilot",
        desc: "Retrieves context over DNS, TLS, and DOM telemetry to explain active threats and suggest actionable remediation.",
        tag: "AI / RAG",
      },
      {
        title: "Chrome Extension + Android + HIBP",
        desc: "Real-time browser URL scans, Android security companion, and Have I Been Pwned + Shannon entropy password checks.",
        tag: "FULL SUITE",
      },
    ],
  },
  {
    id: "safepath",
    name: "SafePath",
    tagline: "Real-Time Road Safety & Hazard Reporting Network",
    stack: ["React", "Node.js", "Express.js", "MongoDB", "WebSockets", "GPS"],
    accent: "#2dd4bf",
    sandboxPath: "/sandbox/safepath",
    githubUrl: "https://github.com/Siddhartha39/Safepath",
    highlights: [
      {
        title: "Live GPS & WebSocket Hazard Alerts",
        desc: "Lets commuters report accidents, roadblocks, and hazards in real time with instant geospatial broadcast.",
        tag: "REAL-TIME",
      },
      {
        title: "Low-Latency MongoDB Pipeline",
        desc: "Optimized MongoDB indexing, queries, and reporting workflows to deliver hazard alerts significantly faster.",
        tag: "PERFORMANCE",
      },
      {
        title: "Commuter Safety Telemetry",
        desc: "Streams live route risk zones and incident confirmations to nearby drivers using persistent WebSocket channels.",
        tag: "GPS + WS",
      },
    ],
  },
  {
    id: "campuskart",
    name: "CampusKart",
    tagline: "Patented Campus Marketplace & Live Opportunity Feed",
    stack: ["React", "Node.js", "MongoDB", "WebSockets"],
    accent: "#d4af37",
    sandboxPath: "/sandbox/campuskart?live=https%3A%2F%2Fwww.campuskart.shop%2F",
    liveUrl: "https://www.campuskart.shop/",
    githubUrl: "https://github.com/Siddhartha39/campuskart_93",
    highlights: [
      {
        title: "Interactive Campus Marketplace",
        desc: "Built image-rich product listings with real-time peer-to-peer chat, comments, and instant sharing.",
        tag: "PATENTED",
      },
      {
        title: "Live Internship & Event Streams",
        desc: "WebSocket-powered live feeds for internships, placements, campus events, and upcoming hackathons.",
        tag: "WEBSOCKETS",
      },
      {
        title: "Verified Student Ecosystem",
        desc: "Designed for fast campus discovery, seamless buyer-seller messaging, and community engagement.",
        tag: "FULL-STACK",
      },
    ],
  },
  {
    id: "swasthfarm",
    name: "SwasthFarm",
    tagline: "Smart Poultry Monitoring & Biosecurity AI Assistant",
    stack: ["HTML", "CSS", "JavaScript", "Firebase", "AI Chatbot"],
    accent: "#e11d48",
    sandboxPath: "/sandbox/swasthfarm?live=https%3A%2F%2Fswasthfarm.netlify.app%2F",
    liveUrl: "https://swasthfarm.netlify.app/",
    githubUrl: "https://github.com/Siddhartha39/SwasthFarm",
    highlights: [
      {
        title: "10,000+ Bird Telemetry & Alerts",
        desc: "Poultry management platform monitoring over 10,000 birds with automated weather and environmental alerts.",
        tag: "SCALE",
      },
      {
        title: "Biosecurity AI Chatbot",
        desc: "Integrated an AI assistant to answer farmers' questions about disease prevention, hygiene, and biosecurity.",
        tag: "AI CHATBOT",
      },
      {
        title: "Real-Time Firebase Sync",
        desc: "Cloud-backed shed logs, mortality tracking, and instant alert notifications for farm operators.",
        tag: "FIREBASE",
      },
    ],
  },
];

export const CERTIFICATES: CertificateSpec[] = [
  {
    id: "cert-techfest",
    issuer: "IIT BOMBAY • TECHFEST 2026–27",
    title: "College Ambassador",
    subtitle: "Selected as Official College Ambassador representing campus innovation at IIT Bombay Techfest.",
    year: "2026–27",
    accent: "#d4af37",
    certUrl: "https://i.ibb.co/bgJtWgbG/ca-iit-bombay.png",
  },
  {
    id: "cert-buildforge",
    issuer: "INVOQE • BUILDFORGE HACKATHON",
    title: "2nd Place Winner",
    subtitle: "Secured 2nd position overall at BuildForge Hackathon 2026 for rapid full-stack & AI engineering.",
    year: "2026",
    accent: "#a855f7",
    certUrl: "https://i.ibb.co/bMfH4Xz7/buildforge.jpg",
  },
  {
    id: "cert-patent",
    issuer: "INTELLECTUAL PROPERTY • PATENT",
    title: "CampusKart Patent",
    subtitle: "Awarded official Patent Certificate for CampusKart, a real-time campus marketplace & feed platform.",
    year: "2026",
    accent: "#d4af37",
    certUrl: "https://drive.google.com/file/d/1_tJ8aHVgBbpGfgFHh5ZfyA5qSUS-Dwnl/view?usp=sharing",
  },
  {
    id: "cert-techexpo",
    issuer: "TECH EXPO • WINNER",
    title: "Tech Expo Champion",
    subtitle: "Won 1st place at the annual Tech Expo for live hardware-software & security project demonstration.",
    year: "2025–26",
    accent: "#2dd4bf",
    certUrl: "https://erp.psit.ac.in/Document/Verify/PSITKNP28012557",
  },
  {
    id: "cert-protech-1",
    issuer: "PROTECH • CERTIFICATE I",
    title: "Protech Winner (I)",
    subtitle: "First-place technical project award at Protech for engineering excellence and live prototype delivery.",
    year: "2025",
    accent: "#e11d48",
    certUrl: "https://erp.psit.ac.in/Document/Verify/PSITKNP23062514",
  },
  {
    id: "cert-protech-2",
    issuer: "PROTECH • CERTIFICATE II",
    title: "Protech Winner (II)",
    subtitle: "Second consecutive Protech victory for building scalable AI & web security solutions.",
    year: "2026",
    accent: "#e11d48",
    certUrl: "https://erp.psit.ac.in/Document/Verify/PSITKNP23062510",
  },
  {
    id: "cert-sih",
    issuer: "SMART INDIA HACKATHON 2025",
    title: "Rank 13 / 500+ Teams",
    subtitle: "Ranked 13th among 500+ competing teams in the 2025 Smart India Hackathon internal selection round.",
    year: "2025",
    accent: "#cbd5e1",
  },
  {
    id: "cert-iit-finals",
    issuer: "IIT GUWAHATI & IIT BHUBANESWAR",
    title: "3× IIT Hackathon Finalist",
    subtitle: "Reached national hackathon finals twice at IIT Guwahati and once at IIT Bhubaneswar.",
    year: "2025–26",
    accent: "#a855f7",
  },
];

export const SKILL_CATEGORIES: SkillCategorySpec[] = [
  {
    id: "languages",
    title: "Languages",
    accent: "#a855f7",
    items: [
      { name: "C", iconKey: "c" },
      { name: "C++", iconKey: "cpp" },
      { name: "Python", iconKey: "python" },
      { name: "JavaScript", iconKey: "js" },
      { name: "TypeScript", iconKey: "ts" },
      { name: "HTML", iconKey: "html" },
      { name: "SQL", iconKey: "sql" },
    ],
  },
  {
    id: "frameworks",
    title: "Frameworks & Libraries",
    accent: "#2dd4bf",
    items: [
      { name: "React.js", iconKey: "react" },
      { name: "Node.js", iconKey: "node" },
      { name: "Express.js", iconKey: "express" },
      { name: "FastAPI", iconKey: "fastapi" },
      { name: "Tailwind CSS", iconKey: "tailwind" },
      { name: "Vite", iconKey: "vite" },
    ],
  },
  {
    id: "aiml",
    title: "AI / ML",
    accent: "#d4af37",
    items: [
      { name: "Scikit-learn", iconKey: "sklearn" },
      { name: "NLP Extraction", iconKey: "nlp" },
      { name: "Perceptual Hash", iconKey: "hash" },
      { name: "RAG Pipelines", iconKey: "rag" },
    ],
  },
  {
    id: "security",
    title: "Cybersecurity",
    accent: "#e11d48",
    items: [
      { name: "Phishing Detect", iconKey: "shield" },
      { name: "Threat Intel", iconKey: "radar" },
      { name: "TLS Inspection", iconKey: "lock" },
      { name: "Chrome Ext API", iconKey: "chrome" },
    ],
  },
  {
    id: "databases",
    title: "Databases & Tools",
    accent: "#38bdf8",
    items: [
      { name: "MongoDB", iconKey: "mongo" },
      { name: "MySQL", iconKey: "mysql" },
      { name: "Firebase", iconKey: "firebase" },
      { name: "Git & GitHub", iconKey: "git" },
      { name: "Docker", iconKey: "docker" },
      { name: "Postman", iconKey: "postman" },
      { name: "Playwright", iconKey: "playwright" },
    ],
  },
  {
    id: "coursework",
    title: "Core Coursework",
    accent: "#cbd5e1",
    items: [
      { name: "DSA", iconKey: "dsa" },
      { name: "OOP", iconKey: "oop" },
      { name: "DBMS", iconKey: "dbms" },
      { name: "OS", iconKey: "os" },
      { name: "Networks", iconKey: "net" },
    ],
  },
];

export const EXPERIENCES: ExperienceSpec[] = [
  {
    id: "handshake-ai",
    role: "AI Coding Agent Evaluator (Contract)",
    company: "Handshake AI",
    period: "December 2026 – Present",
    accent: "#a855f7",
    bullets: [
      "Work on multiple contract-based AI evaluation projects.",
      "Evaluate AI-generated code for accuracy, bugs, and efficiency.",
      "Test AI coding agents on real-world programming tasks.",
      "Provide technical feedback to improve AI model performance.",
    ],
  },
  {
    id: "freelance-dev",
    role: "Freelance Web Developer",
    company: "Remote",
    period: "Jan 2026 – Present",
    accent: "#2dd4bf",
    bullets: [
      "Renuvia Recycling: Built a responsive website and CRM to track customer inquiries, leads, and follow-ups.",
      "Galaxy Computers & Services: Built an e-commerce site and CRM to manage products, leads, follow-ups, and sales.",
    ],
  },
];

export const ACHIEVEMENTS: AchievementSpec[] = [
  {
    id: "ach-iitb",
    badge: "AMBASSADOR",
    title: "IIT Bombay Techfest 2026–27",
    detail: "Selected as a College Ambassador for Techfest 2026–27 at IIT Bombay.",
    year: "2026–27",
    accent: "#d4af37",
    certUrl: "https://i.ibb.co/bgJtWgbG/ca-iit-bombay.png",
  },
  {
    id: "ach-buildforge",
    badge: "2ND PLACE",
    title: "BuildForge Hackathon 2026",
    detail: "Placed 2nd at BuildForge Hackathon 2026, organized by Invoqe.",
    year: "2026",
    accent: "#a855f7",
    certUrl: "https://i.ibb.co/bMfH4Xz7/buildforge.jpg",
  },
  {
    id: "ach-iit-finals",
    badge: "3× FINALIST",
    title: "IIT Guwahati & IIT Bhubaneswar",
    detail: "Reached the hackathon finals twice at IIT Guwahati and once at IIT Bhubaneswar.",
    year: "2025–26",
    accent: "#2dd4bf",
  },
  {
    id: "ach-sih",
    badge: "TOP 3%",
    title: "Smart India Hackathon 2025",
    detail: "Ranked 13th among 500+ teams in the 2025 Smart India Hackathon internal round.",
    year: "2025",
    accent: "#38bdf8",
  },
  {
    id: "ach-patent",
    badge: "PATENT",
    title: "CampusKart Patent Certificate",
    detail: "Received an official patent certificate for CampusKart, a real-time campus marketplace.",
    year: "2026",
    accent: "#d4af37",
    certUrl: "https://drive.google.com/file/d/1_tJ8aHVgBbpGfgFHh5ZfyA5qSUS-Dwnl/view?usp=sharing",
  },
  {
    id: "ach-techexpo",
    badge: "1ST PLACE",
    title: "PSIT Tech Expo Winner",
    detail: "Won the PSIT Tech Expo for innovative full-stack and security engineering.",
    year: "2026",
    accent: "#e11d48",
    certUrl: "https://erp.psit.ac.in/Document/Verify/PSITKNP28012557",
  },
  {
    id: "ach-buildwithbharat",
    badge: "SEMIFINALIST",
    title: "Build With Bharat Hackathon — IIT Delhi",
    detail: "Reached the Semifinals at the Build With Bharat Hackathon hosted at IIT Delhi.",
    year: "2026",
    accent: "#38bdf8",
  },
  {
    id: "ach-protech",
    badge: "2× WINNER",
    title: "Protech Technical Winner",
    detail: "Won Protech twice for technical projects across consecutive editions.",
    year: "2025–26",
    accent: "#c084fc",
    certUrl: "https://erp.psit.ac.in/Document/Verify/PSITKNP23062514",
    certUrl2: "https://erp.psit.ac.in/Document/Verify/PSITKNP23062510",
  },
];

export const CHAPTERS: ChapterInfo[] = [
  {
    id: "main-gate",
    number: "CHAPTER I",
    name: "THE MAIN GATE",
    subtitle: "SIDDHARTHA SINGH",
    description:
      "Step through the wrought-iron gates into Siddhartha Singh's 3D Nevermore Portfolio—where AI, cybersecurity, and full-stack engineering come alive.",
    accent: "#d4af37",
    image: "/images/nevermore/nevermore-castle-real.jpg",
    range: [0, 0.20],
  },
  {
    id: "project-wing",
    number: "CHAPTER II",
    name: "THE PROJECT ROOMS",
    subtitle: "LIVE SANDBOXES & BUILDS",
    description:
      "Walk the candlelit wings lined with earned certificates. Enter each room to inspect one flagship project and interact with its live wall-sized website sandbox.",
    accent: "#e11d48",
    image: "/images/nevermore/stained-glass-dorm.jpg",
    range: [0.20, 0.58],
  },
  {
    id: "grand-stairs",
    number: "CHAPTER III",
    name: "THE CERTIFICATE GALLERY",
    subtitle: "ASCEND THE MANOR",
    description:
      "Climb the grand stone staircase past framed patents, hackathon victories, and unlock the Mystery Chamber of Skills.",
    accent: "#cbd5e1",
    image: "/images/nevermore/nightshade-library.jpg",
    range: [0.58, 0.74],
  },
  {
    id: "upper-floor",
    number: "CHAPTER IV",
    name: "THE UPPER GALLERY",
    subtitle: "SKILLS & SECRET VAULT",
    description:
      "Cross the upper gallery toward the Mystery Door (Skills Vault) or descend the grand stairs into the Hall of Experience.",
    accent: "#a855f7",
    image: "/images/nevermore/raven-ball-hall.jpg",
    range: [0.74, 0.87],
  },
  {
    id: "experience-hall",
    number: "CHAPTER V",
    name: "THE GRAND HALL",
    subtitle: "EXPERIENCE & MAGICAL BROOM",
    description:
      "Explore Siddhartha's work experience on the hall walls, then pick up the hovering Magical Broomstick to soar into the Clouds of Achievements.",
    accent: "#d4af37",
    image: "/images/nevermore/raven-ball-hall.jpg",
    range: [0.87, 1.0],
  },
];
