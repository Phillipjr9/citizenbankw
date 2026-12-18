import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';
import { money } from './app/appData';

/* ------------------------------------------------------------------
   Animated Money Counter — smoothly interpolates $0.00 -> target
------------------------------------------------------------------- */
export function AnimatedMoneyCounter({
  amount,
  prefix = '',
  duration = 650,
}: {
  amount: number;
  prefix?: string;
  duration?: number;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reducedMotion ? amount : 0);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(amount);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(amount * eased);
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        setDisplay(amount);
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [amount, duration, reducedMotion]);

  return (
    <span className="pay-counter">
      {prefix}
      {money(display)}
    </span>
  );
}

/* ------------------------------------------------------------------
   Live Payment Flow Track — visual bridge from Source -> Destination
------------------------------------------------------------------- */
export function PaymentFlowTrack({
  fromLabel,
  fromSub,
  toLabel,
  toSub,
  amount,
  railLabel = 'INSTANT RAIL',
}: {
  fromLabel: string;
  fromSub?: string;
  toLabel: string;
  toSub?: string;
  amount: number;
  railLabel?: string;
}) {
  const active = amount > 0 && Boolean(fromLabel) && Boolean(toLabel);

  return (
    <div className={`pay-flow${active ? ' is-active' : ''}`} aria-label="Payment route preview">
      <div className="pay-flow-node">
        <span className="pay-flow-dot" aria-hidden="true" />
        <div className="pay-flow-meta">
          <small>FROM</small>
          <strong>{fromLabel || 'Select source'}</strong>
          {fromSub && <span>{fromSub}</span>}
        </div>
      </div>

      <div className="pay-flow-rail" aria-hidden="true">
        <div className="pay-flow-line">
          <span className="pay-flow-packet p1" />
          <span className="pay-flow-packet p2" />
          <span className="pay-flow-packet p3" />
        </div>
        <span className="pay-flow-pill">
          {amount > 0 ? money(amount) : railLabel}
        </span>
      </div>

      <div className="pay-flow-node is-dest">
        <span className="pay-flow-dot is-dest" aria-hidden="true" />
        <div className="pay-flow-meta">
          <small>TO</small>
          <strong>{toLabel || 'Select destination'}</strong>
          {toSub && <span>{toSub}</span>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Multi-Stage Payment Processing Animation
------------------------------------------------------------------- */
const DEFAULT_STEPS = [
  'Validating the submitted application details',
  'Recording the requested account activity',
  'Updating application balances and history',
];

export function PaymentProcessingStage({
  amount,
  headline = 'Processing Your Payment',
  steps = DEFAULT_STEPS,
  onComplete,
}: {
  amount: number;
  headline?: string;
  steps?: string[];
  onComplete: () => void;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(reducedMotion ? 100 : 12);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (reducedMotion) {
      const quick = window.setTimeout(() => onCompleteRef.current(), 120);
      return () => window.clearTimeout(quick);
    }

    const t1 = window.setTimeout(() => {
      setActiveStep(1);
      setProgress(56);
    }, 440);
    const t2 = window.setTimeout(() => {
      setActiveStep(2);
      setProgress(92);
    }, 900);
    const t3 = window.setTimeout(() => {
      setProgress(100);
    }, 1220);
    const t4 = window.setTimeout(() => {
      onCompleteRef.current();
    }, 1420);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [reducedMotion]);

  return (
    <div className="pay-proc" role="status" aria-live="polite">
      <div className="pay-proc-orb" aria-hidden="true">
        <svg className="pay-proc-ring" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r="38" className="pay-proc-track" />
          <circle cx="44" cy="44" r="38" className="pay-proc-arc" />
        </svg>
        <span className="pay-proc-core">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
          </svg>
        </span>
      </div>

      <h3 className="pay-proc-title">{headline}</h3>
      <p className="pay-proc-amt">{money(amount)}</p>

      <div className="pay-proc-bar" aria-hidden="true">
        <div className="pay-proc-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      <ul className="pay-proc-steps">
        {steps.map((label, idx) => {
          const state = idx < activeStep ? 'done' : idx === activeStep ? 'active' : 'pending';
          return (
            <li key={label} className={`pay-proc-step is-${state}`}>
              <span className="pay-proc-bullet" aria-hidden="true">
                {state === 'done' ? '✓' : state === 'active' ? '' : '·'}
              </span>
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------
   Animated Payment Success & Receipt Reveal
------------------------------------------------------------------- */
export type ReceiptRow = { label: string; value: string };

export function PaymentSuccessCelebration({
  title,
  subtitle,
  amount,
  reference,
  railBadge,
  rows,
  primaryAction,
  secondaryAction,
}: {
  title: string;
  subtitle?: string;
  amount: number;
  reference: string;
  railBadge: string;
  rows: ReceiptRow[];
  primaryAction: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
}) {
  const [copied, setCopied] = useState(false);

  const copyRef = () => {
    navigator.clipboard?.writeText(reference);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="pay-done" role="status" aria-live="polite">
      <div className="pay-done-badge-wrap" aria-hidden="true">
        <span className="pay-done-ripple r1" />
        <span className="pay-done-ripple r2" />
        <svg className="pay-done-svg" viewBox="0 0 72 72">
          <circle className="pay-done-circle" cx="36" cy="36" r="32" fill="none" />
          <path className="pay-done-check" d="M22 36.8 31.5 46 50.5 26.5" fill="none" />
        </svg>
      </div>

      <span className="pay-rail-tag">{railBadge}</span>
      <h2 className="pay-done-title">{title}</h2>
      <p className="pay-done-big-amt">
        <AnimatedMoneyCounter amount={amount} />
      </p>
      {subtitle && <p className="pay-done-sub">{subtitle}</p>}

      <div className="pay-receipt">
        <div className="pay-receipt-head">
          <span>APPLICATION ACTIVITY RECORD</span>
          <button type="button" className="pay-copy-btn" onClick={copyRef}>
            {copied ? 'Copied ✓' : `${reference} ⧉`}
          </button>
        </div>
        <dl className="pay-receipt-dl">
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pay-done-actions">
        <button type="button" className="tf-continue pay-btn-shine" onClick={primaryAction.onClick}>
          {primaryAction.label}
        </button>
        {secondaryAction && (
          <button type="button" className="tf-back-link" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   Interactive Contactless Tap-to-Pay Visualizer
------------------------------------------------------------------- */
const EXAMPLE_MERCHANTS = [
  { name: 'Sheetz #0383 — Elkins, WV', amount: 18.45 },
  { name: 'TipTop Coffee Co. — Thomas, WV', amount: 6.75 },
  { name: 'Buckhannon Hardware & Supply', amount: 42.9 },
];

export function ContactlessTapVisualizer() {
  const reducedMotion = usePrefersReducedMotion();
  const [merchantIdx, setMerchantIdx] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'tapping' | 'authorizing' | 'approved'>('idle');

  const merchant = EXAMPLE_MERCHANTS[merchantIdx];

  const triggerTap = () => {
    if (phase === 'tapping' || phase === 'authorizing') return;
    if (reducedMotion) {
      setPhase('approved');
      return;
    }
    setPhase('tapping');
    window.setTimeout(() => setPhase('authorizing'), 520);
    window.setTimeout(() => setPhase('approved'), 1280);
  };

  const nextMerchant = () => {
    setMerchantIdx((idx) => (idx + 1) % EXAMPLE_MERCHANTS.length);
    setPhase('idle');
  };

  return (
    <section className="dmod-card tap-example-card" aria-label="Interactive contactless tap to pay preview">
      <header className="dmod-card-bar">
        <h3>TAP. PAY. DONE. — INTERACTIVE CONTACTLESS PREVIEW</h3>
        <span className="dmod-pill is-on">TOKENIZED NFC</span>
      </header>
      <div className="dmod-body">
        <div className={`tap-stage is-${phase}`}>
          {/* Animated Citizens Visa Card */}
          <div className="tap-card" onClick={triggerTap} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && triggerTap()}>
            <div className="tap-card-shimmer" aria-hidden="true" />
            <div className="tap-card-row">
              <span className="tap-card-bank">CITIZENS BANK OF WV</span>
              <svg className="tap-nfc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8.5 14.5a3.5 3.5 0 0 0 0-5" />
                <path d="M11.5 17a7 7 0 0 0 0-10" />
                <path d="M14.5 19.5a10.5 10.5 0 0 0 0-15" />
              </svg>
            </div>
            <div className="tap-card-chip" aria-hidden="true" />
            <div className="tap-card-num">•••• •••• •••• 1234</div>
            <div className="tap-card-row tap-card-foot">
              <span>DIGITAL WALLET TOKEN</span>
              <strong>VISA</strong>
            </div>
          </div>

          {/* NFC Wave Ripples */}
          <div className="tap-waves" aria-hidden="true">
            <span className="tap-wave w1" />
            <span className="tap-wave w2" />
            <span className="tap-wave w3" />
          </div>

          {/* POS Reader Terminal */}
          <div className="tap-terminal" aria-live="polite">
            <div className="tap-terminal-screen">
              <small className="tap-merchant">{merchant.name}</small>
              <strong className="tap-amount">{money(merchant.amount)}</strong>

              {phase === 'idle' && (
                <div className="tap-status">
                  <span className="tap-ReaderRing" aria-hidden="true" />
                  <span>Ready — Tap Card</span>
                </div>
              )}
              {phase === 'tapping' && (
                <div className="tap-status is-active">
                  <span className="tap-ReaderRing is-ping" aria-hidden="true" />
                  <span>Reading NFC Token…</span>
                </div>
              )}
              {phase === 'authorizing' && (
                <div className="tap-status is-active">
                  <span className="tap-spinner" aria-hidden="true" />
                  <span>Authorizing…</span>
                </div>
              )}
              {phase === 'approved' && (
                <div className="tap-status is-approved">
                  <svg viewBox="0 0 28 28" className="tap-check-svg" aria-hidden="true">
                    <circle cx="14" cy="14" r="12" fill="#2e7d32" />
                    <path d="M8.5 14.3 12.2 18 19.8 10.2" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Approved · Auth #849201</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="dmod-actions-row">
          <button type="button" className="dmod-btn pay-btn-shine" onClick={triggerTap}>
            {phase === 'approved' ? 'Tap Again to Replay' : `Simulate Tap to Pay (${money(merchant.amount)})`}
          </button>
          <button type="button" className="dmod-btn dmod-btn--outline" onClick={nextMerchant}>
            Switch Example Merchant
          </button>
        </div>
      </div>
    </section>
  );
}
