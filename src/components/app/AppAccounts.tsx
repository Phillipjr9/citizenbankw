import { useMemo, useState } from 'react';
import { Link, navigate } from '../../router';
import { DownloadIcon, GlobeIcon, LocationIcon, PhoneIcon, SearchIcon } from '../../components/Icons';
import { money, type AppAccount } from './appData';
import logoColor from '../../assets/bank/logo-color.png';

type DashTab = 'accounts' | 'info';

/** Blue line chart of monthly balances (SVG, matches r2.jpg & r6.jpg). */
function ActivityChart({ account }: { account: AppAccount }) {
  const width = 560;
  const height = 300;
  const padL = 62;
  const padR = 14;
  const padT = 18;
  const padB = 66;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = plotW / 12;
  const ticks = [1, 0.8, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.6, -0.8, -1];
  const midY = padT + plotH / 2;
  const unit = plotH / 2;
  const labels = ['3/19', '4/19', '5/19', '6/19', '7/19', '8/19', '9/19', '10/19', '11/19', '12/19', '1/20', '2/20', 'Today'];

  return (
    <div className="rchart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Monthly activity chart for ${account.name}`}>
        {ticks.map((tick) => {
          const y = midY - tick * unit;
          const label = tick === 0 ? '$0.00' : tick > 0 ? `$${tick.toFixed(2)}` : `-$${Math.abs(tick).toFixed(2)}`;
          return (
            <g key={tick}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} className="rchart-grid" />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" className="rchart-tick">
                {label}
              </text>
            </g>
          );
        })}
        <polyline
          points={Array.from({ length: 13 }, (_, i) => `${padL + i * stepX},${midY}`).join(' ')}
          className="rchart-line"
          fill="none"
        />
        {Array.from({ length: 13 }, (_, i) => (
          <circle key={i} cx={padL + i * stepX} cy={midY} r="3.6" className="rchart-dot" />
        ))}
        {labels.map((label, i) => (
          <text
            key={label}
            x={padL + i * stepX}
            y={height - padB + 22}
            textAnchor="end"
            className="rchart-tick"
            transform={`rotate(-45 ${padL + i * stepX} ${height - padB + 22})`}
          >
            {label}
          </text>
        ))}
      </svg>
      <div className="rchart-legend">
        <span className="rchart-swatch" aria-hidden="true" />
        {account.type}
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
