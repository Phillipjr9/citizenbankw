import { useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

const fmt = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

type LedgerRow = { id: string; accountId: string; kind: 'Credit' | 'Debit'; amount: number; memo: string; time: string; date: string; status: 'Posted' | 'Pending' | 'Reversed'; category: string };
type ExampleAccount = { id: string; customerId: string; type: string; balance: number };
type ExampleCustomer = { id: string; name: string };
type ExampleSchedule = { id: string; label: string; accountId: string; amount: number; due: string; status: 'Scheduled' | 'Paused' | 'Previewed' };
type ExampleDispute = { id: string; accountId: string; label: string; amount: number; status: 'Open' | 'Reviewing' | 'Resolved' };

export type CashflowRange = '7d' | '30d' | '12w';
export function CashflowPreview({ range, onRangeChange }: { range: CashflowRange; onRangeChange: (range: CashflowRange) => void }) {
  const pointsByRange: Record<CashflowRange, { day: string; in: number; out: number }[]> = {
    '7d': [{ day: 'Mon', in: 42, out: 31 }, { day: 'Tue', in: 64, out: 38 }, { day: 'Wed', in: 48, out: 55 }, { day: 'Thu', in: 76, out: 43 }, { day: 'Fri', in: 58, out: 69 }, { day: 'Sat', in: 34, out: 27 }, { day: 'Sun', in: 52, out: 36 }],
    '30d': [{ day: 'Wk 1', in: 55, out: 38 }, { day: 'Wk 2', in: 43, out: 61 }, { day: 'Wk 3', in: 72, out: 48 }, { day: 'Wk 4', in: 62, out: 41 }],
    '12w': [{ day: 'Wk 1', in: 47, out: 39 }, { day: 'Wk 3', in: 60, out: 48 }, { day: 'Wk 5', in: 54, out: 63 }, { day: 'Wk 7', in: 77, out: 51 }, { day: 'Wk 9', in: 66, out: 44 }, { day: 'Wk 12', in: 72, out: 58 }],
  };
  const points = pointsByRange[range];
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>Example cashflow</h2><p>Illustrative values · not account telemetry</p></div><div className="bs-chart-controls"><label className="sr-only" htmlFor="bs-cashflow-range">Cashflow example range</label><select id="bs-cashflow-range" className="bs-chart-select" value={range} onChange={(event) => onRangeChange(event.target.value as CashflowRange)}><option value="7d">7 days</option><option value="30d">30 days</option><option value="12w">12 weeks</option></select><span className="bs-chart-legend"><i /> In <i /> Out</span></div></div><div className="bs-chart-bars" role="img" aria-label={`Illustrative ${range} cashflow chart`}>{points.map((point) => <div className="bs-chart-day" key={point.day}><div className="bs-chart-pair"><i className="bs-chart-in" style={{ height: `${point.in}%` }} /><i className="bs-chart-out" style={{ height: `${point.out}%` }} /></div><small>{point.day}</small></div>)}</div></section>;
}

export function AccountMixPreview({ accounts }: { accounts: ExampleAccount[] }) {
  const productTypes = ['Checking', 'Savings', 'Money market', 'Certificate of deposit', 'Retirement plan', 'Credit card', 'Auto loan', 'Mortgage'];
  const mix = productTypes.map((type, index) => {
    const matching = accounts.filter((account) => account.type === type);
    return { type, count: matching.length, balance: matching.reduce((sum, account) => sum + account.balance, 0), color: ['#497a9b', '#66a17d', '#a28bb7', '#cf9d5a', '#579c9b', '#9d7183', '#7086ad', '#9b8b68'][index] };
  }).filter((item) => item.count > 0);
  const total = mix.reduce((sum, item) => sum + item.balance, 0);
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>Deposit account mix</h2><p>Derived from the deposit accounts in this session</p></div><span className="bs-chart-total">{fmt(total)}</span></div><div className="bs-mix-list">{mix.map((item) => <div className="bs-mix-row" key={item.type}><span className="bs-mix-dot" style={{ background: item.color }} /><div className="bs-mix-copy"><strong>{item.type}</strong><small>{item.count} example {item.count === 1 ? 'account' : 'accounts'}</small></div><strong>{fmt(item.balance)}</strong><div className="bs-mix-track"><i style={{ width: `${total ? Math.max(3, (item.balance / total) * 100) : 0}%`, background: item.color }} /></div></div>)}</div></section>;
}

export function SpendingCategoriesPreview() {
  const categories = [{ name: 'Bills & utilities', amount: 248 }, { name: 'Dining', amount: 176 }, { name: 'Shopping', amount: 143 }, { name: 'Transport', amount: 86 }, { name: 'Other', amount: 52 }];
  const maxAmount = Math.max(...categories.map((item) => item.amount));
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>Example spending categories</h2><p>Fixed training values · not customer analytics</p></div></div><div className="bs-category-list">{categories.map((item) => <div className="bs-category-row" key={item.name}><span>{item.name}</span><div><i style={{ width: `${(item.amount / maxAmount) * 100}%` }} /></div><strong>{fmt(item.amount)}</strong></div>)}</div></section>;
}

export function MonthlyTargetPreview() {
  const target = 1200;
  const exampleFlow = 816;
  const progress = Math.round((exampleFlow / target) * 100);
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>Monthly flow target</h2><p>Illustrative planning progress · no real account data</p></div><span className="bs-chart-total">{progress}%</span></div><div className="bs-target-content"><div className="bs-target-track"><i style={{ width: `${progress}%` }} /></div><div className="bs-target-values"><strong>{fmt(exampleFlow)} example inflow</strong><span>Target {fmt(target)}</span></div><small>These fixed values are for display testing only.</small></div></section>;
}

export function DisputeQueuePreview({ disputes, accounts, customers, onOpen }: { disputes: ExampleDispute[]; accounts: ExampleAccount[]; customers: ExampleCustomer[]; onOpen: () => void }) {
  const open = disputes.filter((item) => item.status !== 'Resolved');
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>Open example reviews</h2><p>{open.length} synthetic dispute exercises</p></div><button className="bs-link-button" onClick={onOpen}>Review queue →</button></div><div className="bs-events bs-dispute-list">{open.map((item) => { const account = accounts.find((record) => record.id === item.accountId); const customer = customers.find((record) => record.id === account?.customerId); return <div className="bs-event-row" key={item.id}><i /><strong>{item.label}</strong><span>{customer?.name ?? item.accountId}</span><small>{fmt(item.amount)} · {item.status}</small></div>; })}{open.length === 0 && <div className="bs-empty">No open example reviews.</div>}</div></section>;
}

export function LedgerExplorer({ ledger, accounts, customers }: { ledger: LedgerRow[]; accounts: ExampleAccount[]; customers: ExampleCustomer[] }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All types');
  const [status, setStatus] = useState('All statuses');
  const [category, setCategory] = useState('All categories');
  const [fromDate, setFromDate] = useState('');
  const [throughDate, setThroughDate] = useState('');
  const filtered = useMemo(() => ledger.filter((entry) => {
    const account = accounts.find((item) => item.id === entry.accountId);
    const customer = customers.find((item) => item.id === account?.customerId);
    const matchesText = `${entry.id} ${entry.accountId} ${entry.memo} ${customer?.name ?? ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (kind === 'All types' || entry.kind === kind) && (status === 'All statuses' || entry.status === status) && (category === 'All categories' || entry.category === category) && (!fromDate || entry.date >= fromDate) && (!throughDate || entry.date <= throughDate);
  }), [accounts, category, customers, fromDate, kind, ledger, query, status, throughDate]);
  const onKindChange = (event: ChangeEvent<HTMLSelectElement>) => setKind(event.target.value);
  const onStatusChange = (event: ChangeEvent<HTMLSelectElement>) => setStatus(event.target.value);
  const exportCsv = () => {
    const safeCell = (value: string) => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [['Entry ID', 'Date', 'Account holder', 'Deposit account', 'Type', 'Status', 'Category', 'Description', 'Amount'], ...filtered.map((entry) => {
      const account = accounts.find((item) => item.id === entry.accountId);
      const customer = customers.find((item) => item.id === account?.customerId);
      return [entry.id, entry.date, customer?.name ?? 'Unknown account holder', entry.accountId, entry.kind, entry.status, entry.category, entry.memo, fmt(entry.amount)];
    })];
    const csv = rows.map((row) => row.map((cell) => safeCell(String(cell))).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fieldstone-example-ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
  };
  return <><header className="bs-module-heading"><div><div className="bs-kicker">SYNTHETIC RECORDS</div><h1>Ledger & reports</h1><p>Search and filter the example ledger. Entries are example and cannot settle.</p></div><span className="bs-example-stamp">NO SETTLEMENT</span></header><div className="bs-not-real"><strong>READ-ONLY EXPLORER</strong><span>Credits and transfers in other tabs only update this browser-session example ledger.</span></div><section className="bs-panel"><div className="bs-panel-head"><div><h2>Ledger activity</h2><p>{filtered.length} of {ledger.length} synthetic entries</p></div><button className="bs-button bs-button--quiet" onClick={exportCsv} disabled={!filtered.length}>Download example CSV</button></div><div className="bs-ledger-filters"><label className="bs-field"><span>Search entries</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ID, account holder, account, or memo" /></label><label className="bs-field"><span>Type</span><select value={kind} onChange={onKindChange}><option>All types</option><option>Credit</option><option>Debit</option></select></label><label className="bs-field"><span>Status</span><select value={status} onChange={onStatusChange}><option>All statuses</option><option>Posted</option><option>Pending</option><option>Reversed</option></select></label><label className="bs-field"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All categories</option>{Array.from(new Set(ledger.map((entry) => entry.category))).map((item) => <option key={item}>{item}</option>)}</select></label><label className="bs-field"><span>From date</span><input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label className="bs-field"><span>Through date</span><input type="date" value={throughDate} onChange={(event) => setThroughDate(event.target.value)} /></label></div><div className="bs-table-wrap"><table className="bs-table"><thead><tr><th>Ledger entry</th><th>Account holder</th><th>Type</th><th>Status</th><th>Category</th><th>Description</th><th>Amount</th><th>Date</th></tr></thead><tbody>{filtered.map((entry) => { const account = accounts.find((item) => item.id === entry.accountId); const customer = customers.find((item) => item.id === account?.customerId); return <tr key={entry.id}><td><strong>{entry.id}</strong></td><td>{customer?.name ?? 'Unknown account holder'}<small className="bs-cell-sub">{entry.accountId}</small></td><td>{entry.kind}</td><td><span className={`bs-state bs-state--${entry.status.toLowerCase()}`}>{entry.status}</span></td><td>{entry.category}</td><td>{entry.memo}</td><td className={`bs-money bs-money--${entry.kind.toLowerCase()}`}>{entry.kind === 'Credit' ? '+' : '−'}{fmt(entry.amount)}</td><td>{entry.date}<small className="bs-cell-sub">{entry.time}</small></td></tr>; })}</tbody></table>{filtered.length === 0 && <div className="bs-empty">No synthetic entries match these filters.</div>}</div></section></>;
}

export function Operations({ schedules, disputes, onScheduleChange, onDisputeChange }: { schedules: ExampleSchedule[]; disputes: ExampleDispute[]; onScheduleChange: (id: string, status: ExampleSchedule['status']) => void; onDisputeChange: (id: string, status: ExampleDispute['status']) => void }) {
  return <><header className="bs-module-heading"><div><div className="bs-kicker">SIMULATOR · NO PROCESSING</div><h1>Schedules & disputes</h1><p>Practice reviewing account operations. No payment is submitted and no refund is issued.</p></div><span className="bs-example-stamp">PREVIEW ONLY</span></header><div className="bs-not-real"><strong>NO MONEY MOVEMENT</strong><span>Schedule actions only change preview labels. Disputes can be reviewed or closed locally; no card, merchant, or bank is contacted.</span></div><div className="bs-two-col"><section className="bs-panel"><div className="bs-panel-head"><div><h2>Scheduled-payment previews</h2><p>{schedules.length} synthetic instructions</p></div></div><div className="bs-ops-list">{schedules.map((item) => <article className="bs-ops-row" key={item.id}><div><strong>{item.label}</strong><small>{item.id} · {item.accountId} · due {item.due}</small></div><span className={`bs-state bs-state--${item.status.toLowerCase()}`}>{item.status}</span><strong>{fmt(item.amount)}</strong><button className="bs-link-button" onClick={() => onScheduleChange(item.id, item.status === 'Scheduled' ? 'Paused' : item.status === 'Paused' ? 'Scheduled' : 'Scheduled')}>{item.status === 'Scheduled' ? 'Pause preview' : item.status === 'Paused' ? 'Resume preview' : 'Reset preview'}</button><button className="bs-link-button" disabled={item.status !== 'Scheduled'} onClick={() => onScheduleChange(item.id, 'Previewed')}>Preview run</button></article>)}</div></section><section className="bs-panel"><div className="bs-panel-head"><div><h2>Dispute-review exercises</h2><p>Invented scenarios for interface practice</p></div></div><div className="bs-ops-list">{disputes.map((item) => <article className="bs-ops-row" key={item.id}><div><strong>{item.label}</strong><small>{item.id} · {item.accountId}</small></div><span className={`bs-state bs-state--${item.status.toLowerCase()}`}>{item.status}</span><strong>{fmt(item.amount)}</strong><label className="bs-field bs-compact-field"><span>Local review status</span><select value={item.status} onChange={(event) => onDisputeChange(item.id, event.target.value as ExampleDispute['status'])}><option>Open</option><option>Reviewing</option><option>Resolved</option></select></label></article>)}</div></section></div></>;
}

export function OperationsEditor({ accounts, schedules, disputes, onScheduleCreate, onScheduleRemove, onScheduleChange, onDisputeChange }: { accounts: ExampleAccount[]; schedules: ExampleSchedule[]; disputes: ExampleDispute[]; onScheduleCreate: (schedule: ExampleSchedule) => void; onScheduleRemove: (id: string) => void; onScheduleChange: (id: string, status: ExampleSchedule['status']) => void; onDisputeChange: (id: string, status: ExampleDispute['status']) => void }) {
  const [label, setLabel] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState(new Date().toISOString().slice(0, 10));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!label.trim() || !accounts.some((account) => account.id === accountId) || !Number.isFinite(value) || value <= 0 || value > 25000 || !due) return;
    onScheduleCreate({ id: `SCHED-${Date.now()}`, label: label.trim(), accountId, amount: Math.round(value * 100) / 100, due, status: 'Scheduled' });
    setLabel('');
    setAmount('');
  };
  return <><header className="bs-module-heading"><div><div className="bs-kicker">SIMULATOR · NO PROCESSING</div><h1>Schedules & disputes</h1><p>Create and review example payment instructions. Nothing is submitted and no refund is issued.</p></div><span className="bs-example-stamp">PREVIEW ONLY</span></header><div className="bs-not-real"><strong>NO MONEY MOVEMENT</strong><span>Schedule actions only change preview labels. No card, merchant, recipient, or bank is contacted.</span></div><section className="bs-panel"><div className="bs-panel-head"><div><h2>Create a schedule preview</h2><p>Use an account and made-up label only.</p></div></div><form className="bs-inline-form bs-schedule-form" onSubmit={submit}><label className="bs-field"><span>Preview label</span><input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Example: Utility bill" maxLength={70} required /></label><label className="bs-field"><span>Deposit account</span><select value={accountId} onChange={(event) => setAccountId(event.target.value)} required>{accounts.map((account) => <option key={account.id} value={account.id}>{account.id} · {account.type}</option>)}</select></label><label className="bs-field"><span>Test amount</span><input type="number" min="0.01" max="25000" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required /></label><label className="bs-field"><span>Preview date</span><input type="date" value={due} onChange={(event) => setDue(event.target.value)} required /></label><button className="bs-button bs-button--primary" type="submit" disabled={!accounts.length}>＋ Add preview</button></form>{!accounts.length && <p className="bs-inline-note">Create an account before adding a schedule preview.</p>}</section><div className="bs-two-col"><section className="bs-panel"><div className="bs-panel-head"><div><h2>Scheduled-payment previews</h2><p>{schedules.length} synthetic instructions · no processing</p></div></div><div className="bs-ops-list">{schedules.map((item) => <article className="bs-ops-row" key={item.id}><div><strong>{item.label}</strong><small>{item.id} · {item.accountId} · due {item.due}</small></div><span className={`bs-state bs-state--${item.status.toLowerCase()}`}>{item.status}</span><strong>{fmt(item.amount)}</strong><button className="bs-link-button" onClick={() => onScheduleChange(item.id, item.status === 'Scheduled' ? 'Paused' : item.status === 'Paused' ? 'Scheduled' : 'Scheduled')}>{item.status === 'Scheduled' ? 'Pause preview' : item.status === 'Paused' ? 'Resume preview' : 'Reset preview'}</button><button className="bs-link-button" disabled={item.status !== 'Scheduled'} onClick={() => onScheduleChange(item.id, 'Previewed')}>Preview run</button><button className="bs-link-button" onClick={() => onScheduleRemove(item.id)}>Remove locally</button></article>)}{schedules.length === 0 && <div className="bs-empty">No schedule previews yet.</div>}</div></section><section className="bs-panel"><div className="bs-panel-head"><div><h2>Dispute-review exercises</h2><p>Invented scenarios for interface practice</p></div></div><div className="bs-ops-list">{disputes.map((item) => <article className="bs-ops-row" key={item.id}><div><strong>{item.label}</strong><small>{item.id} · {item.accountId}</small></div><span className={`bs-state bs-state--${item.status.toLowerCase()}`}>{item.status}</span><strong>{fmt(item.amount)}</strong><label className="bs-field bs-compact-field"><span>Local review status</span><select value={item.status} onChange={(event) => onDisputeChange(item.id, event.target.value as ExampleDispute['status'])}><option>Open</option><option>Reviewing</option><option>Resolved</option></select></label></article>)}</div></section></div></>;
}

export function WealthExample() {
  const allocation = [{ name: 'Cash-like example', value: 42, color: '#5485a6' }, { name: 'Broad-market example', value: 36, color: '#75a685' }, { name: 'Bond example', value: 22, color: '#a18db8' }];
  return <><header className="bs-module-heading"><div><div className="bs-kicker">SYNTHETIC ANALYTICS</div><h1>Wealth & credit products</h1><p>Illustrative numbers for layout and training. They are not scores, holdings, offers, or advice.</p></div><span className="bs-example-stamp">EXAMPLE VALUES</span></header><div className="bs-not-real"><strong>NOT A CREDIT REPORT</strong><span>No bureau data, investment account, market quote, or customer profile is accessed.</span></div><div className="bs-stat-grid"><article className="bs-stat"><span className="bs-stat-mark bs-stat-mark--blue">◉</span><small>Example credit indicator</small><strong>684</strong><span>Fabricated training value</span></article><article className="bs-stat"><span className="bs-stat-mark bs-stat-mark--green">%</span><small>Example utilization</small><strong>23%</strong><span>Computed from example figures</span></article><article className="bs-stat"><span className="bs-stat-mark bs-stat-mark--violet">◇</span><small>Example reward points</small><strong>12,400</strong><span>Non-redeemable example points</span></article><article className="bs-stat"><span className="bs-stat-mark bs-stat-mark--amber">$</span><small>Account portfolio</small><strong>$8,250</strong><span>Not an investment balance</span></article></div><section className="bs-panel"><div className="bs-panel-head"><div><h2>Illustrative portfolio allocation</h2><p>Fixed example percentages · no real holdings or quote feed</p></div></div><div className="bs-wealth-list">{allocation.map((item) => <div className="bs-wealth-row" key={item.name}><div><span className="bs-mix-dot" style={{ background: item.color }} /><strong>{item.name}</strong></div><div className="bs-wealth-track"><i style={{ width: `${item.value}%`, background: item.color }} /></div><strong>{item.value}%</strong></div>)}</div></section></>;
}

export function TrainingScenarios() {
  const [complete, setComplete] = useState<string[]>([]);
  const tasks = [
    { id: 'scenario-ledger', title: 'Find the pending example entry', detail: 'Open Ledger & reports and filter by Pending.' },
    { id: 'scenario-review', title: 'Review an account dispute', detail: 'Open Schedules & disputes and change a local review status.' },
    { id: 'scenario-restriction', title: 'Practice an account restriction', detail: 'Open Deposit accounts and use its local status control.' },
  ];
  return <><header className="bs-module-heading"><div><div className="bs-kicker">GUIDED PRACTICE</div><h1>Training scenarios</h1><p>Short exercises using only the seeded account records.</p></div><span className="bs-example-stamp">LOCAL CHECKLIST</span></header><div className="bs-not-real"><strong>TRAINING MODE</strong><span>These exercises do not contact customers, institutions, credit bureaus, or payment systems.</span></div><section className="bs-panel"><div className="bs-panel-head"><div><h2>Sandbox practice tasks</h2><p>{complete.length} of {tasks.length} marked complete in this session</p></div><button className="bs-link-button" onClick={() => setComplete([])}>Reset checklist</button></div><div className="bs-training-list">{tasks.map((task) => <label className={`bs-training-task${complete.includes(task.id) ? ' is-complete' : ''}`} key={task.id}><input type="checkbox" checked={complete.includes(task.id)} onChange={(event) => setComplete((items) => event.target.checked ? [...items, task.id] : items.filter((id) => id !== task.id))} /><span><strong>{task.title}</strong><small>{task.detail}</small></span><i>{complete.includes(task.id) ? 'Complete' : 'To do'}</i></label>)}</div></section></>;
}
