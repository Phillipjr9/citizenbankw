import navData from './data/nav.json';

import heroHoliday from './assets/img/hero-holiday.jpg';
import phoneImg from './assets/img/phone.webp';
import heroHome from './assets/img/hero-home.jpg';
import heroScholarship from './assets/img/hero-scholarship.jpg';

import sliderMobile from './assets/img/slider-mobile.jpg';
import sliderOnline from './assets/img/slider-online.jpg';
import sliderAtm from './assets/img/slider-atm.jpg';
import sliderDebit from './assets/img/slider-debit.jpg';
import topMobile from './assets/img/top-mobile.webp';
import topOnline from './assets/img/top-online.webp';
import topAtm from './assets/img/top-atm.webp';
import topDebit from './assets/img/top-debit.webp';

import helpCards from './assets/img/help-cards.jpg';
import helpWealth from './assets/img/help-wealth.jpg';
import helpHome from './assets/img/help-home.jpg';

import social1 from './assets/img/social-1.jpg';
import social2 from './assets/img/social-2.jpg';
import social3 from './assets/img/social-6.jpg';
import social4 from './assets/img/social-4.jpg';
import social5 from './assets/img/social-5.jpg';

import award5star from './assets/img/award-5star.png';
import awardTop200 from './assets/img/award-top200.webp';
import awardBestBanks from './assets/img/award-bestbanks.webp';
import awardPeoples from './assets/img/award-peoples.webp';
import awardWorkfor from './assets/img/award-workfor.webp';

import gplay from './assets/img/gplay.png';
import appstore from './assets/img/appstore.png';

export const SITE = 'https://www.citizenswv.com';
export const MAKE_PAYMENT_URL = 'https://citizenswv.lenderpayments.com/';
export const APPLY_URL = 'https://ctzbwv_con.epicxpress.com/';
export const ONLINE_BANKING_URL = 'https://citizenswv.myebanking.net/#/login';
export const PHONE_IMG = phoneImg;

export type LinkItem = { label: string; href: string };
export type NavGroup = { label: string; href: string; items: LinkItem[] };
export const NAV = navData as NavGroup[];

/* ------------------------------------------------------------------ Hero */
export type HeroSlide = {
  id: string;
  cls: string;
  title?: string;
  titleLines?: string[];
  body?: string;
  rotating?: boolean;
  btn: string;
  href: string;
  bg: string;
  pos: string;
  mpos: string;
  phone?: boolean;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'holiday',
    cls: 'hero-slide--holiday',
    titleLines: ['MANAGE & PROTECT', 'YOUR CARD THIS', 'HOLIDAY SEASON'],
    rotating: true,
    btn: 'Learn More',
    href: `${SITE}/digital-banking-2/digital-wallet/`,
    bg: heroHoliday,
    pos: 'center bottom',
    mpos: '22% center',
    phone: true,
  },
  {
    id: 'home-loans',
    cls: 'hero-slide--home',
    title: 'FIRST-TIME HOMEBUYER LOAN',
    body: 'Buying your first home is exciting! Let our mortgage specialists make the financing process easier.',
    btn: 'Learn More',
    href: `${SITE}/mortgages/home-loans/`,
    bg: heroHome,
    pos: 'right bottom',
    mpos: '72% center',
  },
  {
    id: 'scholarship',
    cls: 'hero-slide--leaders',
    title: 'Citizens Bank of WV Emerging Leaders Scholarship Program',
    body: 'Apply for a Full Ride to Davis & Elkins College — 4 Year Tuition, Room & Board',
    btn: 'Learn More',
    href: `${SITE}/about-us/emerging_leaders_scholarship/`,
    bg: heroScholarship,
    pos: 'right bottom',
    mpos: '70% center',
  },
];

export const CARD_CONTROLS = ['Change Your Pin', 'Set Travel Notifications', 'Manage Your Card'];

/* ------------------------------------------------------------------ Quick links */
export const QUICK_LINKS: LinkItem[] = [
  { label: 'MAKE A LOAN PAYMENT', href: MAKE_PAYMENT_URL },
  { label: 'APPLY NOW', href: APPLY_URL },
  { label: 'PROPERTY SALES', href: `${SITE}/about-us/property-sales/` },
];
export const QUICK_COPY = [
  'Pay your mortgage or consumer loans.',
  'Start your loan application today!',
  'Check out our current listings.',
];

/* ------------------------------------------------------------------ Product slider */
export type ProductSlide = {
  id: string;
  tab: string;
  titleLines: string[];
  body: string;
  href: string;
  bg: string;
  device: string;
};

export const PRODUCT_SLIDES: ProductSlide[] = [
  {
    id: 'mobile',
    tab: 'Mobile Banking',
    titleLines: ['MOBILE BANKING', 'We go where you go.'],
    body: 'Take your bank accounts with you anytime, anywhere. Simply download our app and you’re ready to do everyday banking on the go.',
    href: `${SITE}/digital-banking-2/mobile-app/`,
    bg: sliderMobile,
    device: topMobile,
  },
  {
    id: 'online',
    tab: 'Online Banking',
    titleLines: ['Bank at Your Convenience With Online Banking'],
    body: 'Enjoy instant access to all your accounts to manage your finances around the clock.',
    href: `${SITE}/digital-banking-2/online-banking/`,
    bg: sliderOnline,
    device: topOnline,
  },
  {
    id: 'atm',
    tab: 'ATMs',
    titleLines: ['ATM LOCATIONS'],
    body: 'Get cash 24 hours a day at one of our bank ATMs or hundreds of Sheetz ATMs fee free.',
    href: `${SITE}/about-us/locations/`,
    bg: sliderAtm,
    device: topAtm,
  },
  {
    id: 'debit',
    tab: 'Debit Cards',
    titleLines: ['MAKE PURCHASES ANYWHERE VISA IS ACCEPTED AROUND THE WORLD.'],
    body: 'Shop in-store, online, over the phone and access money anytime through ATMs.',
    href: `${SITE}/personal/checking/`,
    bg: sliderDebit,
    device: topDebit,
  },
];

/* ------------------------------------------------------------------ Help cards */
export type HelpCard = { title: string; text: string; href: string; img: string; alt: string };
export const HELP_CARDS: HelpCard[] = [
  {
    title: 'CREDIT CARDS PROCESSING',
    text: 'Get flexible and customized card processing services with local sales and service support.',
    href: `${SITE}/business/credit-card-processing/`,
    img: helpCards,
    alt: 'A customer paying with a Citizens Bank debit card at a countertop card reader',
  },
  {
    title: 'RETIREMENT PLANNING',
    text: 'Prepare for a well-earned retirement and take advantage of our experience to grow and protect your wealth.',
    href: `${SITE}/wealth/retirement-planning/`,
    img: helpWealth,
    alt: 'Three Citizens Bank of West Virginia wealth management professionals',
  },
  {
    title: 'FIRST-TIME HOMEBUYER LOAN',
    text: 'Buying your first home is exciting! Let our mortgage specialists make the financing process easier.',
    href: `${SITE}/mortgages/home-loans/`,
    img: helpHome,
    alt: 'A hand holding house-shaped keys to a new home',
  },
];

/* ------------------------------------------------------------------ Social feed */
export type SocialPost = { img: string; alt: string; href: string; external?: boolean };
export const SOCIAL_POSTS: SocialPost[] = [
  {
    img: social1,
    alt: 'Citizens Bank of West Virginia Emerging Leaders Scholarship recipient recognized with a full-ride scholarship to Davis & Elkins College',
    href: 'https://www.facebook.com/CitizensBankofWestVirginia/',
    external: true,
  },
  {
    img: social2,
    alt: 'Citizens Bank of West Virginia named Best Corporate Citizen in Best of West Virginia 2026',
    href: 'https://www.facebook.com/CitizensBankofWestVirginia/',
    external: true,
  },
  {
    img: social3,
    alt: 'This holiday season, manage and protect your Citizens debit card from the mobile app',
    href: `${SITE}/digital-banking-2/mobile-app/`,
  },
  {
    img: social4,
    alt: 'Tap to pay with your Citizens debit card or digital wallet',
    href: `${SITE}/digital-banking-2/digital-wallet/`,
  },
  {
    img: social5,
    alt: 'A first-time homebuyer loan from Citizens Bank of West Virginia',
    href: `${SITE}/mortgages/home-loans/`,
  },
];

/* ------------------------------------------------------------------ Footer */
export const FOOTER_LINKS_1: LinkItem[] = [
  { label: 'CITIZENS SECURE MESSAGE', href: 'https://citizenswv.securemsg.com/login.cfm' },
  { label: 'PRIVACY NOTICE', href: `${SITE}/wp-content/uploads/sites/220/Privacy-Notice_2015_21.pdf` },
  { label: 'CRA NOTICE', href: `${SITE}/cra-notice/` },
  { label: 'INTERNET DISCLAIMER', href: `${SITE}/resources/internet-disclaimer/` },
  { label: 'SMS TERMS & CONDITIONS', href: `${SITE}/sms-terms-and-conditions/` },
];
export const FOOTER_LINKS_2: LinkItem[] = [
  { label: 'INVESTOR RELATIONS', href: `${SITE}/about-us/investor-relations/` },
  { label: 'LOCATIONS', href: `${SITE}/about-us/locations/` },
  { label: 'PROTECT YOUR INFORMATION', href: `${SITE}/identity-theft/` },
  { label: 'ORDER CHECKS', href: 'https://orderpoint.deluxe.com/personal-checks/welcome.htm' },
  { label: 'PRESS ROOM', href: `${SITE}/about-us/press-room/` },
];
export const APP_BADGES = [
  {
    img: gplay,
    href: 'https://play.google.com/store/apps/details?id=com.csiweb.digitalbanking.bk0313',
    alt: 'Get it on Google Play',
  },
  {
    img: appstore,
    href: 'https://itunes.apple.com/us/app/citizens-bank-west-virginia/id1096635326?mt=8',
    alt: 'Download on the App Store',
  },
];
export const AWARDS = [
  { img: award5star, cls: 'aw-5star', alt: 'Best of West Virginia five-star award' },
  { img: awardTop200, cls: 'aw-top200', alt: 'American Banker 2026 Top-Performing Banks' },
  { img: awardBestBanks, cls: 'aw-bestbanks', alt: 'Newsweek America’s Best Banks 2023' },
  { img: awardPeoples, cls: 'aw-peoples', alt: 'People’s Choice 2026 — bank, employer and mortgage lender customer service' },
  { img: awardWorkfor, cls: 'aw-workfor', alt: 'American Banker 2025 Best Banks to Work For' },
];
export const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://www.facebook.com/CitizensBankofWestVirginia/' },
  { label: 'Instagram', href: 'https://www.instagram.com/citizensbankwv/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/citizens-bank-of-west-virginia/' },
];
export const FOOTER_LEGAL = {
  sitemap: `${SITE}/sitemap`,
  nmls: 'NMLS# 509420',
  copyright: '© 2026 Citizens Bank of West Virginia All Rights Reserved',
  poweredBy: 'https://www.csiweb.com/how-we-help/enterprise-banking/digital-banking/web-design-hosting/',
};

/* ------------------------------------------------------------------ Search index */
const extraPages: { label: string; href: string; group: string }[] = [
  { label: 'Contact', href: `${SITE}/contact/`, group: 'Connect' },
  { label: 'Make a Payment', href: MAKE_PAYMENT_URL, group: 'Connect' },
  { label: 'Open An Account', href: 'https://citizenswv.csinufund.com/home/newUser', group: 'Connect' },
  { label: 'Mobile Deposit', href: `${SITE}/digital-banking-2/mobile-app/`, group: 'Digital Banking' },
  { label: 'Debit Cards', href: `${SITE}/personal/checking/`, group: 'Personal' },
  { label: 'ATM & Branch Locations', href: `${SITE}/about-us/locations/`, group: 'About Us' },
  { label: 'Property Sales', href: `${SITE}/about-us/property-sales/`, group: 'About Us' },
  { label: 'Emerging Leaders Scholarship', href: `${SITE}/about-us/emerging_leaders_scholarship/`, group: 'About Us' },
  { label: 'Privacy Notice', href: `${SITE}/wp-content/uploads/sites/220/Privacy-Notice_2015_21.pdf`, group: 'Resources' },
];

const seen = new Set<string>();
export const SEARCH_INDEX = [
  ...NAV.flatMap((g) => g.items.map((it) => ({ label: it.label, href: it.href, group: g.label }))),
  ...extraPages,
].filter((item) => {
  const key = `${item.label.toLowerCase()}|${item.href}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

/* ------------------------------------------------------------------ Branches */
export type Branch = {
  name: string;
  phone: string;
  tollFree?: string;
  address: string[];
  city: string;
  services: string[];
  atm: boolean;
};

export const BRANCHES: Branch[] = [
  {
    name: 'Elkins',
    phone: '304.636.4095',
    tollFree: '800.797.5790',
    address: ['211 Third Street'],
    city: 'Elkins, WV 26241',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Bayard',
    phone: '304.693.7675',
    address: ['2140 Front Street'],
    city: 'Bayard, WV 26707',
    atm: false,
    services: [
      'Drive-Thru',
      'Notary Service',
      'Medallion Signature Guarantee – By Appointment',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Beverly',
    phone: '304.636.0988',
    address: ['248 Main Street'],
    city: 'Beverly, WV 26253',
    atm: true,
    services: [
      'Drive-Thru',
      'Walk-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Buckhannon',
    phone: '304.472.0052',
    address: ['66 W. Main Street'],
    city: 'Buckhannon, WV 26201',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'New Martinsville',
    phone: '304.455.5400',
    address: ['425 Third Street'],
    city: 'New Martinsville, WV 26155',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Parsons',
    phone: '304.478.2551',
    address: ['226 Walnut Street'],
    city: 'Parsons, WV 26287',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Snowshoe',
    phone: '304.572.4095',
    address: ['One Citizens Plaza'],
    city: 'Slatyfork, WV 26291',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Medallion Signature Guarantee',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
      'Foreign Currency',
      'After Hours Appointments',
    ],
  },
  {
    name: 'Thomas',
    phone: '304.463.4155',
    address: ['16000 Appalachian Highway'],
    city: 'Thomas, WV 26292',
    atm: false,
    services: [
      'Drive-Thru',
      'Notary Service',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
    ],
  },
  {
    name: 'Oakland, MD',
    phone: '301.334.5616',
    address: ['13164 Garrett Highway'],
    city: 'Oakland, MD 21550',
    atm: true,
    services: [
      'Drive-Thru',
      'Drive-Up ATM',
      'Notary Service',
      'Coin Counter',
      'Safe Deposit Box',
      'Wire Transfers',
      'Night Deposit Drop',
    ],
  },
];

/* Real branch detail-page + directions links and the verified service lists
   from the archived Locations page. */
export const BRANCH_DETAILS: Record<
  string,
  { services: string[]; detailsUrl: string; directionsUrl: string }
> = {
  Elkins: {
    detailsUrl: 'https://www.citizenswv.com/elkins-2',
    directionsUrl: 'https://goo.gl/maps/m2B5cqNAzCoGkZbx5',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Bayard: {
    detailsUrl: 'https://www.citizenswv.com/bayard-2',
    directionsUrl: 'https://maps.app.goo.gl/8ioe7EJKiRNsi77Z8',
    services: ['Drive-Thru', 'Notary Service', 'Medallion Signature Guarantee\u2013 By Appointment', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Beverly: {
    detailsUrl: 'https://www.citizenswv.com/beverly-2',
    directionsUrl: 'https://goo.gl/maps/kQ61Sm77HgZ69yxz7',
    services: ['Drive-Thru', 'Walk-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Buckhannon: {
    detailsUrl: 'https://www.citizenswv.com/buckhannon-2',
    directionsUrl: 'https://g.page/CitizensBankWV?share',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  'New Martinsville': {
    detailsUrl: 'https://www.citizenswv.com/new-martinsville-2/',
    directionsUrl: 'https://goo.gl/maps/z8nNQrsEjG8aYn4s8',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Parsons: {
    detailsUrl: 'https://www.citizenswv.com/parsons-2',
    directionsUrl: 'https://goo.gl/maps/DVA2icmdYoSeXfKj6',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Snowshoe: {
    detailsUrl: 'https://www.citizenswv.com/snowshoe-2',
    directionsUrl: 'https://goo.gl/maps/XzAiM9FiMcuKJpmB9',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  Thomas: {
    detailsUrl: 'https://www.citizenswv.com/thomas-2',
    directionsUrl: 'https://maps.app.goo.gl/X2bwRiexv9xKAtVW6',
    services: ['Drive-Thru', 'Drive-Up ATM', 'Notary Service', 'Medallion Signature Guarantee\u2013 By Appointment', 'Coin Counter', 'Safe Deposit Box', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
  'Oakland, MD': {
    detailsUrl: 'https://www.citizenswv.com/oakland-2',
    directionsUrl: 'https://maps.app.goo.gl/A1FTq1pAur9kEYkf6',
    services: ['Walk-Up ATM', 'Notary Service', 'Medallion Signature Guarantee \u2013 By Appointment', 'Coin Counter', 'Wire Transfers', 'Night Deposit Drop', 'Foreign Currency', 'After Hours Appointments'],
  },
};

for (const branch of BRANCHES) {
  const real = BRANCH_DETAILS[branch.name];
  if (real) {
    branch.services = real.services;
    branch.atm = real.services.some((service) => service.includes('ATM'));
  }
}

export const OFFSITE_ATMS: { name: string; address: string[]; directionsUrl: string }[] = [
  { name: 'Elkins \u2013 Pizza Hut', address: ['Tygart Valley Mall', '1513 Harrison Avenue'], directionsUrl: 'https://goo.gl/maps/TBXR7UQ9JmR6F5KQ6' },
  { name: 'Huttonsville', address: ['Par Mar', 'Route 219 & 250'], directionsUrl: 'https://goo.gl/maps/aEnrs8X277cuQBEN9' },
  { name: 'Rock Cave \u2013 IGA', address: ['88 Rock Cave Road', 'Rock Cave, WV 26234'], directionsUrl: 'https://goo.gl/maps/n74ayxxJ1j6qWjRt8' },
  { name: 'Snowshoe \u2013 The Village', address: ['Adjacent to Mountain Adventure Center, Snowshoe Mountain'], directionsUrl: 'https://goo.gl/maps/Ux9QtjfvCNCiDbx47' },
  { name: 'Thomas \u2013 Front Street', address: ['172 State Highway', 'Thomas, WV 26292'], directionsUrl: 'https://goo.gl/maps/n74ayxxJ1j6qWjRt8' },
];

export const CONTACT_PHONES: { label: string; phone: string }[] = [
  { label: 'Elkins', phone: '304.636.4095' },
  { label: 'Toll Free', phone: '800.797.5790' },
  { label: 'Bayard', phone: '304.693.7675' },
  { label: 'Beverly', phone: '304.636.0988' },
  { label: 'Buckhannon', phone: '304.472.0052' },
  { label: 'New Martinsville', phone: '304.455.5400' },
  { label: 'Parsons', phone: '304.478.2551' },
  { label: 'Snowshoe', phone: '304.572.4095' },
  { label: 'Thomas', phone: '304.463.4155' },
  { label: 'Oakland, MD', phone: '301.334.5616' },
];

export const BANK_MAILING = {
  name: 'Citizens Bank of West Virginia',
  lines: ['PO Box 1519', '211 Third Street', 'Elkins, WV 26241'],
  routing: '051501150',
};

/* ------------------------------------------------------------------ Digital banking (dashboard account data) */
export const EXAMPLE_USER = {
  name: 'Online Banking Customer',
  username: 'exampleuser',
  lastLogin: 'Monday, December 14, 2026 at 9:41 AM',
};

export type ExampleAccount = {
  id: string;
  name: string;
  masked: string;
  balance: number;
  available: number;
  type: 'checking' | 'savings' | 'cd' | 'loan';
};

export const EXAMPLE_ACCOUNTS: ExampleAccount[] = [
  { id: 'chk', name: 'Checking', masked: '*3201', balance: 625.08, available: 625.08, type: 'checking' },
  { id: 'sav', name: 'Savings', masked: '*7845', balance: 2410.55, available: 2410.55, type: 'savings' },
  { id: 'cd', name: 'Certificate of Deposit', masked: '*9023', balance: 10000.0, available: 10000.0, type: 'cd' },
];

export const EXAMPLE_TOTAL_DEPOSITS = EXAMPLE_ACCOUNTS.reduce((sum, a) => sum + a.balance, 0);

export type ExampleTransaction = {
  date: string;
  description: string;
  amount: number;
  status: 'posted' | 'pending';
};

export const EXAMPLE_TRANSACTIONS: ExampleTransaction[] = [
  { date: 'Dec 12, 2026', description: 'Debit Card Purchase - SHEETZ 0383 ELKINS WV', amount: -42.18, status: 'posted' },
  { date: 'Dec 11, 2026', description: 'Direct Deposit - WV DHHR', amount: 812.0, status: 'posted' },
  { date: 'Dec 10, 2026', description: 'ATM Withdrawal - ELKINS MAIN OFFICE', amount: -100.0, status: 'posted' },
  { date: 'Dec 09, 2026', description: 'Bill Payment - DOMINION ENERGY', amount: -96.42, status: 'posted' },
  { date: 'Dec 08, 2026', description: 'Mobile Deposit - Check 1042', amount: 250.0, status: 'pending' },
  { date: 'Dec 05, 2026', description: 'Transfer to Savings', amount: -50.0, status: 'posted' },
];

export const EXAMPLE_MESSAGES = [
  {
    id: 'm1',
    subject: 'Your December eStatement is ready',
    date: 'Dec 12, 2026',
    preview: 'Your statement for account ending in 3201 is now available in Documents.',
    unread: true,
  },
  {
    id: 'm2',
    subject: 'Holiday hours reminder',
    date: 'Dec 08, 2026',
    preview: 'Our financial centers will close early on December 24 and all day on December 25.',
    unread: true,
  },
  {
    id: 'm3',
    subject: 'Fraud alert: hang up and call us directly',
    date: 'Dec 01, 2026',
    preview: 'Fraudsters are spoofing our phone number. Hang up and call us directly at 800.797.5790.',
    unread: false,
  },
  {
    id: 'm4',
    subject: 'Welcome to Citizens Digital Banking',
    date: 'Nov 18, 2026',
    preview: 'Thanks for enrolling. Manage alerts, eStatements and more from the menu.',
    unread: false,
  },
];

export const EXAMPLE_ALERTS = [
  { id: 'a1', name: 'Low Balance Alert', description: 'Notify me when my checking balance falls below $100.', on: true },
  { id: 'a2', name: 'Large Transaction Alert', description: 'Notify me of debit card purchases over $500.', on: true },
  { id: 'a3', name: 'Deposit Alert', description: 'Notify me when a deposit of $100 or more posts.', on: false },
  { id: 'a4', name: 'Bill Pay Reminder', description: 'Remind me two days before a scheduled bill payment.', on: false },
];

export const EXAMPLE_DOCUMENTS = [
  { id: 'd1', name: 'December 2026 Statement — Checking *3201', type: 'PDF', date: 'Dec 12, 2026' },
  { id: 'd2', name: 'November 2026 Statement — Checking *3201', type: 'PDF', date: 'Nov 12, 2026' },
  { id: 'd3', name: 'November 2026 Statement — Savings *7845', type: 'PDF', date: 'Nov 12, 2026' },
  { id: 'd4', name: 'October 2026 Statement — Checking *3201', type: 'PDF', date: 'Oct 12, 2026' },
  { id: 'd5', name: '2025 Year-End Tax Documents (1099-INT)', type: 'PDF', date: 'Jan 31, 2026' },
];

export const EXAMPLE_REPORTS = [
  { id: 'r1', name: 'Account Activity Summary', description: 'Monthly deposits, withdrawals and balances by account.' },
  { id: 'r2', name: 'Spending by Category', description: 'Breakdown of debit card spending by merchant category.' },
  { id: 'r3', name: 'Bill Pay History', description: 'All scheduled and paid bill payments for the last 12 months.' },
  { id: 'r4', name: 'Tax Documents', description: '1099 forms and year-end summaries.' },
];

export const SECURITY_QUESTIONS = [
  'What street did you grow up on?',
  'What is your mother\u2019s maiden name?',
  'What was the name of your first pet?',
  'What city were you born in?',
  'What is your favorite sports team?',
  'What was the make of your first car?',
  'What is your best friend\u2019s first name?',
  'What high school did you attend?',
];

export const FRAUD_ALERT_TEXT = 'FRAUD ALERT! Fraudsters spoofing our ph #. Hang up and call us directly.';

/* ------------------------------------------------------------------ Inside pages */
export type InsidePageData = {
  slug: string;
  title: string;
  tagline: string;
  intro: string;
  bg: string;
  pos?: string;
  highlights: { heading: string; text: string }[];
  ctaLabel: string;
  ctaHref: string;
};

export const INSIDE_PAGES: Record<string, InsidePageData> = {
  savings: {
    slug: 'savings',
    title: 'Savings, CDs & IRAs',
    tagline: 'Grow your money with Citizens',
    intro:
      'Citizens Bank makes saving for your short and long term goals easy. Set up automatic deposits to help you save regularly and quickly.',
    bg: heroScholarship,
    pos: 'right bottom',
    highlights: [
      { heading: 'Regular Savings', text: 'No minimum opening deposit, automatic transfers, and convenient access through Online and Mobile Banking.' },
      { heading: 'Christmas Club', text: 'A $25 initial deposit opens the account, and club savings are deposited to your checking or savings account when it matures in October.' },
      { heading: 'Certificates of Deposit', text: 'A safe, predictable rate of return with flexible maturity dates up to 60 months and automatic renewal.' },
      { heading: 'Supersavers Kids CDs', text: 'Give your children a head start on a lifetime of good savings habits.' },
    ],
    ctaLabel: 'Open an Account',
    ctaHref: 'https://citizenswv.csinufund.com/home/newUser',
  },
  loans: {
    slug: 'loans',
    title: 'Loans',
    tagline: 'Flexible loans, local decisions',
    intro:
      'From vehicles to personal needs, Citizens Bank offers consumer loans with flexible payment options and decisions made right here in West Virginia.',
    bg: heroHome,
    pos: 'right bottom',
    highlights: [
      { heading: 'Auto Loans', text: 'Competitive rates and flexible terms on new and used vehicles.' },
      { heading: 'Personal Loans', text: 'Borrow for the things that matter, with payments that fit your budget.' },
      { heading: 'Home Equity', text: 'Use the equity in your home for renovations, education, or consolidation.' },
      { heading: 'Apply in Minutes', text: 'Start your loan application today — subject to credit approval.' },
    ],
    ctaLabel: 'Apply Now',
    ctaHref: APPLY_URL,
  },
  'credit-cards': {
    slug: 'credit-cards',
    title: 'Credit Cards',
    tagline: 'Cards that work for you',
    intro:
      'Manage your card from the Citizens mobile app — turn it on or off, change your PIN, set travel notifications and more.',
    bg: heroHoliday,
    pos: 'center bottom',
    highlights: [
      { heading: 'Card Controls', text: 'Turn your card on or off, change your PIN and set travel notifications in the app.' },
      { heading: 'Tap to Pay', text: 'Fast, easy and secure contactless payments with your Citizens debit card or digital wallet.' },
      { heading: 'Manage Alerts', text: 'Get notified of purchases, low balances and suspicious activity.' },
      { heading: 'View Statements', text: 'Access statements and manage your account online anytime.' },
    ],
    ctaLabel: 'Learn More',
    ctaHref: `${SITE}/digital-banking-2/digital-wallet/`,
  },
  'home-loans': {
    slug: 'home-loans',
    title: 'Home Loans',
    tagline: 'Buying your first home is exciting',
    intro:
      'Let our mortgage specialists make the financing process easier — from your first home to your forever home.',
    bg: heroHome,
    pos: 'right bottom',
    highlights: [
      { heading: 'First-Time Homebuyer Loans', text: 'Guidance and financing designed for first-time buyers.' },
      { heading: 'Conventional & Government Loans', text: 'A range of loan programs to fit your situation.' },
      { heading: 'Home Equity', text: 'Tap into your home\u2019s equity with a home equity loan or line of credit.' },
      { heading: 'Local Mortgage Specialists', text: 'Work with lenders who know our communities.' },
    ],
    ctaLabel: 'Apply Now',
    ctaHref: APPLY_URL,
  },
  'mobile-app': {
    slug: 'mobile-app',
    title: 'Mobile App',
    tagline: 'We go where you go',
    intro:
      'Take your bank accounts with you anytime, anywhere. Simply download our app and you\u2019re ready to do everyday banking on the go.',
    bg: sliderMobile,
    pos: 'center',
    highlights: [
      { heading: 'View Balances & History', text: 'Check balances and see if checks or debit transactions have cleared.' },
      { heading: 'Transfer Funds', text: 'Move money between eligible accounts in seconds.' },
      { heading: 'Mobile Deposit', text: 'Deposit checks from anywhere with your phone camera.' },
      { heading: 'Text Alerts', text: 'Low balance and cleared check alerts keep you in the know.' },
    ],
    ctaLabel: 'Download the App',
    ctaHref: `${SITE}/digital-banking-2/mobile-app/`,
  },
  'online-banking': {
    slug: 'online-banking',
    title: 'Online Banking',
    tagline: 'Bank at your convenience',
    intro:
      'Enjoy instant access to all your accounts to manage your finances around the clock.',
    bg: sliderOnline,
    pos: 'center',
    highlights: [
      { heading: '24/7 Access', text: 'Manage your accounts anytime, from anywhere.' },
      { heading: 'Bill Pay', text: 'Pay bills to existing payees without sharing private account information.' },
      { heading: 'eStatements', text: 'Go paperless and access statements online.' },
      { heading: 'Move Money', text: 'Send money and receive money electronically with P2P.' },
    ],
    ctaLabel: 'Sign In',
    ctaHref: '/login',
  },
  'digital-wallet': {
    slug: 'digital-wallet',
    title: 'Digital Wallet',
    tagline: 'Tap. Pay. Done.',
    intro: 'Tap to Pay with your Citizens Debit Card or Digital Wallet.',
    bg: heroHoliday,
    pos: 'center bottom',
    highlights: [
      { heading: 'Contactless Payments', text: 'Fast, easy and secure tap-to-pay at checkout.' },
      { heading: 'Apple Pay & Google Pay', text: 'Add your Citizens card to your phone\u2019s wallet.' },
      { heading: 'Card Controls', text: 'Turn your card on or off and manage alerts from the app.' },
      { heading: 'Accepted Everywhere', text: 'Make purchases anywhere Visa is accepted around the world.' },
    ],
    ctaLabel: 'Learn More',
    ctaHref: `${SITE}/digital-banking-2/digital-wallet/`,
  },
};

export function insidePageFor(slug: string): InsidePageData {
  return (
    INSIDE_PAGES[slug] ?? {
      slug,
      title: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      tagline: 'Citizens Bank of West Virginia',
      intro:
        'Citizens Bank of West Virginia is a community and customer focused financial institution serving West Virginia and Oakland, Maryland since 1924.',
      bg: heroHome,
      pos: 'right bottom',
      highlights: [
        { heading: 'Community Focused', text: 'Local decisions and local service from people who know our communities.' },
        { heading: 'Digital Banking', text: 'Mobile and online banking with bill pay, mobile deposit and alerts.' },
        { heading: 'Nine Financial Centers', text: 'Elkins, Bayard, Beverly, Buckhannon, New Martinsville, Parsons, Snowshoe, Thomas and Oakland, MD.' },
        { heading: 'FDIC Insured', text: 'Backed by the full faith and credit of the U.S. Government.' },
      ],
      ctaLabel: 'Contact Us',
      ctaHref: '/contact',
    }
  );
}
