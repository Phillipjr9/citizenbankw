import { useEffect, useState } from 'react';
import { navigate, type Route } from '../../router';
import {
  APP_USER,
  EXAMPLE_TODAY,
  INITIAL_ACCOUNTS,
  INITIAL_MESSAGES,
  INITIAL_SETTINGS,
  type AppAccount,
  type AppMessage,
  type AppSettings,
  type AppUser,
} from './appData';
import CsiShell from './CsiShell';
import AppAccounts from './AppAccounts';
import AccountsList from './AccountsList';
import AccountDetail from './AccountDetail';
import TransferScreen, { type TransferInput } from './TransferScreen';
import AppLocations from './AppLocations';
import { DepositsScreen, MessagesScreen, ProfileScreen, SettingsScreen } from './OtherScreens';

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, value: T) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* browser storage may be unavailable */ }
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export default function AppDashboard({ route }: { route: Route }) {
  const rest = route.segments.slice(1);
  const screen = rest[0] ?? 'dashboard';
  const param = rest[1];

  const [accounts, setAccounts] = useState<AppAccount[]>(() => loadLocal('citizens-preview-accounts', INITIAL_ACCOUNTS));
  const [messages, setMessages] = useState<AppMessage[]>(() => loadLocal('citizens-preview-messages', INITIAL_MESSAGES));
  const [settings, setSettings] = useState<AppSettings>(() => loadLocal('citizens-preview-settings', INITIAL_SETTINGS));
  const [user, setUser] = useState<AppUser>(() => loadLocal('citizens-preview-profile', APP_USER));
  const [docNotice, setDocNotice] = useState<string | null>(null);

  useEffect(() => { saveLocal('citizens-preview-accounts', accounts); }, [accounts]);
  useEffect(() => { saveLocal('citizens-preview-messages', messages); }, [messages]);
  useEffect(() => { saveLocal('citizens-preview-settings', settings); }, [settings]);
  useEffect(() => { saveLocal('citizens-preview-profile', user); }, [user]);

  const unread = messages.filter((message) => !message.read).length;

  const transfer = (input: TransferInput) => {
    setAccounts((previous) => {
      const from = previous.find((account) => account.id === input.fromId);
      if (!from) return previous;
      const stamp = Date.now();
      const short = (name: string) => name.replace(/\s+\d+$/, '').toUpperCase();

      /* External Bill Pay or SPIN P2P Payment */
      if (input.rail === 'billpay' || input.rail === 'p2p') {
        const prefix = input.rail === 'billpay' ? 'BILL PAYMENT' : 'SPIN P2P';
        const target = (input.payeeName ?? 'RECIPIENT').toUpperCase();
        return previous.map((account) =>
          account.id === from.id
            ? {
                ...account,
                available: round2(account.available - input.amount),
                current: round2(account.current - input.amount),
                transactions: [
                  {
                    id: `p${stamp}`,
                    description: `${prefix} - ${target} (Pending)`,
                    amount: -input.amount,
                    date: EXAMPLE_TODAY,
                    status: 'Pending' as const,
                    type: 'Payment' as const,
                  },
                  ...account.transactions,
                ],
              }
            : account,
        );
      }

      /* Internal Account-to-Account Transfer */
      const to = previous.find((account) => account.id === input.toId);
      if (!to) return previous;
      return previous.map((account) => {
        if (account.id === from.id) {
          return {
            ...account,
            available: round2(account.available - input.amount),
            current: round2(account.current - input.amount),
            transactions: [
              {
                id: `x${stamp}`,
                description: `INTERNET XFR TO ${short(to.name)} ${to.masked} (Pending)`,
                amount: -input.amount,
                date: EXAMPLE_TODAY,
                status: 'Pending' as const,
                type: 'Transfer' as const,
              },
              ...account.transactions,
            ],
          };
        }
        if (account.id === to.id) {
          return {
            ...account,
            available: round2(account.available + input.amount),
            current: round2(account.current + input.amount),
            transactions: [
              {
                id: `x${stamp + 1}`,
                description: `INTERNET XFR FRM ${short(from.name)} ${from.masked} (Pending)`,
                amount: input.amount,
                date: EXAMPLE_TODAY,
                status: 'Pending' as const,
                type: 'Transfer' as const,
              },
              ...account.transactions,
            ],
          };
        }
        return account;
      });
    });
  };

  const deposit = (accountId: string, amount: number) => {
    setAccounts((previous) =>
      previous.map((account) =>
        account.id === accountId
          ? {
              ...account,
              available: round2(account.available + amount),
              current: round2(account.current + amount),
              transactions: [
                {
                  id: `d${Date.now()}`,
                  description: 'MOBILE DEPOSIT - CHECK (Pending)',
                  amount,
                  date: EXAMPLE_TODAY,
                  status: 'Pending' as const,
                  type: 'Deposit' as const,
                },
                ...account.transactions,
              ],
            }
          : account,
      ),
    );
  };

  const markRead = (id: string) => {
    setMessages((previous) => previous.map((message) => (message.id === id ? { ...message, read: true } : message)));
  };

  /* ---------- Locations screen keeps its dedicated full-screen map chrome ---------- */
  if (screen === 'locations') {
    return <AppLocations />;
  }

  /* ---------- Accounts Overview ---------- */
  if (screen === 'dashboard' || !screen) {
    return (
      <CsiShell activeKey="overview" unread={unread}>
        <AppAccounts accounts={accounts} onOpenAccount={(id) => navigate(`/dashboard/account/${id}`)} />
      </CsiShell>
    );
  }

  /* ---------- Operational Digital Banking Views ---------- */
  let content: React.ReactNode;
  switch (screen) {
    case 'account': {
      const account = accounts.find((item) => item.id === param) ?? accounts[0];
      content = (
        <div className="csi-card-surface">
          <AccountDetail account={account} accounts={accounts} />
        </div>
      );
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
          <ProfileScreen user={user} onUpdate={(patch) => setUser((previous) => ({ ...previous, ...patch }))} />
        </div>
      );
      break;
    case 'settings':
      content = (
        <div className="csi-card-surface">
          <SettingsScreen
            settings={settings}
            onChange={(key, value) => setSettings((previous) => ({ ...previous, [key]: value }))}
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
          <p className="app-view-intro">Download account activity and tax reports.</p>
          {docNotice && (
            <p className="dmod-notice" style={{ margin: '0 24px 14px' }} role="status">
              {docNotice}
            </p>
          )}
          <ul className="app-list">
            {['Account Activity Summary', 'Spending by Category', 'Bill Pay History', 'Tax Documents'].map((name) => (
              <li key={name} className="app-list-row">
                <span className="app-list-main">
                  <strong>{name}</strong>
                  <small>PDF report</small>
                </span>
                <button
                  type="button"
                  className="dmod-btn dmod-btn--sm dmod-btn--outline"
                  onClick={() => setDocNotice(`Generated PDF report: “${name}”.`)}
                >
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      );
      break;
    case 'documents':
      content = (
        <div className="csi-card-surface app-screen-pad">
          <h1 className="app-page-title">Documents &amp; eStatements</h1>
          <p className="app-view-intro">Monthly eStatements and year-end tax documents for your accounts.</p>
          {docNotice && (
            <p className="dmod-notice" style={{ margin: '0 24px 14px' }} role="status">
              {docNotice}
            </p>
          )}
          <ul className="app-list">
            {[
              'September 2026 Statement — Checking *7394',
              'August 2026 Statement — Checking *7394',
              'September 2026 Statement — Savings *2698',
              '2025 Year-End Tax Documents (1099-INT)',
            ].map((name) => (
              <li key={name} className="app-list-row">
                <span className="app-list-main">
                  <strong>{name}</strong>
                  <small>PDF Document</small>
                </span>
                <button
                  type="button"
                  className="dmod-btn dmod-btn--sm dmod-btn--outline"
                  onClick={() => setDocNotice(`Downloaded statement: “${name}”.`)}
                >
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      );
      break;
    default:
      content = <AppAccounts accounts={accounts} onOpenAccount={(id) => navigate(`/dashboard/account/${id}`)} />;
  }

  return (
    <CsiShell activeKey={screen} unread={unread}>
      {content}
    </CsiShell>
  );
}
