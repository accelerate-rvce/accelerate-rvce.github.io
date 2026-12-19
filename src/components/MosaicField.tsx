import React, { useEffect, useRef } from 'react';

type Variant = 'cyan' | 'violet';

interface MosaicFieldProps {
  variant?: Variant;
  className?: string;
  ariaHidden?: boolean;
}

const PALETTES: Record<Variant, string[]> = {
  cyan: ['#08080D', '#102A63', '#4F7CF0', '#22B6F4', '#DDF7FF'],
  violet: ['#08080D', '#25145E', '#4F7CF0', '#8B5CF6', '#F2DCFF']
};

const parseHex = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const PALETTE_RGB: Record<Variant, [number, number, number][]> = {
  cyan: PALETTES.cyan.map(parseHex),
  violet: PALETTES.violet.map(parseHex)
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const fract = (v: number) => v - Math.floor(v);

const slatPluck = (t: number) => {
  const tau = Math.PI * 2;
  let s = -0.2132;
  s += 0.261 * Math.cos(tau * t + 1.242);
  s += 0.092 * Math.cos(tau * 2 * t + 0.114);
  s += 0.0384 * Math.cos(tau * 3 * t - 0.549);
  s += 0.0202 * Math.cos(tau * 4 * t - 1.081);
  s += 0.0106 * Math.cos(tau * 5 * t - 1.681);
  s += 0.0046 * Math.cos(tau * 6 * t - 2.294);
  return s;
};

const rampColor = (t: number, colors: [number, number, number][]) => {
  const clamped = Math.max(0, Math.min(1, t)) * (colors.length - 1);
  const idx = Math.min(colors.length - 2, Math.floor(clamped));
  const f = clamped - idx;
  const soft = smoothstep(0.2, 0.8, f);
  const a = colors[idx];
  const b = colors[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * soft),
    Math.round(a[1] + (b[1] - a[1]) * soft),
    Math.round(a[2] + (b[2] - a[2]) * soft)
  ] as const;
};

const hash2 = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Crisp animated mosaic field inspired by Chande Bootcamp's WebGL "field":
 * rounded tiles arranged in a grid, coloured by slowly moving vertical slats
 * with a centre-out phase offset. Pointer hover pushes/shrinks nearby tiles.
 * No CSS filters, no blur — tiny gaps let the dark background show through.
 */
export const MosaicField: React.FC<MosaicFieldProps> = ({ variant = 'cyan', className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTE_RGB[variant];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    let isReduced = reduced.matches;
    const onMotion = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      kick();
    };
    reduced.addEventListener('change', onMotion);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let running = true;
    let visible = true;
    let last = 0;
    let startTime = 0;
    let intro = 0;
    const TILE = 17;
    const GAP = 0.13;
    const SLATS = 6;
    const LOOP = 6.2;

    const pointer = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      on: 0,
      ton: 0
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!startTime) startTime = performance.now();
      if (isReduced) draw(0);
    };

    const draw = (t: number) => {
      const elapsed = (t - startTime) / 1000;
      const phase = elapsed / LOOP * Math.PI * 2;
      const cols = Math.max(1, Math.ceil(W / TILE));
      const rows = Math.max(1, Math.ceil(H / TILE));
      const ts = W / cols;
      const th = H / rows;
      const pointerInside = pointer.on > 0.01;
      const px = pointer.x;
      const py = pointer.y;

      ctx.clearRect(0, 0, W, H);

      for (let row = 0; row < rows; row++) {
        const cy = (row + 0.5) * th;
        const uvY = cy / H;
        for (let col = 0; col < cols; col++) {
          const cx = (col + 0.5) * ts;
          const uvX = cx / W;

          const slat = Math.floor(uvX * SLATS);
          const centre = (SLATS - 1) * 0.5;
          const queue = Math.abs(slat - centre) / Math.max(centre, 1);
          const fx = (uvY + slatPluck(phase - queue * 0.06)) % 1;
          const f = fract(fx);
          const rgb = rampColor(f, palette);

          let shrink = 1;
          let ox = 0;
          let oy = 0;
          let glow = 0;
          if (pointerInside) {
            const dx = (cx - px) / ts;
            const dy = (cy - py) / th;
            const dist = Math.hypot(dx, dy);
            const radius = 6.5;
            if (dist < radius) {
              let infl = 1 - smoothstep(0, radius, dist);
              infl = infl * infl * (3 - 2 * infl) * pointer.on;
              if (infl > 0.001) {
                const ax = dist > 0.0001 ? dx / dist : 0;
                const ay = dist > 0.0001 ? dy / dist : 0;
                shrink = 1 - 0.48 * infl;
                const push = 0.34 * infl;
                ox = ax * push * ts;
                oy = ay * push * th;
                glow = infl * 0.28;
              }
            }
          }

          let introScale = 1;
          if (intro < 0.999 && !isReduced) {
            const seed = hash2(col * 1.7, row * 2.3);
            const order = (1 - uvY) * 0.62 + seed * 0.38;
            const ik = Math.max(0, Math.min(1, (intro * 1.45 - order) / 0.45));
            introScale = ik * ik * (3 - 2 * ik);
          }

          const sizeW = ts * (1 - GAP) * shrink * introScale;
          const sizeH = th * (1 - GAP) * shrink * introScale;
          if (sizeW < 0.6 || sizeH < 0.6) continue;

          const x = cx - sizeW / 2 + ox;
          const y = cy - sizeH / 2 + oy;
          const r = Math.min(2.6, sizeW * 0.22, sizeH * 0.22);

          const rr = Math.min(255, Math.round(rgb[0] * (1 + glow)));
          const gg = Math.min(255, Math.round(rgb[1] * (1 + glow)));
          const bb = Math.min(255, Math.round(rgb[2] * (1 + glow)));

          ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
          if (r > 0.4) {
            ctx.beginPath();
            ctx.roundRect(x, y, sizeW, sizeH, r);
            ctx.fill();
          } else {
            ctx.fillRect(x, y, sizeW, sizeH);
          }
        }
      }
    };

    const step = (t: number) => {
      raf = 0;
      if (!running || !visible) return;
      raf = requestAnimationFrame(step);
      // Cap at ~32fps: the motion is slow, and this keeps three canvases light.
      if (t - last < 28) return;
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 1 / 30;
      last = t;
      const elapsedSinceStart = (t - startTime) / 1000;
      if (elapsedSinceStart > 0 && intro < 1) {
        intro = Math.min(1, elapsedSinceStart / 1.6);
      }
      const ease = 1 - Math.pow(1 - 0.18, dt * 60);
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      pointer.on += (pointer.ton - pointer.on) * ease;
      draw(t);
    };

    const kick = () => {
      if (!raf && running && visible) {
        raf = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isReduced || !finePointer.matches) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        pointer.ton = 0;
        return;
      }
      pointer.tx = x;
      pointer.ty = y;
      pointer.ton = 1;
      kick();
    };
    const onPointerLeave = () => {
      pointer.ton = 0;
      kick();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && !document.hidden;
        if (visible) kick();
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) kick();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    resize();
    if (isReduced) {
      intro = 1;
      draw(performance.now());
    } else {
      intro = 0;
      startTime = performance.now();
      raf = requestAnimationFrame(step);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      reduced.removeEventListener('change', onMotion);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`mosaic-field ${className}`}
      aria-hidden="true"
    />
  );
};

export default MosaicField;
