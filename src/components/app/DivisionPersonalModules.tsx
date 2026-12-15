import { useState, type FormEvent } from 'react';
import { Link } from '../../router';
import { CheckIcon } from '../Icons';
import { money } from './appData';

export function PersonalCheckingModule() {
  const [selectedTier, setSelectedTier] = useState<'sec-adv' | 'cit-adv' | 'free' | 'plus'>('sec-adv');
  const [earlyDeposit, setEarlyDeposit] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const tiers = {
    'sec-adv': {
      name: 'Security Advantage Checking',
      fee: '$10 / month',
      minOpen: '$100 Minimum to Open · No Minimum Balance',
      perks: 'IDProtect® + $10k ID Theft Coverage, $300 Cell Phone Protection, Free Box of Checks, Free 2×5 Safe Deposit Box (Yr 1), 0.25% Loan Discount',
    },
    'cit-adv': {
      name: 'Citizens Advantage Checking',
      fee: '$6 / month',
      minOpen: '$100 Minimum to Open · No Minimum Balance',
      perks: 'Buyer’s Protection & Extended Warranty, $10k AD&D Insurance, Travel & Leisure Discounts, Free Notary & Cashier’s Checks',
    },
    free: {
      name: 'Free Checking',
      fee: '$0 / month',
      minOpen: '$50 Minimum to Open · No Minimum Balance',
      perks: 'Unlimited Check Writing, Free Visa® Debit Card, Free eStatements, 24/7 Online & Mobile Banking with Bill Pay',
    },
    plus: {
      name: 'Checking Plus / Money Market',
      fee: 'Interest Bearing',
      minOpen: '$1,000 Minimum to Open',
      perks: 'Tiered Competitive Interest Rates, Unlimited Check Writing (Checking Plus), Digital Banking & Sheetz Fee-Free ATMs',
    },
  };

  const active = tiers[selectedTier];

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>INTERACTIVE PERSONAL CHECKING FINDER</h3>
        <Link to="/signup" className="dmod-bar-link">
          Enroll in Digital Banking ›
        </Link>
      </header>
      <div className="dmod-body">
        {notice && (
          <p className="dmod-notice" role="status">
            {notice}
          </p>
        )}
        <div className="dmod-actions-row">
          {(Object.keys(tiers) as (keyof typeof tiers)[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`dmod-btn ${selectedTier === key ? '' : 'dmod-btn--outline'}`}
              onClick={() => setSelectedTier(key)}
            >
              {tiers[key].name.replace(' Checking', '')}
            </button>
          ))}
        </div>

        <div className="dmod-kpi-strip">
          <div>
            <span>Selected Account</span>
            <strong>{active.name}</strong>
          </div>
          <div>
            <span>Monthly Service Charge</span>
            <strong className="is-green">{active.fee}</strong>
          </div>
          <div>
            <span>Opening Requirement</span>
            <strong>{active.minOpen}</strong>
          </div>
        </div>

        <p className="dmod-sub">
          <strong>Included Benefits:</strong> {active.perks}
        </p>

        <div className="dmod-toggle-row">
          <div>
            <strong>Early Access Direct Deposit Eligible</strong>
            <small>Receive eligible payroll or federal direct deposits up to 2 days early at no extra cost.</small>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={earlyDeposit}
            className={`app-switch${earlyDeposit ? ' is-on' : ''}`}
            onClick={() => setEarlyDeposit((v) => !v)}
          >
            <span className="app-switch-knob" />
          </button>
        </div>

        <div className="dmod-actions-row">
          <button
            type="button"
            className="dmod-btn"
            onClick={() => setNotice(`Account application started for ${active.name}.`)}
          >
            Open {active.name}
          </button>
          <Link to="/locations" className="dmod-btn dmod-btn--outline">
            Visit a Financial Center
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PersonalSavingsModule() {
  const [cdDeposit, setCdDeposit] = useState(10000);
  const [cdTerm, setCdTerm] = useState<'4m' | '15m' | '60m'>('4m');
  const [age50Plus, setAge50Plus] = useState(false);
  const [iraContrib, setIraContrib] = useState(3500);
  const [notice, setNotice] = useState<string | null>(null);

  const apyMap = {
    '4m': { label: '4-Month Special CD (4.00% APY)', apy: 0.04, months: 4 },
    '15m': { label: '15-Month Special CD (3.75% APY)', apy: 0.0375, months: 15 },
    '60m': { label: '60-Month Standard CD (1.00% APY)', apy: 0.01, months: 60 },
  };
  const chosen = apyMap[cdTerm];
  const projectedInterest = cdDeposit * chosen.apy * (chosen.months / 12);
  const iraLimit = age50Plus ? 8600 : 7500;
  const remainingIra = Math.max(0, iraLimit - iraContrib);

  return (
    <div className="dmod-grid-2">
      <section className="dmod-card">
        <header className="dmod-card-bar">
          <h3>PROMOTIONAL CD YIELD CALCULATOR</h3>
        </header>
        <div className="dmod-body">
          {notice && (
            <p className="dmod-notice" role="status">
              {notice}
            </p>
          )}
          <div className="dmod-form-grid">
            <label>
              Deposit Amount ($)
              <input
                type="number"
                min={500}
                step={500}
                value={cdDeposit}
                onChange={(e) => setCdDeposit(Math.max(0, Number(e.target.value) || 0))}
              />
            </label>
            <label>
              CD Term &amp; Rate
              <select value={cdTerm} onChange={(e) => setCdTerm(e.target.value as '4m' | '15m' | '60m')}>
                <option value="4m">4-Month Special — 4.00% APY ($10k min)</option>
                <option value="15m">15-Month Special — 3.75% APY ($10k min)</option>
                <option value="60m">60-Month CD — 1.00% APY ($500 min)</option>
              </select>
            </label>
          </div>
          <div className="dmod-kpi-strip">
            <div>
              <span>Estimated Interest</span>
              <strong className="is-green">+{money(projectedInterest)}</strong>
            </div>
            <div>
              <span>Value at Maturity</span>
              <strong>{money(cdDeposit + projectedInterest)}</strong>
            </div>
          </div>
          <button
            type="button"
            className="dmod-btn"
            onClick={() => setNotice(`Rate inquiry started for ${chosen.label} (${money(cdDeposit)}).`)}
          >
            Lock In CD Rate at a Branch
          </button>
        </div>
      </section>

      <section className="dmod-card">
        <header className="dmod-card-bar">
          <h3>2026 TRADITIONAL &amp; ROTH IRA PLANNER</h3>
        </header>
        <div className="dmod-body">
          <div className="dmod-form-grid">
            <label>
              Planned 2026 Contribution ($)
              <input
                type="number"
                min={0}
                max={iraLimit}
                step={250}
                value={iraContrib}
                onChange={(e) => setIraContrib(Math.max(0, Number(e.target.value) || 0))}
              />
            </label>
          </div>
          <div className="dmod-toggle-row">
            <div>
              <strong>Age 50 or Older Catch-Up Eligible</strong>
              <small>2026 annual limit increases from $7,500 to $8,600.</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={age50Plus}
              className={`app-switch${age50Plus ? ' is-on' : ''}`}
              onClick={() => setAge50Plus((v) => !v)}
            >
              <span className="app-switch-knob" />
            </button>
          </div>
          <div className="dmod-progress-wrap">
            <div className="dmod-progress-labels">
              <span>
                {money(iraContrib)} of {money(iraLimit)} Limit
              </span>
              <strong>{money(remainingIra)} eligible remaining</strong>
            </div>
            <div className="dmod-progress-bar">
              <div style={{ width: `${Math.min(100, (iraContrib / iraLimit) * 100)}%` }} />
            </div>
          </div>
          <Link to="/contact" className="dmod-btn dmod-btn--outline">
            Speak with an IRA Specialist
          </Link>
        </div>
      </section>
    </div>
  );
}

export function PersonalLoansModule() {
  const [loanAmt, setLoanAmt] = useState(18500);
  const [months, setMonths] = useState(60);
  const [autoDebit, setAutoDebit] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const apr = autoDebit ? 0.0624 : 0.0649;
  const r = apr / 12;
  const monthly = loanAmt > 0 ? (loanAmt * r) / (1 - Math.pow(1 + r, -months)) : 0;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>CONSUMER &amp; AUTO LOAN PAYMENT ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        {notice && (
          <p className="dmod-notice" role="status">
            {notice}
          </p>
        )}
        <div className="dmod-form-grid">
          <label>
            Amount to Finance ($)
            <input
              type="number"
              min={1000}
              step={500}
              value={loanAmt}
              onChange={(e) => setLoanAmt(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Repayment Term
            <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
              <option value={36}>36 Months (3 Years)</option>
              <option value={48}>48 Months (4 Years)</option>
              <option value={60}>60 Months (5 Years)</option>
              <option value={72}>72 Months (6 Years)</option>
            </select>
          </label>
        </div>
        <div className="dmod-toggle-row">
          <div>
            <strong>Automatic Payment from Citizens Checking / Savings</strong>
            <small>Security Advantage &amp; automatic debit may qualify for a 0.25% rate discount.</small>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoDebit}
            className={`app-switch${autoDebit ? ' is-on' : ''}`}
            onClick={() => setAutoDebit((v) => !v)}
          >
            <span className="app-switch-knob" />
          </button>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Illustrative APR</span>
            <strong>{(apr * 100).toFixed(2)}%</strong>
          </div>
          <div>
            <span>Estimated Monthly Payment</span>
            <strong className="is-green">{money(monthly)}/mo</strong>
          </div>
          <div>
            <span>Total Principal &amp; Interest</span>
            <strong>{money(monthly * months)}</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <button
            type="button"
            className="dmod-btn"
            onClick={() => setNotice('Consumer loan application started — 3 minutes to apply, subject to credit approval.')}
          >
            Apply Online in 3 Minutes
          </button>
          <Link to="/contact" className="dmod-btn dmod-btn--outline">
            Ask About Credit Shield &amp; GAP
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PersonalCreditCardsModule() {
  const [cardOn, setCardOn] = useState(true);
  const [travelDest, setTravelDest] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const handleTravel = (e: FormEvent) => {
    e.preventDefault();
    if (!travelDest.trim()) return;
    setNotice(`Interactive preview: Travel notice for "${travelDest.trim()}" saved in Citizens Mobile Card Controls.`);
    setTravelDest('');
  };

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>INTERACTIVE CARD CONTROLS PREVIEW</h3>
        <span className={`dmod-pill ${cardOn ? 'is-on' : 'is-off'}`}>{cardOn ? 'CARD ON' : 'CARD OFF'}</span>
      </header>
      <div className="dmod-body">
        {notice && (
          <p className="dmod-notice" role="status">
            {notice}
          </p>
        )}
        <div className="dmod-grid-2">
          <div className="dmod-visa-visual">
            <div className="dmod-visa-top">
              <span>CITIZENS BANK OF WEST VIRGINIA</span>
              <strong>VISA PLATINUM</strong>
            </div>
            <div className="dmod-visa-num">4000 1234 5678 9010</div>
            <div className="dmod-visa-foot">
              <span>LEE M CARDHOLDER</span>
              <span>{cardOn ? 'ACTIVE' : 'LOCKED'}</span>
            </div>
          </div>

          <div className="dmod-stack">
            <div className="dmod-toggle-row">
              <div>
                <strong>Turn Your Card On or Off</strong>
                <small>Manage alerts, change your PIN, and lock misplaced cards anytime in the Citizens Mobile App.</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={cardOn}
                className={`app-switch${cardOn ? ' is-on' : ''}`}
                onClick={() => setCardOn((v) => !v)}
              >
                <span className="app-switch-knob" />
              </button>
            </div>
            <form className="dmod-subform" onSubmit={handleTravel}>
              <h4>Preview Travel Notification Setup</h4>
              <div className="dmod-form-grid">
                <label>
                  Destination State / Country
                  <input
                    type="text"
                    placeholder="e.g. Florida or Europe"
                    value={travelDest}
                    onChange={(e) => setTravelDest(e.target.value)}
                  />
                </label>
              </div>
              <button type="submit" className="dmod-btn dmod-btn--outline">
                Test Travel Notice
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PersonalIcsCdarsModule({ isBusiness = false }: { isBusiness?: boolean }) {
  const [deposit, setDeposit] = useState(isBusiness ? 1250000 : 650000);
  const [threshold, setThreshold] = useState(240000);
  const [notice, setNotice] = useState<string | null>(null);

  const banksNeeded = Math.max(1, Math.ceil(deposit / 250000));

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>
          {isBusiness
            ? 'COMMERCIAL INTRAFI® ICS & CDARS COVERAGE CALCULATOR'
            : 'INTRAFI® INSURED CASH SWEEP (ICS) & CDARS CALCULATOR'}
        </h3>
      </header>
      <div className="dmod-body">
        {notice && (
          <p className="dmod-notice" role="status">
            {notice}
          </p>
        )}
        <div className="dmod-form-grid">
          <label>
            Total Deposit / Liquidity Balance ($)
            <input
              type="number"
              min={250000}
              step={50000}
              value={deposit}
              onChange={(e) => setDeposit(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Target Checking Peg Balance ($)
            <input
              type="number"
              min={50000}
              step={10000}
              value={threshold}
              onChange={(e) => setThreshold(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>FDIC-Insured Coverage</span>
            <strong className="is-green">{money(deposit)} (100% Protected)</strong>
          </div>
          <div>
            <span>IntraFi® Network Banks Used</span>
            <strong>
              {banksNeeded} {banksNeeded === 1 ? 'Bank' : 'Banks'} (&lt;$250k per bank)
            </strong>
          </div>
          <div>
            <span>Swept Automatically via ICS®</span>
            <strong>{money(Math.max(0, deposit - threshold))}</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <button
            type="button"
            className="dmod-btn"
            onClick={() =>
              setNotice(`IntraFi® ICS / CDARS rate quote requested for ${money(deposit)} with Citizens Bank of WV.`)
            }
          >
            Request IntraFi® Rate Quote
          </button>
          <Link to="/contact" className="dmod-btn dmod-btn--outline">
            Contact a Banker
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PersonalOtherServicesModule({ isBusiness = false }: { isBusiness?: boolean }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="dmod-grid-2">
      <section className="dmod-card">
        <header className="dmod-card-bar">
          <h3>WIRE TRANSFER &amp; ROUTING QUICK REFERENCE</h3>
        </header>
        <div className="dmod-body">
          <dl className="dmod-dl">
            <div>
              <dt>Receiving Institution</dt>
              <dd>Citizens Bank of West Virginia</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>211 Third Street, Elkins, WV 26241</dd>
            </div>
            <div>
              <dt>ABA Routing Number</dt>
              <dd>
                <strong>051501150</strong>
              </dd>
            </div>
            <div>
              <dt>Foreign Currency &amp; International Wires</dt>
              <dd>Available at all 9 financial centers</dd>
            </div>
          </dl>
          <button
            type="button"
            className="dmod-btn"
            onClick={() => {
              navigator.clipboard?.writeText('Citizens Bank of West Virginia | ABA Routing: 051501150 | 211 Third Street, Elkins, WV 26241');
              setCopied(true);
            }}
          >
            {copied ? 'Copied Routing & Wire Info ✓' : 'Copy Routing & Wire Info'}
          </button>
        </div>
      </section>

      <section className="dmod-card">
        <header className="dmod-card-head">
          <h3>{isBusiness ? 'COMMERCIAL DEPOSITORY SERVICES' : 'BRANCH CONVENIENCE SERVICES'}</h3>
        </header>
        <div className="dmod-body">
          <ul className="dmod-check-list">
            <li>
              <CheckIcon /> Safe Deposit Boxes, Night Deposit Drop &amp; Coin Counters
            </li>
            <li>
              <CheckIcon /> Notary Service &amp; Medallion Signature Guarantee
            </li>
            <li>
              <CheckIcon /> Cashier&apos;s Checks, Foreign Currency &amp; After-Hours Appointments
            </li>
          </ul>
          <Link to="/locations" className="dmod-btn dmod-btn--outline">
            Find Services by Branch Location
          </Link>
        </div>
      </section>
    </div>
  );
}
