import { useEffect, useRef, useState } from 'react';
import { PRODUCT_SLIDES } from '../data';
import { Link, internalRouteFor } from '../router';
import { ChevronLeft, ChevronRight } from './Icons';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';

const SLIDE_INTERVAL = 7000;

export default function ProductSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const count = PRODUCT_SLIDES.length;

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, count, index]);

  const goTo = (delta: number) => {
    setIndex((current) => (current + delta + count) % count);
  };

  const handleTabKeys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % count;
    if (event.key === 'ArrowLeft') next = (index - 1 + count) % count;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = count - 1;
    setIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      className="products"
      aria-roledescription="carousel"
      aria-label="Digital banking features"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="tabbar" role="tablist" aria-label="Choose a feature" onKeyDown={handleTabKeys}>
        {PRODUCT_SLIDES.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              id={`product-tab-${slide.id}`}
              className={`tab${active ? ' is-active' : ''}`}
              aria-selected={active}
              aria-controls={`product-panel-${slide.id}`}
              tabIndex={active ? 0 : -1}
              ref={(node) => {
                tabRefs.current[slideIndex] = node;
              }}
              onClick={() => setIndex(slideIndex)}
            >
              {slide.tab}
            </button>
          );
        })}
      </div>

      <div className="product-stage">
        {PRODUCT_SLIDES.map((slide, slideIndex) => {
          const active = slideIndex === index;
          return (
            <div
              key={slide.id}
              className={`product-slide${active ? ' is-active' : ''}`}
              id={`product-panel-${slide.id}`}
              role="tabpanel"
              aria-labelledby={`product-tab-${slide.id}`}
              aria-hidden={!active}
            >
              <div className="product-bg" style={{ backgroundImage: `url(${slide.bg})` }} aria-hidden="true" />
              <img className="product-device" src={slide.device} alt="" aria-hidden="true" draggable={false} />
              <div className="product-caption">
                <h3>
                  {slide.titleLines.map((line) => (
                    <span key={line} style={{ display: 'block' }}>
                      {line}
                    </span>
                  ))}
                </h3>
                <p>{slide.body}</p>
                {internalRouteFor(slide.href) ? (
                  <Link className="pill" to={internalRouteFor(slide.href)!} tabIndex={active ? 0 : -1}>
                    Learn More
                  </Link>
                ) : (
                  <a className="pill" href={slide.href} tabIndex={active ? 0 : -1}>
                    Learn More
                  </a>
                )}
              </div>
            </div>
          );
        })}

        <button type="button" className="product-arrow product-arrow--prev" onClick={() => goTo(-1)} aria-label="Previous feature">
          <ChevronLeft />
        </button>
        <button type="button" className="product-arrow product-arrow--next" onClick={() => goTo(1)} aria-label="Next feature">
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
