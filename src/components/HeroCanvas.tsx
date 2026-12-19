import React, { useEffect, useRef } from 'react';

interface Node {
  x: number; y: number; vx: number; vy: number;
  r: number; hex: boolean; hue: string; hub: boolean;
  phase: number;
}

interface Pulse { x: number; y: number; r: number; alpha: number; hue: string; }

const HUES = ['#22B6F4', '#4F7CF0', '#8B5CF6', '#22B6F4', '#4F7CF0', '#8B5CF6', '#E84BB8'];

/**
 * Interactive constellation for the hero: drifting nodes (dots + wireframe
 * hexagons echoing the club mark), proximity edges, pointer links and
 * click pulses. Pauses offscreen / when hidden; renders a single static
 * frame under prefers-reduced-motion.
 */
export const HeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reduced.matches;
    const onMotion = (e: MediaQueryListEvent) => { isReduced = e.matches; };
    reduced.addEventListener('change', onMotion);

    const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
    let W = 0, H = 0;
    let raf = 0;
    let running = true;
    const pointer = { x: -9999, y: -9999, inside: false };
    const nodes: Node[] = [];
    const pulses: Pulse[] = [];

    const spawn = (x?: number, y?: number, burst = false) => {
      const hex = Math.random() < 0.32;
      nodes.push({
        x: x ?? Math.random() * W,
        y: y ?? Math.random() * H,
        vx: (Math.random() - 0.5) * (burst ? 1.4 : 0.22),
        vy: (Math.random() - 0.5) * (burst ? 1.4 : 0.22),
        r: hex ? 7 + Math.random() * 9 : 1.2 + Math.random() * 2.1,
        hex,
        hue: HUES[Math.floor(Math.random() * HUES.length)],
        hub: hex && Math.random() < 0.18,
        phase: Math.random() * Math.PI * 2
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas.width = Math.max(1, Math.floor(W * DPR));
      canvas.height = Math.max(1, Math.floor(H * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const target = Math.max(26, Math.min(72, Math.floor((W * H) / 26000)));
      while (nodes.length < target) spawn();
      nodes.length = Math.min(nodes.length, target + 24);
    };

    const hexPath = (x: number, y: number, r: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rot + (Math.PI / 3) * i - Math.PI / 2;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const LINK = 150;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);

      // Edges
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * 0.16;
            ctx.strokeStyle = `rgba(130,150,220,${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }

      // Pointer links
      if (pointer.inside && !isReduced) {
        for (const n of nodes) {
          const dx = n.x - pointer.x, dy = n.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 180) {
            const alpha = (1 - d / 180) * 0.4;
            ctx.strokeStyle = `rgba(34,182,244,${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          }
        }
      }

      // Pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r += 2.4; p.alpha *= 0.96;
        if (p.alpha < 0.02) { pulses.splice(i, 1); continue; }
        ctx.strokeStyle = p.hue;
        ctx.globalAlpha = p.alpha * 0.5;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Nodes
      for (const n of nodes) {
        let near = 0;
        if (pointer.inside && !isReduced) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < 180) near = 1 - d / 180;
        }
        const breathe = isReduced ? 1 : 0.85 + 0.15 * Math.sin(t * 0.001 + n.phase);
        if (n.hex) {
          const rot = isReduced ? 0 : t * 0.00012 + n.phase;
          ctx.strokeStyle = n.hue;
          ctx.globalAlpha = (0.28 + near * 0.55) * breathe;
          ctx.lineWidth = 1.1;
          hexPath(n.x, n.y, n.r * (1 + near * 0.15), rot);
          ctx.stroke();
          // inner spokes (echo of the club mark)
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(n.x + Math.cos(rot - Math.PI / 2) * n.r, n.y + Math.sin(rot - Math.PI / 2) * n.r);
          ctx.globalAlpha *= 0.6;
          ctx.stroke();
          if (n.hub) {
            ctx.globalAlpha = 0.16 * breathe;
            ctx.setLineDash([3, 6]);
            hexPath(n.x, n.y, n.r * 1.9, -rot * 0.6);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = n.hue;
          ctx.globalAlpha = 0.5 + near * 0.5;
          ctx.beginPath(); ctx.arc(n.x, n.y, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = n.hue;
          ctx.globalAlpha = (0.35 + near * 0.6) * breathe;
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (1 + near * 0.8), 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    };

    const step = (t: number) => {
      if (!isReduced) {
        for (const n of nodes) {
          n.x += n.vx; n.y += n.vy;
          // gentle pointer attraction
          if (pointer.inside) {
            const dx = pointer.x - n.x, dy = pointer.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d > 40 && d < 190) { n.x += (dx / d) * 0.12; n.y += (dy / d) * 0.12; }
          }
          if (n.x < -30) n.x = W + 30; else if (n.x > W + 30) n.x = -30;
          if (n.y < -30) n.y = H + 30; else if (n.y > H + 30) n.y = -30;
        }
      }
      draw(t);
      if (!isReduced && running) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside = pointer.x >= 0 && pointer.x <= W && pointer.y >= 0 && pointer.y <= H;
    };
    const onLeave = () => { pointer.inside = false; };
    const onClick = (e: PointerEvent) => {
      if (isReduced) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (x < 0 || x > W || y < 0 || y > H) return;
      pulses.push({ x, y, r: 2, alpha: 1, hue: '#22B6F4' });
      const count = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) spawn(x, y, true);
      if (nodes.length > 110) nodes.splice(0, nodes.length - 110);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && !document.hidden;
        if (visible && !isReduced && !running) { running = true; raf = requestAnimationFrame(step); }
        if (!visible) { running = false; cancelAnimationFrame(raf); }
      },
      { threshold: 0.02 }
    );

    resize();
    io.observe(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onClick, { passive: true });
    if (isReduced) { draw(0); } else { running = true; raf = requestAnimationFrame(step); }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      reduced.removeEventListener('change', onMotion);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
};

export default HeroCanvas;
