import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  LINKS,
  SITE,
  SWAPNA_COMING_SOON,
  WHATSAPP_NOTIFY_TEXT,
} from '../config';
import { CONTENT } from '../content';
import { prefersReducedMotion } from '../lib/glassPointer';
import { useReveal, useWordReveal } from '../lib/reveal';
import { useTitle } from '../lib/useTitle';
import { Glass } from '../components/Glass';
import { GlassButton } from '../components/GlassButton';
import styles from './Swapna.module.css';

const VERTICAL_COUNT = 14;
const HORIZONTAL_COUNT = 10;

function DecorativeWeave() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion()) return;

    const baseLines = Array.from(svg.querySelectorAll<SVGLineElement>('[data-weave-base]'));
    const shimmerLines = Array.from(
      svg.querySelectorAll<SVGLineElement>('[data-weave-shimmer]')
    );

    const ctx = gsap.context(() => {
      baseLines.forEach((line, idx) => {
        const len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(line, {
          strokeDashoffset: 0,
          duration: 1.4,
          delay: idx * 0.04,
          ease: 'power2.out',
        });
      });

      shimmerLines.forEach((line, idx) => {
        const len = line.getTotalLength();
        const highlightLen = Math.max(80, len * 0.16);
        gsap.set(line, {
          strokeDasharray: `${highlightLen} ${len}`,
          strokeDashoffset: highlightLen,
        });
        gsap.to(line, {
          strokeDashoffset: -len,
          duration: 5.5 + (idx % 4) * 0.8,
          delay: 0.8 + idx * 0.22,
          repeat: -1,
          ease: 'none',
        });
      });
    }, svg);

    return () => ctx.revert();
  }, []);

  const verticals = Array.from({ length: VERTICAL_COUNT }, (_, i) => {
    const x = ((i + 1) / (VERTICAL_COUNT + 1)) * 1200;
    const isIce = i % 2 === 0;
    return { x, color: isIce ? 'rgba(156, 201, 255, 0.24)' : 'rgba(242, 198, 109, 0.20)' };
  });

  const horizontals = Array.from({ length: HORIZONTAL_COUNT }, (_, i) => {
    const y = ((i + 1) / (HORIZONTAL_COUNT + 1)) * 800;
    const isIce = i % 2 === 1;
    return { y, color: isIce ? 'rgba(156, 201, 255, 0.22)' : 'rgba(231, 169, 160, 0.20)' };
  });

  return (
    <div className={styles.weaveLayer} aria-hidden="true">
      <svg
        ref={svgRef}
        className={styles.weaveSvg}
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {verticals.map((v, idx) => (
          <g key={`v-${idx}`}>
            <line
              data-weave-base=""
              x1={v.x}
              y1="0"
              x2={v.x}
              y2="800"
              stroke={v.color}
              strokeWidth="1"
            />
            <line
              data-weave-shimmer=""
              x1={v.x}
              y1="0"
              x2={v.x}
              y2="800"
              stroke="rgba(156, 201, 255, 0.55)"
              strokeWidth="1"
            />
          </g>
        ))}

        {horizontals.map((h, idx) => (
          <g key={`h-${idx}`}>
            <line
              data-weave-base=""
              x1="0"
              y1={h.y}
              x2="1200"
              y2={h.y}
              stroke={h.color}
              strokeWidth="1"
            />
            <line
              data-weave-shimmer=""
              x1="0"
              y1={h.y}
              x2="1200"
              y2={h.y}
              stroke="rgba(242, 198, 109, 0.50)"
              strokeWidth="1"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function ComingSoon() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  useReveal(wrapRef);
  useWordReveal(h1Ref, { onMount: true });

  return (
    <section className={styles.screen} ref={wrapRef}>
      <DecorativeWeave />

      <div className={`container ${styles.panelWrap}`}>
        <Glass as="div" radius="card" className={styles.panel} data-reveal="">
          <span className="eyebrow">{CONTENT.swapna.eyebrow}</span>

          <Glass as="span" radius="pill" lite className={styles.badge}>
            <span className={styles.dot} aria-hidden="true" />
            <span>{CONTENT.brand.comingSoonBadge}</span>
          </Glass>

          <h1 ref={h1Ref} className={`h1 ${styles.wordmark}`}>
            {CONTENT.swapna.word1}{' '}
            <span className={`h1-italic ${styles.wordmarkItalic}`}>
              {CONTENT.swapna.word2}
            </span>
          </h1>

          <p className={styles.line}>{CONTENT.swapna.line}</p>
          <p className={styles.support}>{CONTENT.swapna.support}</p>

          <div className={styles.actions}>
            {SITE.whatsappConfirmed ? (
              <GlassButton
                href={LINKS.whatsapp(WHATSAPP_NOTIFY_TEXT)}
                external
                variant="primary"
                cursorLabel="Open"
              >
                {CONTENT.swapna.notifyButton}
              </GlassButton>
            ) : (
              <GlassButton variant="ghost" disabled>
                {CONTENT.swapna.pendingNotifyLabel}
              </GlassButton>
            )}
            <GlassButton to="/" variant="primary" arrow="right" cursorLabel="Open">
              {CONTENT.swapna.backButton}
            </GlassButton>
          </div>
        </Glass>
      </div>
    </section>
  );
}

/**
 * Placeholder container for future Swapna Sari Kuthi sections
 * once SWAPNA_COMING_SOON is set to false in src/config.ts.
 */
function SwapnaSections() {
  return (
    <section className={styles.screen}>
      <div className="container">
        <Glass as="div" radius="card" className={styles.panel}>
          <span className="eyebrow">{CONTENT.swapna.eyebrow}</span>
          <h1 className={`h1 ${styles.wordmark}`}>
            {CONTENT.swapna.word1}{' '}
            <span className={`h1-italic ${styles.wordmarkItalic}`}>
              {CONTENT.swapna.word2}
            </span>
          </h1>
        </Glass>
      </div>
    </section>
  );
}

export function Swapna() {
  useTitle(CONTENT.meta.swapna.title, CONTENT.meta.swapna.description);
  return SWAPNA_COMING_SOON ? <ComingSoon /> : <SwapnaSections />;
}
