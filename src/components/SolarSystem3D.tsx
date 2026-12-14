import { useEffect, useRef, useState } from 'react';
import { Play, Pause, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { SOLAR_SYSTEM_BODIES, SolarBody } from '../data/kidsData';

interface SolarSystem3DProps {
  selectedBody: SolarBody;
  onSelectBody: (body: SolarBody) => void;
}

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
}

export function SolarSystem3D({ selectedBody, onSelectBody }: SolarSystem3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isOrbiting, setIsOrbiting] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [tiltDeg, setTiltDeg] = useState(58); // 3D tilt angle (0 = top-down, 75 = edge-on)
  const [yawDeg, setYawDeg] = useState(15);

  const isOrbitingRef = useRef(isOrbiting);
  isOrbitingRef.current = isOrbiting;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const tiltRef = useRef(tiltDeg);
  tiltRef.current = tiltDeg;
  const yawRef = useRef(yawDeg);
  yawRef.current = yawDeg;
  const selectedIdRef = useRef(selectedBody.id);
  selectedIdRef.current = selectedBody.id;
  const onSelectRef = useRef(onSelectBody);
  onSelectRef.current = onSelectBody;

  const hitTargetsRef = useRef<{ body: SolarBody; x: number; y: number; r: number }[]>([]);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Generate deterministic twinkling stars
    const stars: StarPoint[] = Array.from({ length: 140 }, (_, i) => ({
      x: ((i * 73 + 17) % 1000) / 1000,
      y: ((i * 137 + 43) % 1000) / 1000,
      r: (i % 3 === 0 ? 1.6 : 1.0),
      phase: i * 0.7,
    }));

    let simTime = 4.2; // Start with planets nicely spread out
    let lastTs = performance.now();
    let rafId = 0;

    const project3D = (
      wx: number,
      wy: number,
      wz: number,
      cx: number,
      cy: number,
      scale: number,
      tiltRad: number,
      yawRad: number
    ) => {
      // Rotate around Y (yaw)
      const cosY = Math.cos(yawRad);
      const sinY = Math.sin(yawRad);
      const x1 = wx * cosY - wz * sinY;
      const z1 = wx * sinY + wz * cosY;

      // Rotate around X (tilt)
      const cosX = Math.cos(tiltRad);
      const sinX = Math.sin(tiltRad);
      const y2 = wy * cosX - z1 * sinX;
      const z2 = wy * sinX + z1 * cosX;

      const fov = 760;
      const persp = fov / Math.max(180, fov + z2);
      return {
        sx: cx + x1 * scale * persp,
        sy: cy + y2 * scale * persp,
        depth: z2,
        persp: persp * scale,
      };
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (isOrbitingRef.current) {
        simTime += dt;
      }

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, rect.width);
      const height = Math.max(300, rect.height);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep space background
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75
      );
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(0.55, '#050816');
      bgGrad.addColorStop(1, '#02040a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Twinkling stars
      stars.forEach((st) => {
        const alpha = 0.45 + 0.5 * Math.sin(now * 0.002 + st.phase);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * width, st.y * height, st.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const cx = width / 2;
      const cy = height / 2;
      const baseScale = Math.min(width, height) / 680;
      const scale = baseScale * zoomRef.current;
      const tiltRad = (tiltRef.current * Math.PI) / 180;
      const yawRad = (yawRef.current * Math.PI) / 180;

      // Draw 3D orbital rings
      SOLAR_SYSTEM_BODIES.forEach((body) => {
        if (body.orbitRadius <= 0) return;
        const isSel = selectedIdRef.current === body.id;
        ctx.strokeStyle = isSel ? 'rgba(251, 191, 36, 0.7)' : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = isSel ? 1.8 : 1;
        ctx.beginPath();
        const steps = 96;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const wx = Math.cos(a) * body.orbitRadius;
          const wz = Math.sin(a) * body.orbitRadius;
          const p = project3D(wx, 0, wz, cx, cy, scale, tiltRad, yawRad);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      });

      // Compute 3D positions & sort back-to-front by depth
      const items = SOLAR_SYSTEM_BODIES.map((body, idx) => {
        const angle = body.orbitRadius === 0 ? 0 : simTime * body.speed + idx * 1.1;
        const wx = Math.cos(angle) * body.orbitRadius;
        const wz = Math.sin(angle) * body.orbitRadius;
        const proj = project3D(wx, 0, wz, cx, cy, scale, tiltRad, yawRad);
        return { body, wx, wz, proj, angle };
      }).sort((a, b) => b.proj.depth - a.proj.depth);

      const newHits: { body: SolarBody; x: number; y: number; r: number }[] = [];

      items.forEach(({ body, wx, wz, proj }) => {
        const drawR = Math.max(4, body.radius * proj.persp);
        const isSel = selectedIdRef.current === body.id;

        if (body.id === 'sun') {
          // Sun glow corona
          const glow = ctx.createRadialGradient(proj.sx, proj.sy, drawR * 0.2, proj.sx, proj.sy, drawR * 2.5);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          glow.addColorStop(0.35, 'rgba(251, 191, 36, 0.55)');
          glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, drawR * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Saturn back ring half
        if (body.hasRing) {
          ctx.save();
          ctx.translate(proj.sx, proj.sy);
          ctx.rotate(-0.28);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
          ctx.lineWidth = Math.max(2, drawR * 0.36);
          ctx.beginPath();
          ctx.ellipse(0, 0, drawR * 2.1, drawR * 0.62, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Selection halo
        if (isSel) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, drawR + 5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3D shaded sphere
        const grad = ctx.createRadialGradient(
          proj.sx - drawR * 0.32,
          proj.sy - drawR * 0.32,
          drawR * 0.12,
          proj.sx,
          proj.sy,
          drawR
        );
        if (body.id === 'sun') {
          grad.addColorStop(0, '#fef9c3');
          grad.addColorStop(0.55, body.color);
          grad.addColorStop(1, body.accentColor);
        } else {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.25, body.color);
          grad.addColorStop(1, body.accentColor);
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, drawR, 0, Math.PI * 2);
        ctx.fill();

        // Saturn front ring half
        if (body.hasRing) {
          ctx.save();
          ctx.translate(proj.sx, proj.sy);
          ctx.rotate(-0.28);
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
          ctx.lineWidth = Math.max(2, drawR * 0.36);
          ctx.beginPath();
          ctx.ellipse(0, 0, drawR * 2.1, drawR * 0.62, 0, 0, Math.PI);
          ctx.stroke();
          ctx.restore();
        }

        // Earth's orbiting Moon
        if (body.id === 'earth') {
          const moonA = simTime * 3.8;
          const mx = wx + Math.cos(moonA) * 18;
          const mz = wz + Math.sin(moonA) * 18;
          const mp = project3D(mx, 0, mz, cx, cy, scale, tiltRad, yawRad);
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.arc(mp.sx, mp.sy, Math.max(2.2, 3 * mp.persp), 0, Math.PI * 2);
          ctx.fill();
        }

        // Planet Label
        ctx.font = `${isSel ? '700' : '600'} 11px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = isSel ? '#fde047' : 'rgba(241, 245, 249, 0.92)';
        ctx.fillText(body.name.replace('The ', ''), proj.sx, proj.sy + drawR + 13);

        newHits.push({ body, x: proj.sx, y: proj.sy, r: Math.max(16, drawR + 8) });
      });

      hitTargetsRef.current = newHits;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      dragRef.current.moved = true;
    }
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    setYawDeg((y) => y + dx * 0.35);
    setTiltDeg((t) => Math.max(10, Math.min(82, t + dy * 0.35)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Pick closest hit target within radius (reverse order = front-most first)
    const hits = [...hitTargetsRef.current].reverse();
    const match = hits.find((h) => Math.hypot(px - h.x, py - h.y) <= h.r);
    if (match) {
      onSelectRef.current(match.body);
    }
  };

  return (
    <div className="relative h-[400px] lg:h-[460px] rounded-3xl overflow-hidden border-2 border-slate-800 shadow-lg bg-[#050816] select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
      />

      {/* Top Overlay Instructions */}
      <div className="absolute top-3 left-3 z-10 bg-slate-900/85 backdrop-blur px-3.5 py-2 rounded-2xl border border-slate-700 text-xs font-bold text-slate-100">
        🪐 Drag to tilt 3D view • Tap any planet to learn!
      </div>

      {/* Controls: Play/Pause Orbit, Zoom, Reset */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setIsOrbiting((v) => !v)}
          className="flex items-center gap-1 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white text-xs font-bold border border-slate-700 shadow-sm"
        >
          {isOrbiting ? (
            <>
              <Pause className="w-3.5 h-3.5 text-amber-400" /> Pause
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-emerald-400" /> Orbit
            </>
          )}
        </button>
      </div>

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.2).toFixed(2))))}
          className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
          className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1.0);
            setTiltDeg(58);
            setYawDeg(15);
            setIsOrbiting(true);
          }}
          className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700"
          title="Reset 3D View"
          aria-label="Reset 3D View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
