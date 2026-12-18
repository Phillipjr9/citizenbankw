import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { navigate } from '../../router';
import { ChevronDown, ChevronRight } from '../Icons';
import {
  PaymentFlowTrack,
  PaymentProcessingStage,
  PaymentSuccessCelebration,
} from '../PaymentAnimations';
import { money, signedMoney, type AppAccount, type AppExternalAccount } from './appData';

type AppPayee = { id: string; name: string; accountNumber?: string; category?: string };

// Payment endpoints accept deposit accounts: checking, savings, and CDs.
const isTransferAccount = (account: AppAccount) =>
  ['checking', 'savings', 'cd'].includes(account.type.trim().toLowerCase().replace(/^business[-_ ]/, ''));

export type PaymentRail = 'transfer' | 'billpay' | 'p2p' | 'ach' | 'wire';

export type TransferInput = {
  rail?: PaymentRail;
  fromId: string;
  toId?: string;
  payeeName?: string;
  payeeId?: string;
  recipientContact?: string;
  routingNumber?: string;
  bankName?: string;
  accountNumber?: string;
  accountType?: 'checking' | 'savings';
  memo?: string;
  amount: number;
  reference?: string;
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function isValidDomesticRoutingNumber(value: string) {
  return /^\d{9}$/.test(value)
    && [...value].reduce((sum, digit, index) => sum + Number(digit) * [3, 7, 1][index % 3], 0) % 10 === 0;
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
      <p className="app-view-intro">Recent transfers and payment requests saved in this app. External ACH and wire requests are not sent through bank payment networks.</p>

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
                {row.reviewMessage && <span className="block text-rose-700">Review message: {row.reviewMessage}</span>}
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
  payees,
  externalAccounts,
  onTransfer,
  onAddPayee,
  onDeleteExternalAccount,
}: {
  mode: 'new' | 'activity';
  accounts: AppAccount[];
  payees: AppPayee[];
  externalAccounts: AppExternalAccount[];
  onTransfer: (input: TransferInput) => Promise<{ transactionId?: string } | void>;
  onAddPayee: (name: string, accountNumber: string) => Promise<AppPayee>;
  onDeleteExternalAccount: (accountId: string) => Promise<void>;
}) {
  const [rail, setRail] = useState<PaymentRail>('transfer');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [payeeId, setPayeeId] = useState('');
  const [newPayeeName, setNewPayeeName] = useState('');
  const [newPayeeAccount, setNewPayeeAccount] = useState('');
  const [payeeSaving, setPayeeSaving] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientContact, setRecipientContact] = useState('');
  const [routingNumber, setRoutingNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [externalAccountNumber, setExternalAccountNumber] = useState('');
  const [externalAccountType, setExternalAccountType] = useState<'checking' | 'savings'>('checking');
  const [selectedExternalAccountId, setSelectedExternalAccountId] = useState('');
  const [deletingExternalAccount, setDeletingExternalAccount] = useState(false);
  const [memo, setMemo] = useState('');
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState<'form' | 'review' | 'processing' | 'done'>('form');
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState('');
  const [serverTransactionId, setServerTransactionId] = useState('');

  if (mode === 'activity') return <ActivityView accounts={accounts} />;

  const from = accounts.find((account) => account.id === fromId);
  const to = accounts.find((account) => account.id === toId);
  const payee = payees.find((p) => p.id === payeeId) ?? payees[0];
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
        ? payee?.name || ''
        : recipientName.trim();

  const destinationSub =
    rail === 'transfer'
      ? to
        ? `Available ${money(to.available)}`
        : 'Citizens Account'
      : rail === 'billpay'
        ? (payee?.accountNumber ? `Account ending ${payee.accountNumber.slice(-4)}` : 'Saved payee')
        : rail === 'p2p'
          ? recipientContact.trim() || 'Recipient contact'
          : externalAccountNumber ? `Account ending ${externalAccountNumber.slice(-4)}` : 'Domestic external account';

  const railBadge = ({
    transfer: 'INTERNAL ACCOUNT TRANSFER',
    billpay: 'BILL PAY ENTRY',
    p2p: 'PERSON-TO-PERSON ENTRY',
    ach: 'DOMESTIC ACH TRANSFER REQUEST',
    wire: 'DOMESTIC WIRE TRANSFER REQUEST',
  } as const)[rail];
  const transferFee = rail === 'wire' ? 25 : 0;

  const processingSteps = useMemo(() => {
    if (rail === 'billpay') {
      return [
        `Verifying funds in ${from?.name ?? 'account'}`,
        `Submitting a bill payment request for ${payee?.name || 'the selected payee'}`,
        'Saving application activity confirmation',
      ];
    }
    if (rail === 'p2p') {
      return [
        `Verifying debit rail for ${from?.name ?? 'account'}`,
        `Submitting a person-to-person request for ${recipientName.trim() || 'the recipient'}`,
        'Saving application activity confirmation',
      ];
    }
    if (rail === 'ach' || rail === 'wire') {
      return [
        `Checking application balance in ${from?.name ?? 'account'}`,
        `Submitting a domestic ${rail.toUpperCase()} request to ${recipientName.trim() || 'the recipient'}`,
        'Saving the application-only transfer receipt',
      ];
    }
    return [
      `Verifying available funds in ${from?.name ?? 'source account'}`,
      'Posting the internal transfer to application account records',
      'Updating displayed application balances',
    ];
  }, [from?.name, payee?.name, rail, recipientName]);

  const switchRail = (next: PaymentRail) => {
    setRail(next);
    setError(null);
    setStep('form');
    if (!fromId && accounts.length > 0) {
      // Pre-select the account with the highest balance for quick testing on Bill Pay / P2P
      if (next !== 'transfer') {
        const richest = accounts.filter(isTransferAccount).sort((a, b) => b.available - a.available)[0];
        if (richest) setFromId(richest.id);
      }
    }
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fail = (message: string, fieldId?: string) => {
      setError(message);
      if (fieldId) requestAnimationFrame(() => document.getElementById(fieldId)?.focus());
    };
    if (!from) {
      fail('Select the account to pay or transfer from.', 'tf-from');
      return;
    }
    if (rail === 'transfer' && !to) {
      setError('Select the account to transfer to.');
      return;
    }
    if (rail === 'billpay' && !payee) {
      setError('Select a saved payee before continuing.');
      return;
    }
    if (rail === 'p2p' && (!recipientName.trim() || !recipientContact.trim())) {
      setError('Enter the recipient’s name and mobile number or email.');
      return;
    }
    if ((rail === 'ach' || rail === 'wire') && (!recipientName.trim() || !bankName.trim() || !/^\d{4,17}$/.test(externalAccountNumber))) {
      const missingField = !recipientName.trim() ? 'tf-external-name' : !bankName.trim() ? 'tf-bank-name' : 'tf-external-account';
      fail('Enter the recipient name, bank name, and an account number containing 4–17 digits.', missingField);
      return;
    }
    if ((rail === 'ach' || rail === 'wire') && !isValidDomesticRoutingNumber(routingNumber)) {
      fail('Enter a valid 9-digit U.S. ABA routing number. Check the routing number’s digits.', 'tf-routing');
      return;
    }
    if (!Number.isFinite(parsed) || transferAmount <= 0) {
      fail('Enter an amount greater than $0.00.', 'tf-amount');
      return;
    }
    if (transferAmount + transferFee > from.available + 1e-9) {
      fail(`Insufficient available balance. ${from.name} has ${money(from.available)} available${transferFee ? ` (a $${transferFee} wire fee also applies)` : ''}.`, 'tf-amount');
      return;
    }
    setError(null);
    setStep('review');
  };

  const startProcessing = () => {
    if (!from) return;
    const prefix = ({ transfer: 'TR', billpay: 'BP', p2p: 'P2P', ach: 'ACH', wire: 'WIRE' } as const)[rail];
    const ref = `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setReference(ref);
    setStep('processing');
  };

  const finalizePayment = useCallback(async () => {
    try {
      const result = await onTransfer({
      rail,
      fromId,
      toId: rail === 'transfer' ? toId : undefined,
      payeeName: rail === 'billpay' ? payee?.name : rail === 'p2p' || rail === 'ach' || rail === 'wire' ? recipientName.trim() : undefined,
      payeeId: rail === 'billpay' ? payee?.id : undefined,
      recipientContact: rail === 'p2p' ? recipientContact.trim() : undefined,
      routingNumber: rail === 'ach' || rail === 'wire' ? routingNumber : undefined,
      bankName: rail === 'ach' || rail === 'wire' ? bankName.trim() : undefined,
      accountNumber: rail === 'ach' || rail === 'wire' ? externalAccountNumber : undefined,
      accountType: rail === 'ach' || rail === 'wire' ? externalAccountType : undefined,
      memo: memo.trim() || undefined,
      amount: transferAmount,
      reference,
      });
      setServerTransactionId(result?.transactionId || '');
      setStep('done');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The payment request could not be submitted.');
      setStep('form');
    }
  }, [externalAccountNumber, externalAccountType, fromId, memo, onTransfer, payee?.id, payee?.name, rail, recipientContact, recipientName, reference, routingNumber, bankName, toId, transferAmount]);

  const reset = () => {
    setStep('form');
    setAmount('');
    setMemo('');
    setError(null);
    setServerTransactionId('');
  };

  const stepIndex = step === 'form' ? 0 : step === 'review' ? 1 : 2;

  return (
    <div className="tf-screen">
      <div className="pay-header-row">
        <div>
          <h1 className="app-page-title">Move Money &amp; Payments</h1>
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
            ['transfer', 'Between My Accounts'],
            ['ach', 'Domestic ACH'],
            ['wire', 'Domestic Wire'],
            ['billpay', 'Bill Pay'],
            ['p2p', 'Person to Person'],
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

      {error && (
        <p className="tf-error pay-shake" role="alert" aria-live="assertive">
          {error}
        </p>
      )}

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

          <AccountSelect id="tf-from" label="From" value={fromId} accounts={accounts.filter(isTransferAccount)} onChange={setFromId} />

          {rail === 'transfer' && (
            <AccountSelect id="tf-to" label="To" value={toId} accounts={accounts.filter(isTransferAccount)} onChange={setToId} exclude={fromId} />
          )}

          {rail === 'billpay' && (
            <div className="tf-field">
              <label className="tf-label" htmlFor="tf-payee">
                Payee
              </label>
              <span className="tf-select">
                <select id="tf-payee" value={payeeId} onChange={(e) => setPayeeId(e.target.value)} required>
                  <option value="">Select a saved payee</option>
                  {payees.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}{p.accountNumber ? ` (•••• ${p.accountNumber.slice(-4)})` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="tf-chev" />
              </span>
              {!payees.length && <p className="tf-hint">Add a payee below before scheduling or submitting a payment.</p>}
              <div className="grid gap-2 mt-3">
                <input aria-label="New payee name" className="tf-payee-input" placeholder="Payee name" value={newPayeeName} onChange={(e) => setNewPayeeName(e.target.value)} />
                <input aria-label="New payee account number" className="tf-payee-input" placeholder="Payee account number" value={newPayeeAccount} onChange={(e) => setNewPayeeAccount(e.target.value)} />
                <button type="button" className="tf-secondary-btn" disabled={payeeSaving || !newPayeeName.trim() || newPayeeAccount.replace(/\D/g, '').length < 4} onClick={async () => {
                  setPayeeSaving(true);
                  try { const created = await onAddPayee(newPayeeName.trim(), newPayeeAccount); setPayeeId(created.id); setNewPayeeName(''); setNewPayeeAccount(''); }
                  catch (cause) { setError(cause instanceof Error ? cause.message : 'Payee could not be saved.'); }
                  finally { setPayeeSaving(false); }
                }}>{payeeSaving ? 'Saving…' : 'Add saved payee'}</button>
              </div>
            </div>
          )}

          {rail === 'p2p' && (
            <>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-p2p-name">Recipient Name</label>
                <span className="tf-amount"><input id="tf-p2p-name" type="text" placeholder="Recipient name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} /></span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-p2p-contact">Mobile Number or Email</label>
                <span className="tf-amount"><input id="tf-p2p-contact" type="text" placeholder="Phone or email" value={recipientContact} onChange={(e) => setRecipientContact(e.target.value)} /></span>
              </div>
            </>
          )}

          {(rail === 'ach' || rail === 'wire') && (
            <>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-external-saved">Saved external account</label>
                <span className="tf-select">
                  <select id="tf-external-saved" value={selectedExternalAccountId} onChange={(event) => {
                    const id = event.target.value;
                    setSelectedExternalAccountId(id);
                    const saved = externalAccounts.find((item) => item.id === id);
                    if (saved) {
                      setRecipientName(saved.name);
                      setBankName(saved.bankName || '');
                      setRoutingNumber(saved.routingNumber);
                      setExternalAccountNumber(saved.accountNumber);
                      setExternalAccountType(saved.accountType);
                    } else {
                      setRecipientName(''); setRoutingNumber(''); setBankName(''); setExternalAccountNumber(''); setExternalAccountType('checking');
                    }
                  }}>
                    <option value="">Enter a new external account</option>
                    {externalAccounts.map((item) => <option key={item.id} value={item.id}>{item.name}{item.bankName ? ` · ${item.bankName}` : ''} · account ending {item.accountNumber.slice(-4)}</option>)}
                  </select>
                  <ChevronDown className="tf-chev" />
                </span>
                {selectedExternalAccountId && (
                  <button type="button" className="tf-back-link" disabled={deletingExternalAccount} onClick={async () => {
                    const saved = externalAccounts.find((item) => item.id === selectedExternalAccountId);
                    if (!saved || !window.confirm(`Delete saved account ${saved.name} ending ${saved.accountNumber.slice(-4)}?`)) return;
                    setDeletingExternalAccount(true);
                    setError(null);
                    try {
                      await onDeleteExternalAccount(saved.id);
                      setSelectedExternalAccountId(''); setRecipientName(''); setBankName(''); setRoutingNumber(''); setExternalAccountNumber(''); setExternalAccountType('checking');
                    } catch (cause) {
                      setError(cause instanceof Error ? cause.message : 'Saved external account could not be deleted.');
                    } finally { setDeletingExternalAccount(false); }
                  }}>{deletingExternalAccount ? 'Deleting…' : 'Delete this saved account'}</button>
                )}
                <p className="tf-hint">Recipient bank details are saved for reuse. ACH and wire requests in this app are not sent to another bank.</p>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-external-name">Recipient Name</label>
                <span className="tf-amount"><input id="tf-external-name" type="text" autoComplete="off" placeholder="Name on external account" value={recipientName} onChange={(e) => { setSelectedExternalAccountId(''); setRecipientName(e.target.value); }} required /></span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-bank-name">Recipient Bank Name</label>
                <span className="tf-amount"><input id="tf-bank-name" type="text" autoComplete="organization" maxLength={80} placeholder="Bank or credit union name" value={bankName} onChange={(e) => { setSelectedExternalAccountId(''); setBankName(e.target.value); }} required /></span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-routing">9-digit Routing Number</label>
                <span className="tf-amount"><input id="tf-routing" inputMode="numeric" autoComplete="off" maxLength={9} placeholder="Routing number" value={routingNumber} onChange={(e) => { setSelectedExternalAccountId(''); setRoutingNumber(e.target.value.replace(/\D/g, '').slice(0, 9)); }} required /></span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-external-account">Recipient Account Number</label>
                <span className="tf-amount"><input id="tf-external-account" inputMode="numeric" autoComplete="off" maxLength={17} placeholder="Account number" value={externalAccountNumber} onChange={(e) => { setSelectedExternalAccountId(''); setExternalAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 17)); }} required /></span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="tf-external-type">Account Type</label>
                <span className="tf-select"><select id="tf-external-type" value={externalAccountType} onChange={(e) => { setSelectedExternalAccountId(''); setExternalAccountType(e.target.value as 'checking' | 'savings'); }}><option value="checking">Checking</option><option value="savings">Savings</option></select><ChevronDown className="tf-chev" /></span>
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
            <span className="tf-label">Processing</span>
            <p className="tf-hint">One-time payment.</p>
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

          <button type="submit" className="tf-continue pay-btn-shine">
            CONTINUE
          </button>
        </form>
      )}

      {step === 'review' && from && (
        <div className="tf-review pay-stage-enter">
          <PaymentFlowTrack
            fromLabel={`${from.name} ${from.masked}`}
            fromSub={`New Avail: ${money(round2(from.available - transferAmount - transferFee))}`}
            toLabel={destinationLabel}
            toSub={destinationSub}
            amount={transferAmount}
            railLabel={railBadge}
          />

          <h2>Review your {rail === 'transfer' || rail === 'ach' || rail === 'wire' ? 'transfer' : 'payment'}</h2>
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
                {(rail === 'ach' || rail === 'wire') && externalAccountNumber ? ` · ${externalAccountType} ending ${externalAccountNumber.slice(-4)}` : ''}
              </dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>
                <strong>{money(transferAmount)}</strong>
              </dd>
            </div>
            <div>
              <dt>{rail === 'wire' ? 'Application wire fee' : 'Fee'}</dt>
              <dd>{money(transferFee)}</dd>
            </div>
            <div>
              <dt>Schedule</dt>
              <dd>One-time transfer request</dd>
            </div>
            {memo.trim() && (
              <div>
                <dt>Memo</dt>
                <dd>{memo.trim()}</dd>
              </div>
            )}
            <div>
              <dt>Date</dt>
              <dd>{new Date().toLocaleDateString('en-US')}</dd>
            </div>
          </dl>
          <button type="button" className="tf-continue pay-btn-shine" onClick={startProcessing}>
            {rail === 'transfer' || rail === 'ach' || rail === 'wire' ? `CONFIRM ${rail === 'transfer' ? 'TRANSFER' : rail.toUpperCase()}` : `SEND ${money(transferAmount)} PAYMENT`}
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
                ? `Submitting Bill Pay request for ${payee?.name || 'the selected payee'}`
                : rail === 'p2p'
                  ? `Submitting person-to-person request for ${recipientName.trim()}`
                  : rail === 'ach' || rail === 'wire'
                    ? `Submitting a domestic ${rail.toUpperCase()} transfer request for ${recipientName.trim()}`
                    : 'Recording Internal Account Transfer'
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
                ? 'Bill Pay Request Submitted'
                : rail === 'p2p'
                  ? 'Person-to-Person Request Submitted'
                  : rail === 'ach'
                    ? 'ACH Request Submitted'
                    : rail === 'wire'
                      ? 'Wire Request Submitted'
                      : 'Sent Successfully'
            }
            subtitle={`${from.name} ${from.masked} → ${destinationLabel}`}
            amount={transferAmount}
            reference={reference}
            railBadge={railBadge}
            rows={[
              { label: 'From Account', value: `${from.name} ${from.masked}` },
              { label: rail === 'transfer' ? 'To Account' : 'Recipient / Payee', value: destinationLabel },
              { label: 'Processing', value: 'One-time transfer request' },
              ...(serverTransactionId ? [{ label: 'Transaction ID', value: serverTransactionId }] : []),
              { label: 'Effective Date', value: new Date().toLocaleDateString('en-US') },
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
          {(rail === 'transfer' || rail === 'wire') && serverTransactionId && (
            <p className="tf-hint mt-3" role="status">A confirmation message with this transaction ID was sent to your secure messages.</p>
          )}
        </div>
      )}
    </div>
  );
}
