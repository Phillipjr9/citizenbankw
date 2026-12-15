import { useCallback, useEffect, useRef, useState } from 'react';
import { SOCIAL_POSTS } from '../data';
import { ChevronLeft, ChevronRight, PauseIcon, PlayIcon } from './Icons';
import { usePrefersReducedMotion } from '../utils/usePrefersReducedMotion';

const FEED_INTERVAL = 4500;

export default function SocialFeed() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const stepSize = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const first = track.querySelector<HTMLElement>('.social-card');
    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0;
    return (first?.offsetWidth ?? track.clientWidth * 0.8) + gap;
  };

  const scrollByDir = useCallback(
    (direction: 1 | -1) => {
      const track = trackRef.current;
      if (!track) return;
      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
      const step = stepSize();
      if (direction === 1) {
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
        if (atEnd) track.scrollTo({ left: 0, behavior });
        else track.scrollBy({ left: step, behavior });
      } else {
        const atStart = track.scrollLeft <= 8;
        if (atStart) track.scrollTo({ left: track.scrollWidth, behavior: 'auto' });
        else track.scrollBy({ left: -step, behavior });
      }
    },
    [reducedMotion],
  );

  useEffect(() => {
    if (!playing || hovered || reducedMotion) return;
    const timer = window.setInterval(() => scrollByDir(1), FEED_INTERVAL);
    return () => window.clearInterval(timer);
  }, [playing, hovered, reducedMotion, scrollByDir]);

  return (
    <section className="social" aria-labelledby="social-heading">
      <h2 className="social-title" id="social-heading">
        Get Social With Us
      </h2>

      <div
        className="social-viewport"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setHovered(true)}
        onBlurCapture={() => setHovered(false)}
      >
        <div className="social-track" ref={trackRef} tabIndex={0} role="region" aria-label="Latest social media posts">
          {SOCIAL_POSTS.map((post) => (
            <article className="social-card" key={post.alt}>
              <a href={post.href} target="_blank" rel="noopener noreferrer" aria-label={`${post.alt} (opens in a new tab)`}>
                <img src={post.img} alt={post.alt} draggable={false} />
              </a>
            </article>
          ))}
        </div>

        <button type="button" className="social-arrow social-arrow--prev" onClick={() => scrollByDir(-1)} aria-label="Previous posts">
          <ChevronLeft />
        </button>
        <button type="button" className="social-arrow social-arrow--next" onClick={() => scrollByDir(1)} aria-label="Next posts">
          <ChevronRight />
        </button>
        <button
          type="button"
          className="social-pause"
          aria-label={playing ? 'Pause automatic scrolling of posts' : 'Resume automatic scrolling of posts'}
          aria-pressed={!playing}
          onClick={() => setPlaying((value) => !value)}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
    </section>
  );
}
