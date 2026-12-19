"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createCorridorCat } from "./corridorCat";
import { plantGarden } from "./manorGarden";
import { createUndead } from "./manorUndead";
import { createRavens } from "./manorRavens";
import { createManorSky } from "./manorSky";
import { createDetails, masonry } from "./manorDetails";
import { createWitchRider } from "./witchRider";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import {
  ACHIEVEMENTS,
  CERTIFICATES,
  EXPERIENCES,
  PROJECT_ROOMS,
  SKILL_CATEGORIES,
} from "@/data/portfolio";
import {
  createAchievementCardTexture,
  createBroomBeaconTexture,
  createCertificateTexture,
  createExperienceTexture,
  createSandboxHeaderTexture,
  createSkillCategoryTexture,
} from "./nevermoreTextures";

interface NevermoreSceneProps {
  expandedSandbox: boolean;
  scrollProgress: number;
  activeRoom: string | null;
  onSelectRoom: (roomId: string) => void;
  lightsOn: boolean;
  onToggleLights: () => void;
  onNearDoor: (projectId: string | null) => void;
  matOpen: boolean;
  onClickVaultSwitch: () => void;
  inSecretRoom: boolean;
  onEnterSecretRoom: (enter: boolean) => void;
  lockerUnlocked: boolean;
  onClickLocker: (lockerIndex: number) => void;
  hasKey: boolean;
  onPickupKey: () => void;
  mysteryOpen: boolean;
  inMysteryRoom: boolean;
  onOpenMysteryDoor: () => void;
  inCloudFlight: boolean;
  onPickupBroom: () => void;
  onMysteryDoorReady: () => void;
  onClickPortraitShort: () => void;
  firstRoomTour: boolean;
  onFinishFirstRoomTour: () => void;
  isDayMode: boolean;
}

function createCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Rich dark walnut/mahogany base
  ctx.fillStyle = "#18100d";
  ctx.fillRect(0, 0, 512, 512);

  // 2x2 Coffered gothic ceiling panels with gold/bronze trim
  const size = 256;
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      const x = gx * size;
      const y = gy * size;

      // Outer beam border
      ctx.fillStyle = "#261813";
      ctx.fillRect(x + 8, y + 8, size - 16, size - 16);

      // Recessed inner coffer
      const grad = ctx.createRadialGradient(
        x + size / 2,
        y + size / 2,
        12,
        x + size / 2,
        y + size / 2,
        size * 0.45
      );
      grad.addColorStop(0, "#241814");
      grad.addColorStop(1, "#0f0908");
      ctx.fillStyle = grad;
      ctx.fillRect(x + 26, y + 26, size - 52, size - 52);

      // Antique bronze/gold molding trim
      ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 26, y + 26, size - 52, size - 52);

      // Center diamond rosette
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-22, -22, 44, 44);
      ctx.fillStyle = "rgba(212, 175, 55, 0.22)";
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function createSlateRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#161f2b";
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + offset;
      ctx.fillStyle = (row + col) % 2 === 0 ? "#1b2636" : "#131b26";
      ctx.fillRect(x + 2, y + 2, 60, 28);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y + 2, 60, 28);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

interface PosterSpec {
  eyebrow: string;
  title: string;
  body: string;
  bullets?: string[];
  footer: string;
  accent: string;
}

function createPosterTexture(spec: PosterSpec): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#1d1229");
  grad.addColorStop(0.5, "#0d0914");
  grad.addColorStop(1, "#1e0f1c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Outer & inner gilded borders
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 720, 976);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 684, 940);

  // Header accent bar
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fillRect(44, 44, 680, 110);

  // Corner diamonds
  ctx.fillStyle = "#d4af37";
  [[44, 44], [724, 44], [44, 980], [724, 980]].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = spec.accent;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText(spec.eyebrow.slice(0, 38), 384, 108);

  // Wrapped Title (never overflows!)
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 46px Georgia, serif";
  const tWords = spec.title.split(" ");
  const tLines: string[] = [];
  let tCur = "";
  for (const w of tWords) {
    const test = tCur ? `${tCur} ${w}` : w;
    if (ctx.measureText(test).width > 610) {
      if (tCur) tLines.push(tCur);
      tCur = w;
    } else {
      tCur = test;
    }
  }
  if (tCur) tLines.push(tCur);
  tLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 384, 225 + idx * 56);
  });

  const dividerY = 225 + Math.min(3, tLines.length) * 56 + 10;
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(140, dividerY);
  ctx.lineTo(628, dividerY);
  ctx.stroke();

  // Bullet Points or Wrapped Body
  const bulletItems = spec.bullets && spec.bullets.length > 0
    ? spec.bullets
    : spec.body.split(/(?<=[.!?])\s+/).filter(Boolean);

  ctx.textAlign = "left";
  let cursorY = dividerY + 62;
  bulletItems.slice(0, 4).forEach((item) => {
    // Bullet dot
    ctx.fillStyle = spec.accent;
    ctx.beginPath();
    ctx.arc(88, cursorY - 9, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(244, 239, 230, 0.94)";
    ctx.font = "28px sans-serif";
    const words = item.split(" ");
    const bLines: string[] = [];
    let bCur = "";
    for (const w of words) {
      const test = bCur ? `${bCur} ${w}` : w;
      if (ctx.measureText(test).width > 565) {
        if (bCur) bLines.push(bCur);
        bCur = w;
      } else {
        bCur = test;
      }
    }
    if (bCur) bLines.push(bCur);
    bLines.forEach((bl) => {
      ctx.fillText(bl, 112, cursorY);
      cursorY += 38;
    });
    cursorY += 22;
  });

  // Footer pill
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fillRect(104, 868, 560, 66);
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(104, 868, 560, 66);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.fillText(spec.footer, 384, 909);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSwitchboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1c1512";
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MAIN POWER", 256, 86);
  ctx.fillText("SWITCHBOARD", 256, 128);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 165, 416, 360);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 24px monospace";
  ctx.fillText("CLICK LEVER", 256, 575);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVaultCodeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#081416";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#99f6e4";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("BANQUET VAULT", 256, 110);
  ctx.fillText("SECRET SWITCH CODE", 256, 154);

  ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 220, 360, 170);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 92px monospace";
  ctx.fillText("4729", 256, 336);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 22px monospace";
  ctx.fillText("ENTER AT BANQUET LEVER", 256, 480);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPatternClueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#100c18";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#e9d5ff";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SECRET LOCKER PATTERN", 256, 82);

  // 3x3 Grid coordinates
  const coords = [
    [136, 180], [256, 180], [376, 180],
    [136, 300], [256, 300], [376, 300],
    [136, 420], [256, 420], [376, 420],
  ];

  // Draw pattern path: 0 -> 1 -> 4 -> 7 -> 8 (1 -> 2 -> 5 -> 8 -> 9)
  const path = [0, 1, 4, 7, 8];
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  path.forEach((idx, i) => {
    const [x, y] = coords[idx];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Draw 9 dots
  coords.forEach(([x, y], idx) => {
    const inPath = path.includes(idx);
    ctx.fillStyle = inPath ? "#fbbf24" : "#475569";
    ctx.beginPath();
    ctx.arc(x, y, inPath ? 18 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#050508";
    ctx.font = "bold 16px monospace";
    ctx.fillText(String(idx + 1), x, y + 6);
  });

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 22px monospace";
  ctx.fillText("1 -> 2 -> 5 -> 8 -> 9", 256, 540);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMysterySignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#160912";
  ctx.fillRect(0, 0, 640, 160);
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 624, 144);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 42px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SKILLS CHAMBER", 320, 72);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CLICK TO ENTER SKILLS & TECH STACK", 320, 120);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHandlePointerTexture(accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0e0a12";
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 88);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CLICK HANDLE ->", 192, 56);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDoorSignTexture(title: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#120e16";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title.toUpperCase(), 256, 58);
  ctx.fillStyle = accent;
  ctx.font = "bold 18px monospace";
  ctx.fillText("CLICK DOOR TO ENTER ROOM", 256, 94);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSecretHatchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, 1024, 640);

  const grad = ctx.createRadialGradient(512, 320, 40, 512, 320, 540);
  grad.addColorStop(0, "#fde047");
  grad.addColorStop(1, "#d97706");
  ctx.fillStyle = grad;
  ctx.fillRect(18, 18, 988, 604);

  ctx.strokeStyle = "#1c1206";
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 976, 592);
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 940, 556);

  ctx.fillStyle = "#1c1206";
  ctx.textAlign = "center";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText("CLICK TO ENTER", 512, 275);
  ctx.font = "bold 68px Georgia, serif";
  ctx.fillText("SECRET ROOM", 512, 365);

  ctx.font = "bold 26px monospace";
  ctx.fillStyle = "#451a03";
  ctx.fillText("▼  DESCEND STAIRS TO THE VAULT  ▼", 512, 455);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLockerLabelTexture(num: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#11161f";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = "#fde047";
  ctx.font = "bold 52px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`#0${num}`, 128, 82);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBanquetWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Rich crimson-burgundy gothic damask upper wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 720);
  wallGrad.addColorStop(0, "#1a0710");
  wallGrad.addColorStop(0.5, "#2d0b19");
  wallGrad.addColorStop(1, "#1e0812");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1024, 720);

  // Subtle gilded gothic diamond damask pattern
  ctx.strokeStyle = "rgba(212, 175, 55, 0.14)";
  ctx.lineWidth = 2;
  for (let y = 70; y < 700; y += 96) {
    for (let x = 64; x < 1024; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(x + 28, y);
      ctx.lineTo(x, y + 34);
      ctx.lineTo(x - 28, y);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = "rgba(212, 175, 55, 0.12)";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ornate gold crown molding at top
  ctx.fillStyle = "#24130a";
  ctx.fillRect(0, 0, 1024, 48);
  ctx.fillStyle = "#d4af37";
  ctx.fillRect(0, 44, 1024, 8);

  // Dark carved mahogany wainscoting at bottom (y = 720..1024)
  ctx.fillStyle = "#1d1009";
  ctx.fillRect(0, 720, 1024, 304);
  ctx.fillStyle = "#d4af37";
  ctx.fillRect(0, 716, 1024, 8);

  // Recessed gold-trimmed gothic panels along wainscoting
  for (let px = 32; px < 1000; px += 192) {
    ctx.fillStyle = "#140b06";
    ctx.fillRect(px, 752, 160, 232);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(px, 752, 160, 232);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 14, 766, 132, 204);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createVaultSwitchPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#110d17";
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 364);
  ctx.fillStyle = "#2dd4bf";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SECRET VAULT", 128, 62);
  ctx.fillStyle = "#fde047";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CODE LEVER", 128, 96);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px monospace";
  ctx.fillText("CLICK TO ENTER", 128, 342);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// A repeating 12 m wall bay. The pattern and the relief share one texture.
function createClubWallTexture(index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1020;
  const ctx = canvas.getContext("2d")!;
  const [base, silk, thread] = [
    ["#201529", "#503455", "#c99bbf"],
    ["#0c2126", "#225055", "#8dbab2"],
    ["#2b121b", "#5c2836", "#d6a091"],
    ["#101e1b", "#314c39", "#bbc193"],
  ][index % 4];
  const wash = ctx.createLinearGradient(0, 0, 0, 1020);
  wash.addColorStop(0, "#100d13");
  wash.addColorStop(.15, base);
  wash.addColorStop(.54, silk);
  wash.addColorStop(.86, base);
  wash.addColorStop(1, "#160e0b");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1200, 1020);
  // Staggered damask leaves with a fine woven ground.
  ctx.fillStyle = ctx.strokeStyle = thread;
  ctx.globalAlpha = .16;
  for(let row=0;row<12;row++) for(let col=-1;col<=10;col++) {
    ctx.save();
    ctx.translate(col*120+(row%2)*60,row*80);
    for(const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      ctx.beginPath();
      ctx.moveTo(0,-43);
      ctx.bezierCurveTo(7,-19,52,-12,48,9);
      ctx.bezierCurveTo(44,26,13,26,0,51);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0,29);
      ctx.bezierCurveTo(3,0,40,13,28,-9);
      ctx.bezierCurveTo(51,11,15,16,0,29);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0,-10,7,17,0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.globalAlpha=1;
  for(let x=0;x<1200;x+=3) {
    ctx.fillStyle=x%2?"#ffffff07":"#00000011";
    ctx.fillRect(x,0,1,870);
  }
  // Recessed ogee panels with small brass corner ornaments.
  for(const x of [200,600,1000]) {
    ctx.save();
    ctx.translate(x,0);
    for(const [width,color] of [[17,"#10091370"],[10,"#735234"],[7,"#281920"],[2,"#c79c65"]] as const) {
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.beginPath();
      ctx.moveTo(-181,855);
      ctx.lineTo(-181,253);
      ctx.bezierCurveTo(-181,127,-52,188,0,95);
      ctx.bezierCurveTo(52,188,181,127,181,253);
      ctx.lineTo(181,855);
      ctx.stroke();
    }
    ctx.fillStyle="#d2ac77";
    for(const x of [-32,0,32]) {
      ctx.beginPath();
      ctx.ellipse(x,158+Math.abs(x)*.64,5,x===0?21:11,0,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=THREE.RepeatWrapping;
  tex.repeat.x=2;
  tex.anisotropy=4;
  return tex;
}

function createMysteryWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#090814");
  g.addColorStop(0.7, "#16102b");
  g.addColorStop(1, "#0b0816");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
  for (let i = 0; i < 65; i++) {
    const sx = (i * 157) % 1000 + 12;
    const sy = (i * 89) % 680 + 20;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#140e24";
  ctx.fillRect(0, 760, 1024, 264);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(0, 756, 1024, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createSecretWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#151921";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 128) {
    const offset = (y / 128) % 2 === 0 ? 0 : 128;
    for (let x = -128; x < 1024; x += 256) {
      ctx.fillStyle = "#1e2430";
      ctx.fillRect(x + offset + 6, y + 6, 244, 116);
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 4;
      ctx.strokeRect(x + offset + 6, y + 6, 244, 116);
    }
  }
  ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
  ctx.fillRect(0, 860, 1024, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createTvPromoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 512, 320);
  g.addColorStop(0, "#12091c");
  g.addColorStop(1, "#2a0e2e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.roundRect(206, 86, 100, 68, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(244, 104);
  ctx.lineTo(244, 136);
  ctx.lineTo(274, 120);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("PORTFOLIO BROADCAST TV", 256, 208);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 18px monospace";
  ctx.fillText("SIDDHARTHA SINGH • PROJECT DEMO", 256, 250);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function NevermoreScene({
  expandedSandbox,
  scrollProgress,
  activeRoom,
  onSelectRoom,
  lightsOn,
  onToggleLights,
  onNearDoor,
  matOpen,
  onClickVaultSwitch,
  inSecretRoom,
  onEnterSecretRoom,
  lockerUnlocked,
  onClickLocker,
  hasKey,
  onPickupKey,
  mysteryOpen,
  inMysteryRoom,
  onOpenMysteryDoor,
  inCloudFlight,
  onPickupBroom,
  onMysteryDoorReady,
  onClickPortraitShort,
  firstRoomTour,
  onFinishFirstRoomTour,
  isDayMode,
}: NevermoreSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const expandedRef = useRef(expandedSandbox);
  useEffect(() => { expandedRef.current = expandedSandbox; }, [expandedSandbox]);
  const targetProgressRef = useRef(scrollProgress);
  const activeRoomRef = useRef<string | null>(activeRoom);
  const openingClubRef = useRef<string | null>(null);
  const doorHoldUntilRef = useRef<Record<string, number>>({});
  const onSelectRoomRef = useRef(onSelectRoom);
  const lightsOnRef = useRef(lightsOn);
  const onToggleLightsRef = useRef(onToggleLights);
  const onNearDoorRef = useRef(onNearDoor);
  const matOpenRef = useRef(matOpen);
  const onClickVaultSwitchRef = useRef(onClickVaultSwitch);
  const inSecretRoomRef = useRef(inSecretRoom);
  const onEnterSecretRoomRef = useRef(onEnterSecretRoom);
  const lockerUnlockedRef = useRef(lockerUnlocked);
  const onClickLockerRef = useRef(onClickLocker);
  const hasKeyRef = useRef(hasKey);
  const onPickupKeyRef = useRef(onPickupKey);
  const mysteryOpenRef = useRef(mysteryOpen);
  const inMysteryRoomRef = useRef(inMysteryRoom);
  const onOpenMysteryDoorRef = useRef(onOpenMysteryDoor);
  const inCloudFlightRef = useRef(inCloudFlight);
  const onPickupBroomRef = useRef(onPickupBroom);
  const onMysteryDoorReadyRef = useRef(onMysteryDoorReady);
  const onClickPortraitShortRef = useRef(onClickPortraitShort);
  const firstRoomTourRef = useRef(firstRoomTour);
  const onFinishFirstRoomTourRef = useRef(onFinishFirstRoomTour);
  const isDayModeRef = useRef(isDayMode);
  const tourStartMsRef = useRef(0);
  const tourFinishedRef = useRef(false);

  const prevRoomRef = useRef<string | null>(null);
  const snapOnExitRef = useRef<(() => void) | null>(null);

  useEffect(() => { targetProgressRef.current = scrollProgress; }, [scrollProgress]);
  useEffect(() => {
    const prev = prevRoomRef.current;
    if (prev && !activeRoom) {
      doorHoldUntilRef.current[prev] = performance.now() + 500;
      openingClubRef.current = null;
      snapOnExitRef.current?.();
    }
    prevRoomRef.current = activeRoom;
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  const prevSecretRef = useRef(false);
  useEffect(() => {
    if (prevSecretRef.current && !inSecretRoom) {
      snapOnExitRef.current?.();
    }
    prevSecretRef.current = inSecretRoom;
    inSecretRoomRef.current = inSecretRoom;
  }, [inSecretRoom]);

  const prevMysteryRoomRef = useRef(false);
  useEffect(() => {
    if (prevMysteryRoomRef.current && !inMysteryRoom) {
      snapOnExitRef.current?.();
    }
    prevMysteryRoomRef.current = inMysteryRoom;
    inMysteryRoomRef.current = inMysteryRoom;
  }, [inMysteryRoom]);
  useEffect(() => { onSelectRoomRef.current = onSelectRoom; }, [onSelectRoom]);
  useEffect(() => { lightsOnRef.current = lightsOn; }, [lightsOn]);
  useEffect(() => { onToggleLightsRef.current = onToggleLights; }, [onToggleLights]);
  useEffect(() => { onNearDoorRef.current = onNearDoor; }, [onNearDoor]);
  useEffect(() => { matOpenRef.current = matOpen; }, [matOpen]);
  useEffect(() => { onClickVaultSwitchRef.current = onClickVaultSwitch; }, [onClickVaultSwitch]);
  useEffect(() => { onEnterSecretRoomRef.current = onEnterSecretRoom; }, [onEnterSecretRoom]);
  useEffect(() => { lockerUnlockedRef.current = lockerUnlocked; }, [lockerUnlocked]);
  useEffect(() => { onClickLockerRef.current = onClickLocker; }, [onClickLocker]);
  useEffect(() => { hasKeyRef.current = hasKey; }, [hasKey]);
  useEffect(() => { onPickupKeyRef.current = onPickupKey; }, [onPickupKey]);
  useEffect(() => { mysteryOpenRef.current = mysteryOpen; }, [mysteryOpen]);
  useEffect(() => { onOpenMysteryDoorRef.current = onOpenMysteryDoor; }, [onOpenMysteryDoor]);
  useEffect(() => {
    if (prevMysteryRoomRef.current && !inCloudFlight) {
      snapOnExitRef.current?.();
    }
    inCloudFlightRef.current = inCloudFlight;
  }, [inCloudFlight]);
  useEffect(() => { onPickupBroomRef.current = onPickupBroom; }, [onPickupBroom]);
  useEffect(() => { onMysteryDoorReadyRef.current = onMysteryDoorReady; }, [onMysteryDoorReady]);
  useEffect(() => { onClickPortraitShortRef.current = onClickPortraitShort; }, [onClickPortraitShort]);
  useEffect(() => {
    if (firstRoomTour && !firstRoomTourRef.current) {
      tourStartMsRef.current = performance.now();
      tourFinishedRef.current = false;
    } else if (!firstRoomTour && firstRoomTourRef.current) {
      snapOnExitRef.current?.();
    }
    firstRoomTourRef.current = firstRoomTour;
  }, [firstRoomTour]);
  useEffect(() => { onFinishFirstRoomTourRef.current = onFinishFirstRoomTour; }, [onFinishFirstRoomTour]);
  useEffect(() => { isDayModeRef.current = isDayMode; }, [isDayMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");
    scene.fog = new THREE.FogExp2("#070b14", 0.008);

    const compact = window.matchMedia("(max-width: 680px), (pointer: coarse), (max-height: 500px)");
    const pixelBudget = (inside: boolean) => {
      const maxRatio = inside ? .9 : 1.35;
      const cap = compact.matches ? Math.sqrt((inside ? 400000 : 620000) / (window.innerWidth * window.innerHeight)) : maxRatio;
      return Math.min(window.devicePixelRatio, maxRatio, cap);
    };
    const getResponsiveFov = () => {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      if (aspect < 0.75) return 82;
      if (aspect < 1.1) return 72;
      return 62;
    };

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(),
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !compact.matches && window.innerWidth >= 900,
      powerPreference: "high-performance",
      stencil: false,
    });
    renderer.setPixelRatio(pixelBudget(false));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const cssScene = new THREE.Scene();
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.domElement.className = "room-screens";
    cssRenderer.setSize(window.innerWidth, window.innerHeight);
    cssRenderer.domElement.style.position = "absolute";
    cssRenderer.domElement.style.top = "0";
    cssRenderer.domElement.style.left = "0";
    cssRenderer.domElement.style.pointerEvents = "none";
    cssRenderer.domElement.style.zIndex = "5";
    cssRenderer.domElement.style.willChange = "transform";
    container.appendChild(cssRenderer.domElement);

    const cssVideoEntries: Array<{
      obj: THREE.Object3D;
      projectWall?: () => void;
      el: HTMLDivElement;
      iframe: HTMLIFrameElement;
      src: string;
      wasVisible: boolean;
      releaseAt?: number;
      deferReveal?: boolean;
      reset?: () => void;
      inRoom?: (progress: number) => boolean;
      isVisible: (clamped: number) => boolean;
    }> = [];

    let doorTime = 0;
    const addCssYouTubeScreen = (
      videoId: string,
      px: number,
      py: number,
      pz: number,
      rotY: number,
      worldW: number,
      worldH: number,
      pixelW: number,
      pixelH: number,
      isVisible: (clamped: number) => boolean
    ) => {
      const div = document.createElement("div");
      div.style.width = `${pixelW}px`;
      div.style.height = `${pixelH}px`;
      div.style.background = "#050508";
      div.style.overflow = "hidden";
      div.style.display = "none";
      div.style.opacity = "0";
      div.style.transition = "opacity 0.35s ease";
      div.style.pointerEvents = "auto";

      const src = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${videoId}&rel=0`;
      const iframe = document.createElement("iframe");
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.style.border = "0";
      iframe.title = "Project room television";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      div.appendChild(iframe);

      const obj = new CSS3DObject(div);
      obj.position.set(px, py, pz);
      obj.rotation.y = rotY;
      obj.scale.set(worldW / pixelW, worldH / pixelH, 1);
      obj.visible = false;
      cssScene.add(obj);
      cssVideoEntries.push({ obj, el: div, iframe, src, wasVisible: false, isVisible });
    };

    const addCssSandboxWall = (
      projectId: string,
      sandboxUrl: string,
      px: number,
      py: number,
      pz: number,
      rotY: number,
      worldW: number,
      worldH: number,
      pixelW: number,
      pixelH: number,
      isVisible: (clamped: number) => boolean
    ) => {
      const div = document.createElement("div");
      div.style.width = `${pixelW}px`;
      div.style.height = `${pixelH}px`;
      div.style.background = "#050508";
      div.className = "project-wall";
      div.style.contain = "strict";
      div.style.willChange = "transform, opacity";
      div.style.border = "4px solid #d4af37";
      div.style.overflow = "hidden";
      div.style.display = "none";
      div.style.pointerEvents = "auto";

      const iframe = document.createElement("iframe");
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.style.border = "0";
      iframe.title = projectId + " interactive sandbox";
      iframe.loading = "eager";
      iframe.style.display = "block";
      iframe.style.opacity = "0";
      iframe.style.transition = "opacity 160ms ease";
      const status = document.createElement("div");
      status.textContent = "Opening project…";
      status.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;color:#e7ca87;font:22px Georgia;background:#110e19;pointer-events:none";
      div.appendChild(status);
      iframe.addEventListener("load", () => {
        if (iframe.getAttribute("src") !== sandboxUrl) return;
        status.hidden = true;
        status.style.display = "none";
        iframe.style.opacity = "1";
      });
      iframe.style.position = "relative";
      iframe.allow = "clipboard-read; clipboard-write";
      div.appendChild(iframe);

      // Flatten the wall projection into a single screen-space transform.
      // Nested preserve-3d layers can paint the iframe but miss its hit area.
      const obj = new THREE.Object3D();
      obj.position.set(px, py, pz);
      obj.rotation.y = rotY;
      obj.scale.set(worldW / pixelW, -worldH / pixelH, 1);
      obj.updateMatrix();
      obj.visible = false;
      const local = obj.matrix.clone().multiply(
        new THREE.Matrix4().makeTranslation(-pixelW / 2, -pixelH / 2, 0)
      );
      const projection = new THREE.Matrix4();
      div.style.position = "absolute";
      div.style.inset = "0 auto auto 0";
      div.style.transformOrigin = "0 0";
      cssRenderer.domElement.appendChild(div);
      cssVideoEntries.push({
        projectWall: () => {
          const w = window.innerWidth / 2, h = window.innerHeight / 2;
          projection.set(w,0,0,w, 0,-h,0,h, 0,0,1,0, 0,0,0,1)
            .multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(local);
          const m = projection.elements;
          if (m[15] <= 0) {
            div.style.transform = "scale(0)";
            return;
          }
          projection.multiplyScalar(1 / m[15]);
          m[2] = m[6] = m[8] = m[9] = m[11] = m[14] = 0;
          m[10] = 1;
          div.style.transform = "matrix3d(" + m.join(",") + ")";
        },
        obj, el: div, iframe, src: sandboxUrl, wasVisible: false, isVisible,
        reset: () => {
          iframe.style.opacity = "0";
          status.hidden = false;
          status.style.display = "grid";
        },
        inRoom: (progress) => activeRoomRef.current === projectId ||
          (projectId === "cyberguard-ai" && !activeRoomRef.current &&
            lightsOnRef.current && progress >= .31 && progress <= .42),
      });
    };

    const disposables: Array<{ dispose: () => void }> = [];
    const textureLoader = new THREE.TextureLoader();

    const loadTex = (url: string, rx = 1, ry = 1) => {
      const tex = textureLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      if (rx !== 1 || ry !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
      }
      disposables.push(tex);
      return tex;
    };

    const wallTex = loadTex("/images/nevermore/wall-texture.jpg", 4, 1);
    const extStoneTex = masonry();
    const cobbles = masonry(true);
    const driveway = new THREE.MeshStandardMaterial({
      map: cobbles, bumpMap: cobbles, bumpScale: .12, roughness: .44,
    });
    disposables.push(extStoneTex, cobbles, driveway);
    const floorTex = loadTex("/images/nevermore/floor-texture.jpg", 3, 6);

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex, bumpMap: wallTex, bumpScale: .072,
      roughness: 0.7,
      metalness: 0.1,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const stoneExteriorMat = new THREE.MeshStandardMaterial({
      map: extStoneTex, bumpMap: extStoneTex, bumpScale: .16,
      color: "#dbddea",
      roughness: 0.8,
      metalness: 0.12,
    });
    const trimStoneMat = new THREE.MeshStandardMaterial({
      color: "#333945",
      roughness: 0.75,
    });
    const ceilTex = createCeilingTexture();
    const slateTex = createSlateRoofTexture();
    const slateRoofMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      roughness: 0.6,
      metalness: 0.25,
    });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: "#fcd34d" });
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex, bumpMap: floorTex, bumpScale: .026,
      roughness: 0.25,
      metalness: 0.35,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      color: "#102218",
      roughness: 0.95,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      color: "#163022",
      roughness: 0.9,
    });
    const ceilMat = new THREE.MeshStandardMaterial({
      map: ceilTex,
      roughness: 0.65,
      metalness: 0.15,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: "#2b1a14",
      roughness: 0.55,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: "#b48a3e",
      metalness: 0.8,
      roughness: 0.28,
    });
    disposables.push(ceilTex, slateTex, brassMat);
    const ironMat = new THREE.MeshStandardMaterial({
      color: "#1a1a22",
      metalness: 0.88,
      roughness: 0.3,
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: "#ffd875" });
    disposables.push(
      wallMat,
      stoneExteriorMat,
      trimStoneMat,
      slateRoofMat,
      windowGlowMat,
      floorMat,
      grassMat,
      hedgeMat,
      ceilMat,
      woodMat,
      ironMat,
      flameMat
    );

    const flames: THREE.Mesh[] = [];
    const clickableDoors: THREE.Object3D[] = [];

    // =========================================================================
    const sky = createManorSky();
    const ravens = createRavens();
    const undead = createUndead();
    scene.add(undead.group);
    disposables.push(undead);
    const tabby = createCorridorCat();
    const details = createDetails(scene, disposables, woodMat, brassMat, ironMat, trimStoneMat, slateRoofMat);
    scene.add(sky.dome, sky.bolt, ravens.flock, tabby.cat);
    disposables.push(sky, ravens, tabby);
    details.contact(tabby.cat, 1.44, 2.32);
    // Collect contiguous construction passes into visibility zones. All transforms
    // stay in world coordinates and lights stay at the root to avoid shader churn.
    let zoneStart = scene.children.length;
    const zones: {group: THREE.Group; visible: (p:THREE.Vector3) => boolean}[] = [];
    function endZone(name: string, visible: (p:THREE.Vector3) => boolean) {
      const group = new THREE.Group();
      group.name = name;
      const nodes = scene.children.slice(zoneStart).filter(o => !(o instanceof THREE.Light));
      group.add(...nodes);
      scene.add(group);
      zones.push({group,visible});
      zoneStart = scene.children.length;
      return group;
    }
    details.facade();

    const daySunLight = new THREE.DirectionalLight("#ffebcb", 0);
    daySunLight.position.set(28, 48, 22);
    scene.add(daySunLight);

    const lightningLight = new THREE.DirectionalLight("#bae6fd", 0);
    lightningLight.position.set(-10, 38, 25);
    scene.add(lightningLight);

    // =========================================================================
    // 2. REALISTIC CASTLE GROUNDS, ROADWAY & MANICURED SIDE GARDENS
    // =========================================================================
    const grounds = new THREE.Mesh(new THREE.PlaneGeometry(180, 120), grassMat);
    grounds.rotation.x = -Math.PI / 2;
    grounds.position.set(0, -0.04, 22);
    scene.add(grounds);
    disposables.push(grounds.geometry);

    // Cobblestone Roadway
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 62), driveway);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 33);
    scene.add(road);
    disposables.push(road.geometry);

    // Stone Curbs & Side Gardens flanking both sides of the road (x = ±5 to ±15, z = 8..33)
    const curbGeo = new THREE.BoxGeometry(0.45, 0.35, 28);
    const hedgeGeo = new THREE.BoxGeometry(2.2, 1.35, 25);
    const bushGeo = new THREE.DodecahedronGeometry(0.95, 1);
    const flowerGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const roseMat = new THREE.MeshStandardMaterial({
      color: "#be123c",
      emissive: "#881337",
      emissiveIntensity: 0.4,
    });
    const violetFlowerMat = new THREE.MeshStandardMaterial({
      color: "#7e22ce",
      emissive: "#581c87",
      emissiveIntensity: 0.4,
    });
    const lampPostGeo = new THREE.CylinderGeometry(0.08, 0.12, 3.8, 8);
    disposables.push(curbGeo, hedgeGeo, bushGeo, flowerGeo, roseMat, violetFlowerMat, lampPostGeo);

    [-1, 1].forEach((side) => {
      // Stone curb along road
      const curb = new THREE.Mesh(curbGeo, trimStoneMat);
      curb.position.set(side * 4.8, 0.17, 20);
      scene.add(curb);

      // Sculpted garden hedge row
      const hedge = new THREE.Mesh(hedgeGeo, hedgeMat);
      hedge.position.set(side * 7.6, 0.68, 20);
      scene.add(hedge);

      // Decorative spherical bushes & crimson/violet nightshade flower clusters
      for (let gz = 10; gz <= 31; gz += 3.5) {
        const bush = new THREE.Mesh(bushGeo, hedgeMat);
        bush.position.set(side * 10.8, 0.75, gz);
        scene.add(bush);

        for (let f = 0; f < 4; f++) {
          const flower = new THREE.Mesh(
            flowerGeo,
            (f + Math.round(gz)) % 2 === 0 ? roseMat : violetFlowerMat
          );
          flower.position.set(
            side * (6.2 + f * 0.8),
            0.35 + (f % 2) * 0.25,
            gz + (f % 2) * 0.6
          );
          scene.add(flower);
        }
      }

      // Wrought-iron garden lamp posts along the road (no extra PointLights for 60fps smoothness)
      [14, 24].forEach((lz) => {
        const post = new THREE.Mesh(lampPostGeo, ironMat);
        post.position.set(side * 5.2, 1.9, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), flameMat);
        bulb.position.set(side * 5.2, 3.9, lz);
        scene.add(post, bulb);
        flames.push(bulb);
        disposables.push(bulb.geometry);
      });
    });

    disposables.push(plantGarden(scene));

    // Brighter moonlight directional light so the full castle & turrets pop clearly
    const exteriorMoonLight = new THREE.DirectionalLight("#b4ceff", 1.65);
    exteriorMoonLight.position.set(-18, 28, 36);
    scene.add(exteriorMoonLight);

    // Beautiful Courtyard Objects: Tiered Stone Fountains, Stone Benches & Gargoyle Pedestals
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.6,
    });
    disposables.push(waterMat);

    [-11.5, 11.5].forEach((fx) => {
      // Tiered Gothic Stone Fountain on each side of the garden
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.65, 16), trimStoneMat);
      basin.position.set(fx, 0.32, 20);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.12, 16), waterMat);
      water.position.set(fx, 0.62, 20);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.8, 10), trimStoneMat);
      stem.position.set(fx, 1.4, 20);
      const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.45, 0.45, 14), trimStoneMat);
      topBowl.position.set(fx, 2.35, 20);
      const spireJet = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 8), waterMat);
      spireJet.position.set(fx, 2.95, 20);
      scene.add(basin, water, stem, topBowl, spireJet);
      disposables.push(basin.geometry, water.geometry, stem.geometry, topBowl.geometry, spireJet.geometry);

      // Stone Garden Benches along the walkway
      [15, 27].forEach((bz) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 2.4), trimStoneMat);
        seat.position.set(fx < 0 ? -5.8 : 5.8, 0.55, bz);
        const legA = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.25), trimStoneMat);
        legA.position.set(fx < 0 ? -5.8 : 5.8, 0.25, bz - 0.85);
        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.25), trimStoneMat);
        legB.position.set(fx < 0 ? -5.8 : 5.8, 0.25, bz + 0.85);
        scene.add(seat, legA, legB);
        disposables.push(seat.geometry, legA.geometry, legB.geometry);
      });
    });

    // Carved Stone Owl/Gargoyle Pedestals flanking the Front Portico Steps
    [-4.6, 4.6].forEach((sx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.1), trimStoneMat);
      ped.position.set(sx, 0.9, 6.2);
      const statueBody = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), stoneExteriorMat);
      statueBody.position.set(sx, 2.35, 6.2);
      const statueOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flameMat);
      statueOrb.position.set(sx, 3.05, 6.2);
      scene.add(ped, statueBody, statueOrb);
      flames.push(statueOrb);
      disposables.push(ped.geometry, statueBody.geometry, statueOrb.geometry);
    });

    // Grand Central Keep & Steep Witch-Hat Spire (upper section above doorway y = 5.6..21)
    const towerUpper = new THREE.Mesh(new THREE.BoxGeometry(10, 15.4, 10), stoneExteriorMat);
    towerUpper.position.set(0, 13.3, -3);
    // Lower keep side piers flanking the open front doorway (x = ±3.6, y = 0..5.6)
    const towerPierL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.6, 1.2), stoneExteriorMat);
    towerPierL.position.set(-3.6, 2.8, 1.5);
    const towerPierR = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.6, 1.2), stoneExteriorMat);
    towerPierR.position.set(3.6, 2.8, 1.5);
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 12.5, 4), slateRoofMat);
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(0, 27.2, -3);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 4.2, 6), ironMat);
    spire.position.set(0, 35.0, -3);
    scene.add(towerUpper, towerPierL, towerPierR, towerRoof, spire);
    disposables.push(
      towerUpper.geometry,
      towerPierL.geometry,
      towerPierR.geometry,
      towerRoof.geometry,
      spire.geometry
    );

    // Tall Cylindrical Gothic Turrets spanning wide across the laptop screen
    const turretConfigs = [
      { x: -6.2, y: 12, z: 1.2, r: 2.3, h: 24, roofH: 9.5 },
      { x: 6.2, y: 13.5, z: 1.2, r: 2.5, h: 27, roofH: 10.5 },
      { x: -41.0, y: 11.5, z: -1.5, r: 3.3, h: 23, roofH: 9.5 },
      { x: 41.0, y: 12.0, z: -1.5, r: 3.3, h: 24, roofH: 10.0 },
      { x: -18.5, y: 15, z: -8.5, r: 2.3, h: 30, roofH: 11.0 },
      { x: 18.5, y: 14, z: -8.5, r: 2.3, h: 28, roofH: 10.0 },
    ];
    turretConfigs.forEach((t) => {
      const cylGeo = new THREE.CylinderGeometry(t.r, t.r * 1.08, t.h, 12);
      const coneGeo = new THREE.ConeGeometry(t.r * 1.22, t.roofH, 12);
      const cyl = new THREE.Mesh(cylGeo, stoneExteriorMat);
      cyl.position.set(t.x, t.y, t.z);
      const cone = new THREE.Mesh(coneGeo, slateRoofMat);
      cone.position.set(t.x, t.y + t.h / 2 + t.roofH / 2 - 0.3, t.z);
      scene.add(cyl, cone);
      disposables.push(cylGeo, coneGeo);

      // Eerie glowing lancet slit window near turret top
      const slitGeo = new THREE.PlaneGeometry(0.55, 1.8);
      const slit = new THREE.Mesh(slitGeo, windowGlowMat);
      slit.position.set(t.x, t.y + t.h * 0.28, t.z + t.r + 0.05);
      scene.add(slit);
      disposables.push(slitGeo);
    });

    // Gothic Clock Face on Central Keep
    const clockRing = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.8, 24), brassMat);
    clockRing.position.set(0, 17.5, 2.12);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), windowGlowMat);
    clockFace.position.set(0, 17.5, 2.08);
    scene.add(clockRing, clockFace);
    disposables.push(clockRing.geometry, clockFace.geometry);

    // Front Stone Portico, Steps & Steep Gable
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.7, 3.6), trimStoneMat);
    porchRoof.position.set(0, 5.6, 3.6);
    const gable = new THREE.Shape();
    gable.moveTo(-4, 0);
    gable.lineTo(0, 1.6);
    gable.lineTo(4, 0);
    gable.closePath();
    const porchPediment = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gable, { depth: 3.44, bevelEnabled: false }), slateRoofMat
    );
    porchPediment.position.set(0, 5.93, 1.96);
    const landing = new THREE.Mesh(new THREE.BoxGeometry(6.46, .89, 1.39), trimStoneMat);
    landing.position.set(0, .445, 2.61);
    scene.add(porchRoof, porchPediment, landing);
    disposables.push(porchRoof.geometry, porchPediment.geometry, landing.geometry);

    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(7.6 - s * 0.4, 0.24, 0.75),
        trimStoneMat
      );
      step.position.set(0, 0.12 + s * 0.22, 5.6 - s * 0.65);
      scene.add(step);
      disposables.push(step.geometry);
    }

    [-3.3, 3.3].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 5.4, 10), trimStoneMat);
      col.position.set(px, 2.7, 4.9);
      scene.add(col);
      disposables.push(col.geometry);
    });

    details.porch();
    const mansionDoorPivotL = new THREE.Group();
    mansionDoorPivotL.position.set(-2.1, 0.9, 2.15);
    const mansionDoorPivotR = new THREE.Group();
    mansionDoorPivotR.position.set(2.1, 0.9, 2.15);

    details.doubleDoor(mansionDoorPivotL, 1);
    details.doubleDoor(mansionDoorPivotR, -1);
    scene.add(mansionDoorPivotL, mansionDoorPivotR);

    // Left & Right 3-Story Haunted Manor Wings (x = ±24.35, width 36.0 -> inner faces at x = ±6.35, avoiding z-fighting with Foyer x = ±6.0!)
    [-24.35, 24.35].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(36.0, 14.2, 12), stoneExteriorMat);
      wing.position.set(wx, 7.1, -4);
      const wingRoof = new THREE.Mesh(new THREE.CylinderGeometry(16, 26, 9.2, 4), slateRoofMat);
      wingRoof.geometry.rotateY(Math.PI / 4).scale(1,1,.37);
      wingRoof.position.set(wx, 18.8, -4);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.5, 1.5), trimStoneMat);
      chimney.position.set(wx * 1.08, 20.4, -5.5);
      scene.add(wing, wingRoof, chimney);
      disposables.push(wing.geometry, wingRoof.geometry, chimney.geometry);

      // Stone parapet crenellations
      for (let cx = -16.0; cx <= 16.0; cx += 2.8) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.6), trimStoneMat);
        merlon.position.set(wx + cx, 14.6, 1.8);
        scene.add(merlon);
        disposables.push(merlon.geometry);
      }

    });

    // ORNATE MAIN GATE, TIERED STONE PILLARS, FENCE & OVERHEAD ARCH (z = 44, x = ±7.0)
    // =========================================================================

    const plinthGeo = new THREE.BoxGeometry(2.3, 1.1, 2.3);
    const shaftGeo = new THREE.BoxGeometry(1.75, 5.4, 1.75);
    const capGeo = new THREE.BoxGeometry(2.15, 0.55, 2.15);
    const finialGeo = new THREE.ConeGeometry(0.85, 1.6, 4);
    const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 5.2, 8);
    const spearGeo = new THREE.ConeGeometry(0.11, 0.38, 6);
    const railGeo = new THREE.BoxGeometry(4.6, 0.12, 0.12);
    disposables.push(plinthGeo, shaftGeo, capGeo, finialGeo, barGeo, spearGeo, railGeo);

    [-7.0, 7.0].forEach((gx) => {
      const plinth = new THREE.Mesh(plinthGeo, trimStoneMat);
      plinth.position.set(gx, 0.55, 44);
      const shaft = new THREE.Mesh(shaftGeo, stoneExteriorMat);
      shaft.position.set(gx, 3.8, 44);
      const cap = new THREE.Mesh(capGeo, trimStoneMat);
      cap.position.set(gx, 6.75, 44);
      const finial = new THREE.Mesh(finialGeo, trimStoneMat);
      finial.rotation.y = Math.PI / 4;
      finial.position.set(gx, 7.8, 44);

      const lanternCage = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.55), ironMat);
      lanternCage.position.set(gx, 5.8, 45.15);
      const lanternGlow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), flameMat);
      lanternGlow.position.set(gx, 5.8, 45.15);

      scene.add(plinth, shaft, cap, finial, lanternCage, lanternGlow);
      flames.push(lanternGlow);
      disposables.push(lanternCage.geometry, lanternGlow.geometry);

      const sideSign = gx < 0 ? -1 : 1;
      const wallBase = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 0.8), stoneExteriorMat);
      wallBase.position.set(gx + sideSign * 7.0, 0.8, 44);
      scene.add(wallBase);
      disposables.push(wallBase.geometry);

      for (let fx = 1.8; fx <= 12.2; fx += 0.95) {
        const fBar = new THREE.Mesh(barGeo, ironMat);
        fBar.scale.y = 0.65;
        fBar.position.set(gx + sideSign * fx, 3.1, 44);
        const fSpear = new THREE.Mesh(spearGeo, brassMat);
        fSpear.position.set(gx + sideSign * fx, 4.95, 44);
        scene.add(fBar, fSpear);
      }
    });

    // Swung-open Ornate Wrought-Iron Gate Wings framing the full castle view
    [-1, 1].forEach((side) => {
      const gateWing = new THREE.Group();
      const topRail = new THREE.Mesh(railGeo, ironMat);
      topRail.position.set(side * 2.3, 4.9, 0);
      const midRail = new THREE.Mesh(railGeo, ironMat);
      midRail.position.set(side * 2.3, 2.7, 0);
      const botRail = new THREE.Mesh(railGeo, ironMat);
      botRail.position.set(side * 2.3, 0.45, 0);
      gateWing.add(topRail, midRail, botRail);

      for (let i = 0; i < 7; i++) {
        const bx = side * (0.45 + i * 0.62);
        const bar = new THREE.Mesh(barGeo, ironMat);
        bar.position.set(bx, 2.6, 0);
        const spear = new THREE.Mesh(spearGeo, brassMat);
        spear.position.set(bx, 5.35, 0);
        gateWing.add(bar, spear);
      }

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 20), brassMat);
      ring.position.set(side * 2.3, 3.6, 0);
      gateWing.add(ring);
      disposables.push(ring.geometry);

      gateWing.position.set(side * 6.0, 0, 44);
      gateWing.rotation.y = side * -1.15;
      scene.add(gateWing);
    });

    // =========================================================================
    // 4. ENCLOSED MANSION INTERIOR (Turns + Chandeliers + Clickable Club Rooms + Stairs)
    // =========================================================================
    const groundsZone = endZone("Grounds", p => p.z > -7);
    const panelWall = (wall: THREE.Mesh<THREE.PlaneGeometry>) => {
      const trim = new THREE.Group();
      trim.position.y = -wall.geometry.parameters.height / 2;
      wall.add(trim);
      const {width,height} = wall.geometry.parameters;
      if (wall.material === wallMat) {
        // Keep masonry courses the same size on short and long walls.
        const uv=wall.geometry.getAttribute("uv");
        for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*width/32,uv.getY(i)*height/8);
      }
      details.panel(trim,width,height);
    };
    const addHallSegment = (
      x: number,
      yBase: number,
      z: number,
      w: number,
      h: number,
      d: number,
      options: {
        openNorth?: boolean;
        openSouth?: boolean;
        openEast?: boolean;
        openWest?: boolean;
        customWallMat?: THREE.Material;
      } = {}
    ) => {
      const segWallMat = options.customWallMat ?? wallMat;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, yBase, z);
      scene.add(floor);
      disposables.push(floor.geometry);

      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(x, yBase + h, z);
      scene.add(ceil);
      disposables.push(ceil.geometry);

      // 3D Carved Wood Ceiling Beams & Cornices
      const isAlongX = w > d;
      const beamSpan = isAlongX ? d : w;
      const beamCount = Math.max(2, Math.floor((isAlongX ? w : d) / 6));
      for (let b = 0; b <= beamCount; b++) {
        const offset = -((isAlongX ? w : d) / 2) + (b * (isAlongX ? w : d)) / beamCount;
        const beamGeo = isAlongX
          ? new THREE.BoxGeometry(0.38, 0.36, beamSpan)
          : new THREE.BoxGeometry(beamSpan, 0.36, 0.38);
        const beam = new THREE.Mesh(beamGeo, woodMat);
        beam.position.set(
          isAlongX ? x + offset : x,
          yBase + h - 0.18,
          isAlongX ? z : z + offset
        );
        scene.add(beam);
        disposables.push(beamGeo);
      }

      // Central Longitudinal Ridge Beam
      const ridgeGeo = isAlongX
        ? new THREE.BoxGeometry(w, 0.28, 0.42)
        : new THREE.BoxGeometry(0.42, 0.28, d);
      const ridge = new THREE.Mesh(ridgeGeo, woodMat);
      ridge.position.set(x, yBase + h - 0.14, z);
      scene.add(ridge);
      disposables.push(ridgeGeo);

      if (!options.openNorth) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), segWallMat);
        wall.position.set(x, yBase + h / 2, z - d / 2);
        panelWall(wall);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openSouth) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), segWallMat);
        wall.rotation.y = Math.PI;
        wall.position.set(x, yBase + h / 2, z + d / 2);
        panelWall(wall);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openEast) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), segWallMat);
        wall.rotation.y = -Math.PI / 2;
        wall.position.set(x + w / 2, yBase + h / 2, z);
        panelWall(wall);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openWest) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), segWallMat);
        wall.rotation.y = Math.PI / 2;
        wall.position.set(x - w / 2, yBase + h / 2, z);
        panelWall(wall);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
    };

    const addChandelier = details.chandelier;

    const addWallFrame = (
      x: number,
      y: number,
      z: number,
      rotY: number,
      tex: THREE.Texture,
      w: number,
      h: number
    ) => {
      const group = new THREE.Group();
      const photo = !(tex instanceof THREE.CanvasTexture);
      const artGeo = new THREE.PlaneGeometry(w,h);
      const artMat = new THREE.MeshBasicMaterial({ map: tex });
      const art = new THREE.Mesh(artGeo,artMat);
      art.position.z = .061;
      group.add(art);
      disposables.push(artGeo,artMat);
      details.picture(group,w,h,photo);

      group.position.set(x, y, z);
      group.rotation.y = rotY;
      scene.add(group);
    };

    const roomCenters: Record<string, { x: number; y: number; z: number }> = {
      "cyberguard-ai": { x: 16, y: 2.6, z: -37 },
      safepath: { x: 16, y: 2.6, z: -64 },
      campuskart: { x: 62, y: 2.6, z: -26 },
      swasthfarm: { x: 62, y: 2.6, z: -53 },
    };

    const clubDoorPivots: Record<string, THREE.Group> = {};

    const addClickableClubDoor = (
      clubIndex: number,
      x: number,
      z: number,
      rotY: number
    ) => {
      const club = PROJECT_ROOMS[clubIndex];
      const doorGroup = new THREE.Group();
      const doorGeo = new THREE.BoxGeometry(2.8, 4.8, 0.22);
      const frameJambGeo = new THREE.BoxGeometry(0.28, 5.1, 0.34);
      const frameTopGeo = new THREE.BoxGeometry(3.4, 0.35, 0.38);
      const backplateGeo = new THREE.BoxGeometry(0.22, 0.65, 0.06);
      const leverGeo = new THREE.BoxGeometry(0.36, 0.07, 0.08);
      disposables.push(doorGeo, frameJambGeo, frameTopGeo, backplateGeo, leverGeo);

      const hingeOffset = 1.4;
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-hingeOffset, 0, 0);

      const doorMesh = new THREE.Mesh(doorGeo, details.walnut);
      doorMesh.position.set(hingeOffset, 0, 0);
      doorMesh.userData = { clubId: club.id };
      clickableDoors.push(doorMesh);

      // Ornate Doorway Jambs & Lintel
      const jambL = new THREE.Mesh(frameJambGeo, trimStoneMat);
      jambL.position.set(-1.52, 0.1, 0);
      const jambR = new THREE.Mesh(frameJambGeo, trimStoneMat);
      jambR.position.set(1.52, 0.1, 0);
      const lintel = new THREE.Mesh(frameTopGeo, trimStoneMat);
      lintel.position.set(0, 2.55, 0);

      for (const y of [-1.13, 1.13]) {
        for (const x of [.84, 1.96]) details.trimPanel(doorPivot, x, y, 1.035, 1.76, .125);
      }

      // Brass Escutcheon Backplate & Lever Handle
      const backplate = new THREE.Mesh(backplateGeo, brassMat);
      backplate.position.set(hingeOffset + 1.02, -0.1, 0.13);
      backplate.userData = { clubId: club.id };
      const handleLever = new THREE.Mesh(leverGeo, brassMat);
      handleLever.position.set(hingeOffset + 0.88, -0.05, 0.19);
      handleLever.userData = { clubId: club.id };
      clickableDoors.push(backplate, handleLever);

      // Glowing Pointer Sign pointing directly at the door handle
      const ptrTex = createHandlePointerTexture(club.accent);
      const ptrGeo = new THREE.PlaneGeometry(1.55, 0.38);
      const ptrMat = new THREE.MeshBasicMaterial({ map: ptrTex });
      disposables.push(ptrTex, ptrGeo, ptrMat);
      const ptrSign = new THREE.Mesh(ptrGeo, ptrMat);
      ptrSign.position.set(hingeOffset - 0.05, -0.05, 0.16);
      ptrSign.userData = { clubId: club.id };
      clickableDoors.push(ptrSign);

      const signTex = createDoorSignTexture(club.name, club.accent);
      const signGeo = new THREE.PlaneGeometry(3.4, 0.85);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      disposables.push(signTex, signGeo, signMat);
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(0, 3.25, 0.16);
      sign.userData = { clubId: club.id };
      clickableDoors.push(sign);

      doorPivot.add(doorMesh, backplate, handleLever, ptrSign);
      clubDoorPivots[club.id] = doorPivot;

      doorGroup.add(doorPivot, jambL, jambR, lintel, sign);
      doorGroup.position.set(x, 2.4, z);
      doorGroup.rotation.y = rotY;
      scene.add(doorGroup);
    };

    const HALL_H = 10.2;

    // Foyer (x = -6..+6, z = +2..-24)
    addHallSegment(0, 0, -11, 12, HALL_H, 26, { openSouth: true, openEast: true });
    // Close Foyer East wall from z = +2 to z = -12
    const foyerEastWall = new THREE.Mesh(new THREE.PlaneGeometry(14, HALL_H), wallMat);
    foyerEastWall.rotation.y = -Math.PI / 2;
    foyerEastWall.position.set(6, HALL_H / 2, -5);
    panelWall(foyerEastWall);
    scene.add(foyerEastWall);
    disposables.push(foyerEastWall.geometry);

    addChandelier(0, HALL_H, -10, 38);
    // Siddhartha's Portrait on the Front Wall facing the Main Entry Door
    const myPicTex = loadTex("/images/nevermore/my pic.jpeg");
    addWallFrame(0, 4.1, -23.8, 0, myPicTex, 5.2, 3.9);

    // Real Certificate Images + Generated Resume Certificates on Hallway Walls
    const protechTex = loadTex("/images/nevermore/protech.png");
    const protech1Tex = loadTex("/images/nevermore/protech1.png");
    const patentTex = loadTex("/images/nevermore/patent.png");
    const buildforgeTex = loadTex("/images/nevermore/buildforge.png");
    const techExpoTex = loadTex("/images/nevermore/tech expo.png");

    const certTextures = CERTIFICATES.map((cert) => {
      const tex = createCertificateTexture(cert);
      disposables.push(tex);
      return tex;
    });
    // Foyer West & East walls (BuildForge + Tech Expo)
    addWallFrame(-5.85, 3.8, -14, Math.PI / 2, buildforgeTex, 3.4, 2.5);
    addWallFrame(5.85, 3.8, -5, -Math.PI / 2, techExpoTex, 3.4, 2.5);
    // East Wing walls (CampusKart Patent + IIT Bombay Techfest)
    addWallFrame(22.5, 3.8, -23.85, 0, patentTex, 3.4, 2.6);
    addWallFrame(16, 3.8, -12.15, Math.PI, certTextures[0], 2.7, 3.6);
    // North Wing West wall (Protech I & II real certificates)
    addWallFrame(36.15, 3.8, -31, Math.PI / 2, protechTex, 3.4, 2.5);
    addWallFrame(36.15, 3.8, -45, Math.PI / 2, protech1Tex, 3.4, 2.5);

    // East Wing (90° Right Turn: x = +6..+48, z = -12..-24)
    addHallSegment(27, 0, -18, 42, HALL_H, 12, { openWest: true, openNorth: true });
    // Split East Wing North Wall around Room 1 Doorway (x = 14.6..17.4, y = 0..4.8) so camera walks through real open doorway!
    const eastNorthWallL = new THREE.Mesh(new THREE.PlaneGeometry(8.6, HALL_H), wallMat);
    eastNorthWallL.position.set(10.3, HALL_H / 2, -24);
    const eastNorthWallR = new THREE.Mesh(new THREE.PlaneGeometry(18.6, HALL_H), wallMat);
    eastNorthWallR.position.set(26.7, HALL_H / 2, -24);
    const eastNorthTransom = new THREE.Mesh(new THREE.PlaneGeometry(2.8, HALL_H - 4.8), wallMat);
    eastNorthTransom.position.set(16, 4.8 + (HALL_H - 4.8) / 2, -24);
    panelWall(eastNorthWallL);
    panelWall(eastNorthWallR);
    scene.add(eastNorthWallL, eastNorthWallR, eastNorthTransom);
    disposables.push(eastNorthWallL.geometry, eastNorthWallR.geometry, eastNorthTransom.geometry);

    // Connecting doorway tunnel between Corridor (z = -24) and Room 1 (z = -25)
    const dTunnelFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.0), floorMat);
    dTunnelFloor.rotation.x = -Math.PI / 2;
    dTunnelFloor.position.set(16, 0.01, -24.5);
    const dTunnelCeil = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.0), ceilMat);
    dTunnelCeil.rotation.x = Math.PI / 2;
    dTunnelCeil.position.set(16, 4.8, -24.5);
    const dTunnelJambL = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.8), trimStoneMat);
    dTunnelJambL.rotation.y = Math.PI / 2;
    dTunnelJambL.position.set(14.6, 2.4, -24.5);
    const dTunnelJambR = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.8), trimStoneMat);
    dTunnelJambR.rotation.y = -Math.PI / 2;
    dTunnelJambR.position.set(17.4, 2.4, -24.5);
    scene.add(dTunnelFloor, dTunnelCeil, dTunnelJambL, dTunnelJambR);
    disposables.push(dTunnelFloor.geometry, dTunnelCeil.geometry, dTunnelJambL.geometry, dTunnelJambR.geometry);

    addChandelier(16, HALL_H, -18, 36);
    addChandelier(32, HALL_H, -18, 36);

    // North Wing
    addHallSegment(42, 0, -39, 12, HALL_H, 30, { openSouth: true, openNorth: true });
    addChandelier(42, HALL_H, -38, 36);

    // 4 Clickable Ornate Project Doors (1 Project per Room)
    addClickableClubDoor(0, 16, -23.85, 0);
    addClickableClubDoor(1, 30, -12.15, Math.PI);
    addClickableClubDoor(2, 47.85, -31, -Math.PI / 2);
    addClickableClubDoor(3, 47.85, -46, -Math.PI / 2);

    // Reusable Furniture Helpers: Side Table + Lamp + Telephone, Bed + Pillows + Blanket, Television
    const lampShadeMat = new THREE.MeshStandardMaterial({
      color: "#ffd399",emissive:"#ffaf48",emissiveIntensity:.69,side:THREE.DoubleSide,
    });
    const phoneBodyMat = new THREE.MeshStandardMaterial({ color: "#111115", roughness: 0.35, metalness: 0.4 });
    const velvetClothMat = new THREE.MeshStandardMaterial({ color: "#58111a", roughness: 0.85 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: "#f1efe9", roughness: 0.9 });
    const tvScreenMat = new THREE.MeshBasicMaterial({ color: "#1e293b" });
    const tvGlowMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    disposables.push(lampShadeMat, phoneBodyMat, velvetClothMat, mattressMat, tvScreenMat, tvGlowMat);

    const addSideTableWithLamp = (x: number, z: number, includePhone = false, rotY = 0) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.14, 1.5,2,.05), woodMat);
      top.position.y = 1.25;
      g.add(top);
      disposables.push(top.geometry);

      [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.22, 8), woodMat);
        leg.position.set(lx, 0.61, lz);
        g.add(leg);
        disposables.push(leg.geometry);
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 12), brassMat);
      base.position.set(includePhone ? -0.3 : 0, 1.38, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), brassMat);
      stem.position.set(includePhone ? -0.3 : 0, 1.66, 0);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(.21,.38,.43,36,1,true), lampShadeMat);
      shade.position.set(includePhone ? -0.3 : 0, 2.02, 0);
      g.add(base, stem, shade);
      disposables.push(base.geometry, stem.geometry, shade.geometry);

      if (includePhone) {
        const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.52), phoneBodyMat);
        pBase.position.set(0.32, 1.44, 0.1);
        const pDial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), brassMat);
        pDial.rotation.x = Math.PI / 3;
        pDial.position.set(0.32, 1.52, 0.34);
        const pHandset = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), phoneBodyMat);
        pHandset.rotation.z = Math.PI / 2;
        pHandset.position.set(0.32, 1.62, 0.05);
        g.add(pBase, pDial, pHandset);
        disposables.push(pBase.geometry, pDial.geometry, pHandset.geometry);
      }

      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      details.table(g,includePhone);
      scene.add(g);
    };

    const addBedWithBedding = (x: number, z: number, rotY: number, blanketHex: string) => {
      const g = new THREE.Group();
      const blanketMat = new THREE.MeshStandardMaterial({ color: blanketHex, roughness: 0.85 });
      disposables.push(blanketMat);

      // Bed frame & headboard/footboard
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 4.4), woodMat);
      frame.position.set(0, 0.55, 0);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.2, 0.22), woodMat);
      headboard.position.set(0, 1.1, -2.15);
      const footboard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.1, 0.22), woodMat);
      footboard.position.set(0, 0.55, 2.15);
      // Mattress
      const mattress = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.38, 4.1,3,.15), mattressMat);
      mattress.position.set(0, 0.94, 0);
      details.bed(g,blanketMat);
      // 2 Plush Pillows
      [-0.75, 0.75].forEach((px) => {
        const pillow = new THREE.Mesh(new RoundedBoxGeometry(1.29, 0.33, 0.79,4,.16), mattressMat);
        pillow.position.set(px, 1.32, -1.46);
        pillow.rotation.set(.19,px*.105,px*.06);
        g.add(pillow);
        disposables.push(pillow.geometry);
      });

      g.add(frame, headboard, footboard, mattress);
      disposables.push(frame.geometry, headboard.geometry, footboard.geometry, mattress.geometry);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    const addTelevision = (
      x: number,
      z: number,
      rotY: number,
      customScreenTex?: THREE.Texture,
      roomVideoClubId?: string
    ) => {
      const g = new THREE.Group();
      const stand = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 1.2), woodMat);
      stand.position.set(0, 0.6, 0);
      const cabinet = new THREE.Mesh(new RoundedBoxGeometry(2.9, 1.95, 0.85,3,.112), phoneBodyMat);
      cabinet.position.set(0, 2.18, 0);
      const sMat = customScreenTex
        ? new THREE.MeshBasicMaterial({ map: customScreenTex })
        : tvScreenMat;
      if (customScreenTex) disposables.push(sMat);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.58), sMat);
      screen.position.set(0, 2.2, 0.44);
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), brassMat);
      antL.position.set(-0.35, 3.45, 0);
      antL.rotation.z = 0.45;
      const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), brassMat);
      antR.position.set(0.35, 3.45, 0);
      antR.rotation.z = -0.45;

      details.television(g);
      g.add(stand, cabinet, screen, antL, antR);
      disposables.push(stand.geometry, cabinet.geometry, screen.geometry, antL.geometry, antR.geometry);
      if (!customScreenTex) {
        const glowBar = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.14), tvGlowMat);
        glowBar.position.set(0, 2.3, 0.45);
        g.add(glowBar);
        disposables.push(glowBar.geometry);
      }
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);

      if (roomVideoClubId) {
        addCssYouTubeScreen(
          "V-r3dF9LlhU",
          x + Math.sin(rotY) * 0.46,
          2.2,
          z + Math.cos(rotY) * 0.46,
          rotY,
          2.45,
          1.58,
          720,
          464,
          (c) => (
            (activeRoomRef.current === roomVideoClubId && c>.18 && c<.56) ||
            (!activeRoomRef.current && roomVideoClubId === "cyberguard-ai" && lightsOnRef.current && c >= .352 && c <= .366)
          )
        );
      }
    };

    // Corridor Side Tables with Table Lamps & Telephones!
    addSideTableWithLamp(4.9, -8, true, -Math.PI/2);
    addSideTableWithLamp(-4.9, -19, false, Math.PI/2);
    addSideTableWithLamp(22, -13.1, true, Math.PI);
    addSideTableWithLamp(37.2, -33, true, Math.PI / 2);

    endZone("Lower halls", p => p.z < 18 && p.z > -111 && p.x < 54);
    const tvPromoTex = createTvPromoTexture();
    disposables.push(tvPromoTex);


    // Enclosed 360° Project Rooms (One Project per Room + Full-Wall Live Website Sandbox on East Wall!)
    PROJECT_ROOMS.forEach((project, idx) => {
      const center = roomCenters[project.id];
      const roomWallTex = createClubWallTexture(idx);
      const roomWallMat = new THREE.MeshStandardMaterial({
        map: roomWallTex, bumpMap: roomWallTex, bumpScale: .032,
        roughness: 0.78,
        metalness: 0.1,
        side: THREE.FrontSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      disposables.push(roomWallTex, roomWallMat);

      addHallSegment(center.x, 0, center.z, 24, HALL_H, 24, {
        customWallMat: roomWallMat,
        openSouth: idx === 0,
      });
      if (idx === 0) {
        const r1SouthL = new THREE.Mesh(new THREE.PlaneGeometry(10.6, HALL_H), roomWallMat);
        r1SouthL.rotation.y = Math.PI;
        r1SouthL.position.set(9.3, HALL_H / 2, -25);
        const r1SouthR = new THREE.Mesh(new THREE.PlaneGeometry(10.6, HALL_H), roomWallMat);
        r1SouthR.rotation.y = Math.PI;
        r1SouthR.position.set(22.7, HALL_H / 2, -25);
        const r1SouthTransom = new THREE.Mesh(new THREE.PlaneGeometry(2.8, HALL_H - 4.8), roomWallMat);
        r1SouthTransom.rotation.y = Math.PI;
        r1SouthTransom.position.set(16, 4.8 + (HALL_H - 4.8) / 2, -25);
        panelWall(r1SouthL);
        panelWall(r1SouthR);
        scene.add(r1SouthL, r1SouthR, r1SouthTransom);
        disposables.push(r1SouthL.geometry, r1SouthR.geometry, r1SouthTransom.geometry);
      }
      addChandelier(center.x, HALL_H, center.z, 48);

      // North Wall: Large Project Overview Poster with Bullet Points
      const overviewTex = createPosterTexture({
        eyebrow: `PROJECT 0${idx + 1} • FLAGSHIP BUILD`,
        title: project.name,
        body: project.tagline,
        bullets: [
          project.tagline,
          `Tech Stack: ${project.stack.join(", ")}`,
          ...project.highlights.slice(0, 2).map((h) => h.title),
        ],
        footer: "EAST WALL → LIVE SANDBOX",
        accent: project.accent,
      });
      disposables.push(overviewTex);
      addWallFrame(center.x - 3.6, 4.6, center.z - 11.8, 0, overviewTex, 4.5, 5.8);

      // West Wall: Larger Attractive Project Highlight Posters (2 plaques)
      project.highlights.slice(0, 2).forEach((hl, hIdx) => {
        const hlTex = createPosterTexture({
          eyebrow: `${project.name.toUpperCase()} • ${hl.tag}`,
          title: hl.title,
          body: hl.desc,
          bullets: [
            hl.desc,
            `Stack: ${project.stack.slice(0, 4).join(" • ")}`,
          ],
          footer: `FEATURE 0${hIdx + 1} • ${project.name.toUpperCase()}`,
          accent: project.accent,
        });
        disposables.push(hlTex);
        addWallFrame(center.x - 11.8, 4.6, center.z - 5.2 + hIdx * 10.4, Math.PI / 2, hlTex, 4.4, 5.6);
      });

      // South Wall (Rooms 2-4): 3rd Highlight Poster
      if (idx !== 0 && project.highlights[2]) {
        const hl3 = project.highlights[2];
        const hl3Tex = createPosterTexture({
          eyebrow: `${project.name.toUpperCase()} • ${hl3.tag}`,
          title: hl3.title,
          body: hl3.desc,
          bullets: [
            hl3.desc,
            "Scroll to East Wall to use the interactive live website.",
          ],
          footer: "LIVE APP ON EAST WALL →",
          accent: project.accent,
        });
        disposables.push(hl3Tex);
        addWallFrame(center.x, 4.6, center.z + 11.8, Math.PI, hl3Tex, 4.4, 5.6);
      }

      // FULL-WALL LIVE WEBSITE SANDBOX ON EAST WALL (cleanly framed, zero TV overlap)
      details.display(center.x,center.z);
      const sandboxHeaderTex = createSandboxHeaderTexture(project.name, project.accent);
      const sandboxHeaderGeo = new THREE.PlaneGeometry(15.2, 1.9);
      const sandboxHeaderMat = new THREE.MeshBasicMaterial({ map: sandboxHeaderTex });
      const sandboxHeaderMesh = new THREE.Mesh(sandboxHeaderGeo, sandboxHeaderMat);
      sandboxHeaderMesh.rotation.y = -Math.PI / 2;
      sandboxHeaderMesh.position.set(center.x + 11.75, 8.4, center.z);
      scene.add(sandboxHeaderMesh);
      disposables.push(sandboxHeaderTex, sandboxHeaderGeo, sandboxHeaderMat);

      addCssSandboxWall(
        project.id,
        project.liveUrl ?? project.sandboxPath,
        center.x + 11.65,
        4.1,
        center.z,
        -Math.PI / 2,
        16.4,
        6.1,
        1280,
        476,
        (c) =>
          (activeRoomRef.current === project.id && c >= .56 && c < .94) ||
          (!activeRoomRef.current && project.id === "cyberguard-ai" && lightsOnRef.current && c >= .368 && c <= .387)
      );

      // Realistic Lounge Furniture inside each Project Room (kept clear of East Sandbox Wall)
      const blanketColors = ["#6b21a8", "#0f766e", "#b45309", "#881337"];
      addBedWithBedding(center.x - 7.5, center.z - 7.5, Math.PI / 4, blanketColors[idx % 4]);
      addSideTableWithLamp(center.x - 3.6, center.z - 8.8, idx === 2, 0);

      // Place TV on South-West corner with YouTube video V-r3dF9LlhU in every room!
      if (idx === 0) {
        addTelevision(center.x - 7.5, center.z + 7.2, Math.PI * 0.75, tvPromoTex, project.id);
        const clueTex = createPatternClueTexture();
        disposables.push(clueTex);
        addWallFrame(center.x + 5.2, 4.4, center.z - 11.8, 0, clueTex, 3.0, 3.8);
      } else if (idx === 1) {
        const codeTex = createVaultCodeTexture();
        disposables.push(codeTex);
        addTelevision(center.x - 7.5, center.z + 7.2, Math.PI * 0.75, codeTex, project.id);
      } else {
        addTelevision(center.x - 7.5, center.z + 7.2, Math.PI * 0.75, tvPromoTex, project.id);
      }
      endZone(project.id, p => Math.abs(p.x-center.x)<17 && Math.abs(p.z-center.z)<(idx===0?25:16));
    });

    // Grand Staircase Upward (y = 0 -> 6.5, tall ceiling 17.5)
    addHallSegment(42, 0, -64, 12, 17.5, 20, { openSouth: true, openNorth: true });
    addChandelier(42, 17.3, -64, 42);
    details.stairs(false);
    const stepGeo = new THREE.BoxGeometry(10.8, 0.32, 0.95);
    disposables.push(stepGeo);
    for (let s = 0; s < 22; s++) {
      const step = new THREE.Mesh(stepGeo, floorMat);
      step.position.set(42, 0.16 + s * 0.295, -54.5 - s * 0.9);
      scene.add(step);
    }

    // Upper Floor Gallery (x = 35..49, z = -74..-110, yBase = 6.5, height = 11.0 -> top 17.5)
    addHallSegment(42, 6.5, -92, 14, 11.0, 36, { openSouth: true, openEast: true, openNorth: true });
    const upperEastWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 11.0), wallMat);
    upperEastWall.rotation.y = -Math.PI / 2;
    upperEastWall.position.set(49, 12.0, -86);
    // Upper Gallery North Wall panels leaving x = 39..45 open for the Big Mystery Door!
    const upperNorthW = new THREE.Mesh(new THREE.PlaneGeometry(4, 11.0), wallMat);
    upperNorthW.position.set(37, 12.0, -110);
    const upperNorthE = new THREE.Mesh(new THREE.PlaneGeometry(4, 11.0), wallMat);
    upperNorthE.position.set(47, 12.0, -110);
    const upperNorthTop = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.6), wallMat);
    upperNorthTop.position.set(42, 15.2, -110);
    scene.add(upperEastWall, upperNorthW, upperNorthE, upperNorthTop);
    disposables.push(
      upperEastWall.geometry,
      upperNorthW.geometry,
      upperNorthE.geometry,
      upperNorthTop.geometry
    );

    addChandelier(42, 17.3, -84, 42);
    addChandelier(42, 17.3, -100, 42);

    // Upper Gallery Certificates
    addWallFrame(35.2, 10.2, -84, Math.PI / 2, certTextures[6], 2.8, 3.7);
    addWallFrame(48.8, 10.2, -86, -Math.PI / 2, certTextures[7], 2.8, 3.7);

    // =========================================================================
    // BIG MYSTERY DOOR AT UPPER GALLERY NORTH WALL (x = 42, y = 6.5, z = -109.8)
    // =========================================================================
    const mysterySignTex = createMysterySignTexture();
    const mysterySignGeo = new THREE.PlaneGeometry(5.6, 1.4);
    const mysterySignMat = new THREE.MeshBasicMaterial({ map: mysterySignTex });
    disposables.push(mysterySignTex, mysterySignGeo, mysterySignMat);
    const mysterySign = new THREE.Mesh(mysterySignGeo, mysterySignMat);
    mysterySign.position.set(42, 13.85, -109.7);
    mysterySign.userData = { isMysteryDoor: true };
    scene.add(mysterySign);
    clickableDoors.push(mysterySign);

    const mysteryPivotW = new THREE.Group();
    mysteryPivotW.position.set(39.1, 6.5, -109.8);
    const mysteryPivotE = new THREE.Group();
    mysteryPivotE.position.set(44.9, 6.5, -109.8);
    const hitGeo = new THREE.BoxGeometry(2.89, 6.3, .28);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(hitGeo, hitMat);
    for (const [pivot, dir] of [[mysteryPivotW, 1], [mysteryPivotE, -1]] as const) {
      details.doubleDoor(pivot, dir, true);
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(dir * 1.445, 3.15, 0);
      hit.userData = { isMysteryDoor: true };
      pivot.add(hit);
      scene.add(pivot);
      clickableDoors.push(hit);
    }

    // BIG EMPTY MYSTERY ROOM BEHIND THE MYSTERY DOOR (x = 24..60, z = -146..-110, yBase = 6.5, 36x36)
    const mysteryWallTex = createMysteryWallTexture();
    const mysteryWallMat = new THREE.MeshStandardMaterial({
      map: mysteryWallTex,
      roughness: 0.75,
      metalness: 0.12,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(mysteryWallTex, mysteryWallMat);

    // Seal South wall around the doorway (x = 24..39.1, x = 44.9..60, and transom y = 12.8..18.5)
    addHallSegment(42, 6.5, -128, 36, 12.0, 36, { openSouth: true, customWallMat: mysteryWallMat });
    const mystSouthW = new THREE.Mesh(new THREE.PlaneGeometry(15.1, 12.0), mysteryWallMat);
    mystSouthW.rotation.y = Math.PI;
    mystSouthW.position.set(31.55, 12.5, -110);
    const mystSouthE = new THREE.Mesh(new THREE.PlaneGeometry(15.1, 12.0), mysteryWallMat);
    mystSouthE.rotation.y = Math.PI;
    mystSouthE.position.set(52.45, 12.5, -110);
    const mystSouthTransom = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 5.7), mysteryWallMat);
    mystSouthTransom.rotation.y = Math.PI;
    mystSouthTransom.position.set(42, 15.65, -110);
    scene.add(mystSouthW, mystSouthE, mystSouthTransom);
    disposables.push(mystSouthW.geometry, mystSouthE.geometry, mystSouthTransom.geometry);
    addChandelier(42, 18.3, -122, 44);
    addChandelier(42, 18.3, -136, 44);

    // =========================================================================
    // SKILLS CHAMBER EXHIBITS: SKILLS WITH ICONS + 3D GOTHIC ASTROLABE CORE
    // =========================================================================
    const skillWallPositions: Array<{ x: number; y: number; z: number; rotY: number }> = [
      { x: 24.3, y: 12.2, z: -120, rotY: Math.PI / 2 },   // West Wall 1
      { x: 24.3, y: 12.2, z: -136, rotY: Math.PI / 2 },   // West Wall 2
      { x: 33.5, y: 12.2, z: -145.7, rotY: 0 },           // North Wall 1
      { x: 50.5, y: 12.2, z: -145.7, rotY: 0 },           // North Wall 2
      { x: 59.7, y: 12.2, z: -136, rotY: -Math.PI / 2 },  // East Wall 1
      { x: 59.7, y: 12.2, z: -120, rotY: -Math.PI / 2 },  // East Wall 2
    ];
    SKILL_CATEGORIES.forEach((cat, sIdx) => {
      const pos = skillWallPositions[sIdx % skillWallPositions.length];
      const sTex = createSkillCategoryTexture(cat);
      disposables.push(sTex);
      addWallFrame(pos.x, pos.y, pos.z, pos.rotY, sTex, 9.6, 7.2);
    });

    // Ornate Octagonal Pedestal in center of Skills Chamber (yBase = 6.5)
    details.chamber();
    const pedGroup = new THREE.Group();
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.45, 8), trimStoneMat);
    pedBase.position.y = 6.72;
    const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 1.45, 8), woodMat);
    pedCol.position.y = 7.65;
    const pedCap = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.15, 0.22, 8), brassMat);
    pedCap.position.y = 8.45;
    pedGroup.add(pedBase, pedCol, pedCap);
    pedGroup.position.set(42, 0, -128);
    scene.add(pedGroup);
    disposables.push(pedBase.geometry, pedCol.geometry, pedCap.geometry);

    // Animated 3D Gothic Astrolabe & Orbiting Skill Crystals
    const skillCoreGroup = new THREE.Group();
    const astroRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.045, 10, 40), brassMat);
    const astroRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.038, 10, 36),
      new THREE.MeshBasicMaterial({ color: "#a855f7" })
    );
    astroRing2.rotation.x = Math.PI / 3;
    const astroRing3 = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.032, 10, 32),
      new THREE.MeshBasicMaterial({ color: "#d4af37" })
    );
    astroRing3.rotation.y = Math.PI / 3;

    const crystalMat = new THREE.MeshStandardMaterial({
      color: "#c084fc",
      emissive: "#7e22ce",
      emissiveIntensity: 1.1,
      metalness: 0.45,
      roughness: 0.12,
    });
    const coreInner = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), crystalMat);
    const coreCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 0),
      new THREE.MeshBasicMaterial({ color: "#fde68a", wireframe: true })
    );

    skillCoreGroup.add(astroRing1, astroRing2, astroRing3, coreInner, coreCage);

    // 6 Orbiting Skill Category Gems
    const skillGemGeo = new THREE.OctahedronGeometry(0.2, 0);
    disposables.push(skillGemGeo);
    SKILL_CATEGORIES.forEach((cat, idx) => {
      const ang = (idx / SKILL_CATEGORIES.length) * Math.PI * 2;
      const gemMat = new THREE.MeshBasicMaterial({ color: cat.accent });
      const gem = new THREE.Mesh(skillGemGeo, gemMat);
      gem.position.set(Math.cos(ang) * 2.25, Math.sin(ang * 2) * 0.35, Math.sin(ang) * 2.25);
      skillCoreGroup.add(gem);
      disposables.push(gemMat);
    });

    skillCoreGroup.position.set(42, 10.6, -128);
    scene.add(skillCoreGroup);
    disposables.push(
      astroRing1.geometry,
      astroRing2.geometry,
      astroRing2.material as THREE.Material,
      astroRing3.geometry,
      astroRing3.material as THREE.Material,
      crystalMat,
      coreInner.geometry,
      coreCage.geometry,
      coreCage.material as THREE.Material
    );

    // 5. UPPER EAST TURN + ACCURATE DOWNWARD STAIRS -> GRAND BANQUET & PARLOUR HALL
    // =========================================================================
    addHallSegment(56.5, 6.5, -104, 15, 11.0, 12, { openWest: true, openEast: true });

    // Downward Staircase Hall (x = 64..82, descending y = 6.5 -> 0.0)
    addHallSegment(73, 0, -104, 18, 17.5, 12, { openWest: true, openEast: true });
    addChandelier(73, 17.3, -104, 40);
    details.stairs(true);
    const downStepGeo = new THREE.BoxGeometry(1.05, 0.38, 10.8);
    disposables.push(downStepGeo);
    for (let s = 0; s < 18; s++) {
      const step = new THREE.Mesh(downStepGeo, floorMat);
      step.position.set(64.5 + s * 1.0, 6.32 - s * 0.36, -104);
      scene.add(step);
    }

    endZone("Galleries and stairs", p => p.z < -11 && (p.x > 24 || p.z < -54));
    // GRAND BANQUET & PARLOUR HALL (x = 82..118, z = -122..-86, 36x36, height = 12.2)
    const banquetWallTex = createBanquetWallTexture();
    const banquetWallMat = new THREE.MeshStandardMaterial({
      map: banquetWallTex,
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(banquetWallTex, banquetWallMat);

    addHallSegment(100, 0, -104, 36, 12.2, 36, { openWest: true, customWallMat: banquetWallMat });
    const banqWestN = new THREE.Mesh(new THREE.PlaneGeometry(12, 12.2), banquetWallMat);
    banqWestN.rotation.y = Math.PI / 2;
    banqWestN.position.set(82, 6.1, -116);
    const banqWestS = new THREE.Mesh(new THREE.PlaneGeometry(12, 12.2), banquetWallMat);
    banqWestS.rotation.y = Math.PI / 2;
    banqWestS.position.set(82, 6.1, -92);
    // Seal upper gap between Downward Staircase ceiling (y = 17.5) and Banquet Hall ceiling (y = 12.2)
    const banqWestTop = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.5), wallMat);
    banqWestTop.rotation.y = -Math.PI / 2;
    banqWestTop.position.set(82, 12.2 + 2.75, -104);
    scene.add(banqWestN, banqWestS, banqWestTop);
    disposables.push(banqWestN.geometry, banqWestS.geometry, banqWestTop.geometry);

    // 3D Carved Mahogany Pilasters & Gilded Wall Sconces around the Big Hall Walls
    const pilasterGeo = new THREE.BoxGeometry(0.65, 12.0, 0.65);
    const sconceArmGeo = new THREE.BoxGeometry(0.18, 0.18, 0.45);
    const sconceBulbGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const sconceBulbMat = new THREE.MeshBasicMaterial({ color: "#fde68a" });
    disposables.push(pilasterGeo, sconceArmGeo, sconceBulbGeo, sconceBulbMat);
    [
      [90, -121.65, 0],
      [110, -121.65, 0],
      [90, -86.35, Math.PI],
      [110, -86.35, Math.PI],
      [117.65, -114, -Math.PI / 2],
      [117.65, -94, -Math.PI / 2],
    ].forEach(([px, pz, prot]) => {
      const pilaster = new THREE.Mesh(pilasterGeo, woodMat);
      pilaster.position.set(px, 6.0, pz);
      scene.add(pilaster);
      const sconceArm = new THREE.Mesh(sconceArmGeo, brassMat);
      sconceArm.position.set(px + Math.sin(prot) * 0.45, 5.2, pz + Math.cos(prot) * 0.45);
      sconceArm.rotation.y = prot;
      const sconceBulb = new THREE.Mesh(sconceBulbGeo, sconceBulbMat);
      sconceBulb.position.set(px + Math.sin(prot) * 0.58, 5.42, pz + Math.cos(prot) * 0.58);
      scene.add(sconceArm, sconceBulb);
    });

    addChandelier(94, 12.1, -104, 44);
    addChandelier(108, 12.1, -104, 44);

    // Big Hall: Work Experience & Education Exhibits
    const expTextures = EXPERIENCES.map((exp) => {
      const tex = createExperienceTexture(exp);
      disposables.push(tex);
      return tex;
    });
    addWallFrame(117.7, 5.2, -104, -Math.PI / 2, expTextures[0], 11.2, 8.4);
    addWallFrame(100, 5.2, -86.3, Math.PI, expTextures[1], 11.2, 8.4);
    const eduTex = createPosterTexture({
      eyebrow: "EDUCATION & PROFILE",
      title: "Siddhartha Singh",
      body: "B.Tech. Computer Science Engineering (2024–2028) • CGPA 7.3/10 • PSIT Kanpur • Full-Stack, AI/ML & Cybersecurity",
      footer: "6387SIDDHARTHA@GMAIL.COM",
      accent: "#d4af37",
    });
    disposables.push(eduTex);
    addWallFrame(100, 5.2, -121.7, 0, eduTex, 6.2, 8.0);

    // Flat Crimson Carpet Mat (no folding!) + Wall-Mounted Secret Vault Switch Lever
    const rugGroup = new THREE.Group();
    const rugGeo = new THREE.BoxGeometry(10, 0.08, 10);
    const rugMat = new THREE.MeshStandardMaterial({ color: "#580c18", roughness: 0.9 });
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rugGroup.add(rug);
    rugGroup.position.set(100, 0.05, -104);
    scene.add(rugGroup);
    disposables.push(rugGeo, rugMat);

    // 3D Wall-Mounted Secret Vault Code Lever Switch on West Banquet Wall (x = 82.12, z = -94.5)
    const vPlateTex = createVaultSwitchPlateTexture();
    const vPlateMat = new THREE.MeshBasicMaterial({ map: vPlateTex });
    const vBackplate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.45), trimStoneMat);
    vBackplate.position.set(82.1, 3.2, -94.5);
    vBackplate.userData = { isVaultSwitch: true };
    const vFace = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.08), vPlateMat);
    vFace.rotation.y = Math.PI / 2;
    vFace.position.set(82.2, 3.2, -94.5);
    vFace.userData = { isVaultSwitch: true };
    const vLever = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), brassMat);
    vLever.position.set(82.38, 3.1, -94.5);
    vLever.rotation.z = -0.55;
    vLever.userData = { isVaultSwitch: true };
    const vOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: "#2dd4bf" })
    );
    vOrb.position.set(82.24, 3.85, -94.5);
    vOrb.userData = { isVaultSwitch: true };
    scene.add(vBackplate, vFace, vLever, vOrb);
    clickableDoors.push(vBackplate, vFace, vLever, vOrb);
    disposables.push(vPlateTex, vPlateMat, vBackplate.geometry, vFace.geometry, vLever.geometry, vOrb.geometry, vOrb.material);

    // Secret Stairs placed cleanly along the SIDE (z = -113.5, x = 88.5..95.5) so the center & locker are 100% open!
    const trapdoorGroup = new THREE.Group();
    const trapFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.12, 4.0),
      new THREE.MeshBasicMaterial({ color: "#fbbf24" })
    );
    trapFrame.position.set(99.5, 0.02, -104);
    trapFrame.userData = { isTrapdoor: true };
    trapdoorGroup.add(trapFrame);
    clickableDoors.push(trapFrame);
    disposables.push(trapFrame.geometry, trapFrame.material);

    const trapLabelTex = createSecretHatchTexture();
    const trapLabelMat = new THREE.MeshBasicMaterial({ map: trapLabelTex });
    const trapLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 2.65), trapLabelMat);
    trapLabel.rotation.x = -Math.PI / 2;
    trapLabel.rotation.z = -Math.PI / 2;
    trapLabel.position.set(99.5, 0.095, -104);
    trapLabel.userData = { isTrapdoor: true };
    trapdoorGroup.add(trapLabel);
    clickableDoors.push(trapLabel);
    disposables.push(trapLabelTex, trapLabelMat, trapLabel.geometry);

    for (let s = 0; s < 14; s++) {
      const sStep = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 3.6), floorMat);
      sStep.position.set(88.5 + s * 0.55, -0.35 - s * 0.54, -114.2);
      sStep.userData = { isTrapdoor: true };
      trapdoorGroup.add(sStep);
      clickableDoors.push(sStep);
      disposables.push(sStep.geometry);
    }
    trapdoorGroup.visible = false;
    scene.add(trapdoorGroup);

    // =========================================================================
    // BIG SECRET ROOM UNDER THE MAT (yBase = -8.4 -> ceiling at y = -0.4, ZERO floor z-fighting!)
    // =========================================================================
    const secretWallTex = createSecretWallTexture();
    const secretWallMat = new THREE.MeshStandardMaterial({
      map: secretWallTex,
      roughness: 0.85,
      metalness: 0.15,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(secretWallTex, secretWallMat);
    addHallSegment(100, -8.4, -104, 26, 8.0, 26, { customWallMat: secretWallMat });
    addChandelier(100, -0.6, -104, 42);

    // Crates inside Big Secret Room (along North & South walls, never blocking Locker!)
    const crateGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    disposables.push(crateGeo);
    [
      [92, -7.5, -113],
      [94.2, -7.5, -113.4],
      [105, -7.5, -94],
    ].forEach(([cx, cy, cz]) => {
      const crate = new THREE.Mesh(crateGeo, woodMat);
      crate.position.set(cx, cy, cz);
      scene.add(crate);
    });

    // 4 Steel & Brass Lockers along East Wall (only locker index 2 is correct and holds the Golden Key!)
    const CORRECT_LOCKER_INDEX = 2;
    const lockerZPositions = [-108.5, -105.5, -102.5, -99.5];
    const lockerMat = new THREE.MeshStandardMaterial({ color: "#27303d", metalness: 0.75, roughness: 0.35 });
    disposables.push(lockerMat);
    const lockerDoorPivots: THREE.Group[] = [];

    lockerZPositions.forEach((lz, lIdx) => {
      const lockerBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.6, 2.2), lockerMat);
      lockerBack.position.set(111.8, -6.1, lz);
      lockerBack.userData = { isLocker: true, lockerIndex: lIdx };
      scene.add(lockerBack);
      clickableDoors.push(lockerBack);
      disposables.push(lockerBack.geometry);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(111.0, -6.1, lz - 1.05);
      const lockerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.4, 2.1), lockerMat);
      lockerDoor.position.set(0, 0, 1.05);
      lockerDoor.userData = { isLocker: true, lockerIndex: lIdx };
      const lockerPad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.55), brassMat);
      lockerPad.position.set(-0.1, 0.1, 1.75);
      lockerPad.userData = { isLocker: true, lockerIndex: lIdx };

      const labelTex = createLockerLabelTexture(lIdx + 1);
      const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
      const labelPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), labelMat);
      labelPlate.rotation.y = -Math.PI / 2;
      labelPlate.position.set(-0.09, 1.35, 1.05);
      labelPlate.userData = { isLocker: true, lockerIndex: lIdx };

      doorPivot.add(lockerDoor, lockerPad, labelPlate);
      scene.add(doorPivot);
      lockerDoorPivots.push(doorPivot);
      clickableDoors.push(lockerDoor, lockerPad, labelPlate);
      disposables.push(lockerDoor.geometry, lockerPad.geometry, labelTex, labelMat, labelPlate.geometry);
    });

    // 3D Golden Mystery Key INSIDE the Correct Locker (revealed when lockerUnlocked is true!)
    const keyGroup = new THREE.Group();
    const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16), brassMat);
    keyBow.position.set(0, 0, -0.45);
    keyBow.userData = { isKey: true };
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), brassMat);
    keyShaft.rotation.x = Math.PI / 2;
    keyShaft.position.set(0, 0, 0.15);
    keyShaft.userData = { isKey: true };
    const keyTooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.24), brassMat);
    keyTooth.position.set(0, -0.15, 0.45);
    keyTooth.userData = { isKey: true };
    keyGroup.add(keyBow, keyShaft, keyTooth);
    keyGroup.position.set(111.3, -6.0, lockerZPositions[CORRECT_LOCKER_INDEX]);
    scene.add(keyGroup);
    clickableDoors.push(keyBow, keyShaft, keyTooth);
    disposables.push(keyBow.geometry, keyShaft.geometry, keyTooth.geometry);

    // Realistic Dining Table with Draped Velvet Tablecloth & 4-Legged Velvet Chairs
    const addDiningSet = (tx: number, tz: number) => {
      details.dining(tx,tz);
      const top = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.18, 3.2), woodMat);
      top.position.set(tx, 1.32, tz);
      // Draped Crimson Velvet Tablecloth + Overhang Skirts
      const clothTop = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.08, 3.4), velvetClothMat);
      clothTop.position.set(tx, 1.43, tz);
      const skirtN = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.48, 0.06), velvetClothMat);
      skirtN.position.set(tx, 1.18, tz - 1.7);
      const skirtS = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.48, 0.06), velvetClothMat);
      skirtS.position.set(tx, 1.18, tz + 1.7);
      const skirtW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 3.4), velvetClothMat);
      skirtW.position.set(tx - 4.35, 1.18, tz);
      const skirtE = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 3.4), velvetClothMat);
      skirtE.position.set(tx + 4.35, 1.18, tz);
      scene.add(top, clothTop, skirtN, skirtS, skirtW, skirtE);
      disposables.push(top.geometry, clothTop.geometry, skirtN.geometry, skirtS.geometry, skirtW.geometry, skirtE.geometry);

      [-3.6, 3.6].forEach((lx) => {
        [-1.2, 1.2].forEach((lz) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.28, 0.22), woodMat);
          leg.position.set(tx + lx, 0.64, tz + lz);
          scene.add(leg);
          disposables.push(leg.geometry);
        });
      });

      // 6 Realistic 4-Legged Velvet Dining Chairs
      [-2.8, 0, 2.8].forEach((cx) => {
        [-2.25, 2.25].forEach((cz) => {
          const chair = new THREE.Group();
          [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([clx, clz]) => {
            const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.84, 6), woodMat);
            cLeg.position.set(clx, 0.42, clz);
            chair.add(cLeg);
            disposables.push(cLeg.geometry);
          });
          const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.86), woodMat);
          seatFrame.position.y = 0.84;
          const cushion = new THREE.Mesh(new RoundedBoxGeometry(.82,.147,.82,2,.06), velvetClothMat);
          cushion.position.y = 0.92;
          const backSideZ = cz > 0 ? 0.38 : -0.38;
          const stileL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.09), woodMat);
          stileL.position.set(-0.36, 1.48, backSideZ);
          const stileR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.09), woodMat);
          stileR.position.set(0.36, 1.48, backSideZ);
          const backPad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.08), velvetClothMat);
          backPad.position.set(0, 1.62, backSideZ);
          const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.11), woodMat);
          topRail.position.set(0, 2.08, backSideZ);
          chair.add(seatFrame, cushion, stileL, stileR, backPad, topRail);
          disposables.push(seatFrame.geometry, cushion.geometry, stileL.geometry, stileR.geometry, backPad.geometry, topRail.geometry);
          chair.position.set(tx + cx, 0, tz + cz);
          scene.add(chair);
        });
      });

      // 2 Glowing Table Lamps + Gold Plates on the Tablecloth
      [-2.4, 2.4].forEach((lx) => {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.14, 12), brassMat);
        base.position.set(tx + lx, 1.54, tz);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), brassMat);
        stem.position.set(tx + lx, 1.84, tz);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(.225,.42,.48,24,1,true), lampShadeMat);
        shade.position.set(tx + lx, 2.24, tz);
        scene.add(base, stem, shade);
        disposables.push(base.geometry, stem.geometry, shade.geometry);
      });
    };

    addDiningSet(99, -97);
    addDiningSet(99, -111);

    // Side Tables with Lamps in Banquet Hall Corners
    addSideTableWithLamp(86, -90, false, 0);
    addSideTableWithLamp(86, -118, false, 0);

    // Side Console Table with Vintage Rotary Telephone & Lamp (x = 113, z = -104)
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 4.4), woodMat);
    consoleTop.position.set(113, 1.4, -104);
    const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 3.8), woodMat);
    consoleBase.position.set(113, 0.65, -104);
    scene.add(consoleTop, consoleBase);
    disposables.push(consoleTop.geometry, consoleBase.geometry);

    // Vintage Rotary Telephone on Console Table
    const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.65), phoneBodyMat);
    phoneBase.position.set(112.8, 1.64, -103.5);
    const phoneDial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), brassMat);
    phoneDial.rotation.z = Math.PI / 3;
    phoneDial.position.set(112.52, 1.72, -103.5);
    const handset = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10), phoneBodyMat);
    handset.rotation.x = Math.PI / 2;
    handset.position.set(112.85, 1.86, -103.5);
    scene.add(phoneBase, phoneDial, handset);
    disposables.push(phoneBase.geometry, phoneDial.geometry, handset.geometry);

    // Console Table Lamp
    const cLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.16, 12), brassMat);
    cLampBase.position.set(113.1, 1.58, -105.2);
    const cLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 8), brassMat);
    cLampStem.position.set(113.1, 1.9, -105.2);
    const cLampShade = new THREE.Mesh(new THREE.CylinderGeometry(.24,.45,.5,24,1,true), lampShadeMat);
    cLampShade.position.set(113.1, 2.32, -105.2);
    scene.add(cLampBase, cLampStem, cLampShade);
    disposables.push(cLampBase.geometry, cLampStem.geometry, cLampShade.geometry);

    // =========================================================================
    // REALISTIC MAGICAL BROOMSTICK IN THE BIG HALL + CLOUD FLIGHT CARDS
    // =========================================================================
    endZone("Banquet hall and vault", p => p.x > 34 && p.z < -73);
    const broomGroup = new THREE.Group();
    const broomHandleMat = new THREE.MeshStandardMaterial({
      color: "#2b1409",
      roughness: 0.38,
      metalness: 0.28,
    });
    const broomBristleMat = new THREE.MeshStandardMaterial({
      color: "#8c6239",
      roughness: 0.9,
    });
    const broomTipMat = new THREE.MeshStandardMaterial({
      color: "#c29b61",
      roughness: 0.85,
    });
    const broomGlowMat = new THREE.MeshBasicMaterial({
      color: "#a855f7",
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(broomHandleMat, broomBristleMat, broomTipMat, broomGlowMat);

    // Sculpted tapered oak handle shaft + pommel
    const handleShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.09, 3.8, 14),
      broomHandleMat
    );
    handleShaft.rotation.x = Math.PI / 2;
    handleShaft.userData = { isBroom: true };

    const pommel = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 10),
      brassMat
    );
    pommel.position.set(0, 0, -1.92);
    pommel.userData = { isBroom: true };

    // Brass binding ferrules & leather collar
    [-0.95, 0.92, 1.14, 1.32].forEach((rz) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.024, 8, 18),
        brassMat
      );
      ring.position.set(0, 0, rz);
      ring.userData = { isBroom: true };
      broomGroup.add(ring);
      disposables.push(ring.geometry);
    });

    // Multi-layered realistic birch-twig bristles (core + 16 individual angled twigs)
    const bristleCore = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 1.55, 14),
      broomBristleMat
    );
    bristleCore.rotation.x = -Math.PI / 2;
    bristleCore.position.set(0, 0, 1.85);
    bristleCore.userData = { isBroom: true };

    const twigGeo = new THREE.CylinderGeometry(0.014, 0.032, 1.65, 6);
    disposables.push(twigGeo);
    for (let t = 0; t < 16; t++) {
      const ang = (t / 16) * Math.PI * 2;
      const twig = new THREE.Mesh(twigGeo, t % 2 === 0 ? broomBristleMat : broomTipMat);
      twig.position.set(Math.cos(ang) * 0.19, Math.sin(ang) * 0.19, 1.9);
      twig.rotation.x = Math.PI / 2 + Math.sin(ang) * 0.16;
      twig.rotation.z = -Math.cos(ang) * 0.16;
      twig.userData = { isBroom: true };
      broomGroup.add(twig);
    }

    // Soft magical violet aura ring & warm light
    const broomAura = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.018, 8, 32),
      broomGlowMat
    );
    broomAura.rotation.x = Math.PI / 2;
    broomAura.position.y = -.86;
    broomAura.userData = { isBroom: true };

    const rider = createWitchRider();
    broomGroup.add(handleShaft, pommel, bristleCore, broomAura, rider.root);
    broomGroup.position.set(100, 2.35, -104);
    scene.add(broomGroup);
    clickableDoors.push(handleShaft, pommel, bristleCore, broomAura, ...rider.meshes);
    disposables.push(handleShaft.geometry, pommel.geometry, bristleCore.geometry, broomAura.geometry, rider);

    // Floating Beacon Sign above the Broomstick in the Big Hall
    const broomBeaconTex = createBroomBeaconTexture();
    const broomBeaconMat = new THREE.MeshBasicMaterial({
      map: broomBeaconTex,
      transparent: true,
    });
    const broomBeaconGeo = new THREE.PlaneGeometry(3.8, 1.15);
    const broomBeacon = new THREE.Mesh(broomBeaconGeo, broomBeaconMat);
    broomBeacon.position.set(100, 4.35, -104);
    broomBeacon.userData = { isBroom: true };
    scene.add(broomBeacon);
    clickableDoors.push(broomBeacon);
    disposables.push(broomBeaconTex, broomBeaconMat, broomBeaconGeo);

    // High-Altitude Realistic Gothic Storm Cloudscape (y = 110, z = 10..-240)
    // Multi-lobe billowing cloud texture so clouds look sculpted & realistic
    const puffCanvas = document.createElement("canvas");
    puffCanvas.width = 512;
    puffCanvas.height = 256;
    const pCtx = puffCanvas.getContext("2d")!;
    const lobes = [
      { x: 256, y: 126, r: 92, top: "rgba(241, 245, 249, 0.78)", mid: "rgba(139, 92, 246, 0.34)" },
      { x: 175, y: 138, r: 74, top: "rgba(226, 232, 240, 0.68)", mid: "rgba(91, 33, 182, 0.30)" },
      { x: 338, y: 140, r: 76, top: "rgba(226, 232, 240, 0.68)", mid: "rgba(91, 33, 182, 0.30)" },
      { x: 112, y: 156, r: 54, top: "rgba(203, 213, 225, 0.55)", mid: "rgba(49, 46, 129, 0.25)" },
      { x: 400, y: 156, r: 54, top: "rgba(203, 213, 225, 0.55)", mid: "rgba(49, 46, 129, 0.25)" },
      { x: 222, y: 102, r: 64, top: "rgba(248, 250, 252, 0.72)", mid: "rgba(168, 85, 247, 0.28)" },
      { x: 294, y: 106, r: 60, top: "rgba(248, 250, 252, 0.70)", mid: "rgba(168, 85, 247, 0.28)" },
    ];
    lobes.forEach((lb) => {
      const g = pCtx.createRadialGradient(lb.x, lb.y - 12, lb.r * 0.12, lb.x, lb.y, lb.r);
      g.addColorStop(0, lb.top);
      g.addColorStop(0.52, lb.mid);
      g.addColorStop(1, "rgba(10, 5, 20, 0)");
      pCtx.fillStyle = g;
      pCtx.beginPath();
      pCtx.arc(lb.x, lb.y, lb.r, 0, Math.PI * 2);
      pCtx.fill();
    });
    const puffTex = new THREE.CanvasTexture(puffCanvas);
    puffTex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(puffTex);

    const cloudSpriteMatA = new THREE.SpriteMaterial({
      map: puffTex,
      color: "#e2e8f0",
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const cloudSpriteMatB = new THREE.SpriteMaterial({
      map: puffTex,
      color: "#6d28d9",
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    disposables.push(cloudSpriteMatA, cloudSpriteMatB);

    // High-Altitude Starfield, Glowing Moon & Magical Stardust for Cloud Flight
    const cStarPos = new Float32Array(280 * 3);
    for (let i = 0; i < 280; i++) {
      cStarPos[i * 3] = (Math.random() - 0.5) * 180;
      cStarPos[i * 3 + 1] = 104 + Math.random() * 58;
      cStarPos[i * 3 + 2] = 20 - Math.random() * 290;
    }
    const cStarGeo = new THREE.BufferGeometry();
    cStarGeo.setAttribute("position", new THREE.BufferAttribute(cStarPos, 3));
    const cStarMat = new THREE.PointsMaterial({ color: "#f8fafc", size: 0.48, transparent: true, opacity: 0.9 });
    const cloudStars = new THREE.Points(cStarGeo, cStarMat);
    cloudStars.visible = false;
    scene.add(cloudStars);
    disposables.push(cStarGeo, cStarMat);

    const cDustPos = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      cDustPos[i * 3] = (Math.random() - 0.5) * 28;
      cDustPos[i * 3 + 1] = 105 + Math.random() * 14;
      cDustPos[i * 3 + 2] = 10 - Math.random() * 230;
    }
    const cDustGeo = new THREE.BufferGeometry();
    cDustGeo.setAttribute("position", new THREE.BufferAttribute(cDustPos, 3));
    const cDustMat = new THREE.PointsMaterial({ color: "#fbbf24", size: 0.28, transparent: true, opacity: 0.8 });
    const cloudDust = new THREE.Points(cDustGeo, cDustMat);
    cloudDust.visible = false;
    scene.add(cloudDust);
    disposables.push(cDustGeo, cDustMat);

    const cloudClusters: Array<{ group: THREE.Group; baseX: number; speed: number }> = [];
    for (let c = 0; c < 20; c++) {
      const cGroup = new THREE.Group();
      const side = c % 2 === 0 ? -1 : 1;
      const isFloorCloud = c % 3 === 0;
      const cx = isFloorCloud
        ? Math.sin(c * 1.7) * 18
        : side * (13.5 + (c % 5) * 3.8);
      const cy = isFloorCloud ? 101.5 + (c % 3) * 1.8 : 107 + (c % 4) * 3.5;
      const cz = -c * 11.5 + 10;

      const puffs = 3;
      for (let p = 0; p < puffs; p++) {
        const sp = new THREE.Sprite(p % 2 === 0 ? cloudSpriteMatA : cloudSpriteMatB);
        const s = 11 + ((p + c) % 3) * 3.5;
        sp.scale.set(s * 1.65, s * 0.9, 1);
        sp.position.set((p - 1) * 3.5, (p % 2) * 1.1, (p % 3) * 1.4);
        cGroup.add(sp);
      }
      cGroup.position.set(cx, cy, cz);
      cGroup.visible = false;
      scene.add(cGroup);
      cloudClusters.push({ group: cGroup, baseX: cx, speed: 0.28 + (c % 4) * 0.1 });
    }

    // 7 Animated Horror-Gothic 3D Achievement Cards along the Cloud Flight Path
    const cloudAchCards: Array<{
      group: THREE.Group;
      targetZ: number;
      baseY: number;
      baseX: number;
    }> = [];
    const achFrameMat = new THREE.MeshStandardMaterial({
      color: "#1a0c18",
      metalness: 0.75,
      roughness: 0.3,
    });
    const achCardGeo = new THREE.PlaneGeometry(8.8, 5.5);
    const achBackGeo = new THREE.BoxGeometry(9.3, 6.0, 0.22);
    disposables.push(achFrameMat, achCardGeo, achBackGeo);

    ACHIEVEMENTS.forEach((ach, idx) => {
      const cardGroup = new THREE.Group();
      const cardTex = createAchievementCardTexture(ach, idx);
      const cardMat = new THREE.MeshBasicMaterial({ map: cardTex });
      disposables.push(cardTex, cardMat);

      const back = new THREE.Mesh(achBackGeo, achFrameMat);
      back.position.z = -0.13;
      const front = new THREE.Mesh(achCardGeo, cardMat);

      cardGroup.add(back, front);
      const baseX = idx % 2 === 0 ? -7.0 : 7.0;
      const baseY = 111.5 + (idx % 3) * 0.8;
      const targetZ = -26 - idx * 30;
      cardGroup.position.set(baseX, baseY, targetZ);
      cardGroup.rotation.y = idx % 2 === 0 ? 0.22 : -0.22;
      cardGroup.visible = false;
      scene.add(cardGroup);
      cloudAchCards.push({ group: cardGroup, targetZ, baseY, baseX });
    });

    // =========================================================================
    // VINTAGE HORROR SWITCHBOARD AT FOYER ENTRANCE (-5.80, 2.55, -5)
    // =========================================================================
    const switchGroup = new THREE.Group();
    const switchTex = createSwitchboardTexture();
    const switchBoxGeo = new THREE.BoxGeometry(0.24, 2.2, 1.6);
    const switchFaceGeo = new THREE.PlaneGeometry(1.5, 2.05);
    const switchFaceMat = new THREE.MeshBasicMaterial({ map: switchTex });
    const switchLeverGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10);
    const switchLedGeo = new THREE.SphereGeometry(0.14, 12, 12);
    const switchLedMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
    disposables.push(
      switchTex,
      switchBoxGeo,
      switchFaceGeo,
      switchFaceMat,
      switchLeverGeo,
      switchLedGeo,
      switchLedMat
    );

    const switchBox = new THREE.Mesh(switchBoxGeo, ironMat);
    switchBox.userData = { isSwitch: true };
    const switchFace = new THREE.Mesh(switchFaceGeo, switchFaceMat);
    switchFace.rotation.y = Math.PI / 2;
    switchFace.position.set(0.14, 0, 0);
    switchFace.userData = { isSwitch: true };
    const switchLever = new THREE.Mesh(switchLeverGeo, brassMat);
    switchLever.position.set(0.28, -0.05, 0);
    switchLever.rotation.z = -0.68; // Down = OFF
    switchLever.userData = { isSwitch: true };
    const switchLed = new THREE.Mesh(switchLedGeo, switchLedMat);
    switchLed.position.set(0.18, 0.86, 0.58);
    switchLed.userData = { isSwitch: true };

    switchGroup.add(switchBox, switchFace, switchLever, switchLed);
    switchGroup.position.set(-5.8, 2.55, -6);
    scene.add(switchGroup);
    clickableDoors.push(switchBox, switchFace, switchLever, switchLed);

    // =========================================================================
    // CAMERA PATH (Full Castle View at 0% -> Courtyard -> Entrance -> Foyer -> Rooms -> Stairs)
    // =========================================================================
    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.7, 54),     // Outside Main Gate: GIANT CASTLE TOUCHING BOTH EDGES
      new THREE.Vector3(0, 3.6, 26),     // Walking up garden-lined road
      new THREE.Vector3(0.4, 2.6, -2),   // Smoothly entering Foyer doorway
      new THREE.Vector3(0.8, 2.55, -6),  // Center of Foyer across from Switchboard
      new THREE.Vector3(0.4, 2.5, -14),  // Moving forward into Foyer
      new THREE.Vector3(4, 2.5, -18),    // Turning right into East Wing
      new THREE.Vector3(24, 2.5, -18),   // Passing AI & Robotics Club Doors
      new THREE.Vector3(42, 2.5, -22),   // Turning left into North Wing
      new THREE.Vector3(42, 2.5, -48),   // Passing CyberSec Club Door
      new THREE.Vector3(42, 5.8, -64),   // Climbing the Grand Staircase
      new THREE.Vector3(42, 9.2, -78),   // Upper Floor Landing
      new THREE.Vector3(42, 9.2, -102),  // Upper Gallery Turning East
      new THREE.Vector3(62, 9.2, -104),  // Top of Downward Stairs
      new THREE.Vector3(70, 7.1, -104),  // Descending Downward Stairs (Upper)
      new THREE.Vector3(77, 4.5, -104),  // Descending Downward Stairs (Lower)
      new THREE.Vector3(85, 2.9, -104),  // Entering Grand Banquet & Parlour Hall
    ]);

    const hemi = new THREE.HemisphereLight("#e2e8f0", "#291d18", 1.35);
    scene.add(hemi);
    const ambient = new THREE.AmbientLight("#f5f0eb", 0.92);
    scene.add(ambient);

    const camLight = new THREE.PointLight("#ffe4b5", 3, 36, 1.24);
    scene.add(camLight);

    details.finish();
    // Only static outdoor surfaces need a sun shadow pass. Reuse the depth
    // texture while the camera, clock, doors and particles move.
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    exteriorMoonLight.castShadow = true;
    exteriorMoonLight.position.set(-33,53,49);
    const sunShadow = exteriorMoonLight.shadow;
    sunShadow.mapSize.setScalar(compact.matches ? 768 : 1536);
    Object.assign(sunShadow.camera,{left:-53,right:53,top:46,bottom:-46,near:1,far:138});
    sunShadow.camera.updateProjectionMatrix();
    sunShadow.normalBias = .055;
    sunShadow.bias = -.0003;
    sunShadow.autoUpdate = false;
    sunShadow.needsUpdate = true;
    disposables.push(sunShadow);
    groundsZone.traverse(node => {
      if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial)) return;
      node.receiveShadow = true;
      node.castShadow = node !== grounds && node !== road &&
        node.parent !== mansionDoorPivotL && node.parent !== mansionDoorPivotR;
    });
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("button, a, input, header, .manor-gate")) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      // Prevent picking doors through the exterior or a distant room.
      if (camera.position.z > 2 || inCloudFlightRef.current) return;
      raycaster.far = 30;
      const hits = raycaster.intersectObjects(clickableDoors, false).filter(hit => {
        for (let obj: THREE.Object3D | null = hit.object; obj; obj = obj.parent) {
          if (!obj.visible) return false;
        }
        return true;
      });
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.isPortraitShort) {
          onClickPortraitShortRef.current();
          return;
        }
        if (activeRoomRef.current) return;
        if (data.isSwitch) {
          onToggleLightsRef.current();
        } else if (data.isBroom) {
          onPickupBroomRef.current();
        } else if (data.isVaultSwitch) {
          onClickVaultSwitchRef.current();
        } else if (data.isTrapdoor) {
          if (matOpenRef.current) {
            onEnterSecretRoomRef.current(true);
          } else {
            onClickVaultSwitchRef.current();
          }
        } else if (data.isLocker) {
          onClickLockerRef.current(data.lockerIndex ?? 0);
        } else if (data.isKey) {
          onPickupKeyRef.current();
        } else if (data.isMysteryDoor) {
          onOpenMysteryDoorRef.current();
        } else if (data.clubId) {
          const clickedClubId = String(data.clubId);
          openingClubRef.current = clickedClubId;
          setTimeout(() => {
            onSelectRoomRef.current(clickedClubId);
          }, 420);
        }
      }
    };
    window.addEventListener("click", onClick);

    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      renderer.setPixelRatio(pixelBudget(!!activeRoomRef.current));
      camera.fov = getResponsiveFov();
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      cssRenderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let currentProgress = 0;
    let lastNearDoor: string | null = null;
    let secretDescentT = 0;

    const smoothCamPos = new THREE.Vector3(0, 4.7, 54);
    const smoothLookAt = new THREE.Vector3(0, 14.6, -3);
    const targetLookAt = new THREE.Vector3(0, 14.6, -3);
    const switchPos = new THREE.Vector3(-5.8, 2.55, -6);
    const switchLightPos = new THREE.Vector3(-1.5, 2.7, -6);
    const colCloudDay = new THREE.Color("#1b2440");
    const colCloudNight = new THREE.Color("#070412");
    const colDay = new THREE.Color("#475569");
    const colNight = new THREE.Color("#070b14");
    const colFogCloudDay = new THREE.Color("#2d325a");
    const colFogCloudNight = new THREE.Color("#120924");
    const colFogDay = new THREE.Color("#64748b");
    const colFogNight = new THREE.Color("#070b14");
    let lastRoomRender = -1;
    let prevAnyCssVisible = false;

    snapOnExitRef.current = () => {
      currentProgress = targetProgressRef.current;
      const c = Math.max(0, Math.min(0.992, currentProgress));
      const p = cameraCurve.getPointAt(c);
      const l = cameraCurve.getPointAt(Math.min(1, c + 0.035));
      smoothCamPos.copy(p);
      smoothLookAt.copy(l);
    };

    let animId = 0;
    const clock = new THREE.Timer();
    clock.connect(document);
    disposables.push(clock);
    let wasExpanded = false;
    let lastProject: string | null = null;
    let catTime = 0;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animate = () => {
      // Let the browser composite video and live pages independently while idle.
      if (wasExpanded && expandedRef.current) {
        animId = requestAnimationFrame(animate);
        return;
      }
      const expanded = expandedRef.current;
      const expansionChanged = expanded !== wasExpanded;
      wasExpanded = expanded;
      clock.update();
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsed();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const liveTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      const ease = (factor: number) => reducedMotion.matches ? 1 : 1 - Math.pow(1 - factor, dt * 60);
      const scrollEase = reducedMotion.matches ? 1 : 1 - Math.exp(-(activeRoomRef.current ? 17 : 10) * dt);
      if (activeRoomRef.current !== lastProject) {
        lastProject = activeRoomRef.current;
        // Reduce only WebGL resolution. Live pages retain native text quality.
        renderer.setPixelRatio(pixelBudget(!!lastProject));
        if (lastProject) currentProgress = liveTarget;
      }
      const scrollDiff = liveTarget - currentProgress;
      if (Math.abs(scrollDiff) < 0.0008) {
        currentProgress = liveTarget;
      } else {
        currentProgress += scrollDiff * scrollEase;
      }
      const clamped = Math.max(0, Math.min(0.992, currentProgress));
      // On narrow screens back away from the east wall as it comes into view.
      // The same projection drives the iframe and the frame around it.
      const portraitFit = 1 - THREE.MathUtils.smoothstep(camera.aspect, .48, .74);
      const wallFit = activeRoomRef.current
        ? portraitFit * (1 - THREE.MathUtils.smoothstep(Math.abs(clamped - .75), .012, .145)) : 0;
      const fitZoom = 1 - wallFit * (1 - Math.min(1, camera.aspect * 1.91));
      if (camera.zoom !== fitZoom) {
        camera.zoom = fitZoom;
        camera.updateProjectionMatrix();
      }
      const isLit = lightsOnRef.current;
      const sceneTime = reducedMotion.matches ? 0 : elapsed;
      const entrance = inCloudFlightRef.current || activeRoomRef.current || inSecretRoomRef.current || inMysteryRoomRef.current
        ? 0 : 1 - THREE.MathUtils.smoothstep(clamped,0,.127);
      if (entrance > 0) {
        const w = window.innerWidth, h = window.innerHeight;
        const portrait = w <= h || w <= 680;
        camera.setViewOffset(w,h,portrait ? 0 : -.183*w*entrance,(portrait ? .199 : -.065)*h*entrance,w,h);
      } else if (camera.view?.enabled) camera.clearViewOffset();

      // Smoothly animate switchboard lever & LED color
      const targetLeverRot = isLit ? 0.65 : -0.68;
      switchLever.rotation.z += (targetLeverRot - switchLever.rotation.z) * 0.12;
      switchLedMat.color.set(isLit ? "#22c55e" : "#ef4444");

      // Animate Vault Switch Lever, Carpet Mat, Locker Door, Key & Mystery Door + Flying Birds
      const vLeverTarget = matOpenRef.current ? 0.65 : -0.55;
      vLever.rotation.z += (vLeverTarget - vLever.rotation.z) * 0.1;
      const targetRugZ = matOpenRef.current ? -94.0 : -104;
      rugGroup.position.z += (targetRugZ - rugGroup.position.z) * 0.08;
      trapdoorGroup.visible = matOpenRef.current;

      const lockerDoorTarget = lockerUnlockedRef.current ? -1.45 : 0;
      const targetPivot = lockerDoorPivots[CORRECT_LOCKER_INDEX];
      if (targetPivot) {
        targetPivot.rotation.y += (lockerDoorTarget - targetPivot.rotation.y) * 0.1;
      }
      keyGroup.visible = lockerUnlockedRef.current && !hasKeyRef.current;
      keyGroup.rotation.y = elapsed * 1.4;

      // Use the same animation clock for the door, flock and camera handoff.
      const previousTime = doorTime;
      doorTime = mysteryOpenRef.current ? Math.min(4, doorTime + dt) : 0;
      const mTargetRot = mysteryOpenRef.current ? 1.42 : 0;
      if (mysteryOpenRef.current && !inMysteryRoomRef.current &&
          ((previousTime < 1.85 && doorTime >= 1.85) || reducedMotion.matches)) {
        onMysteryDoorReadyRef.current();
      }
      mysteryPivotW.rotation.y += (-mTargetRot - mysteryPivotW.rotation.y) * ease(.095);
      mysteryPivotE.rotation.y += (mTargetRot - mysteryPivotE.rotation.y) * ease(.095);

      // Animate 3D Gothic Astrolabe & Orbiting Skill Crystals in Skills Chamber
      skillCoreGroup.rotation.y = elapsed * 0.55;
      astroRing1.rotation.x = elapsed * 0.7;
      astroRing2.rotation.y = elapsed * 0.9;
      astroRing3.rotation.z = -elapsed * 0.8;
      skillCoreGroup.position.y = 10.6 + Math.sin(elapsed * 1.8) * 0.25;

      const riderTime = reducedMotion.matches ? 0 : elapsed;

      // Animate Floating Broom Beacon in Big Hall
      broomBeacon.visible =
        !inCloudFlightRef.current &&
        !inSecretRoomRef.current &&
        !inMysteryRoomRef.current &&
        !activeRoomRef.current;
      broomBeacon.position.y = 5.12 + Math.sin(riderTime * 1.5) * 0.07;
      broomBeacon.lookAt(camera.position.x, broomBeacon.position.y, camera.position.z);

      // Smoothly animate every Project Room Door opening & closing!
      const nowMs = performance.now();
      const inFirstRoomScroll = isLit && !activeRoomRef.current && !inSecretRoomRef.current && !inMysteryRoomRef.current && !inCloudFlightRef.current && clamped >= 0.31 && clamped <= 0.42;
      const firstRoomU = inFirstRoomScroll ? (clamped - 0.31) / 0.11 : 0;
      const firstRoomDoorRatio = !inFirstRoomScroll
        ? 0
        : firstRoomU < 0.15
        ? firstRoomU / 0.15
        : firstRoomU <= 0.87
        ? 1
        : Math.max(0, 1 - (firstRoomU - 0.87) / 0.13);

      Object.entries(clubDoorPivots).forEach(([cid, pivot]) => {
        if (cid === "cyberguard-ai" && inFirstRoomScroll) {
          pivot.rotation.y += (-1.45 * firstRoomDoorRatio - pivot.rotation.y) * 0.16;
          return;
        }
        const isOpen =
          activeRoomRef.current === cid ||
          openingClubRef.current === cid ||
          (doorHoldUntilRef.current[cid] ?? 0) > nowMs;
        const targetRot = isOpen ? -1.45 : 0;
        pivot.rotation.y += (targetRot - pivot.rotation.y) * 0.12;
      });

      // Toggle Cloudscape, Moon, Stars, Stardust & Achievement Cards only during Cloud Flight
      const showClouds = inCloudFlightRef.current;
      cloudClusters.forEach((cc) => { cc.group.visible = showClouds; });
      cloudAchCards.forEach((card) => { card.group.visible = showClouds; });
      cloudStars.visible = showClouds;
      cloudDust.visible = showClouds;
      const roomId = activeRoomRef.current;
      if (inCloudFlightRef.current) {
        // CLOUD FLIGHT MODE: Broom flies forward between volumetric clouds & Achievement Cards appear on scroll!
        const broomZ = 4 - clamped * 215;
        const broomX = Math.sin(clamped * Math.PI * 3.5) * 2.2;
        const broomY = 110.5 + Math.sin(riderTime * 2.4) * 0.22 + Math.cos(clamped * Math.PI * 4) * 0.6;
        broomGroup.position.set(broomX, broomY, broomZ);
        broomGroup.rotation.set(
          0.045 + Math.sin(riderTime * 3) * 0.023,
          -Math.cos(clamped * Math.PI * 3.5) * 0.112,
          Math.sin(clamped * Math.PI * 3.5) * 0.22
        );
        broomAura.rotation.z = riderTime * 2.4;

        // Drift volumetric clouds
        cloudClusters.forEach((cc, idx) => {
          cc.group.position.x = cc.baseX + Math.sin(elapsed * cc.speed + idx) * 1.4;
        });

        // Animate Achievement Cards rising & scaling smoothly as broom approaches!
        cloudAchCards.forEach((card, idx) => {
          const dist = Math.abs(broomZ - card.targetZ);
          const proximity = Math.max(0.3, Math.min(0.92, 1.15 - dist / 42));
          card.group.scale.setScalar(proximity);
          card.group.position.y = card.baseY + Math.sin(elapsed * 1.8 + idx) * 0.35;
        });

        const targetCam = new THREE.Vector3(
          broomX * 0.65 + mouse.x * 0.7,
          broomY + 1.85 - mouse.y * 0.4,
          broomZ + 7.6
        );
        const targetLook = new THREE.Vector3(
          broomX * 0.5,
          broomY + 0.5,
          broomZ - 18
        );
        smoothCamPos.lerp(targetCam, ease(0.09));
        smoothLookAt.lerp(targetLook, ease(0.09));
        camera.position.copy(smoothCamPos);
        camera.lookAt(smoothLookAt);
        camLight.position.set(broomX, broomY + 3, broomZ + 2);
        hemi.intensity = 1.65;
        ambient.intensity = 1.05;
        camLight.intensity = 60;
      } else if (inMysteryRoomRef.current) {
        // Look along a tangent to the orbit. The astrolabe stays beside the
        // sightline instead of obscuring the displays on the opposite wall.
        const angle = (clamped - .755) * Math.PI * 2;
        const right = Math.cos(angle), forward = Math.sin(angle);
        const entering = smoothCamPos.z > -113 && !reducedMotion.matches;
        const targetPos = entering
          ? new THREE.Vector3(42, 9.7, -116)
          : new THREE.Vector3(42 + 6.8*right - 3*forward, 10.44, -128 + 6.8*forward + 3*right);
        const targetLook = entering
          ? new THREE.Vector3(42,10.35,-128)
          : new THREE.Vector3(42 + 8*right + 17*forward, 11.64 - mouse.y*.45, -128 + 8*forward - 17*right);
        smoothCamPos.lerp(targetPos, ease(0.06));
        smoothLookAt.lerp(targetLook, ease(0.06));
        camera.position.copy(smoothCamPos);
        camera.lookAt(smoothLookAt);
        camLight.position.set(42, 12, -128);
        hemi.intensity = 1.35;
        ambient.intensity = 0.92;
        camLight.intensity = 23;
      } else if (inSecretRoomRef.current) {
        // Realistic smooth stair descent along side wall into open center of Big Secret Room!
        secretDescentT = Math.min(1, secretDescentT + 0.018);
        if (secretDescentT < 1) {
          const sx = 89 + secretDescentT * 10;
          const sy = 1.8 - secretDescentT * 6.8;
          const sz = -114.2 + secretDescentT * 10.2;
          camera.position.set(sx, sy, sz);
          camera.lookAt(111.5, -5.6, -104);
        } else {
          const angle = clamped * Math.PI * 2;
          const tPos = new THREE.Vector3(100 + Math.sin(angle) * 4.5, -5.0, -104 + Math.cos(angle) * 4.5);
          const tLook = new THREE.Vector3(100 - Math.sin(angle) * 6.0, -5.5 - mouse.y * 0.3, -104 - Math.cos(angle) * 6.0);
          smoothCamPos.lerp(tPos, ease(0.08));
          smoothLookAt.lerp(tLook, ease(0.08));
          camera.position.copy(smoothCamPos);
          camera.lookAt(smoothLookAt);
        }
        camLight.position.set(100, -1.5, -104);
        hemi.intensity = 1.25;
        ambient.intensity = 0.85;
        camLight.intensity = 45;
      } else if (roomId && roomCenters[roomId]) {
        secretDescentT = 0;
        const c = roomCenters[roomId];
        const angle = clamped * Math.PI * 2;
        const radius = 2.8 + 6.6 * wallFit;
        camera.position.set(c.x + Math.sin(angle) * radius, c.y + 0.5, c.z + Math.cos(angle) * radius);
        camera.lookAt(
          c.x - Math.sin(angle) * 5.0,
          c.y + 0.1 - mouse.y * (prevAnyCssVisible ? 0 : 0.3),
          c.z - Math.cos(angle) * 5.0
        );
        camLight.position.set(c.x, c.y + 2, c.z);
        hemi.intensity = 1.35;
        ambient.intensity = 0.92;
        camLight.intensity = 23;
      } else {
        secretDescentT = 0;
        // Reserve the room tour interval for the detour instead of skipping
        // the two stretches of corridor on either side of the doorway.
        let track = clamped;
        if (isLit && clamped >= .275 && clamped < .31) {
          track = THREE.MathUtils.mapLinear(clamped,.275,.31,.275,.37);
        } else if (isLit && clamped >= .42 && clamped < .49) {
          track = THREE.MathUtils.mapLinear(clamped,.42,.49,.387,.49);
        } else if (clamped >= .78 && clamped < .87) {
          track = THREE.MathUtils.mapLinear(clamped,.78,.87,.78,1);
        }
        const camPos = cameraCurve.getPointAt(track);
        const defaultLook = cameraCurve.getPointAt(Math.min(1, track + 0.035));

        if (track > .963 && clamped < .87) defaultLook.set(100,2.6,-104);
        if (clamped < .146) {
          const approach = THREE.MathUtils.smoothstep(clamped,0,.146);
          camPos.x += entrance * (Math.sin(sceneTime*.22)*.76 + mouse.x*1.35);
          camPos.y += entrance * .115*Math.sin(sceneTime*.44);
          targetLookAt.set(0,14.6,-3).lerp(defaultLook,approach);
        } else if (clamped >= 0.87) {
          // Surround and explore the Grand Banquet & Parlour Hall 360°!
          const orbitT = (clamped - 0.87) / 0.125;
          const orbitAngle = orbitT * Math.PI * 2 - Math.PI/2;
          camPos.set(
            100 + Math.sin(orbitAngle) * (6.5+8.5*(1-THREE.MathUtils.smoothstep(orbitT,0,.14))),
            3.3,
            -104 + Math.cos(orbitAngle) * 6.5
          );
          targetLookAt.set(
            100 - Math.sin(orbitAngle) * 8.0,
            2.4,
            -104 - Math.cos(orbitAngle) * 8.0
          );
        } else {
          targetLookAt.copy(defaultLook);
        }

        if (clamped > .72 && clamped < .79) {
          const doorFocus = THREE.MathUtils.smoothstep(clamped,.72,.751) *
            (1-THREE.MathUtils.smoothstep(clamped,.765,.79));
          targetLookAt.lerp(mysterySign.position,doorFocus);
          targetLookAt.y -= 3.3*doorFocus;
        }

        // Smooth darkness & smooth sine-eased rotation toward Switchboard once inside Foyer (0.20..0.31)
        const insideHouse = camPos.z < 2;
        let nearClub: string | null = null;

        // Keep the cat and the floor in frame while walking down the entrance hall.
        if (insideHouse && isLit && clamped < .3) {
          targetLookAt.y -= .95 * Math.sin(Math.PI * THREE.MathUtils.smoothstep(clamped,.221,.3));
        }
        if (!insideHouse) {
          hemi.intensity += (.89-hemi.intensity)*ease(.09);
          ambient.intensity += (.36-ambient.intensity)*ease(.09);
          camLight.intensity += (3-camLight.intensity)*ease(.09);
        } else if (!isLit) {
          hemi.intensity += (0.12 - hemi.intensity) * 0.08;
          ambient.intensity += (0.10 - ambient.intensity) * 0.08;
          camLight.intensity += (24 - camLight.intensity) * 0.08;
          camLight.position.lerp(switchLightPos, 0.08);

          if (clamped >= 0.20 && clamped <= 0.31) {
            const blend = Math.sin(
              Math.min(1, Math.max(0, (clamped - 0.20) / 0.11)) * Math.PI
            );
            targetLookAt.lerp(switchPos, Math.min(1, blend * 1.25));
          }
        } else {
          hemi.intensity += (1.35 - hemi.intensity) * 0.08;
          ambient.intensity += (0.92 - ambient.intensity) * 0.08;
          const targetCamIntensity = 14 + Math.sin(sceneTime * 4) * .48;
          camLight.intensity += (targetCamIntensity - camLight.intensity) * 0.12;

          // Scroll-driven realistic walkthrough of Room 1 (AI & Coding Guild): door opens -> enter -> 360° round on scroll -> exit -> door closes!
          if (inFirstRoomScroll) {
            const u = firstRoomU;
            if (u < 0.15) {
              const p = u / 0.15;
              camPos.set(16, 2.55, -18.5 - p * 2.2);
              targetLookAt.set(16, 2.6, -28);
            } else if (u < 0.30) {
              const p = (u - 0.15) / 0.15;
              camPos.set(16, 2.55 + p * 0.55, -20.7 - p * 11.8);
              targetLookAt.set(16, 2.7, -28 - p * 12.0);
            } else if (u < 0.72) {
              const p = (u - 0.30) / 0.42;
              const theta = p * Math.PI * 2;
              camPos.set(16 + Math.sin(theta) * 4.5, 3.1, -37 + Math.cos(theta) * 4.5);
              targetLookAt.set(16 - Math.sin(theta) * 7.5, 2.8, -37 - Math.cos(theta) * 7.5);
            } else if (u < 0.87) {
              const p = (u - 0.72) / 0.15;
              camPos.set(16, 3.1 - p * 0.55, -32.5 + p * 14.0);
              targetLookAt.set(16 + p * 6.0, 2.6, -24 + p * 6.0);
            } else {
              const p = (u - 0.87) / 0.13;
              camPos.set(16 + p * 4.0, 2.55, -18.5);
              targetLookAt.set(24, 2.55, -18);
            }
          } else if (clamped >= 0.43 && clamped <= 0.48) {
            targetLookAt.set(30, 2.6, -12.15);
            nearClub = "safepath";
          } else if (clamped >= 0.50 && clamped <= 0.55) {
            targetLookAt.set(47.85, 2.6, -31);
            nearClub = "campuskart";
          } else if (clamped >= 0.56 && clamped <= 0.61) {
            targetLookAt.set(47.85, 2.6, -46);
            nearClub = "swasthfarm";
          }
        }

        if (nearClub !== lastNearDoor) {
          lastNearDoor = nearClub;
          onNearDoorRef.current(nearClub);
        }

        smoothCamPos.lerp(camPos, ease(inFirstRoomScroll ? 0.15 : 0.09));
        smoothLookAt.lerp(targetLookAt, ease(inFirstRoomScroll ? 0.12 : 0.065));
        const mScale = prevAnyCssVisible ? 0 : 1;
        camera.position.set(
          smoothCamPos.x + mouse.x * 0.2 * mScale,
          smoothCamPos.y - mouse.y * 0.12 * mScale,
          smoothCamPos.z
        );
        camera.lookAt(smoothLookAt);
        if (!insideHouse || isLit) {
          camLight.position.copy(camera.position);
        }

        // Open on approach, independently of viewport and scroll acceleration.
        const doorOpen = 1-THREE.MathUtils.smoothstep(camera.position.z,5,16);
        mansionDoorPivotL.rotation.y = doorOpen * -1.45;
        mansionDoorPivotR.rotation.y = doorOpen * 1.45;
      }

      // Hover Magical Broomstick in Big Hall when not flying in clouds
      if (!inCloudFlightRef.current) {
        broomGroup.position.set(100, 2.35 + Math.sin(riderTime * 1.7) * 0.13, -104);
        broomGroup.rotation.set(0.045, -.18 + Math.sin(riderTime * .55) * .38, Math.sin(riderTime * 1.6) * .045);
        broomAura.rotation.z = riderTime * 1.6;
      }
      if (inCloudFlightRef.current || camera.position.distanceToSquared(broomGroup.position) < 35 ** 2) {
        rider.update(riderTime, inCloudFlightRef.current, broomGroup.rotation.z);
      }

      // Day / Night Mode Sky, Sun, Moon & Lightning (Realistic Storm Twilight in Cloud Flight!)
      const dayMode = isDayModeRef.current;
      const inCloud = inCloudFlightRef.current;
      const targetBg = inCloud
        ? dayMode ? colCloudDay : colCloudNight
        : dayMode
        ? colDay
        : colNight;
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBg, 0.08);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(
          inCloud
            ? dayMode ? colFogCloudDay : colFogCloudNight
            : dayMode
            ? colFogDay
            : colFogNight,
          0.08
        );
        scene.fog.density += ((inCloud ? 0.0058 : dayMode ? 0.004 : 0.008) - scene.fog.density) * 0.08;
      }
      daySunLight.intensity += ((dayMode && camera.position.z > -3 ? 2.1 : 0) - daySunLight.intensity) * 0.08;
      if (dayMode && camera.position.z > -3 && !roomId && !inSecretRoomRef.current && !inMysteryRoomRef.current && !firstRoomTourRef.current) {
        hemi.intensity += (1.95 - hemi.intensity) * 0.08;
        ambient.intensity += (1.15 - ambient.intensity) * 0.08;
      }

      const flash = sky.storm(sceneTime, !reducedMotion.matches && !dayMode && (inCloud || camera.position.z>3), camera);
      lightningLight.intensity = flash*2.4;
      undead.update(sceneTime,camera.position);
      ravens.update(sceneTime,doorTime,camera.position,mysteryOpenRef.current,inCloud,reducedMotion.matches);

      const outdoors = camera.position.z > -4 && !inCloud;
      sky.dome.visible = outdoors || inCloud;
      sky.update(camera,sceneTime,dayMode,inCloud,flash,ease(.06));
      exteriorMoonLight.intensity += ((outdoors ? 1.65 : .12)-exteriorMoonLight.intensity)*ease(.1);
      details.update(camera,sceneTime,isLit || inCloud,outdoors,dt);
      tabby.cat.visible = !inCloud && !roomId && !inMysteryRoomRef.current && !inSecretRoomRef.current && camera.position.z > -55 && camera.position.z < 12;
      if (tabby.cat.visible) {
        if (!reducedMotion.matches) catTime += dt;
        tabby.update(catTime);
      }
      for (const zone of zones) zone.group.visible = !inCloud && zone.visible(camera.position);
      switchGroup.visible = !inCloud && Math.abs(camera.position.z+6)<22 && camera.position.x<12;
      broomGroup.visible = inCloud || camera.position.x>66;
      broomBeacon.visible = broomBeacon.visible && broomGroup.visible;
      for (let i=0; i<flames.length; i++) {
        flames[i].scale.y=1.23+.135*Math.sin(sceneTime*9+i)+.08*Math.sin(sceneTime*16+i*3);
      }

      const canShow = !inCloud && !inSecretRoomRef.current && !inMysteryRoomRef.current;
      const moving = Math.abs(liveTarget - currentProgress) > .001;
      let anyCssVisible = false;
      let wallVisible = false;
      let changed = expansionChanged;
      for (const entry of cssVideoEntries) {
        const facing = canShow && (expanded
          ? !!entry.inRoom?.(liveTarget)
          : entry.isVisible(clamped));
        // For a fast initial turn, avoid resampling a full live page through
        // an almost edge-on perspective. A slow pan still tracks continuously.
        if (entry.projectWall) {
          if (!facing || expanded || !moving) entry.deferReveal = false;
          else if (!entry.wasVisible && Math.abs(scrollDiff) > (roomId ? .035 : .002)) entry.deferReveal = true;
        }
        const leavingWall = entry.projectWall && !expanded && moving &&
          Math.abs(scrollDiff) > (roomId ? .035 : .002) && !entry.isVisible(liveTarget);
        const show = facing && !entry.deferReveal && !leavingWall;
        // Keep the active wall mounted behind the camera so it can load once.
        const mount = entry.inRoom ? canShow && entry.inRoom(expanded ? liveTarget : clamped) : show;
        const interactive = show && (!!entry.inRoom || !moving);
        if (show) anyCssVisible = true;
        if (show && entry.inRoom) wallVisible = true;
        if (mount) entry.releaseAt = undefined;
        if (mount !== entry.obj.visible || show !== entry.wasVisible) {
          changed = true;
          entry.obj.visible = mount;
          entry.wasVisible = show;
          if (entry.projectWall) {
            // A visibility:hidden iframe defers rasterization until the camera
            // turns. Composite the active page at negligible opacity on entry.
            entry.el.style.display = mount ? "block" : "none";
            entry.el.style.transition = show && !expanded && !reducedMotion.matches ? "opacity 140ms ease-out" : "none";
            entry.el.style.opacity = show ? "1" : "0.001";
            if (!show) entry.el.style.transform = "translate3d(0,0,0) scale(.65)";
            if (!mount) {
              entry.iframe.removeAttribute("src");
              entry.reset?.();
            }
          } else {
            entry.el.style.opacity = show ? "1" : "0";
            if (!mount) entry.releaseAt = elapsed + .55;
          }
        }
        // Navigating a player to about:blank can stall the compositor. Release
        // it after the turn, and cancel if the visitor turns straight back.
        if (entry.releaseAt !== undefined && (expanded || elapsed >= entry.releaseAt)) {
          entry.iframe.removeAttribute("src");
          entry.releaseAt = undefined;
        }
        if (entry.el.inert === interactive) {
          entry.el.inert = !interactive;
          entry.el.style.pointerEvents = interactive ? "auto" : "none";
        }
        if (mount && (entry.inRoom || !moving) && !entry.iframe.hasAttribute("src")) {
          entry.iframe.setAttribute("src", entry.src);
        }
      }
      prevAnyCssVisible = anyCssVisible;

      // Give the live site more GPU time once the room camera settles.
      // During a turn, draw both layers together without rounding camera motion.
      const settled = roomId && wallVisible && currentProgress === liveTarget;
      const idlePhone = compact.matches && currentProgress === liveTarget &&
        !mysteryOpenRef.current && !inCloud && !inSecretRoomRef.current;
      const interval = settled ? 1 / 12 : idlePhone ? 1 / 32 : 0;
      if (changed || elapsed - lastRoomRender >= interval) {
        renderer.render(scene, camera);
        if (anyCssVisible || changed) {
          cssRenderer.render(cssScene, camera);
          for (const entry of cssVideoEntries) {
            if (entry.wasVisible && !expanded) entry.projectWall?.();
          }
        }
        lastRoomRender = elapsed;
      }
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("click", onClick);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (cssRenderer.domElement.parentNode === container) {
        container.removeChild(cssRenderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={expandedSandbox ? "fixed inset-0 z-[60] sandbox-expanded" : "fixed inset-0 z-10 pointer-events-none"}
      aria-hidden={expandedSandbox ? undefined : true}
    />
  );
}
