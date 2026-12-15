import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
  ...props,
});

export function ChevronLeft(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M15 4.5 7.5 12 15 19.5" />
    </svg>
  );
}
export function ChevronRight(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 4.5 16.5 12 9 19.5" />
    </svg>
  );
}
export function ChevronDown(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 3, ...props })}>
      <path d="m4.5 8.5 7.5 7.5 7.5-7.5" />
    </svg>
  );
}
export function ChevronRightSmall(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 3.2, ...props })}>
      <path d="M9 4.5 16.5 12 9 19.5" />
    </svg>
  );
}
export function CloseIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2.2, ...props })}>
      <path d="M5 5l14 14M19 5 5 19" />
    </svg>
  );
}
export function MenuIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2.2, ...props })}>
      <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
    </svg>
  );
}
export function SearchIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2, ...props })}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M7 4.5v15l12-7.5z" />
    </svg>
  );
}
export function PauseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <rect x="6.5" y="4.5" width="3.8" height="15" rx="0.8" />
      <rect x="13.7" y="4.5" width="3.8" height="15" rx="0.8" />
    </svg>
  );
}
export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M14.2 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.5 1.6-1.5h1.6V3.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H8.3v3.2H11V21z" />
    </svg>
  );
}
export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden focusable="false" {...props}>
      <rect x="3.3" y="3.3" width="17.4" height="17.4" rx="4.6" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function LinkedInIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" {...props}>
      <path d="M4.9 3.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3.2 8.7h3.4V21H3.2zM9.1 8.7h3.3v1.7h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.3 4.3 5.3V21h-3.4v-6.3c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21H9.1z" />
    </svg>
  );
}

export function AccountIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 15h4" />
    </svg>
  );
}
export function TransferIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5" />
    </svg>
  );
}
export function LocationIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21z" />
      <circle cx="12" cy="10.6" r="2.3" />
    </svg>
  );
}
export function MessageIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M4 5h16v11H9l-5 4z" />
    </svg>
  );
}
export function BellIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z" />
      <path d="M10 21a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}
export function ReportIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M5 20V10M12 20V4M19 20v-7" />
    </svg>
  );
}
export function DocumentIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v4h4" />
      <path d="M10 12h5M10 16h5" />
    </svg>
  );
}
export function LogoutIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M14 4H6v16h8" />
      <path d="M10 12h10M17 8.5 20.5 12 17 15.5" />
    </svg>
  );
}
export function DownloadIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M12 4v11M7.5 11 12 15.5 16.5 11" />
      <path d="M4 19h16" />
    </svg>
  );
}
export function RefreshIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 3v4h-4" />
    </svg>
  );
}
export function PhoneIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
    </svg>
  );
}
export function GlobeIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5s1.2-6.2 3.6-8.5z" />
    </svg>
  );
}
export function EyeIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
export function LockIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}
export function UserIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.9, ...props })}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}
export function CheckIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2.4, ...props })}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}
export function InfoIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2, ...props })}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <circle cx="12" cy="7.8" r="0.6" fill="currentColor" />
    </svg>
  );
}
export function AlertIcon(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 2, ...props })}>
      <path d="M12 3.5 2.8 19.5h18.4z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17" r="0.6" fill="currentColor" />
    </svg>
  );
}
export function EqualHousingIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden focusable="false" {...props}>
      <path d="M6 22 24 7l18 15" />
      <path d="M11 20v18h26V20" />
      <path d="M17 28h14M17 33h14" />
    </svg>
  );
}

/** FDIC mark used alongside the header notice. */
export function FdicMark(props: IconProps) {
  return (
    <svg viewBox="0 0 86 50" aria-hidden focusable="false" {...props}>
      <rect x="0" y="0" width="86" height="50" rx="3" fill="#08205C" />
      <text x="43" y="29" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontSize="21" fontWeight="700" fill="#fff" letterSpacing="-0.5">
        FDIC
      </text>
      <rect x="0" y="37" width="86" height="5" fill="#fff" />
    </svg>
  );
}
