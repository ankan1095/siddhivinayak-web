import type { ReactNode } from 'react';
import { Glass } from './Glass';
import { usePageTransition } from '../lib/navigation';
import styles from './GlassButton.module.css';

interface BaseProps {
  variant?: 'primary' | 'ghost';
  arrow?: 'right' | 'external' | 'down' | 'none';
  compact?: boolean;
  lite?: boolean;
  cursorLabel?: string;
  className?: string;
  children: ReactNode;
}

interface LinkToProps extends BaseProps {
  to: string;
  href?: never;
  onClick?: () => void;
  external?: false;
  disabled?: never;
}

interface HrefProps extends BaseProps {
  href: string;
  to?: never;
  external?: boolean;
  onClick?: () => void;
  disabled?: never;
}

interface ButtonProps extends BaseProps {
  to?: never;
  href?: never;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
}

export type GlassButtonProps = LinkToProps | HrefProps | ButtonProps;

function ArrowIcon({ kind }: { kind: 'right' | 'external' | 'down' }) {
  if (kind === 'external') {
    return (
      <svg
        className={`${styles.icon} ${styles.iconExternal}`}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'down') {
    return (
      <svg
        className={`${styles.icon} ${styles.iconDown}`}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 3.5V12.5M8 12.5L4 8.5M8 12.5L12 8.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      className={`${styles.icon} ${styles.iconRight}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GlassButton(props: GlassButtonProps) {
  const { navigateWithTransition } = usePageTransition();
  const {
    variant = 'ghost',
    arrow = 'none',
    compact = false,
    lite = false,
    cursorLabel,
    className = '',
    children,
  } = props;

  const tone = variant === 'primary' ? 'accent' : 'neutral';
  const classes = [styles.btn, compact ? styles.compact : '', className]
    .filter(Boolean)
    .join(' ');

  if ('to' in props && props.to !== undefined) {
    const { to, onClick } = props;
    return (
      <Glass
        as="a"
        href={to}
        radius="pill"
        tone={tone}
        interactive
        lite={lite}
        className={classes}
        data-magnetic=""
        {...(cursorLabel ? { 'data-cursor-label': cursorLabel } : {})}
        onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return;
          }
          e.preventDefault();
          onClick?.();
          navigateWithTransition(to);
        }}
      >
        <span>{children}</span>
        {arrow !== 'none' && <ArrowIcon kind={arrow} />}
      </Glass>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const { href, external = false, onClick } = props;
    const resolvedArrow = arrow === 'none' && external ? 'external' : arrow;
    return (
      <Glass
        as="a"
        href={href}
        radius="pill"
        tone={tone}
        interactive
        lite={lite}
        className={classes}
        data-magnetic=""
        {...(cursorLabel ? { 'data-cursor-label': cursorLabel } : {})}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={onClick}
      >
        <span>
          {children}
          {external && <span className="sr-only"> (opens in a new tab)</span>}
        </span>
        {resolvedArrow !== 'none' && <ArrowIcon kind={resolvedArrow} />}
      </Glass>
    );
  }

  const { onClick, type = 'button', disabled = false, ariaLabel } = props;

  if (disabled) {
    return (
      <Glass
        as="span"
        radius="pill"
        tone={tone}
        lite={lite}
        className={`${classes} ${styles.staticPill}`}
        aria-disabled="true"
      >
        <span>{children}</span>
      </Glass>
    );
  }

  return (
    <Glass
      as="button"
      type={type}
      radius="pill"
      tone={tone}
      interactive
      lite={lite}
      className={classes}
      data-magnetic=""
      aria-label={ariaLabel}
      {...(cursorLabel ? { 'data-cursor-label': cursorLabel } : {})}
      onClick={onClick}
    >
      <span>{children}</span>
      {arrow !== 'none' && <ArrowIcon kind={arrow} />}
    </Glass>
  );
}
