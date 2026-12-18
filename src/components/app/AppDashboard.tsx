import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { navigate, type Route } from '../../router';
import {
  type AppAccount,
  type AppExternalAccount,
  type AppMessage,
  type AppSettings,
  type AppTxn,
  type AppUser,
} from './appData';
import CsiShell from './CsiShell';
import AppAccounts from './AppAccounts';
import AccountsList from './AccountsList';
import AccountDetail from './AccountDetail';
import TransferScreen, { type TransferInput } from './TransferScreen';
import AppLocations from './AppLocations';
import { DepositsScreen, MessagesScreen, ProfileScreen, SettingsScreen } from './OtherScreens';

const EMPTY_SETTINGS: AppSettings = { lowBalance: false, largeTxn: false, depositAlerts: false, billReminders: false, fingerprint: false, faceId: false, twoStep: false };

type ApiAccount = { id: string; name: string; type: string; mask?: string; accountNumber?: string; routingNumber?: string; balance: number; createdAt?: string; openedDate?: string; transactions?: Array<Record<string, unknown>> };
type ApiPayee = { id: string; name: string; accountNumber?: string; category?: string };
type ApiCustomer = { id: string; username: string; fullName: string; email: string; phone?: string; address?: string; createdAt?: string; accounts: ApiAccount[]; payees?: ApiPayee[]; externalAccounts?: AppExternalAccount[]; messages?: Array<Record<string, unknown>>; preferences?: Record<string, boolean> };

function formatTransactionDate(value: string): string {
  const datePart = value.slice(0, 10);
  const isoDate = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDate) {
    const [, year, month, day] = isoDate;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('en-US');
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US');
}

function formatMemberDate(value: string): string {
  const isoDate = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = isoDate
    ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function mapCustomer(data: ApiCustomer) {
  const reviewMessageByTransaction = new Map<string, string>();
  for (const item of data.messages || []) {
    const link = item.transactionLink && typeof item.transactionLink === 'object' ? item.transactionLink as Record<string, unknown> : null;
    const transactionId = String(link?.transactionId || '');
    const subject = String(item.subject || '').toLowerCase();
    const body = String(item.body || '').trim();
    if (transactionId && body && (subject.includes('placed on hold') || subject.includes('released from review')) && !reviewMessageByTransaction.has(transactionId)) {
      reviewMessageByTransaction.set(transactionId, body);
    }
  }
  const accounts: AppAccount[] = (data.accounts || []).map((account) => {
    const type = String(account.type || 'Account').split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ');
    const transactions: AppTxn[] = (account.transactions || []).map((txn, index) => {
      const category = String(txn.category || txn.type || txn.description || 'Transaction').toLowerCase();
      const type: AppTxn['type'] = category.includes('deposit') ? 'Deposit' : category.includes('withdraw') ? 'Withdrawal' : category.includes('transfer') || category === 'ach' || category === 'wire' ? 'Transfer' : category.includes('card') || category.includes('purchase') ? 'Card' : 'Payment';
      const rawDate = String(txn.date || '');
      const date = formatTransactionDate(rawDate);
      const reviewStatus = String(txn.transferReviewStatus || '').toLowerCase();
      const status: AppTxn['status'] = reviewStatus === 'held' ? 'On Hold' : reviewStatus === 'released' ? 'Released' : String(txn.status).toLowerCase() === 'pending' ? 'Pending' : 'Posted';
      return { id: String(txn.id || `${account.id}-${index}`), description: String(txn.description || type), amount: Number(txn.amount || 0), date, status, reviewMessage: txn.transferReviewMessage ? String(txn.transferReviewMessage) : reviewMessageByTransaction.get(String(txn.id || '')), type };
    });
    const last4 = String(account.mask || '').replace(/\\D/g, '').slice(-4);
    return { id: account.id, name: account.name, masked: last4 ? `x${last4}` : '', accountNumber: String(account.accountNumber || (last4 ? `••••${last4}` : 'Not available')), routingNumber: String(account.routingNumber || ''), type, group: type === 'Checking' ? 'Checking Accounts' : type === 'Savings' ? 'Savings Accounts' : `${type} Accounts`, available: Number(account.balance || 0), current: Number(account.balance || 0), opened: account.createdAt ? new Date(account.createdAt).toLocaleDateString('en-US') : '', transactions };
  });
  const payees = data.payees || [];
  const externalAccounts: AppExternalAccount[] = (data.externalAccounts || []).map((account) => ({
    id: String(account.id), name: String(account.name), bankName: String(account.bankName || ''), routingNumber: String(account.routingNumber),
    accountNumber: String(account.accountNumber), accountType: account.accountType === 'savings' ? 'savings' : 'checking',
    rails: Array.isArray(account.rails) ? account.rails.filter((rail): rail is 'ach' | 'wire' => rail === 'ach' || rail === 'wire') : [],
    lastUsedAt: String(account.lastUsedAt || ''),
  }));
  const messages: AppMessage[] = (data.messages || []).map((item, index) => ({ id: String(item.id || index), subject: String(item.subject || 'Secure message'), preview: String(item.preview || item.body || ''), body: String(item.body || ''), date: String(item.createdAt || item.date || ''), read: Boolean(item.readByCustomer ?? item.readAt ?? item.read), sender: String(item.sender || 'advisor'), senderName: String(item.senderName || ''), transactionLink: (item.transactionLink || null) as AppMessage['transactionLink'] }));
  const preferences = data.preferences || {};
  const membershipDates = (data.accounts || [])
    .map((account) => account.openedDate || account.createdAt)
    .filter((value): value is string => Boolean(value) && !Number.isNaN(new Date(value as string).getTime()))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  const memberSince = formatMemberDate(membershipDates[0] || data.createdAt || '');
  const settings = { ...EMPTY_SETTINGS, lowBalance: preferences.balanceAlerts ?? false, largeTxn: preferences.transactionAlerts ?? false, depositAlerts: preferences.depositAlerts ?? false, billReminders: preferences.paymentReminders ?? false, twoStep: Boolean((data as ApiCustomer & { security?: { twoFactor?: boolean } }).security?.twoFactor) };
  const profile: AppUser = { name: data.fullName || data.username, initials: (data.fullName || data.username).split(/\\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase(), username: data.username, email: data.email || '', phone: data.phone || '', address: data.address ? [data.address] : [], memberSince };
  return { accounts, payees, externalAccounts, messages, settings, profile };
}

export default function AppDashboard({ route }: { route: Route }) {
  const rest = route.segments.slice(1);
  const screen = rest[0] ?? 'dashboard';
  const param = rest[1];

  const [accounts, setAccounts] = useState<AppAccount[]>([]);
  const [messages, setMessages] = useState<AppMessage[]>([]);
  const [payees, setPayees] = useState<ApiPayee[]>([]);
  const [externalAccounts, setExternalAccounts] = useState<AppExternalAccount[]>([]);
  const [settings, setSettings] = useState<AppSettings>(EMPTY_SETTINGS);
  const [user, setUser] = useState<AppUser>({ name: '', initials: '', username: '', email: '', phone: '', address: [], memberSince: '' });
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadCustomer = async () => {
    const response = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
    if (response.status === 401 || response.status === 403) {
      navigate('/app-login');
      return;
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.user) throw new Error(result.error || 'Unable to load your customer account.');
    const mapped = mapCustomer(result.user as ApiCustomer);
    setAccounts(mapped.accounts);
    setMessages(mapped.messages); setPayees(mapped.payees); setExternalAccounts(mapped.externalAccounts);
    setSettings(mapped.settings);
    setUser(mapped.profile);
    setAuthError(null);
  };

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) { navigate('/app-login'); return null; }
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.user) throw new Error(result.error || 'Unable to load your customer account.');
        return mapCustomer(result.user as ApiCustomer);
      })
      .then((mapped) => { if (active && mapped) { setAccounts(mapped.accounts); setMessages(mapped.messages); setPayees(mapped.payees); setExternalAccounts(mapped.externalAccounts); setSettings(mapped.settings); setUser(mapped.profile); } })
      .catch((cause) => { if (active) setAuthError(cause instanceof Error ? cause.message : 'Unable to load your account.'); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (screen !== 'messages' || authLoading) return;
    let active = true;
    const refreshMessages = async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
        if (!response.ok) return;
        const result = await response.json().catch(() => ({}));
        if (active && result.user) setMessages(mapCustomer(result.user as ApiCustomer).messages);
      } catch {
        // Keep the current conversation visible during a temporary network interruption.
      }
    };
    const timer = window.setInterval(() => void refreshMessages(), 8000);
    return () => { active = false; window.clearInterval(timer); };
  }, [screen, authLoading]);

  const unread = messages.filter((message) => !message.read).length;

  const applyApiUser = (apiUser: ApiCustomer) => {
    const mapped = mapCustomer(apiUser);
    setAccounts(mapped.accounts);
    setMessages(mapped.messages); setPayees(mapped.payees); setExternalAccounts(mapped.externalAccounts);
    setSettings(mapped.settings);
    setUser(mapped.profile);
  };

  const transfer = async (input: TransferInput) => {
    const endpoint = input.rail === 'p2p'
      ? '/api/zelle'
      : input.rail === 'billpay'
        ? '/api/billpay'
        : input.rail === 'ach'
          ? '/api/ach'
          : input.rail === 'wire'
            ? '/api/wires'
            : '/api/transfers';
    const payload = input.rail === 'p2p'
      ? { to: input.recipientContact || input.payeeName, amount: input.amount, memo: input.memo }
      : input.rail === 'billpay'
        ? { fromId: input.fromId, payeeId: input.payeeId, amount: input.amount, memo: input.memo }
        : input.rail === 'ach'
          ? { fromId: input.fromId, recipient: input.payeeName, bankName: input.bankName, routingNumber: input.routingNumber, accountNumber: input.accountNumber, accountType: input.accountType, amount: input.amount, memo: input.memo }
          : input.rail === 'wire'
            ? { fromId: input.fromId, recipient: input.payeeName, bankName: input.bankName, routingNumber: input.routingNumber, accountNumber: input.accountNumber, accountType: input.accountType, amount: input.amount, wireType: 'domestic', memo: input.memo }
            : { fromId: input.fromId, toId: input.toId, amount: input.amount, memo: input.memo };
    const response = await fetch(endpoint, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'This request could not be completed.');
    if (result.user) applyApiUser(result.user as ApiCustomer);
    return { transactionId: String(result.transactionId || result.transfer?.id || '') };
  };

  const addPayee = async (name: string, accountNumber: string): Promise<ApiPayee> => {
    const response = await fetch('/api/payees', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, accountNumber, category: 'Other' }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.user || !result.payee) throw new Error(result.error || 'Payee could not be saved.');
    applyApiUser(result.user as ApiCustomer);
    return result.payee as ApiPayee;
  };

  const deleteExternalAccount = async (accountId: string) => {
    const response = await fetch(`/api/external-accounts/${encodeURIComponent(accountId)}`, { method: 'DELETE', credentials: 'same-origin' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.user) throw new Error(result.error || 'Saved external account could not be deleted.');
    applyApiUser(result.user as ApiCustomer);
  };

  const deposit = async (accountId: string, amount: number) => {
    try {
      const response = await fetch('/api/deposit', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accountId, amount }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Deposit request could not be recorded.');
      if (result.user) applyApiUser(result.user as ApiCustomer);
    } catch (cause) {
      setAuthError(cause instanceof Error ? cause.message : 'Deposit request could not be recorded.');
    }
  };

  const downloadActivityCsv = (account: AppAccount) => {
    const rows = [['Date', 'Description', 'Type', 'Amount', 'Status'], ...account.transactions.map((transaction) => [transaction.date, transaction.description, transaction.type, transaction.amount.toFixed(2), transaction.status])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `account-activity-${account.id}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadActivityPdf = (account: AppAccount) => {
    const pdf = new jsPDF();
    pdf.setFontSize(17); pdf.text('Account Activity Summary', 16, 18);
    pdf.setFontSize(10); pdf.text(`${account.name} ${account.masked}`, 16, 27);
    pdf.text(`Current application balance: ${account.available.toFixed(2)}`, 16, 34);
    pdf.text('Not an official bank statement. Activity shown is application data only.', 16, 42);
    let y = 54;
    pdf.setFont('helvetica', 'bold'); pdf.text('Date', 16, y); pdf.text('Description', 44, y); pdf.text('Amount', 152, y); pdf.setFont('helvetica', 'normal');
    for (const transaction of account.transactions) {
      y += 7;
      if (y > 275) { pdf.addPage(); y = 18; }
      const desc = pdf.splitTextToSize(transaction.description, 95) as string[];
      pdf.text(transaction.date || '', 16, y);
      pdf.text(desc.slice(0, 2), 44, y);
      pdf.text(transaction.amount.toFixed(2), 152, y);
      y += (desc.length > 1 ? 5 : 0);
    }
    pdf.save(`account-activity-${account.id}.pdf`);
  };

  const markRead = (_id: string) => {
    void fetch('/api/messages/read', { method: 'POST', credentials: 'same-origin' })
      .then(async (response) => { const result = await response.json().catch(() => ({})); if (!response.ok || !result.user) throw new Error(result.error || 'Messages could not be updated.'); applyApiUser(result.user as ApiCustomer); })
      .catch((cause) => setAuthError(cause instanceof Error ? cause.message : 'Messages could not be updated.'));
  };

  if (authLoading) return <main className="app-auth-loading" role="status" aria-live="polite"><span className="app-auth-spinner" aria-hidden="true" /><span>Loading your account…</span></main>;
  if (authError) return <main className="csi-auth-status" role="alert"><p>{authError}</p><button type="button" onClick={() => { setAuthLoading(true); void loadCustomer().catch((cause) => setAuthError(cause instanceof Error ? cause.message : 'Unable to load your account.')).finally(() => setAuthLoading(false)); }}>Try again</button><button type="button" onClick={() => navigate('/app-login')}>Return to sign in</button></main>;

  /* ---------- Locations screen keeps its dedicated full-screen map chrome ---------- */
  if (screen === 'locations') {
    return <AppLocations />;
  }

  /* ---------- Accounts Overview ---------- */
  if (screen === 'dashboard' || !screen) {
    return (
      <CsiShell activeKey="overview" unread={unread} customerName={user.name} customerInitials={user.initials}>
        <AppAccounts accounts={accounts} onOpenAccount={(id) => navigate(`/dashboard/account/${id}`)} />
      </CsiShell>
    );
  }

  /* ---------- Operational Digital Banking Views ---------- */
  let content: React.ReactNode;
  switch (screen) {
    case 'account': {
      const account = accounts.find((item) => item.id === param) ?? accounts[0];
      content = account ? (
        <div className="csi-card-surface">
          <AccountDetail account={account} accounts={accounts} />
        </div>
      ) : <div className="csi-card-surface app-screen-pad"><h1 className="app-page-title">Account details</h1><p>No accounts are associated with this customer profile.</p></div>;
      break;
    }
    case 'accounts':
      content = (
        <div className="csi-card-surface">
          <AccountsList accounts={accounts} />
        </div>
      );
      break;
    case 'transfers':
      content = (
        <div className="csi-card-surface">
          <TransferScreen mode={param === 'activity' ? 'activity' : 'new'} accounts={accounts} payees={payees} externalAccounts={externalAccounts} onTransfer={transfer} onAddPayee={addPayee} onDeleteExternalAccount={deleteExternalAccount} />
        </div>
      );
      break;
    case 'deposits':
      content = (
        <div className="csi-card-surface">
          <DepositsScreen accounts={accounts} onDeposit={deposit} />
        </div>
      );
      break;
    case 'profile':
      content = (
        <div className="csi-card-surface">
          <ProfileScreen user={user} onUpdate={async (patch) => {
            const response = await fetch('/api/profile', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fullName: patch.name || user.name, email: patch.email || user.email, phone: patch.phone || user.phone, address: (patch.address || user.address).join(', ') }) });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.user) throw new Error(result.error || 'Profile could not be saved.');
            applyApiUser(result.user as ApiCustomer);
          }} />
        </div>
      );
      break;
    case 'settings':
      content = (
        <div className="csi-card-surface">
          <SettingsScreen
            settings={settings}
            onPasswordChange={async (currentPassword, newPassword) => {
              const response = await fetch('/api/auth/change-password', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newPassword }) });
              const result = await response.json().catch(() => ({}));
              if (!response.ok) throw new Error(result.error || 'Password could not be changed.');
            }}
            onChange={(key, value) => {
              const securityKey = key === 'twoStep';
              const apiKey = securityKey ? 'twoFactor' : ({ lowBalance: 'balanceAlerts', largeTxn: 'transactionAlerts', depositAlerts: 'depositAlerts', billReminders: 'paymentReminders' } as Partial<Record<keyof AppSettings, string>>)[key];
              if (!apiKey) return;
              void fetch(securityKey ? '/api/security/settings' : '/api/settings/preferences', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ [apiKey]: value }) })
                .then(async (response) => { const result = await response.json().catch(() => ({})); if (!response.ok || !result.user) throw new Error(result.error || 'Alert preferences could not be saved.'); applyApiUser(result.user as ApiCustomer); })
                .catch((cause) => setAuthError(cause instanceof Error ? cause.message : 'Alert preferences could not be saved.'));
            }}
          />
        </div>
      );
      break;
    case 'messages':
      content = (
        <div className="csi-card-surface">
          <MessagesScreen
            messages={messages}
            onRead={markRead}
            onSend={async (body) => {
              const response = await fetch('/api/messages', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject: 'Secure support chat', category: 'general', body }),
              });
              const result = await response.json().catch(() => ({}));
              if (!response.ok || !result.user) throw new Error(result.error || 'Your message could not be sent. Please try again.');
              applyApiUser(result.user as ApiCustomer);
            }}
          />
        </div>
      );
      break;
    case 'reports':
      content = (
        <div className="csi-card-surface app-screen-pad">
          <h1 className="app-page-title">Reports</h1>
          <p className="app-view-intro">Export transaction activity recorded for your application accounts. These files are not bank-issued reports.</p>
          {accounts.length ? <ul className="app-list">{accounts.map((account) => <li key={account.id} className="app-list-row"><span className="app-list-main"><strong>{account.name} {account.masked}</strong><small>{account.transactions.length} recorded transactions · CSV</small></span><button type="button" className="dmod-btn dmod-btn--sm dmod-btn--outline" onClick={() => downloadActivityCsv(account)}>Download</button></li>)}</ul> : <p>No account activity is available for export.</p>}
        </div>
      );
      break;
    case 'documents':
      content = (
        <div className="csi-card-surface app-screen-pad">
          <h1 className="app-page-title">Documents &amp; eStatements</h1>
          <p className="app-view-intro">Download an account activity summary generated from this application’s records. These are not official bank statements or tax documents.</p>
          {accounts.length ? <ul className="app-list">{accounts.map((account) => <li key={account.id} className="app-list-row"><span className="app-list-main"><strong>{account.name} {account.masked}</strong><small>Application activity summary · PDF</small></span><button type="button" className="dmod-btn dmod-btn--sm dmod-btn--outline" onClick={() => downloadActivityPdf(account)}>Download</button></li>)}</ul> : <p>No account documents are available.</p>}
        </div>
      );
      break;
    default:
      content = <AppAccounts accounts={accounts} onOpenAccount={(id) => navigate(`/dashboard/account/${id}`)} />;
  }

  return (
    <CsiShell activeKey={screen} unread={unread} customerName={user.name} customerInitials={user.initials}>
      {content}
    </CsiShell>
  );
}
