import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CLOUD_LINK_LIVE, CLOUD_LINK_URL, LINKS, PILL_BLUR, SITE } from '../config';
import { CONTENT } from '../content';
import { startSmoothScroll, stopSmoothScroll } from '../lib/smoothScroll';
import { GlassButton } from './GlassButton';
import { TransitionLink } from './TransitionLink';
import styles from './Header.module.css';

const NAV_ITEMS = [
  { to: '/', label: CONTENT.nav.home },
  { to: '/about', label: CONTENT.nav.about },
  { to: '/cloud-link', label: CONTENT.nav.cloudLink },
  { to: '/swapna-sari-kuthi', label: CONTENT.nav.swapna },
  { to: '/contact', label: CONTENT.nav.contact },
];

export function Header({ introStarted }: { introStarted: boolean }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledBar, setScrolledBar] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const checkScroll = () => {
      const isHome = pathname === '/';
      const threshold = isHome ? window.innerHeight * 2.82 : 80;
      setScrolledBar(window.scrollY > threshold);
    };
    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    if (!menuOpen) {
      startSmoothScroll();
      document.body.style.overflow = '';
      return;
    }

    if (isMobile) {
      stopSmoothScroll();
      document.body.style.overflow = 'hidden';
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const onClickOutside = (e: MouseEvent) => {
      if (isMobile) return;
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
      startSmoothScroll();
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`${styles.header} ${introStarted ? styles.revealed : ''} ${
          scrolledBar ? styles.headerScrolled : ''
        }`}
      >
        <TransitionLink
          to="/"
          className={styles.brand}
          aria-label="Siddhi Vinayak — home"
        >
          <img
            src="/brand/sv-logo.png"
            alt=""
            className={styles.logo}
            width={34}
            height={34}
          />
          <span className={styles.wordmark}>{CONTENT.brand.wordmark}</span>
        </TransitionLink>

        <div className={styles.rightRow}>
          <nav aria-label="Main" className={styles.navPill}>
            <canvas
              data-blur={PILL_BLUR}
              className={styles.glassCanvas}
              aria-hidden="true"
            />
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
              return (
                <TransitionLink
                  key={item.to}
                  to={item.to}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </TransitionLink>
              );
            })}
          </nav>

          <button
            ref={toggleBtnRef}
            type="button"
            className={`${styles.menuIconBtn} ${menuOpen ? styles.menuIconBtnOpen : ''}`}
            aria-label={menuOpen ? 'Close quick menu' : 'Open quick menu'}
            aria-expanded={menuOpen}
            aria-controls="sv-menu-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={styles.morphIcon} aria-hidden="true">
              <span className={`${styles.morphLine} ${styles.morphLine1}`} />
              <span className={`${styles.morphLine} ${styles.morphLine2}`} />
              <span className={`${styles.morphLine} ${styles.morphLine3}`} />
            </span>
          </button>

          {/* Desktop Liquid Glass Quick-Actions Popover */}
          <div
            ref={popoverRef}
            className={`${styles.desktopPopover} ${
              menuOpen ? styles.desktopPopoverOpen : ''
            }`}
            aria-hidden={!menuOpen}
          >
            <span className={styles.popoverLabel}>Quick Actions</span>
            {CLOUD_LINK_LIVE && (
              <a
                href={CLOUD_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.popoverItem}
                onClick={() => setMenuOpen(false)}
              >
                <span>{CONTENT.home.cloudCard.visitLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {SITE.phoneConfirmed && (
              <a
                href={LINKS.tel}
                className={styles.popoverItem}
                onClick={() => setMenuOpen(false)}
              >
                <span>Call {SITE.phoneDisplay}</span>
                <span aria-hidden="true">→</span>
              </a>
            )}
            {SITE.whatsappConfirmed && (
              <a
                href={LINKS.whatsapp()}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.popoverItem}
                onClick={() => setMenuOpen(false)}
              >
                <span>WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
            {SITE.emailConfirmed && (
              <a
                href={LINKS.email}
                className={styles.popoverItem}
                onClick={() => setMenuOpen(false)}
              >
                <span>Email us</span>
                <span aria-hidden="true">→</span>
              </a>
            )}
            <div className={styles.popoverDivider} />
            <TransitionLink
              to="/swapna-sari-kuthi"
              className={styles.popoverItem}
              onClick={() => setMenuOpen(false)}
            >
              <span>Swapna Sari Kuthi</span>
              <span aria-hidden="true">→</span>
            </TransitionLink>
          </div>
        </div>
      </header>

      <div
        id="sv-menu-drawer"
        ref={drawerRef}
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Menu navigation" className={styles.drawerNav}>
          <ul className={styles.drawerList}>
            {NAV_ITEMS.map((item, idx) => {
              const isActive =
                item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
              return (
                <li
                  key={item.to}
                  className={styles.drawerItem}
                  style={{ transitionDelay: menuOpen ? `${idx * 0.06}s` : '0s' }}
                >
                  <TransitionLink
                    to={item.to}
                    className={`${styles.drawerLink} ${
                      isActive ? styles.drawerLinkActive : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.drawerFooter}>
          {SITE.phoneConfirmed && (
            <GlassButton
              href={LINKS.tel}
              variant="ghost"
              compact
              onClick={() => setMenuOpen(false)}
            >
              {CONTENT.home.contactBand.callLabel}: {SITE.phoneDisplay}
            </GlassButton>
          )}
          {SITE.whatsappConfirmed && (
            <GlassButton
              href={LINKS.whatsapp()}
              external
              variant="ghost"
              compact
              onClick={() => setMenuOpen(false)}
            >
              {CONTENT.home.contactBand.whatsappLabel}
            </GlassButton>
          )}
          {CLOUD_LINK_LIVE && (
            <GlassButton
              href={CLOUD_LINK_URL}
              external
              variant="primary"
              compact
              onClick={() => setMenuOpen(false)}
            >
              {CONTENT.home.cloudCard.visitLabel}
            </GlassButton>
          )}
        </div>
      </div>
    </>
  );
}
