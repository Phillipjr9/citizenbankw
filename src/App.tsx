import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import QuickLinks from './components/QuickLinks';
import ProductSlider from './components/ProductSlider';
import HelpSection from './components/HelpSection';
import SocialFeed from './components/SocialFeed';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ForgotPage from './components/ForgotPage';
import AppDashboard from './components/app/AppDashboard';
import AppLogin from './components/app/AppLogin';
import { AdminPage } from './components/AdminPage';
import AdminCustomerPreview from './components/AdminCustomerPreview';
import type { User as AdminCustomer } from './banking/store';
import ContactPage from './components/ContactPage';
import LocationsPage from './components/LocationsPage';
import MakePaymentPage from './components/MakePaymentPage';
import InsidePage, { InsideHero } from './components/InsidePage';
import CategoryHubPage from './components/CategoryHubPage';
import { BANKING_DIVISIONS, getDivision, type DivisionId } from './data/bankingCatalog';
import { CATEGORY_HEROES, REAL_PAGE_SLUGS } from './data/realPages';
import { Link, navigate, useHashRoute } from './router';

function HomePage() {
  return (
    <div id="top">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <h1 className="sr-only">Citizens Bank of West Virginia</h1>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <QuickLinks />
        <ProductSlider />
        <HelpSection />
        <SocialFeed />
      </main>
      <Footer />
    </div>
  );
}

function SitePage({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div id="top">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <h1 className="sr-only">{title} — Citizens Bank of West Virginia</h1>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

function SitemapPage() {
  return (
    <div className="inside-real">
      <InsideHero page={{ hero: CATEGORY_HEROES['about-us'], heroTitle: 'SITEMAP' }} />
      <div className="real-inside">
        <div className="real-inside-inner">
          <div className="real-inside-top">
            <h1 className="real-inside-h1">CITIZENS BANK OF WEST VIRGINIA SITEMAP</h1>
          </div>
          <div className="cat-hub-grid">
            {BANKING_DIVISIONS.map((div) => (
              <section key={div.id} className="cat-hub-card">
                <div>
                  <h2>
                    <Link to={`/${div.id}`}>{div.label}</Link>
                  </h2>
                  <ul className="sitemap-list">
                    {div.items.map((item) => (
                      <li key={item.slug}>
                        <Link to={`/${item.pageSlug}`}>{item.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const route = useHashRoute();
  const [first, second] = route.segments;
  const [adminPreviewUser, setAdminPreviewUser] = useState<AdminCustomer | null>(null);
  const [adminPreviewToken, setAdminPreviewToken] = useState('');

  if (first === 'login') return <LoginPage />;
  if (first === 'signup') return <SignupPage />;
  if (first === 'forgot-username') return <ForgotPage mode="username" />;
  if (first === 'forgot-password') return <ForgotPage mode="password" />;
  if (first === 'app-login') return <AppLogin />;
  const isAdminRoute = first === 'admin' || window.location.pathname.replace(/\/+$/, '') === '/admin';
  if (isAdminRoute) {
    if (adminPreviewUser) return <AdminCustomerPreview user={adminPreviewUser} onReturn={() => {
      void fetch('/api/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${adminPreviewToken}`, 'X-Citizens-Token': adminPreviewToken } }).finally(() => {
        setAdminPreviewUser(null);
        setAdminPreviewToken('');
      });
    }} />;
    return <AdminPage onExit={() => { window.history.pushState({}, '', '/'); navigate('/'); }} onImpersonate={(user, token) => { setAdminPreviewUser(user); setAdminPreviewToken(token); }} onSwitchToCustomer={(user, token) => { setAdminPreviewUser(user); setAdminPreviewToken(token); }} />;
  }
  if (first === 'dashboard' || first === 'app') return <AppDashboard route={route} />;

  if (first === 'make-a-payment') {
    return (
      <SitePage title="Make a Payment">
        <MakePaymentPage />
      </SitePage>
    );
  }
  if (first === 'contact') {
    return (
      <SitePage title="Contact">
        <ContactPage />
      </SitePage>
    );
  }
  if (first === 'locations') {
    return (
      <SitePage title="Locations">
        <LocationsPage />
      </SitePage>
    );
  }
  if (first === 'sitemap') {
    return (
      <SitePage title="Sitemap">
        <SitemapPage />
      </SitePage>
    );
  }

  /* Support nested category paths like #/personal/checking or #/business/treasury-management,
     as well as top-level category landing pages like #/personal, #/business, #/wealth, etc. */
  const matchedCategory = first ? getDivision(first) : null;
  if (matchedCategory) {
    if (second) {
      const subItem = matchedCategory.items.find((it) => it.slug === second || it.pageSlug === second);
      if (subItem) {
        if (subItem.pageSlug === 'locations') {
          return (
            <SitePage title="Locations">
              <LocationsPage />
            </SitePage>
          );
        }
        return (
          <SitePage title={subItem.label}>
            <InsidePage slug={subItem.pageSlug} />
          </SitePage>
        );
      }
    }
    return (
      <SitePage title={matchedCategory.label}>
        <CategoryHubPage categoryId={matchedCategory.id as DivisionId} />
      </SitePage>
    );
  }

  if (first === 'page' && second) {
    return (
      <SitePage title={second}>
        <InsidePage slug={second} />
      </SitePage>
    );
  }

  if (first && REAL_PAGE_SLUGS.includes(first)) {
    return (
      <SitePage title={first}>
        <InsidePage slug={first} />
      </SitePage>
    );
  }

  return <HomePage />;
}
