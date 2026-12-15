import { HELP_CARDS } from '../data';
import { Link, internalRouteFor } from '../router';
import { ChevronRightSmall } from './Icons';

export default function HelpSection() {
  return (
    <section className="help" aria-labelledby="help-heading">
      <div className="help-inner">
        <h2 className="help-title" id="help-heading">
          What can we help you with today?
        </h2>
        <div className="help-grid">
          {HELP_CARDS.map((card) => {
            const internal = internalRouteFor(card.href);
            return (
              <article className="help-card" key={card.title}>
                <div className="help-img" role="img" aria-label={card.alt} style={{ backgroundImage: `url(${card.img})` }} />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                {internal ? (
                  <Link className="learn-link" to={internal}>
                    Learn More <ChevronRightSmall />
                  </Link>
                ) : (
                  <a className="learn-link" href={card.href}>
                    Learn More <ChevronRightSmall />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
