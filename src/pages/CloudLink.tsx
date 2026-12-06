import { useRef } from 'react';
import { CLOUD_LINK_LIVE, CLOUD_LINK_URL } from '../config';
import { CONTENT } from '../content';
import { useReveal, useWordReveal } from '../lib/reveal';
import { useTitle } from '../lib/useTitle';
import { Glass } from '../components/Glass';
import { GlassButton } from '../components/GlassButton';
import { SectionHead } from '../components/SectionHead';
import styles from './CloudLink.module.css';

export function CloudLink() {
  useTitle(CONTENT.meta.cloudLink.title, CONTENT.meta.cloudLink.description);

  const pageRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  useReveal(pageRef);
  useWordReveal(h1Ref, { onMount: true });

  const renderVisitControl = () =>
    CLOUD_LINK_LIVE ? (
      <GlassButton
        href={CLOUD_LINK_URL}
        external
        variant="primary"
        cursorLabel="Visit"
      >
        {CONTENT.cloudLink.visitLabel}
      </GlassButton>
    ) : (
      <GlassButton variant="primary" disabled>
        {CONTENT.brand.domainComingSoon}
      </GlassButton>
    );

  return (
    <div ref={pageRef}>
      {/* 1. Hero with Cloud Link emblem */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroInner} data-reveal-group="">
              <span className="eyebrow" data-reveal="">
                {CONTENT.cloudLink.eyebrow}
              </span>
              <h1 ref={h1Ref} className="h1">
                {CONTENT.cloudLink.h1Line1}
                <br />
                <span className="h1-italic">{CONTENT.cloudLink.h1Line2}</span>
              </h1>
              <p className={styles.paragraph} data-reveal="">
                {CONTENT.cloudLink.paragraph}
              </p>
              <div className={styles.actions} data-reveal="">
                {renderVisitControl()}
                <GlassButton to="/" variant="ghost" arrow="right">
                  {CONTENT.cloudLink.backLabel}
                </GlassButton>
              </div>
            </div>

            <div className={styles.logoCol}>
              <div className={styles.logoWrap}>
                <div className={styles.logoGlow} aria-hidden="true" />
                <img
                  src="/brand/cloudlink-logo.png"
                  alt="The Cloud Link emblem"
                  className={styles.logoImg}
                  width={300}
                  height={210}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preview card omitted because brand-source/cloudlink-screenshot.jpg was not supplied */}

      {/* 3. Highlights */}
      <section className="section">
        <div className={`container ${styles.sectionStack}`}>
          <SectionHead heading={CONTENT.cloudLink.highlightsHeading} />
          <div className={styles.highlightsGrid} data-reveal-group="">
            {CONTENT.cloudLink.highlights.map((item) => (
              <Glass
                key={item.title}
                as="article"
                radius="card"
                className={styles.highlightCard}
                data-reveal=""
              >
                <h3 className="h3">{item.title}</h3>
                <p className={styles.highlightText}>{item.text}</p>
              </Glass>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CTA band */}
      <section className="section">
        <div className="container">
          <Glass as="div" radius="card" className={styles.ctaPanel} data-reveal="">
            <h2 className={styles.ctaHeading}>{CONTENT.cloudLink.cta}</h2>
            {renderVisitControl()}
          </Glass>
          <p className={styles.note}>{CONTENT.cloudLink.note}</p>
        </div>
      </section>
    </div>
  );
}
