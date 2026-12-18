import type { User } from '../banking/store';
import logo from '../assets/bank/logo-white.png';
import { ArrowLeft, CreditCard, Landmark } from 'lucide-react';

export default function AdminCustomerPreview({ user, onReturn }: { user: User; onReturn: () => void }) {
  const accounts = user.accounts ?? [];
  const recent = accounts.flatMap((account) => (account.transactions ?? []).map((transaction) => ({
    ...transaction,
    accountName: account.name,
  }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="flex min-h-[68px] items-center justify-between gap-4 bg-[#073b67] px-5 text-white sm:px-10">
        <img src={logo} alt="Citizens Bank of West Virginia" className="h-9 w-auto" />
        <span className="rounded border border-white/30 px-3 py-1 text-[10px] font-bold tracking-wider">READ-ONLY CUSTOMER PREVIEW</span>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <button type="button" onClick={onReturn} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#155987] hover:underline"><ArrowLeft size={16} />Return to administration</button>
        <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-slate-500">Authorized staff preview</p>
        <h1 className="text-3xl font-semibold text-[#183e5d]">{user.fullName}</h1>
        <p className="mt-2 text-sm text-slate-600">{user.email} · @{user.username}</p>
        <div className="my-7 grid gap-4 sm:grid-cols-3">
          <section className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-xs text-slate-500"><Landmark size={16} /> Deposit accounts</div><strong className="mt-3 block text-2xl">{accounts.filter((a) => ['checking','savings','cd'].includes(a.type)).length}</strong></section>
          <section className="rounded-lg border border-slate-200 bg-white p-5"><div className="flex items-center gap-2 text-xs text-slate-500"><CreditCard size={16} /> Credit accounts</div><strong className="mt-3 block text-2xl">{accounts.filter((a) => a.type === 'credit-card').length}</strong></section>
          <section className="rounded-lg border border-slate-200 bg-white p-5"><div className="text-xs text-slate-500">Total deposit balances</div><strong className="mt-3 block text-2xl">{money(accounts.filter((a) => ['checking','savings','cd'].includes(a.type)).reduce((sum, a) => sum + Number(a.balance || 0), 0))}</strong></section>
        </div>
        <section className="mb-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Accounts</h2></div>
          {accounts.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-5 py-3">Account</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Account ending</th><th className="px-5 py-3 text-right">Balance</th></tr></thead><tbody>{accounts.map((account) => <tr className="border-t border-slate-100" key={account.id}><td className="px-5 py-3 font-medium">{account.name}</td><td className="px-5 py-3 capitalize">{account.type.replace(/-/g, ' ')}</td><td className="px-5 py-3">•••• {account.mask || '—'}</td><td className="px-5 py-3 text-right">{money(account.balance)}</td></tr>)}</tbody></table></div> : <p className="px-5 py-8 text-sm text-slate-500">No accounts are associated with this customer.</p>}
        </section>
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold">Recent transactions</h2></div>
          {recent.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-5 py-3">Description</th><th className="px-5 py-3">Account</th><th className="px-5 py-3">Date</th><th className="px-5 py-3 text-right">Amount</th></tr></thead><tbody>{recent.map((transaction) => <tr className="border-t border-slate-100" key={transaction.id}><td className="px-5 py-3">{transaction.description}</td><td className="px-5 py-3">{transaction.accountName}</td><td className="px-5 py-3">{new Date(transaction.date).toLocaleDateString()}</td><td className={`px-5 py-3 text-right ${transaction.amount < 0 ? 'text-slate-700' : 'font-semibold text-emerald-700'}`}>{money(transaction.amount)}</td></tr>)}</tbody></table></div> : <p className="px-5 py-8 text-sm text-slate-500">No transactions are recorded for this customer.</p>}
        </section>
        <p className="mt-5 text-xs leading-5 text-slate-500">This is a read-only administrative preview. Any data shown is limited to the record returned by the secured admin API.</p>
      </div>
    </main>
  );
}
