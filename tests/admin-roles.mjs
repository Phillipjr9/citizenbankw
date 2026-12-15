import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

const tempDir = await mkdtemp(path.join(tmpdir(), 'citizens-admin-roles-'));
const portServer = createServer();
await new Promise((resolve, reject) => portServer.listen(0, '127.0.0.1', resolve).once('error', reject));
const { port } = portServer.address();
await new Promise((resolve) => portServer.close(resolve));
const rootName = 'root.roles';
const rootPassword = `Root-${crypto.randomBytes(14).toString('hex')}!`;
const staffPassword = `Staff-${crypto.randomBytes(14).toString('hex')}!`;
const rootSecret = crypto.randomBytes(48).toString('hex');
const child = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', CITIZENS_DB_PATH: path.join(tempDir, 'state.json'), CITIZENS_SUPER_ADMIN_USERNAME: rootName, CITIZENS_SUPER_ADMIN_PASSWORD: rootPassword, ADMIN_SESSION_SECRET: rootSecret },
  stdio: 'ignore',
});
const base = `http://127.0.0.1:${port}`;

async function request(route, { token, method = 'GET', body, expected = 200 } = {}) {
  let response;
  for (let i = 0; i < 30; i += 1) {
    try {
      response = await fetch(`${base}${route}`, { method, headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      break;
    } catch {
      if (child.exitCode !== null) throw new Error(`API exited with ${child.exitCode}`);
      await delay(100);
    }
  }
  assert.ok(response, 'API did not start');
  const data = await response.json().catch(() => ({}));
  assert.equal(response.status, expected, `${method} ${route}: ${JSON.stringify(data)}`);
  return data;
}

try {
  const root = (await request('/api/admin/login', { method: 'POST', body: { username: rootName, password: rootPassword } })).token;
  const allFalse = { allCustomers: false, manageStaff: false, promoteCustomers: false, assignOwners: false, overdraft: false, manageSettings: false, backupRestore: false, batchEngines: false, fullAudit: false };
  const partial = (await request('/api/admin/admins', { token: root, method: 'POST', expected: 201, body: { username: 'scope.admin', fullName: 'Scope Administrator', password: staffPassword, role: 'admin', superPrivileges: { ...allFalse, allCustomers: true, overdraft: true } } })).admin;
  const manager = (await request('/api/admin/admins', { token: root, method: 'POST', expected: 201, body: { username: 'staff.manager', fullName: 'Staff Manager', password: staffPassword, role: 'admin', superPrivileges: { ...allFalse, manageStaff: true } } })).admin;
  const customer = (await request('/api/admin/users', { token: root, method: 'POST', expected: 201, body: { username: 'scope.customer', fullName: 'Scope Customer', email: 'scope.customer@example.test', password: staffPassword } })).user;

  const partialToken = (await request('/api/admin/login', { method: 'POST', body: { username: partial.username, password: staffPassword } })).token;
  const partialIdentity = await request('/api/admin/me', { token: partialToken });
  assert.equal(partialIdentity.admin.isSuperAdmin, false);
  assert.equal(partialIdentity.admin.superPrivileges.allCustomers, true);
  assert.equal((await request('/api/admin/users', { token: partialToken })).users.length, 1, 'delegated global scope sees all customers');
  await request('/api/admin/admins', { token: partialToken, method: 'POST', expected: 403, body: { username: 'blocked.staff', fullName: 'Blocked Staff', password: staffPassword, role: 'admin' } });
  await request('/api/admin/backup', { token: partialToken, expected: 403 });
  await request('/api/admin/settings', { token: partialToken, method: 'PUT', expected: 403, body: { settings: { allowEnrollment: true } } });
  const account = (await request(`/api/admin/users/${customer.id}/accounts`, { token: root, method: 'POST', expected: 201, body: { type: 'checking', name: 'Scope Checking', balance: 25 } })).account;
  const overdraft = await request(`/api/admin/users/${customer.id}/accounts/${account.id}/overdraft`, { token: partialToken, method: 'POST', body: { targetBalance: -500, recordTransaction: false } });
  assert.equal(overdraft.newBalance, -500, 'delegated overdraft capability is enforced and usable');

  const managerToken = (await request('/api/admin/login', { method: 'POST', body: { username: manager.username, password: staffPassword } })).token;
  await request('/api/admin/admins', { token: managerToken, method: 'POST', expected: 403, body: { username: 'escalate.admin', fullName: 'Escalation Attempt', password: staffPassword, role: 'admin', superPrivileges: { ...allFalse, overdraft: true } } });
  await request(`/api/admin/admins/${manager.id}`, { token: managerToken, method: 'PUT', expected: 403, body: { superAdmin: true } });
  const changedStaffPassword = `Changed-${crypto.randomBytes(14).toString('hex')}!`;
  await request('/api/admin/me/password', { token: managerToken, method: 'PUT', body: { currentPassword: staffPassword, newPassword: changedStaffPassword, confirm: true } });
  await request('/api/admin/me', { token: managerToken, expected: 401 });
  await request('/api/admin/login', { method: 'POST', expected: 401, body: { username: manager.username, password: staffPassword } });
  const changedLogin = await request('/api/admin/login', { method: 'POST', body: { username: manager.username, password: changedStaffPassword } });
  assert.ok(changedLogin.token, 'updated admin password signs in successfully');

  const rootUsers = await request('/api/admin/users', { token: root });
  assert.equal(rootUsers.users.length, 1, 'root still sees the global customer directory');
  const audit = await request('/api/admin/audit?limit=100', { token: root });
  assert.ok(JSON.stringify(audit).includes('Blocked unauthorized super administrator grant'), 'blocked privilege escalation is audited');
  console.log('Admin authorization test passed: scoped delegation, capability enforcement, root-only grant protections, and escalation audit.');
} finally {
  child.kill('SIGTERM');
  await new Promise((resolve) => child.once('exit', resolve));
  await rm(tempDir, { recursive: true, force: true });
}
