import { useState } from 'react';
import { Link } from '../../router';
import { CheckIcon } from '../Icons';
import { money } from './appData';

export function HomeLoansModule() {
  const [homePrice, setHomePrice] = useState(245000);
  const [downPct, setDownPct] = useState(10);
  const [termYrs, setTermYrs] = useState<15 | 30>(30);

  const principal = homePrice * (1 - downPct / 100);
  const rate = termYrs === 15 ? 0.0585 : 0.0635;
  const mRate = rate / 12;
  const n = termYrs * 12;
  const pi = principal > 0 ? (principal * mRate) / (1 - Math.pow(1 + mRate, -n)) : 0;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>MORTGAGE &amp; FIRST-TIME HOMEBUYER PAYMENT ESTIMATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Home Purchase Price ($)
            <input
              type="number"
              min={50000}
              step={5000}
              value={homePrice}
              onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Down Payment (%)
            <select value={downPct} onChange={(e) => setDownPct(Number(e.target.value))}>
              <option value={3}>3% (First-Time Homebuyer)</option>
              <option value={5}>5%</option>
              <option value={10}>10%</option>
              <option value={20}>20%</option>
            </select>
          </label>
          <label>
            Loan Term
            <select value={termYrs} onChange={(e) => setTermYrs(Number(e.target.value) as 15 | 30)}>
              <option value={30}>30-Year Fixed</option>
              <option value={15}>15-Year Fixed</option>
            </select>
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Down Payment</span>
            <strong>{money((homePrice * downPct) / 100)}</strong>
          </div>
          <div>
            <span>Financed Principal</span>
            <strong>{money(principal)}</strong>
          </div>
          <div>
            <span>Est. Principal &amp; Interest</span>
            <strong className="is-green">{money(pi)}/mo</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/mortgage-specialists" className="dmod-btn">
            Contact a Local Mortgage Specialist
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeEquityModule() {
  const [homeValue, setHomeValue] = useState(280000);
  const [mortgageBal, setMortgageBal] = useState(150000);

  const maxLtv = homeValue * 0.85;
  const estEquityLine = Math.max(0, maxLtv - mortgageBal);

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>HOME EQUITY BORROWING POWER CALCULATOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Estimated Home Value ($)
            <input
              type="number"
              min={50000}
              step={5000}
              value={homeValue}
              onChange={(e) => setHomeValue(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Current Mortgage Balance ($)
            <input
              type="number"
              min={0}
              step={5000}
              value={mortgageBal}
              onChange={(e) => setMortgageBal(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Total Home Equity</span>
            <strong>{money(Math.max(0, homeValue - mortgageBal))}</strong>
          </div>
          <div>
            <span>Est. Available HELOC / Loan (85% LTV)</span>
            <strong className="is-green">{money(estEquityLine)}</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/mortgage-specialists" className="dmod-btn">
            Speak with a Lender
          </Link>
        </div>
      </div>
    </section>
  );
}

export function RetirementPlanningModule() {
  const [age, setAge] = useState(42);
  const [retireAge, setRetireAge] = useState(65);
  const [currentSaved, setCurrentSaved] = useState(145000);
  const [monthlySave, setMonthlySave] = useState(650);

  const years = Math.max(1, retireAge - age);
  const r = 0.065 / 12;
  const months = years * 12;
  const fv = currentSaved * Math.pow(1 + r, months) + monthlySave * ((Math.pow(1 + r, months) - 1) / r);
  const estMonthlyIncome = (fv * 0.04) / 12;

  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>RETIREMENT READINESS &amp; INCOME PROJECTOR</h3>
      </header>
      <div className="dmod-body">
        <div className="dmod-form-grid">
          <label>
            Current Age
            <input type="number" min={18} max={80} value={age} onChange={(e) => setAge(Number(e.target.value) || 30)} />
          </label>
          <label>
            Target Retirement Age
            <input
              type="number"
              min={age + 1}
              max={85}
              value={retireAge}
              onChange={(e) => setRetireAge(Math.max(age + 1, Number(e.target.value) || 65))}
            />
          </label>
          <label>
            Current Retirement Savings ($)
            <input
              type="number"
              min={0}
              step={5000}
              value={currentSaved}
              onChange={(e) => setCurrentSaved(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <label>
            Monthly Contribution ($)
            <input
              type="number"
              min={0}
              step={50}
              value={monthlySave}
              onChange={(e) => setMonthlySave(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
        </div>
        <div className="dmod-kpi-strip">
          <div>
            <span>Horizon</span>
            <strong>{years} Years</strong>
          </div>
          <div>
            <span>Projected Nest Egg (6.5% illustr.)</span>
            <strong className="is-green">{money(fv)}</strong>
          </div>
          <div>
            <span>Est. 4% Sustainable Monthly Income</span>
            <strong>{money(estMonthlyIncome)}/mo</strong>
          </div>
        </div>
        <div className="dmod-actions-row">
          <Link to="/wealth-team" className="dmod-btn">
            Schedule Complimentary Advisor Review
          </Link>
        </div>
      </div>
    </section>
  );
}

export function InvestmentManagementModule() {
  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>CITIZENS INVESTMENT SERVICES SOLUTIONS</h3>
      </header>
      <div className="dmod-body">
        <ul className="dmod-check-list">
          <li>
            <CheckIcon /> <strong>Managed &amp; Brokerage Accounts:</strong> Disciplined asset allocation tailored to your risk profile
          </li>
          <li>
            <CheckIcon /> <strong>Fixed &amp; Variable Annuities &amp; Life Insurance:</strong> Tax-deferred accumulation and lifetime income options
          </li>
          <li>
            <CheckIcon /> <strong>Education &amp; Employer Plans:</strong> Smart529 College Savings, 401(k), SIMPLE &amp; SEP IRAs
          </li>
        </ul>
        <div className="dmod-actions-row">
          <Link to="/wealth-team" className="dmod-btn">
            Request Complimentary Consultation
          </Link>
          <a
            href="https://client.adviceworks.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="dmod-btn dmod-btn--outline"
          >
            AdviceWorks® Client Login
          </a>
        </div>
      </div>
    </section>
  );
}

export function TrustServicesModule() {
  return (
    <section className="dmod-card">
      <header className="dmod-card-bar">
        <h3>PERSONAL TRUST &amp; ESTATE ADMINISTRATION</h3>
      </header>
      <div className="dmod-body">
        <ul className="dmod-check-list">
          <li>
            <CheckIcon /> <strong>Revocable &amp; Irrevocable Living Trusts:</strong> Professional asset management and seamless wealth transfer
          </li>
          <li>
            <CheckIcon /> <strong>Estate Settlement &amp; Executor Services:</strong> Objective fiduciary administration in coordination with your legal &amp; tax advisors
          </li>
          <li>
            <CheckIcon /> <strong>Custodial &amp; Investment Management Agency Accounts</strong>
          </li>
        </ul>
        <div className="dmod-actions-row">
          <Link to="/wealth-team" className="dmod-btn">
            Meet Our Trust Officers
          </Link>
        </div>
      </div>
    </section>
  );
}
