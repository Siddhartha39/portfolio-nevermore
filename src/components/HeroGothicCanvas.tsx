"use client";

import { useEffect, useRef } from "react";

interface HeroGothicCanvasProps {
  scrollProgress: number;
}

interface AshMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  warm: boolean;
  phase: number;
}

export function HeroGothicCanvas({ scrollProgress }: HeroGothicCanvasProps) {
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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const motes: AshMote[] = Array.from({ length: 65 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.18 - Math.random() * 0.42,
      size: 1 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.5,
      warm: i % 3 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    window.addEventListener("resize", resize);

    let time = 0;
    const render = () => {
      time += 0.012;
      const fade = Math.max(0, 1 - progressRef.current * 4.5);
      ctx.clearRect(0, 0, width, height);

      if (fade <= 0.01) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.globalAlpha = fade;

      // Subtle horror mist vignette at bottom
      const mistGrad = ctx.createLinearGradient(0, height * 0.65, 0, height);
      mistGrad.addColorStop(0, "rgba(5, 5, 8, 0)");
      mistGrad.addColorStop(1, "rgba(10, 8, 14, 0.55)");
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.65, width, height * 0.35);

      // Drifting ash & candlelit dust motes (no geometric lines)
      motes.forEach((m) => {
        m.x += m.vx + Math.sin(time + m.phase) * 0.16;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < 0) m.x = width;
        if (m.x > width) m.x = 0;

        const twinkle = 0.5 + Math.sin(time * 3 + m.phase) * 0.45;
        ctx.save();
        ctx.globalAlpha = fade * m.alpha * twinkle;
        ctx.fillStyle = m.warm ? "#f59e0b" : "#d6d3d1";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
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
