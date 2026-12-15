import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

/** Solid icons used by the mobile-banking app screens (Play Store designs). */

export function AccountsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <rect x="2.6" y="4" width="18.8" height="16" rx="2.6" fill="currentColor" />
      <rect x="11.6" y="10.2" width="8" height="6.9" rx="1.4" fill="#ffffff" />
    </svg>
  );
}

export function TransferSolidIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M3.2 8.1h12.4l-2.5-2.7 1.5-1.4 5.2 5.1-5.2 5.1-1.5-1.4 2.5-2.7H3.2z"
        fill="currentColor"
      />
      <path
        d="M20.8 15.9H8.4l2.5 2.7-1.5 1.4L4.2 14.9l5.2-5.1 1.5 1.4-2.5 2.7h12.4z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M9.1 5.2 10.4 3.6h3.2l1.3 1.6H19A2 2 0 0 1 21 7.2v10.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.2a2 2 0 0 1 2-2h4.1Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12.4" r="4.1" fill="#ffffff" />
      <circle cx="12" cy="12.4" r="2.3" fill="currentColor" />
    </svg>
  );
}

export function ProfileIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <circle cx="12" cy="12" r="9.6" fill="currentColor" />
      <circle cx="12" cy="9.4" r="3.2" fill="#ffffff" />
      <path d="M5.7 19.2a7.1 7.1 0 0 1 12.6 0 9.5 9.5 0 0 1-12.6 0Z" fill="#ffffff" />
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M10.2 2.4h3.6l.5 2.4 1.7.9 2.3-.9 1.8 3-1.7 1.7v1.9l1.7 1.7-1.8 3-2.3-.9-1.7.9-.5 2.4h-3.6l-.5-2.4-1.7-.9-2.3.9-1.8-3 1.7-1.7v-1.9L4.9 7.8l1.8-3 2.3.9 1.7-.9.5-2.4Z"
        fill="currentColor"
      />
      <circle cx="12" cy="11.6" r="3.1" fill="#ffffff" />
      <circle cx="12" cy="11.6" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path
        d="M3.2 5.4h17.6a1.2 1.2 0 0 1 1.2 1.2v10.8a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 17.4V6.6a1.2 1.2 0 0 1 1.2-1.2Z"
        fill="currentColor"
      />
      <path
        d="m3.6 7.2 8.4 6.2 8.4-6.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PersonAddIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <circle cx="9.4" cy="8" r="3.8" fill="currentColor" />
      <path d="M2.6 19.8a6.9 6.9 0 0 1 13.6 0Z" fill="currentColor" />
      <path d="M18.6 7.6v6.2M15.5 10.7h6.2" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function FingerprintIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
        <path d="M12 4.2c-3.5 0-6.1 2.5-6.1 5.8 0 3 .4 5.8 1.3 8.2" />
        <path d="M12 7.2c-1.8 0-3.1 1.3-3.1 3 0 3 .5 5.4 1.5 7.5" />
        <path d="M12 10.2c0 3-.6 5.6-1.9 8.4" />
        <path d="M15.1 7.7c1.3.9 2.1 2.2 2.1 3.8 0 2.4-.4 4.6-1.1 6.7" />
        <path d="M12 4.2c3.6 0 6.5 2.7 6.5 6.5 0 2.6-.3 5-1 7.3" />
        <path d="M9.2 12.8c.2 2.2.7 4.2 1.4 6" />
      </g>
    </svg>
  );
}


export function ChevronUpIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <path d="m4.5 15 7.5-7.5L19.5 15" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Hamburger icon used in the app's bottom Menu button. */
export function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
      <rect x="3" y="5.6" width="18" height="2.4" rx="1" fill="currentColor" />
      <rect x="3" y="10.8" width="18" height="2.4" rx="1" fill="currentColor" />
      <rect x="3" y="16" width="18" height="2.4" rx="1" fill="currentColor" />
    </svg>
  );
}
