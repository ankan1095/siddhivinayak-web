import { useRef } from 'react';
import { CARD_BLUR, LINKS, SITE, formatFullAddress } from '../config';
import { CONTENT } from '../content';
import { useReveal, useWordReveal } from '../lib/reveal';
import { useTitle } from '../lib/useTitle';
import { Glass } from '../components/Glass';
import { GlassButton } from '../components/GlassButton';
import { OrgTree } from '../components/OrgTree';
import { SectionHead } from '../components/SectionHead';
import styles from './About.module.css';

function ValueIcon({ index }: { index: number }) {
  if (index === 0) {
    return (
      <svg className={styles.valueIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3L19 6V11.5C19 16.2 15.9 20 12 21C8.1 20 5 16.2 5 11.5V6L12 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M9 12L11 14L15.5 9.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg className={styles.valueIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3L20 10L12 21L4 10L12 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M4 10H20" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg className={styles.valueIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M12 2V4.5M12 19.5V22M2 12H4.5M19.5 12H22"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg className={styles.valueIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 17L10 11L14 15L20 7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 7H20V11.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function About() {
  useTitle(CONTENT.meta.about.title, CONTENT.meta.about.description);

  const pageRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  useReveal(pageRef);
  useWordReveal(h1Ref, { onMount: true });

  const nameParts = SITE.legalName.split(' ');
  const firstName = nameParts[0] ?? SITE.legalName;
  const lastName = nameParts.slice(1).join(' ');

  const registrationRows = [
    ...(SITE.showLegalName ? [{ label: 'Founder', value: SITE.legalName }] : []),
    { label: 'Trade name', value: SITE.name },
    { label: 'Constitution', value: SITE.constitution },
    { label: 'Registration type', value: SITE.registrationType },
    { label: 'Registered on', value: SITE.registeredOn },
    ...(SITE.showGstin ? [{ label: 'GSTIN', value: SITE.gstin }] : []),
    {
      label: 'Location',
      value: SITE.showAddress ? formatFullAddress() : SITE.regionDisplay,
    },
  ];

  return (
    <div ref={pageRef}>
      {/* 1. Hero with immediately visible SV emblem */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroInner}>
              <span className="eyebrow">{CONTENT.about.eyebrow}</span>
              <h1 ref={h1Ref} className="h1">
                {CONTENT.about.h1Line1}
                <br />
                <span className="h1-italic">{CONTENT.about.h1Line2}</span>
              </h1>
            </div>

            <div className={styles.emblemCol}>
              <div className={styles.emblemWrap}>
                <div className={styles.emblemGlow} aria-hidden="true" />
                <div className={styles.emblemFloat}>
                  <img
                    src="/brand/sv-logo.png"
                    alt="Siddhi Vinayak golden Ganesha SV emblem"
                    className={styles.emblemImg}
                    width={220}
                    height={220}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Highlighted Founder Liquid Glass Card */}
      {SITE.showLegalName && (
        <section className={styles.founderSection} aria-label="Founder">
          <div className="container">
            <Glass
              as="article"
              radius="card"
              className={styles.founderCard}
              data-reveal=""
            >
              <canvas
                data-blur={CARD_BLUR}
                className={styles.glassCanvas}
                aria-hidden="true"
              />
              <div className={styles.founderIdentity}>
                <Glass as="span" radius="pill" lite className={styles.founderBadge}>
                  <span className={styles.founderDot} aria-hidden="true" />
                  <span>{CONTENT.about.founderEyebrow}</span>
                </Glass>
                <h2 className={styles.founderName}>
                  {firstName}{' '}
                  {lastName && (
                    <span className={styles.founderNameItalic}>{lastName}</span>
                  )}
                </h2>
                <p className={styles.founderRole}>{CONTENT.about.founderRole}</p>
              </div>

              <div className={styles.founderDetails}>
                <p className={styles.founderNote}>{CONTENT.about.founderNote}</p>
                <div className={styles.founderActions}>
                  {SITE.phoneConfirmed && (
                    <GlassButton href={LINKS.tel} variant="primary" compact>
                      {SITE.phoneDisplay}
                    </GlassButton>
                  )}
                  <GlassButton to="/contact" variant="ghost" compact arrow="right">
                    {CONTENT.nav.contact}
                  </GlassButton>
                </div>
              </div>
            </Glass>
          </div>
        </section>
      )}

      {/* 3. Story */}
      <section className={styles.storySection}>
        <div className="container">
          <Glass as="div" radius="card" className={styles.storyCard} data-reveal="">
            <p>{CONTENT.about.story1}</p>
            <p className="muted">{CONTENT.about.story2}</p>
          </Glass>
        </div>
      </section>

      {/* 4. Values */}
      <section className="section">
        <div className={`container ${styles.sectionStack}`}>
          <SectionHead heading={CONTENT.about.valuesHeading} />
          <div className={styles.valuesGrid} data-reveal-group="">
            {CONTENT.about.values.map((item, idx) => (
              <Glass
                key={item.title}
                as="article"
                radius="card"
                className={styles.valueCard}
                data-reveal=""
              >
                <ValueIcon index={idx} />
                <h3 className="h3">{item.title}</h3>
                <p className={styles.valueText}>{item.text}</p>
              </Glass>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How we are organised */}
      <section className="section">
        <div className={`container ${styles.sectionStack}`}>
          <SectionHead heading={CONTENT.about.orgHeading} align="center" />
          <OrgTree />
        </div>
      </section>

      {/* 6. Registered business */}
      <section className="section">
        <div className={`container ${styles.sectionStack}`}>
          <SectionHead heading={CONTENT.about.registrationHeading} />
          <Glass as="div" radius="card" className={styles.regCard} data-reveal="">
            <dl className={styles.regList}>
              {registrationRows.map((row) => (
                <div key={row.label} className={styles.regItem}>
                  <dt className={styles.regTerm}>{row.label}</dt>
                  <dd className={styles.regDef}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </Glass>
        </div>
      </section>

      {/* 7. CTA band */}
      <section className="section">
        <div className="container">
          <Glass as="div" radius="card" className={styles.ctaPanel} data-reveal="">
            <h2 className={styles.ctaHeading}>{CONTENT.about.cta}</h2>
            <GlassButton to="/contact" variant="primary" arrow="right">
              {CONTENT.about.ctaButton}
            </GlassButton>
          </Glass>
        </div>
      </section>
    </div>
  );
}
