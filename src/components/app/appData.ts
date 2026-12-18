/* ------------------------------------------------------------------
   Account data for the mobile-banking app screens (Play Store designs)
------------------------------------------------------------------- */

export type AppUser = {
  name: string;
  initials: string;
  username: string;
  email: string;
  phone: string;
  address: string[];
  memberSince: string;
};

export const APP_USER: AppUser = {
  name: 'GEORGE JONES',
  initials: 'GJ',
  username: 'gjones',
  email: 'george.jones@example.com',
  phone: '(304) 555-0142',
  address: ['211 Third Street', 'Elkins, WV 26241'],
  memberSince: 'March 2019',
};

export const EXAMPLE_TODAY = '09/23/2026';

export const money = (value: number) =>
  (value < 0 ? '-' : '') +
  '$' +
  Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const signedMoney = (value: number) =>
  (value >= 0 ? '+' : '-') +
  '$' +
  Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export type AppTxnType = 'Deposit' | 'Withdrawal' | 'Transfer' | 'Payment' | 'Card';

export type AppTxn = {
  id: string;
  description: string;
  amount: number;
  /** MM/DD/YYYY */
  date: string;
  status: 'Pending' | 'Posted' | 'On Hold' | 'Released';
  reviewMessage?: string;
  type: AppTxnType;
};

export type AppExternalAccount = {
  id: string;
  name: string;
  bankName?: string;
  routingNumber: string;
  accountNumber: string;
  accountType: 'checking' | 'savings';
  rails: Array<'ach' | 'wire'>;
  lastUsedAt: string;
};

export type AppAccount = {
  id: string;
  name: string;
  masked: string;
  accountNumber: string;
  routingNumber?: string;
  type: string;
  group: string;
  available: number;
  current: number;
  opened: string;
  transactions: AppTxn[];
};

export const INITIAL_ACCOUNTS: AppAccount[] = [
  {
    id: 'chk',
    name: 'Automation Checking 0481',
    masked: 'x7394',
    accountNumber: '••••••0481',
    type: 'Checking',
    group: 'Checking Accounts',
    available: 0.21,
    current: 0.22,
    opened: '03/14/2019',
    transactions: [
      {
        id: 'c1',
        description: 'INTERNET XFR FRM SAVGS x2698 (Pending)',
        amount: 0.01,
        date: '09/23/2026',
        status: 'Pending',
        type: 'Transfer',
      },
      {
        id: 'c2',
        description: 'DEBIT CARD PURCHASE - SHEETZ #0383 ELKINS WV',
        amount: -12.48,
        date: '09/22/2026',
        status: 'Posted',
        type: 'Card',
      },
      {
        id: 'c3',
        description: 'BILL PAYMENT - DOMINION ENERGY',
        amount: -86.2,
        date: '09/20/2026',
        status: 'Posted',
        type: 'Payment',
      },
      {
        id: 'c4',
        description: 'DIRECT DEPOSIT - PAYROLL',
        amount: 1250.0,
        date: '09/18/2026',
        status: 'Posted',
        type: 'Deposit',
      },
      {
        id: 'c5',
        description: 'ATM WITHDRAWAL - ELKINS MAIN ST',
        amount: -40.0,
        date: '09/15/2026',
        status: 'Posted',
        type: 'Withdrawal',
      },
      {
        id: 'c6',
        description: 'ONLINE TRANSFER TO SAVINGS x2698',
        amount: -50.0,
        date: '09/12/2026',
        status: 'Posted',
        type: 'Transfer',
      },
      {
        id: 'c7',
        description: 'DEBIT CARD PURCHASE - WALMART #2104',
        amount: -64.32,
        date: '09/08/2026',
        status: 'Posted',
        type: 'Card',
      },
      {
        id: 'c8',
        description: 'MOBILE DEPOSIT - CHECK 2041',
        amount: 120.0,
        date: '09/03/2026',
        status: 'Posted',
        type: 'Deposit',
      },
      {
        id: 'c9',
        description: 'DEBIT CARD PURCHASE - KROGER #0552',
        amount: -37.85,
        date: '08/28/2026',
        status: 'Posted',
        type: 'Card',
      },
      {
        id: 'c10',
        description: 'ATM WITHDRAWAL - ELKINS MAIN ST',
        amount: -60.0,
        date: '08/12/2026',
        status: 'Posted',
        type: 'Withdrawal',
      },
    ],
  },
  {
    id: 'sav',
    name: 'Automation Saving 625',
    masked: 'x2698',
    accountNumber: '••••••625',
    type: 'Savings',
    group: 'Savings Accounts',
    available: 5.88,
    current: 5.88,
    opened: '04/02/2020',
    transactions: [
      {
        id: 's1',
        description: 'INTERNET XFR FRM CHECKING x7394 (Pending)',
        amount: -0.01,
        date: '09/23/2026',
        status: 'Pending',
        type: 'Transfer',
      },
      {
        id: 's2',
        description: 'INTEREST PAYMENT',
        amount: 0.02,
        date: '09/01/2026',
        status: 'Posted',
        type: 'Deposit',
      },
      {
        id: 's3',
        description: 'TRANSFER FROM CHECKING x7394',
        amount: 5.0,
        date: '08/30/2026',
        status: 'Posted',
        type: 'Transfer',
      },
      {
        id: 's4',
        description: 'ATM WITHDRAWAL - ELKINS MAIN ST',
        amount: -20.0,
        date: '08/21/2026',
        status: 'Posted',
        type: 'Withdrawal',
      },
      {
        id: 's5',
        description: 'ONLINE TRANSFER FROM CHECKING x7394',
        amount: 20.0,
        date: '08/15/2026',
        status: 'Posted',
        type: 'Transfer',
      },
    ],
  },
];

export type AppMessage = {
  id: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  sender?: 'customer' | 'advisor' | string;
  senderName?: string;
  transactionLink?: { transactionId: string; accountId: string; transactionDescription: string; transactionAmount: number; transactionDate: string } | null;
};

export const INITIAL_MESSAGES: AppMessage[] = [
  {
    id: 'm1',
    subject: 'Your September eStatement is ready',
    preview: 'Your statement for Automation Checking 0481 is now available.',
    body:
      'Your monthly statement for Automation Checking 0481 (x7394) is now available in Statements & Documents. You can also call us at 800.797.5790 if you would like a paper copy mailed to you.',
    date: '09/23/2026',
    read: false,
  },
  {
    id: 'm2',
    subject: 'Security alert: new sign-in to Digital Banking',
    preview: 'We noticed a new sign-in to your Digital Banking account.',
    body:
      'A new sign-in to your Digital Banking account was recorded from a mobile device. If this was you, no action is needed. If you do not recognize this activity, call us immediately at 800.797.5790.',
    date: '09/21/2026',
    read: false,
  },
  {
    id: 'm3',
    subject: 'Fraud alert: hang up and call us directly',
    preview: 'Fraudsters are spoofing our phone number.',
    body:
      'Fraudsters are spoofing our phone number. Hang up and call us directly at 800.797.5790. We will never ask for your password or a one-time code by phone, text or email.',
    date: '09/18/2026',
    read: false,
  },
  {
    id: 'm4',
    subject: 'Your debit card is on its way',
    preview: 'Your replacement debit card has been mailed.',
    body:
      'Your replacement Visa debit card has been mailed to the address on file. It should arrive within 7 to 10 business days. Once it arrives, activate it in Manage Cards or by calling 800.797.5790.',
    date: '09/12/2026',
    read: false,
  },
  {
    id: 'm5',
    subject: 'Holiday hours reminder',
    preview: 'Our financial centers will close early on December 24.',
    body:
      'Our financial centers will close at noon on December 24 and will be closed all day on December 25 in observance of Christmas Day. Digital Banking is available 24/7.',
    date: '09/05/2026',
    read: true,
  },
  {
    id: 'm6',
    subject: 'Welcome to Citizens Digital Banking',
    preview: 'Thank you for enrolling in Digital Banking.',
    body:
      'Thank you for enrolling in Citizens Bank of West Virginia Digital Banking. Use the menu to manage alerts, eStatements, card controls and more.',
    date: '08/30/2026',
    read: true,
  },
];

export type AppSettings = {
  lowBalance: boolean;
  largeTxn: boolean;
  depositAlerts: boolean;
  billReminders: boolean;
  fingerprint: boolean;
  faceId: boolean;
  twoStep: boolean;
};

export const INITIAL_SETTINGS: AppSettings = {
  lowBalance: true,
  largeTxn: true,
  depositAlerts: false,
  billReminders: false,
  fingerprint: true,
  faceId: false,
  twoStep: true,
};

export const SETTING_LABELS: Record<keyof AppSettings, { label: string; description: string }> = {
  lowBalance: { label: 'Low balance alerts', description: 'Notify me when my checking balance falls below $100.' },
  largeTxn: { label: 'Large transaction alerts', description: 'Notify me of debit card purchases over $500.' },
  depositAlerts: { label: 'Deposit alerts', description: 'Notify me when a deposit of $100 or more posts.' },
  billReminders: { label: 'Bill pay reminders', description: 'Remind me two days before a scheduled bill payment.' },
  fingerprint: { label: 'Fingerprint sign-in', description: 'Use your fingerprint to sign in on this device.' },
  faceId: { label: 'Face ID sign-in', description: 'Use Face ID to sign in on this device.' },
  twoStep: { label: 'Two-step verification', description: 'Ask for a one-time code on new devices.' },
};

export const STATEMENTS = ['September 2026 Statement', 'August 2026 Statement', 'July 2026 Statement'];
