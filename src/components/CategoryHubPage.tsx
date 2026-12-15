import { Link } from '../router';
import { getDivision, type DivisionId } from '../data/bankingCatalog';
import { CATEGORY_HEROES } from '../data/realPages';
import { InsideHero } from './InsidePage';
import { ChevronRight } from './Icons';

export default function CategoryHubPage({ categoryId }: { categoryId: DivisionId }) {
  const category = getDivision(categoryId);
  if (!category) return null;

  const hero = CATEGORY_HEROES[category.id] ?? CATEGORY_HEROES.personal;

  return (
    <div className="inside-real">
      <InsideHero page={{ hero, heroTitle: category.label }} />

      <div className="real-inside">
        <div className="real-inside-inner">
          <nav className="ddiv-subnav page-sibling-nav" aria-label={`${category.label} pages`}>
            <Link to={`/${category.id}`} className="ddiv-subtab is-active">
              {category.label} OVERVIEW
            </Link>
            {category.items.map((item) => (
              <Link key={item.slug} to={`/${item.pageSlug}`} className="ddiv-subtab">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="real-inside-top">
            <div>
              <h1 className="real-inside-h1">{category.label}</h1>
              <p className="cat-hub-intro">{category.tagline}</p>
            </div>
          </div>

          <div className="cat-hub-grid">
            {category.items.map((item) => (
              <article key={item.slug} className="cat-hub-card">
                <div>
                  <h2>
                    <Link to={`/${item.pageSlug}`}>{item.label}</Link>
                  </h2>
                  <p>{item.summary}</p>
                </div>
                <div>
                  <Link to={`/${item.pageSlug}`} className="rt-btn">
                    Learn More <ChevronRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
