"use client";

import { useEffect, useRef } from "react";

interface HeroEmberCanvasProps {
  scrollProgress: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  hue: number;
}

export function HeroEmberCanvas({ scrollProgress }: HeroEmberCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(scrollProgress);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const mouse = { x: width * 0.56, y: height * 0.5 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: EmberParticle[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.65,
      size: 1 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.65,
      hue: 16 + Math.random() * 28,
    }));

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", resize);

    let time = 0;
    const render = () => {
      time += 0.012;
      const fade = Math.max(0, 1 - progressRef.current * 8.5);

      ctx.clearRect(0, 0, width, height);
      if (fade <= 0.01) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.globalAlpha = fade;

      const cx = (width < 768 ? width * 0.5 : width * 0.54) + (mouse.x - width * 0.5) * 0.025;
      const cy = height * 0.5 + (mouse.y - height * 0.5) * 0.025;
      const baseRadius = Math.min(width, height) * 0.23;

      // Ambient solar glow
      const radial = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseRadius * 1.9);
      radial.addColorStop(0, "rgba(255, 179, 71, 0.28)");
      radial.addColorStop(0.35, "rgba(255, 90, 31, 0.14)");
      radial.addColorStop(0.7, "rgba(124, 58, 237, 0.06)");
      radial.addColorStop(1, "rgba(6, 4, 8, 0)");
      ctx.fillStyle = radial;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Rotating orbital gyroscope rings
      const rings = [
        { rx: baseRadius * 1.15, ry: baseRadius * 0.42, rot: time * 0.45, color: "rgba(255, 179, 71, 0.55)" },
        { rx: baseRadius * 1.0, ry: baseRadius * 0.95, rot: -time * 0.3, color: "rgba(255, 90, 31, 0.45)" },
        { rx: baseRadius * 1.28, ry: baseRadius * 0.55, rot: time * 0.22 + 1.1, color: "rgba(139, 92, 246, 0.38)" },
      ];

      rings.forEach((ring, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring.rot + idx * 0.7);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting node on each ring
        const angle = time * (1.2 + idx * 0.4);
        const nx = Math.cos(angle) * ring.rx;
        const ny = Math.sin(angle) * ring.ry;
        ctx.fillStyle = "#ffb347";
        ctx.shadowColor = "#ff5a1f";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Inner pulsing astral core
      const corePulse = 1 + Math.sin(time * 2.5) * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "rgba(255, 179, 71, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "#ff5a1f";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + time * 0.5;
        const r = baseRadius * 0.28 * corePulse;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Rising ember particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.fillStyle = `hsla(${p.hue}, 95%, 64%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    />
  );
}
