import { useState } from 'react';
import { navigate } from '../../router';
import { money, type AppAccount } from './appData';

export default function AccountsList({ accounts }: { accounts: AppAccount[] }) {
  const [editing, setEditing] = useState(false);
  const [showChecking, setShowChecking] = useState(true);
  const [showSavings, setShowSavings] = useState(true);
  const [showOther, setShowOther] = useState(true);
  const [showBalances, setShowBalances] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const groups = [
    { key: 'chk', title: 'Checking Accounts', enabled: showChecking, accounts: accounts.filter((a) => a.group === 'Checking Accounts') },
    { key: 'sav', title: 'Savings Accounts', enabled: showSavings, accounts: accounts.filter((a) => a.group === 'Savings Accounts') },
    ...Array.from(new Set(accounts.map((account) => account.group).filter((group) => !['Checking Accounts', 'Savings Accounts'].includes(group)))).map((group) => ({ key: group, title: group, enabled: showOther, accounts: accounts.filter((account) => account.group === group) })),
  ].filter((group) => group.enabled && group.accounts.length > 0);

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
    setNotice('Transaction history downloaded (CSV).');
  };

  return (
    <div className="al-screen">
      <h1 className="app-page-title">Accounts</h1>

      <div className="al-toolbar">
        <button
          type="button"
          className="al-link"
          aria-expanded={editing}
          aria-controls="al-edit-panel"
          onClick={() => setEditing((value) => !value)}
        >
          {editing ? 'Done Editing' : 'Edit Accounts View'}
        </button>
        <span className="al-vbar" aria-hidden="true" />
        <button type="button" className="al-link" onClick={download}>
          Download Transactions
        </button>
      </div>

      {editing && (
        <div className="al-edit-panel" id="al-edit-panel">
          <label className="al-check">
            <input type="checkbox" checked={showChecking} onChange={(event) => setShowChecking(event.target.checked)} />
            Checking Accounts
          </label>
          <label className="al-check">
            <input type="checkbox" checked={showSavings} onChange={(event) => setShowSavings(event.target.checked)} />
            Savings Accounts
          </label>
          <label className="al-check">
            <input type="checkbox" checked={showOther} onChange={(event) => setShowOther(event.target.checked)} />
            Other Accounts
          </label>
          <label className="al-check">
            <input type="checkbox" checked={showBalances} onChange={(event) => setShowBalances(event.target.checked)} />
            Show balances
          </label>
        </div>
      )}

      {notice && (
        <p className="app-inline-note al-notice" role="status">
          {notice}
        </p>
      )}

      {groups.map((group) => (
        <section key={group.key} className="al-group" aria-label={group.title}>
          <h2 className="al-group-title">{group.title}</h2>
          <ul className="al-list">
            {group.accounts.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  className="al-row"
                  onClick={() => navigate(`/dashboard/account/${account.id}`)}
                  aria-label={`${account.name}, ${account.masked}, available balance ${money(account.available)}`}
                >
                  <span className="al-left">
                    <span className="al-name">{account.name}</span>
                    <span className="al-masked">{account.masked}</span>
                  </span>
                  {showBalances && (
                    <span className="al-right">
                      <span className="al-bal">{money(account.available)}</span>
                      <span className="al-bal-label">Available Balance</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {groups.length === 0 && (
        <p className="al-empty">
          No account groups are selected. Use <strong>Edit Accounts View</strong> to show them again.
        </p>
      )}
    </div>
  );
}
