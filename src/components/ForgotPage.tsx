import { useState, type FormEvent } from 'react';
import { Link } from '../router';
import { AlertIcon, CheckIcon, EqualHousingIcon, FdicMark } from './Icons';
import { FRAUD_ALERT_TEXT } from '../data';
import logo from '../assets/bank/logo-color.png';

export default function ForgotPage({ mode }: { mode: 'username' | 'password' }) {
  const [ssn4, setSsn4] = useState('');
  const [zip, setZip] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = mode === 'username' ? 'Forgot Username' : 'Forgot Password';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(ssn4) || !/^\d{5}(-\d{4})?$/.test(zip)) {
      setError('Enter the last 4 digits of your SSN and your 5-digit ZIP code to continue.');
      return;
    }
    setError(null);
    setSent(true);
  };

  return (
    <div className="bank-app bank-signup-app">
      <div className="bank-fdic-bar">
        <FdicMark className="bank-fdic-mark" />
        <span>FDIC-Insured - Backed by the full faith and credit of the U.S. Government</span>
      </div>
      <div className="bank-alert-banner" role="alert">
        <AlertIcon className="bank-alert-icon" />
        <span>{FRAUD_ALERT_TEXT}</span>
      </div>

      <div className="bank-signup">
        <header className="bank-signup-header">
          <Link to="/" aria-label="Citizens Bank of West Virginia — home">
            <img src={logo} alt="Citizens Bank of West Virginia" width={700} height={500} />
          </Link>
          <div className="bank-signup-header-links">
            <Link to="/login">Sign In</Link>
            <Link to="/signup">Sign Up</Link>
          </div>
        </header>

        <div className="bank-wizard">
          <div className="bank-wizard-card">
            <h1 className="bank-wizard-title">{title}</h1>
            <p className="bank-wizard-sub">
              {mode === 'username'
                ? 'We will send your username to the email or phone number on file.'
                : 'We will send a secure link to reset your password to the email or phone number on file.'}
            </p>

            {sent ? (
              <div className="bank-form bank-confirm">
                <span className="bank-confirm-icon">
                  <CheckIcon />
                </span>
                <h2>Check your inbox</h2>
                <p>
                  If the information matches our records, your {mode === 'username' ? 'username' : 'password reset link'}{' '}
                  is on its way. The message expires in 24 hours.
                </p>
                <Link to="/login" className="bank-btn bank-btn-primary bank-btn-link">
                  Back to Sign In
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {error && (
                  <p className="bank-form-error" role="alert">
                    {error}
                  </p>
                )}
                <div className="bank-form">
                  <label htmlFor="fp-ssn">Last 4 digits of SSN / EIN</label>
                  <input
                    id="fp-ssn"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    value={ssn4}
                    onChange={(event) => setSsn4(event.target.value.replace(/\D/g, ''))}
                  />
                  <label htmlFor="fp-zip">ZIP code of primary address</label>
                  <input
                    id="fp-zip"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="26241"
                    value={zip}
                    onChange={(event) => setZip(event.target.value.replace(/[^\d-]/g, ''))}
                  />
                </div>
                <div className="bank-wizard-actions">
                  <Link to="/login" className="bank-btn bank-btn-ghost bank-btn-link">
                    Cancel
                  </Link>
                  <button type="submit" className="bank-btn bank-btn-primary">
                    Continue
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="bank-wizard-help">
            Still need help? Call <a href="tel:8007975790">800.797.5790</a> or visit a{' '}
            <Link to="/locations">financial center</Link>.
          </p>
        </div>

        <footer className="bank-signup-footer">
          <span>Member FDIC · Member Equal Housing Lender</span>
          <EqualHousingIcon className="bank-eho-mini" />
        </footer>
      </div>
    </div>
  );
}
