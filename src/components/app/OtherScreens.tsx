import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ChevronDown } from '../Icons';
import { MessageCircle, Send } from 'lucide-react';
import { PaymentProcessingStage, PaymentSuccessCelebration } from '../PaymentAnimations';
import {
  EXAMPLE_TODAY,
  SETTING_LABELS,
  money,
  signedMoney,
  type AppAccount,
  type AppMessage,
  type AppSettings,
  type AppUser,
} from './appData';

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`app-switch${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="app-switch-knob" />
    </button>
  );
}

/* ================================================================== Deposits */
export function DepositsScreen({
  accounts,
  onDeposit,
}: {
  accounts: AppAccount[];
  onDeposit: (accountId: string, amount: number) => void;
}) {
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [stage, setStage] = useState<'form' | 'processing' | 'done'>('form');
  const [lastAmt, setLastAmt] = useState(0);
  const [refCode, setRefCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const pending = accounts.flatMap((account) =>
    account.transactions
      .filter((txn) => txn.type === 'Deposit' && txn.status === 'Pending')
      .map((txn) => ({ ...txn, accountName: account.name, accountMasked: account.masked })),
  );

  const targetAccount = accounts.find((item) => item.id === accountId);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Math.round(Number.parseFloat(amount) * 100) / 100;
    if (!targetAccount) {
      setError('Select the account to deposit to.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter an amount greater than $0.00.');
      return;
    }
    if (value > 5000) {
      setError('Application deposit entries are limited to $5,000.');
      return;
    }
    setError(null);
    setLastAmt(value);
    setRefCode(`MD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
    setStage('processing');
  };

  const finishDeposit = useCallback(() => {
    if (targetAccount && lastAmt > 0) {
      onDeposit(targetAccount.id, lastAmt);
    }
    setAmount('');
    setStage('done');
  }, [lastAmt, onDeposit, targetAccount]);

  return (
    <div className="app-screen-pad">
      <h1 className="app-page-title">Deposits</h1>
      <p className="app-view-intro">Record a deposit adjustment in this application. No check image is captured and no funds are sent or verified.</p>

      <section className="app-card" aria-labelledby="dep-title">
        {stage === 'form' && (
          <div className="pay-stage-enter">
            <h2 className="app-card-title" id="dep-title">
              Record a Deposit
            </h2>
            <form onSubmit={submit} noValidate>
              <div className="tf-field">
                <label className="tf-label" htmlFor="dep-to">
                  To
                </label>
                <span className="tf-select">
                  <select id="dep-to" value={accountId} onChange={(event) => setAccountId(event.target.value)}>
                    <option value=""></option>
                    {accounts.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} {account.masked}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="tf-chev" />
                </span>
              </div>
              <div className="tf-field">
                <label className="tf-label" htmlFor="dep-amount">
                  Amount
                </label>
                <span className="tf-amount pay-amount-box">
                  <span className="tf-dollar" aria-hidden="true">
                    $
                  </span>
                  <input
                    id="dep-amount"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
                  />
                </span>
              </div>
              {error && (
                <p className="tf-error pay-shake" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="tf-continue pay-btn-shine">
                RECORD DEPOSIT
              </button>
            </form>
            <p className="app-small">This records an application-only deposit entry. It does not capture a check, create a deposit claim, or confirm funds availability.</p>
          </div>
        )}

        {stage === 'processing' && (
          <PaymentProcessingStage
            amount={lastAmt}
            headline="Recording Application Adjustment"
            steps={[
              'Validating the amount and selected account',
              'Saving an application-only ledger entry',
              `Updating the displayed ${targetAccount?.name ?? 'account'} balance`,
            ]}
            onComplete={finishDeposit}
          />
        )}

        {stage === 'done' && targetAccount && (
          <PaymentSuccessCelebration
            title="Application Deposit Recorded"
            subtitle={`Application balance adjusted for ${targetAccount.name} ${targetAccount.masked}`}
            amount={lastAmt}
            reference={refCode}
            railBadge="SIMULATED DEPOSIT ENTRY"
            rows={[
              { label: 'Deposit Account', value: `${targetAccount.name} ${targetAccount.masked}` },
              { label: 'Record status', value: 'Application record only; no funds availability determination' },
              { label: 'Displayed balance', value: money(targetAccount.available) },
            ]}
            primaryAction={{
              label: 'DEPOSIT ANOTHER CHECK',
              onClick: () => setStage('form'),
            }}
          />
        )}
      </section>

      <h2 className="app-section-title">Pending deposits</h2>
      {pending.length === 0 ? (
        <p className="app-empty">You have no pending deposits.</p>
      ) : (
        <ul className="app-list">
          {pending.map((item) => (
            <li key={`${item.accountName}-${item.id}`} className="app-list-row">
              <span className="app-list-main">
                <strong>{item.description}</strong>
                <small>
                  {item.accountName} {item.accountMasked} · {item.date}
                </small>
              </span>
              <span className="app-list-side is-pos">{signedMoney(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ================================================================== Profile */
export function ProfileScreen({
  user,
  onUpdate,
}: {
  user: AppUser;
  onUpdate: (patch: Partial<AppUser>) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startEdit = () => {
    setEmail(user.email);
    setPhone(user.phone);
    setNotice(null);
    setError(null);
    setEditing(true);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }
    setError(null);
    try {
      await onUpdate({ email: email.trim(), phone: phone.trim() });
      setEditing(false);
      setNotice('Contact information updated.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Contact information could not be saved.');
    }
  };

  return (
    <div className="app-screen-pad">
      <h1 className="app-page-title">Profile</h1>

      <div className="pf-head">
        <span className="app-avatar app-avatar--lg" aria-hidden="true">
          {user.initials}
        </span>
        <div>
          <h2 className="pf-name">{user.name}</h2>
          <p className="pf-sub">
            @{user.username} · Member since {user.memberSince}
          </p>
        </div>
      </div>

      {notice && (
        <p className="app-inline-note" role="status">
          {notice}
        </p>
      )}

      {!editing ? (
        <>
          <dl className="pf-list">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user.phone}</dd>
            </div>
            <div>
              <dt>Mailing address</dt>
              <dd>
                {user.address[0]}
                <br />
                {user.address[1]}
              </dd>
            </div>
            <div>
              <dt>Username</dt>
              <dd>{user.username}</dd>
            </div>
          </dl>
          <button type="button" className="tf-continue" onClick={startEdit}>
            EDIT CONTACT INFORMATION
          </button>
        </>
      ) : (
        <form onSubmit={save} noValidate>
          <div className="tf-field">
            <label className="tf-label" htmlFor="pf-email">
              Email
            </label>
            <span className="tf-amount">
              <input
                id="pf-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </span>
          </div>
          <div className="tf-field">
            <label className="tf-label" htmlFor="pf-phone">
              Phone
            </label>
            <span className="tf-amount">
              <input
                id="pf-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </span>
          </div>
          {error && (
            <p className="tf-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="tf-continue">
            SAVE CHANGES
          </button>
          <button type="button" className="tf-back-link" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      )}

      <p className="app-small pf-foot">
        Need to update your mailing address or legal name? Visit a financial center or call 800.797.5790.
      </p>
    </div>
  );
}

/* ================================================================== Settings */
export function SettingsScreen({
  settings,
  onChange,
  onPasswordChange,
}: {
  settings: AppSettings;
  onChange: (key: keyof AppSettings, value: boolean) => void;
  onPasswordChange: (currentPassword: string, newPassword: string) => Promise<void>;
}) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwNotice, setPwNotice] = useState<string | null>(null);

  const alertKeys: (keyof AppSettings)[] = ['lowBalance', 'largeTxn', 'billReminders'];
  const securityKeys: (keyof AppSettings)[] = ['twoStep'];

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!current) {
      setPwError('Enter your current password.');
      return;
    }
    if (next.length < 8 || next.length > 32) {
      setPwError('Your new password must be 8–32 characters long.');
      return;
    }
    if (next !== confirm) {
      setPwError('The new passwords do not match.');
      return;
    }
    setPwError(null);
    try {
      await onPasswordChange(current, next);
      setPwNotice('Password updated. Use your new password the next time you sign in.');
      setCurrent(''); setNext(''); setConfirm('');
    } catch (cause) {
      setPwError(cause instanceof Error ? cause.message : 'Password could not be changed.');
    }
  };

  return (
    <div className="app-screen-pad">
      <h1 className="app-page-title">Settings</h1>
      <p className="app-view-intro">Manage alerts, sign-in preferences and your password.</p>

      <h2 className="app-section-title" id="settings-alerts">
        Alerts &amp; Notifications
      </h2>
      <ul className="st-list">
        {alertKeys.map((key) => (
          <li key={key} className="st-row">
            <span className="st-row-main">
              <strong>{SETTING_LABELS[key].label}</strong>
              <small>{SETTING_LABELS[key].description}</small>
            </span>
            <Toggle checked={settings[key]} label={SETTING_LABELS[key].label} onChange={(value) => onChange(key, value)} />
          </li>
        ))}
      </ul>

      <h2 className="app-section-title" id="settings-security">
        Security
      </h2>
      <ul className="st-list">
        {securityKeys.map((key) => (
          <li key={key} className="st-row">
            <span className="st-row-main">
              <strong>{SETTING_LABELS[key].label}</strong>
              <small>{SETTING_LABELS[key].description}</small>
            </span>
            <Toggle checked={settings[key]} label={SETTING_LABELS[key].label} onChange={(value) => onChange(key, value)} />
          </li>
        ))}
      </ul>

      <h2 className="app-section-title" id="settings-password">
        Change Password
      </h2>
      <form className="st-password" onSubmit={changePassword} noValidate>
        <div className="tf-field">
          <label className="tf-label" htmlFor="pw-current">
            Current password
          </label>
          <span className="tf-amount">
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
            />
          </span>
        </div>
        <div className="tf-field">
          <label className="tf-label" htmlFor="pw-new">
            New password
          </label>
          <span className="tf-amount">
            <input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
            />
          </span>
        </div>
        <div className="tf-field">
          <label className="tf-label" htmlFor="pw-confirm">
            Confirm new password
          </label>
          <span className="tf-amount">
            <input
              id="pw-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </span>
        </div>
        {pwError && (
          <p className="tf-error" role="alert">
            {pwError}
          </p>
        )}
        {pwNotice && (
          <p className="app-inline-note" role="status">
            {pwNotice}
          </p>
        )}
        <button type="submit" className="tf-continue">
          UPDATE PASSWORD
        </button>
        <p className="app-small">Use 8–32 characters. Do not reuse a password from another site.</p>
      </form>
    </div>
  );
}

/* ================================================================== Messages */
export function MessagesScreen({
  messages,
  onRead,
  onSend,
}: {
  messages: AppMessage[];
  onRead: (id: string) => void;
  onSend: (body: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const unread = messages.filter((message) => !message.read).length;
  const chronological = [...messages].reverse();

  useEffect(() => {
    const firstUnread = messages.find((message) => !message.read);
    if (firstUnread) onRead(firstUnread.id);
  }, [unread]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError('');
    try {
      await onSend(body);
      setDraft('');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Your message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="app-screen-pad">
      <div className="support-chat-heading">
        <span className="support-chat-icon" aria-hidden="true"><MessageCircle size={21} /></span>
        <div>
          <h1 className="app-page-title">Secure support chat</h1>
          <p className="app-view-intro">
            {unread > 0 ? `${unread} unread message${unread === 1 ? '' : 's'}. ` : ''}Your messages are shared with the support team and visible to the Super Administrator. Never include passwords or full account numbers.
          </p>
        </div>
      </div>

      <section className="support-chat-panel" aria-label="Support conversation">
        <div className="support-chat-transcript" aria-live="polite">
          {chronological.length === 0 ? (
            <div className="support-chat-empty">
              <MessageCircle size={28} aria-hidden="true" />
              <strong>Start a secure conversation</strong>
              <span>Send a message to reach the support team.</span>
            </div>
          ) : chronological.map((message) => {
            const fromCustomer = message.sender === 'customer';
            return (
              <article key={message.id} className={`support-chat-message${fromCustomer ? ' is-customer' : ' is-support'}`}>
                <div className="support-chat-byline">{fromCustomer ? 'You' : (message.senderName || 'Support team')} · {message.date}</div>
                <div className="support-chat-bubble">
                  {message.subject && message.subject !== 'Secure support chat' && <strong>{message.subject}</strong>}
                  {message.transactionLink && <small className="support-transaction-reference">About transaction: {message.transactionLink.transactionDescription} · {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(message.transactionLink.transactionAmount)}</small>}
                  <p>{message.body}</p>
                </div>
                {!fromCustomer && !message.read && <span className="support-chat-unread">New reply</span>}
              </article>
            );
          })}
        </div>

        <form className="support-chat-composer" onSubmit={(event) => void submit(event)}>
          {sendError && <p className="support-chat-error" role="alert">{sendError}</p>}
          <label className="sr-only" htmlFor="support-chat-message">Write a secure message</label>
          <textarea
            id="support-chat-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write your message…"
            maxLength={2000}
            rows={3}
            required
          />
          <div className="support-chat-composer-footer">
            <span>Do not share passwords or full account numbers.</span>
            <button type="submit" disabled={sending || !draft.trim()}>
              <Send size={16} aria-hidden="true" /> {sending ? 'Sending…' : 'Send message'}
            </button>
          </div>
        </form>
      </section>
      <p className="app-small">For immediate assistance, contact the support number listed on your account.</p>
    </div>
  );
}

/* Re-export so the dashboard can show a reference date in transfer confirmations. */
export const APP_TODAY = EXAMPLE_TODAY;
