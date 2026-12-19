import React, { useEffect, useRef } from 'react';

/**
 * Chande-style custom pointer: a crisp cyan dot with a lagging outline ring.
 * Fine pointers only; native cursor is preserved for touch, keyboard and
 * reduced-motion users.
 */
export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring || !fine.matches || reduce.matches) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let scale = 1;
    let targetScale = 1;
    let down = false;
    let hover = false;
    let visible = false;
    let raf = 0;

    const applyScale = () => {
      const base = hover ? 1.8 : 1;
      targetScale = down ? base * 0.72 : base;
    };

    const show = () => {
      visible = true;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };
    const hide = () => {
      visible = false;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        rx = x;
        ry = y;
        show();
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      hover = !!target?.closest(
        'a, button, [role="button"], [data-cursor], input, textarea, select, label, summary'
      );
      ring.classList.toggle('is-hover', hover);
      applyScale();
    };

    const onDown = () => {
      down = true;
      applyScale();
    };
    const onUp = () => {
      down = false;
      applyScale();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) hide();
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      scale += (targetScale - scale) * 0.18;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale.toFixed(3)})`;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      root.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
};

export default CustomCursor;
