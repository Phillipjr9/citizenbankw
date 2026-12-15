import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, navigate } from '../router';
import { CATEGORY_HEROES } from '../data/realPages';
import { InsideHero } from './InsidePage';
import {
  PaymentFlowTrack,
  PaymentProcessingStage,
  PaymentSuccessCelebration,
} from './PaymentAnimations';
import { money } from './app/appData';

type LoanCategory = 'auto' | 'mortgage' | 'card';
type FundingMethod = 'ach' | 'debit';

const LOAN_CATEGORIES: {
  id: LoanCategory;
  title: string;
  subtitle: string;
  exampleAcct: string;
  defaultAmt: string;
  presets: number[];
}[] = [
  {
    id: 'auto',
    title: 'Auto & Consumer Loan',
    subtitle: 'Vehicle, personal, camper/RV & powersports loans',
    exampleAcct: 'Loan •••• 8814',
    defaultAmt: '384.12',
    presets: [250, 384.12, 500],
  },
  {
    id: 'mortgage',
    title: 'Home Mortgage & HELOC',
    subtitle: 'Fixed/ARM residential mortgages & home equity lines',
    exampleAcct: 'Mortgage •••• 5509',
    defaultAmt: '1284.50',
    presets: [850, 1284.5, 1500],
  },
  {
    id: 'card',
    title: 'Citizens Visa® Card',
    subtitle: 'Personal or Business Platinum credit card statement',
    exampleAcct: 'Visa •••• 9010',
    defaultAmt: '145.00',
    presets: [50, 145, 350],
  },
];

export default function MakePaymentPage() {
  const [category, setCategory] = useState<LoanCategory>('auto');
  const [method, setMethod] = useState<FundingMethod>('ach');
  const [loanNumber, setLoanNumber] = useState('44008814');
  const [borrowerLast, setBorrowerLast] = useState('Jones');
  const [routingOrCard, setRoutingOrCard] = useState('051501150');
  const [acctNumber, setAcctNumber] = useState('90017394');
  const [amount, setAmount] = useState('384.12');
  const [extraPrincipal, setExtraPrincipal] = useState('0.00');
  const [payDate, setPayDate] = useState('2026-09-23');
  const [step, setStep] = useState<'form' | 'review' | 'processing' | 'done'>('form');
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState('');
  const portalRef = useRef<HTMLElement>(null);

  const focusPortal = () => {
    window.requestAnimationFrame(() => {
      portalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const activeCategory = LOAN_CATEGORIES.find((c) => c.id === category) ?? LOAN_CATEGORIES[0];
  const baseAmt = Math.max(0, Number.parseFloat(amount) || 0);
  const principalAmt = Math.max(0, Number.parseFloat(extraPrincipal) || 0);
  const fee = method === 'debit' ? 4.95 : 0;
  const totalAmount = Math.round((baseAmt + principalAmt + fee) * 100) / 100;

  const selectCategory = (next: LoanCategory) => {
    setCategory(next);
    const cfg = LOAN_CATEGORIES.find((c) => c.id === next)!;
    setAmount(cfg.defaultAmt);
    setExtraPrincipal('0.00');
    setError(null);
    if (step === 'done') setStep('form');
  };

  const fromLabel = method === 'ach' ? 'Bank Account ACH' : 'Visa® / MC® Debit Card';
  const fromSub =
    acctNumber.trim().length >= 4 ? `Ending •••• ${acctNumber.trim().slice(-4)}` : 'External Funding Source';

  const processingSteps = useMemo(
    () => [
      `Validating ${activeCategory.title} account`,
      method === 'ach'
        ? 'Encrypting NACHA ACH payment instruction'
        : 'Authorizing real-time debit card payment rail',
      'Issuing Citizens Bank payment confirmation receipt',
    ],
    [activeCategory.title, method],
  );

  const handleReview = (e: FormEvent) => {
    e.preventDefault();
    if (loanNumber.replace(/\D/g, '').length < 4) {
      setError('Enter at least the last 4 digits of your Citizens loan or card number.');
      return;
    }
    if (!borrowerLast.trim()) {
      setError('Enter the primary borrower’s last name.');
      return;
    }
    if (acctNumber.replace(/\D/g, '').length < 4) {
      setError(method === 'ach' ? 'Enter a valid checking/savings account number.' : 'Enter a valid debit card number.');
      return;
    }
    if (baseAmt <= 0) {
      setError('Enter a payment amount greater than $0.00.');
      return;
    }
    setError(null);
    setStep('review');
    focusPortal();
  };

  const startPay = () => {
    setReference(`CBWV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
    setStep('processing');
    focusPortal();
  };

  const completePay = useCallback(() => {
    setStep('done');
  }, []);

  const stepIdx = step === 'form' ? 0 : step === 'review' ? 1 : 2;

  return (
    <div className="inside-real">
      <InsideHero page={{ hero: CATEGORY_HEROES.personal, heroTitle: 'MAKE A PAYMENT' }} />

      <div className="real-inside">
        <div className="real-inside-inner">
          <div className="real-inside-top">
            <div>
              <h1 className="real-inside-h1">PAY YOUR LOAN, MORTGAGE, OR STATEMENT ONLINE</h1>
              <p className="cat-hub-intro">
                Make a fast, encrypted one-time payment from any U.S. checking/savings account or debit card — or sign
                in to Digital Banking for free recurring AutoPay.
              </p>
            </div>
            <aside className="real-quickjump" aria-label="Quick jump">
              <h2>Quick jump to:</h2>
              <ul>
                <li>
                  <Link to="/dashboard/transfers">Digital Banking Move Money</Link>
                </li>
                <li>
                  <Link to="/loans">Personal &amp; Auto Loans</Link>
                </li>
                <li>
                  <Link to="/home-loans">Home Mortgages</Link>
                </li>
                <li>
                  <Link to="/locations">Pay at a Branch</Link>
                </li>
              </ul>
            </aside>
          </div>

          {/* Animated Loan Category Cards */}
          <div className="mpay-cats" role="tablist" aria-label="Select account type to pay">
            {LOAN_CATEGORIES.map((item) => {
              const selected = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`mpay-cat${selected ? ' is-selected' : ''}`}
                  onClick={() => selectCategory(item.id)}
                >
                  <span className="mpay-cat-dot" aria-hidden="true" />
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </button>
              );
            })}
          </div>

          <div className="mpay-grid">
            <section ref={portalRef} className="dmod-card mpay-main-card" aria-label="Express payment portal">
              <header className="dmod-card-bar">
                <h3>CITIZENS EXPRESS PAYMENT PORTAL</h3>
                <span className="dmod-pill is-on">256-BIT TLS ENCRYPTED</span>
              </header>

              <div className="dmod-body">
                {/* Stepper */}
                <ol className="pay-stepper" aria-label="Payment progress">
                  {['Payment Details', 'Review & Authorize', 'Confirmation Receipt'].map((label, idx) => {
                    const st = idx < stepIdx ? 'done' : idx === stepIdx ? 'current' : 'upcoming';
                    return (
                      <li key={label} className={`pay-step is-${st}`}>
                        <span className="pay-step-num" aria-hidden="true">
                          {idx < stepIdx ? '✓' : idx + 1}
                        </span>
                        <span>{label}</span>
                      </li>
                    );
                  })}
                </ol>

                {step === 'form' && (
                  <form className="dmod-stack pay-stage-enter" onSubmit={handleReview} noValidate>
                    <PaymentFlowTrack
                      fromLabel={fromLabel}
                      fromSub={fromSub}
                      toLabel={`Citizens ${activeCategory.title}`}
                      toSub={`Loan •••• ${loanNumber.slice(-4) || '0000'}`}
                      amount={totalAmount}
                      railLabel={method === 'ach' ? 'SAME-DAY ACH' : 'DEBIT EXPRESS'}
                    />

                    {/* Funding Rail Toggle */}
                    <div className="pay-rail-tabs" role="radiogroup" aria-label="Funding source">
                      <button
                        type="button"
                        className={`pay-rail-tab${method === 'ach' ? ' is-active' : ''}`}
                        onClick={() => setMethod('ach')}
                      >
                        Bank Account ACH ($0 Fee)
                      </button>
                      <button
                        type="button"
                        className={`pay-rail-tab${method === 'debit' ? ' is-active' : ''}`}
                        onClick={() => setMethod('debit')}
                      >
                        Debit Card Express ($4.95)
                      </button>
                    </div>

                    <div className="dmod-form-grid">
                      <label>
                        Citizens Loan / Account Number*
                        <input
                          type="text"
                          value={loanNumber}
                          onChange={(e) => setLoanNumber(e.target.value)}
                          placeholder="e.g. 44008814"
                        />
                      </label>
                      <label>
                        Primary Borrower Last Name*
                        <input
                          type="text"
                          value={borrowerLast}
                          onChange={(e) => setBorrowerLast(e.target.value)}
                          placeholder="Last Name"
                        />
                      </label>
                    </div>

                    <div className="dmod-form-grid">
                      <label>
                        {method === 'ach' ? 'ABA Routing Number*' : 'Card Expiration (MM/YY)*'}
                        <input
                          type="text"
                          value={routingOrCard}
                          onChange={(e) => setRoutingOrCard(e.target.value)}
                          placeholder={method === 'ach' ? '9-digit routing' : '08/29'}
                        />
                      </label>
                      <label>
                        {method === 'ach' ? 'Checking / Savings Account Number*' : 'Debit Card Number*'}
                        <input
                          type="text"
                          value={acctNumber}
                          onChange={(e) => setAcctNumber(e.target.value)}
                          placeholder={method === 'ach' ? 'Account number' : '16-digit debit card'}
                        />
                      </label>
                    </div>

                    <div className="dmod-form-grid">
                      <label>
                        Regular Payment Amount ($)*
                        <input
                          type="text"
                          inputMode="decimal"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
                        />
                      </label>
                      {category !== 'card' && (
                        <label>
                          Additional Principal ($, Optional)
                          <input
                            type="text"
                            inputMode="decimal"
                            value={extraPrincipal}
                            onChange={(e) => setExtraPrincipal(e.target.value.replace(/[^\d.]/g, ''))}
                          />
                        </label>
                      )}
                      <label>
                        Payment Effective Date*
                        <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
                      </label>
                    </div>

                    <div className="pay-quick-Row">
                      <span className="dmod-sub">Quick amounts:</span>
                      <div className="pay-quick-chips">
                        {activeCategory.presets.map((p) => (
                          <button
                            key={p}
                            type="button"
                            className={`pay-chip${baseAmt === p ? ' is-selected' : ''}`}
                            onClick={() => setAmount(p.toFixed(2))}
                          >
                            {money(p)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {error && (
                      <p className="tf-error pay-shake" role="alert">
                        {error}
                      </p>
                    )}

                    <div className="dmod-actions-row">
                      <button type="submit" className="rt-btn pay-btn-shine">
                        Review {money(totalAmount)} Payment →
                      </button>
                    </div>
                  </form>
                )}

                {step === 'review' && (
                  <div className="dmod-stack pay-stage-enter">
                    <PaymentFlowTrack
                      fromLabel={fromLabel}
                      fromSub={fromSub}
                      toLabel={`Citizens ${activeCategory.title}`}
                      toSub={`Loan •••• ${loanNumber.slice(-4)}`}
                      amount={totalAmount}
                      railLabel={method === 'ach' ? 'SAME-DAY ACH' : 'DEBIT EXPRESS'}
                    />
                    <dl className="dmod-dl">
                      <div>
                        <dt>Borrower</dt>
                        <dd>{borrowerLast}</dd>
                      </div>
                      <div>
                        <dt>Applying To</dt>
                        <dd>
                          {activeCategory.title} (•••• {loanNumber.slice(-4)})
                        </dd>
                      </div>
                      <div>
                        <dt>Funding Method</dt>
                        <dd>
                          {fromLabel} ({fromSub})
                        </dd>
                      </div>
                      <div>
                        <dt>Scheduled Payment</dt>
                        <dd>{money(baseAmt)}</dd>
                      </div>
                      {principalAmt > 0 && (
                        <div>
                          <dt>Extra Principal Reduction</dt>
                          <dd>{money(principalAmt)}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Convenience Fee</dt>
                        <dd>{money(fee)}</dd>
                      </div>
                      <div>
                        <dt>
                          <strong>Total Authorization</strong>
                        </dt>
                        <dd>
                          <strong>{money(totalAmount)}</strong>
                        </dd>
                      </div>
                    </dl>
                    <div className="dmod-actions-row">
                      <button type="button" className="rt-btn pay-btn-shine" onClick={startPay}>
                        Authorize &amp; Submit {money(totalAmount)}
                      </button>
                      <button type="button" className="rt-btn rt-btn--outline" onClick={() => setStep('form')}>
                        Edit Details
                      </button>
                    </div>
                  </div>
                )}

                {step === 'processing' && (
                  <div className="pay-stage-enter">
                    <PaymentProcessingStage
                      amount={totalAmount}
                      headline={`Submitting ${activeCategory.title} Payment`}
                      steps={processingSteps}
                      onComplete={completePay}
                    />
                  </div>
                )}

                {step === 'done' && (
                  <div className="pay-stage-enter">
                    <PaymentSuccessCelebration
                      title="Payment Authorized & Scheduled"
                      subtitle={`Applied to ${activeCategory.title} •••• ${loanNumber.slice(-4)}`}
                      amount={totalAmount}
                      reference={reference}
                      railBadge={method === 'ach' ? 'ACH LOAN PAYMENT' : 'DEBIT EXPRESS PAY'}
                      rows={[
                        { label: 'Account Credited', value: `${activeCategory.title} •••• ${loanNumber.slice(-4)}` },
                        { label: 'Funding Source', value: `${fromLabel} (${fromSub})` },
                        { label: 'Effective Date', value: payDate },
                        ...(principalAmt > 0
                          ? [{ label: 'Principal Curtailment', value: money(principalAmt) }]
                          : []),
                      ]}
                      primaryAction={{
                        label: 'MAKE ANOTHER PAYMENT',
                        onClick: () => setStep('form'),
                      }}
                      secondaryAction={{
                        label: 'Set Up Recurring AutoPay in Digital Banking',
                        onClick: () => navigate('/dashboard/transfers'),
                      }}
                    />
                  </div>
                )}
              </div>
            </section>

            <aside className="dmod-stack">
              <section className="dmod-card">
                <header className="dmod-card-head">
                  <h3>WAYS TO PAY AT CITIZENS</h3>
                </header>
                <div className="dmod-body">
                  <ul className="dmod-check-list">
                    <li>
                      <span aria-hidden="true">✓</span>
                      <span>
                        <strong>Digital Banking Transfer ($0):</strong> Instant transfers from your Citizens checking or
                        savings account.
                      </span>
                    </li>
                    <li>
                      <span aria-hidden="true">✓</span>
                      <span>
                        <strong>External ACH ($0):</strong> One-time or recurring ACH from another bank before 5:00 PM
                        EST.
                      </span>
                    </li>
                    <li>
                      <span aria-hidden="true">✓</span>
                      <span>
                        <strong>24-Hour Telephone Banking:</strong> Call <strong>888.444.4262</strong> anytime.
                      </span>
                    </li>
                    <li>
                      <span aria-hidden="true">✓</span>
                      <span>
                        <strong>In-Person:</strong> Pay at any of our 9 WV &amp; MD financial centers or drive-thrus.
                      </span>
                    </li>
                  </ul>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
