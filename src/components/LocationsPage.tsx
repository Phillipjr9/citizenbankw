import { ChevronRight, PhoneIcon } from './Icons';
import { InsideHero } from './InsidePage';
import { REAL_PAGES } from '../data/realPages';
import { BRANCHES, BRANCH_DETAILS, OFFSITE_ATMS } from '../data';
import { internalRouteFor } from '../router';

const SHEETZ_URL = 'https://orderz.sheetz.com/#/main/location/search';

function QuickJump({ links }: { links: { label: string; href: string }[] }) {
  return (
    <aside className="real-quickjump" aria-label="Quick jump">
      <h2>Quick jump to:</h2>
      <ul>
        {links.map((link) => {
          const internal = internalRouteFor(link.href);
          return (
            <li key={link.label}>
              {internal ? (
                <a href={`#${internal}`}>{link.label}</a>
              ) : (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default function LocationsPage() {
  const page = REAL_PAGES.locations;

  return (
    <div className="inside-real">
      <InsideHero page={page} />

      <div className="real-inside real-inside--locations">
        <div className="real-inside-inner">
          <div className="real-inside-top">
            <h1 className="real-inside-h1">{page.h1}</h1>
            <QuickJump links={page.sidebar} />
          </div>

          <div className="real-branch-grid">
            {BRANCHES.map((branch) => {
              const real = BRANCH_DETAILS[branch.name];
              return (
                <article className="real-branch-card" key={branch.name}>
                  <h2>{branch.name}</h2>

                  <a
                    className="real-branch-link"
                    href={real?.detailsUrl ?? 'https://www.citizenswv.com/about-us/locations/'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Hours &amp; Details <ChevronRight />
                  </a>

                  <p className="real-branch-phones">
                    <a href={`tel:${branch.phone.replace(/\./g, '')}`}>{branch.phone}</a>
                    {branch.tollFree && (
                      <>
                        <br />
                        <a href={`tel:${branch.tollFree}`}>{branch.tollFree}</a>
                      </>
                    )}
                  </p>

                  <p className="real-branch-address">
                    {branch.address.join(', ')}
                    <br />
                    {branch.city}
                  </p>

                  <a
                    className="real-branch-link"
                    href={real?.directionsUrl ?? 'https://www.google.com/maps'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Directions <ChevronRight />
                  </a>

                  <p className="real-branch-services-label">Special Services</p>
                  <ul className="real-branch-services">
                    {branch.services.map((service) => (
                      <li key={service}>{service}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <section className="real-offsite" aria-labelledby="offsite-title">
            <h3 id="offsite-title">Offsite ATM Locations</h3>
            <div className="real-offsite-grid">
              {OFFSITE_ATMS.map((atm) => (
                <div key={atm.name} className="real-offsite-item">
                  <h4>{atm.name}</h4>
                  <p>
                    {atm.address.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </p>
                  <a className="real-branch-link" href={atm.directionsUrl} target="_blank" rel="noopener noreferrer">
                    Get Directions <ChevronRight />
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="real-sheetz" aria-labelledby="sheetz-title">
            <h3 id="sheetz-title">Use Sheetz ATMs free of charge</h3>
            <p>
              Citizens Bank of West Virginia customers may use Sheetz ATMs free of charge. This means you can access
              your money at hundreds of Sheetz locations in West Virginia, Maryland, North Carolina, Ohio, Pennsylvania,
              and Virginia.{' '}
              <a href={SHEETZ_URL} target="_blank" rel="noopener noreferrer">
                Find a Sheetz near you <ChevronRight />
              </a>
            </p>
          </section>

          <div className="real-inside-cta">
            <p>
              <PhoneIcon /> Need help choosing a financial center? Call our toll-free number at{' '}
              <a href="tel:8007975790">800.797.5790</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
