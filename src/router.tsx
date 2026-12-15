import { useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

/* ------------------------------------------------------------------
   Tiny hash router so the single-file build can serve every page
   (home, login, sign up, CSI dashboard, and all standalone website
   pages) without a server.
------------------------------------------------------------------- */

export type Route = {
  /** e.g. '/', '/login', '/dashboard', '/checking', '/personal' */
  path: string;
  /** e.g. ['checking'] or ['app', 'transfers'] */
  segments: string[];
};

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  const segments = path.split('/').filter(Boolean);
  return { path, segments };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash());

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function navigate(to: string) {
  const target = to.startsWith('#') ? to : `#${to}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  children: ReactNode;
};

/** Internal link that uses the hash router. */
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const href = to.startsWith('#') ? to : `#${to}`;
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/** Map every real citizenswv.com URL to its standalone internal route. */
const INTERNAL_PAGES: Record<string, string> = {
  'https://www.citizenswv.com': '/',
  'https://citizenswv.lenderpayments.com': '/make-a-payment',
  'https://www.citizenswv.com/make-a-payment': '/make-a-payment',
  'https://www.citizenswv.com/contact': '/contact',
  'https://www.citizenswv.com/about-us/locations': '/locations',
  'https://www.citizenswv.com/about/locations': '/locations',
  /* Personal */
  'https://www.citizenswv.com/personal/checking': '/checking',
  'https://www.citizenswv.com/personal/savings': '/savings',
  'https://www.citizenswv.com/personal/loans': '/loans',
  'https://www.citizenswv.com/personal/credit-cards': '/credit-cards',
  'https://www.citizenswv.com/personal/insured-cash-sweep-cdars': '/ics-cdars',
  'https://www.citizenswv.com/personal/others-services': '/other-services',
  'https://www.citizenswv.com/personal/home-loans': '/home-loans',
  'https://www.citizenswv.com/loan-protection-options': '/loans',
  /* Business */
  'https://www.citizenswv.com/business/checking': '/biz-checking',
  'https://www.citizenswv.com/business/savings': '/biz-savings',
  'https://www.citizenswv.com/business/business-loans': '/biz-loans',
  'https://www.citizenswv.com/business/business-digital-banking': '/biz-digital',
  'https://www.citizenswv.com/business/treasury-management': '/treasury',
  'https://www.citizenswv.com/business/remote-deposit': '/remote-deposit',
  'https://www.citizenswv.com/business/credit-cards': '/biz-cards',
  'https://www.citizenswv.com/business/credit-card-processing': '/card-processing',
  'https://www.citizenswv.com/business/insured-cash-sweep-cdars': '/biz-ics-cdars',
  'https://www.citizenswv.com/business/other-services': '/biz-other-services',
  'https://www.citizenswv.com/business/our-business-team': '/biz-team',
  /* Digital Banking */
  'https://www.citizenswv.com/digital-banking-2/mobile-app': '/mobile-app',
  'https://www.citizenswv.com/digital-banking/mobile-app': '/mobile-app',
  'https://www.citizenswv.com/digital-banking-2/digital-wallet': '/digital-wallet',
  'https://www.citizenswv.com/digital-banking-2/online-banking': '/online-banking',
  'https://www.citizenswv.com/digital-banking/online-banking': '/online-banking',
  'https://www.citizenswv.com/digital-banking-2/telephone-banking': '/telephone-banking',
  /* Mortgages */
  'https://www.citizenswv.com/mortgages/home-loans': '/home-loans',
  'https://www.citizenswv.com/mortgages/home-equity': '/home-equity',
  'https://www.citizenswv.com/mortgages/our-mortgage-lenders': '/mortgage-specialists',
  /* Wealth */
  'https://www.citizenswv.com/wealth/investment-management': '/investment-mgmt',
  'https://www.citizenswv.com/wealth/trust-services': '/trust-services',
  'https://www.citizenswv.com/wealth/retirement-planning': '/retirement-planning',
  'https://www.citizenswv.com/wealth/our-wealth-management-team': '/wealth-team',
  /* Resources */
  'https://www.citizenswv.com/resources/forms': '/forms',
  'https://www.citizenswv.com/resources/faqs': '/faqs',
  'https://www.citizenswv.com/resources/financial-calculators': '/calculators',
  'https://www.citizenswv.com/resources/fraud-prevention': '/fraud-prevention',
  'https://www.citizenswv.com/identity-theft': '/fraud-prevention',
  /* About Us */
  'https://www.citizenswv.com/about-us/mission-core-values': '/mission-core-values',
  'https://www.citizenswv.com/about-citizens/about-us': '/mission-core-values',
  'https://www.citizenswv.com/about-us/leadership': '/leadership',
  'https://www.citizenswv.com/about-us/holiday-calendar': '/holiday-calendar',
  'https://www.citizenswv.com/about-us/property-sales': '/property-sales',
  'https://www.citizenswv.com/about-us/careers': '/careers',
  'https://www.citizenswv.com/about-us/citizens-scholar-award': '/citizens-scholar-awards',
  'https://www.citizenswv.com/about-us/emerging_leaders_scholarship': '/emerging-leaders-scholarship',
  'https://www.citizenswv.com/william-a-keller-scholarship-fund': '/keller-scholarship',
  'https://www.citizenswv.com/about-us/investor-relations': '/investor-relations',
  'https://www.citizenswv.com/about-us/press-room': '/press-room',
  /* Digital banking entry points */
  'https://citizenswv.myebanking.net/#/login': '/login',
  'https://citizenswv.myebanking.net/#/self-registration': '/signup',
  'https://citizenswv.myebanking.net/#/forgot-username': '/forgot-username',
};

export function internalRouteFor(url: string): string | null {
  if (!url) return null;
  if (url.startsWith('/')) return url;
  const trimmed = url.replace(/\/+$/, '');
  return INTERNAL_PAGES[trimmed] ?? INTERNAL_PAGES[url] ?? null;
}

/** Top-level navbar category route for a group label (e.g. "DIGITAL BANKING" -> "/digital-banking"). */
export function categoryRouteForLabel(label: string): string {
  return `/${label.toLowerCase().replace(/\s+/g, '-')}`;
}
