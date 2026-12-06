import type { RefObject } from 'react';
import { CARD_BLUR, CLOUD_LINK_LIVE, CLOUD_LINK_URL, SWAPNA_COMING_SOON } from '../config';
import { CONTENT } from '../content';
import { TransitionLink } from './TransitionLink';
import styles from './GlassCards.module.css';

interface GlassCardsProps {
  containerRef: RefObject<HTMLDivElement | null>;
}

export function GlassCards({ containerRef }: GlassCardsProps) {
  return (
    <div ref={containerRef} className={styles.container}>
      <article className={`${styles.card} ${styles.cardLeft}`}>
        <canvas
          data-blur={CARD_BLUR}
          className={styles.glassCanvas}
          aria-hidden="true"
        />
        <div className={styles.body}>
          <div className={styles.headRow}>
            <span className={styles.tag}>{CONTENT.home.cloudCard.tag}</span>
            <img
              src="/brand/cloudlink-logo.png"
              alt="The Cloud Link emblem"
              className={styles.unitLogo}
              width={44}
              height={31}
            />
          </div>
          <h3 className={styles.title}>{CONTENT.home.cloudCard.title}</h3>
          <p className={styles.text}>{CONTENT.home.cloudCard.text}</p>
          <div className={styles.links}>
            {CLOUD_LINK_LIVE && (
              <a
                href={CLOUD_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.pillLink} ${styles.pillLinkPrimary}`}
              >
                <span>{CONTENT.home.cloudCard.visitLabel} ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <TransitionLink to="/cloud-link" className={styles.pillLink}>
              {CONTENT.home.cloudCard.learnMoreLabel} →
            </TransitionLink>
          </div>
        </div>
      </article>

      <article className={`${styles.card} ${styles.cardRight}`}>
        <canvas
          data-blur={CARD_BLUR}
          className={styles.glassCanvas}
          aria-hidden="true"
        />
        <div className={styles.body}>
          <div className={styles.headRow}>
            <span className={styles.tag}>
              {CONTENT.home.swapnaCard.tag}
              {SWAPNA_COMING_SOON ? ` · ${CONTENT.brand.comingSoonBadge}` : ''}
            </span>
          </div>
          <h3 className={styles.title}>{CONTENT.home.swapnaCard.title}</h3>
          <p className={styles.text}>{CONTENT.home.swapnaCard.text}</p>
          <div className={styles.links}>
            <TransitionLink
              to="/swapna-sari-kuthi"
              className={`${styles.pillLink} ${styles.pillLinkPrimary}`}
            >
              {CONTENT.home.swapnaCard.knowMoreLabel} →
            </TransitionLink>
          </div>
        </div>
      </article>
    </div>
  );
}
