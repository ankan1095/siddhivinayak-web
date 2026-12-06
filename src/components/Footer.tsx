import {
  CLOUD_LINK_LIVE,
  CLOUD_LINK_URL,
  LINKS,
  SITE,
  SWAPNA_COMING_SOON,
  formatFullAddress,
} from '../config';
import { CONTENT } from '../content';
import { Glass } from './Glass';
import { TransitionLink } from './TransitionLink';
import styles from './Footer.module.css';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footerWrap}>
      <Glass as="div" radius="card" className={styles.footerPanel}>
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <img
              src="/brand/sv-logo.png"
              alt="Siddhi Vinayak emblem"
              className={styles.logo}
              width={60}
              height={60}
            />
            <p className={styles.brandName}>{SITE.name}</p>
            <p className={styles.descriptor}>{SITE.descriptor}</p>
            <p className={styles.sentence}>{CONTENT.brand.footerSentence}</p>
          </div>

          <div>
            <h2 className={styles.colTitle}>Pages</h2>
            <ul className={styles.list}>
              <li>
                <TransitionLink to="/" className={styles.link}>
                  {CONTENT.nav.home}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to="/about" className={styles.link}>
                  {CONTENT.nav.about}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to="/cloud-link" className={styles.link}>
                  {CONTENT.nav.cloudLink}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to="/swapna-sari-kuthi" className={styles.link}>
                  {CONTENT.nav.swapna}
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to="/contact" className={styles.link}>
                  {CONTENT.nav.contact}
                </TransitionLink>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.colTitle}>Our units</h2>
            <ul className={styles.list}>
              <li>
                {CLOUD_LINK_LIVE ? (
                  <a
                    href={CLOUD_LINK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                    data-cursor-label="Visit"
                  >
                    <img
                      src="/brand/cloudlink-logo.png"
                      alt=""
                      className={styles.unitIcon}
                      width={28}
                      height={20}
                    />
                    <span>{CONTENT.home.cloudCard.title} ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <TransitionLink to="/cloud-link" className={styles.link}>
                    <span>{CONTENT.home.cloudCard.title}</span>
                    <Glass as="span" radius="pill" lite className={styles.badge}>
                      {CONTENT.brand.domainComingSoon}
                    </Glass>
                  </TransitionLink>
                )}
              </li>
              <li>
                <TransitionLink to="/swapna-sari-kuthi" className={styles.link}>
                  <span>{CONTENT.home.swapnaCard.title}</span>
                  {SWAPNA_COMING_SOON && (
                    <Glass as="span" radius="pill" lite className={styles.badge}>
                      {CONTENT.brand.comingSoonBadge}
                    </Glass>
                  )}
                </TransitionLink>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.colTitle}>{CONTENT.nav.contact}</h2>
            <ul className={styles.list}>
              {SITE.phoneConfirmed && (
                <li>
                  <a href={LINKS.tel} className={styles.link} data-cursor-label="Call">
                    {SITE.phoneDisplay}
                  </a>
                </li>
              )}
              {SITE.whatsappConfirmed && (
                <li>
                  <a
                    href={LINKS.whatsapp()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                    data-cursor-label="Open"
                  >
                    <span>WhatsApp ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              )}
              {SITE.emailConfirmed && (
                <li>
                  <a href={LINKS.email} className={styles.link}>
                    {SITE.email}
                  </a>
                </li>
              )}
            </ul>
            <p className={styles.regionText}>
              {SITE.showAddress ? formatFullAddress() : SITE.regionDisplay}
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {currentYear} {SITE.name}. All rights reserved.</p>
          <p>
            {SITE.showGstin ? `GSTIN ${SITE.gstin}` : SITE.descriptor}
          </p>
        </div>
      </Glass>
    </footer>
  );
}
