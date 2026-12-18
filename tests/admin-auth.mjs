import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const tempDir = await mkdtemp(path.join(tmpdir(), 'citizens-admin-test-'));
const server = createServer();
await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
const { port } = server.address();
await new Promise((resolve) => server.close(resolve));
const username = 'root.admin';
const password = `Local-Test-${crypto.randomBytes(16).toString('hex')}!`;
const env = {
  ...process.env,
  HOST: '127.0.0.1',
  PORT: String(port),
  CITIZENS_SUPER_ADMIN_USERNAME: username,
  CITIZENS_SUPER_ADMIN_PASSWORD: password,
  ADMIN_SESSION_SECRET: crypto.randomBytes(48).toString('hex'),
  CITIZENS_DB_PATH: path.join(tempDir, 'state.json'),
};
const child = spawn(process.execPath, ['server/index.js'], { env, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;

async function waitForApi() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`API server exited with code ${child.exitCode}`);
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) return response.json();
    } catch {
      // Server is still starting.
    }
    await delay(100);
  }
  throw new Error('API did not become ready.');
}

async function request(url, { token, method = 'GET', body, expected = 200 } = {}) {
  const response = await fetch(`${base}${url}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => ({}));
  assert.equal(response.status, expected, `${method} ${url}: ${JSON.stringify(data)}`);
  return data;
}

try {
  const health = await waitForApi();
  assert.equal(health.users, 0, 'new store must not pre-populate customer records');
  await request('/api/admin/users', { expected: 401 });
  const login = await request('/api/admin/login', {
    method: 'POST', body: { username, password },
  });
  assert.equal(login.admin.isSuperAdmin, true);
  assert.ok(login.token);
  const identity = await request('/api/admin/me', { token: login.token });
  assert.equal(identity.admin.isSuperAdmin, true);
  const created = await request('/api/admin/users', {
    token: login.token,
    method: 'POST',
    expected: 201,
    body: {
      username: 'account.holder',
      fullName: 'Account Holder',
      email: 'account.holder@example.test',
      password: 'Customer-Secure-Password-55!',
    },
  });
  assert.equal(created.user.username, 'account.holder');
  const opened = await request(`/api/admin/users/${created.user.id}/accounts`, {
    token: login.token,
    method: 'POST',
    expected: 201,
    body: { type: 'checking', name: 'Primary Checking', balance: 0, openedDate: '2020-04-15', routingNumber: '051501150', accountNumber: '1234567890123456' },
  });
  assert.equal(opened.account.openedDate, '2020-04-15', 'account opening date must accept a backdated date');
  assert.equal(opened.account.routingNumber, '051501150', 'account should retain the configured routing number');
  assert.equal(opened.account.accountNumber, '1234567890123456', 'account should retain its full account number');
  const editedAccountNumbers = await request(`/api/admin/users/${created.user.id}/accounts/${opened.account.id}`, { token: login.token, method: 'PUT', body: { account: { routingNumber: '021000021', accountNumber: '1122334455667788' } } });
  assert.equal(editedAccountNumbers.account.routingNumber, '021000021', 'admins can edit the account routing number');
  assert.equal(editedAccountNumbers.account.accountNumber, '1122334455667788', 'admins can edit the full account number');
  const funded = await request(`/api/admin/users/${created.user.id}/transactions`, {
    token: login.token,
    method: 'POST',
    expected: 201,
    body: {
      accountId: opened.account.id,
      transaction: { amount: 1250.75, date: '2021-06-10T12:00:00.000Z', description: 'Opening funding', category: 'Deposit', status: 'posted' },
    },
  });
  assert.equal(funded.transaction.date, '2021-06-10T12:00:00.000Z', 'ledger must preserve backdated transaction date');
  assert.equal(funded.user.accounts[0].balance, 1250.75, 'funding entry must update account balance');
  const savings = (await request(`/api/admin/users/${created.user.id}/accounts`, {
    token: login.token, method: 'POST', expected: 201,
    body: { type: 'savings', name: 'Reserve Savings', balance: 5, openedDate: '2020-04-15' },
  })).account;
  const moved = await request(`/api/admin/users/${created.user.id}/transfers`, {
    token: login.token, method: 'POST', body: {
      fromAccountId: opened.account.id,
      toAccountId: savings.id,
      amount: 200,
      transferType: 'internal',
      description: 'Backdated internal transfer',
      date: '2020-06-10T12:00:00.000Z',
    },
  });
  const checkingAfter = moved.user.accounts.find((account) => account.id === opened.account.id);
  const savingsAfter = moved.user.accounts.find((account) => account.id === savings.id);
  assert.equal(checkingAfter.balance, 1050.75, 'transfer debits source account');
  assert.equal(savingsAfter.balance, 205, 'transfer credits destination account');
  assert.equal(checkingAfter.transactions.find((transaction) => transaction.transferId === moved.transferId).date, '2020-06-10T12:00:00.000Z', 'source transfer history preserves date');
  assert.equal(savingsAfter.transactions.find((transaction) => transaction.transferId === moved.transferId).date, '2020-06-10T12:00:00.000Z', 'destination transfer history preserves date');
  const simulatorLedger = await request('/api/admin/simulator-ledger', { token: login.token });
  const fundingJournal = simulatorLedger.transactions.find((transaction) => transaction.id === funded.transaction.id);
  assert.ok(fundingJournal, 'posted funding must be persisted in the simulator journal');
  assert.equal(fundingJournal.entries.reduce((sum, entry) => sum + entry.amountMinor, 0), 0, 'funding journal must balance in integer cents');
  const transferJournal = simulatorLedger.transactions.find((transaction) => transaction.id === moved.transferId);
  assert.equal(transferJournal.effectiveAt, '2020-06-10T12:00:00.000Z', 'journal preserves effective date');
  assert.equal(transferJournal.entries.length, 2, 'transfer journal must have paired account postings');
  assert.equal(transferJournal.entries.reduce((sum, entry) => sum + entry.amountMinor, 0), 0, 'transfer postings must balance');
  assert.deepEqual(transferJournal.entries.map((entry) => entry.amountMinor).sort((a, b) => a - b), [-20000, 20000]);
  const users = await request('/api/admin/users', { token: login.token });
  assert.equal(users.users.length, 1);
  const customerLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'account.holder', password: 'Customer-Secure-Password-55!' },
  });
  assert.equal(customerLogin.user.username, 'account.holder');
  const payeeResult = await request('/api/payees', { token: customerLogin.token, method: 'POST', expected: 201, body: { name: 'Utility Test Payee', accountNumber: '123456789', category: 'Utilities' } });
  assert.equal(payeeResult.user.payees.at(-1).name, 'Utility Test Payee');
  const billPayment = await request('/api/billpay', { token: customerLogin.token, method: 'POST', body: { fromId: opened.account.id, payeeId: payeeResult.user.payees.at(-1).id, amount: 25 } });
  assert.equal(billPayment.user.accounts.find((account) => account.id === opened.account.id).balance, 1025.75, 'Bill Pay uses a saved payee and debits the selected account in app records');
  const achResult = await request('/api/ach', {
    token: customerLogin.token,
    method: 'POST',
    body: { fromId: opened.account.id, recipient: 'External Recipient', bankName: 'Test Bank', routingNumber: '021000021', accountNumber: '123456789012', accountType: 'checking', amount: 100, memo: 'Test ACH record' },
  });
  const achChecking = achResult.user.accounts.find((account) => account.id === opened.account.id);
  assert.equal(achChecking.balance, 925.75, 'simulated ACH record debits the selected application account');
  assert.equal(achChecking.transactions[0].category, 'ACH');
  assert.equal(achResult.user.externalAccounts[0].bankName, 'Test Bank', 'saved external recipient preserves bank name');
  assert.equal(achChecking.transactions[0].simulated, true);
  assert.match(achChecking.transactions[0].description, /ending 9012/);
  assert.doesNotMatch(achChecking.transactions[0].description, /simulated/i);
  const savedAchRecipient = achResult.user.externalAccounts.find((account) => account.routingNumber === '021000021' && account.accountNumber === '123456789012');
  assert.ok(savedAchRecipient, 'successful ACH automatically saves the external account for reuse');
  assert.deepEqual(savedAchRecipient.rails, ['ach']);
  assert.ok(!JSON.stringify(achChecking.transactions).includes('123456789012'), 'ACH ledger descriptions keep recipient account numbers masked');
  const achJournal = (await request('/api/admin/simulator-ledger', { token: login.token })).transactions.find((transaction) => transaction.id === achChecking.transactions[0].id);
  assert.ok(achJournal, 'ACH entry is mirrored in the simulator journal');
  assert.equal(achJournal.entries.reduce((sum, entry) => sum + entry.amountMinor, 0), 0, 'ACH journal balances in integer cents');
  const achTransactionId = achChecking.transactions[0].id;
  assert.ok(achTransactionId, 'successful ACH response includes a server transaction ID');
  assert.equal(achResult.user.messages.length, 0, 'successful ACH does not create a secure inbox confirmation message');
  const heldReview = await request(`/api/admin/users/${created.user.id}/transactions/${achTransactionId}/review`, { token: login.token, method: 'POST', body: { action: 'held', message: 'We are reviewing this transfer. Please contact support if you have questions.' } });
  assert.equal(heldReview.transaction.transferReviewStatus, 'held', 'admin hold updates the transfer review status');
  assert.equal(heldReview.transaction.transferReviewMessage, 'We are reviewing this transfer. Please contact support if you have questions.', 'hold explanation is attached to the transaction for customer history');
  assert.equal(heldReview.message.transactionLink.transactionId, achTransactionId, 'hold notice is linked to the transaction');
  assert.equal(heldReview.user.messages[0].body, 'We are reviewing this transfer. Please contact support if you have questions.', 'hold action sends a customer message');
  const releasedReview = await request(`/api/admin/users/${created.user.id}/transactions/${achTransactionId}/review`, { token: login.token, method: 'POST', body: { action: 'released', message: 'Our review is complete. The app review hold has been removed.' } });
  assert.equal(releasedReview.transaction.transferReviewStatus, 'released', 'admin can release a held transfer from review');
  await request(`/api/admin/users/${created.user.id}/transactions/${achTransactionId}/review`, { token: login.token, method: 'POST', expected: 409, body: { action: 'released', message: 'Duplicate release attempt.' } });
  const customerMessage = await request('/api/messages', { token: customerLogin.token, method: 'POST', expected: 201, body: { subject: 'Question', body: 'Please help with my account.' } });
  const customerMessageId = customerMessage.user.messages[0].id;
  const deletedCustomerMessage = await request(`/api/admin/users/${created.user.id}/messages/${customerMessageId}`, { token: login.token, method: 'DELETE' });
  assert.ok(!deletedCustomerMessage.user.messages.some((message) => message.id === customerMessageId), 'admin can delete customer-authored chat messages');
  const deletedAdminMessage = await request(`/api/admin/users/${created.user.id}/messages/${heldReview.message.id}`, { token: login.token, method: 'DELETE' });
  assert.ok(!deletedAdminMessage.user.messages.some((message) => message.id === heldReview.message.id), 'admin can delete admin-authored chat messages');
  const invalidAchRouting = await request('/api/ach', {
    token: customerLogin.token,
    method: 'POST',
    expected: 400,
    body: { fromId: opened.account.id, recipient: 'Invalid Recipient', bankName: 'Test Bank', routingNumber: '123456789', accountNumber: '12345', amount: 10 },
  });
  assert.equal(invalidAchRouting.error, 'The 9-digit ABA routing number is invalid. Check the digits and try again.');
  const wireResult = await request('/api/wires', {
    token: customerLogin.token,
    method: 'POST',
    body: { fromId: opened.account.id, recipient: 'Wire Recipient', bankName: 'Wire Test Bank', routingNumber: '021000021', accountNumber: '998877665544', accountType: 'savings', wireType: 'domestic', amount: 50 },
  });
  const afterWire = wireResult.user.accounts.find((account) => account.id === opened.account.id);
  assert.equal(afterWire.balance, 850.75, 'simulated domestic wire deducts transfer amount and application fee');
  assert.equal(afterWire.transactions[0].category, 'Fee');
  assert.match(afterWire.transactions[1].description, /Outgoing domestic wire entry/);
  assert.doesNotMatch(afterWire.transactions[1].description, /simulated/i);
  const wireJournal = (await request('/api/admin/simulator-ledger', { token: login.token })).transactions.find((transaction) => transaction.id === afterWire.transactions[1].id);
  assert.ok(wireJournal, 'wire entry is mirrored in the simulator journal');
  assert.equal(wireJournal.entries.reduce((sum, entry) => sum + entry.amountMinor, 0), 0, 'wire journal balances in integer cents');
  const savedWireRecipient = wireResult.user.externalAccounts.find((account) => account.accountNumber === '998877665544');
  assert.ok(savedWireRecipient, 'successful wire automatically saves the external account for reuse');
  assert.equal(savedWireRecipient.accountType, 'savings');
  assert.deepEqual(savedWireRecipient.rails, ['wire']);
  assert.ok(!JSON.stringify(afterWire.transactions).includes('998877665544'), 'wire ledger descriptions keep recipient account numbers masked');
  await request('/api/admin/simulator-ledger', { token: customerLogin.token, expected: 401 });
  const customerIdentity = await request('/api/auth/me', { token: customerLogin.token });
  assert.equal(customerIdentity.user.id, customerLogin.user.id);
  const customerChecking = customerIdentity.user.accounts.find((account) => account.id === opened.account.id);
  assert.equal(customerChecking.accountNumber, '1122334455667788', 'authenticated customer account details include the configured full account number');
  assert.equal(customerChecking.routingNumber, '021000021', 'authenticated customer account details include the configured routing number');
  await request('/api/auth/logout', { token: customerLogin.token, method: 'POST' });
  await request('/api/auth/me', { token: customerLogin.token, expected: 401 });
  console.log('Admin/customer API test passed: empty store, anonymous denial, root sign-in, customer creation, account opening, backdated posted funding and balance update, customer sign-in, identity, logout, and session revocation.');
} finally {
  child.kill('SIGTERM');
  await new Promise((resolve) => child.once('exit', resolve));
  await rm(tempDir, { recursive: true, force: true });
}
