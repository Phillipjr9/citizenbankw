import { useEffect, useState, type ReactNode } from 'react';
import { Link, navigate } from '../../router';
import { MenuIcon } from './icons';
import logoColor from '../../assets/bank/logo-color.png';

type CsiShellProps = {
  activeKey: string;
  unread?: number;
  customerName?: string;
  customerInitials?: string;
  children: ReactNode;
};

const CORE_LINKS = [
  { key: 'overview', label: 'View Accounts', to: '/dashboard', icon: '▦' },
  { key: 'transfers', label: 'Move Money', to: '/dashboard/transfers', icon: '⇄' },
  { key: 'locations', label: 'Find Locations', to: '/dashboard/locations', icon: '◉' },
  { key: 'messages', label: 'Messages', to: '/dashboard/messages', icon: '✉' },
  { key: 'settings', label: 'Manage Alerts', to: '/dashboard/settings', icon: '◍' },
  { key: 'reports', label: 'Reports', to: '/dashboard/reports', icon: '◪' },
  { key: 'documents', label: 'Documents', to: '/dashboard/documents', icon: '▤' },
];

export default function CsiShell({ activeKey, unread = 0, customerName = 'Customer', customerInitials = 'C', children }: CsiShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const renderNavList = (closeOnClick: boolean) => (
    <nav className="csi-nav" aria-label="Digital Banking Navigation">
      {CORE_LINKS.map((item) => {
        const isCurrent = activeKey === item.key;
        return (
          <Link
            key={item.key}
            to={item.to}
            className={`csi-nav-row${isCurrent ? ' is-active' : ''}`}
            onClick={() => closeOnClick && setMenuOpen(false)}
          >
            <span className="csi-nav-ico" aria-hidden="true">
              {item.icon}
            </span>
            <span className="csi-nav-lbl">{item.label}</span>
            {item.key === 'messages' && unread > 0 && <span className="csi-badge">{unread}</span>}
          </Link>
        );
      })}

      <Link
        to="/app-login"
        className="csi-nav-row csi-nav-logout"
        onClick={(event) => {
          event.preventDefault();
          if (closeOnClick) setMenuOpen(false);
          void fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).finally(() => navigate('/app-login'));
        }}
      >
        <span className="csi-nav-ico" aria-hidden="true">
          ⎋
        </span>
        <span className="csi-nav-lbl">Log Out</span>
      </Link>
    </nav>
  );

  return (
    <div className="csi-layout">
      {/* Desktop CSI Sidebar (matches r6.jpg) */}
      <aside className="csi-sidebar" aria-label="Sidebar navigation">
        <div className="csi-user-box">
          <span className="rdash-avatar" aria-hidden="true">
            {customerInitials}
          </span>
          <div className="rdash-drawer-user">
            <strong>{customerName}</strong>
            <button type="button" onClick={() => navigate('/dashboard/profile')}>
              ⚙ Manage Profile
            </button>
          </div>
        </div>
        {renderNavList(false)}
      </aside>

      {/* Main Column */}
      <div className="csi-main">
        <header className="rdash-appbar csi-topbar">
          <Link to="/" aria-label="Citizens Bank of West Virginia — Home">
            <img className="rdash-logo" src={logoColor} alt="Citizens Bank of West Virginia" width={700} height={175} />
          </Link>
        </header>

        <div className="csi-content">
          <div className="csi-preview-disclosure" role="note">
            <strong>Account information notice.</strong> This application is not connected to Citizens Bank’s core banking or payment networks. Account data and actions are stored in this application only and do not represent verified balances or completed bank transactions.
          </div>
          {children}
        </div>

        {/* Mobile Bottom Bar (matches r2.jpg) */}
        <nav className="rnav csi-mobile-bottom" aria-label="Mobile quick navigation">
          <button type="button" className="rnav-item" onClick={() => setMenuOpen(true)}>
            <MenuIcon className="rnav-ico" />
            Menu
          </button>
          <button
            type="button"
            className={`rnav-item${activeKey === 'transfers' ? ' is-active' : ''}`}
            onClick={() => navigate('/dashboard/transfers')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="rnav-ico">
              <path d="M4 9h11l-2.6-2.9L14 4.8l5.4 5.1L14 15l-1.6-1.3L15 11H4z" fill="currentColor" />
              <path d="M20 15H9l2.6 2.9L10 19.2 4.6 14.1 10 9.2l1.6 1.3L9 13h11z" fill="currentColor" />
            </svg>
            Transfers
          </button>
          <button
            type="button"
            className={`rnav-item${activeKey === 'locations' ? ' is-active' : ''}`}
            onClick={() => navigate('/dashboard/locations')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="rnav-ico">
              <path
                d="M12 3.4a6.2 6.2 0 0 0-6.2 6.2c0 4.4 5 8.6 5.9 10.3.1.2.4.2.5 0 .9-1.7 6-5.9 6-10.3A6.2 6.2 0 0 0 12 3.4Z"
                fill="currentColor"
              />
              <circle cx="12" cy="9.6" r="2.6" fill="#16396f" />
            </svg>
            Locations
          </button>
          <button
            type="button"
            className={`rnav-item${activeKey === 'profile' ? ' is-active' : ''}`}
            onClick={() => navigate('/dashboard/profile')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="rnav-ico">
              <circle cx="12" cy="12" r="9.4" fill="currentColor" />
              <circle cx="12" cy="9.6" r="3" fill="#16396f" />
              <path d="M6.2 18.6a7 7 0 0 1 11.6 0 9.4 9.4 0 0 1-11.6 0Z" fill="#16396f" />
            </svg>
            Profile
          </button>
        </nav>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {menuOpen && (
        <div className="rdash-drawer-layer">
          <button
            type="button"
            className="rdash-drawer-backdrop"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
          />
          <aside className="rdash-drawer" role="dialog" aria-modal="true" aria-label="Main menu">
            <div className="rdash-drawer-head">
              <span className="rdash-avatar" aria-hidden="true">
                {customerInitials}
              </span>
              <span className="rdash-drawer-user">
                <strong>{customerName}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/dashboard/profile');
                  }}
                >
                  ⚙ Manage Profile
                </button>
              </span>
              <button type="button" className="rdash-drawer-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                ✕
              </button>
            </div>
            <div className="csi-drawer-scroll">{renderNavList(true)}</div>
          </aside>
        </div>
      )}
    </div>
  );
}
