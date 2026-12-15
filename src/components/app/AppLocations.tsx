import { useMemo, useState } from 'react';
import { ChevronRight, CloseIcon } from '../../components/Icons';
import { BRANCHES, BRANCH_DETAILS } from '../../data';

type Branch = (typeof BRANCHES)[number];
type Hours = { label: string; rows: string[]; open: boolean };

/** Real opening hours from the archived More Details screens. */
const HOURS: Record<string, Hours[]> = {
  Elkins: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: true },
    {
      label: 'DRIVE-THRU',
      rows: ['Monday - Thursday — 8:00am - 5:00pm', 'Friday — 8:00am - 6:00pm', 'Saturday — 8:00am - 12:00pm'],
      open: true,
    },
  ],
  Bayard: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    { label: 'DRIVE-THRU', rows: ['Monday - Friday — 8:30am - 4:30pm'], open: true },
  ],
  Beverly: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    { label: 'DRIVE-THRU', rows: ['Monday - Friday — 8:30am - 4:30pm'], open: true },
  ],
  Buckhannon: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    {
      label: 'DRIVE-THRU',
      rows: ['Monday - Thursday — 8:00am - 5:00pm', 'Friday — 8:00am - 6:00pm', 'Saturday — 9:00am - 12:00pm'],
      open: true,
    },
  ],
  'New Martinsville': [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    { label: 'DRIVE-THRU', rows: ['Monday - Friday — 8:30am - 4:30pm'], open: true },
  ],
  Parsons: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    {
      label: 'DRIVE-THRU',
      rows: ['Monday - Thursday — 8:00am - 5:00pm', 'Friday — 8:00am - 6:00pm', 'Saturday — 9:00am - 12:00pm'],
      open: true,
    },
  ],
  Snowshoe: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 4:00pm', 'Friday - Saturday — 9:00am - 5:00pm'], open: true },
    { label: 'DRIVE-THRU', rows: ['Monday - Sunday — 8:00am - 6:00pm'], open: true },
  ],
  Thomas: [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    { label: 'DRIVE-THRU', rows: ['Monday - Friday — 8:30am - 4:30pm'], open: true },
  ],
  'Oakland, MD': [
    { label: 'LOBBY', rows: ['Monday - Thursday — 9:00am - 3:00pm', 'Friday — 9:00am - 5:00pm'], open: false },
    { label: 'DRIVE-THRU', rows: ['Monday - Friday — 8:30am - 4:30pm'], open: true },
  ],
};

/** SVG map of the financial centres, styled after the app's Google map. */
function BranchMap({ active }: { active: string | null }) {
  const positions = [
    { x: 190, y: 120 }, // Buckhannon
    { x: 400, y: 250 }, // Elkins
    { x: 360, y: 330 }, // Beverly
    { x: 640, y: 100 }, // Parsons
    { x: 900, y: 210 }, // Snowshoe
    { x: 830, y: 380 }, // Thomas
    { x: 560, y: 460 }, // Bayard
    { x: 1000, y: 520 }, // New Martinsville
    { x: 1160, y: 330 }, // Oakland, MD
  ];
  return (
    <div className="rloc-map">
      <svg viewBox="0 0 1280 620" role="img" aria-label="Map of Citizens Bank of West Virginia financial centres">
        <rect width="1280" height="620" fill="#e8efe2" />
        <path d="M0 140 C180 110 320 170 470 140 S820 90 1280 130" className="rmap-road" />
        <path d="M40 620 C160 470 300 430 470 420 S900 380 1280 430" className="rmap-road" />
        <path d="M240 0 C260 170 320 260 380 620" className="rmap-water" />
        <path d="M620 0 C600 180 660 260 700 620" className="rmap-water" />
        <path d="M980 0 C960 200 1020 300 1080 620" className="rmap-water" />
        <path d="M0 300 C220 280 420 330 1280 300" className="rmap-road--minor" />
        <text x="180" y="60" className="rmap-label">
          Philippi
        </text>
        <text x="700" y="70" className="rmap-label">
          Parsons
        </text>
        <text x="1080" y="60" className="rmap-label">
          Davis
        </text>
        <text x="330" y="200" className="rmap-label">
          Belington
        </text>
        <text x="150" y="275" className="rmap-label">
          Buckhannon
        </text>
        <text x="430" y="285" className="rmap-label">
          Elkins
        </text>
        <text x="395" y="365" className="rmap-label">
          Beverly
        </text>
        <text x="520" y="455" className="rmap-label">
          Valley Bend
        </text>
        <text x="20" y="590" className="rmap-google">
          Google
        </text>
      </svg>
      <div className="rloc-zoom" aria-hidden="true">
        <span>+</span>
        <span>−</span>
      </div>
      {positions.map((pos, index) => {
        const name = BRANCHES[index]?.name;
        return (
          <button
            key={name}
            type="button"
            className={`rloc-pin${active === name ? ' is-active' : ''}`}
            style={{ left: `${(pos.x / 1280) * 100}%`, top: `${(pos.y / 620) * 100}%` }}
            aria-label={`${name} Office on map`}
            onClick={() => document.getElementById(`rloc-row-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M12 2.6a7 7 0 0 0-7 7c0 5.2 6.3 10.9 6.7 11.3a.4.4 0 0 0 .6 0c.4-.4 6.7-6.1 6.7-11.3a7 7 0 0 0-7-7Z" fill="#c33d2e" />
              <circle cx="12" cy="9.4" r="2.8" fill="#7a2418" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Real Locations screen (Play Store references r3 / r4): navy LOCATIONS bar
 * with a close button, the map, the ˅ FILTER strip, and numbered branch rows
 * whose "More Details" opens the grey header sheet with LOBBY / DRIVE-THRU hours.
 */
export default function AppLocations() {
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [atmOnly, setAtmOnly] = useState(false);
  const [detail, setDetail] = useState<Branch | null>(null);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return BRANCHES.map((branch, index) => ({ branch, index })).filter(({ branch }) => {
      if (atmOnly && !branch.atm) return false;
      if (!needle) return true;
      return (
        branch.name.toLowerCase().includes(needle) ||
        branch.city.toLowerCase().includes(needle) ||
        branch.phone.includes(needle)
      );
    });
  }, [query, atmOnly]);

  const openDetail = (branch: Branch) => {
    setDetail(branch);
  };

  return (
    <div className="rloc">
      <header className="rloc-bar">
        <span className="rloc-bar-title">LOCATIONS</span>
        <button
          type="button"
          className="rloc-close"
          aria-label="Close locations"
          onClick={() => {
            window.location.hash = '/dashboard';
          }}
        >
          <CloseIcon />
        </button>
      </header>

      <BranchMap active={detail?.name ?? null} />

      <button
        type="button"
        className="rloc-filter"
        aria-expanded={filterOpen}
        aria-controls="rloc-filter-panel"
        onClick={() => setFilterOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="m4.5 8.5 7.5 7 7.5-7" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        FILTER
      </button>

      {filterOpen && (
        <div className="rloc-filter-panel" id="rloc-filter-panel">
          <label className="rloc-filter-input">
            <span className="rlogin-sr">Search branches</span>
            <input
              type="search"
              placeholder="Search by city, name or phone"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="rloc-check">
            <input type="checkbox" checked={atmOnly} onChange={(event) => setAtmOnly(event.target.checked)} />
            Branches with an ATM
          </label>
        </div>
      )}

      <ul className="rloc-list">
        {results.map(({ branch, index }) => {
          const real = BRANCH_DETAILS[branch.name];
          return (
            <li key={branch.name} className="rloc-item" id={`rloc-row-${index}`}>
              <span className="rloc-num" aria-hidden="true">
                {index + 1}
              </span>
              <div className="rloc-main">
                <h2 className="rloc-name">{branch.name} Office</h2>
                <p className="rloc-tags">
                  <span>BRANCH</span>
                  {branch.atm && <span>ATM</span>}
                </p>
                <p className="rloc-phone">
                  <a href={`tel:${branch.phone.replace(/[^\d]/g, '')}`}>{branch.phone.replace(/\./g, '-')}</a>
                </p>
                <p className="rloc-address">
                  {branch.address.join(', ')}
                  <br />
                  {branch.city.replace(/, ([A-Z]{2}) /, ', $1 ')}
                </p>
                <button type="button" className="rloc-more" onClick={() => openDetail(branch)}>
                  More Details <ChevronRight />
                </button>
                {real?.directionsUrl && (
                  <a
                    className="rloc-directions"
                    href={real.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Get directions to ${branch.name} Office (opens in a new tab)`}
                  >
                    Get Directions
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && <p className="rloc-empty">No financial centres match your filters.</p>}

      {detail && (
        <div className="rdet-layer">
          <button
            type="button"
            className="rdet-backdrop"
            aria-label="Close details"
            tabIndex={-1}
            onClick={() => setDetail(null)}
          />
          <div className="rdet" role="dialog" aria-modal="true" aria-labelledby="rdet-title">
            <header className="rdet-bar">
              <span className="rdet-bar-title">MORE DETAILS</span>
              <button type="button" className="rloc-close" aria-label="Close details" onClick={() => setDetail(null)}>
                <CloseIcon />
              </button>
            </header>
            <div className="rdet-hero">
              <svg className="rdet-art" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
                <g fill="none" stroke="currentColor" strokeWidth="1.6">
                  <rect x="96" y="14" width="60" height="112" />
                  <rect x="30" y="52" width="46" height="74" />
                  <rect x="166" y="62" width="42" height="64" />
                  <rect x="104" y="26" width="12" height="12" />
                  <rect x="122" y="26" width="12" height="12" />
                  <rect x="140" y="26" width="12" height="12" />
                  <rect x="104" y="46" width="12" height="12" />
                  <rect x="122" y="46" width="12" height="12" />
                  <rect x="140" y="46" width="12" height="12" />
                  <rect x="104" y="66" width="12" height="12" />
                  <rect x="122" y="66" width="12" height="12" />
                  <rect x="140" y="66" width="12" height="12" />
                  <path d="M118 126v-14h16v14" />
                  <ellipse cx="46" cy="118" rx="13" ry="18" />
                  <path d="M46 126v18" />
                </g>
              </svg>
              <div className="rdet-hero-copy">
                <h2 id="rdet-title">{detail.name} Office</h2>
                <p>
                  {detail.address.join(', ')}
                  <br />
                  {detail.city}
                </p>
              </div>
            </div>

            <div className="rdet-body">
              <div className="rdet-headrow">
                <p className="rdet-tags">
                  <span>BRANCH</span>
                  {detail.atm && <span>ATM</span>}
                </p>
                <p className="rdet-call">
                  Call{' '}
                  <a href={`tel:${detail.phone.replace(/[^\d]/g, '')}`}>{detail.phone.replace(/\./g, '-')}</a>
                </p>
              </div>

              {(HOURS[detail.name] ?? []).map((section) => (
                <section key={section.label} className="rdet-hours">
                  <h3>
                    {section.label}
                    <span className={section.open ? 'is-open' : 'is-closed'}>{section.open ? 'OPEN' : 'CLOSED'}</span>
                  </h3>
                  <div className="rdet-hours-rows">
                    {section.rows.map((row) => {
                      const [days, times] = row.split(' — ');
                      return (
                        <p key={row}>
                          <span>{days}</span>
                          <span>{times}</span>
                        </p>
                      );
                    })}
                  </div>
                </section>
              ))}

              <p className="rdet-services">
                <strong>Special Services</strong>
                {(BRANCH_DETAILS[detail.name]?.services ?? detail.services).join(' · ')}
              </p>

              {BRANCH_DETAILS[detail.name]?.directionsUrl && (
                <a
                  className="rdet-directions"
                  href={BRANCH_DETAILS[detail.name].directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get Directions <ChevronRight />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
