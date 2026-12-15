/* -------------------------------------------------------------------------- */
/* Citizens banking app domain logic                                             */
/* -------------------------------------------------------------------------- */
import crypto from 'node:crypto';

export const LOCATIONS = [];
export const OFFERS = [];
export const MARKET_QUOTES = [];
export const PRODUCTS = [
  { id: 'personal-checking', name: 'Personal Checking', type: 'checking', tagline: 'Personal deposit account' },
  { id: 'personal-savings', name: 'Personal Savings', type: 'savings', tagline: 'Personal savings account' },
  { id: 'money-market', name: 'Money Market', type: 'savings', tagline: 'Money market deposit account' },
  { id: 'certificate-of-deposit', name: 'Certificate of Deposit', type: 'cd', tagline: 'Certificate of deposit' },
  { id: 'credit-card', name: 'Credit Card', type: 'credit-card', tagline: 'Credit card account', creditLimit: 0, apr: 0 },
  { id: 'auto-loan', name: 'Auto Loan', type: 'auto-loan', tagline: 'Automobile installment loan', apr: 0 },
  { id: 'mortgage', name: 'Mortgage', type: 'mortgage', tagline: 'Residential mortgage loan', apr: 0 },
];

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function mask4() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function defaultInvestments() {
  /* No invented positions or cash: the brokerage starts empty. */
  return { accountMask: '', cash: 0, holdings: [] };
}

export function defaultSecurity() {
  return {
    twoFactor: true,
    loginAlerts: true,
    fraudAlerts: true,
    paperless: true,
  };
}

export function defaultCredit() {
  /* Nothing is enrolled until a super admin records a real score. */
  return {
    enrolled: false,
    score: 0,
    bureau: 'Experian',
    model: 'VantageScore® 3.0',
    goal: 0,
    enrolledAt: '',
    history: [],
    factors: [],
    changes: [],
    report: { pulledAt: '', accounts: [], inquiries: [], publicRecords: [], collections: [] },
    darkWeb: [],
    alerts: [],
  };
}

export function defaultHome() {
  return null;
}

export const DEPOSIT_TYPES = new Set(['checking', 'savings', 'cd']);

export function nextDueDate(dueDay) {
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), dueDay);
  if (due < now) due.setMonth(due.getMonth() + 1);
  return due.toISOString().slice(0, 10);
}

export function defaultPreferences() {
  return {
    balanceAlerts: true,
    paymentReminders: true,
    transactionAlerts: false,
    travelAlerts: true,
    offerEmails: false,
    textAlerts: false,
    affiliateSharing: false,
    thirdPartyMarketing: false,
  };
}

export function buildAccount(product, openingDeposit) {
  const isCard = product.type === 'credit-card';
  const account = {
    id: uid(),
    type: product.type,
    name: product.name,
    mask: mask4(),
    balance: isCard ? 0 : round2(openingDeposit),
    creditLimit: product.creditLimit,
    apr: product.apr,
    rewardsPoints: isCard ? 0 : undefined,
    locked: false,
    autopay: false,
    transactions: [],
    createdAt: new Date().toISOString(),
  };
  if (!isCard && openingDeposit > 0) {
    account.transactions.push({
      id: uid(),
      date: new Date().toISOString(),
      description: 'Opening deposit',
      amount: round2(openingDeposit),
      category: 'Deposit',
      status: 'posted',
    });
  }
  return account;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false;
  const candidate = password;
  const literal = stored.trim();
  if (!literal) return false;

  if (!literal.includes(':')) {
    const expected = Buffer.from(literal, 'utf8');
    const actual = Buffer.from(candidate, 'utf8');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  const [prefix, ...rest] = literal.split(':');
  if (prefix === 'sha256') {
    const expected = Buffer.from(rest.join(':'), 'utf8');
    const actual = Buffer.from(crypto.createHash('sha256').update(candidate).digest('hex'), 'utf8');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  if (prefix === 'md5') {
    const expected = Buffer.from(rest.join(':'), 'utf8');
    const actual = Buffer.from(crypto.createHash('md5').update(candidate).digest('hex'), 'utf8');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  if (prefix === 'scrypt') {
    const [salt, hash] = rest;
    if (!salt || !hash) return false;
    const derived = crypto.scryptSync(candidate, salt, 64).toString('hex');
    const expected = Buffer.from(hash, 'hex');
    const actual = Buffer.from(derived, 'hex');
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  const [salt, hash] = literal.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(candidate, salt, 64).toString('hex');
  const expected = Buffer.from(hash, 'hex');
  const actual = Buffer.from(derived, 'hex');
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}
