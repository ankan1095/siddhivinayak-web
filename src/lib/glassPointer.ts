import { MOTION } from '../config';

interface NavigatorUAData {
  brands?: Array<{ brand: string; version: string }>;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function updateLiquidCapability(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData };
  const brands = nav.userAgentData?.brands ?? [];
  const isChromium = brands.some(
    (b) => b.brand === 'Chromium' || b.brand === 'Google Chrome'
  );
  const wideEnough = window.innerWidth >= 900;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const reducedMotion = prefersReducedMotion();

  if (isChromium && wideEnough && finePointer && !reducedMotion) {
    document.documentElement.setAttribute('data-liquid', 'on');
  } else {
    document.documentElement.removeAttribute('data-liquid');
  }
}

export function initGlassPointer(): () => void {
  updateLiquidCapability();

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerQuery = window.matchMedia('(pointer: fine)');

  const onCapabilityChange = () => updateLiquidCapability();
  window.addEventListener('resize', onCapabilityChange, { passive: true });
  motionQuery.addEventListener('change', onCapabilityChange);
  pointerQuery.addEventListener('change', onCapabilityChange);

  let pointerX = -9999;
  let pointerY = -9999;
  let active = false;
  let rafId = 0;

  const currentOffsets = new WeakMap<HTMLElement, { x: number; y: number }>();

  const tick = () => {
    rafId = 0;
    if (prefersReducedMotion()) return;

    const magnetics = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    let needsMoreFrames = false;

    magnetics.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = pointerX - cx;
      const dy = pointerY - cy;
      const dist = Math.hypot(dx, dy);

      let targetX = 0;
      let targetY = 0;

      if (active && dist < MOTION.magnetic.radius && dist > 0.001) {
        const pull = (1 - dist / MOTION.magnetic.radius) * MOTION.magnetic.max;
        targetX = (dx / dist) * pull;
        targetY = (dy / dist) * pull;
      }

      const prev = currentOffsets.get(el) ?? { x: 0, y: 0 };
      const nextX = prev.x + (targetX - prev.x) * 0.22;
      const nextY = prev.y + (targetY - prev.y) * 0.22;

      if (Math.abs(nextX - targetX) > 0.05 || Math.abs(nextY - targetY) > 0.05) {
        needsMoreFrames = true;
      }

      if (Math.abs(nextX) < 0.02 && Math.abs(nextY) < 0.02 && targetX === 0 && targetY === 0) {
        currentOffsets.set(el, { x: 0, y: 0 });
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
      } else {
        currentOffsets.set(el, { x: nextX, y: nextY });
        el.style.setProperty('--mag-x', `${nextX.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${nextY.toFixed(2)}px`);
      }
    });

    if (needsMoreFrames) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const scheduleTick = () => {
    if (!rafId && !prefersReducedMotion()) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    active = true;

    const target = e.target as Element | null;
    const glass = target?.closest<HTMLElement>('[data-glass]');
    if (glass) {
      const rect = glass.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      glass.style.setProperty('--mx', `${x.toFixed(1)}px`);
      glass.style.setProperty('--my', `${y.toFixed(1)}px`);
    }

    scheduleTick();
  };

  const onPointerLeave = () => {
    active = false;
    pointerX = -9999;
    pointerY = -9999;
    scheduleTick();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('blur', onPointerLeave);

  return () => {
    window.removeEventListener('resize', onCapabilityChange);
    motionQuery.removeEventListener('change', onCapabilityChange);
    pointerQuery.removeEventListener('change', onCapabilityChange);
    window.removeEventListener('pointermove', onPointerMove);
    document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('blur', onPointerLeave);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
  };
}
