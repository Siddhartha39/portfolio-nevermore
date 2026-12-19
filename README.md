# Siddhartha Singh — 3D Nevermore Portfolio

An interactive 3D gothic-academia developer portfolio built with **Next.js 16**, **React 19**, **Three.js**, **TypeScript**, and **Tailwind CSS 4**. Visitors scroll through a full 3D Nevermore mansion—entering through the wrought-iron Main Gate, flipping the foyer power switchboard, exploring 360° Project Rooms with live embedded sandboxes, inspecting earned certificates, cracking multi-room clues to unlock an underground Secret Vault, opening the Mystery Door (Skills Vault), and riding the Magical Broomstick into the Clouds of Achievements.

🌐 **Live Site:** [siddhartha-portfolio-nevermore.vercel.app](https://siddhartha-portfolio-nevermore.vercel.app/)  
💻 **Repository:** [github.com/Siddhartha39/portfolio-nevermore](https://github.com/Siddhartha39/portfolio-nevermore)

---

## Tech Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, Turbopack) | `16.5.0` |
| **UI Library** | React & React DOM | `19.3.1` |
| **Language** | TypeScript | `^5` |
| **3D Engine** | Three.js (`WebGLRenderer`, `CSS3DRenderer`, `CSS3DObject`, `Raycaster`, `CatmullRomCurve3`) | `^0.187.0` (`@types/three`) |
| **Styling** | Tailwind CSS + `@tailwindcss/turbopack` + custom SVG gothic cursors | `4.3.3` |
| **Icons** | Lucide React | `^1.88.0` |
| **Database / Analytics** | Firebase (`firebase` SDK) | `^13.4.0` |
| **Deployment** | Vercel & Docker (`node:20-alpine` multi-stage `Dockerfile` + `docker-compose.yml`) | `output: "standalone"` |
| **Linting** | ESLint + `eslint-config-next` | `^10` / `16.5.0` |

---

## Portfolio Walkthrough & 3D Architecture

The entire 3D mansion is constructed procedurally inside [`src/components/NevermoreScene.tsx`](src/components/NevermoreScene.tsx) using data from [`src/data/portfolio.ts`](src/data/portfolio.ts):

### 1. Chapter I — The Main Gate & Foyer
- **Exterior Grounds & Castle Facade**: Moonlit sky (`createMoonTexture()`), starfield, periodic lightning flashes, animated wrought-iron front gates (`ManorGate`), garden-lined walkway, cypress trees, and twin gothic towers with slate roofs.
- **Foyer & Power Switchboard**: Features the interactive **Main Power Switchboard** on the West wall, custom framed portraits, stained-glass dorm mural, and corridor side tables with lamps and vintage rotary telephones.

### 2. Chapter II — The Project Rooms (`24 × 24`)
- Each project room door has a hinged `doorPivot` that smoothly swings open on click and shuts on exit, restoring the exact scroll and camera position outside the door.
- **Live Embedded Website Sandboxes (`CSS3DRenderer`)**: Uses Three.js `CSS3DRenderer` + `CSS3DObject` synced to the WebGL `camera` to project interactive live project previews (`/sandbox/[slug]`) directly onto wall-sized 3D screens—lazy-loaded only when entering a room to keep navigation smooth.
- **Featured Project Rooms**:
  - **CyberGuard AI** — Ensemble phishing detector, RAG-powered SOC Copilot, Chrome extension & Android security suite.
  - **SafePath** — Real-time road safety & hazard reporting network with GPS and WebSocket alerts.
  - **CampusKart** — Patented campus marketplace & WebSocket-powered live internship/event feed.
  - **SwasthFarm** — Smart poultry monitoring (10,000+ birds) & biosecurity AI assistant.

### 3. Chapter III — The Certificate Gallery
- **Grand Stone Staircase**: Lined with framed certificates, patent awards, and hackathon victories (IIT Bombay Techfest, BuildForge Hackathon, CampusKart Patent, PSIT Tech Expo, Protech, Smart India Hackathon, and IIT Guwahati / IIT Bhubaneswar finals).

### 4. Chapter IV — Upper Gallery, Secret Vault & Skills Chamber
- **Underground Secret Room (`yBase = -8.4`)**: Unlocked by discovering the 4-digit vault code (`4729`) and entering it on the wall-mounted lever (`VaultCodeModal`), revealing a secret hatch and stairs.
- **Locker Puzzle (`PatternLockModal`)**: Houses 4 steel lockers (`#01`–`#04`); cracking the `3 × 3` pattern lock on Locker #03 reveals the rotating 3D **Golden Key**.
- **Mystery Chamber (Skills Vault)**: Unlocking the double **Mystery Door** with the Golden Key swings both doors open, launches a flock of 9 articulated 3D ravens, and reveals Siddhartha's full technical skill stack.

### 5. Chapter V — The Grand Hall & Clouds of Achievements
- **Hall of Experience**: Crimson-burgundy damask & mahogany wainscoting walls (`36 × 36`) displaying work experience (Handshake AI, Freelance Web Development).
- **Magical Broomstick Flight**: Picking up the hovering broomstick (`witchRider.ts`) transitions into an aerial ascent into the **Clouds of Achievements**.

---

## Controls, Animations & Rendering

- **Scroll-Driven Camera Path**: A `THREE.CatmullRomCurve3` defines the walkthrough from outside the main gates through every wing and staircase, smoothed via exponential damping (`currentProgress += (targetProgress - currentProgress) * 0.045`).
- **360° Room & Hall Exploration**: Entering any Project Room, the Grand Hall, the Secret Room, or the Mystery Chamber switches to smooth orbital camera exploration driven by scroll and subtle mouse parallax.
- **Interactive Raycasting**: `THREE.Raycaster` handles clicks on 3D room doors, the Foyer switchboard lever, the vault lever, the Secret Room hatch, the 4 lockers, the Golden Key, the Mystery Door, and the Magical Broomstick.

---

## Project Structure

```text
├── Dockerfile                 # Multi-stage production container (node:20-alpine)
├── docker-compose.yml         # Container service mapped to port 3000
├── .env.example               # Environment variables template
src/
├── app/
│   ├── page.tsx               # Main 3D walkthrough, HUD overlays & puzzle modals
│   ├── sandbox/[slug]/        # Interactive project sandbox pages
│   ├── contact/page.tsx       # Contact page
│   ├── globals.css            # Tailwind v4 theme, keyframes & custom gothic cursors
│   └── layout.tsx             # Root layout & Google Fonts
├── components/
│   ├── NevermoreScene.tsx     # Core Three.js + CSS3DRenderer 3D mansion & animations
│   ├── ManorGate.tsx          # Animated entrance gates
│   ├── PatternLockModal.tsx   # 3x3 pattern lock UI for Secret Room lockers
│   ├── VaultCodeModal.tsx     # 4-digit secret vault keypad modal
│   ├── Preloader.tsx          # Initial loading screen
│   ├── Navbar.tsx             # Top navigation bar
│   ├── witchRider.ts          # Magical broomstick flight sequence
│   ├── corridorCat.ts         # Animated corridor cat
│   └── manor*.ts              # Procedural sky, ravens, garden, details & textures
└── data/
    └── portfolio.ts           # Profile, projects, skills, certificates, experience & chapters
```

---

## Getting Started

### Local Development
```bash
npm install
npm run dev
```

### Docker Deployment
```bash
docker compose up -d --build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
