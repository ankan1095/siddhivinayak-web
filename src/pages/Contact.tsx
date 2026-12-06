import { useRef } from 'react';
import {
  CLOUD_LINK_LIVE,
  CLOUD_LINK_URL,
  LINKS,
  SITE,
  formatFullAddress,
} from '../config';
import { CONTENT } from '../content';
import { useReveal, useWordReveal } from '../lib/reveal';
import { useTitle } from '../lib/useTitle';
import {
  EmailMultipleIcon,
  LocationPinIcon,
  PhoneCallIcon,
  WhatsAppIcon,
} from '../components/ContactIcons';
import { Glass } from '../components/Glass';
import { GlassButton } from '../components/GlassButton';
import styles from './Contact.module.css';

export function Contact() {
  useTitle(CONTENT.meta.contact.title, CONTENT.meta.contact.description);

  const pageRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  useReveal(pageRef);
  useWordReveal(h1Ref, { onMount: true });

  return (
    <div ref={pageRef}>
      {/* 1. Hero with brand logo */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div className={styles.heroInner} data-reveal-group="">
              <span className="eyebrow" data-reveal="">
                {CONTENT.contact.eyebrow}
              </span>
              <h1 ref={h1Ref} className="h1">
                {CONTENT.contact.h1Line1}
                <br />
                <span className="h1-italic">{CONTENT.contact.h1Line2}</span>
              </h1>
              <p className={styles.sentence} data-reveal="">
                {CONTENT.contact.sentence}
              </p>
            </div>

            <div className={styles.emblemCol}>
              <div className={styles.emblemWrap}>
                <div className={styles.emblemGlow} aria-hidden="true" />
                <img
                  src="/brand/sv-logo.png"
                  alt="Siddhi Vinayak golden Ganesha SV emblem"
                  className={styles.emblemImg}
                  width={210}
                  height={210}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Contact & Unit cards (privacy flags strictly respected) */}
      <section className="section">
        <div className="container">
          <div className={styles.cardsGrid} data-reveal-group="">
            {SITE.phoneConfirmed && (
              <a
                href={LINKS.tel}
                className={styles.cardLink}
                data-cursor-label="Call"
                data-reveal=""
              >
                <Glass as="article" radius="card" interactive className={styles.card}>
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeader}>
                      <span className="eyebrow">{CONTENT.contact.cards.call}</span>
                      <PhoneCallIcon />
                    </div>
                    {SITE.showLegalName && (
                      <p className={styles.cardSub}>{SITE.legalName} · Founder</p>
                    )}
                    <p className={styles.cardValue}>{SITE.phoneDisplay}</p>
                  </div>
                  <div className={styles.cardActionRow}>
                    <span>Tap to call</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </Glass>
              </a>
            )}

            {SITE.whatsappConfirmed ? (
              <a
                href={LINKS.whatsapp()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardLink}
                data-cursor-label="Open"
                data-reveal=""
              >
                <Glass
                  as="article"
                  radius="card"
                  tone="gold"
                  interactive
                  className={styles.card}
                >
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeader}>
                      <span className="eyebrow">{CONTENT.contact.cards.whatsapp}</span>
                      <WhatsAppIcon />
                    </div>
                    <p className={styles.cardValue}>
                      {SITE.showWhatsappNumber ? SITE.phoneDisplay : 'Chat on WhatsApp'}
                    </p>
                  </div>
                  <div className={styles.cardActionRow}>
                    <span>
                      Message on WhatsApp
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                    <span aria-hidden="true">↗</span>
                  </div>
                </Glass>
              </a>
            ) : (
              <Glass as="article" radius="card" className={styles.card} data-reveal="">
                <div className={styles.cardTop}>
                  <div className={styles.cardHeader}>
                    <span className="eyebrow">{CONTENT.contact.cards.whatsapp}</span>
                    <WhatsAppIcon />
                  </div>
                  <p className={styles.cardAddress}>{CONTENT.contact.pendingLabel}</p>
                </div>
                <div className={styles.cardActionRow}>
                  <span>Available once confirmed</span>
                </div>
              </Glass>
            )}

            {SITE.emailConfirmed ? (
              <a
                href={LINKS.email}
                className={styles.cardLink}
                data-cursor-label="Write"
                data-reveal=""
              >
                <Glass as="article" radius="card" interactive className={styles.card}>
                  <div className={styles.cardTop}>
                    <div className={styles.cardHeader}>
                      <span className="eyebrow">{CONTENT.contact.cards.email}</span>
                      <EmailMultipleIcon />
                    </div>
                    <p className={`${styles.cardValue} ${styles.cardValueEmail}`}>
                      {SITE.email}
                    </p>
                  </div>
                  <div className={styles.cardActionRow}>
                    <span>Send an email</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </Glass>
              </a>
            ) : (
              <Glass as="article" radius="card" className={styles.card} data-reveal="">
                <div className={styles.cardTop}>
                  <div className={styles.cardHeader}>
                    <span className="eyebrow">{CONTENT.contact.cards.email}</span>
                    <EmailMultipleIcon />
                  </div>
                  <p className={styles.cardAddress}>{CONTENT.contact.pendingLabel}</p>
                </div>
                <div className={styles.cardActionRow}>
                  <span>Available once confirmed</span>
                </div>
              </Glass>
            )}

            <Glass as="article" radius="card" className={styles.card} data-reveal="">
              <div className={styles.cardTop}>
                <div className={styles.cardHeader}>
                  <span className="eyebrow">{CONTENT.contact.cards.visit}</span>
                  <LocationPinIcon />
                </div>
                {SITE.showAddress ? (
                  <address className={styles.cardAddress}>
                    {SITE.address.lines.map((line) => (
                      <span key={line} style={{ display: 'block' }}>
                        {line}
                      </span>
                    ))}
                    {SITE.address.district}, {SITE.address.state} {SITE.address.pin}
                  </address>
                ) : (
                  <p className={styles.cardValue}>{SITE.regionDisplay}</p>
                )}
              </div>
              {SITE.showAddress ? (
                <div>
                  <GlassButton
                    href={LINKS.maps}
                    external
                    variant="ghost"
                    compact
                    cursorLabel="Open"
                  >
                    {CONTENT.contact.openInMaps}
                  </GlassButton>
                </div>
              ) : (
                CLOUD_LINK_LIVE && (
                  <div>
                    <GlassButton
                      href={CLOUD_LINK_URL}
                      external
                      variant="primary"
                      compact
                      cursorLabel="Visit"
                    >
                      {CONTENT.cloudLink.visitLabel}
                    </GlassButton>
                  </div>
                )
              )}
            </Glass>
          </div>
        </div>
      </section>

      {/* 3. Organisation summary panel */}
      <section className="section">
        <div className="container">
          <Glass as="div" radius="card" className={styles.addressPanel} data-reveal="">
            <span className="eyebrow">{CONTENT.contact.addressHeading}</span>
            <p className={styles.addressFull}>
              {SITE.showAddress ? formatFullAddress() : `${SITE.name} — ${SITE.regionDisplay}`}
            </p>
            <p className={styles.regLine}>
              {SITE.constitution} · {SITE.registrationType}
              {SITE.showGstin ? ` · GSTIN ${SITE.gstin}` : ''}
            </p>
          </Glass>
        </div>
      </section>
    </div>
  );
}
