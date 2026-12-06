import { useEffect, useRef } from 'react';
import { CAVE_ASSETS, POINTER_SMOOTHING } from '../config';
import { DepthRenderer } from '../lib/depthRenderer';
import { updateGlassBlur } from '../lib/glassBlur';
import { prefersReducedMotion } from '../lib/glassPointer';
import { damp } from '../lib/motion';
import type { CaveFrame } from '../lib/sequence';
import styles from './CaveBackdrop.module.css';

interface CaveBackdropProps {
  frameIndex?: number;
  variant?: 'cloud' | 'swapna' | 'main';
}

function loadCors(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed: ${src}`));
    img.src = src;
  });
}

export function CaveBackdrop({ frameIndex = 48, variant = 'main' }: CaveBackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let alive = true;
    const renderer = new DepthRenderer(host, 'Ice cave atmosphere backdrop');
    let frame: CaveFrame | null = null;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let lastDrawnX = 999;
    let lastDrawnY = 999;
    let needsDraw = false;
    let lastTime = performance.now();
    let rafId = 0;

    Promise.all([
      loadCors(CAVE_ASSETS.colorPattern(frameIndex)),
      loadCors(CAVE_ASSETS.depthPattern(frameIndex)),
    ])
      .then(([color, depth]) => {
        if (!alive) return;
        frame = { index: frameIndex, color, depth };
        needsDraw = true;
      })
      .catch(() => undefined);

    const onMove = (e: PointerEvent) => {
      if (prefersReducedMotion()) return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (0.5 - e.clientY / window.innerHeight) * 2;
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const onResize = () => {
      needsDraw = true;
    };

    const tick = (now: number) => {
      if (!alive) return;
      const dt = Math.max(0, now - lastTime);
      lastTime = now;

      if (prefersReducedMotion()) {
        curX = 0;
        curY = 0;
      } else {
        curX = damp(curX, targetX, POINTER_SMOOTHING, dt);
        curY = damp(curY, targetY, POINTER_SMOOTHING, dt);
      }

      if (
        frame &&
        (needsDraw ||
          Math.abs(curX - lastDrawnX) > 0.0005 ||
          Math.abs(curY - lastDrawnY) > 0.0005)
      ) {
        renderer.draw(frame, curX, curY);
        updateGlassBlur(renderer.getCanvas());
        lastDrawnX = curX;
        lastDrawnY = curY;
        needsDraw = false;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      renderer.destroy();
    };
  }, [frameIndex]);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div ref={hostRef} className={styles.canvasHost} />
      {variant === 'swapna' && <div className={styles.swapnaTint} />}
      <div className={styles.shade} />
    </div>
  );
}
