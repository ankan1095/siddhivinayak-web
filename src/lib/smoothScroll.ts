import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config';
import { prefersReducedMotion } from './glassPointer';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToTarget(target: string | number | HTMLElement, immediate = false): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { immediate });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  } else if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (el) {
      el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    }
  } else {
    target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  }
}

export function stopSmoothScroll(): void {
  lenisInstance?.stop();
}

export function startSmoothScroll(): void {
  lenisInstance?.start();
}

export function initSmoothScroll(onScrollY?: (y: number) => void): () => void {
  const isTouchOrMobile =
    typeof window !== 'undefined' &&
    (window.innerWidth < 1024 || window.matchMedia('(pointer: coarse)').matches);

  if (prefersReducedMotion() || isTouchOrMobile) {
    const onNativeScroll = () => {
      onScrollY?.(window.scrollY);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onNativeScroll);
    };
  }

  const lenis = new Lenis({
    duration: MOTION.lenis.duration,
    smoothWheel: MOTION.lenis.smoothWheel,
  });
  lenisInstance = lenis;

  const onLenisScroll = ({ scroll }: { scroll: number }) => {
    ScrollTrigger.update();
    onScrollY?.(scroll);
  };

  lenis.on('scroll', onLenisScroll);

  const tickerFn = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  let cancelled = false;
  document.fonts?.ready.then(() => {
    if (!cancelled) {
      ScrollTrigger.refresh();
    }
  });

  return () => {
    cancelled = true;
    gsap.ticker.remove(tickerFn);
    lenis.off('scroll', onLenisScroll);
    lenis.destroy();
    if (lenisInstance === lenis) {
      lenisInstance = null;
    }
  };
}
