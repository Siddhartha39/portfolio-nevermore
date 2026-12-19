import * as THREE from "three";
import {
  AchievementSpec,
  CertificateSpec,
  ExperienceSpec,
  SkillCategorySpec,
} from "@/data/portfolio";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function createCertificateTexture(
  cert: CertificateSpec
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Dark parchment-gothic background
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#1c1510");
  grad.addColorStop(0.5, "#110d0b");
  grad.addColorStop(1, "#19120e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  // Double gold/accent certificate border
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 720, 976);
  ctx.strokeStyle = cert.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, 680, 936);

  // Corner flourishes
  const corners = [
    [54, 54],
    [714, 54],
    [54, 970],
    [714, 970],
  ];
  ctx.fillStyle = "#d4af37";
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.textAlign = "center";
  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CERTIFICATE OF ACHIEVEMENT", 384, 125);

  ctx.fillStyle = cert.accent;
  ctx.font = "bold 20px monospace";
  ctx.fillText(cert.issuer, 384, 175);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 210);
  ctx.lineTo(628, 210);
  ctx.stroke();

  ctx.fillStyle = "rgba(244, 239, 230, 0.65)";
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText("Awarded to", 384, 275);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("SIDDHARTHA SINGH", 384, 340);

  ctx.fillStyle = cert.accent;
  ctx.font = "bold 42px Georgia, serif";
  const titleLines = wrapText(ctx, cert.title, 600);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, 384, 445 + idx * 54);
  });

  ctx.fillStyle = "rgba(244, 239, 230, 0.88)";
  ctx.font = "28px sans-serif";
  const bodyLines = wrapText(ctx, cert.subtitle, 560);
  bodyLines.forEach((line, idx) => {
    ctx.fillText(line, 384, 590 + idx * 44);
  });

  // Official Gold Wax Seal at bottom
  ctx.save();
  ctx.translate(384, 835);
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fillStyle = "#7f1d1d";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#d4af37";
  ctx.stroke();
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 20px monospace";
  ctx.fillText(cert.year, 0, 7);
  ctx.restore();

  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 18px monospace";
  ctx.fillText("VERIFIED RESUME CREDENTIAL", 384, 945);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawSkillIcon(
  ctx: CanvasRenderingContext2D,
  iconKey: string,
  cx: number,
  cy: number,
  accent: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 3;

  // Outer hex/circle badge
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f4efe6";
  ctx.strokeStyle = accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (["c", "cpp", "js", "ts", "html", "sql"].includes(iconKey)) {
    ctx.font = "bold 20px monospace";
    const labelMap: Record<string, string> = {
      c: "C",
      cpp: "C++",
      js: "JS",
      ts: "TS",
      html: "</>",
      sql: "SQL",
    };
    ctx.fillText(labelMap[iconKey] ?? iconKey.toUpperCase(), 0, 1);
  } else if (iconKey === "python") {
    ctx.beginPath();
    ctx.arc(-6, -6, 8, 0, Math.PI * 2);
    ctx.arc(6, 6, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (iconKey === "react") {
    for (let r = 0; r < 3; r++) {
      ctx.save();
      ctx.rotate((r * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (["node", "express", "fastapi", "vite"].includes(iconKey)) {
    // Lightning / Hex engine
    ctx.beginPath();
    ctx.moveTo(4, -16);
    ctx.lineTo(-8, 2);
    ctx.lineTo(1, 2);
    ctx.lineTo(-4, 16);
    ctx.lineTo(9, -2);
    ctx.lineTo(0, -2);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();
  } else if (["sklearn", "nlp", "hash", "rag"].includes(iconKey)) {
    // Neural network nodes
    const pts = [
      [-12, -10],
      [-12, 10],
      [0, 0],
      [12, -8],
      [12, 8],
    ];
    ctx.beginPath();
    pts.forEach(([x, y]) => {
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
    });
    ctx.stroke();
    pts.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#f4efe6";
      ctx.fill();
    });
  } else if (["shield", "radar", "lock", "chrome"].includes(iconKey)) {
    // Security shield
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(14, -10);
    ctx.lineTo(12, 6);
    ctx.lineTo(0, 17);
    ctx.lineTo(-12, 6);
    ctx.lineTo(-14, -10);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (["mongo", "mysql", "firebase", "dbms"].includes(iconKey)) {
    // Database cylinder
    ctx.beginPath();
    ctx.ellipse(0, -10, 13, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.lineTo(-13, 10);
    ctx.ellipse(0, 10, 13, 5, 0, Math.PI, 0, true);
    ctx.lineTo(13, -10);
    ctx.stroke();
  } else {
    // Terminal / Gear / Git node
    ctx.beginPath();
    ctx.rect(-13, -11, 26, 22);
    ctx.stroke();
    ctx.font = "bold 14px monospace";
    ctx.fillText(">_", 0, 1);
  }

  ctx.restore();
}

export function createSkillCategoryTexture(
  cat: SkillCategorySpec
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0, "#140f1d");
  grad.addColorStop(1, "#09070f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);

  ctx.strokeStyle = cat.accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(20, 20, 984, 728);

  ctx.fillStyle = cat.accent;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MYSTERY SKILLS CHAMBER", 512, 74);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText(cat.title.toUpperCase(), 512, 132);

  // Render skill tiles with icons in a clean 2-column grid
  const cols = 2;
  const tileW = 430;
  const tileH = 112;
  const startX = 62;
  const startY = 180;
  const gapX = 40;
  const gapY = 24;

  cat.items.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);

    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(x, y, tileW, tileH);
    ctx.strokeStyle = `${cat.accent}88`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, tileW, tileH);

    drawSkillIcon(ctx, item.iconKey, x + 56, y + tileH / 2, cat.accent);

    ctx.fillStyle = "#f4efe6";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(item.name, x + 106, y + tileH / 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createExperienceTexture(
  exp: ExperienceSpec
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 768);
  grad.addColorStop(0, "#150e1c");
  grad.addColorStop(1, "#0a070f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);

  ctx.strokeStyle = exp.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 22, 980, 724);
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, 948, 692);

  ctx.textAlign = "left";
  ctx.fillStyle = exp.accent;
  ctx.font = "bold 24px monospace";
  ctx.fillText(`WORK EXPERIENCE • ${exp.period.toUpperCase()}`, 76, 100);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText(exp.role, 76, 168);

  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 32px monospace";
  ctx.fillText(exp.company, 76, 222);

  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.beginPath();
  ctx.moveTo(76, 255);
  ctx.lineTo(948, 255);
  ctx.stroke();

  let cursorY = 315;
  ctx.fillStyle = "rgba(244, 239, 230, 0.92)";
  ctx.font = "26px sans-serif";
  exp.bullets.forEach((b) => {
    const lines = wrapText(ctx, `• ${b}`, 860);
    lines.forEach((line) => {
      ctx.fillText(line, 76, cursorY);
      cursorY += 40;
    });
    cursorY += 16;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAchievementCardTexture(
  ach: AchievementSpec,
  index: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 896;
  canvas.height = 560;
  const ctx = canvas.getContext("2d")!;

  // Deep gothic horror obsidian-crimson gradient
  const grad = ctx.createRadialGradient(448, 260, 40, 448, 280, 560);
  grad.addColorStop(0, "#240b18");
  grad.addColorStop(0.55, "#110714");
  grad.addColorStop(1, "#040207");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 896, 560);

  // Subtle eerie mist / vignette scratches
  ctx.strokeStyle = "rgba(225, 29, 72, 0.14)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 150, 24);
    ctx.lineTo(20 + i * 150, 536);
    ctx.stroke();
  }

  // Ornate Double Horror Frame (Blood Crimson + Antique Gold)
  ctx.save();
  ctx.shadowColor = "#e11d48";
  ctx.shadowBlur = 22;
  ctx.strokeStyle = "#9f1239";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 860, 524);
  ctx.restore();

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(34, 34, 828, 492);

  // Gothic Corner Filigree Diamonds
  const corners = [
    [34, 34],
    [862, 34],
    [34, 526],
    [862, 526],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(-9, -9, 18, 18);
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  });

  // Crimson Ribbon Badge
  ctx.save();
  ctx.fillStyle = "#881337";
  ctx.fillRect(58, 56, 250, 48);
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 56, 250, 48);
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText(ach.badge, 183, 87);
  ctx.restore();

  // Top-right Roman/Archive Index
  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`RELIC #0${index + 1} • ${ach.year}`, 836, 87);

  // Glowing Horror Serif Title
  ctx.save();
  ctx.textAlign = "left";
  ctx.shadowColor = ach.accent;
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 46px Georgia, serif";
  const tLines = wrapText(ctx, ach.title, 740);
  tLines.forEach((l, i) => ctx.fillText(l, 58, 182 + i * 54));
  ctx.restore();

  // Ornate Crimson-Gold Divider
  const divY = 182 + Math.max(1, tLines.length) * 54 + 6;
  ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, divY);
  ctx.lineTo(700, divY);
  ctx.stroke();

  // Achievement Detail Text
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(244, 239, 230, 0.92)";
  ctx.font = "30px sans-serif";
  const dLines = wrapText(ctx, ach.detail, 700);
  dLines.forEach((l, i) => ctx.fillText(l, 58, divY + 56 + i * 44));

  // Blood Wax Seal in Bottom-Right
  ctx.save();
  ctx.translate(790, 458);
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fillStyle = "#7f1d1d";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#d4af37";
  ctx.stroke();
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("★", 0, 6);
  ctx.restore();

  // Footer
  ctx.textAlign = "left";
  ctx.fillStyle = "#e11d48";
  ctx.font = "bold 20px monospace";
  ctx.fillText("SIDDHARTHA SINGH • NEVERMORE ARCHIVES", 58, 492);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSandboxHeaderTexture(
  projectName: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0b0714";
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 172);

  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 26px monospace";
  ctx.fillText(`LIVE WEBSITE SANDBOX • ${projectName.toUpperCase()}`, 512, 68);

  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("SCROLL TO THIS WALL TO VIEW & INTERACT WITH LIVE SITE", 512, 132);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBroomBeaconTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "rgba(11, 9, 18, 0.92)";
  ctx.fillRect(0, 0, 640, 192);
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 624, 176);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("MAGICAL BROOMSTICK", 320, 64);

  ctx.fillStyle = "#e9d5ff";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CLICK TO PICK UP & FLY TO CLOUDS", 320, 114);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText("▼  ▼  ▼", 320, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
