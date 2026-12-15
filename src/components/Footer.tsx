import { Fragment } from 'react';
import {
  APP_BADGES,
  AWARDS,
  FOOTER_LEGAL,
  FOOTER_LINKS_1,
  FOOTER_LINKS_2,
  SOCIAL_LINKS,
} from '../data';
import { Link, internalRouteFor } from '../router';
import { FacebookIcon, InstagramIcon, LinkedInIcon } from './Icons';
import footerLogo from '../assets/img/footer-logo.png';
import equalHousing from '../assets/img/equal-housing.png';

/** Recreated Top Lender 2024 badge (the archived artwork was unavailable). */
function TopLenderBadge() {
  const rays = [-160, -140, -120, -100, -80, -60, -40, -20];
  return (
    <svg className="aw-lender" viewBox="0 0 120 134" role="img" aria-label="Top Lender 2024 — independent community bank">
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="26" y="16" width="68" height="68" transform="rotate(45 60 50)" />
        <circle cx="60" cy="50" r="23" />
      </g>
      <g stroke="currentColor" strokeWidth="1.3">
        {rays.map((angle) => {
          const rad = (angle * Math.PI) / 180;
          return (
            <line
              key={angle}
              x1={60 + Math.cos(rad) * 25}
              y1={50 + Math.sin(rad) * 25}
              x2={60 + Math.cos(rad) * 32}
              y2={50 + Math.sin(rad) * 32}
            />
          );
        })}
      </g>
      <text
        x="60"
        y="47"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif"
        fontWeight="700"
        fontSize="15"
        letterSpacing=".5"
      >
        TOP LENDER
      </text>
      <text
        x="60"
        y="62"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Barlow Condensed', 'Arial Narrow', sans-serif"
        fontWeight="600"
        fontSize="13"
        letterSpacing="1"
      >
        2024
      </text>
      <text x="60" y="112" textAnchor="middle" fill="currentColor" fontFamily="'Jost', 'Century Gothic', sans-serif" fontSize="7.4" letterSpacing=".2">
        independent community bank
      </text>
    </svg>
  );
}

const socialIcons: Record<string, React.ReactNode> = {
  Facebook: <FacebookIcon />,
  Instagram: <InstagramIcon />,
  LinkedIn: <LinkedInIcon />,
};

function FooterLink({ href, label }: { href: string; label: string }) {
  const internal = internalRouteFor(href);
  if (internal) return <Link to={internal}>{label}</Link>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-logo">
            <Link to="/" aria-label="Citizens Bank of West Virginia — home">
              <img src={footerLogo} alt="Citizens Bank of West Virginia" width={260} height={161} />
            </Link>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              {FOOTER_LINKS_1.map((link) => (
                <p key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </p>
              ))}
            </div>
            <div className="footer-col">
              {FOOTER_LINKS_2.map((link) => (
                <p key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </p>
              ))}
            </div>
            <div className="footer-apps">
              {APP_BADGES.map((badge) => (
                <a key={badge.alt} href={badge.href} target="_blank" rel="noopener noreferrer" aria-label={`${badge.alt} (opens in a new tab)`}>
                  <img src={badge.img} alt={badge.alt} width={200} height={68} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-awards">
          {AWARDS.map((award, index) => (
            <Fragment key={award.alt}>
              <img className={award.cls} src={award.img} alt={award.alt} />
              {index === 3 && <TopLenderBadge />}
            </Fragment>
          ))}
        </div>

        <div className="footer-bottom">
          <div className="footer-copy">
            <p>
              <Link to="/sitemap">Sitemap</Link> | {FOOTER_LEGAL.nmls}
            </p>
            <p>{FOOTER_LEGAL.copyright}</p>
            <p>
              <a href={FOOTER_LEGAL.poweredBy} target="_blank" rel="noopener noreferrer">
                Powered by CSI
              </a>
            </p>
          </div>
          <div className="footer-end">
            <div className="footer-social">
              {SOCIAL_LINKS.map((social) => (
                <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.label} (opens in a new tab)`}>
                  {socialIcons[social.label]}
                </a>
              ))}
            </div>
            <img className="footer-eho" src={equalHousing} alt="Equal Housing Opportunity" width={300} height={270} />
          </div>
        </div>
      </div>
    </footer>
  );
}
