import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE } from '../config';
import { CONTENT } from '../content';
import { prefersReducedMotion } from '../lib/glassPointer';
import { Glass } from './Glass';
import { TransitionLink } from './TransitionLink';
import styles from './OrgTree.module.css';

gsap.registerPlugin(ScrollTrigger);

export function OrgTree() {
  const treeRef = useRef<HTMLDivElement>(null);
  const pathLeftRef = useRef<SVGPathElement>(null);
  const pathRightRef = useRef<SVGPathElement>(null);
  const mobilePath1Ref = useRef<SVGPathElement>(null);
  const mobilePath2Ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = treeRef.current;
    if (!root || prefersReducedMotion()) return;

    const paths = [
      pathLeftRef.current,
      pathRightRef.current,
      mobilePath1Ref.current,
      mobilePath2Ref.current,
    ].filter((p): p is SVGPathElement => Boolean(p));

    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 80%',
            end: 'center 55%',
            scrub: 0.5,
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={treeRef} className={styles.tree}>
      <div className={styles.parentRow}>
        <TransitionLink to="/" className={styles.nodeLink} data-cursor-label="Open">
          <Glass as="div" radius="card" tone="gold" interactive className={styles.nodeCard}>
            <img
              src="/brand/sv-logo.png"
              alt=""
              className={styles.nodeLogo}
              width={36}
              height={36}
            />
            <span className={styles.nodeRole}>Parent organisation</span>
            <span className={styles.nodeTitle}>{SITE.name}</span>
            <span className={styles.nodeSub}>{SITE.descriptor}</span>
          </Glass>
        </TransitionLink>
      </div>

      <svg
        className={styles.connectorDesktop}
        viewBox="0 0 660 92"
        fill="none"
        aria-hidden="true"
      >
        <path
          ref={pathLeftRef}
          d="M 330 0 L 330 42 Q 330 52 320 52 L 175 52 Q 165 52 165 62 L 165 92"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          ref={pathRightRef}
          d="M 330 0 L 330 42 Q 330 52 340 52 L 485 52 Q 495 52 495 62 L 495 92"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div className={styles.childrenGrid}>
        <div className={styles.childWrap}>
          <svg
            className={styles.connectorMobile}
            viewBox="0 0 2 44"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={mobilePath1Ref}
              d="M 1 0 L 1 44"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
          </svg>
          <TransitionLink
            to="/cloud-link"
            className={styles.nodeLink}
            data-cursor-label="Open"
          >
            <Glass as="div" radius="card" interactive className={styles.nodeCard}>
              <img
                src="/brand/cloudlink-logo.png"
                alt=""
                className={styles.nodeLogo}
                width={52}
                height={36}
              />
              <span className={styles.nodeRole}>{CONTENT.home.cloudCard.tag}</span>
              <span className={styles.nodeTitle}>{CONTENT.home.cloudCard.title}</span>
              <span className={styles.nodeSub}>Technology &amp; digital services</span>
            </Glass>
          </TransitionLink>
        </div>

        <div className={styles.childWrap}>
          <svg
            className={styles.connectorMobile}
            viewBox="0 0 2 44"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={mobilePath2Ref}
              d="M 1 0 L 1 44"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
          </svg>
          <TransitionLink
            to="/swapna-sari-kuthi"
            className={styles.nodeLink}
            data-cursor-label="Open"
          >
            <Glass as="div" radius="card" interactive className={styles.nodeCard}>
              <span className={styles.nodeRole}>{CONTENT.home.swapnaCard.tag}</span>
              <span className={styles.nodeTitle}>{CONTENT.home.swapnaCard.title}</span>
              <span className={styles.nodeSub}>{CONTENT.brand.comingSoonBadge}</span>
            </Glass>
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}
