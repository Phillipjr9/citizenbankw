import { useId, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Link, internalRouteFor, navigate } from '../router';
import { REAL_PAGES, type RealBlock, type RealPage } from '../data/realPages';
import {
  BANKING_DIVISIONS,
  BUSINESS_TEAM,
  LEADERSHIP_TEAM,
  MORTGAGE_TEAM,
  WEALTH_TEAM,
  type TeamMember,
} from '../data/bankingCatalog';
import { CheckIcon, ChevronRight, CloseIcon, PhoneIcon } from './Icons';
import {
  PersonalCheckingModule,
  PersonalCreditCardsModule,
  PersonalIcsCdarsModule,
  PersonalLoansModule,
  PersonalOtherServicesModule,
  PersonalSavingsModule,
} from './app/DivisionPersonalModules';
import {
  BusinessCheckingModule,
  BusinessCreditCardsModule,
  BusinessDigitalBankingModule,
  BusinessLoansModule,
  BusinessSavingsModule,
  CreditCardProcessingModule,
  RemoteDepositModule,
  TreasuryManagementModule,
} from './app/DivisionBusinessModules';
import {
  HomeEquityModule,
  HomeLoansModule,
  InvestmentManagementModule,
  RetirementPlanningModule,
  TrustServicesModule,
} from './app/DivisionOtherModules';
import { ContactlessTapVisualizer } from './PaymentAnimations';

function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (!href || href === '#') return <span className={className}>{children}</span>;
  if (href.startsWith('#')) {
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  }
  const internal = internalRouteFor(href);
  if (internal) {
    return (
      <Link to={internal} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function QuickJump({ links }: { links: { label: string; href: string }[] }) {
  if (links.length === 0) return null;
  return (
    <aside className="real-quickjump" aria-label="Quick jump">
      <h2>Quick jump to:</h2>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <SmartLink href={link.href}>{link.label}</SmartLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function interceptRichClicks(event: MouseEvent<HTMLElement>) {
  const anchor = (event.target as HTMLElement).closest('a');
  if (!anchor) return;
  const href = anchor.getAttribute('href') ?? '';
  const internal = internalRouteFor(href);
  if (internal) {
    event.preventDefault();
    navigate(internal);
  }
}

/* ------------------------------------------------------------------ Accordion */
function AccordionSection({
  block,
  defaultOpen = false,
}: {
  block: Extract<RealBlock, { type: 'accordion' }>;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const toggle = () => setOpen((value) => !value);
  const cta = block.cta;
  const ctaToggles = !cta || !cta.href || cta.href.startsWith('#');
  const internalCta = cta?.href ? internalRouteFor(cta.href) : null;

  return (
    <section className={`real-acc${open ? ' is-open' : ''}`} onClick={interceptRichClicks}>
      <div className="real-acc-head">
        <h3 className="real-acc-title">
          <button
            type="button"
            className="real-acc-title-btn"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={toggle}
          >
            <span className="real-acc-name">{block.title}</span>
            {block.sub && <span className="real-acc-sub">{block.sub}</span>}
          </button>
        </h3>

        <div className="real-acc-mid" dangerouslySetInnerHTML={{ __html: block.mid }} />

        <div className="real-acc-cta">
          {cta &&
            (ctaToggles ? (
              <button type="button" className="rt-btn" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
                {cta.label || 'Learn More'}
              </button>
            ) : internalCta ? (
              <Link className="rt-btn" to={internalCta}>
                {cta.label || 'Learn More'}
              </Link>
            ) : (
              <a className="rt-btn" href={cta.href} target="_blank" rel="noopener noreferrer">
                {cta.label || 'Learn More'}
              </a>
            ))}
        </div>
      </div>

      {open && (
        <div className="real-acc-body" id={panelId} dangerouslySetInnerHTML={{ __html: block.body }} />
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ Tabs */
function TabsSection({ block }: { block: Extract<RealBlock, { type: 'tabs' }> }) {
  const [index, setIndex] = useState(0);
  const base = useId().replace(/:/g, '');
  const count = block.items.length;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    setIndex(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  };

  return (
    <section className="real-tabs" onClick={interceptRichClicks}>
      <div className="real-tabs-nav" role="tablist" aria-label="Product options">
        {block.items.map((item, i) => (
          <button
            key={item.title}
            id={`${base}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={i === index ? 0 : -1}
            className={`real-tab${i === index ? ' is-active' : ''}`}
            onClick={() => setIndex(i)}
            onKeyDown={onKeyDown}
          >
            {item.title}
          </button>
        ))}
      </div>
      {block.items.map((item, i) => (
        <div
          key={item.title}
          id={`${base}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${i}`}
          hidden={i !== index}
          className="real-tab-pane"
          dangerouslySetInnerHTML={{ __html: item.html }}
        />
      ))}
    </section>
  );
}

/* ------------------------------------------------------------------ Team Directory */
function TeamSection({ group }: { group: 'business' | 'mortgage' | 'wealth' | 'leadership' }) {
  const members: TeamMember[] =
    group === 'business'
      ? BUSINESS_TEAM
      : group === 'mortgage'
        ? MORTGAGE_TEAM
        : group === 'wealth'
          ? WEALTH_TEAM
          : LEADERSHIP_TEAM;

  const [selected, setSelected] = useState<TeamMember | null>(null);
  const [sent, setSent] = useState(false);

  const openModal = (member: TeamMember) => {
    setSelected(member);
    setSent(false);
  };

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <section className="real-team-section" aria-label="Team directory">
      <div className="real-team-grid">
        {members.map((member) => (
          <article key={member.id} className="real-team-card">
            <div className="real-team-top">
              <span className="real-team-avatar" aria-hidden="true">
                {member.initials}
              </span>
              <div className="real-team-meta">
                <h3>{member.name}</h3>
                <p className="real-team-role">{member.title}</p>
                {member.nmls && <p className="real-team-nmls">NMLS# {member.nmls}</p>}
                {member.branch && <p className="real-team-branch">{member.branch}</p>}
              </div>
            </div>
            {member.bio && <p className="real-team-bio">{member.bio}</p>}
            <div className="real-team-specs">
              <strong>
                {group === 'mortgage'
                  ? 'Specialties:'
                  : group === 'leadership'
                    ? 'Area of Focus:'
                    : 'See Me For:'}
              </strong>
              <ul>
                {member.specialties.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </div>
            <div className="real-team-actions">
              <a className="real-team-phone" href={`tel:${member.phone.replace(/\D/g, '')}`}>
                <PhoneIcon /> {member.phone}
              </a>
              {group !== 'leadership' && (
                <button type="button" className="rt-btn" onClick={() => openModal(member)}>
                  {group === 'wealth' ? 'Request Consultation' : 'Contact Me'}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div className="rdet-layer" onClick={() => setSelected(null)}>
          <div
            className="real-team-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="real-team-modal-head">
              <div>
                <h3 id="team-modal-title">Contact {selected.name}</h3>
                <p>{selected.title}</p>
              </div>
              <button type="button" className="app-drawer-close" aria-label="Close" onClick={() => setSelected(null)}>
                <CloseIcon />
              </button>
            </div>
            {sent ? (
              <div className="real-contact-sent" role="status">
                <span className="bank-confirm-icon">
                  <CheckIcon />
                </span>
                <h4>Message Sent</h4>
                <p>
                  Thank you! Your inquiry has been routed to <strong>{selected.name}</strong> ({selected.phone}). A
                  Citizens representative will follow up shortly.
                </p>
                <button type="button" className="rt-btn" onClick={() => setSelected(null)}>
                  Done
                </button>
              </div>
            ) : (
              <form className="real-team-form" onSubmit={submitForm}>
                <label>
                  Your Name*
                  <input required type="text" placeholder="Jane Doe" />
                </label>
                <label>
                  Your Email*
                  <input required type="email" placeholder="jane@example.com" />
                </label>
                <label>
                  Preferred Phone Number*
                  <input required type="tel" placeholder="(304) 555-0199" />
                </label>
                <label>
                  I&apos;m Interested In
                  <select defaultValue={selected.specialties[0]}>
                    {selected.specialties.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Message
                  <textarea rows={3} placeholder="How can we assist you?" />
                </label>
                <p className="real-team-disclaimer">
                  Please do not include confidential account or Social Security numbers in this message.
                </p>
                <button type="submit" className="rt-btn">
                  Send Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ Financial Calculators Suite */
function AllCalculatorsBlock() {
  const [tab, setTab] = useState<'mortgage' | 'auto' | 'cd' | 'retirement'>('mortgage');
  return (
    <section className="real-tabs">
      <div className="real-tabs-nav" role="tablist" aria-label="Financial calculators">
        {[
          ['mortgage', 'HOME MORTGAGE'],
          ['auto', 'AUTO & PERSONAL LOAN'],
          ['cd', 'CD & IRA SAVINGS'],
          ['retirement', 'RETIREMENT PLANNER'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`real-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => setTab(id as typeof tab)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="real-tab-pane">
        {tab === 'mortgage' && <HomeLoansModule />}
        {tab === 'auto' && <PersonalLoansModule />}
        {tab === 'cd' && <PersonalSavingsModule />}
        {tab === 'retirement' && <RetirementPlanningModule />}
      </div>
    </section>
  );
}

/* Dedicated interactive tool per standalone product page */
function renderProductInteractiveTool(slug: string): ReactNode {
  switch (slug) {
    case 'checking':
      return <PersonalCheckingModule />;
    case 'savings':
      return <PersonalSavingsModule />;
    case 'loans':
      return <PersonalLoansModule />;
    case 'credit-cards':
      return <PersonalCreditCardsModule />;
    case 'ics-cdars':
      return <PersonalIcsCdarsModule />;
    case 'other-services':
      return <PersonalOtherServicesModule />;
    case 'biz-checking':
      return <BusinessCheckingModule />;
    case 'biz-savings':
      return <BusinessSavingsModule />;
    case 'biz-loans':
      return <BusinessLoansModule />;
    case 'biz-digital':
      return <BusinessDigitalBankingModule />;
    case 'treasury':
      return <TreasuryManagementModule />;
    case 'remote-deposit':
      return <RemoteDepositModule />;
    case 'biz-cards':
      return <BusinessCreditCardsModule />;
    case 'card-processing':
      return <CreditCardProcessingModule />;
    case 'biz-ics-cdars':
      return <PersonalIcsCdarsModule isBusiness />;
    case 'biz-other-services':
      return <PersonalOtherServicesModule isBusiness />;
    case 'home-loans':
      return <HomeLoansModule />;
    case 'home-equity':
      return <HomeEquityModule />;
    case 'investment-mgmt':
      return <InvestmentManagementModule />;
    case 'trust-services':
      return <TrustServicesModule />;
    case 'retirement-planning':
      return <RetirementPlanningModule />;
    case 'digital-wallet':
      return <ContactlessTapVisualizer />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ Blocks */
function Block({ block, index }: { block: RealBlock; index: number }) {
  if (block.type === 'accordion') {
    return <AccordionSection block={block} defaultOpen={index === 0} />;
  }
  if (block.type === 'tabs') return <TabsSection block={block} />;
  if (block.type === 'team') return <TeamSection group={block.group} />;
  if (block.type === 'interactive') return <AllCalculatorsBlock />;
  if (block.type === 'cards') {
    return (
      <section className="real-card-block" onClick={interceptRichClicks}>
        <div className="real-card-block-head">
          <h2>{block.title}</h2>
        </div>
        <div className="real-card-block-body" dangerouslySetInnerHTML={{ __html: block.html }} />
      </section>
    );
  }
  return <section className="real-rich" onClick={interceptRichClicks} dangerouslySetInnerHTML={{ __html: block.html }} />;
}

/* ------------------------------------------------------------------ Inside page shell */
export function InsideHero({ page }: { page: Pick<RealPage, 'hero' | 'heroTitle'> }) {
  return (
    <section
      className="real-hero"
      style={{ backgroundImage: `url(${page.hero})` }}
      aria-label={`${page.heroTitle} hero image`}
    >
      <div className="real-hero-inner">
        <h2 className="real-hero-title">{page.heroTitle}</h2>
      </div>
    </section>
  );
}

export default function InsidePage({ slug }: { slug: string }) {
  const page = REAL_PAGES[slug];

  if (!page) {
    return (
      <div className="real-inside">
        <div className="real-inside-inner real-inside-missing">
          <h1 className="real-inside-h1">Page not found</h1>
          <p>
            We couldn&apos;t find that page. Try the <Link to="/">home page</Link> or{' '}
            <Link to="/contact">contact us</Link>.
          </p>
        </div>
      </div>
    );
  }

  /* Find the parent category so the visitor gets a clean sibling sub-nav bar */
  const parentCategory = BANKING_DIVISIONS.find((div) =>
    div.items.some((item) => item.pageSlug === slug),
  );
  const interactiveTool = renderProductInteractiveTool(slug);

  return (
    <div className="inside-real">
      <InsideHero page={page} />

      <div className="real-inside">
        <div className="real-inside-inner">
          {parentCategory && (
            <nav className="ddiv-subnav page-sibling-nav" aria-label={`${parentCategory.label} pages`}>
              <Link to={`/${parentCategory.id}`} className="ddiv-subtab">
                {parentCategory.label}
              </Link>
              {parentCategory.items.map((item) => (
                <Link
                  key={`${parentCategory.id}-${item.slug}`}
                  to={`/${item.pageSlug}`}
                  className={`ddiv-subtab${item.pageSlug === slug ? ' is-active' : ''}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          <div className="real-inside-top">
            <h1 className="real-inside-h1">{page.h1}</h1>
            <QuickJump links={page.sidebar} />
          </div>

          <div className="real-blocks">
            {interactiveTool}
            {page.blocks.map((block, index) => (
              <Block key={`${page.slug}-${index}`} block={block} index={index} />
            ))}
          </div>

          <div className="real-inside-cta">
            <p>Still have questions? Call us at 800.797.5790 or visit a Citizens Bank financial center.</p>
            <div className="real-inside-cta-btns">
              <Link to="/contact" className="rt-btn">
                Contact Us <ChevronRight />
              </Link>
              <Link to="/locations" className="rt-btn rt-btn--outline">
                Find a Location <ChevronRight />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
