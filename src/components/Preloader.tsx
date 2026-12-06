import { useEffect, useRef, useState } from 'react';
import { BURN_MS, INTRO_AT_MS, LOADER_TIMEOUT_MS, MIN_LOADER_MS } from '../config';
import { BurnRenderer } from '../lib/burnRenderer';
import { prefersReducedMotion } from '../lib/glassPointer';
import { clamp } from '../lib/motion';
import { markPreloaderSeen } from '../lib/navigation';
import styles from './Preloader.module.css';

interface PreloaderProps {
  readySignal: boolean;
  onIntroStart: () => void;
  onDone: () => void;
}

export function Preloader({ readySignal, onIntroStart, onDone }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'burning' | 'fading'>('loading');
  const hostRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(readySignal);

  useEffect(() => {
    readyRef.current = readySignal;
  }, [readySignal]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let alive = true;
    const burn = new BurnRenderer(host);
    burn.draw(0, performance.now() / 1000);

    let fontsReady = false;
    let timedOut = false;

    const loadFonts = Promise.all([
      document.fonts?.load('400 1em "Instrument Sans"') ?? Promise.resolve(),
      document.fonts?.load('italic 400 1em "Instrument Serif"') ?? Promise.resolve(),
    ]).catch((err) => {
      console.warn('[Preloader] Font load fallback:', err);
    });

    loadFonts.then(() => {
      if (alive) fontsReady = true;
    });

    const timeoutId = window.setTimeout(() => {
      if (alive) timedOut = true;
    }, LOADER_TIMEOUT_MS);

    const onResize = () => {
      if (!alive) return;
      burn.draw(0, performance.now() / 1000);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const start = performance.now();
    let rafId = 0;
    let burnRafId = 0;
    let introTimer: number | null = null;
    let doneTimer: number | null = null;

    const runBurn = () => {
      if (!alive) return;

      if (prefersReducedMotion()) {
        markPreloaderSeen();
        setPhase('fading');
        onIntroStart();
        doneTimer = window.setTimeout(() => {
          if (alive) onDone();
        }, 220);
        return;
      }

      markPreloaderSeen();
      setPhase('burning');
      const burnStart = performance.now();

      introTimer = window.setTimeout(() => {
        if (alive) onIntroStart();
      }, INTRO_AT_MS);

      const stepBurn = (now: number) => {
        if (!alive) return;
        const elapsed = Math.max(0, now - burnStart);
        const t = clamp(elapsed / BURN_MS, 0, 1);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        burn.draw(eased, now / 1000);

        if (t < 1) {
          burnRafId = window.requestAnimationFrame(stepBurn);
        } else {
          onDone();
        }
      };

      burnRafId = window.requestAnimationFrame(stepBurn);
    };

    const tick = (now: number) => {
      if (!alive) return;
      const elapsed = Math.max(0, now - start);
      const isReady = timedOut || (readyRef.current && fontsReady);
      const timeProgress = Math.min(1, elapsed / MIN_LOADER_MS);
      const value = Math.floor(Math.min(timeProgress, isReady ? 1 : 0.99) * 100);

      setPercent(value);

      if (timeProgress >= 1 && isReady) {
        setPercent(100);
        runBurn();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.clearTimeout(timeoutId);
      if (introTimer !== null) window.clearTimeout(introTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(burnRafId);
      window.removeEventListener('resize', onResize);
      burn.destroy();
    };
  }, [onDone, onIntroStart]);

  const dropUi = phase !== 'loading';

  return (
    <div
      className={`${styles.preloader} ${phase === 'fading' ? styles.preloaderFading : ''}`}
      data-preloader=""
    >
      <div ref={hostRef} className={styles.burnHost} />
      <div className={`${styles.ui} ${dropUi ? styles.uiDrop : ''}`}>
        <p className={`trim serif ${styles.counter}`} role="status" aria-label="Loading">
          <span>{percent}</span>%
        </p>
        <div className={styles.track} aria-hidden="true">
          <div
            className={styles.bar}
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
