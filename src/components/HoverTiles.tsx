import React, { useEffect, useRef, useState } from 'react';

interface HoverTilesProps {
  src: string;
  disabled?: boolean;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Chande's "image breaks into mosaic tiles under the pointer" effect.
 * A transparent canvas sits over the card image and only wakes on fine-pointer
 * hover. Tiles around the cursor shrink and push away, revealing the dark gap
 * colour; leaving the card pieces them back together.
 */
export const HoverTiles: React.FC<HoverTilesProps> = ({ src, disabled = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setFine(mq.matches && !motion.matches);
    update();
    mq.addEventListener('change', update);
    motion.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!fine || disabled) return;
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let img: HTMLImageElement | null = null;
    let imgReady = false;
    let disposed = false;

    const state = {
      active: false,
      on: 0,
      x: 0,
      y: 0,
      tx: 0,
      ty: 0
    };

    const loadImage = new Image();
    loadImage.decoding = 'async';
    loadImage.onload = () => {
      if (disposed) return;
      img = loadImage;
      imgReady = true;
    };
    loadImage.src = src;
    if (loadImage.complete && loadImage.naturalWidth) {
      img = loadImage;
      imgReady = true;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (state.on > 0.01) draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const draw = () => {
      if (!ctx || !img || !imgReady || W < 1 || H < 1) return;
      ctx.clearRect(0, 0, W, H);
      const on = state.on;
      if (on <= 0.005) return;

      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(8, 8, 13, ${Math.min(1, on).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);

      const cols = Math.max(6, Math.round(W / 13));
      const ts = W / cols;
      const rows = Math.max(1, Math.ceil(H / ts));
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const k = Math.max(W / iw, H / ih);
      const rw = iw * k;
      const rh = ih * k;
      const ox = (W - rw) / 2;
      const oy = (H - rh) / 2;
      const radius = 6.2;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * ts;
          const y = row * ts;
          const cx = x + ts / 2;
          const cy = y + ts / 2;

          let infl = 0;
          if (state.active || on > 0.02) {
            const dx = (cx - state.x) / ts;
            const dy = (cy - state.y) / ts;
            const dist = Math.hypot(dx, dy);
            if (dist < radius) {
              infl = (1 - smoothstep(0, radius, dist)) * on;
              infl = infl * infl * (3 - 2 * infl);
            }
          }

          const shrink = 1 - 0.48 * infl;
          const size = ts * shrink;
          let px = 0;
          let py = 0;
          if (infl > 0.001) {
            const dx = cx - state.x;
            const dy = cy - state.y;
            const dist = Math.hypot(dx, dy) || 1;
            px = (dx / dist) * 0.36 * infl * ts;
            py = (dy / dist) * 0.36 * infl * ts;
          }

          // Slice of the source image carried by this tile
          const sx = (x - ox) / k;
          const sy = (y - oy) / k;
          const sw = ts / k;
          const sh = Math.min(ts / k, ih - sy);

          const dx = x + (ts - size) / 2 + px;
          const dy = y + (ts - size) / 2 + py;
          const corner = 2.8 * infl;

          ctx.globalAlpha = on;
          ctx.save();
          if (corner > 0.25) {
            ctx.beginPath();
            ctx.roundRect(dx, dy, size, size, corner);
            ctx.clip();
          }
          if (sx >= 0 && sy >= 0 && sx < iw && sy < ih && sw > 0 && sh > 0) {
            ctx.drawImage(img, sx, sy, Math.min(sw, iw - sx), sh, dx, dy, size, size);
          }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      raf = 0;
      if (disposed) return;
      const dt = last ? Math.min(0.08, (t - last) / 1000) : 1 / 60;
      last = t;
      const ease = 1 - Math.pow(1 - 0.18, dt * 60);
      state.x += (state.tx - state.x) * ease;
      state.y += (state.ty - state.y) * ease;
      state.on += ((state.active ? 1 : 0) - state.on) * ease;
      if (!state.active && state.on < 0.01) state.on = 0;
      draw();
      if (state.active || state.on > 0.01) {
        raf = requestAnimationFrame(step);
      } else {
        last = 0;
        ctx.clearRect(0, 0, W, H);
      }
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
      if (!state.active) {
        state.x = x;
        state.y = y;
        state.tx = x;
        state.ty = y;
      }
      state.tx = x;
      state.ty = y;
      state.active = true;
      kick();
    };
    const onLeave = () => {
      state.active = false;
      kick();
    };

    parent.addEventListener('pointermove', onMove, { passive: true });
    parent.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onLeave);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      parent.removeEventListener('pointermove', onMove);
      parent.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onLeave);
    };
  }, [src, fine, disabled]);

  if (!fine || disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
};

export default HoverTiles;
