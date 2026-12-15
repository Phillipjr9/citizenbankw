import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { navigate } from '../../router';
import { ChevronDown, ChevronRight } from '../Icons';
import {
  PaymentFlowTrack,
  PaymentProcessingStage,
  PaymentSuccessCelebration,
} from '../PaymentAnimations';
import { EXAMPLE_TODAY, money, signedMoney, type AppAccount } from './appData';

const SCHEDULES = ['Immediate (One Time)', 'Weekly', 'Bi-Weekly', 'Twice a Month', 'Monthly'];

const SAVED_PAYEES = [
  { id: 'dominion', name: 'Dominion Energy', acct: 'Acct •••• 4812', delivery: 'Electronic ACH (Next Business Day)' },
  { id: 'monpower', name: 'Mon Power (FirstEnergy)', acct: 'Acct •••• 9104', delivery: 'Electronic ACH (Next Business Day)' },
  { id: 'elkinswater', name: 'City of Elkins Water & Sewer', acct: 'Acct •••• 2230', delivery: 'Electronic ACH (1–2 Business Days)' },
  { id: 'citizensvisa', name: 'Citizens Visa® Platinum Card', acct: 'Card •••• 9010', delivery: 'Same-Day Internal Credit' },
  { id: 'mountaineergas', name: 'Mountaineer Gas Company', acct: 'Acct •••• 6751', delivery: 'Electronic ACH (Next Business Day)' },
];

export type PaymentRail = 'transfer' | 'billpay' | 'p2p';

export type TransferInput = {
  rail?: PaymentRail;
  fromId: string;
  toId?: string;
  payeeName?: string;
  recipientContact?: string;
  memo?: string;
  amount: number;
  schedule: string;
  reference?: string;
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function AccountSelect({
  id,
  label,
  value,
  accounts,
  onChange,
  exclude,
}: {
  id: string;
  label: string;
  value: string;
  accounts: AppAccount[];
  onChange: (value: string) => void;
  exclude?: string;
}) {
  return (
    <div className="tf-field">
      <label className="tf-label" htmlFor={id}>
        {label}
      </label>
      <span className="tf-select">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value=""></option>
          {accounts
            .filter((account) => account.id !== exclude)
            .map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} {account.masked} ({money(account.available)})
              </option>
            ))}
        </select>
        <ChevronDown className="tf-chev" />
      </span>
    </div>
  );
}

function ActivityView({ accounts }: { accounts: AppAccount[] }) {
  const [filter, setFilter] = useState<'all' | 'Transfer' | 'Payment'>('all');

  const rows = accounts
    .flatMap((account) =>
      account.transactions
        .filter((txn) => txn.type === 'Transfer' || txn.type === 'Payment')
        .filter((txn) => filter === 'all' || txn.type === filter)
        .map((txn) => ({ ...txn, accountName: account.name, accountMasked: account.masked })),
    )
    .sort((a, b) => {
      const [am, ad, ay] = a.date.split('/').map(Number);
      const [bm, bd, by] = b.date.split('/').map(Number);
      return Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad);
    });

  return (
    <div className="tf-screen pay-stage-enter">
      <h1 className="app-page-title">Payment &amp; Transfer Activity</h1>
      <p className="app-view-intro">Recent transfers, Bill Pay disbursements, and SPIN P2P payments.</p>

      <div className="pay-filter-pills" role="tablist" aria-label="Filter payment activity">
        {[
          ['all', 'All Activity'],
          ['Transfer', 'Transfers'],
          ['Payment', 'Bill Pay & P2P'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            className={`pay-filter-pill${filter === key ? ' is-active' : ''}`}
            onClick={() => setFilter(key as typeof filter)}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="tf-activity-list">
        {rows.map((row, idx) => (
          <li
            key={`${row.accountName}-${row.id}`}
            className={`tf-activity-row pay-row-stagger${row.status === 'Pending' ? ' is-fresh-pending' : ''}`}
            style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
          >
            <div className="tf-activity-main">
              <strong>{row.description}</strong>
              <small>
                {row.accountName} ({row.accountMasked}) · {row.date}
              </small>
            </div>
            <div className="tf-activity-side">
              <span className={row.amount >= 0 ? 'is-pos' : 'is-neg'}>{signedMoney(row.amount)}</span>
              <small className={row.status === 'Pending' ? 'pay-status-pending' : undefined}>{row.status}</small>
            </div>
          </li>
        ))}
      </ul>
      <div className="tf-activity-actions">
        <button type="button" className="tf-secondary-btn" onClick={() => navigate('/dashboard/transfers')}>
          Make a Payment or Transfer <ChevronRight />
        </button>
      </div>
    </div>
  );
}

export default function TransferScreen({
  mode,
  accounts,
  onTransfer,
}: {
  mode: 'new' | 'activity';
  accounts: AppAccount[];
  onTransfer: (input: TransferInput) => void;
}) {
  const [rail, setRail] = useState<PaymentRail>('transfer');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [payeeId, setPayeeId] = useState(SAVED_PAYEES[0].id);
  const [recipientName, setRecipientName] = useState('');
  const [recipientContact, setRecipientContact] = useState('');
  const [memo, setMemo] = useState('');
  const [amount, setAmount] = useState('');
  const [schedule, setSchedule] = useState(SCHEDULES[0]);
  const [step, setStep] = useState<'form' | 'review' | 'processing' | 'done'>('form');
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState('');

  if (mode === 'activity') return <ActivityView accounts={accounts} />;

  const from = accounts.find((account) => account.id === fromId);
  const to = accounts.find((account) => account.id === toId);
  const payee = SAVED_PAYEES.find((p) => p.id === payeeId) ?? SAVED_PAYEES[0];
  const parsed = Number.parseFloat(amount);
  const transferAmount = Number.isFinite(parsed) ? round2(parsed) : 0;

  /* Smart quick-amount presets tailored to the selected account's available balance */
  const quickAmounts = useMemo(() => {
    const avail = from?.available ?? 5.88;
    if (avail < 1) {
      return [0.05, 0.1, 0.15, round2(avail)].filter((v, i, arr) => v > 0 && v <= avail && arr.indexOf(v) === i);
    }
    if (avail < 25) {
      return [1, 2, 5, round2(avail)].filter((v, i, arr) => v > 0 && v <= avail && arr.indexOf(v) === i);
    }
    return [25, 50, 100, 250].filter((v) => v <= avail);
  }, [from]);

  const destinationLabel =
    rail === 'transfer'
      ? to
        ? `${to.name} ${to.masked}`
        : ''
      : rail === 'billpay'
        ? payee.name
        : recipientName.trim();

  const destinationSub =
    rail === 'transfer'
      ? to
        ? `Available ${money(to.available)}`
        : 'Citizens Account'
      : rail === 'billpay'
        ? payee.acct
        : recipientContact.trim() || 'Instant Debit Rail';

  const railBadge =
    rail === 'transfer' ? 'INTERNAL TRANSFER' : rail === 'billpay' ? 'ONLINE BILL PAY' : 'SPIN P2P INSTANT';

  const processingSteps = useMemo(() => {
    if (rail === 'billpay') {
      return [
        `Verifying funds in ${from?.name ?? 'account'}`,
        `Formatting electronic remittance for ${payee.name}`,
        'Issuing Bill Pay confirmation receipt',
      ];
    }
    if (rail === 'p2p') {
      return [
        `Verifying debit rail for ${from?.name ?? 'account'}`,
        `Sending encrypted SPIN P2P notice to ${recipientName.trim() || 'recipient'}`,
        'Posting real-time P2P transfer receipt',
      ];
    }
    return [
      `Verifying available funds in ${from?.name ?? 'source account'}`,
      'Executing encrypted Citizens internal transfer',
      'Updating real-time account balances',
    ];
  }, [from?.name, payee.name, rail, recipientName]);

  const switchRail = (next: PaymentRail) => {
    setRail(next);
    setError(null);
    setStep('form');
    if (!fromId && accounts.length > 0) {
      // Pre-select the account with the highest balance for quick testing on Bill Pay / P2P
      if (next !== 'transfer') {
        const richest = [...accounts].sort((a, b) => b.available - a.available)[0];
        if (richest) setFromId(richest.id);
      }
    }
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!from) {
      setError('Select the account to pay or transfer from.');
      return;
    }
    if (rail === 'transfer' && !to) {
      setError('Select the account to transfer to.');
      return;
    }
    if (rail === 'p2p' && (!recipientName.trim() || !recipientContact.trim())) {
      setError('Enter the recipient’s name and mobile number or email.');
      return;
    }
    if (!Number.isFinite(parsed) || transferAmount <= 0) {
      setError('Enter an amount greater than $0.00.');
      return;
    }
    if (transferAmount > from.available + 1e-9) {
      setError(`Insufficient available balance. ${from.name} has ${money(from.available)} available.`);
      return;
    }
    setError(null);
    setStep('review');
  };

  const startProcessing = () => {
    if (!from) return;
    const prefix = rail === 'billpay' ? 'BP' : rail === 'p2p' ? 'P2P' : 'TR';
    const ref = `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setReference(ref);
    setStep('processing');
  };

  const finalizePayment = useCallback(() => {
    onTransfer({
      rail,
      fromId,
      toId: rail === 'transfer' ? toId : undefined,
      payeeName: rail === 'billpay' ? payee.name : rail === 'p2p' ? recipientName.trim() : undefined,
      recipientContact: rail === 'p2p' ? recipientContact.trim() : undefined,
      memo: memo.trim() || undefined,
      amount: transferAmount,
      schedule,
      reference,
    });
    setStep('done');
  }, [fromId, memo, onTransfer, payee.name, rail, recipientContact, recipientName, reference, schedule, toId, transferAmount]);

  const reset = () => {
    setStep('form');
    setAmount('');
    setMemo('');
    setError(null);
  };

  const stepIndex = step === 'form' ? 0 : step === 'review' ? 1 : 2;

  return (
    <div className="tf-screen">
      <div className="pay-header-row">
        <div>
          <h1 className="app-page-title">Move Money &amp; Payments</h1>
          <p className="app-view-intro">Transfer between accounts, pay bills, or send real-time SPIN P2P payments.</p>
        </div>
        <button
          type="button"
          className="pay-history-link"
          onClick={() => navigate('/dashboard/transfers/activity')}
        >
          Activity ›
        </button>
      </div>

      {/* Animated Rail Switcher */}
      <div className="pay-rail-tabs" role="tablist" aria-label="Payment method">
        {(
          [
            ['transfer', 'Account Transfer'],
            ['billpay', 'Bill Pay'],
            ['p2p', 'SPIN P2P'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={rail === id}
            className={`pay-rail-tab${rail === id ? ' is-active' : ''}`}
            onClick={() => switchRail(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Animated Stepper */}
      <ol className="pay-stepper" aria-label="Payment progress">
        {['Details', 'Review', 'Receipt'].map((label, i) => {
          const state = i < stepIndex ? 'done' : i === stepIndex ? 'current' : 'upcoming';
          return (
            <li key={label} className={`pay-step is-${state}`}>
              <span className="pay-step-num" aria-hidden="true">
                {i < stepIndex ? '✓' : i + 1}
              </span>
              <span>{label}</span>
            </li>
          );
        })}
      </ol>

      {step === 'form' && (
        <form className="tf-form pay-stage-enter" onSubmit={submitForm} noValidate>
          <PaymentFlowTrack
            fromLabel={from ? `${from.name} ${from.masked}` : ''}
            fromSub={from ? `Avail: ${money(from.available)}` : 'Citizens Account'}
            toLabel={destinationLabel}
            toSub={destinationSub}
            amount={transferAmount}
            railLabel={railBadge}
          />

          <AccountSelect id="tf-from" label="From" value={fromId} accounts={accounts} onChange={setFromId} />

          {rail === 'transfer' && (
            <AccountSelect id="tf-to" label="To" value={toId} accounts={accounts} onChange={setToId} exclude={fromId} />
          )}

          {rail === 'billpay' && (
            <div className="tf-field">
              <label className="tf-label" htmlFor="tf-payee">
                Payee
              </label>
              <span className="tf-select">
                <select id="tf-payee" value={payeeId} onChange={(e) => setPayeeId(e.target.value)}>
                  {SAVED_PAYEES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.acct})
                    </option>
                  ))}
                </select>
                <ChevronDown className="tf-chev" />
              </span>
              <p className="tf-hint">{payee.delivery} · $0 Bill Pay Fee</p>
            </div>
          )}

          {rail === 'p2p' && (
            <>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-p2p-name">
                  Recipient Name
                </label>
                <span className="tf-amount">
                  <input
                    id="tf-p2p-name"
                    type="text"
                    placeholder="e.g. Sarah Miller"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-p2p-contact">
                  Mobile Number or Email
                </label>
                <span className="tf-amount">
                  <input
                    id="tf-p2p-contact"
                    type="text"
                    placeholder="(304) 555-0188 or email"
                    value={recipientContact}
                    onChange={(e) => setRecipientContact(e.target.value)}
                  />
                </span>
                <p className="tf-hint">Funds arrive almost instantly on eligible Visa® or Mastercard® debit cards.</p>
              </div>
            </>
          )}

          <div className="tf-field">
            <label className="tf-label" htmlFor="tf-amount">
              Amount
            </label>
            <span className="tf-amount pay-amount-box">
              <span className="tf-dollar" aria-hidden="true">
                $
              </span>
              <input
                id="tf-amount"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.00"
                value={amount}
                onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
              />
            </span>
            <div className="pay-quick-Row">
              {from && <span className="tf-hint">Available: {money(from.available)}</span>}
              {quickAmounts.length > 0 && (
                <div className="pay-quick-chips" aria-label="Quick amount presets">
                  {quickAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`pay-chip${transferAmount === preset ? ' is-selected' : ''}`}
                      onClick={() => setAmount(preset.toFixed(2))}
                    >
                      {money(preset)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="tf-field">
            <label className="tf-label" htmlFor="tf-schedule">
              {rail === 'p2p' ? 'Delivery Speed' : 'Schedule'}
            </label>
            <span className="tf-select">
              <select id="tf-schedule" value={schedule} onChange={(event) => setSchedule(event.target.value)}>
                {(rail === 'p2p' ? ['Immediate (Real-Time SPIN P2P)'] : SCHEDULES).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <ChevronDown className="tf-chev" />
            </span>
          </div>

          {rail !== 'transfer' && (
            <div className="tf-field">
              <label className="tf-label" htmlFor="tf-memo">
                Memo / Invoice Note (Optional)
              </label>
              <span className="tf-amount">
                <input
                  id="tf-memo"
                  type="text"
                  placeholder={rail === 'billpay' ? 'Account or invoice note' : 'Dinner, rent, gift…'}
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                />
              </span>
            </div>
          )}

          {error && (
            <p className="tf-error pay-shake" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="tf-continue pay-btn-shine">
            CONTINUE
          </button>
        </form>
      )}

      {step === 'review' && from && (
        <div className="tf-review pay-stage-enter">
          <PaymentFlowTrack
            fromLabel={`${from.name} ${from.masked}`}
            fromSub={`New Avail: ${money(round2(from.available - transferAmount))}`}
            toLabel={destinationLabel}
            toSub={destinationSub}
            amount={transferAmount}
            railLabel={railBadge}
          />

          <h2>Review your {rail === 'transfer' ? 'transfer' : 'payment'}</h2>
          <dl>
            <div>
              <dt>Payment Rail</dt>
              <dd>{railBadge}</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>
                {from.name} {from.masked}
              </dd>
            </div>
            <div>
              <dt>{rail === 'transfer' ? 'To' : rail === 'billpay' ? 'Payee' : 'Recipient'}</dt>
              <dd>
                {destinationLabel}
                {rail === 'p2p' && recipientContact ? ` (${recipientContact})` : ''}
              </dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>
                <strong>{money(transferAmount)}</strong>
              </dd>
            </div>
            <div>
              <dt>Fee</dt>
              <dd>$0.00</dd>
            </div>
            <div>
              <dt>Schedule</dt>
              <dd>{rail === 'p2p' ? 'Immediate (SPIN P2P)' : schedule}</dd>
            </div>
            {memo.trim() && (
              <div>
                <dt>Memo</dt>
                <dd>{memo.trim()}</dd>
              </div>
            )}
            <div>
              <dt>Date</dt>
              <dd>{EXAMPLE_TODAY}</dd>
            </div>
          </dl>
          <button type="button" className="tf-continue pay-btn-shine" onClick={startProcessing}>
            {rail === 'transfer' ? 'CONFIRM TRANSFER' : `SEND ${money(transferAmount)} PAYMENT`}
          </button>
          <button type="button" className="tf-back-link" onClick={() => setStep('form')}>
            Back
          </button>
        </div>
      )}

      {step === 'processing' && (
        <div className="tf-review pay-stage-enter">
          <PaymentProcessingStage
            amount={transferAmount}
            headline={
              rail === 'billpay'
                ? `Sending Bill Payment to ${payee.name}`
                : rail === 'p2p'
                  ? `Sending SPIN P2P to ${recipientName.trim()}`
                  : 'Authorizing Account Transfer'
            }
            steps={processingSteps}
            onComplete={finalizePayment}
          />
        </div>
      )}

      {step === 'done' && from && (
        <div className="tf-done pay-stage-enter">
          <PaymentSuccessCelebration
            title={
              rail === 'billpay'
                ? 'Bill Payment Scheduled'
                : rail === 'p2p'
                  ? 'SPIN P2P Payment Sent'
                  : 'Transfer Scheduled'
            }
            subtitle={`${from.name} ${from.masked} → ${destinationLabel}`}
            amount={transferAmount}
            reference={reference}
            railBadge={railBadge}
            rows={[
              { label: 'From Account', value: `${from.name} ${from.masked}` },
              { label: rail === 'transfer' ? 'To Account' : 'Recipient / Payee', value: destinationLabel },
              { label: 'Delivery / Schedule', value: rail === 'p2p' ? 'Instant SPIN P2P' : schedule },
              { label: 'Effective Date', value: EXAMPLE_TODAY },
              { label: 'Remaining Available', value: money(from.available) },
            ]}
            primaryAction={{
              label: 'VIEW ACCOUNT',
              onClick: () => navigate(`/dashboard/account/${fromId}`),
            }}
            secondaryAction={{
              label: rail === 'transfer' ? 'Make another transfer' : 'Make another payment',
              onClick: reset,
            }}
          />
        </div>
      )}
    </div>
  );
}
