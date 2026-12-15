import { useEffect, useState, type ReactNode } from 'react';
import { Link, navigate } from '../../router';
import { ChevronDown, CloseIcon, EqualHousingIcon } from '../Icons';
import { AccountsIcon, CameraIcon, GearIcon, MailIcon, ProfileIcon, TransferSolidIcon } from './icons';
import type { AppUser } from './appData';
import logoColor from '../../assets/bank/logo-color.png';

export type AppTab = 'accounts' | 'transfers' | 'deposits' | 'profile';

/* ------------------------------------------------------------------ Documents (footer links) */
export type AppDoc = { id: string; title: string; body: string[] };

export const APP_DOCS: AppDoc[] = [
  {
    id: 'reconciliation',
    title: 'Statement Reconciliation',
    body: [
      'Statement Reconciliation is a tool inside Digital Banking that helps you compare your records with your monthly account statement.',
      'In this preview, statements and reconciliation tools are demonstration data only.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    body: [
      'Citizens Bank of West Virginia respects your privacy. We collect and use information only as described in our Privacy Notice, and we do not sell your personal information.',
      'You can read the full Privacy Notice on citizenswv.com.',
    ],
  },
  {
    id: 'security',
    title: 'Security Statement',
    body: [
      'We use industry-standard safeguards, including encryption in transit, to protect your information.',
      'Citizens Bank will never ask for your password, PIN or a one-time verification code by phone, text or email. If someone does, hang up and call us directly at 800.797.5790.',
    ],
  },
  {
    id: 'online',
    title: 'Online Disclosure',
    body: [
      'When you use Digital Banking you agree to the Online Banking Agreement and the applicable electronic disclosures.',
      'Message and data rates may apply for mobile services. This preview is a demonstration and does not create a binding agreement.',
    ],
  },
];

/* ------------------------------------------------------------------ Logo */
export const APP_LOGO = logoColor;

/* ------------------------------------------------------------------ Doc sheet */
export function DocSheet({ doc, onClose }: { doc: AppDoc | null; onClose: () => void }) {
  useEffect(() => {
    if (!doc) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc, onClose]);

  if (!doc) return null;

  return (
    <div className="app-doc-layer" onClick={onClose}>
      <div
        className="app-doc-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-doc-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="app-doc-head">
          <h2 id="app-doc-title">{doc.title}</h2>
          <button type="button" className="app-drawer-close" aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        {doc.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Bottom tabs */
const TABS: { key: AppTab; label: string; to: string; icon: ReactNode }[] = [
  { key: 'accounts', label: 'ACCOUNTS', to: '/dashboard/accounts', icon: <AccountsIcon /> },
  { key: 'transfers', label: 'TRANSFERS', to: '/dashboard/transfers', icon: <TransferSolidIcon /> },
  { key: 'deposits', label: 'DEPOSITS', to: '/dashboard/deposits', icon: <CameraIcon /> },
  { key: 'profile', label: 'PROFILE', to: '/dashboard/profile', icon: <ProfileIcon /> },
];

/* ------------------------------------------------------------------ Drawer menu */
type MenuEntry = {
  key: string;
  label: string;
  icon: ReactNode;
  items?: { label: string; to: string }[];
  to?: string;
};

const MENU: MenuEntry[] = [
  {
    key: 'accounts',
    label: 'Accounts',
    icon: <AccountsIcon />,
    items: [
      { label: 'Account Summary', to: '/dashboard' },
      { label: 'All Accounts', to: '/dashboard/accounts' },
    ],
  },
  {
    key: 'transfers',
    label: 'Transfers',
    icon: <TransferSolidIcon />,
    items: [
      { label: 'Make a Transfer', to: '/dashboard/transfers' },
      { label: 'Transfer Activity', to: '/dashboard/transfers/activity' },
    ],
  },
  {
    key: 'deposits',
    label: 'Deposits',
    icon: <CameraIcon />,
    items: [{ label: 'Deposit a Check', to: '/dashboard/deposits' }],
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: <ProfileIcon />,
    items: [{ label: 'Personal Information', to: '/dashboard/profile' }],
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: <GearIcon />,
    items: [
      { label: 'Alerts & Notifications', to: '/dashboard/settings' },
      { label: 'Change Password', to: '/dashboard/settings' },
    ],
  },
  { key: 'messages', label: 'Messages', icon: <MailIcon />, to: '/dashboard/messages' },
];

/* ------------------------------------------------------------------ Shell */
export default function AppShell({
  active,
  unread,
  routePath,
  user,
  children,
}: {
  active: AppTab;
  unread: number;
  routePath: string;
  user: AppUser;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [doc, setDoc] = useState<AppDoc | null>(null);

  useEffect(() => {
    setDrawerOpen(false);
  }, [routePath]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const logout = () => {
    setDrawerOpen(false);
    navigate('/app-login');
  };

  return (
    <div className="app-page">
      <div className="app-frame">
        <header className="app-header">
          <Link to="/dashboard" className="app-logo" aria-label="Citizens Bank of West Virginia — dashboard">
            <img className="app-logo-img" src={logoColor} alt="Citizens Bank of West Virginia" width={700} height={175} />
          </Link>
          <button
            type="button"
            className="app-menu-btn"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="app-drawer"
            onClick={() => {
              setOpenMenu(null);
              setDrawerOpen(true);
            }}
          >
            <span className="app-menu-icon" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="app-menu-dot" />
            </span>
            Menu
          </button>
        </header>

        <div className="app-fdic" role="note">
          <span className="app-fdic-logo" aria-hidden="true">
            FDIC
          </span>
          <span className="app-fdic-text">FDIC-Insured - Backed by the full faith and credit of the U.S. Government</span>
        </div>

        <main className="app-main" id="app-main">
          {children}
        </main>

        <footer className="app-footer">
          <div className="app-footer-links">
            {APP_DOCS.map((item) => (
              <button key={item.id} type="button" className="app-footer-link" onClick={() => setDoc(item)}>
                {item.title}
              </button>
            ))}
          </div>
          <p className="app-footer-service">
            Customer Service: <a href="tel:8007975790">800.797.5790</a>
          </p>
          <p className="app-footer-member">
            Member FDIC. Equal Housing Lender
            <EqualHousingIcon className="app-footer-eho" />
          </p>
        </footer>

        <nav className="app-bottom-nav" aria-label="Primary navigation">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              to={tab.to}
              className={`app-nav-item${active === tab.key ? ' is-active' : ''}`}
              aria-current={active === tab.key ? 'page' : undefined}
            >
              <span className="app-nav-icon" aria-hidden="true">
                {tab.icon}
              </span>
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      {drawerOpen && (
        <div className="app-drawer-layer">
          <button
            type="button"
            className="app-drawer-backdrop"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="app-drawer" id="app-drawer" role="dialog" aria-modal="true" aria-label="Main menu">
            <div className="app-drawer-head">
              <span className="app-avatar" aria-hidden="true">
                {user.initials}
              </span>
              <span className="app-drawer-name">{user.name}</span>
              <button type="button" className="app-drawer-close" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <nav className="app-drawer-nav" aria-label="Menu">
              {MENU.map((item) => {
                if (!item.items) {
                  return (
                    <Link
                      key={item.key}
                      to={item.to ?? '/dashboard'}
                      className="app-menu-row"
                      onClick={() => setDrawerOpen(false)}
                    >
                      <span className="app-menu-row-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="app-menu-row-label">{item.label}</span>
                      {item.key === 'messages' && unread > 0 && (
                        <span className="app-menu-badge" aria-label={`${unread} unread messages`}>
                          {unread}
                        </span>
                      )}
                    </Link>
                  );
                }
                const open = openMenu === item.key;
                return (
                  <div key={item.key} className={`app-menu-group${open ? ' is-open' : ''}`}>
                    <button
                      type="button"
                      className="app-menu-row"
                      aria-expanded={open}
                      aria-controls={`app-menu-${item.key}`}
                      onClick={() => setOpenMenu(open ? null : item.key)}
                    >
                      <span className="app-menu-row-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="app-menu-row-label">{item.label}</span>
                      <ChevronDown className="app-menu-chev" />
                    </button>
                    {open && (
                      <ul className="app-submenu" id={`app-menu-${item.key}`}>
                        {item.items.map((sub) => (
                          <li key={sub.label}>
                            <Link to={sub.to} onClick={() => setDrawerOpen(false)}>
                              {sub.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="app-drawer-foot">
              <button type="button" className="app-logout-btn" onClick={logout}>
                LOG OUT
              </button>
            </div>
          </aside>
        </div>
      )}

      <DocSheet doc={doc} onClose={() => setDoc(null)} />
    </div>
  );
}
