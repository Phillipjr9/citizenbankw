import { useEffect, useState } from 'react';
import { navigate, type Route } from '../../router';
import {
  type AppAccount,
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

type ApiAccount = { id: string; name: string; type: string; mask?: string; balance: number; createdAt?: string; transactions?: Array<Record<string, unknown>> };
type ApiCustomer = { id: string; username: string; fullName: string; email: string; phone?: string; address?: string; createdAt?: string; accounts: ApiAccount[]; messages?: Array<Record<string, unknown>>; preferences?: Record<string, boolean> };

function mapCustomer(data: ApiCustomer) {
  const accounts: AppAccount[] = (data.accounts || []).map((account) => {
    const type = String(account.type || 'Account').split('-').map((part) => part[0]?.toUpperCase() + part.slice(1)).join(' ');
    const transactions: AppTxn[] = (account.transactions || []).map((txn, index) => {
      const category = String(txn.category || txn.type || txn.description || 'Transaction').toLowerCase();
      const type: AppTxn['type'] = category.includes('deposit') ? 'Deposit' : category.includes('withdraw') ? 'Withdrawal' : category.includes('transfer') ? 'Transfer' : category.includes('card') || category.includes('purchase') ? 'Card' : 'Payment';
      const rawDate = String(txn.date || '');
      const date = rawDate.includes('T') ? new Date(rawDate).toLocaleDateString('en-US') : rawDate;
      return { id: String(txn.id || `${account.id}-${index}`), description: String(txn.description || type), amount: Number(txn.amount || 0), date, status: String(txn.status).toLowerCase() === 'pending' ? 'Pending' : 'Posted', type };
    });
    const last4 = String(account.mask || '').replace(/\\D/g, '').slice(-4);
    return { id: account.id, name: account.name, masked: last4 ? `x${last4}` : '', accountNumber: last4 ? `••••${last4}` : '', type, group: type === 'Checking' ? 'Checking Accounts' : type === 'Savings' ? 'Savings Accounts' : `${type} Accounts`, available: Number(account.balance || 0), current: Number(account.balance || 0), opened: account.createdAt ? new Date(account.createdAt).toLocaleDateString('en-US') : '', transactions };
  });
  const messages: AppMessage[] = (data.messages || []).map((item, index) => ({ id: String(item.id || index), subject: String(item.subject || 'Secure message'), preview: String(item.preview || item.body || ''), body: String(item.body || ''), date: String(item.createdAt || item.date || ''), read: Boolean(item.readByCustomer ?? item.readAt ?? item.read) }));
  const preferences = data.preferences || {};
  const settings = { ...EMPTY_SETTINGS, lowBalance: preferences.balanceAlerts ?? false, largeTxn: preferences.transactionAlerts ?? false, depositAlerts: preferences.depositAlerts ?? false, billReminders: preferences.paymentReminders ?? false, twoStep: Boolean((data as ApiCustomer & { security?: { twoFactor?: boolean } }).security?.twoFactor) };
  const profile: AppUser = { name: data.fullName || data.username, initials: (data.fullName || data.username).split(/\\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase(), username: data.username, email: data.email || '', phone: data.phone || '', address: data.address ? [data.address] : [], memberSince: data.createdAt ? new Date(data.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '' };
  return { accounts, messages, settings, profile };
}

export default function AppDashboard({ route }: { route: Route }) {
  const rest = route.segments.slice(1);
  const screen = rest[0] ?? 'dashboard';
  const param = rest[1];

  const [accounts, setAccounts] = useState<AppAccount[]>([]);
  const [messages, setMessages] = useState<AppMessage[]>([]);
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
    setMessages(mapped.messages);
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
      .then((mapped) => { if (active && mapped) { setAccounts(mapped.accounts); setMessages(mapped.messages); setSettings(mapped.settings); setUser(mapped.profile); } })
      .catch((cause) => { if (active) setAuthError(cause instanceof Error ? cause.message : 'Unable to load your account.'); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  const unread = messages.filter((message) => !message.read).length;

  const applyApiUser = (apiUser: ApiCustomer) => {
    const mapped = mapCustomer(apiUser);
    setAccounts(mapped.accounts);
    setMessages(mapped.messages);
    setSettings(mapped.settings);
    setUser(mapped.profile);
  };

  const transfer = async (input: TransferInput) => {
    try {
      const endpoint = input.rail === 'p2p' ? '/api/zelle' : input.rail === 'billpay' ? '/api/billpay' : '/api/transfers';
      const payload = input.rail === 'p2p'
        ? { to: input.recipientContact || input.payeeName, amount: input.amount }
        : input.rail === 'billpay'
          ? { fromId: input.fromId, payeeId: input.payeeName, amount: input.amount }
          : { fromId: input.fromId, toId: input.toId, amount: input.amount, memo: input.memo };
      const response = await fetch(endpoint, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'This request could not be completed.');
      if (result.user) applyApiUser(result.user as ApiCustomer);
    } catch (cause) {
      setAuthError(cause instanceof Error ? cause.message : 'This request could not be completed.');
    }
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

  const markRead = (_id: string) => {
    void fetch('/api/messages/read', { method: 'POST', credentials: 'same-origin' })
      .then(async (response) => { const result = await response.json().catch(() => ({})); if (!response.ok || !result.user) throw new Error(result.error || 'Messages could not be updated.'); applyApiUser(result.user as ApiCustomer); })
      .catch((cause) => setAuthError(cause instanceof Error ? cause.message : 'Messages could not be updated.'));
  };

  if (authLoading) return <main className="csi-auth-status" role="status">Loading your account…</main>;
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
          <TransferScreen mode={param === 'activity' ? 'activity' : 'new'} accounts={accounts} onTransfer={transfer} />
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
          <MessagesScreen messages={messages} onRead={markRead} />
        </div>
      );
      break;
    case 'reports':
      content = (
        <div className="csi-card-surface app-screen-pad">
          <h1 className="app-page-title">Reports</h1>
          <p className="app-view-intro">Reports are unavailable because this application is not connected to Citizens Bank reporting systems.</p>
        </div>
      );
      break;
    case 'documents':
      content = (
        <div className="csi-card-surface app-screen-pad">
          <h1 className="app-page-title">Documents &amp; eStatements</h1>
          <p className="app-view-intro">No statements or tax documents are available from a connected bank document service.</p>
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
