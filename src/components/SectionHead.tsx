import { useRef } from 'react';
import { useWordReveal } from '../lib/reveal';
import styles from './SectionHead.module.css';

interface SectionHeadProps {
  eyebrow?: string;
  heading: string;
  italicPart?: string;
  subline?: string;
  align?: 'left' | 'center';
}

export function SectionHead({
  eyebrow,
  heading,
  italicPart,
  subline,
  align = 'left',
}: SectionHeadProps) {
  const h2Ref = useRef<HTMLHeadingElement>(null);
  useWordReveal(h2Ref);

  return (
    <div className={`${styles.head} ${align === 'center' ? styles.centred : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 ref={h2Ref} className="h2">
        {heading}
        {italicPart && (
          <>
            {' '}
            <span className="h2-italic">{italicPart}</span>
          </>
        )}
      </h2>
      {subline && <p className={styles.subline}>{subline}</p>}
    </div>
  );
}
