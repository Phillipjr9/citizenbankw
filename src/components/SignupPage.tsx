import { useMemo, useState, type FormEvent } from 'react';
import { Link } from '../router';
import { AlertIcon, CheckIcon, EqualHousingIcon, FdicMark } from './Icons';
import { FRAUD_ALERT_TEXT, SECURITY_QUESTIONS } from '../data';
import logo from '../assets/bank/logo-color.png';

const STEPS = [
  'Personal Information',
  'Verification',
  'Create Username',
  'Create Password',
  'Security Questions',
  'Terms & Conditions',
  'Confirmation',
] as const;

const STEP_SHORT = ['Personal Info', 'Verification', 'Username', 'Password', 'Security', 'Terms', 'Confirmation'];

const EXAMPLE_CODE = '482913';

function passwordChecks(password: string, username: string) {
  return [
    { label: '8–32 characters', ok: password.length >= 8 && password.length <= 32 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Special character (!, ?, @, #…)', ok: /[^A-Za-z0-9]/.test(password) },
    {
      label: 'Does not contain your username',
      ok: username.trim().length === 0 || !password.toLowerCase().includes(username.trim().toLowerCase()),
    },
  ];
}

export default function SignupPage() {
  const [step, setStep] = useState(0);
  const [ssn4, setSsn4] = useState('');
  const [zip, setZip] = useState('');
  const [method, setMethod] = useState<'text' | 'email' | 'voice'>('text');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [questions, setQuestions] = useState<{ q: string; a: string }[]>([
    { q: SECURITY_QUESTIONS[0], a: '' },
    { q: SECURITY_QUESTIONS[1], a: '' },
    { q: SECURITY_QUESTIONS[2], a: '' },
  ]);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checks = useMemo(() => passwordChecks(password, username), [password, username]);
  const passwordOk = checks.every((c) => c.ok) && password === confirmPassword && password.length > 0;

  const canContinue = (): boolean => {
    switch (step) {
      case 0:
        return /^\d{4}$/.test(ssn4) && /^\d{5}(-\d{4})?$/.test(zip);
      case 1:
        return codeSent && code.trim() === EXAMPLE_CODE;
      case 2:
        return /^[A-Za-z0-9]{6,18}$/.test(username.trim());
      case 3:
        return passwordOk;
      case 4:
        return questions.every((item) => item.q && item.a.trim().length >= 2);
      case 5:
        return agreed;
      default:
        return true;
    }
  };

  const continueStep = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!canContinue()) {
      setError('Please complete the required fields to continue.');
      return;
    }
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  };

  const backStep = () => {
    setError(null);
    setStep((value) => Math.max(value - 1, 0));
  };

  const sendCode = () => {
    setCodeSent(true);
    setError(null);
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
            <Link to="/contact">Contact Us</Link>
          </div>
        </header>

        <div className="bank-wizard">
          <div className="bank-wizard-steps" aria-label="Enrollment progress">
            {STEPS.map((label, index) => {
              const state = index < step ? 'done' : index === step ? 'current' : 'upcoming';
              return (
                <div key={label} className={`bank-wizard-step is-${state}`}>
                  <span className="bank-wizard-step-dot" aria-hidden="true">
                    {index < step ? <CheckIcon /> : index + 1}
                  </span>
                  <span className="bank-wizard-step-label">{STEP_SHORT[index]}</span>
                </div>
              );
            })}
          </div>

          <div className="bank-wizard-card">
            <h1 className="bank-wizard-title">{STEPS[step]}</h1>
            <p className="bank-wizard-sub">
              Step {step + 1} of {STEPS.length} — Citizens Bank of West Virginia Digital Banking enrollment
            </p>

            {error && (
              <p className="bank-form-error" role="alert">
                {error}
              </p>
            )}

            <form onSubmit={continueStep} noValidate>
              {step === 0 && (
                <div className="bank-form">
                  <p>
                    To verify that you are the owner of the account, enter the last 4 digits of your Social Security
                    Number (or Employer Identification Number) and the ZIP code of your primary mailing address.
                  </p>
                  <label htmlFor="su-ssn">Last 4 digits of SSN / EIN</label>
                  <input
                    id="su-ssn"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    value={ssn4}
                    onChange={(event) => setSsn4(event.target.value.replace(/\D/g, ''))}
                  />
                  <label htmlFor="su-zip">ZIP code of primary address</label>
                  <input
                    id="su-zip"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="26241"
                    value={zip}
                    onChange={(event) => setZip(event.target.value.replace(/[^\d-]/g, ''))}
                  />
                </div>
              )}

              {step === 1 && (
                <div className="bank-form">
                  <p>Choose how you would like to receive your one-time verification code.</p>
                  <div className="bank-radio-group" role="radiogroup" aria-label="Verification method">
                    {(
                      [
                        ['text', 'Text Message'],
                        ['email', 'Email'],
                        ['voice', 'Voice Message'],
                      ] as const
                    ).map(([value, label]) => (
                      <label key={value} className={`bank-radio${method === value ? ' is-selected' : ''}`}>
                        <input
                          type="radio"
                          name="verify-method"
                          value={value}
                          checked={method === value}
                          onChange={() => {
                            setMethod(value);
                            setCodeSent(false);
                            setCode('');
                          }}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                  {!codeSent ? (
                    <button type="button" className="bank-btn bank-btn-primary" onClick={sendCode}>
                      Send Code
                    </button>
                  ) : (
                    <>
                      <p className="bank-example-note">
                        For account preview only: your code is <strong>{EXAMPLE_CODE}</strong>. In the real app it would be sent to the
                        phone or email on file.
                      </p>
                      <label htmlFor="su-code">One-time verification code</label>
                      <input
                        id="su-code"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-digit code"
                        value={code}
                        onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                      />
                    </>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="bank-form">
                  <p>Choose the username you will use to sign in. Usernames are 6–18 letters and numbers.</p>
                  <label htmlFor="su-username">Username</label>
                  <input
                    id="su-username"
                    autoComplete="username"
                    placeholder="e.g. jsmith26241"
                    value={username}
                    onChange={(event) => setUsername(event.target.value.replace(/\s/g, ''))}
                  />
                  {username.trim().length > 0 && (
                    <p className={`bank-field-hint${/^[A-Za-z0-9]{6,18}$/.test(username.trim()) ? ' is-ok' : ''}`}>
                      {username.trim().length < 6
                        ? 'Username must be at least 6 characters.'
                        : /^[A-Za-z0-9]{6,18}$/.test(username.trim())
                          ? 'Username looks good.'
                          : 'Use letters and numbers only (6–18 characters).'}
                    </p>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="bank-form">
                  <p>Your password must be 8–32 characters and include at least 3 of the 4 types below.</p>
                  <label htmlFor="su-password">New password</label>
                  <input
                    id="su-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <label htmlFor="su-confirm">Confirm password</label>
                  <input
                    id="su-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                  <ul className="bank-checklist">
                    {checks.map((check) => (
                      <li key={check.label} className={check.ok ? 'is-ok' : ''}>
                        <CheckIcon />
                        {check.label}
                      </li>
                    ))}
                    <li className={confirmPassword.length > 0 && password === confirmPassword ? 'is-ok' : ''}>
                      <CheckIcon />
                      Passwords match
                    </li>
                  </ul>
                </div>
              )}

              {step === 4 && (
                <div className="bank-form">
                  <p>Choose three security questions and enter your answers. You will use these to verify your identity.</p>
                  {questions.map((item, index) => (
                    <div className="bank-question" key={index}>
                      <label htmlFor={`su-q-${index}`}>Question {index + 1}</label>
                      <select
                        id={`su-q-${index}`}
                        value={item.q}
                        onChange={(event) =>
                          setQuestions((current) => current.map((q, i) => (i === index ? { ...q, q: event.target.value } : q)))
                        }
                      >
                        {SECURITY_QUESTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <label htmlFor={`su-a-${index}`}>Answer</label>
                      <input
                        id={`su-a-${index}`}
                        value={item.a}
                        onChange={(event) =>
                          setQuestions((current) => current.map((q, i) => (i === index ? { ...q, a: event.target.value } : q)))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}

              {step === 5 && (
                <div className="bank-form">
                  <div className="bank-terms">
                    <p>
                      <strong>Digital Banking Services Agreement (summary).</strong> By enrolling, you agree to access
                      your accounts through Citizens Bank of West Virginia Digital Banking, including Online and Mobile
                      Banking. You are responsible for keeping your username, password and security answers
                      confidential. We may monitor accounts for unauthorized activity and will never ask for your
                      password by phone or email. Message and data rates may apply for mobile services.
                    </p>
                    <p>
                      In this preview, no real agreement is accepted and no account is created. The full agreement is
                      available at citizenswv.com.
                    </p>
                  </div>
                  <label className="bank-agree">
                    <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
                    I agree to the terms and conditions
                  </label>
                </div>
              )}

              {step === 6 && (
                <div className="bank-form bank-confirm">
                  <span className="bank-confirm-icon">
                    <CheckIcon />
                  </span>
                  <h2>You&rsquo;re enrolled!</h2>
                  <p>
                    Your Digital Banking enrollment is complete. Sign in with the username{' '}
                    <strong>{username.trim() || 'you chose'}</strong> to view your accounts.
                  </p>
                  <Link to="/login" className="bank-btn bank-btn-primary bank-btn-link">
                    Sign In
                  </Link>
                  <Link to="/dashboard" className="bank-btn bank-btn-ghost bank-btn-link">
                    Preview the Dashboard
                  </Link>
                </div>
              )}

              {step < STEPS.length - 1 && (
                <div className="bank-wizard-actions">
                  {step > 0 && (
                    <button type="button" className="bank-btn bank-btn-ghost" onClick={backStep}>
                      Back
                    </button>
                  )}
                  <button type="submit" className="bank-btn bank-btn-primary">
                    {step === STEPS.length - 2 ? 'Submit' : 'Continue'}
                  </button>
                </div>
              )}
            </form>
          </div>

          <p className="bank-wizard-help">
            Need help enrolling? Call <a href="tel:8007975790">800.797.5790</a> or visit a{' '}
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
