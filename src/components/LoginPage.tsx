import { useState, type FormEvent } from 'react';
import { Link, navigate } from '../router';
import { AlertIcon, EqualHousingIcon, FdicMark, InfoIcon, LocationIcon } from './Icons';
import { FRAUD_ALERT_TEXT } from '../data';
import logoWhite from '../assets/bank/logo-white.png';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = username.trim().length > 0 && password.length > 0 && !loading;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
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
      navigate('/dashboard');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
      setPassword('');
    }
  };

  return (
    <div className="bank-app">
      <div className="bank-fdic-bar">
        <FdicMark className="bank-fdic-mark" />
        <span>FDIC-Insured - Backed by the full faith and credit of the U.S. Government</span>
      </div>

      <div className="bank-alert-banner" role="alert">
        <AlertIcon className="bank-alert-icon" />
        <span>{FRAUD_ALERT_TEXT}</span>
      </div>

      <div className="bank-login">
        <Link to="/" className="bank-login-logo" aria-label="Citizens Bank of West Virginia — back to home">
          <img src={logoWhite} alt="Citizens Bank of West Virginia" width={700} height={500} />
        </Link>

        <form className="bank-login-form" onSubmit={handleSubmit} noValidate>
          <label className="sr-only" htmlFor="bank-username">
            Username
          </label>
          <input
            id="bank-username"
            type="text"
            placeholder="USERNAME"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />

          <div className="bank-password-wrap">
            <label className="sr-only" htmlFor="bank-password">
              Password
            </label>
            <input
              id="bank-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="PASSWORD"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="bank-show-btn"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? 'HIDE' : 'SHOW'}
            </button>
          </div>

          <button type="submit" className="bank-signin-btn" disabled={!canSubmit} aria-busy={loading}>
            {loading ? <><span className="bank-login-spinner" aria-hidden="true" />SIGNING IN…</> : 'SIGN IN'}
          </button>

          {error && (
            <p className="bank-login-error" role="alert">
              {error}
            </p>
          )}

          <div className="bank-remember">
            <span id="remember-label">Remember Username</span>
            <button
              type="button"
              role="switch"
              aria-checked={remember}
              aria-labelledby="remember-label"
              className={`bank-switch${remember ? ' is-on' : ''}`}
              onClick={() => setRemember((value) => !value)}
            >
              <span className="bank-switch-knob" />
            </button>
          </div>

          <hr className="bank-divider" />

          <nav className="bank-login-links" aria-label="Account help">
            <Link to="/signup">Sign Up</Link>
            <Link to="/forgot-password">Forgot Password</Link>
            <Link to="/forgot-username">Forgot Username</Link>
          </nav>
          <p className="bank-admin-entry"><Link to="/admin">Administrator sign-in</Link></p>
        </form>

        <div className="bank-login-foot">
          <div className="bank-login-foot-left">
            <Link to="/contact" className="bank-round-btn" aria-label="Contact us">
              <InfoIcon />
            </Link>
            <Link to="/locations" className="bank-round-btn" aria-label="Find locations">
              <LocationIcon />
            </Link>
          </div>
          <div className="bank-login-foot-right">
            <a href="https://www.citizenswv.com/wp-content/uploads/sites/220/Privacy-Notice_2015_21.pdf" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
            <FdicMark className="bank-fdic-mini" />
            <EqualHousingIcon className="bank-eho-mini" />
          </div>
        </div>
      </div>
    </div>
  );
}
