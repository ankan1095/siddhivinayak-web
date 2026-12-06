import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION } from '../config';
import { prefersReducedMotion } from '../lib/glassPointer';
import {
  TransitionContext,
  getThemeForPath,
  usePageTransition,
} from '../lib/navigation';
import { scrollToTarget } from '../lib/smoothScroll';
import styles from './TransitionLink.module.css';

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const coverRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Sync theme on initial mount and browser back/forward navigation
  useEffect(() => {
    const theme = getThemeForPath(location.pathname);
    document.body.setAttribute('data-theme', theme);
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [location.pathname]);

  const navigateWithTransition = useCallback(
    (to: string) => {
      if (busyRef.current) return;

      const [targetPath, targetHash] = to.split('#');
      const normalizedPath = targetPath || '/';

      if (normalizedPath === location.pathname) {
        if (targetHash) {
          scrollToTarget(`#${targetHash}`);
        } else {
          scrollToTarget(0);
        }
        return;
      }

      if (prefersReducedMotion() || !coverRef.current) {
        document.body.setAttribute('data-theme', getThemeForPath(normalizedPath));
        navigate(to);
        window.scrollTo(0, 0);
        return;
      }

      const cover = coverRef.current;
      busyRef.current = true;
      setIsTransitioning(true);

      gsap.killTweensOf(cover);
      gsap.set(cover, { clipPath: 'inset(100% 0 0 0)' });

      gsap.to(cover, {
        clipPath: 'inset(0% 0 0 0)',
        duration: MOTION.pageCover.in,
        ease: 'power3.inOut',
        onComplete: () => {
          document.body.setAttribute('data-theme', getThemeForPath(normalizedPath));
          navigate(to);
          scrollToTarget(0, true);

          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              ScrollTrigger.refresh();
              gsap.to(cover, {
                clipPath: 'inset(0 0 100% 0)',
                duration: MOTION.pageCover.out,
                ease: 'power3.inOut',
                onComplete: () => {
                  gsap.set(cover, { clipPath: 'inset(100% 0 0 0)' });
                  busyRef.current = false;
                  setIsTransitioning(false);
                },
              });
            });
          });
        },
      });
    },
    [location.pathname, navigate]
  );

  return (
    <TransitionContext.Provider value={{ navigateWithTransition, isTransitioning }}>
      {children}
      <div
        ref={coverRef}
        className={`${styles.cover} ${isTransitioning ? styles.coverActive : ''}`}
        aria-hidden="true"
      >
        <div className={styles.leadingEdge} />
      </div>
    </TransitionContext.Provider>
  );
}

type TransitionLinkProps = Omit<ComponentPropsWithRef<typeof Link>, 'to'> & {
  to: string;
};

export function TransitionLink({ to, onClick, ...rest }: TransitionLinkProps) {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(to);
  };

  return <Link to={to} onClick={handleClick} {...rest} />;
}
