import { useState, type FormEvent } from 'react';
import { Link } from '../../router';
import { CheckIcon } from '../Icons';
import { money } from './appData';

export function BusinessCheckingModule() {
  const [monthlyItems, setMonthlyItems] = useState(180);
  const [avgBalance, setAvgBalance] = useState(8500);

  const excessItems = Math.max(0, monthlyItems - 300);
  const itemFee = excessItems * 0.25;
  const maintFee = avgBalance >= 500 ? 0 : 8;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>BUSINESS CHECKING FEE &amp; ITEM ALLOWANCE ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <p className="dmod-sub">
          Citizens Business Checking includes <strong>300 free monthly items</strong> (checks, deposits, and deposited
          items) and $0 monthly maintenance fee when you maintain a $500 minimum daily balance.
        </p>
        <div className="dmod-form-grid">
          <label>
            Estimated Monthly Items
            <input
              type="number"
              min={0}
              step={25}
              value={monthlyItems}
              onChange={(e) => setMonthlyItems(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Expected Minimum Daily Balance ($)
            <input
              type="number"
              min={0}
              step={250}
              value={avgBalance}
              onChange={(e) => setAvgBalance(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Free Monthly Items Included</span>
            <strong>300 Items/mo</strong>
          </div>
          <div>
            <span>Maintenance Fee</span>
            <strong className="is-green">{money(maintFee)}/mo</strong>
          </div>
          <div>
            <span>Estimated Total Monthly Cost</span>
            <strong className="is-green">{money(maintFee + itemFee)}/mo</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/biz-team" className="dmod-btn">
            Connect with a Business Banker
          </Link>
          <Link to="/locations" className="dmod-btn dmod-btn--outline">
            Open at a Financial Center
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BusinessSavingsModule() {
  const [principal, setPrincipal] = useState(50000);
  const [term, setTerm] = useState<'4m' | '15m'>('4m');

  const apy = term === '4m' ? 0.04 : 0.0375;
  const months = term === '4m' ? 4 : 15;
  const earned = principal * apy * (months / 12);

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>COMMERCIAL RESERVE &amp; CD YIELD ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Commercial Reserve Amount ($)
            <input
              type="number"
              min={1000}
              step={5000}
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Promotional Term
            <select value={term} onChange={(e) => setTerm(e.target.value as '4m' | '15m')}>
              <option value="4m">4-Month Special CD — 4.00% APY</option>
              <option value="15m">15-Month Special CD — 3.75% APY</option>
            </select>
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Projected Interest Earned</span>
            <strong className="is-green">+{money(earned)}</strong>
          </div>
          <div>
            <span>Maturity Balance</span>
            <strong>{money(principal + earned)}</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/biz-team" className="dmod-btn">
            Ask About Commercial CDs &amp; SEP/SIMPLE IRAs
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BusinessLoansModule() {
  const [amount, setAmount] = useState(250000);
  const [years, setYears] = useState(10);
  const [purpose, setPurpose] = useState('Commercial Real Estate');

  const rate = 0.0675 / 12;
  const n = years * 12;
  const pmt = amount > 0 ? (amount * rate) / (1 - Math.pow(1 + rate, -n)) : 0;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>COMMERCIAL &amp; SBA LOAN PAYMENT ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Financing Type
            <select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
              <option>Commercial Real Estate</option>
              <option>Equipment &amp; Fleet Financing</option>
              <option>SBA / USDA Guaranty Loan</option>
              <option>Working Capital Term Loan</option>
            </select>
          </label>
          <label>
            Loan Amount ($)
            <input
              type="number"
              min={10000}
              step={10000}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Amortization (Years)
            <select value={years} onChange={(e) => setYears(Number(e.target.value))}>
              <option value={5}>5 Years</option>
              <option value={7}>7 Years</option>
              <option value={10}>10 Years</option>
              <option value={15}>15 Years</option>
              <option value={20}>20 Years</option>
            </select>
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Facility Type</span>
            <strong>{purpose}</strong>
          </div>
          <div>
            <span>Est. Monthly Principal &amp; Interest</span>
            <strong className="is-green">{money(pmt)}/mo</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/biz-team" className="dmod-btn">
            Meet Our Commercial Lenders
          </Link>
          <Link to="/contact" className="dmod-btn dmod-btn--outline">
            Request Lending Consultation
          </Link>
        </div>
      </div>
    </section>
  );
}

export function BusinessDigitalBankingModule() {
  const [dualControl, setDualControl] = useState(true);
  const [autobooks, setAutobooks] = useState(true);

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>BUSINESS DIGITAL BANKING CAPABILITIES</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-toggle-row">
          <div>
            <strong>Multi-User Role Permissions &amp; Dual Control</strong>
            <small>Assign custom account limits and require two-person approval on ACH &amp; Wire releases.</small>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={dualControl}
            className={`app-switch${dualControl ? ' is-on' : ''}`}
            onClick={() => setDualControl((v) => !v)}
          >
            <span className="app-switch-knob" />
          </button>
        </div>
        <div className="dmod-toggle-row">
          <div>
            <strong>Autobooks® Invoicing, Tap to Pay &amp; QuickBooks® Sync</strong>
            <small>Send digital invoices, accept card/ACH payments, and export directly into QuickBooks®.</small>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autobooks}
            className={`app-switch${autobooks ? ' is-on' : ''}`}
            onClick={() => setAutobooks((v) => !v)}
          >
            <span className="app-switch-knob" />
          </button>
        </div>
        <div className="dmod-actions-row">
          <Link to="/login" className="dmod-btn">
            Sign In to Digital Banking
          </Link>
          <Link to="/biz-team" className="dmod-btn dmod-btn--outline">
            Request Business Enrollment
          </Link>
        </div>
      </div>
    </section>
  );
}

export function TreasuryManagementModule() {
  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>TREASURY MANAGEMENT SUITE OVERVIEW</h3>
      </header>
      <div className="dmod-body">
        <ul className="dmod-check-list">
          <li>
            <CheckIcon /> <strong>Payables:</strong> ACH payroll direct deposit, vendor disbursements, domestic &amp; international wires
          </li>
          <li>
            <CheckIcon /> <strong>Receivables:</strong> Pre-authorized customer ACH debit origination, Remote Deposit &amp; Clover® merchant settlement
          </li>
          <li>
            <CheckIcon /> <strong>Liquidity Management:</strong> Automated overnight ICS® &amp; CDARS® multi-million-dollar FDIC sweeps
          </li>
          <li>
            <CheckIcon /> <strong>Fraud Protection:</strong> Dual-control approvals, ACH debit blocks/filters, and real-time account alerts
          </li>
        </ul>
        <div className="dmod-actions-row">
          <Link to="/biz-team" className="dmod-btn">
            Schedule Treasury Consultation
          </Link>
        </div>
      </div>
    </section>
  );
}

export function RemoteDepositModule() {
  const [checksPerWeek, setChecksPerWeek] = useState(35);
  const tripsSavedPerYear = 52 * 2;
  const hoursSaved = Math.round(tripsSavedPerYear * 0.6);

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>REMOTE DEPOSIT TIME &amp; COST SAVINGS ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Average Checks Received per Week
            <input
              type="number"
              min={5}
              step={5}
              value={checksPerWeek}
              onChange={(e) => setChecksPerWeek(Math.max(1, Number(e.target.value) || 1))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Annual Checks Captured</span>
            <strong>{(checksPerWeek * 52).toLocaleString()} checks/yr</strong>
          </div>
          <div>
            <span>Branch Trips Eliminated</span>
            <strong className="is-green">~{tripsSavedPerYear} trips/yr</strong>
          </div>
          <div>
            <span>Staff Time Reclaimed</span>
            <strong>~{hoursSaved} hrs/yr</strong>
          </div>
        </div>
        <Link to="/biz-team" className="dmod-btn">
          Request Desktop Scanner Setup
        </Link>
      </div>
    </section>
  );
}

export function BusinessCreditCardsModule() {
  const [monthlySpend, setMonthlySpend] = useState(12500);
  const annualCashBack = monthlySpend * 12 * 0.01;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>BUSINESS CASH REWARDS PLATINUM ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Estimated Monthly Company Card Spend ($)
            <input
              type="number"
              min={500}
              step={500}
              value={monthlySpend}
              onChange={(e) => setMonthlySpend(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Introductory Offer</span>
            <strong>0% Intro APR for 12 Mos*</strong>
          </div>
          <div>
            <span>Annual Fee</span>
            <strong className="is-green">$0 Annual Fee</strong>
          </div>
          <div>
            <span>Est. 1% Annual Cash Back</span>
            <strong className="is-green">+{money(annualCashBack)}/yr</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CreditCardProcessingModule() {
  const [notice, setNotice] = useState<string | null>(null);

  const handleRequest = (e: FormEvent) => {
    e.preventDefault();
    setNotice('Complimentary Merchant Statement Analysis requested with Business Banker Richard Kump (304.637.2283).');
  };

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>REQUEST A FREE CLOVER® MERCHANT STATEMENT ANALYSIS</h3>
      </header>
      <div className="dmod-body">
        {notice ? (
          <p className="dmod-notice" role="status">
            {notice}
          </p>
        ) : (
          <form onSubmit={handleRequest} className="dmod-stack">
            <p className="dmod-sub">
              Accept EMV® chip, swipe, Apple Pay®, and Google Pay™ with Clover® Station, Mini, Flex, or Go — backed by
              local West Virginia sales &amp; service support.
            </p>
            <div className="dmod-form-grid">
              <label>
                Business Name*
                <input required type="text" placeholder="Your Business LLC" />
              </label>
              <label>
                Contact Phone*
                <input required type="tel" placeholder="(304) 555-0190" />
              </label>
              <label>
                Preferred Clover® Solution
                <select defaultValue="Clover Mini">
                  <option>Clover Station (Full Countertop POS)</option>
                  <option>Clover Mini (Compact Countertop)</option>
                  <option>Clover Go / Mobile (On-the-Go)</option>
                  <option>Statement Rate Comparison Only</option>
                </select>
              </label>
            </div>
            <div>
              <button type="submit" className="dmod-btn">
                Request Free Merchant Review
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
