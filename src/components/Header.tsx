import { useEffect, useMemo, useRef, useState } from 'react';
import { NAV, SEARCH_INDEX } from '../data';
import { BANKING_DIVISIONS } from '../data/bankingCatalog';
import { Link, categoryRouteForLabel, internalRouteFor, navigate, useHashRoute } from '../router';
import { ChevronDown, CloseIcon, FdicMark, LockIcon, MenuIcon, SearchIcon } from './Icons';
import logo from '../assets/img/logo.png';

const MOBILE_MENU_ID = 'mobile-site-menu';
const SEARCH_INPUT_ID = 'site-search-input';
const SWITCH_TO_DESKTOP = 1200;

const POPULAR_SEARCHES = [
  { label: 'CHECKING', to: '/checking', group: 'PERSONAL' },
  { label: 'SAVINGS, CDs & IRAs', to: '/savings', group: 'PERSONAL' },
  { label: 'HOME LOANS', to: '/home-loans', group: 'MORTGAGES' },
  { label: 'TREASURY MANAGEMENT', to: '/treasury', group: 'BUSINESS' },
  { label: 'LOCATIONS & HOURS', to: '/locations', group: 'ABOUT US' },
  { label: 'FINANCIAL CALCULATORS', to: '/calculators', group: 'RESOURCES' },
];

function FdicNotice({ className }: { className: string }) {
  return (
    <a className={className} href="https://www.fdic.gov/" target="_blank" rel="noopener noreferrer">
      <FdicMark className="fdic-mark" />
      <p className="fdic-copy">
        <strong>FDIC-Insured</strong> - Backed by the full faith and credit of the U.S. Government
      </p>
    </a>
  );
}

export default function Header() {
  const route = useHashRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [openTop, setOpenTop] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const loginRef = useRef<HTMLDivElement>(null);

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentSlug = route.segments[0] ?? '';

  /* Determine which top-level navbar category owns the current route */
  const activeCategoryLabel = useMemo(() => {
    if (!currentSlug) return null;
    for (const div of BANKING_DIVISIONS) {
      if (div.id === currentSlug || div.items.some((it) => it.pageSlug === currentSlug)) {
        return div.label;
      }
    }
    return null;
  }, [currentSlug]);

  /* Lock page scroll and move focus while the mobile menu is open */
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [menuOpen]);

  /* Close the mobile menu if the viewport becomes desktop sized */
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${SWITCH_TO_DESKTOP}px)`);
    const onChange = () => {
      if (mq.matches) setMenuOpen(false);
    };
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  /* Escape closes any open layer */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (menuOpen) {
        setMenuOpen(false);
        window.requestAnimationFrame(() => menuBtnRef.current?.focus());
      }
      setOpenGroup(null);
      setOpenTop(null);
      setSearchOpen(false);
      setLoginOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  /* Dismiss the desktop dropdowns and login panel on an outside click */
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current && !navRef.current.contains(target)) setOpenTop(null);
      if (loginRef.current && !loginRef.current.contains(target)) setLoginOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  /* Close dropdowns/overlays when the route changes */
  useEffect(() => {
    setLoginOpen(false);
    setOpenTop(null);
    setSearchOpen(false);
  }, [route.path]);

  /* Focus the search field when the panel opens */
  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  const closeMenu = (returnFocus = true) => {
    setMenuOpen(false);
    if (returnFocus) window.requestAnimationFrame(() => menuBtnRef.current?.focus());
  };

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const nodes = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])'),
    ).filter((node) => node.offsetParent !== null);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const results = useMemo(() => {
    if (normalizedQuery.length < 2) return [];
    return SEARCH_INDEX.filter(
      (item) =>
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.group.toLowerCase().includes(normalizedQuery),
    ).slice(0, 10);
  }, [normalizedQuery]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAsked(true);
    if (results.length > 0) {
      const target = internalRouteFor(results[0].href);
      if (target) {
        setSearchOpen(false);
        navigate(target);
      }
    }
  };

  const openSearch = () => {
    setSearchOpen((prev) => !prev);
    setAsked(false);
    setMenuOpen(false);
    setLoginOpen(false);
  };

  const submitLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loginLoading) return;
    const form = event.currentTarget;
    const username = (form.elements.namedItem('username') as HTMLInputElement | null)?.value.trim() ?? '';
    const password = (form.elements.namedItem('password') as HTMLInputElement | null)?.value ?? '';
    if (!username || !password) {
      setLoginError('Enter your Username and Password to sign in.');
      return;
    }
    setLoginError(null);
    setLoginLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Sign-in could not be completed.');
      if (!result.admin && !result.user) throw new Error('No account was returned. Please try again.');
      setLoginOpen(false);
      navigate(result.admin ? '/admin' : '/dashboard');
    } catch (cause) {
      setLoginError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <header className="site-header">
      <div className="header-top">
        <div className="header-brand">
          <Link to="/" className="brand-logo" aria-label="Citizens Bank of West Virginia — home">
            <img src={logo} alt="Citizens Bank of West Virginia" width={435} height={104} />
          </Link>
          <FdicNotice className="header-fdic" />
        </div>

        <button
          type="button"
          className="menu-toggle"
          ref={menuBtnRef}
          aria-expanded={menuOpen}
          aria-controls={MOBILE_MENU_ID}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <MenuIcon />
          Menu
        </button>

        <div className="header-nav">
          <div className="mini-nav">
            <Link to="/make-a-payment" className={currentSlug === 'make-a-payment' ? 'is-active-mini' : undefined}>
              Make a Payment
            </Link>
            <Link to="/contact" className={currentSlug === 'contact' ? 'is-active-mini' : undefined}>
              Contact
            </Link>
            <button
              type="button"
              className="linklike mini-login"
              aria-expanded={searchOpen}
              onClick={openSearch}
            >
              Search
            </button>
            <div className="login-wrap" ref={loginRef}>
              <button
                type="button"
                className="login-btn"
                aria-expanded={loginOpen}
                aria-controls="header-login-panel"
                aria-haspopup="true"
                onClick={() => {
                  setLoginOpen((value) => !value);
                  setLoginError(null);
                  setSearchOpen(false);
                }}
              >
                Login
              </button>
              {loginOpen && (
                <div className="account-panel" id="header-login-panel">
                  <h2>Online Banking Login</h2>
                  <p>Access your accounts securely.</p>
                  <form onSubmit={submitLogin} noValidate>
                    <label htmlFor="login-username">Username</label>
                    <input
                      id="login-username"
                      name="username"
                      type="text"
                      placeholder="Username"
                      autoComplete="username"
                      autoCapitalize="none"
                    />
                    <label htmlFor="login-password">Password</label>
                    <input
                      id="login-password"
                      name="password"
                      type="password"
                      placeholder="Password"
                      autoComplete="current-password"
                    />
                    <button type="submit" className="signin" disabled={loginLoading} aria-busy={loginLoading}>
                      {loginLoading ? <><span className="header-login-spinner" aria-hidden="true" />Signing in…</> : <><LockIcon style={{ width: 15, height: 15, verticalAlign: '-2px', marginRight: 6 }} />Sign In</>}
                    </button>
                    {loginError && (
                      <p className="account-note" role="alert">
                        {loginError}
                      </p>
                    )}
                    <div className="account-links">
                      <Link to="/forgot-username">Forgot Username</Link>
                      <Link to="/signup">Sign Up</Link>
                    </div>
                  </form>
                  <div className="account-foot">
                    <a href="https://client.adviceworks.net/" target="_blank" rel="noopener noreferrer">
                      Online Investment
                    </a>
                    <a
                      href="https://citizenswv.com/?quilo-mode=fullscreen&quilo-skip-microsite=1"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Quilo
                    </a>
                    <Link to="/credit-cards">Credit Cards</Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          <nav className="primary-nav" aria-label="Primary" ref={navRef}>
            <ul>
              {NAV.map((group, index) => {
                const submenuId = `submenu-${index}`;
                const isOpen = openTop === group.label;
                const catRoute = categoryRouteForLabel(group.label);
                const isActiveCat = activeCategoryLabel === group.label;
                return (
                  <li
                    key={group.label}
                    className={`has-sub${index < 4 ? ' has-sub--left' : ''}${isOpen ? ' is-open' : ''}${
                      isActiveCat ? ' is-active-cat' : ''
                    }`}
                  >
                    <div className="nav-top-item">
                      <Link
                        to={catRoute}
                        className="nav-top-btn"
                        aria-current={route.path === catRoute ? 'page' : undefined}
                        onClick={() => setOpenTop(null)}
                      >
                        {group.label}
                      </Link>
                      <button
                        type="button"
                        className="nav-caret-btn"
                        aria-label={`${group.label} submenu`}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-controls={submenuId}
                        onClick={() => setOpenTop((current) => (current === group.label ? null : group.label))}
                      >
                        <ChevronDown />
                      </button>
                    </div>
                    <ul className="submenu" id={submenuId}>
                      {group.items.map((item) => {
                        const internal = internalRouteFor(item.href);
                        const isItemActive = internal !== null && route.path === internal;
                        return (
                          <li key={item.label}>
                            {internal ? (
                              <Link
                                to={internal}
                                className={isItemActive ? 'is-active-sub' : undefined}
                                aria-current={isItemActive ? 'page' : undefined}
                                onClick={() => setOpenTop(null)}
                              >
                                {item.label}
                              </Link>
                            ) : (
                              <a href={item.href}>{item.label}</a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>

      <FdicNotice className="fdic-mobile" />

      {searchOpen && (
        <div className="search-panel">
          <div className="search-panel-inner">
            <form className="search-row" role="search" onSubmit={handleSearchSubmit}>
              <label className="sr-only" htmlFor={SEARCH_INPUT_ID}>
                Search Citizens Bank of West Virginia
              </label>
              <input
                id={SEARCH_INPUT_ID}
                ref={searchInputRef}
                type="search"
                placeholder="Enter Search (e.g. checking, treasury, home loans, locations)…"
                value={query}
                autoComplete="off"
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
                onChange={(event) => {
                  setQuery(event.target.value);
                  setAsked(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setAsked(true);
                }}
              />
              <button type="submit" className="search-submit">
                <SearchIcon style={{ width: 18, height: 18 }} />
                Submit
              </button>
              <button
                type="button"
                className="search-close"
                onClick={() => setSearchOpen(false)}
                aria-label="Click to close search"
              >
                <CloseIcon />
              </button>
            </form>
            <div aria-live="polite">
              {normalizedQuery.length >= 2 ? (
                results.length > 0 ? (
                  <div className="search-results">
                    {results.map((item) => {
                      const internal = internalRouteFor(item.href);
                      const key = `${item.group}-${item.label}-${item.href}`;
                      return internal ? (
                        <Link key={key} to={internal} onClick={() => setSearchOpen(false)}>
                          <span className="r-label">{item.label}</span>
                          <span className="r-group">{item.group}</span>
                        </Link>
                      ) : (
                        <a key={key} href={item.href}>
                          <span className="r-label">{item.label}</span>
                          <span className="r-group">{item.group}</span>
                        </a>
                      );
                    })}
                  </div>
                ) : (
                  <p className="search-hint">
                    No matches for “{trimmedQuery}”. Try “checking”, “treasury”, “home loans”, or “locations”.
                  </p>
                )
              ) : asked ? (
                <p className="search-hint">
                  Type at least two characters — try “checking”, “locations” or “contact”.
                </p>
              ) : (
                <div className="search-popular">
                  <p className="search-hint">Popular pages:</p>
                  <div className="search-popular-chips">
                    {POPULAR_SEARCHES.map((p) => (
                      <Link key={p.to} to={p.to} onClick={() => setSearchOpen(false)}>
                        {p.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {menuOpen && (
        <div
          className="mobile-menu"
          id={MOBILE_MENU_ID}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          ref={dialogRef}
          onKeyDown={trapFocus}
        >
          <div className="mm-head">
            <Link to="/" onClick={() => closeMenu(false)} aria-label="Citizens Bank of West Virginia — home">
              <img src={logo} alt="Citizens Bank of West Virginia" width={435} height={104} />
            </Link>
            <button type="button" className="mm-close" ref={closeBtnRef} onClick={() => closeMenu()}>
              Close Menu
              <CloseIcon />
            </button>
          </div>
          <div className="mm-body">
            {NAV.map((group, index) => {
              const expanded = openGroup === group.label;
              const catRoute = categoryRouteForLabel(group.label);
              return (
                <div key={group.label}>
                  <button
                    type="button"
                    className="mm-top"
                    aria-expanded={expanded}
                    aria-controls={`mm-sub-${index}`}
                    onClick={() => setOpenGroup(expanded ? null : group.label)}
                  >
                    {group.label}
                    <ChevronDown />
                  </button>
                  {expanded && (
                    <div className="mm-sub" id={`mm-sub-${index}`}>
                      <Link to={catRoute} onClick={() => setMenuOpen(false)}>
                        {group.label} OVERVIEW
                      </Link>
                      {group.items.map((item) => {
                        const internal = internalRouteFor(item.href);
                        return internal ? (
                          <Link key={item.label} to={internal} onClick={() => setMenuOpen(false)}>
                            {item.label}
                          </Link>
                        ) : (
                          <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
                            {item.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="mm-extra">
              <Link to="/contact" onClick={() => setMenuOpen(false)}>
                Contact
              </Link>
              <a
                href="https://citizenswv.csinufund.com/home/newUser"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
              >
                Open An Account
              </a>
              <Link to="/make-a-payment" onClick={() => setMenuOpen(false)}>
                Make a Payment
              </Link>
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link>
              <button type="button" className="linklike" onClick={openSearch}>
                Search
              </button>
            </div>
            <FdicNotice className="mm-note" />
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {results.length > 0 && searchOpen ? `${results.length} search results available.` : ''}
      </p>
    </header>
  );
}
