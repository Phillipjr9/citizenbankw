import raw from './pages.json';

import heroChecking from '../assets/hero/checking.jpg';
import heroSavings from '../assets/hero/savings.jpg';
import heroLoans from '../assets/hero/loans.jpg';
import heroCreditCards from '../assets/hero/credit-cards.jpg';
import heroHomeLoans from '../assets/hero/home-loans.jpg';
import heroMobileApp from '../assets/hero/mobile-app.jpg';
import heroOnlineBanking from '../assets/hero/online-banking.jpg';
import heroDigitalWallet from '../assets/hero/digital-wallet.jpg';
import heroLocations from '../assets/hero/locations.jpg';
import heroContact from '../assets/hero/contact.jpg';

/* Content extracted from the archived citizenswv.com inside pages (hero title, page H1,
   quick-jump sidebar links, accordion / tab / card sections, interactive calculators, and team rosters). */

export type RealBlock =
  | { type: 'rich'; html: string }
  | {
      type: 'accordion';
      title: string;
      sub: string;
      mid: string;
      cta: { label: string; href: string } | null;
      body: string;
    }
  | { type: 'tabs'; items: { title: string; html: string }[] }
  | { type: 'cards'; title: string; html: string }
  | { type: 'team'; group: 'business' | 'mortgage' | 'wealth' | 'leadership' }
  | { type: 'interactive'; module: 'all-calculators' };

export type RealPage = {
  slug: string;
  heroTitle: string;
  h1: string;
  sidebar: { label: string; href: string }[];
  blocks: RealBlock[];
  hero: string;
};

export const CATEGORY_HEROES: Record<string, string> = {
  personal: heroChecking,
  business: heroOnlineBanking,
  'digital-banking': heroMobileApp,
  mortgages: heroHomeLoans,
  wealth: heroSavings,
  resources: heroContact,
  'about-us': heroLocations,
};

const HEROES: Record<string, string> = {
  /* Personal */
  checking: heroChecking,
  savings: heroSavings,
  loans: heroLoans,
  'credit-cards': heroCreditCards,
  'ics-cdars': heroSavings,
  'other-services': heroChecking,
  /* Business */
  'biz-checking': heroChecking,
  'biz-savings': heroSavings,
  'biz-loans': heroLoans,
  'biz-digital': heroOnlineBanking,
  treasury: heroOnlineBanking,
  'remote-deposit': heroMobileApp,
  'biz-cards': heroCreditCards,
  'card-processing': heroDigitalWallet,
  'biz-ics-cdars': heroSavings,
  'biz-other-services': heroChecking,
  'biz-team': heroLocations,
  /* Digital Banking */
  'mobile-app': heroMobileApp,
  'online-banking': heroOnlineBanking,
  'digital-wallet': heroDigitalWallet,
  'telephone-banking': heroContact,
  /* Mortgages */
  'home-loans': heroHomeLoans,
  'home-equity': heroHomeLoans,
  'mortgage-specialists': heroHomeLoans,
  /* Wealth */
  'investment-mgmt': heroSavings,
  'trust-services': heroLocations,
  'retirement-planning': heroSavings,
  'wealth-team': heroLocations,
  /* Resources */
  forms: heroChecking,
  faqs: heroContact,
  calculators: heroSavings,
  'fraud-prevention': heroCreditCards,
  /* About Us */
  'mission-core-values': heroLocations,
  leadership: heroLocations,
  'holiday-calendar': heroLocations,
  'property-sales': heroHomeLoans,
  careers: heroLocations,
  'citizens-scholar-awards': heroSavings,
  'emerging-leaders-scholarship': heroSavings,
  'keller-scholarship': heroSavings,
  'investor-relations': heroLocations,
  'press-room': heroLocations,
  /* Bespoke */
  locations: heroLocations,
  contact: heroContact,
};

const rawPages = raw as unknown as Record<string, Omit<RealPage, 'slug' | 'hero'>>;

const productPages: Record<string, RealPage> = Object.fromEntries(
  Object.entries(rawPages).map(([slug, page]) => [
    slug,
    { ...page, slug, hero: HEROES[slug] ?? heroChecking },
  ]),
);

/* Locations and Contact are bespoke pages; they still share the hero and
   the crimson page heading with the product pages. */
const bespokePages: Record<string, RealPage> = {
  locations: {
    slug: 'locations',
    heroTitle: 'LOCATIONS',
    h1: 'LOCATIONS, HOURS & SERVICES',
    sidebar: [
      { label: 'Holiday Calendar', href: '/holiday-calendar' },
      { label: 'Sheetz ATM Locations', href: 'https://orderz.sheetz.com/#/main/location/search' },
    ],
    blocks: [],
    hero: heroLocations,
  },
  contact: {
    slug: 'contact',
    heroTitle: 'CONTACT',
    h1: 'HOW MAY WE HELP YOU?',
    sidebar: [],
    blocks: [],
    hero: heroContact,
  },
};

export const REAL_PAGES: Record<string, RealPage> = { ...productPages, ...bespokePages };

/* All data-driven product pages are routed through InsidePage. */
export const REAL_PAGE_SLUGS = Object.keys(productPages);
