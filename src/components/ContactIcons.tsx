import type { SVGProps } from 'react';
import styles from './ContactIcons.module.css';

export function PhoneCallIcon({ size = 22 }: { size?: number }) {
  return (
    <span className={`${styles.iconWrap} ${styles.phoneColor}`} aria-hidden="true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className={styles.phoneWave1} d="M13 2a9 9 0 0 1 9 9" />
        <path className={styles.phoneWave2} d="M13 6a5 5 0 0 1 5 5" />
        <path
          className={styles.phoneHandset}
          d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
        />
      </svg>
    </span>
  );
}

export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <span className={`${styles.iconWrap} ${styles.whatsappColor}`} aria-hidden="true">
      <svg
        className={styles.waBubble}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
      </svg>
    </span>
  );
}

export function EmailMultipleIcon({
  size = 22,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <span className={`${styles.iconWrap} ${styles.emailColor}`} aria-hidden="true">
      <svg
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        {...props}
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        >
          <path
            strokeDasharray="66"
            d="M6 5h16c0.55 0 1 0.45 1 1v12c0 0.55 -0.45 1 -1 1h-16c-0.55 0 -1 -0.45 -1 -1v-12c0 -0.55 0.45 -1 1 -1Z"
          >
            <animate
              fill="freeze"
              attributeName="stroke-dashoffset"
              dur="0.6s"
              values="66;0"
            />
          </path>
          <path
            strokeDasharray="34"
            strokeDashoffset="34"
            d="M19 23h-17c-0.55 0 -1 -0.45 -1 -1v-13"
          >
            <animate
              fill="freeze"
              attributeName="stroke-dashoffset"
              begin="0.3s"
              dur="0.3s"
              to="0"
            />
          </path>
          <path
            strokeDasharray="24"
            strokeDashoffset="24"
            d="M5 6.5l9 5.5l9 -5.5"
          >
            <animate
              fill="freeze"
              attributeName="stroke-dashoffset"
              begin="0.6s"
              dur="0.3s"
              to="0"
            />
          </path>
        </g>
      </svg>
    </span>
  );
}

export function LocationPinIcon({ size = 22 }: { size?: number }) {
  return (
    <span className={`${styles.iconWrap} ${styles.locationColor}`} aria-hidden="true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle className={styles.pinRing} cx="12" cy="19" r="3" opacity="0.5" />
        <g className={styles.pinDrop}>
          <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
          <circle cx="12" cy="10" r="3" />
        </g>
      </svg>
    </span>
  );
}
