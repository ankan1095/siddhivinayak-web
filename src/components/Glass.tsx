import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import styles from './Glass.module.css';

type GlassElement = 'div' | 'a' | 'button' | 'article' | 'nav' | 'header' | 'span' | 'section';

export type GlassProps<T extends GlassElement = 'div'> = {
  as?: T;
  radius?: 'card' | 'pill';
  tone?: 'neutral' | 'gold' | 'accent';
  interactive?: boolean;
  lite?: boolean;
  children?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithRef<T>, 'as' | 'children' | 'className'>;

export function Glass<T extends GlassElement = 'div'>({
  as,
  radius = 'card',
  tone = 'neutral',
  interactive = false,
  lite = false,
  children,
  className = '',
  ...rest
}: GlassProps<T>) {
  const Tag = (as ?? 'div') as ElementType;

  const classes = [
    styles.glass,
    radius === 'pill' ? styles.radiusPill : styles.radiusCard,
    tone === 'gold' ? styles.toneGold : tone === 'accent' ? styles.toneAccent : '',
    interactive ? styles.interactive : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      className={classes}
      data-glass=""
      {...(lite ? { 'data-lite': '' } : {})}
      {...rest}
    >
      {children}
    </Tag>
  );
}
