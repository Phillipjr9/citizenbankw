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
    body: { type: 'checking', name: 'Primary Checking', balance: 0, openedDate: '2020-04-15' },
  });
  assert.equal(opened.account.openedDate, '2020-04-15', 'account opening date must accept a backdated date');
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
  const users = await request('/api/admin/users', { token: login.token });
  assert.equal(users.users.length, 1);
  const customerLogin = await request('/api/auth/login', {
    method: 'POST',
    body: { username: 'account.holder', password: 'Customer-Secure-Password-55!' },
  });
  assert.equal(customerLogin.user.username, 'account.holder');
  const customerIdentity = await request('/api/auth/me', { token: customerLogin.token });
  assert.equal(customerIdentity.user.id, customerLogin.user.id);
  await request('/api/auth/logout', { token: customerLogin.token, method: 'POST' });
  await request('/api/auth/me', { token: customerLogin.token, expected: 401 });
  console.log('Admin/customer API test passed: empty store, anonymous denial, root sign-in, customer creation, account opening, backdated posted funding and balance update, customer sign-in, identity, logout, and session revocation.');
} finally {
  child.kill('SIGTERM');
  await new Promise((resolve) => child.once('exit', resolve));
  await rm(tempDir, { recursive: true, force: true });
}
