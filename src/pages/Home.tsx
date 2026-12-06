import { useEffect, useRef } from 'react';
import {
  CLOUD_LINK_LIVE,
  CLOUD_LINK_URL,
  FRAME_COUNT,
  LINKS,
  MOBILE_SCROLL_SMOOTHING,
  MOBILE_TIMING,
  POINTER_SMOOTHING,
  SCROLL_SMOOTHING,
  SITE,
  TIMING,
} from '../config';
import { CONTENT } from '../content';
import { DepthRenderer } from '../lib/depthRenderer';
import { updateGlassBlur } from '../lib/glassBlur';
import { prefersReducedMotion } from '../lib/glassPointer';
import { clamp, damp, invLerp, stateStyle } from '../lib/motion';
import { Sequence } from '../lib/sequence';
import { scrollToTarget } from '../lib/smoothScroll';
import { useTitle } from '../lib/useTitle';
import { CopyState } from '../components/CopyState';
import { Glass } from '../components/Glass';
import { GlassButton } from '../components/GlassButton';
import { GlassCards } from '../components/GlassCards';
import styles from './Home.module.css';

interface HomeProps {
  introStarted: boolean;
  onFrame0Ready: () => void;
}

declare global {
  interface Window {
    __svCaveDebug?: {
      getStats: () => ReturnType<Sequence['getStats']>;
      getUploadedFrame: () => number;
      requestFrame: (i: number) => void;
      getNearest: (i: number) => number | null;
    };
  }
}

export function Home({ introStarted, onFrame0Ready }: HomeProps) {
  useTitle(CONTENT.meta.home.title, CONTENT.meta.home.description);

  const sceneRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);
  const caveHostRef = useRef<HTMLDivElement>(null);

  const heroRef = useRef<HTMLElement>(null);
  const midRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLElement>(null);

  const onFrame0Ref = useRef(onFrame0Ready);
  useEffect(() => {
    onFrame0Ref.current = onFrame0Ready;
  }, [onFrame0Ready]);

  useEffect(() => {
    const scene = sceneRef.current;
    const stage = stageRef.current;
    const probe = probeRef.current;
    const caveHost = caveHostRef.current;
    if (!scene || !stage || !probe || !caveHost) return;

    let alive = true;

    const seq = new Sequence(FRAME_COUNT);
    const renderer = new DepthRenderer(caveHost, 'Journey through an ice cave');

    window.__svCaveDebug = {
      getStats: () => seq.getStats(),
      getUploadedFrame: () => renderer.getUploadedFrameIndex(),
      requestFrame: (i: number) => seq.request(i),
      getNearest: (i: number) => seq.getNearest(i)?.index ?? null,
    };

    seq.start(() => {
      if (!alive) return;
      onFrame0Ref.current();
    });

    let unitPx = probe.getBoundingClientRect().width / 100 || 1;
    let targetProgress = 0;
    let progress = 0;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const measure = () => {
      unitPx = probe.getBoundingClientRect().width / 100 || 1;
      const top = scene.getBoundingClientRect().top;
      const maxScroll = Math.max(1, scene.offsetHeight - window.innerHeight);
      targetProgress = clamp(-top / maxScroll, 0, 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion()) return;
      pointerTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTargetY = (0.5 - e.clientY / window.innerHeight) * 2;
    };

    const onPointerLeave = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
    };

    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);

    const applyBlockWords = (
      el: HTMLElement | null,
      enter: [number, number] | undefined,
      curProgress: number
    ) => {
      if (!el || !enter) return;
      const local = invLerp(enter[0], enter[1], curProgress);
      const words = el.querySelectorAll<HTMLElement>('[data-word]');
      const n = words.length || 1;
      words.forEach((word, i) => {
        const reveal = clamp((local - (i / n) * 0.58) / 0.34, 0, 1);
        word.style.setProperty('--reveal', reveal.toFixed(3));
      });
      const detail = el.querySelector<HTMLElement>('[data-detail]');
      if (detail) {
        const d = clamp((local - 0.62) / 0.38, 0, 1);
        detail.style.setProperty('--detail', d.toFixed(3));
      }
    };

    const applyStateStyle = (
      el: HTMLElement | null,
      s: { opacity: number; y: number; visible: boolean }
    ) => {
      if (!el) return;
      el.style.opacity = s.opacity.toFixed(4);
      el.style.transform = `translate3d(0, ${(s.y * unitPx).toFixed(2)}px, 0)`;
      el.style.visibility = s.visible ? 'visible' : 'hidden';
    };

    let lastTime = performance.now();
    let lastDrawnFrame = -1;
    let lastBlurProgress = -1;
    let lastBlurPx = 999;
    let lastBlurPy = 999;
    let rafId = 0;

    const tick = (now: number) => {
      if (!alive) return;
      const dt = Math.max(0, now - lastTime);
      lastTime = now;

      measure();
      const isMobile = window.innerWidth < 1024;
      const activeTiming = isMobile ? MOBILE_TIMING : TIMING;
      const activeSmoothing = isMobile ? MOBILE_SCROLL_SMOOTHING : SCROLL_SMOOTHING;

      if (prefersReducedMotion()) {
        progress = targetProgress;
        pointerX = 0;
        pointerY = 0;
      } else if (isMobile) {
        progress = damp(progress, targetProgress, activeSmoothing, dt);
        pointerX = 0;
        pointerY = 0;
      } else {
        progress = damp(progress, targetProgress, activeSmoothing, dt);
        pointerX = damp(pointerX, pointerTargetX, POINTER_SMOOTHING, dt);
        pointerY = damp(pointerY, pointerTargetY, POINTER_SMOOTHING, dt);
      }

      const frameIndex = Math.round(progress * (FRAME_COUNT - 1));
      seq.request(frameIndex);
      const nearest = seq.getNearest(frameIndex);
      const movedEnough = isMobile
        ? nearest !== null && nearest.index !== lastDrawnFrame
        : Math.abs(progress - lastBlurProgress) > 0.0005 ||
          Math.abs(pointerX - lastBlurPx) > 0.002 ||
          Math.abs(pointerY - lastBlurPy) > 0.002;

      if (nearest && (movedEnough || nearest.index !== lastDrawnFrame)) {
        renderer.draw(nearest, pointerX, pointerY);
        lastDrawnFrame = nearest.index;
      }

      // Copy blocks & GlassCards scroll choreography
      const heroState = stateStyle(progress, activeTiming.hero);
      applyStateStyle(heroRef.current, heroState);

      const midState = stateStyle(progress, activeTiming.mid);
      applyStateStyle(midRef.current, midState);
      applyBlockWords(midRef.current, activeTiming.mid.enter, progress);

      const cardsState = stateStyle(progress, activeTiming.cards);
      applyStateStyle(cardsRef.current, cardsState);

      const finalState = stateStyle(progress, activeTiming.final);
      applyStateStyle(finalRef.current, finalState);
      applyBlockWords(finalRef.current, activeTiming.final.enter, progress);

      // Update live glass blur copies on desktop; mobile uses native GPU backdrop-filter
      if (!isMobile && nearest && movedEnough) {
        updateGlassBlur(renderer.getCanvas(), document);
        lastBlurProgress = progress;
        lastBlurPx = pointerX;
        lastBlurPy = pointerY;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      seq.destroy();
      renderer.destroy();
      delete window.__svCaveDebug;
    };
  }, []);

  const scrollToUnitsEnd = () => {
    const scene = sceneRef.current;
    if (!scene) return;
    const maxScroll = Math.max(0, scene.offsetHeight - window.innerHeight);
    const ratio = window.innerWidth < 1024 ? 0.95 : 0.88;
    scrollToTarget(Math.round(maxScroll * ratio));
  };

  return (
    <div>
      {/* 380vh Pinned Ice-Cave Scroll Stage */}
      <section ref={sceneRef} className={styles.scene} aria-label="Siddhi Vinayak showcase">
        <div ref={stageRef} className={styles.stage}>
          <div ref={probeRef} className={styles.unitProbe} aria-hidden="true" />
          <div ref={caveHostRef} className={styles.caveHost} />
          <div className={styles.shade} aria-hidden="true" />

          <div className={styles.contentLayer}>
            <GlassCards containerRef={cardsRef} />

            <CopyState
              refProp={heroRef}
              headingTag="h1"
              line1={CONTENT.home.h1Line1}
              line2={CONTENT.home.h1Line2}
              paragraph={CONTENT.home.paragraph}
              ctaLabel={CONTENT.home.ctaPrimary}
              onCtaClick={scrollToUnitsEnd}
              introActive={introStarted}
            />

            <CopyState
              refProp={midRef}
              headingTag="h2"
              line1={CONTENT.home.midLine1}
              line2={CONTENT.home.midLine2}
              paragraph={CONTENT.home.midParagraph}
              hiddenByDefault
            />

            <CopyState
              refProp={finalRef}
              headingTag="h2"
              line1={CONTENT.home.finalLine1}
              line2={CONTENT.home.finalLine2}
              paragraph={CONTENT.home.finalParagraph}
              hiddenByDefault
              isLast
            />
          </div>
        </div>
      </section>

      {/* Below-stage Contact Band */}
      <section className={styles.belowScene}>
        <div className="container">
          <Glass as="div" radius="card" className={styles.contactPanel}>
            <h2 className={styles.contactHeading}>{CONTENT.home.contactBand.heading}</h2>
            <div className={styles.contactButtons}>
              {SITE.phoneConfirmed && (
                <GlassButton href={LINKS.tel} variant="ghost">
                  {CONTENT.home.contactBand.callLabel}
                </GlassButton>
              )}
              {SITE.whatsappConfirmed && (
                <GlassButton href={LINKS.whatsapp()} external variant="ghost">
                  {CONTENT.home.contactBand.whatsappLabel}
                </GlassButton>
              )}
              {SITE.emailConfirmed && (
                <GlassButton href={LINKS.email} variant="ghost">
                  {CONTENT.home.contactBand.emailLabel}
                </GlassButton>
              )}
              {CLOUD_LINK_LIVE && (
                <GlassButton
                  href={CLOUD_LINK_URL}
                  external
                  variant="primary"
                >
                  {CONTENT.home.cloudCard.visitLabel}
                </GlassButton>
              )}
              <GlassButton to="/contact" variant="ghost" arrow="right">
                {CONTENT.home.contactBand.contactPageLabel}
              </GlassButton>
            </div>
          </Glass>
        </div>
      </section>
    </div>
  );
}
