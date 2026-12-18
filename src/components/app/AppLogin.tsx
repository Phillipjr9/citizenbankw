import { useState, type FormEvent } from 'react';
import { Link, navigate } from '../../router';
import { EqualHousingIcon, InfoIcon, LocationIcon } from '../../components/Icons';
import { APP_DOCS, DocSheet, type AppDoc } from './AppShell';
import logoWhite from '../../assets/bank/logo-white.png';

/**
 * Real mobile-app sign-in screen (Play Store reference r1 / r5):
 * full-bleed navy, centred white logo lock-up, three stacked white fields with
 * centred uppercase placeholders, outlined SIGN IN, Remember Username pill,
 * divider, Sign Up / Forgot Password / Forgot Username, and the grey round
 * info + location buttons with Privacy Policy, Member FDIC and Equal Housing.
 */
export default function AppLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [doc, setDoc] = useState<AppDoc | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your Username and Password to sign in.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Sign-in could not be completed.');
      if (result.admin) { navigate('/admin'); return; }
      if (!result.user) throw new Error('No customer account was returned.');
      navigate('/app/dashboard');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
      setPassword('');
    }
  };

  const privacy = APP_DOCS.find((item) => item.id === 'privacy');

  return (
    <div className="rlogin">
      <form className="rlogin-body" onSubmit={submit} noValidate>
        <Link to="/" className="rlogin-logo" aria-label="Citizens Bank of West Virginia — home">
          <img src={logoWhite} alt="Citizens Bank of West Virginia" width={700} height={500} />
        </Link>

        <div className="rlogin-fields">
          <label className="rlogin-sr" htmlFor="rl-user">
            Username
          </label>
          <input
            id="rl-user"
            className="rlogin-field"
            type="text"
            placeholder="USERNAME"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />

          <div className="rlogin-pass">
            <label className="rlogin-sr" htmlFor="rl-pass">
              Password
            </label>
            <input
              id="rl-pass"
              className="rlogin-field"
              type={showPassword ? 'text' : 'password'}
              placeholder="PASSWORD"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="rlogin-eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M2.6 12S6.3 5.6 12 5.6 21.4 12 21.4 12 17.7 18.4 12 18.4 2.6 12 2.6 12Z"
                  fill="none"
                  stroke="#9aa3ad"
                  strokeWidth="1.7"
                />
                <circle cx="12" cy="12" r="3.1" fill="none" stroke="#9aa3ad" strokeWidth="1.7" />
                {showPassword && (
                  <path d="M4.4 19.2 19.6 4.4" fill="none" stroke="#9aa3ad" strokeWidth="1.7" strokeLinecap="round" />
                )}
              </svg>
            </button>
          </div>

          <button type="submit" className="rlogin-signin" disabled={loading} aria-busy={loading}>
            {loading ? <><span className="rlogin-loading-spinner" aria-hidden="true" />SIGNING IN…</> : 'SIGN IN'}
          </button>
        </div>

        {error && (
          <p className="rlogin-error" role="alert">
            {error}
          </p>
        )}
        <div className="rlogin-remember">
          <span id="rl-remember-label">Remember Username</span>
          <button
            type="button"
            role="switch"
            aria-checked={remember}
            aria-labelledby="rl-remember-label"
            className={`rlogin-switch${remember ? ' is-on' : ''}`}
            onClick={() => setRemember((value) => !value)}
          >
            <span className="rlogin-switch-knob" />
          </button>
        </div>

        <hr className="rlogin-rule" />

        <nav className="rlogin-links" aria-label="Account help">
          <Link to="/signup">Sign Up</Link>
          <Link to="/forgot-password">Forgot Password</Link>
          <Link to="/forgot-username">Forgot Username</Link>
        </nav>
      </form>

      <div className="rlogin-foot">
        <div className="rlogin-rounds">
          <button type="button" className="rlogin-round" onClick={() => navigate('/contact')} aria-label="Contact information">
            <InfoIcon />
          </button>
          <button type="button" className="rlogin-round" onClick={() => navigate('/locations')} aria-label="Find locations">
            <LocationIcon />
          </button>
        </div>
        <div className="rlogin-legal">
          <button type="button" className="rlogin-privacy" onClick={() => setDoc(privacy ?? null)}>
            Privacy Policy
          </button>
          <span className="rlogin-fdic" aria-hidden="true">
            Member
            <br />
            FDIC
          </span>
          <EqualHousingIcon className="rlogin-eho" />
        </div>
      </div>

      <DocSheet doc={doc} onClose={() => setDoc(null)} />
    </div>
  );
}
