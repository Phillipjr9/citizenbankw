import { useEffect, useState, type CSSProperties } from 'react';
import { CARD_CONTROLS, HERO_SLIDES, PHONE_IMG, type HeroSlide } from '../data';
import { Link, internalRouteFor } from '../router';
import { ChevronLeft, ChevronRight } from './Icons';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';

const SLIDE_INTERVAL = 5000;
const PHRASE_INTERVAL = 2600;

function SlideTitle({ slide }: { slide: HeroSlide }) {
  if (slide.titleLines) {
    return (
      <>
        {slide.titleLines.map((line) => (
          <span key={line} style={{ display: 'block' }}>
            {line}
          </span>
        ))}
      </>
    );
  }
  return <>{slide.title}</>;
}

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [phrase, setPhrase] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  /* Advance the hero unless the visitor is interacting or prefers reduced motion */
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, index]);

  /* Rotate the card-controls phrase on the first slide */
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setPhrase((current) => (current + 1) % CARD_CONTROLS.length);
    }, PHRASE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const goTo = (delta: number) => {
    setIndex((current) => (current + delta + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured offers from Citizens Bank of West Virginia"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-stage">
        {HERO_SLIDES.map((slide, slideIndex) => {
          const active = slideIndex === index;
          const style = {
            backgroundImage: `url(${slide.bg})`,
            '--pos': slide.pos,
            '--mpos': slide.mpos,
          } as CSSProperties;
          return (
            <article
              key={slide.id}
              className={`hero-slide ${slide.cls}${active ? ' is-active' : ''}`}
              style={style}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${HERO_SLIDES.length}: ${slide.title ?? slide.titleLines?.join(' ')}`}
              aria-hidden={!active}
            >
              <div className="hero-shade" aria-hidden="true" />
              {slide.phone && (
                <img className="hero-phone" src={PHONE_IMG} alt="" aria-hidden="true" draggable={false} />
              )}
              <div className="hero-caption">
                <h2 className="hero-title">
                  <SlideTitle slide={slide} />
                </h2>
                {slide.rotating ? (
                  reducedMotion ? (
                    <p className="hero-sub">
                      Turn Your Card On or Off | {CARD_CONTROLS.join(' | ')}
                    </p>
                  ) : (
                    <p className="hero-sub">
                      Turn Your Card On or Off |{' '}
                      <span className="hero-rotator" key={phrase}>
                        {CARD_CONTROLS[phrase]}
                      </span>
                    </p>
                  )
                ) : (
                  <p className="hero-sub">{slide.body}</p>
                )}
                {internalRouteFor(slide.href) ? (
                  <Link className="hero-btn" to={internalRouteFor(slide.href)!} tabIndex={active ? 0 : -1}>
                    {slide.btn}
                  </Link>
                ) : (
                  <a className="hero-btn" href={slide.href} tabIndex={active ? 0 : -1}>
                    {slide.btn}
                  </a>
                )}
              </div>
            </article>
          );
        })}

        <button type="button" className="hero-arrow hero-arrow--prev" onClick={() => goTo(-1)} aria-label="Previous featured offer">
          <ChevronLeft />
        </button>
        <button type="button" className="hero-arrow hero-arrow--next" onClick={() => goTo(1)} aria-label="Next featured offer">
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
