"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ObservatorySceneProps {
  scrollProgress: number;
}

const CHAPTER_COLORS = [
  new THREE.Color("#ff5a1f"), // The Spark
  new THREE.Color("#8b5cf6"), // The Forge
  new THREE.Color("#06b6d4"), // The Orbit
  new THREE.Color("#f43f5e"), // The Arena
];

export function ObservatoryScene({ scrollProgress }: ObservatorySceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(scrollProgress);

  useEffect(() => {
    targetProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060408");
    scene.fog = new THREE.FogExp2("#060408", 0.022);

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Track geometries & materials for cleanup
    const disposables: Array<{ dispose: () => void }> = [];

    // Curved camera path through 4 chapters
    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, 2.1, 6),      // Peeking on right at hero
      new THREE.Vector3(0.4, 2.0, -24),    // Chapter 1: The Spark
      new THREE.Vector3(-2.5, 2.2, -62),   // Chapter 2: The Forge
      new THREE.Vector3(2.2, 2.4, -108),   // Chapter 3: The Orbit
      new THREE.Vector3(0, 2.3, -154),     // Chapter 4: The Arena
      new THREE.Vector3(0, 2.2, -176),     // Finale monolith
    ]);

    // Lighting
    const ambient = new THREE.AmbientLight("#ffffff", 0.35);
    scene.add(ambient);

    const camLight = new THREE.PointLight("#ff5a1f", 28, 45, 1.5);
    scene.add(camLight);

    // Obsidian floor + glowing grid
    const floorGeo = new THREE.PlaneGeometry(40, 230);
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#09060e",
      roughness: 0.25,
      metalness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -90);
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    const gridHelper = new THREE.GridHelper(220, 88, "#ff5a1f", "#1e162e");
    gridHelper.position.set(0, 0.02, -90);
    scene.add(gridHelper);

    // Portal Arches & Monolithic Pillars along the curve
    const archGeo = new THREE.TorusGeometry(4.8, 0.06, 8, 48, Math.PI);
    const pillarGeo = new THREE.BoxGeometry(0.45, 6.2, 0.8);
    const frameGeo = new THREE.BoxGeometry(2.6, 3.6, 0.12);
    disposables.push(archGeo, pillarGeo, frameGeo);

    const animatedObjects: Array<{ mesh: THREE.Object3D; speed: number; baseY: number }> = [];

    const totalArches = 24;
    for (let i = 0; i < totalArches; i++) {
      const t = i / (totalArches - 1);
      const pos = cameraCurve.getPointAt(t);
      const tangent = cameraCurve.getTangentAt(t);
      const chapterIdx = Math.min(3, Math.floor(t * 4));
      const color = CHAPTER_COLORS[chapterIdx];

      const archMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.55,
      });
      disposables.push(archMat);

      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.set(pos.x, 0.2, pos.z);
      arch.lookAt(pos.x + tangent.x, 0.2, pos.z + tangent.z);
      scene.add(arch);

      // Side obsidian pillars
      const pillarMat = new THREE.MeshStandardMaterial({
        color: "#120d1a",
        roughness: 0.35,
        metalness: 0.7,
        emissive: color,
        emissiveIntensity: 0.08,
      });
      disposables.push(pillarMat);

      const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
      leftPillar.position.set(pos.x - 4.8, 3.1, pos.z);
      scene.add(leftPillar);

      const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
      rightPillar.position.set(pos.x + 4.8, 3.1, pos.z);
      scene.add(rightPillar);

      // Every 3rd arch gets glowing holographic exhibit frames
      if (i % 3 === 1) {
        const frameMat = new THREE.MeshBasicMaterial({
          color,
          wireframe: true,
          transparent: true,
          opacity: 0.35,
        });
        disposables.push(frameMat);

        const side = i % 2 === 0 ? -3.4 : 3.4;
        const frame = new THREE.Mesh(frameGeo, frameMat);
        frame.position.set(pos.x + side, 2.3, pos.z);
        frame.rotation.y = side < 0 ? Math.PI / 5 : -Math.PI / 5;
        scene.add(frame);
      }

      // Floating geometric artifacts per chapter
      if (i % 2 === 0 && i > 0) {
        const artifactGeo =
          chapterIdx === 0
            ? new THREE.IcosahedronGeometry(0.55, 0)
            : chapterIdx === 1
            ? new THREE.OctahedronGeometry(0.6, 0)
            : chapterIdx === 2
            ? new THREE.TorusKnotGeometry(0.45, 0.12, 48, 8)
            : new THREE.DodecahedronGeometry(0.6, 0);

        const artifactMat = new THREE.MeshBasicMaterial({
          color,
          wireframe: true,
          transparent: true,
          opacity: 0.8,
        });
        disposables.push(artifactGeo, artifactMat);

        const artifact = new THREE.Mesh(artifactGeo, artifactMat);
        const offsetSide = i % 4 === 0 ? 2.4 : -2.4;
        artifact.position.set(pos.x + offsetSide, 2.4, pos.z - 2);
        scene.add(artifact);
        animatedObjects.push({
          mesh: artifact,
          speed: 0.4 + (i % 3) * 0.25,
          baseY: 2.4,
        });
      }
    }

    // Starfield / Astral Dust
    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 70;
      starPositions[i * 3 + 1] = 0.5 + Math.random() * 24;
      starPositions[i * 3 + 2] = 15 - Math.random() * 210;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: "#ffb347",
      size: 0.14,
      transparent: true,
      opacity: 0.75,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    disposables.push(starGeo, starMat);

    // Mouse parallax
    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let currentProgress = 0;
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      currentProgress += (targetProgressRef.current - currentProgress) * 0.08;
      const clamped = Math.max(0, Math.min(0.995, currentProgress));

      const camPos = cameraCurve.getPointAt(clamped);
      const lookAtPos = cameraCurve.getPointAt(Math.min(1, clamped + 0.035));

      camera.position.set(
        camPos.x + mouse.x * 0.35,
        camPos.y - mouse.y * 0.2,
        camPos.z
      );
      camera.lookAt(lookAtPos.x, lookAtPos.y, lookAtPos.z);

      camLight.position.copy(camera.position);
      const chapterIdx = Math.min(3, Math.floor(clamped * 4));
      camLight.color.lerp(CHAPTER_COLORS[chapterIdx], 0.08);

      animatedObjects.forEach((item, idx) => {
        item.mesh.rotation.x = elapsed * item.speed * 0.7;
        item.mesh.rotation.y = elapsed * item.speed;
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.5 + idx) * 0.22;
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
