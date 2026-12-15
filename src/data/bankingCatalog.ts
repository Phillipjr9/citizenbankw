/* ------------------------------------------------------------------
   Authentic Citizens Bank of West Virginia Team Rosters & 7-Category
   Standalone Website Page Catalog
------------------------------------------------------------------- */

export type TeamMember = {
  id: string;
  name: string;
  initials: string;
  title: string;
  phone: string;
  branch?: string;
  nmls?: string;
  specialties: string[];
  bio?: string;
};

export const BUSINESS_TEAM: TeamMember[] = [
  {
    id: 'frank-hinzman',
    name: 'Frank Hinzman',
    initials: 'FH',
    title: 'Executive Vice President & Chief Lending Officer',
    phone: '304.637.2169',
    branch: 'Elkins Main Office',
    specialties: [
      'Commercial Real Estate Lending',
      'Commercial Equipment Lending',
      'Revolving Lines of Credit',
      'SBA Guaranty Financing',
      'USDA Guaranty Financing',
    ],
  },
  {
    id: 'greg-harper',
    name: 'Greg Harper',
    initials: 'GH',
    title: 'Vice President of Dealer Financial Services',
    phone: '304.637.2174',
    branch: 'Elkins Main Office',
    specialties: [
      'Indirect Auto & Dealer Lending Partnerships',
      'Dealer Floorplan & Sales Financing',
    ],
  },
  {
    id: 'jeremy-webb',
    name: 'Jeremy Webb',
    initials: 'JW',
    title: 'Vice President & Commercial Loan Officer',
    phone: '304.428.2629',
    branch: 'New Martinsville / Regional',
    specialties: [
      'Commercial Real Estate Lending',
      'Commercial Equipment Lending',
      'Revolving Lines of Credit',
      'SBA & USDA Guaranty Financing',
    ],
  },
  {
    id: 'bill-phillips',
    name: 'William “Bill” Phillips',
    initials: 'BP',
    title: 'Assistant Vice President & Commercial Lender',
    phone: '304.637.2162',
    branch: 'Elkins Main Office',
    specialties: [
      'Commercial Real Estate Lending',
      'Commercial Equipment Lending',
      'Revolving Lines of Credit',
      'SBA & USDA Guaranty Financing',
    ],
  },
  {
    id: 'seth-weaver',
    name: 'Seth Weaver',
    initials: 'SW',
    title: 'Commercial Loan Officer',
    phone: '304.473.7368',
    branch: 'Buckhannon Office',
    specialties: [
      'Commercial Real Estate Lending',
      'Commercial Equipment Lending',
      'Revolving Lines of Credit',
      'SBA & USDA Guaranty Financing',
    ],
  },
  {
    id: 'richard-kump',
    name: 'Richard Kump',
    initials: 'RK',
    title: 'Business Banker',
    phone: '304.637.2283',
    branch: 'Elkins Main Office',
    specialties: [
      'Tailor-Made Clover® Card Processing Solutions',
      'Free Card Processing Statement Analysis & Review',
      'Custom Business Online Banking & Remote Deposit',
      'Business & Non-Profit Deposit Accounts',
    ],
  },
  {
    id: 'rebecca-schoonover-biz',
    name: 'Rebecca Schoonover',
    initials: 'RS',
    title: 'Vice President & Financial Advisor',
    phone: '304.637.2168',
    branch: 'Elkins Main Office (211–213 Third Street)',
    specialties: ['Employer 401(k) Plans', 'SIMPLE & SEP IRAs', 'Executive Retirement Strategies'],
  },
];

export const MORTGAGE_TEAM: TeamMember[] = [
  {
    id: 'traci-hopkins',
    name: 'Traci Hopkins',
    initials: 'TH',
    title: 'Vice President & Fixed Rate Mortgage Manager',
    phone: '304.637.2191',
    branch: 'Elkins',
    nmls: '291498',
    specialties: ['Fixed-Rate Mortgages', 'First-Time Homebuyer Loans', 'Refinancing & Secondary Market'],
  },
  {
    id: 'michelle-channels',
    name: 'Michelle Channels',
    initials: 'MC',
    title: 'Assistant Vice President & Mortgage Specialist',
    phone: '304.637.2163',
    branch: 'Elkins',
    nmls: '518622',
    specialties: ['Conventional & ARM Home Loans', 'Construction Loans', 'Home Equity Financing'],
  },
  {
    id: 'tara-saenz',
    name: 'Tara Saenz',
    initials: 'TS',
    title: 'Assistant Vice President & Financial Center Manager',
    phone: '304.473.7340',
    branch: 'Buckhannon',
    nmls: '1866088',
    specialties: ['Purchase & Refinance Mortgages', 'Home Equity Lines of Credit', 'Local Pre-Qualification'],
  },
  {
    id: 'william-jordan',
    name: 'William Jordan',
    initials: 'WJ',
    title: 'Financial Center Manager',
    phone: '304.572.4096',
    branch: 'Snowshoe',
    nmls: '518418',
    specialties: ['Resort & Second-Home Financing', 'Jumbo & Adjustable-Rate Mortgages', 'Home Equity'],
  },
  {
    id: 'lynn-koski',
    name: 'Lynn Koski',
    initials: 'LK',
    title: 'Financial Center Manager',
    phone: '304.455.5402',
    branch: 'New Martinsville',
    nmls: '997976',
    specialties: ['First-Time Homebuyers', 'Fixed & Adjustable Mortgages', 'Home Equity Loans'],
  },
  {
    id: 'jenese-lansberry',
    name: 'Jenese Lansberry',
    initials: 'JL',
    title: 'Financial Center Manager',
    phone: '304.478.4290',
    branch: 'Parsons',
    nmls: '591514',
    specialties: ['Residential Home Loans', 'Manufactured Housing & Land', 'Home Equity'],
  },
  {
    id: 'vickie-poling',
    name: 'Vickie Poling',
    initials: 'VP',
    title: 'Personal Banker & Mortgage Originator',
    phone: '304.460.7066',
    branch: 'Buckhannon',
    nmls: '768635',
    specialties: ['Home Equity Loans & Lines', 'First-Time Buyer Guidance', 'Consumer Real Estate'],
  },
];

export const WEALTH_TEAM: TeamMember[] = [
  {
    id: 'rebecca-schoonover',
    name: 'Rebecca F. Schoonover',
    initials: 'RS',
    title: 'Vice President & Financial Advisor',
    phone: '304.637.2168',
    branch: '211–213 Third Street, Elkins, WV 26241',
    bio: 'Over 20 years of experience in the financial services industry. Holds Series 7, Series 63, and Series 66 registrations as well as Life and Health insurance licenses.',
    specialties: [
      'Managed & Brokerage Accounts',
      'Retirement & Income Strategies',
      '401(k), Traditional, Roth, SIMPLE & SEP IRAs',
      'Fixed & Variable Annuities and Smart529 Plans',
    ],
  },
  {
    id: 'janice-bonner',
    name: 'Janice L. Bonner, CTFA',
    initials: 'JB',
    title: 'Vice President & Trust Officer',
    phone: '304.637.2165',
    branch: '211–213 Third Street, Elkins, WV 26241',
    bio: 'Certified Trust & Financial Advisor (CTFA) providing comprehensive personal trust administration, estate settlement, and fiduciary wealth transfer guidance.',
    specialties: [
      'Revocable & Irrevocable Living Trusts',
      'Estate Administration & Settlement',
      'Custodial & Investment Management Agency Accounts',
    ],
  },
  {
    id: 'trevor-kiess',
    name: 'Trevor J. Kiess, Esq.',
    initials: 'TK',
    title: 'Vice President, Trust Officer & General Counsel',
    phone: '304.637.2160',
    branch: '211–213 Third Street, Elkins, WV 26241',
    bio: 'Holds a B.S. in Accounting, M.B.A., and J.D., working closely with clients and their legal and tax advisors on complex estate, fiduciary, and wealth transfer plans.',
    specialties: [
      'Fiduciary & Trust Governance',
      'Charitable & Testamentary Trusts',
      'Multi-Generational Wealth Transfer Planning',
    ],
  },
];

export const LEADERSHIP_TEAM: TeamMember[] = [
  {
    id: 'nathaniel-bonnell',
    name: 'Nathaniel S. Bonnell, CPA',
    initials: 'NB',
    title: 'President & Chief Executive Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Executive Leadership', 'Strategic Planning & Community Banking'],
  },
  {
    id: 'franklin-hinzman',
    name: 'Franklin W. Hinzman',
    initials: 'FH',
    title: 'Executive Vice President & Chief Lending Officer',
    phone: '304.637.2169',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Commercial, Consumer & Mortgage Lending Leadership'],
  },
  {
    id: 'matthew-osborne',
    name: 'Matthew E. Osborne',
    initials: 'MO',
    title: 'Executive Vice President & Chief Credit Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Credit Administration & Risk Management'],
  },
  {
    id: 'anthony-ricottilli',
    name: 'Anthony N. Ricottilli, CPA',
    initials: 'AR',
    title: 'Executive Vice President & Chief Financial Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Financial Reporting, Investor Relations & Treasury'],
  },
  {
    id: 'deborah-swiger',
    name: 'Deborah L. Swiger',
    initials: 'DS',
    title: 'Executive Vice President & Chief Operating Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Retail Operations, Digital Banking & Branch Network'],
  },
  {
    id: 'belinda-clevenger',
    name: 'Belinda J. Clevenger, CPA',
    initials: 'BC',
    title: 'Senior Vice President & Chief Compliance Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Regulatory Compliance, CRA & Audit Governance'],
  },
  {
    id: 'melissa-stalnaker',
    name: 'Melissa D. Stalnaker',
    initials: 'MS',
    title: 'Senior Vice President & Human Resources Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Talent Acquisition, Careers & Organizational Development'],
  },
  {
    id: 'daniel-ware',
    name: 'Daniel L. Ware',
    initials: 'DW',
    title: 'Vice President & Chief Technology Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Information Security & Banking Technology'],
  },
  {
    id: 'dustin-casto',
    name: 'Dustin J. Casto',
    initials: 'DC',
    title: 'Vice President & Chief Information Officer',
    phone: '304.636.4095',
    branch: 'Elkins Corporate Headquarters',
    specialties: ['Core Systems, Network & Digital Infrastructure'],
  },
];

export type DivisionId =
  | 'personal'
  | 'business'
  | 'digital-banking'
  | 'mortgages'
  | 'wealth'
  | 'resources'
  | 'about-us';

export type DivisionSubItem = {
  slug: string;
  label: string;
  pageSlug: string;
  summary: string;
};

export type DivisionConfig = {
  id: DivisionId;
  label: string;
  tagline: string;
  items: DivisionSubItem[];
};

export const BANKING_DIVISIONS: DivisionConfig[] = [
  {
    id: 'personal',
    label: 'PERSONAL',
    tagline: 'Everyday checking, high-yield CDs & IRAs, consumer loans, Visa® cards, and IntraFi® FDIC coverage.',
    items: [
      { slug: 'checking', label: 'CHECKING', pageSlug: 'checking', summary: 'Security Advantage, Citizens Advantage, Free Checking & Interest Checking' },
      { slug: 'savings', label: 'SAVINGS, CDs & IRAs', pageSlug: 'savings', summary: 'Regular Savings, Christmas Club, 4.00% APY CD Specials & IRAs' },
      { slug: 'loans', label: 'LOANS', pageSlug: 'loans', summary: 'Auto, Personal, Camper/RV & Powersports Loans with local decisions' },
      { slug: 'credit-cards', label: 'CREDIT CARDS', pageSlug: 'credit-cards', summary: 'Rewards Platinum, Cash Rewards, Platinum Edition & Card Controls' },
      { slug: 'ics-cdars', label: 'ICS & CDARS', pageSlug: 'ics-cdars', summary: 'Multi-million-dollar FDIC deposit protection via IntraFi® Network' },
      { slug: 'other-services', label: 'OTHER SERVICES', pageSlug: 'other-services', summary: 'Wire Transfers, Safe Deposit Boxes, Notary & Medallion Guarantee' },
    ],
  },
  {
    id: 'business',
    label: 'BUSINESS',
    tagline: 'Commercial checking, SBA & equipment lending, Treasury Management, Remote Deposit & Clover® processing.',
    items: [
      { slug: 'checking', label: 'CHECKING', pageSlug: 'biz-checking', summary: 'Business Checking, Commercial Money Market & Courtesy Coverage' },
      { slug: 'savings', label: 'SAVINGS, CDs & IRAs', pageSlug: 'biz-savings', summary: 'Business Savings, Commercial CDs, SEP & SIMPLE IRA Plans' },
      { slug: 'loans', label: 'LOANS', pageSlug: 'biz-loans', summary: 'Commercial Real Estate, Equipment Loans, Lines of Credit & SBA/USDA' },
      { slug: 'digital-banking', label: 'DIGITAL BANKING', pageSlug: 'biz-digital', summary: 'Multi-user entitlements, dual control, Autobooks & QuickBooks® sync' },
      { slug: 'treasury-management', label: 'TREASURY MANAGEMENT', pageSlug: 'treasury', summary: 'ACH Origination, Wire Transfers, Payables, Receivables & Sweep' },
      { slug: 'remote-deposit', label: 'REMOTE DEPOSIT', pageSlug: 'remote-deposit', summary: 'Desktop check scanner batch capture with accelerated clearing' },
      { slug: 'credit-cards', label: 'CREDIT CARDS', pageSlug: 'biz-cards', summary: 'Business Rewards Platinum, Cash Back & employee spending controls' },
      { slug: 'credit-card-processing', label: 'CREDIT CARD PROCESSING', pageSlug: 'card-processing', summary: 'Clover® Station, Mini & Go POS merchant processing & batch settlements' },
      { slug: 'ics-cdars', label: 'ICS & CDARS', pageSlug: 'biz-ics-cdars', summary: 'Full FDIC coverage on large commercial, non-profit & municipal balances' },
      { slug: 'other-services', label: 'OTHER SERVICES', pageSlug: 'biz-other-services', summary: 'Night Deposit Drop, Commercial Wires, Coin & Currency Orders' },
      { slug: 'business-team', label: 'BUSINESS TEAM', pageSlug: 'biz-team', summary: 'Direct access to our West Virginia Commercial Lenders & Business Bankers' },
    ],
  },
  {
    id: 'digital-banking',
    label: 'DIGITAL BANKING',
    tagline: 'Bank anywhere 24/7 with Citizens Mobile, Digital Wallet tap-to-pay, Online Banking & Business Cash Management.',
    items: [
      { slug: 'mobile-app', label: 'MOBILE APP', pageSlug: 'mobile-app', summary: 'iOS, Android & Wearables app, Mobile Deposit, SPIN P2P & Biometrics' },
      { slug: 'digital-wallet', label: 'DIGITAL WALLET', pageSlug: 'digital-wallet', summary: 'Apple Pay®, Google Pay™ & Samsung Pay® contactless card provisioning' },
      { slug: 'online-banking', label: 'ONLINE BANKING', pageSlug: 'online-banking', summary: 'Bill Pay, eStatements, STASH Personal Finance Manager & Alerts' },
      { slug: 'business-digital-banking', label: 'BUSINESS DIGITAL BANKING', pageSlug: 'biz-digital', summary: 'Sub-user permissions, ACH payroll batches, Wires & Accounting export' },
      { slug: 'telephone-banking', label: 'TELEPHONE BANKING', pageSlug: 'telephone-banking', summary: '24-hour automated voice banking at 888.444.4262' },
    ],
  },
  {
    id: 'mortgages',
    label: 'MORTGAGES',
    tagline: 'Fixed-rate & adjustable home loans, First-Time Homebuyer financing, HELOCs, and local WV Mortgage Specialists.',
    items: [
      { slug: 'home-loans', label: 'HOME LOANS', pageSlug: 'home-loans', summary: 'Fixed-Rate, ARM, First-Time Homebuyer, Construction, Jumbo & Refinance' },
      { slug: 'home-equity', label: 'HOME EQUITY', pageSlug: 'home-equity', summary: 'Flexible Home Equity Lines of Credit (HELOC) & Fixed Home Equity Loans' },
      { slug: 'mortgage-specialists', label: 'MORTGAGE SPECIALISTS', pageSlug: 'mortgage-specialists', summary: 'Connect with NMLS-certified lenders across our 9 financial centers' },
    ],
  },
  {
    id: 'wealth',
    label: 'WEALTH',
    tagline: 'Personalized investment management, fiduciary trust administration, and retirement income planning.',
    items: [
      { slug: 'investment-management', label: 'INVESTMENT MANAGEMENT', pageSlug: 'investment-mgmt', summary: 'Managed portfolios, brokerage accounts, annuities & Smart529 plans' },
      { slug: 'trust-services', label: 'TRUST SERVICES', pageSlug: 'trust-services', summary: 'Living & testamentary trusts, estate settlement & custodial accounts' },
      { slug: 'retirement-planning', label: 'RETIREMENT PLANNING', pageSlug: 'retirement-planning', summary: '401(k) rollovers, Traditional & Roth IRAs, and retirement income modeling' },
      { slug: 'wealth-management-team', label: 'WEALTH MANAGEMENT TEAM', pageSlug: 'wealth-team', summary: 'Schedule a complimentary consultation with our Elkins advisors & trust officers' },
    ],
  },
  {
    id: 'resources',
    label: 'RESOURCES',
    tagline: 'Downloadable banking forms, answers to common questions, interactive financial calculators, and security tips.',
    items: [
      { slug: 'forms', label: 'FORMS', pageSlug: 'forms', summary: 'Direct Deposit, Stop Payment, Address Change & Switch Kit forms' },
      { slug: 'faqs', label: 'FREQUENTLY ASKED QUESTIONS', pageSlug: 'faqs', summary: 'Routing number, debit PIN changes, lost cards & Digital Banking help' },
      { slug: 'calculators', label: 'FINANCIAL CALCULATORS', pageSlug: 'calculators', summary: 'Loan payment, mortgage principal & interest, CD yield & retirement calculators' },
      { slug: 'fraud-prevention', label: 'FRAUD PREVENTION', pageSlug: 'fraud-prevention', summary: 'Caller-ID spoofing alerts, card controls & IDProtect® monitoring' },
    ],
  },
  {
    id: 'about-us',
    label: 'ABOUT US',
    tagline: 'Serving West Virginia and Maryland communities since 1924 with local leadership and relationship banking.',
    items: [
      { slug: 'mission-core-values', label: 'MISSION & CORE VALUES', pageSlug: 'mission-core-values', summary: 'Our history since 1924, mission statement, and community commitment' },
      { slug: 'leadership', label: 'LEADERSHIP', pageSlug: 'leadership', summary: 'Meet Citizens Bank of West Virginia executive officers and leadership' },
      { slug: 'locations', label: 'LOCATIONS', pageSlug: 'locations', summary: 'Nine financial centers across West Virginia & Oakland, MD plus Sheetz ATMs' },
      { slug: 'holiday-calendar', label: 'HOLIDAY CALENDAR', pageSlug: 'holiday-calendar', summary: 'Observed Federal Reserve & branch holiday schedule' },
      { slug: 'property-sales', label: 'PROPERTY SALES', pageSlug: 'property-sales', summary: 'Current bank-owned real estate, vehicles, and assets for sale' },
      { slug: 'careers', label: 'CAREERS', pageSlug: 'careers', summary: 'American Banker Best Banks to Work For — current openings & benefits' },
      { slug: 'citizens-scholar-awards', label: 'CITIZENS SCHOLAR AWARDS', pageSlug: 'citizens-scholar-awards', summary: 'Supporting local high school student-athletes and scholars' },
      { slug: 'emerging-leaders-scholarship', label: 'EMERGING LEADERS SCHOLARSHIP', pageSlug: 'emerging-leaders-scholarship', summary: 'Full-ride 4-year scholarship partnership with Davis & Elkins College' },
      { slug: 'keller-scholarship', label: 'WILLIAM A. KELLER SCHOLARSHIP FUND', pageSlug: 'keller-scholarship', summary: 'Educational scholarship fund administered by Citizens Trust' },
      { slug: 'investor-relations', label: 'INVESTOR RELATIONS', pageSlug: 'investor-relations', summary: 'Citizens Financial Corp. (CTZR) annual reports, dividends & shareholder info' },
      { slug: 'press-room', label: 'PRESS ROOM', pageSlug: 'press-room', summary: 'Community news, awards, and announcements from Citizens Bank of WV' },
    ],
  },
];

export function getDivision(id?: string): DivisionConfig | null {
  return BANKING_DIVISIONS.find((d) => d.id === id) ?? null;
}
