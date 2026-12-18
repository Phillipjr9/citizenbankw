import { useState } from 'react';
import { navigate } from '../../router';
import { ChevronDown, ChevronRight, SearchIcon } from '../Icons';
import {
  STATEMENTS,
  money,
  signedMoney,
  type AppAccount,
  type AppTxn,
} from './appData';

const TXN_TYPES = ['All Transaction Types', 'Card', 'Deposit', 'Withdrawal', 'Transfer', 'Payment'];
const DATE_RANGES = ['Last 30 Days', 'Last 60 Days', 'Last 90 Days', 'This Year'];

function toUtc(date: string) {
  const [m, d, y] = date.split('/').map(Number);
  return Date.UTC(y, m - 1, d);
}

const now = new Date();
const TODAY_UTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

function inRange(date: string, range: string) {
  const value = toUtc(date);
  if (range === 'This Year') return new Date(value).getUTCFullYear() === new Date(TODAY_UTC).getUTCFullYear();
  const days = range === 'Last 30 Days' ? 30 : range === 'Last 60 Days' ? 60 : 90;
  const age = (TODAY_UTC - value) / 86400000;
  return age >= 0 && age <= days;
}

function sortNewest(a: AppTxn, b: AppTxn) {
  return toUtc(b.date) - toUtc(a.date);
}

export default function AccountDetail({ account, accounts }: { account: AppAccount; accounts: AppAccount[] }) {
  const [switchOpen, setSwitchOpen] = useState(false);
  const [panel, setPanel] = useState<'details' | 'statements' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState(TXN_TYPES[0]);
  const [range, setRange] = useState(DATE_RANGES[0]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [transactionPage, setTransactionPage] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const needle = query.trim().toLowerCase();
  const filtered = account.transactions.filter(
    (txn) =>
      (typeFilter === TXN_TYPES[0] || txn.type === typeFilter) &&
      inRange(txn.date, range) &&
      (needle === '' || txn.description.toLowerCase().includes(needle)),
  );
  const sortedFiltered = [...filtered].sort(sortNewest);
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(sortedFiltered.length / pageSize));
  const safePage = Math.min(transactionPage, pageCount - 1);
  const pageTransactions = sortedFiltered.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const groups = [
    { title: 'Pending' as const, items: pageTransactions.filter((txn) => txn.status === 'Pending' || txn.status === 'On Hold').sort(sortNewest) },
    { title: 'Posted' as const, items: pageTransactions.filter((txn) => txn.status === 'Posted' || txn.status === 'Released').sort(sortNewest) },
  ].filter((group) => group.items.length > 0);

  const togglePanel = (next: 'details' | 'statements') => {
    setNotice(null);
    setPanel((current) => (current === next ? null : next));
  };

  return (
    <div className="acc-screen">
      <div className="acc-head-row">
        <h1 className="acc-title">{account.name}</h1>
        <div className="acc-switch">
          <button
            type="button"
            className="acc-switch-btn"
            aria-haspopup="true"
            aria-expanded={switchOpen}
            aria-label="Switch account"
            onClick={() => setSwitchOpen((value) => !value)}
          >
            <ChevronDown />
          </button>
          {switchOpen && (
            <>
              <button
                type="button"
                className="acc-switch-scrim"
                tabIndex={-1}
                aria-label="Close account list"
                onClick={() => setSwitchOpen(false)}
              />
              <ul className="acc-switch-menu" aria-label="Accounts">
                {accounts.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`acc-switch-item${item.id === account.id ? ' is-current' : ''}`}
                      onClick={() => {
                        setSwitchOpen(false);
                        if (item.id !== account.id) navigate(`/dashboard/account/${item.id}`);
                      }}
                    >
                      <span className="acc-switch-info">
                        <strong>{item.name}</strong>
                        <small>
                          {item.masked} · {item.type}
                        </small>
                      </span>
                      <span className="acc-switch-bal">{money(item.available)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <p className="acc-masked">{account.masked}</p>

      <div className="acc-balances">
        <div className="acc-balance">
          <span className="acc-balance-value">{money(account.available)}</span>
          <span className="acc-balance-label">Available Balance</span>
        </div>
        <div className="acc-balance">
          <span className="acc-balance-value">{money(account.current)}</span>
          <span className="acc-balance-label">Current Balance</span>
        </div>
      </div>

      <div className="acc-links-row">
        <button type="button" className="acc-link" aria-expanded={panel === 'details'} onClick={() => togglePanel('details')}>
          Details
        </button>
        <span className="acc-vbar" aria-hidden="true" />
        <button
          type="button"
          className="acc-link"
          aria-expanded={panel === 'statements'}
          onClick={() => togglePanel('statements')}
        >
          Statements
        </button>
      </div>

      {notice && (
        <p className="app-inline-note acc-notice" role="status">
          {notice}
        </p>
      )}

      {panel === 'details' && (
        <dl className="acc-info">
          <div>
            <dt>Account type</dt>
            <dd>{account.type}</dd>
          </div>
          <div>
            <dt>Account number</dt>
            <dd>{account.accountNumber}</dd>
          </div>
          <div>
            <dt>Routing number</dt>
            <dd>{account.routingNumber || 'Not available'}</dd>
          </div>
          <div>
            <dt>Opened</dt>
            <dd>{account.opened}</dd>
          </div>
        </dl>
      )}

      {panel === 'statements' && (
        <div className="acc-statements">
          <p className="acc-panel-note">
            Monthly statements for {account.name} ({account.masked}).
          </p>
          <ul>
            {STATEMENTS.map((statement) => (
              <li key={statement}>
                <span>
                  <strong>{statement}</strong>
                  <small>PDF · {account.name}</small>
                </span>
                <button
                  type="button"
                  className="acc-statement-btn"
                  onClick={() => setNotice('Statement downloads are not available in this example.')}
                >
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="txn-title">Transactions</h2>

      {searchOpen ? (
        <div className="txn-search-row">
          <SearchIcon className="txn-search-ico" />
          <input
            className="txn-search-input"
            type="search"
            placeholder="Search transactions"
            aria-label="Search transactions"
            value={query}
            autoFocus
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="button"
            className="txn-search-cancel"
            onClick={() => {
              setSearchOpen(false);
              setQuery('');
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="txn-search-btn"
          onClick={() => {
            setSearchOpen(true);
            setExpanded(null);
          }}
        >
          <SearchIcon />
          Search
        </button>
      )}

      <button
        type="button"
        className="txn-filter"
        aria-expanded={filterOpen}
        aria-controls="txn-filter-panel"
        onClick={() => setFilterOpen((value) => !value)}
      >
        <strong>Displaying:</strong> Transaction Type: {typeFilter}; Date Range: {range}
      </button>

      {filterOpen && (
        <div className="txn-filter-panel" id="txn-filter-panel">
          <label>
            Transaction Type
            <span className="tf-select">
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                {TXN_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
              <ChevronDown className="tf-chev" />
            </span>
          </label>
          <label>
            Date Range
            <span className="tf-select">
              <select value={range} onChange={(event) => setRange(event.target.value)}>
                {DATE_RANGES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <ChevronDown className="tf-chev" />
            </span>
          </label>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.title} className="txn-group" aria-label={`${group.title} transactions`}>
          <h3 className="txn-group-title">{group.title}</h3>
          <ul className="txn-list">
            {group.items.map((txn, idx) => {
              const isOpen = expanded === txn.id;
              const isFresh = txn.status === 'Pending' && (txn.id.startsWith('x') || txn.id.startsWith('p') || txn.id.startsWith('d'));
              return (
                <li
                  key={txn.id}
                  className={`txn-item pay-row-stagger${isFresh ? ' is-fresh-pending' : ''}`}
                  style={{ animationDelay: `${Math.min(idx * 40, 240)}ms` }}
                >
                  <button
                    type="button"
                    className="txn-row"
                    aria-expanded={isOpen}
                    onClick={() => setExpanded(isOpen ? null : txn.id)}
                  >
                    <ChevronRight className={`txn-chev${isOpen ? ' is-open' : ''}`} />
                    <span className="txn-main">
                      <span className="txn-desc">{txn.description}</span>
                      <span className="txn-date">{txn.date}{(txn.status === 'On Hold' || txn.status === 'Released') && <span className={`txn-review-status is-${txn.status === 'On Hold' ? 'held' : 'released'}`}>{txn.status}</span>}</span>
                    </span>
                    <span className={`txn-amt ${txn.amount >= 0 ? 'is-pos' : 'is-neg'}`}>{signedMoney(txn.amount)}</span>
                  </button>
                  {isOpen && (
                    <dl className="txn-detail">
                      <div>
                        <dt>Transaction type</dt>
                        <dd>{txn.type}</dd>
                      </div>
                      <div>
                        <dt>Status</dt>
                        <dd>{txn.status}</dd>
                      </div>
                      {txn.reviewMessage && (
                        <div className="txn-review-message" role="status">
                          <dt>Review message</dt>
                          <dd>{txn.reviewMessage}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Reference</dt>
                        <dd>
                          REF-{txn.id.toUpperCase()}-{txn.date.replace(/\//g, '')}
                        </dd>
                      </div>
                    </dl>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {sortedFiltered.length > pageSize && (
        <nav className="txn-pagination" aria-label="Transaction pages" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 4px' }}>
          <button type="button" className="dmod-btn dmod-btn--sm dmod-btn--outline" disabled={safePage === 0} onClick={() => { setTransactionPage(Math.max(0, safePage - 1)); setExpanded(null); }}>Previous</button>
          <span aria-live="polite">Showing {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sortedFiltered.length)} of {sortedFiltered.length}</span>
          <button type="button" className="dmod-btn dmod-btn--sm dmod-btn--outline" disabled={safePage >= pageCount - 1} onClick={() => { setTransactionPage(Math.min(pageCount - 1, safePage + 1)); setExpanded(null); }}>Next</button>
        </nav>
      )}

      {groups.length === 0 && (
        <p className="acc-empty">
          {needle
            ? `No transactions match “${query.trim()}”.`
            : 'No transactions match the selected filters.'}
        </p>
      )}
    </div>
  );
}
