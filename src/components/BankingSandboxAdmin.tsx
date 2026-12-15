import { useEffect, useMemo, useState, type FormEvent } from 'react';
import './banking-sandbox-admin.css';
import { AccountMixPreview, CashflowPreview, DisputeQueuePreview, LedgerExplorer, MonthlyTargetPreview, OperationsEditor as Operations, SpendingCategoriesPreview, TrainingScenarios, WealthDemo, type CashflowRange } from './BankingSandboxModules';
import { AuditExplorer, SupportDesk } from './BankingSandboxExtras';

type Section = 'overview' | 'customers' | 'accounts' | 'ledger' | 'funding' | 'transfers' | 'operations' | 'wealth' | 'training' | 'staff' | 'messages' | 'audit' | 'settings';
type Customer = { id: string; name: string; email: string; status: 'Active' | 'Review' | 'Paused'; created: string; owner: string };
type AccountType = 'Checking' | 'Savings' | 'Money market' | 'Certificate of deposit' | 'Retirement plan' | 'Credit card' | 'Auto loan' | 'Mortgage';
type Account = { id: string; customerId: string; type: AccountType; name: string; nickname?: string; balance: number; status: 'Open' | 'Restricted'; openedDate?: string; creditLimit?: number; sponsor?: string };
type LedgerEntry = { id: string; accountId: string; kind: 'Credit' | 'Debit'; amount: number; memo: string; time: string; date: string; status: 'Posted' | 'Pending' | 'Reversed'; category: string };
type TestSchedule = { id: string; label: string; accountId: string; amount: number; due: string; status: 'Scheduled' | 'Paused' | 'Previewed' };
type TestDispute = { id: string; accountId: string; label: string; amount: number; status: 'Open' | 'Reviewing' | 'Resolved' };
type StaffRole = 'Super admin' | 'Admin' | 'Auditor';
type Staff = { id: string; name: string; role: StaffRole; status: 'Active' | 'Disabled' };
type Event = { id: string; text: string; time: string; category: string };

const seedCustomers: Customer[] = [
  { id: 'DEMO-C101', name: 'Taylor Reed', email: 'taylor.reed@demo.example.test', status: 'Active', created: 'Dec 08, 2026', owner: 'Jamie Park' },
  { id: 'DEMO-C102', name: 'Morgan Ellis', email: 'morgan.ellis@demo.example.test', status: 'Active', created: 'Dec 09, 2026', owner: 'Riley Hart' },
  { id: 'DEMO-C103', name: 'Jamie Rivera', email: 'jamie.rivera@demo.example.test', status: 'Review', created: 'Dec 11, 2026', owner: 'Sandbox queue' },
];
const seedAccounts: Account[] = [
  { id: 'SIM-5001', customerId: 'DEMO-C101', type: 'Checking', name: 'Fieldstone Everyday Checking', balance: 2450.75, status: 'Open', openedDate: '2026-10-12' },
  { id: 'SIM-5002', customerId: 'DEMO-C101', type: 'Savings', name: 'Fieldstone Goal Savings', balance: 8900, status: 'Open', openedDate: '2026-10-12' },
  { id: 'SIM-5003', customerId: 'DEMO-C102', type: 'Checking', name: 'Fieldstone Core Checking', balance: 1275.4, status: 'Open', openedDate: '2026-11-03' },
];
const seedLedger: LedgerEntry[] = [
  { id: 'TX-DEMO-001', accountId: 'SIM-5001', kind: 'Credit', amount: 125, memo: 'Sample payroll credit', time: 'Today · 9:14 AM', date: '2026-12-15', status: 'Posted', category: 'Income' },
  { id: 'TX-DEMO-002', accountId: 'SIM-5003', kind: 'Debit', amount: 32.5, memo: 'Sample coffee shop purchase', time: 'Today · 8:32 AM', date: '2026-12-15', status: 'Posted', category: 'Dining' },
  { id: 'TX-DEMO-003', accountId: 'SIM-5002', kind: 'Credit', amount: 40, memo: 'Sample interest credit', time: 'Yesterday · 4:00 PM', date: '2026-12-14', status: 'Pending', category: 'Interest' },
];
const seedSchedules: TestSchedule[] = [
  { id: 'SCHED-01', label: 'Sample utility bill', accountId: 'SIM-5001', amount: 68.2, due: 'Dec 18, 2026', status: 'Scheduled' },
  { id: 'SCHED-02', label: 'Sample monthly savings', accountId: 'SIM-5001', amount: 150, due: 'Dec 20, 2026', status: 'Paused' },
];
const seedDisputes: TestDispute[] = [
  { id: 'CASE-01', accountId: 'SIM-5003', label: 'Sample duplicate purchase', amount: 32.5, status: 'Open' },
  { id: 'CASE-02', accountId: 'SIM-5001', label: 'Sample subscription review', amount: 14.99, status: 'Reviewing' },
];
const seedStaff: Staff[] = [
  { id: 'STAFF-01', name: 'Riley Hart', role: 'Super admin', status: 'Active' },
  { id: 'STAFF-02', name: 'Jamie Park', role: 'Admin', status: 'Active' },
  { id: 'STAFF-03', name: 'Avery Quinn', role: 'Auditor', status: 'Active' },
];
const seedEvents: Event[] = [
  { id: 'EV-01', text: 'Sandbox initialized with synthetic sample data', time: 'Today · 8:00 AM', category: 'System' },
  { id: 'EV-02', text: 'Sample payroll credit recorded for SIM-5001', time: 'Today · 9:14 AM', category: 'Ledger' },
  { id: 'EV-03', text: 'Auditor previewed the activity ledger', time: 'Today · 9:30 AM', category: 'Access' },
];
const nav: { id: Section; label: string; shortcut: string }[] = [
  { id: 'overview', label: 'Overview', shortcut: '⌂' },
  { id: 'customers', label: 'Demo customers', shortcut: '◎' },
  { id: 'accounts', label: 'Demo accounts', shortcut: '▤' },
  { id: 'ledger', label: 'Ledger & reports', shortcut: '≋' },
  { id: 'funding', label: 'Simulated funding', shortcut: '＋' },
  { id: 'transfers', label: 'Test transfers', shortcut: '⇄' },
  { id: 'operations', label: 'Schedules & disputes', shortcut: '◷' },
  { id: 'wealth', label: 'Wealth & credit demo', shortcut: '◌' },
  { id: 'training', label: 'Training scenarios', shortcut: '◇' },
  { id: 'staff', label: 'Staff & roles', shortcut: '♙' },
  { id: 'messages', label: 'Sample messages', shortcut: '▱' },
  { id: 'audit', label: 'Audit trail', shortcut: '◷' },
  { id: 'settings', label: 'Sandbox settings', shortcut: '⚙' },
];

const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
const timestamp = () => `Today · ${new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date())}`;

export default function BankingSandboxAdmin() {
  const [section, setSection] = useState<Section>('overview');
  const [customers, setCustomers] = useState(seedCustomers);
  const [accounts, setAccounts] = useState(seedAccounts);
  const [ledger, setLedger] = useState(seedLedger);
  const [schedules, setSchedules] = useState(seedSchedules);
  const [disputes, setDisputes] = useState(seedDisputes);
  const [staff, setStaff] = useState(seedStaff);
  const [events, setEvents] = useState(seedEvents);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  const addEvent = (text: string, category: string) => {
    setEvents((current) => [{ id: `EV-${Date.now()}`, text, time: timestamp(), category }, ...current]);
  };
  const announce = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(''), 4000);
  };
  const resetSandbox = () => {
    setCustomers(seedCustomers);
    setAccounts(seedAccounts);
    setLedger(seedLedger);
    setSchedules(seedSchedules);
    setDisputes(seedDisputes);
    setStaff(seedStaff);
    setEvents(seedEvents);
    setSection('overview');
    announce('Sandbox reset to its synthetic sample data.');
  };

  useEffect(() => {
    document.title = 'Fictional Banking Sandbox · Admin Demo';
    return () => { document.title = 'Citizens Bank of West Virginia'; };
  }, []);

  const pageTitle = nav.find((item) => item.id === section)?.label ?? 'Overview';

  return (
    <div className="bs-app">
      <aside className={`bs-sidebar${mobileMenu ? ' bs-sidebar--open' : ''}`}>
        <div className="bs-logo"><span className="bs-logo-mark">FD</span><span><strong>FIELDSTONE</strong><small>FINANCIAL LAB</small></span></div>
        <div className="bs-side-label">SANDBOX CONSOLE</div>
        <nav className="bs-nav" aria-label="Sandbox sections">
          {nav.map((item) => <button key={item.id} className={`bs-nav-item${section === item.id ? ' is-active' : ''}`} onClick={() => { setSection(item.id); setMobileMenu(false); }} aria-current={section === item.id ? 'page' : undefined}><span className="bs-nav-icon" aria-hidden="true">{item.shortcut}</span>{item.label}</button>)}
        </nav>
        <div className="bs-side-foot"><div className="bs-side-safety"><span>!</span><p><strong>Simulation only</strong><br />No live accounts, payments, or customer data.</p></div><a href="#/" className="bs-exit">← Exit sandbox</a></div>
      </aside>
      {mobileMenu && <button className="bs-menu-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}
      <div className="bs-content">
        <header className="bs-topbar"><button className="bs-menu-button" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle navigation">☰</button><div className="bs-crumb"><span>Fieldstone Financial Lab</span><span>/</span><strong>{pageTitle}</strong></div><span className="bs-top-badge"><i /> FICTIONAL SANDBOX</span><span className="bs-admin-avatar" aria-label="Demo administrator">DA</span></header>
        <main className="bs-main">
          <div className="bs-warning"><span className="bs-warning-icon">!</span><div><strong>Fictional training interface — no real banking</strong><span>Everything here uses synthetic records and temporary in-memory state. Credits and transfers do not move money.</span></div></div>
          {notice && <div className="bs-toast" role="status">✓ {notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
          {section === 'overview' && <Overview customers={customers} accounts={accounts} ledger={ledger} events={events} schedules={schedules} disputes={disputes} onNavigate={setSection} />}
          {section === 'customers' && <Customers customers={customers} accounts={accounts} ownerChoices={['Sandbox queue', ...staff.map((member) => member.name)]} onCreate={(customer) => { setCustomers((items) => [customer, ...items]); addEvent(`Created synthetic customer ${customer.id}`, 'Customer'); announce('Synthetic customer created in this session.'); }} onUpdate={(id, patch) => { setCustomers((items) => items.map((customer) => customer.id === id ? { ...customer, ...patch } : customer)); addEvent(`Updated local profile ${id}`, 'Customer'); announce('Synthetic profile updated locally.'); }} onBulkStatus={(ids, status) => { setCustomers((items) => items.map((customer) => ids.includes(customer.id) ? { ...customer, status } : customer)); addEvent(`Set ${ids.length} demo profile(s) to ${status}`, 'Customer'); announce('Demo customer statuses updated locally.'); }} />}
          {section === 'accounts' && <Accounts customers={customers} accounts={accounts} ledger={ledger} onCreate={(account) => { setAccounts((items) => [account, ...items]); addEvent(`Opened simulated ${account.type.toLowerCase()} account ${account.id}`, 'Account'); announce('Demo account opened in this session. No real account was created.'); }} onUpdate={(id, patch) => { setAccounts((items) => items.map((account) => account.id === id ? { ...account, ...patch } : account)); addEvent(`Updated local details for ${id}`, 'Account'); announce('Demo account details updated locally.'); }} onToggleStatus={(id) => { setAccounts((items) => items.map((account) => account.id === id ? { ...account, status: account.status === 'Open' ? 'Restricted' : 'Open' } : account)); addEvent(`Changed local test status for ${id}`, 'Account'); announce('Demo account status changed locally.'); }} onBulkStatus={(ids, status) => { setAccounts((items) => items.map((account) => ids.includes(account.id) ? { ...account, status } : account)); addEvent(`Set ${ids.length} demo account(s) to ${status}`, 'Account'); announce('Demo account statuses changed locally.'); }} />}
          {section === 'ledger' && <LedgerExplorer ledger={ledger} accounts={accounts} customers={customers} />}
          {section === 'funding' && <Funding accounts={accounts} customers={customers} ledger={ledger} onCredit={(accountId, amount, memo) => { setAccounts((items) => items.map((account) => account.id === accountId ? { ...account, balance: Math.round((account.balance + amount) * 100) / 100 } : account)); const entry = { id: `TX-DEMO-${Date.now()}`, accountId, kind: 'Credit' as const, amount, memo, time: timestamp(), date: new Date().toISOString().slice(0, 10), status: 'Posted' as const, category: 'Simulated credit' }; setLedger((items) => [entry, ...items]); addEvent(`Simulated credit of ${money(amount)} posted to ${accountId}`, 'Ledger'); announce('Simulated credit recorded. No funds moved.'); }} />}
          {section === 'transfers' && <Transfers accounts={accounts} customers={customers} onTransfer={(fromId, toId, amount) => { setAccounts((items) => items.map((account) => account.id === fromId ? { ...account, balance: Math.round((account.balance - amount) * 100) / 100 } : account.id === toId ? { ...account, balance: Math.round((account.balance + amount) * 100) / 100 } : account)); setLedger((items) => [{ id: `TX-DEMO-${Date.now()}-D`, accountId: fromId, kind: 'Debit', amount, memo: `Demo transfer to ${toId}`, time: timestamp(), date: new Date().toISOString().slice(0, 10), status: 'Posted', category: 'Transfer' }, { id: `TX-DEMO-${Date.now()}-C`, accountId: toId, kind: 'Credit', amount, memo: `Demo transfer from ${fromId}`, time: timestamp(), date: new Date().toISOString().slice(0, 10), status: 'Posted', category: 'Transfer' }, ...items]); addEvent(`Simulated test transfer of ${money(amount)} between ${fromId} and ${toId}`, 'Transfer'); announce('Test transfer simulated. No funds moved.'); }} />}
          {section === 'operations' && <Operations accounts={accounts} schedules={schedules} disputes={disputes} onScheduleCreate={(schedule) => { setSchedules((items) => [schedule, ...items]); addEvent(`Created local schedule preview ${schedule.id}`, 'Operations'); announce('Schedule preview created locally; nothing will be sent.'); }} onScheduleRemove={(id) => { setSchedules((items) => items.filter((item) => item.id !== id)); addEvent(`Removed local schedule preview ${id}`, 'Operations'); announce('Schedule preview removed locally.'); }} onScheduleChange={(id, status) => { setSchedules((items) => items.map((item) => item.id === id ? { ...item, status } : item)); addEvent(`Changed local preview for ${id}`, 'Operations'); announce('Schedule preview updated; nothing was processed.'); }} onDisputeChange={(id, status) => { setDisputes((items) => items.map((item) => item.id === id ? { ...item, status } : item)); addEvent(`Changed local review status for ${id}`, 'Operations'); announce('Demo dispute status updated locally.'); }} />}
          {section === 'wealth' && <WealthDemo />}
          {section === 'training' && <TrainingScenarios />}
          {section === 'staff' && <StaffSection staff={staff} onAdd={(member) => { setStaff((items) => [member, ...items]); addEvent(`Added synthetic ${member.role.toLowerCase()} profile`, 'Staff'); announce('Synthetic staff profile added. No login was created.'); }} onToggle={(id) => { setStaff((items) => items.map((member) => member.id === id ? { ...member, status: member.status === 'Active' ? 'Disabled' : 'Active' } : member)); addEvent('Changed a demo staff status', 'Staff'); }} />}
          {section === 'messages' && <SupportDesk />}
          {section === 'audit' && <AuditExplorer events={events} />}
          {section === 'settings' && <Settings onReset={resetSandbox} />}
          <footer className="bs-footer"><span>FIELDSTONE FINANCIAL LAB · FICTIONAL TRAINING DEMO</span><span>Never enter real personal or financial information.</span></footer>
        </main>
      </div>
    </div>
  );
}

function Heading({ kicker, title, description, children }: { kicker: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="bs-heading"><div><div className="bs-kicker">{kicker}</div><h1>{title}</h1><p>{description}</p></div>{children}</div>;
}
function Panel({ title, description, children, action }: { title: string; description?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="bs-panel"><div className="bs-panel-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>{children}</section>;
}
function Overview({ customers, accounts, ledger, events, schedules, disputes, onNavigate }: { customers: Customer[]; accounts: Account[]; ledger: LedgerEntry[]; events: Event[]; schedules: TestSchedule[]; disputes: TestDispute[]; onNavigate: (section: Section) => void }) {
  const [range, setRange] = useState<CashflowRange>('7d');
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);
  const openDisputes = disputes.filter((item) => item.status !== 'Resolved').length;
  const pausedCustomers = customers.filter((customer) => customer.status === 'Paused').length;
  const creditAccounts = accounts.filter((account) => account.type === 'Credit card');
  const creditBalance = creditAccounts.reduce((sum, account) => sum + account.balance, 0);
  const creditLimit = creditAccounts.reduce((sum, account) => sum + (account.creditLimit ?? 0), 0);
  const utilization = creditLimit ? Math.round((creditBalance / creditLimit) * 100) : 0;
  return <>
    <Heading kicker="SANDBOX OVERVIEW" title="Demo operations" description="Explore the mock workflows with synthetic records. All activity resets when you reload."><span className="bs-demo-stamp">TEST ENVIRONMENT</span></Heading>
    <div className="bs-stat-grid"><Stat label="Synthetic customers" value={customers.length.toString()} note={`${pausedCustomers} paused in demo`} tone="blue" /><Stat label="Simulated accounts" value={accounts.length.toString()} note="No real account numbers" tone="violet" /><Stat label="Test ledger total" value={money(total)} note={`${ledger.length} fictional entries`} tone="green" /><Stat label="Open demo reviews" value={openDisputes.toString()} note={`${schedules.filter((item) => item.status === 'Scheduled').length} sample schedules`} tone="amber" /></div>
    <div className="bs-stat-grid bs-stat-grid--compact"><Stat label="Credit balance · sample" value={money(creditBalance)} note="Synthetic card values" tone="amber" /><Stat label="Credit utilization · sample" value={`${utilization}%`} note="Only demo limits count" tone="blue" /><Stat label="Ledger activity" value={ledger.length.toString()} note="Session-only events" tone="violet" /><Stat label="Accounts restricted" value={accounts.filter((account) => account.status === 'Restricted').length.toString()} note="Local status labels" tone="green" /></div>
    <div className="bs-home-grid"><Panel title="Sandbox workflows" description="Run a safe, temporary demonstration."><div className="bs-action-grid"><QuickAction title="Create a demo customer" text="Add a synthetic profile" symbol="◎" onClick={() => onNavigate('customers')} /><QuickAction title="Open a demo account" text="Create with zero balance" symbol="▤" onClick={() => onNavigate('accounts')} /><QuickAction title="Explore the test ledger" text={`${ledger.length} synthetic entries`} symbol="≋" onClick={() => onNavigate('ledger')} /><QuickAction title="Review demo operations" text="Schedules and dispute exercises" symbol="◷" onClick={() => onNavigate('operations')} /></div></Panel>
      <Panel title="Simulation safeguards" description="This route has no banking integration."><ul className="bs-safeguards"><li><span>✓</span> Fictional institution and generated sample data</li><li><span>✓</span> No passwords or sign-in collection</li><li><span>✓</span> Balances exist only in current page memory</li><li><span>✓</span> Funding and transfers are labeled simulations</li><li><span>✓</span> No network requests or payment rails</li></ul></Panel></div>
    <div className="bs-home-grid"><CashflowPreview range={range} onRangeChange={setRange} /><AccountMixPreview accounts={accounts} /></div>
    <div className="bs-home-grid"><SpendingCategoriesPreview /><MonthlyTargetPreview /></div>
    <DisputeQueuePreview disputes={disputes} accounts={accounts} customers={customers} onOpen={() => onNavigate('operations')} />
    <Panel title="Recent sandbox activity" description="Synthetic events generated in this session." action={<button className="bs-link-button" onClick={() => onNavigate('audit')}>Open audit trail →</button>}><ActivityRows events={events.slice(0, 5)} /></Panel>
  </>;
}
function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone: string }) { return <article className="bs-stat"><span className={`bs-stat-mark bs-stat-mark--${tone}`} aria-hidden="true">{tone === 'blue' ? '◎' : tone === 'violet' ? '▤' : tone === 'green' ? '$' : '◷'}</span><small>{label}</small><strong>{value}</strong><span>{note}</span></article>; }
function QuickAction({ title, text, symbol, onClick }: { title: string; text: string; symbol: string; onClick: () => void }) { return <button className="bs-quick-action" onClick={onClick}><span>{symbol}</span><div><strong>{title}</strong><small>{text}</small></div><b>→</b></button>; }
function ActivityRows({ events }: { events: Event[] }) { return <div className="bs-events">{events.map((event) => <div className="bs-event-row" key={event.id}><i /><strong>{event.text}</strong><span>{event.category}</span><small>{event.time}</small></div>)}</div>; }
function Empty({ children }: { children: React.ReactNode }) { return <div className="bs-empty">{children}</div>; }

function Customers({ customers, accounts, ownerChoices, onCreate, onUpdate, onBulkStatus }: { customers: Customer[]; accounts: Account[]; ownerChoices: string[]; onCreate: (customer: Customer) => void; onUpdate: (id: string, patch: Partial<Pick<Customer, 'name' | 'status' | 'owner'>>) => void; onBulkStatus: (ids: string[], status: Customer['status']) => void }) {
  const [name, setName] = useState('');
  const [owner, setOwner] = useState(ownerChoices[0] ?? 'Sandbox queue');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [nameDrafts, setNameDrafts] = useState<Record<string, string>>({});
  const filtered = useMemo(() => customers.filter((customer) => `${customer.name} ${customer.id}`.toLowerCase().includes(search.toLowerCase()) && (statusFilter === 'All statuses' || customer.status === statusFilter)), [customers, search, statusFilter]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    const id = `DEMO-C${Date.now().toString().slice(-4)}`;
    onCreate({ id, name: name.trim(), email: `${id.toLowerCase()}@demo.example.test`, status: 'Active', created: 'Just now', owner });
    setName('');
  };
  const selectVisible = (checked: boolean) => setSelectedIds((current) => checked ? [...new Set([...current, ...filtered.map((customer) => customer.id)])] : current.filter((id) => !filtered.some((customer) => customer.id === id)));
  const applyBulkStatus = (status: Customer['status']) => {
    if (!selectedIds.length) return;
    onBulkStatus(selectedIds, status);
    setSelectedIds([]);
  };
  return <>
    <Heading kicker="SYNTHETIC RECORDS" title="Demo customers" description="Edit fictional profiles and queue ownership in this browser session. Aliases use the reserved .test domain." />
    <Panel title="Add a synthetic customer" description="Only a display name and local queue label are used; no login or password is created.">
      <form className="bs-inline-form" onSubmit={submit}>
        <label className="bs-field"><span>Demo display name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Example: Casey Sample" required maxLength={70} /></label>
        <label className="bs-field"><span>Assigned demo desk</span><select value={owner} onChange={(event) => setOwner(event.target.value)}>{ownerChoices.map((choice) => <option key={choice}>{choice}</option>)}</select></label>
        <button className="bs-button bs-button--primary" type="submit">＋ Add customer</button>
      </form>
    </Panel>
    <Panel title="Customer directory" description={`${filtered.length} of ${customers.length} synthetic profiles`} action={<div className="bs-customer-filters"><input className="bs-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search demo customers" aria-label="Search demo customers" /><select className="bs-search" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter demo customer status"><option>All statuses</option><option>Active</option><option>Review</option><option>Paused</option></select></div>}>
      {selectedIds.length > 0 && <div className="bs-bulk-toolbar"><strong>{selectedIds.length} selected</strong><button className="bs-link-button" onClick={() => applyBulkStatus('Active')}>Mark active locally</button><button className="bs-link-button" onClick={() => applyBulkStatus('Review')}>Mark for review</button><button className="bs-link-button" onClick={() => applyBulkStatus('Paused')}>Pause locally</button><button className="bs-link-button" onClick={() => setSelectedIds([])}>Clear</button></div>}
      <div className="bs-table-wrap"><table className="bs-table"><thead><tr><th><input type="checkbox" aria-label="Select visible synthetic customers" checked={filtered.length > 0 && filtered.every((customer) => selectedIds.includes(customer.id))} onChange={(event) => selectVisible(event.target.checked)} /></th><th>Profile</th><th>Demo ID</th><th>Sample alias</th><th>Accounts</th><th>Owner label</th><th>Status</th></tr></thead><tbody>{filtered.map((customer) => <tr key={customer.id}><td><input type="checkbox" aria-label={`Select ${customer.name}`} checked={selectedIds.includes(customer.id)} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...current, customer.id] : current.filter((id) => id !== customer.id))} /></td><td><input className="bs-table-input" aria-label={`Edit name for ${customer.id}`} value={nameDrafts[customer.id] ?? customer.name} onChange={(event) => setNameDrafts((drafts) => ({ ...drafts, [customer.id]: event.target.value }))} onBlur={() => { const next = (nameDrafts[customer.id] ?? customer.name).trim(); if (next && next !== customer.name) onUpdate(customer.id, { name: next }); setNameDrafts((drafts) => { const copy = { ...drafts }; delete copy[customer.id]; return copy; }); }} /></td><td>{customer.id}</td><td>{customer.email}</td><td>{accounts.filter((account) => account.customerId === customer.id).length}</td><td><select className="bs-table-select" aria-label={`Assign demo desk for ${customer.name}`} value={customer.owner} onChange={(event) => onUpdate(customer.id, { owner: event.target.value })}>{ownerChoices.map((choice) => <option key={choice}>{choice}</option>)}</select></td><td><select className="bs-table-select" aria-label={`Set demo status for ${customer.name}`} value={customer.status} onChange={(event) => onUpdate(customer.id, { status: event.target.value as Customer['status'] })}><option>Active</option><option>Review</option><option>Paused</option></select></td></tr>)}</tbody></table></div>
      {filtered.length === 0 && <Empty>No matching synthetic profiles.</Empty>}
    </Panel>
  </>;
}
function Accounts({ customers, accounts, ledger, onCreate, onUpdate, onToggleStatus, onBulkStatus }: { customers: Customer[]; accounts: Account[]; ledger: LedgerEntry[]; onCreate: (account: Account) => void; onUpdate: (id: string, patch: Partial<Pick<Account, 'name' | 'nickname' | 'openedDate' | 'creditLimit'>>) => void; onToggleStatus: (id: string) => void; onBulkStatus: (ids: string[], status: Account['status']) => void }) {
  const presets: Record<AccountType, string[]> = {
    Checking: ['Fieldstone Everyday Checking', 'Fieldstone Core Checking'],
    Savings: ['Fieldstone Goal Savings', 'Fieldstone Reserve Savings'],
    'Money market': ['Fieldstone Money Market'],
    'Certificate of deposit': ['Fieldstone Certificate of Deposit'],
    'Retirement plan': ['Fieldstone Workplace Retirement Plan', 'Fieldstone Roth Retirement Plan'],
    'Credit card': ['Fieldstone Sample Rewards Card', 'Fieldstone Sample Cash Card'],
    'Auto loan': ['Fieldstone Demo Auto Loan'],
    Mortgage: ['Fieldstone Demo Mortgage'],
  };
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [type, setType] = useState<AccountType>('Checking');
  const [name, setName] = useState(presets.Checking[0]);
  const [customName, setCustomName] = useState(false);
  const [nickname, setNickname] = useState('');
  const [openedDate, setOpenedDate] = useState(new Date().toISOString().slice(0, 10));
  const [balance, setBalance] = useState('0');
  const [creditLimit, setCreditLimit] = useState('');
  const [sponsor, setSponsor] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [statementAccount, setStatementAccount] = useState<Account | null>(null);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [editName, setEditName] = useState('');
  const [editNickname, setEditNickname] = useState('');
  const [editOpenedDate, setEditOpenedDate] = useState('');
  const [editCreditLimit, setEditCreditLimit] = useState('');
  const selectedCustomer = customers.find((customer) => customer.id === customerId);
  const customerAccounts = accounts.filter((account) => account.customerId === customerId);
  const portfolioTotal = customerAccounts.reduce((sum, account) => sum + account.balance, 0);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const openingBalance = Number(balance);
    const limit = creditLimit === '' ? undefined : Number(creditLimit);
    if (!selectedCustomer || !name.trim() || !Number.isFinite(openingBalance) || openingBalance < 0 || openingBalance > 250000) return;
    if (limit !== undefined && (!Number.isFinite(limit) || limit < 0 || limit > 1000000)) return;
    onCreate({
      id: `SIM-${Date.now().toString().slice(-6)}`,
      customerId,
      type,
      name: name.trim(),
      nickname: nickname.trim() || undefined,
      balance: Math.round(openingBalance * 100) / 100,
      status: 'Open',
      openedDate,
      creditLimit: type === 'Credit card' ? limit : undefined,
      sponsor: type === 'Retirement plan' ? sponsor.trim() || undefined : undefined,
    });
    setNickname('');
    setBalance('0');
    setCreditLimit('');
    setSponsor('');
    setModalOpen(false);
  };

  const changeType = (nextType: AccountType) => {
    setType(nextType);
    setCustomName(false);
    setName(presets[nextType][0]);
  };

  const openAccountEditor = (account: Account) => {
    setEditingAccount(account);
    setEditName(account.name);
    setEditNickname(account.nickname ?? '');
    setEditOpenedDate(account.openedDate ?? '');
    setEditCreditLimit(account.creditLimit == null ? '' : String(account.creditLimit));
  };
  const saveAccountDetails = (event: FormEvent) => {
    event.preventDefault();
    if (!editingAccount || !editName.trim()) return;
    const parsedLimit = editCreditLimit === '' ? undefined : Number(editCreditLimit);
    if (parsedLimit !== undefined && (!Number.isFinite(parsedLimit) || parsedLimit < 0 || parsedLimit > 1000000)) return;
    onUpdate(editingAccount.id, { name: editName.trim(), nickname: editNickname.trim() || undefined, openedDate: editOpenedDate || undefined, creditLimit: editingAccount.type === 'Credit card' ? parsedLimit : undefined });
    setEditingAccount(null);
  };
  const selectVisibleAccounts = (checked: boolean) => setSelectedAccountIds((current) => checked ? [...new Set([...current, ...customerAccounts.map((account) => account.id)])] : current.filter((id) => !customerAccounts.some((account) => account.id === id)));
  const applyBulkStatus = (status: Account['status']) => {
    if (!selectedAccountIds.length) return;
    onBulkStatus(selectedAccountIds, status);
    setSelectedAccountIds([]);
  };

  return <>
    <Heading kicker="SYNTHETIC RECORDS" title="Demo accounts" description="Manage a fictional customer portfolio. Account IDs and balances exist only in this browser session." />
    <div className="bs-account-overview">
      <Panel title="Active demo portfolio" description="Choose a synthetic customer to inspect their sample accounts.">
        <div className="bs-portfolio-content">
          <label className="bs-field"><span>Demo customer</span><select aria-label="Choose demo customer" value={customerId} onChange={(event) => setCustomerId(event.target.value)}>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.id}</option>)}</select></label>
          {selectedCustomer ? <div className="bs-portfolio-summary"><div><small>Selected profile</small><strong>{selectedCustomer.name}</strong><span>{selectedCustomer.id}</span></div><div><small>Accounts</small><strong>{customerAccounts.length}</strong></div><div><small>Fictional portfolio total</small><strong>{money(portfolioTotal)}</strong></div></div> : <Empty>Create a demo customer to begin a portfolio.</Empty>}
        </div>
      </Panel>
      <Panel title="Open a demo account" description="Choose a product and add a zero or sample opening balance.">
        <div className="bs-open-account-cta"><span className="bs-open-account-icon">＋</span><div><strong>New simulated account</strong><small>Generated demo ID · no routing or account numbers</small></div><button className="bs-button bs-button--primary" onClick={() => setModalOpen(true)} disabled={!customers.length}>Open account</button></div>
        {!customers.length && <p className="bs-inline-note">Create a synthetic customer before opening an account.</p>}
      </Panel>
    </div>

    <Panel title={`${selectedCustomer?.name ?? 'Demo customer'} · account portfolio`} description={`${customerAccounts.length} simulated ${customerAccounts.length === 1 ? 'product' : 'products'} · no real account numbers`}>
      {selectedAccountIds.length > 0 && <div className="bs-bulk-toolbar"><strong>{selectedAccountIds.length} selected</strong><button className="bs-link-button" onClick={() => applyBulkStatus('Restricted')}>Restrict locally</button><button className="bs-link-button" onClick={() => applyBulkStatus('Open')}>Reopen locally</button><button className="bs-link-button" onClick={() => setSelectedAccountIds([])}>Clear</button></div>}
      <div className="bs-table-wrap"><table className="bs-table"><thead><tr><th><input type="checkbox" aria-label="Select visible demo accounts" checked={customerAccounts.length > 0 && customerAccounts.every((account) => selectedAccountIds.includes(account.id))} onChange={(event) => selectVisibleAccounts(event.target.checked)} /></th><th>Demo product</th><th>Type</th><th>Demo account ID</th><th>Opened</th><th>Test balance</th><th>Credit line</th><th>Status</th><th>Local tools</th></tr></thead><tbody>{customerAccounts.map((account) => <tr key={account.id}><td><input type="checkbox" aria-label={`Select ${account.name}`} checked={selectedAccountIds.includes(account.id)} onChange={(event) => setSelectedAccountIds((current) => event.target.checked ? [...current, account.id] : current.filter((id) => id !== account.id))} /></td><td><strong>{account.name}</strong>{account.nickname && <small className="bs-cell-sub">{account.nickname}</small>}{account.sponsor && <small className="bs-cell-sub">Plan sponsor: {account.sponsor}</small>}</td><td>{account.type}</td><td>{account.id}</td><td>{account.openedDate ?? '—'}</td><td className="bs-money">{money(account.balance)}</td><td>{account.creditLimit === undefined ? '—' : money(account.creditLimit)}</td><td><span className={`bs-state bs-state--${account.status === 'Open' ? 'active' : 'disabled'}`}>{account.status}</span></td><td><div className="bs-account-tools"><button className="bs-link-button" onClick={() => openAccountEditor(account)}>Edit details</button><button className="bs-link-button" onClick={() => setStatementAccount(account)}>Statement preview</button><button className="bs-link-button" onClick={() => onToggleStatus(account.id)}>{account.status === 'Open' ? 'Restrict locally' : 'Reopen locally'}</button></div></td></tr>)}</tbody></table></div>
      {customerAccounts.length === 0 && <Empty>No demo accounts for this profile yet.</Empty>}
    </Panel>

    {modalOpen && <div className="bs-modal-backdrop"><section className="bs-modal bs-account-modal" role="dialog" aria-modal="true" aria-labelledby="bs-account-modal-title"><div className="bs-modal-head"><div><div className="bs-kicker">FICTIONAL ACCOUNT OPENING</div><h2 id="bs-account-modal-title">Open a demo account</h2><p>Configure a local sample product. No real identifiers are collected.</p></div><button className="bs-modal-close" onClick={() => setModalOpen(false)} aria-label="Close account form">×</button></div><div className="bs-not-real"><strong>DEMO ONLY</strong><span>Opening balances and limits are fictional. Account IDs are generated by the simulator.</span></div>
      <form className="bs-account-form" onSubmit={submit}>
        <label className="bs-field"><span>Customer profile</span><select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.id}</option>)}</select></label>
        <label className="bs-field"><span>Account type</span><select value={type} onChange={(event) => changeType(event.target.value as AccountType)}>{Object.keys(presets).map((productType) => <option key={productType}>{productType}</option>)}</select></label>
        <label className="bs-field"><span>Product name</span>{customName ? <input value={name} onChange={(event) => setName(event.target.value)} maxLength={70} required autoFocus /> : <select value={name} onChange={(event) => event.target.value === '__custom__' ? setCustomName(true) : setName(event.target.value)}>{presets[type].map((productName) => <option key={productName}>{productName}</option>)}<option value="__custom__">Enter custom demo name…</option></select>}</label>
        <label className="bs-field"><span>Nickname <small>Optional</small></span><input value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="Example: Travel fund" maxLength={40} /></label>
        <label className="bs-field"><span>Opened on</span><input type="date" value={openedDate} onChange={(event) => setOpenedDate(event.target.value)} required /></label>
        <label className="bs-field"><span>Opening test balance</span><div className="bs-amount-input"><b>$</b><input type="number" min="0" max="250000" step="0.01" value={balance} onChange={(event) => setBalance(event.target.value)} required /></div><small className="bs-field-hint">Synthetic amount only; maximum $250,000.</small></label>
        {type === 'Credit card' && <label className="bs-field"><span>Demo credit limit</span><div className="bs-amount-input"><b>$</b><input type="number" min="0" max="1000000" step="0.01" value={creditLimit} onChange={(event) => setCreditLimit(event.target.value)} placeholder="Optional" /></div></label>}
        {type === 'Retirement plan' && <label className="bs-field"><span>Sample plan sponsor</span><input value={sponsor} onChange={(event) => setSponsor(event.target.value)} placeholder="Example: Fieldstone Demo Plan" maxLength={60} /></label>}
        <div className="bs-account-preview"><span>Preview</span><strong>{name || 'Demo product'}</strong><small>{type} · generated ID after opening · {money(Number(balance) || 0)} fictional balance</small></div>
        <div className="bs-modal-actions"><button className="bs-button bs-button--quiet" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="bs-button bs-button--primary" type="submit" disabled={!customers.length}>＋ Open demo account</button></div>
      </form>
    </section></div>}
    {editingAccount && <div className="bs-modal-backdrop"><section className="bs-modal" role="dialog" aria-modal="true" aria-labelledby="bs-edit-account-title"><div className="bs-modal-head"><div><div className="bs-kicker">LOCAL PROFILE EDIT</div><h2 id="bs-edit-account-title">Edit demo account</h2><p>{editingAccount.id} · balance changes stay in the simulated funding workflow.</p></div><button className="bs-modal-close" onClick={() => setEditingAccount(null)} aria-label="Close account editor">×</button></div><form className="bs-account-form" onSubmit={saveAccountDetails}><label className="bs-field"><span>Product name</span><input value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={70} required /></label><label className="bs-field"><span>Nickname</span><input value={editNickname} onChange={(event) => setEditNickname(event.target.value)} maxLength={40} /></label><label className="bs-field"><span>Opened on</span><input type="date" value={editOpenedDate} onChange={(event) => setEditOpenedDate(event.target.value)} /></label>{editingAccount.type === 'Credit card' && <label className="bs-field"><span>Demo credit limit</span><input type="number" min="0" max="1000000" step="0.01" value={editCreditLimit} onChange={(event) => setEditCreditLimit(event.target.value)} /></label>}<div className="bs-modal-actions"><button className="bs-button bs-button--quiet" type="button" onClick={() => setEditingAccount(null)}>Cancel</button><button className="bs-button bs-button--primary" type="submit">Save local details</button></div></form></section></div>}
    {statementAccount && <div className="bs-modal-backdrop"><section className="bs-modal" role="dialog" aria-modal="true" aria-labelledby="bs-statement-title"><div className="bs-modal-head"><div><div className="bs-kicker">SYNTHETIC STATEMENT</div><h2 id="bs-statement-title">{statementAccount.name}</h2><p>{statementAccount.id} · {customerNameFor(customers, statementAccount.customerId)} · not a bank statement</p></div><button className="bs-modal-close" onClick={() => setStatementAccount(null)} aria-label="Close statement preview">×</button></div><div className="bs-statement-summary"><div><small>Current test balance</small><strong>{money(statementAccount.balance)}</strong></div><div><small>Sample entries</small><strong>{ledger.filter((entry) => entry.accountId === statementAccount.id).length}</strong></div><div><small>Statement period</small><strong>Current demo session</strong></div></div><LedgerTable ledger={ledger.filter((entry) => entry.accountId === statementAccount.id)} accounts={accounts} customers={customers} /><div className="bs-modal-actions"><button className="bs-button bs-button--quiet" onClick={() => setStatementAccount(null)}>Close preview</button></div></section></div>}
  </>;
}
function customerNameFor(customers: Customer[], id: string) { return customers.find((customer) => customer.id === id)?.name ?? 'Unknown demo customer'; }
function Funding({ accounts, customers, ledger, onCredit }: { accounts: Account[]; customers: Customer[]; ledger: LedgerEntry[]; onCredit: (accountId: string, amount: number, memo: string) => void }) {
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('Demo funding simulation');
  const selected = accounts.find((account) => account.id === accountId);
  const submit = (event: FormEvent) => { event.preventDefault(); const value = Number(amount); if (!selected || !Number.isFinite(value) || value <= 0 || value > 100000) return; onCredit(accountId, Math.round(value * 100) / 100, memo.trim() || 'Simulated credit'); setAmount(''); };
  return <><Heading kicker="SIMULATOR · NO SETTLEMENT" title="Simulated funding" description="Post a fictional credit to an in-memory test balance. This does not move or represent real money." /><div className="bs-not-real"><strong>SIMULATION</strong><span>Credits are mock ledger entries only. Never enter real funds, payment details, or customer data.</span></div><div className="bs-two-col"><Panel title="Add a test credit" description="Maximum simulated amount: $100,000."><form className="bs-form" onSubmit={submit}><label className="bs-field"><span>Destination demo account</span><select value={accountId} onChange={(event) => setAccountId(event.target.value)} required>{accounts.map((account) => <option key={account.id} value={account.id}>{account.id} · {customerNameFor(customers, account.customerId)} · {account.type}</option>)}</select></label>{selected && <div className="bs-current-balance"><span>Current fictional balance</span><strong>{money(selected.balance)}</strong></div>}<label className="bs-field"><span>Simulated credit amount</span><div className="bs-amount-input"><b>$</b><input inputMode="decimal" type="number" min="0.01" max="100000" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required /></div></label><label className="bs-field"><span>Demo memo</span><input value={memo} onChange={(event) => setMemo(event.target.value)} maxLength={80} /></label><button className="bs-button bs-button--primary" type="submit" disabled={!accounts.length}>Simulate credit</button>{!accounts.length && <p className="bs-inline-note">Create a demo account before testing a credit.</p>}</form></Panel><Panel title="What this does" description="Sandbox boundaries"><ul className="bs-safeguards"><li><span>1</span> Changes only the selected in-memory test balance</li><li><span>2</span> Adds a clearly marked synthetic ledger row</li><li><span>3</span> No gateway, network, or settlement is involved</li><li><span>4</span> Reloading the page restores the original samples</li></ul></Panel></div><Panel title="Synthetic ledger" description="Recent sample and simulated entries."><LedgerTable ledger={ledger} accounts={accounts} customers={customers} /></Panel></>;
}
function Transfers({ accounts, customers, onTransfer }: { accounts: Account[]; customers: Customer[]; onTransfer: (fromId: string, toId: string, amount: number) => void }) {
  const [fromId, setFromId] = useState(accounts[0]?.id ?? '');
  const [toId, setToId] = useState(accounts[1]?.id ?? '');
  const [amount, setAmount] = useState('');
  const from = accounts.find((account) => account.id === fromId);
  const submit = (event: FormEvent) => { event.preventDefault(); const value = Number(amount); if (!from || !accounts.some((account) => account.id === toId) || fromId === toId || !Number.isFinite(value) || value <= 0 || value > from.balance) return; onTransfer(fromId, toId, Math.round(value * 100) / 100); setAmount(''); };
  return <><Heading kicker="SIMULATOR · NO SETTLEMENT" title="Test transfers" description="Move fictional balances between demo accounts in this page session only." /><div className="bs-not-real"><strong>TEST TRANSFER</strong><span>These entries are not sent to any bank or payment service.</span></div><Panel title="Simulate an internal transfer" description="The source and destination must be different demo accounts."><form className="bs-transfer-form" onSubmit={submit}><label className="bs-field"><span>From demo account</span><select value={fromId} onChange={(event) => setFromId(event.target.value)} required>{accounts.map((account) => <option key={account.id} value={account.id}>{account.id} · {customerNameFor(customers, account.customerId)} · {money(account.balance)}</option>)}</select></label><span className="bs-transfer-arrow">→</span><label className="bs-field"><span>To demo account</span><select value={toId} onChange={(event) => setToId(event.target.value)} required>{accounts.map((account) => <option key={account.id} value={account.id}>{account.id} · {customerNameFor(customers, account.customerId)}</option>)}</select></label><label className="bs-field"><span>Test amount</span><div className="bs-amount-input"><b>$</b><input type="number" min="0.01" step="0.01" max={from?.balance ?? 0} value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required /></div></label><button className="bs-button bs-button--primary" type="submit" disabled={accounts.length < 2}>Simulate test transfer</button></form>{accounts.length < 2 && <p className="bs-inline-note">At least two demo accounts are needed to run a transfer simulation.</p>}</Panel></>;
}
function LedgerTable({ ledger, accounts, customers }: { ledger: LedgerEntry[]; accounts: Account[]; customers: Customer[] }) { return <div className="bs-table-wrap"><table className="bs-table"><thead><tr><th>Demo entry</th><th>Account</th><th>Type</th><th>Status</th><th>Memo</th><th>Amount</th><th>Time</th></tr></thead><tbody>{ledger.map((entry) => <tr key={entry.id}><td><strong>{entry.id}</strong></td><td>{entry.accountId}<small className="bs-cell-sub">{customerNameFor(customers, accounts.find((account) => account.id === entry.accountId)?.customerId ?? '')}</small></td><td><span className={`bs-state bs-state--${entry.kind.toLowerCase()}`}>{entry.kind}</span></td><td><span className={`bs-state bs-state--${entry.status.toLowerCase()}`}>{entry.status}</span></td><td>{entry.memo}</td><td className={`bs-money bs-money--${entry.kind.toLowerCase()}`}>{entry.kind === 'Credit' ? '+' : '−'}{money(entry.amount)}</td><td>{entry.time}</td></tr>)}</tbody></table>{ledger.length === 0 && <Empty>No ledger rows in this demo.</Empty>}</div>; }
function StaffSection({ staff, onAdd, onToggle }: { staff: Staff[]; onAdd: (member: Staff) => void; onToggle: (id: string) => void }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffRole>('Admin');
  const submit = (event: FormEvent) => { event.preventDefault(); if (!name.trim()) return; onAdd({ id: `STAFF-${Date.now().toString().slice(-4)}`, name: name.trim(), role, status: 'Active' }); setName(''); };
  return <><Heading kicker="MOCK AUTHORIZATION MODEL" title="Staff & roles" description="Demonstrate role labels without creating sign-ins, passwords, or real permissions." /><div className="bs-not-real"><strong>NO ACCESS CONTROL</strong><span>Role changes here are display-only sandbox behavior; this page does not authenticate or authorize users.</span></div><Panel title="Add a synthetic staff profile" description="Name and role only; no account or credential is created."><form className="bs-inline-form" onSubmit={submit}><label className="bs-field"><span>Demo name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Example: Sam Example" required maxLength={60} /></label><label className="bs-field"><span>Display role</span><select value={role} onChange={(event) => setRole(event.target.value as StaffRole)}><option>Admin</option><option>Auditor</option><option>Super admin</option></select></label><button className="bs-button bs-button--primary" type="submit">＋ Add demo profile</button></form></Panel><Panel title="Sample staff directory" description="Status toggles are local UI demonstrations only."><div className="bs-table-wrap"><table className="bs-table"><thead><tr><th>Demo staff ID</th><th>Display name</th><th>Role label</th><th>Status</th><th>UI demo</th></tr></thead><tbody>{staff.map((member) => <tr key={member.id}><td>{member.id}</td><td><strong>{member.name}</strong></td><td><span className="bs-role-label">{member.role}</span></td><td><span className={`bs-state bs-state--${member.status.toLowerCase()}`}>{member.status}</span></td><td><button className="bs-link-button" onClick={() => onToggle(member.id)}>{member.status === 'Active' ? 'Disable locally' : 'Enable locally'}</button></td></tr>)}</tbody></table></div></Panel></>;
}
function Settings({ onReset }: { onReset: () => void }) {
  return <>
    <Heading kicker="DEMO CONFIGURATION" title="Sandbox settings" description="Reset the fictional sample data for another training run." />
    <Panel title="Reset sample data" description="Discard current in-memory changes and restore the seeded demo records.">
      <div className="bs-reset-box">
        <p>This resets synthetic customers, accounts, ledger rows, schedules, disputes, staff labels, and audit events. It does not touch files, databases, or external systems.</p>
        <button className="bs-button bs-button--danger" onClick={onReset}>Reset sandbox state</button>
      </div>
    </Panel>
  </>;
}
