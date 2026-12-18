import { useMemo, useState } from 'react';
import { Link, navigate } from '../../router';
import { DownloadIcon, GlobeIcon, LocationIcon, PhoneIcon, SearchIcon } from '../../components/Icons';
import { money, type AppAccount } from './appData';
import logoColor from '../../assets/bank/logo-color.png';

type DashTab = 'accounts' | 'info';

function parseChartDate(value: string): Date | null {
  const usDate = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const parsed = usDate
    ? new Date(Number(usDate[3]), Number(usDate[1]) - 1, Number(usDate[2]))
    : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Monthly balance trend reconstructed from this account's dated ledger entries. */
function ActivityChart({ account }: { account: AppAccount }) {
  const width = 560;
  const height = 300;
  const padL = 70;
  const padR = 14;
  const padT = 20;
  const padB = 64;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const now = new Date();
  const currentBalance = Number(account.current ?? account.available) || 0;
  const transactions = account.transactions.flatMap((transaction) => {
    const date = parseChartDate(transaction.date);
    const amount = Number(transaction.amount);
    return date && Number.isFinite(amount) && date <= now ? [{ date, amount }] : [];
  });
  const points = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const laterActivity = transactions.reduce((sum, transaction) => transaction.date >= date ? sum + transaction.amount : sum, 0);
    return {
      date,
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      balance: currentBalance - laterActivity,
    };
  });
  points.push({ date: now, label: 'Today', balance: currentBalance });

  const values = points.map((point) => point.balance);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const padding = Math.max((rawMax - rawMin) * 0.12, Math.max(Math.abs(rawMax), 1) * 0.04, 1);
  const min = rawMin - padding;
  const max = rawMax + padding;
  const span = max - min || 1;
  const yFor = (value: number) => padT + ((max - value) / span) * plotH;
  const stepX = plotW / (points.length - 1);
  const tickValues = Array.from({ length: 5 }, (_, index) => max - (span * index) / 4);
  const compactMoney = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1,
  });

  return (
    <div className="rchart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Monthly account balance trend for ${account.name}, based on recorded transactions`}>
        {tickValues.map((value, index) => {
          const y = yFor(value);
          return (
            <g key={index}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} className="rchart-grid" />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" className="rchart-tick">
                {compactMoney.format(value)}
              </text>
            </g>
          );
        })}
        <polyline
          points={points.map((point, index) => `${padL + index * stepX},${yFor(point.balance)}`).join(' ')}
          className="rchart-line"
          fill="none"
        />
        {points.map((point, index) => (
          <circle key={point.date.toISOString()} cx={padL + index * stepX} cy={yFor(point.balance)} r={index === points.length - 1 ? '4.2' : '3'} className="rchart-dot">
            <title>{`${point.label}: ${money(point.balance)}`}</title>
          </circle>
        ))}
        {points.map((point, index) => index % 2 === 0 || index === points.length - 1 ? (
          <text
            key={point.date.toISOString()}
            x={padL + index * stepX}
            y={height - padB + 22}
            textAnchor="end"
            className="rchart-tick"
            transform={`rotate(-45 ${padL + index * stepX} ${height - padB + 22})`}
          >
            {point.label}
          </text>
        ) : null)}
      </svg>
      <div className="rchart-legend">
        <span className="rchart-swatch" aria-hidden="true" />
        Monthly balance · {account.name}
      </div>
    </div>
  );
}

export default function AppAccounts({
  accounts,
  onOpenAccount,
}: {
  accounts: AppAccount[];
  onOpenAccount: (id: string) => void;
}) {
  const [tab, setTab] = useState<DashTab>('accounts');
  const [updated, setUpdated] = useState('Mar 31, 2020 10:02:05 AM');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      accounts.filter(
        (account) =>
          query.trim() === '' ||
          account.name.toLowerCase().includes(query.trim().toLowerCase()) ||
          account.masked.includes(query.trim()),
      ),
    [accounts, query],
  );
  const totalDeposits = accounts.reduce((sum, account) => sum + account.available, 0);
  const count = accounts.length;

  const refresh = () => {
    setUpdated(
      new Date().toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }),
    );
    setNotice('Balances refreshed.');
    window.setTimeout(() => setNotice(null), 2200);
  };

  const download = () => {
    const rows: (string | number)[][] = [['Account', 'Masked', 'Type', 'Date', 'Description', 'Amount', 'Status']];
    accounts.forEach((account) =>
      account.transactions.forEach((txn) =>
        rows.push([account.name, account.masked, txn.type, txn.date, txn.description, txn.amount.toFixed(2), txn.status]),
      ),
    );
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'citizens-transactions.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rdash-view">
      {/* Mobile ACCOUNTS | INFO tabs (matches r2.jpg) */}
      <div className="rdash-tabs csi-mobile-only-tabs" role="tablist" aria-label="Dashboard sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'accounts'}
          className={`rdash-tab${tab === 'accounts' ? ' is-active' : ''}`}
          onClick={() => setTab('accounts')}
        >
          ACCOUNTS
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'info'}
          className={`rdash-tab${tab === 'info' ? ' is-active' : ''}`}
          onClick={() => setTab('info')}
        >
          INFO
        </button>
      </div>

      {tab === 'accounts' ? (
        <div className="rdash-body">
          {notice && (
            <p className="rdash-notice" role="status">
              {notice}
            </p>
          )}

          {/* 2-Column CSI Desktop Grid (r6.jpg) / Stacked Mobile (r2.jpg) */}
          <div className="csi-overview-grid">
            <div className="csi-col-left">
              <section className="rmy" aria-label="My accounts">
                <div className="rmy-top">
                  <h2 className="rmy-title">MY ACCOUNTS ({count})</h2>
                  <div className="rmy-tools">
                    <button type="button" className="rmy-tool" aria-label="Download transactions" onClick={download}>
                      <DownloadIcon />
                    </button>
                    <button
                      type="button"
                      className="rmy-tool"
                      aria-label={searchOpen ? 'Close account search' : 'Search accounts'}
                      aria-expanded={searchOpen}
                      onClick={() => {
                        setSearchOpen((value) => !value);
                        setQuery('');
                      }}
                    >
                      <SearchIcon />
                    </button>
                  </div>
                </div>

                {searchOpen && (
                  <input
                    className="rmy-search"
                    type="search"
                    placeholder="Search accounts"
                    aria-label="Search accounts"
                    value={query}
                    autoFocus
                    onChange={(event) => setQuery(event.target.value)}
                  />
                )}

                <div className="rmy-total">
                  <span className="rmy-total-label">Total Deposits ({count})</span>
                  <span className="rmy-total-value">{money(totalDeposits)}</span>
                </div>
              </section>

              <div className="rupdated">
                <span>
                  Updated: <strong>{updated}</strong>
                </span>
                <button type="button" className="rupdated-btn" aria-label="Refresh balances" onClick={refresh}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path
                      d="M20 12a8 8 0 1 1-2.5-5.8M20 3.6v4.2h-4.2"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              <ul className="racc-list">
                {visible.map((account) => (
                  <li key={account.id}>
                    <button
                      type="button"
                      className="racc-row"
                      onClick={() => onOpenAccount(account.id)}
                      aria-label={`${account.name}, ${account.masked}, balance ${money(account.available)}`}
                    >
                      <span className="racc-name">
                        <span className="racc-name-label">{account.name}</span>
                        <small>{account.masked}</small>
                      </span>
                      <span className="racc-bal">
                        <strong>{money(account.available)}</strong>
                        <small>Balance: {money(account.available)}</small>
                      </span>
                      <span className="racc-chev" aria-hidden="true">
                        ›
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {visible.length === 0 && <p className="rdash-empty">No accounts match “{query.trim()}”.</p>}
            </div>

            <div className="csi-col-right">
              {/* Brand quick-action card from r6.jpg */}
              <section className="rpanel csi-brand-card" aria-label="Citizens Bank quick actions">
                <div className="csi-brand-logo-wrap">
                  <img src={logoColor} alt="Citizens Bank of West Virginia" width={700} height={175} />
                </div>
                <div className="csi-brand-actions">
                  <button type="button" onClick={() => navigate('/dashboard/locations')}>
                    <LocationIcon />
                    <span>LOCATIONS</span>
                  </button>
                  <a href="tel:8007975790">
                    <PhoneIcon />
                    <span>CALL</span>
                  </a>
                  <Link to="/">
                    <GlobeIcon />
                    <span>WEBSITE</span>
                  </Link>
                </div>
              </section>

              <section className="rpanel" aria-label="Monthly activity">
                <h2 className="rpanel-title">MONTHLY ACTIVITY</h2>
                <ActivityChart account={visible[0] ?? accounts[0]} />
              </section>
            </div>
          </div>
        </div>
      ) : (
        <div className="rdash-body rdash-info">
          <section className="rpanel rpanel--info" aria-label="Bank information">
            <h2 className="rpanel-title">CITIZENS BANK OF WEST VIRGINIA</h2>
            <dl className="rinfo-list">
              <div>
                <dt>Customer Service</dt>
                <dd>
                  <a href="tel:8007975790">800.797.5790</a>
                </dd>
              </div>
              <div>
                <dt>Routing Number</dt>
                <dd>051501150</dd>
              </div>
              <div>
                <dt>Mailing Address</dt>
                <dd>
                  PO Box 1519
                  <br />
                  211 Third Street
                  <br />
                  Elkins, WV 26241
                </dd>
              </div>
              <div>
                <dt>Online Banking</dt>
                <dd>
                  <Link to="/login">citizenswv.com</Link>
                </dd>
              </div>
              <div>
                <dt>Mobile App</dt>
                <dd>
                  <Link to="/signup">Enroll in Digital Banking</Link>
                </dd>
              </div>
              <div>
                <dt>Privacy Notice</dt>
                <dd>
                  <Link to="/contact">View notice</Link>
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
