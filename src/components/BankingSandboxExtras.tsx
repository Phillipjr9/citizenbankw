import { useMemo, useState, type FormEvent } from 'react';

type ExampleEvent = { id: string; text: string; time: string; category: string };
type ExampleThread = { id: string; from: string; subject: string; preview: string; time: string; status: 'Open' | 'Pending' | 'Resolved' };

const seedThreads: ExampleThread[] = [
  { id: 'MSG-01', from: 'Taylor Reed · account holder profile', subject: 'Question about checking account', preview: 'Can you explain how the sandbox ledger works?', time: 'Today · 9:12 AM', status: 'Open' },
  { id: 'MSG-02', from: 'Morgan Ellis · account holder profile', subject: 'Savings example', preview: 'I am reviewing the savings account example.', time: 'Yesterday · 3:40 PM', status: 'Pending' },
  { id: 'MSG-03', from: 'Jamie Rivera · account holder profile', subject: 'Training checklist', preview: 'Where can I find the dispute exercise?', time: 'Dec 12 · 1:05 PM', status: 'Resolved' },
];

export function SupportDesk() {
  const [threads, setThreads] = useState(seedThreads);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All statuses');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string[]>>({});
  const filtered = useMemo(() => threads.filter((thread) => `${thread.from} ${thread.subject} ${thread.preview}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All statuses' || thread.status === filter)), [filter, query, threads]);
  const saveNote = (event: FormEvent, threadId: string) => {
    event.preventDefault();
    const note = (drafts[threadId] ?? '').trim();
    if (!note) return;
    setNotes((current) => ({ ...current, [threadId]: [note, ...(current[threadId] ?? [])] }));
    setDrafts((current) => ({ ...current, [threadId]: '' }));
  };
  const setStatus = (threadId: string, status: ExampleThread['status']) => setThreads((current) => current.map((thread) => thread.id === threadId ? { ...thread, status } : thread));
  return <><header className="bs-module-heading"><div><div className="bs-kicker">LOCAL SUPPORT EXERCISE</div><h1>Secure messages</h1><p>Search support threads, change their local status, and add notes that stay in this browser session.</p></div><span className="bs-example-stamp">NO DELIVERY</span></header><div className="bs-not-real"><strong>INTERNAL TRAINING ONLY</strong><span>Nothing is sent to customers. Notes and status changes reset on reload; no email addresses or reply credentials are collected.</span></div><section className="bs-panel"><div className="bs-panel-head"><div><h2>Support queue</h2><p>{filtered.length} of {threads.length} support conversations</p></div><div className="bs-support-filters"><input className="bs-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search support conversations" aria-label="Search support conversations" /><select className="bs-search" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter conversation status"><option>All statuses</option><option>Open</option><option>Pending</option><option>Resolved</option></select></div></div><div className="bs-support-list">{filtered.map((thread) => <article className="bs-support-thread" key={thread.id}><div className="bs-support-thread-head"><div><strong>{thread.subject}</strong><small>{thread.from} · {thread.id} · {thread.time}</small></div><label className="bs-field bs-compact-field"><span>Local status</span><select value={thread.status} onChange={(event) => setStatus(thread.id, event.target.value as ExampleThread['status'])}><option>Open</option><option>Pending</option><option>Resolved</option></select></label></div><p>{thread.preview}</p><div className="bs-private-notes"><strong>Private example notes</strong>{(notes[thread.id] ?? []).map((note, index) => <p key={`${thread.id}-note-${index}`}>{note}</p>)}<form onSubmit={(event) => saveNote(event, thread.id)}><input value={drafts[thread.id] ?? ''} onChange={(event) => setDrafts((current) => ({ ...current, [thread.id]: event.target.value }))} placeholder="Add an internal training note…" maxLength={240} aria-label={`Add private example note for ${thread.subject}`} /><button className="bs-link-button" type="submit">Save note locally</button></form></div></article>)}{filtered.length === 0 && <div className="bs-empty">No support conversations match these filters.</div>}</div></section></>;
}

export function AuditExplorer({ events }: { events: ExampleEvent[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const categories = useMemo(() => [...new Set(events.map((event) => event.category))], [events]);
  const filtered = useMemo(() => events.filter((event) => `${event.text} ${event.time} ${event.category}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All categories' || event.category === category)), [category, events, query]);
  return <><header className="bs-module-heading"><div><div className="bs-kicker">SESSION-ONLY EVENTS</div><h1>Audit trail</h1><p>Search and filter synthetic events generated during this current session.</p></div><span className="bs-example-stamp">RESETS ON RELOAD</span></header><section className="bs-panel"><div className="bs-panel-head"><div><h2>Sandbox event log</h2><p>{filtered.length} of {events.length} local events</p></div><div className="bs-support-filters"><input className="bs-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search activity" aria-label="Search activity" /><select className="bs-search" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter activity category"><option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div></div><div className="bs-events bs-events--expanded">{filtered.map((event) => <div className="bs-event-row" key={event.id}><i /><strong>{event.text}</strong><span>{event.category}</span><small>{event.time}</small></div>)}{filtered.length === 0 && <div className="bs-empty">No local events match these filters.</div>}</div></section></>;
}
