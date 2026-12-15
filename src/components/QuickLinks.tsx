import { QUICK_COPY, QUICK_LINKS } from '../data';
import { Link, internalRouteFor } from '../router';

export default function QuickLinks() {
  return (
    <section className="quicklinks" aria-label="Quick links">
      <div className="quicklinks-inner">
        {QUICK_LINKS.map((link, index) => {
          const internal = internalRouteFor(link.href);
          return (
            <div className="quick-item" key={link.label}>
              <h2 className="quick-title">
                {internal ? (
                  <Link to={internal}>{link.label}</Link>
                ) : (
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                )}
              </h2>
              <p>{QUICK_COPY[index]}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
