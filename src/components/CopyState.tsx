import { Fragment, type CSSProperties, type RefObject } from 'react';
import styles from './CopyState.module.css';

interface CopyStateProps {
  refProp: RefObject<HTMLElement | null>;
  headingTag: 'h1' | 'h2';
  line1: string;
  line2: string;
  paragraph: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  introActive?: boolean;
  hiddenByDefault?: boolean;
  isLast?: boolean;
}

export function CopyState({
  refProp,
  headingTag,
  line1,
  line2,
  paragraph,
  ctaLabel,
  onCtaClick,
  introActive = false,
  hiddenByDefault = false,
  isLast = false,
}: CopyStateProps) {
  const words1 = line1.trim().split(/\s+/);
  const words2 = line2.trim().split(/\s+/);
  const HeadingTag = headingTag;

  return (
    <section
      ref={refProp}
      className={`${styles.block} ${introActive ? styles.intro : ''} ${
        isLast ? styles.blockLast : ''
      }`}
      style={
        hiddenByDefault
          ? { opacity: 0, visibility: 'hidden' }
          : undefined
      }
    >
      <HeadingTag className={styles.headline} aria-label={`${line1} ${line2}`}>
        <span className={`trim sans ${styles.line1}`} aria-hidden="true">
          {words1.map((word, idx) => (
            <Fragment key={`l1-${idx}`}>
              <span
                data-word=""
                className={styles.word}
                style={{ '--i': idx } as CSSProperties}
              >
                {word}
              </span>
              {idx < words1.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </span>
        <span className={`trim serif ${styles.line2}`} aria-hidden="true">
          {words2.map((word, idx) => (
            <Fragment key={`l2-${idx}`}>
              <span
                data-word=""
                className={styles.word}
                style={{ '--i': words1.length + idx } as CSSProperties}
              >
                {word}
              </span>
              {idx < words2.length - 1 ? ' ' : ''}
            </Fragment>
          ))}
        </span>
      </HeadingTag>

      <div data-detail="" className={styles.detail}>
        <p className={styles.paragraph}>{paragraph}</p>
        {ctaLabel && onCtaClick && (
          <button
            type="button"
            className={styles.ctaBtn}
            data-cursor-label="Enter"
            onClick={onCtaClick}
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </section>
  );
}
