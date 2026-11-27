"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Systems globe — the hero's right-hand composition.
 *
 * A calm, slowly rotating wireframe sphere with a handful of cobalt nodes,
 * surface links and one tilted orbital path. Drawn with 2D canvas using real
 * 3D rotation/perspective maths, so there is no WebGL and no 3D dependency.
 *
 * Behaviour:
 *  - pauses when the hero is off-screen or the tab is hidden;
 *  - device pixel ratio is capped, geometry gets simpler on narrow screens;
 *  - pointer parallax is subtle and optional (never required to read it);
 *  - `prefers-reduced-motion` renders one static frame;
 *  - a server-rendered SVG globe is shown until the canvas paints (and stays
 *    as the no-JavaScript fallback).
 */

type Vec3 = { x: number; y: number; z: number };
type Node = { lat: number; lon: number; accent?: boolean; ring?: boolean };

const NODES: Node[] = [
  { lat: 26, lon: -18, accent: true, ring: true },
  { lat: -6, lon: 44, accent: true },
  { lat: 47, lon: 70 },
  { lat: -33, lon: -64, accent: true },
  { lat: 7, lon: 110 },
  { lat: -57, lon: 22 },
  { lat: 57, lon: -102 },
  { lat: -17, lon: -138 },
  { lat: 31, lon: 150 },
  { lat: -45, lon: 86 },
];

const LINKS: [number, number][] = [
  [0, 1],
  [1, 5],
  [2, 4],
  [4, 8],
  [2, 8],
  [3, 7],
  [6, 0],
  [9, 3],
];

const rad = (deg: number) => (deg * Math.PI) / 180;

function spherePoint(lat: number, lon: number, r = 1): Vec3 {
  const la = rad(lat);
  const lo = rad(lon);
  const cl = Math.cos(la);
  return { x: cl * Math.sin(lo) * r, y: Math.sin(la) * r, z: cl * Math.cos(lo) * r };
}

/** Great-circle interpolation so links hug the surface instead of cutting through it. */
function arc(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = Math.min(1, Math.max(-1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  if (omega < 1e-4) return a;
  const s = Math.sin(omega);
  const ka = Math.sin((1 - t) * omega) / s;
  const kb = Math.sin(t * omega) / s;
  return { x: a.x * ka + b.x * kb, y: a.y * ka + b.y * kb, z: a.z * ka + b.z * kb };
}

export function SystemsGlobe({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;

    let width = 0;
    let dpr = 1;
    let mobile = false;
    let raf = 0;
    let visible = true;
    let running = false;
    let drawn = 0;
    let last = performance.now();
    let elapsed = 0;
    let yawBase = 0.62;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const ink = (a: number) => `rgba(23,25,29,${a})`;
    const accent = (a: number) => `rgba(64,87,232,${a})`;

    const project = (p: Vec3, cx: number, cy: number, r: number) => {
      const scale = 6.5 / (6.5 - p.z);
      return { x: cx + p.x * r * scale, y: cy - p.y * r * scale, z: p.z, s: scale };
    };

    const rotate = (p: Vec3, yaw: number, pitch: number): Vec3 => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = p.x * cy - p.z * sy;
      const z1 = p.x * sy + p.z * cy;
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      return { x: x1, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp };
    };

    const draw = () => {
      const cx = width / 2;
      const cy = width / 2;
      const r = width * 0.425;
      const yaw = yawBase + px;
      const pitch = -0.2 + py;
      const samples = mobile ? 36 : 64;
      const grid = mobile ? 9 : 12;

      ctx.clearRect(0, 0, width, width);

      const strokeRuns = (points: Vec3[], frontAlpha: number, backAlpha: number) => {
        let i = 0;
        while (i < points.length - 1) {
          const front = points[i].z > 0;
          let j = i + 1;
          while (j < points.length - 1 && points[j].z > 0 === front) j += 1;
          if (j - i > 1) {
            ctx.beginPath();
            for (let k = i; k < j; k += 1) {
              const q = project(points[k], cx, cy, r);
              if (k === i) ctx.moveTo(q.x, q.y);
              else ctx.lineTo(q.x, q.y);
            }
            ctx.strokeStyle = ink(front ? frontAlpha : backAlpha);
            ctx.lineWidth = front ? 1 : 0.75;
            ctx.stroke();
          }
          i = j;
        }
      };

      // Sphere silhouette, so the object reads as a solid form.
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = ink(0.1);
      ctx.lineWidth = 1;
      ctx.stroke();

      // One accent meridian as a technical detail.
      {
        const pts: Vec3[] = [];
        for (let s = 0; s <= samples / 2; s += 1) {
          pts.push(rotate(spherePoint(-90 + (s / (samples / 2)) * 180, 0), yaw, pitch));
        }
        strokeRuns(pts, 0.22, 0.06);
      }

      // Latitude rings.
      for (let lat = -60; lat <= 60; lat += 20) {
        const pts: Vec3[] = [];
        for (let s = 0; s <= samples; s += 1) {
          pts.push(rotate(spherePoint(lat, (s / samples) * 360), yaw, pitch));
        }
        strokeRuns(pts, 0.24, 0.07);
      }

      // Meridians.
      for (let m = 0; m < grid; m += 1) {
        const lon = (m / grid) * 180;
        const pts: Vec3[] = [];
        for (let s = 0; s <= samples / 2; s += 1) {
          pts.push(rotate(spherePoint(-90 + (s / (samples / 2)) * 180, lon), yaw, pitch));
        }
        strokeRuns(pts, 0.18, 0.06);
      }

      // Links between nodes, drawn on the surface.
      const nodePoints = NODES.map((n) => rotate(spherePoint(n.lat, n.lon), yaw, pitch));
      for (const [ai, bi] of LINKS) {
        const a = spherePoint(NODES[ai].lat, NODES[ai].lon);
        const b = spherePoint(NODES[bi].lat, NODES[bi].lon);
        const steps = mobile ? 18 : 26;
        const pts: Vec3[] = [];
        for (let s = 0; s <= steps; s += 1) {
          const p = arc(a, b, s / steps);
          pts.push(rotate({ x: p.x * 1.03, y: p.y * 1.03, z: p.z * 1.03 }, yaw, pitch));
        }
        const mid = pts[Math.floor(pts.length / 2)];
        ctx.beginPath();
        for (let k = 0; k < pts.length; k += 1) {
          const q = project(pts[k], cx, cy, r);
          if (k === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.strokeStyle = mid.z > 0 ? accent(0.26) : ink(0.045);
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // Nodes, back to front so the near hemisphere sits on top.
      const ordered = NODES.map((n, i) => ({ n, p: nodePoints[i] })).sort((a, b) => a.p.z - b.p.z);
      for (const { n, p } of ordered) {
        const q = project(p, cx, cy, r);
        const front = p.z > 0;
        const size = (n.accent ? 2.6 : 1.9) * q.s;
        ctx.beginPath();
        ctx.arc(q.x, q.y, Math.max(1.2, size), 0, Math.PI * 2);
        ctx.fillStyle = n.accent ? accent(front ? 0.95 : 0.3) : ink(front ? 0.55 : 0.16);
        ctx.fill();
        if (n.ring) {
          ctx.beginPath();
          ctx.arc(q.x, q.y, 7.5 * q.s, 0, Math.PI * 2);
          ctx.strokeStyle = accent(front ? 0.3 : 0.1);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Orbital path with a single travelling marker.
      const orbitR = 1.0;
      const tilt = 1.15;
      const orbitYaw = elapsed * 0.12;
      const orbitPts: Vec3[] = [];
      const orbitSamples = mobile ? 80 : 128;
      for (let s = 0; s <= orbitSamples; s += 1) {
        const a = (s / orbitSamples) * Math.PI * 2;
        const p = {
          x: Math.cos(a) * orbitR,
          y: Math.sin(a) * orbitR * Math.sin(tilt),
          z: Math.sin(a) * orbitR * Math.cos(tilt),
        };
        orbitPts.push(rotate(p, orbitYaw, pitch * 0.6));
      }
      strokeRuns(orbitPts, 0.17, 0.08);

      const markerIndex = Math.max(0, Math.floor(elapsed * 0.05 * orbitSamples) % orbitSamples);
      const mp = project(orbitPts[markerIndex] ?? orbitPts[0], cx, cy, r);
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 2.4 * mp.s, 0, Math.PI * 2);
      ctx.fillStyle = accent(0.95);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mp.x, mp.y, 6.5 * mp.s, 0, Math.PI * 2);
      ctx.strokeStyle = accent(0.22);
      ctx.lineWidth = 1;
      ctx.stroke();

      // Faint horizon ellipse grounds the composition without a glow.
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 1.05, r * 0.8, r * 0.09, 0, 0, Math.PI * 2);
      ctx.strokeStyle = ink(0.055);
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      elapsed += dt;
      if (!reduce) yawBase += dt * 0.075;
      px += (tx - px) * Math.min(1, dt * 3);
      py += (ty - py) * Math.min(1, dt * 3);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(180, Math.round(rect.width));
      mobile = width < 360;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
      if (!drawn) {
        drawn = 1;
        setLive(true);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    io.observe(wrap);

    const onVisibility = () => (document.hidden ? stop() : start());
    const onPointer = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 0.24;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * -0.14;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const onReduce = () => {
      reduce = reduceQuery.matches;
      if (reduce) {
        stop();
        draw();
      } else start();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    document.addEventListener("visibilitychange", onVisibility);
    wrap.addEventListener("pointermove", onPointer);
    wrap.addEventListener("pointerleave", onLeave);
    reduceQuery.addEventListener("change", onReduce);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      wrap.removeEventListener("pointermove", onPointer);
      wrap.removeEventListener("pointerleave", onLeave);
      reduceQuery.removeEventListener("change", onReduce);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className={`relative select-none ${className}`}>
      {/* No-JS / pre-paint fallback: a static wireframe globe. */}
      <svg viewBox="0 0 400 400" className={`block h-auto w-full transition-opacity duration-700 ${live ? "opacity-0" : "opacity-100"}`}>
        <g fill="none" stroke="#17191d" strokeOpacity="0.16">
          <ellipse cx="200" cy="200" rx="176" ry="176" strokeOpacity="0.24" />
          <ellipse cx="200" cy="200" rx="176" ry="60" />
          <ellipse cx="200" cy="200" rx="176" ry="122" />
          <ellipse cx="200" cy="200" rx="60" ry="176" />
          <ellipse cx="200" cy="200" rx="122" ry="176" />
          <ellipse cx="200" cy="200" rx="184" ry="72" transform="rotate(-20 200 200)" strokeOpacity="0.1" />
        </g>
        <g fill="#4057e8">
          <circle cx="292" cy="124" r="3.8" />
          <circle cx="138" cy="258" r="3.2" />
          <circle cx="222" cy="324" r="3" />
        </g>
        <g fill="#17191d" fillOpacity="0.45">
          <circle cx="104" cy="140" r="2.6" />
          <circle cx="270" cy="262" r="2.6" />
          <circle cx="182" cy="72" r="2.4" />
        </g>
      </svg>
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
