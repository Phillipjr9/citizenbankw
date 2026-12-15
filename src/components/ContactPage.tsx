import { useState, type FormEvent } from 'react';
import { CheckIcon, PhoneIcon } from './Icons';
import { InsideHero } from './InsidePage';
import { REAL_PAGES } from '../data/realPages';
import { BANK_MAILING, CONTACT_PHONES } from '../data';

const REASONS = [
  'I would like to request more information',
  'I have a question',
  'I would like to make an appointment',
  'I would like to activate SPIN Person-to-Person (P2P) Payments',
  'I would like to request more information on loan protection coverage options',
];

const PROTECTION = ['Citizens Credit Shield', 'GAP Coverage', 'TotalRestart'];

export default function ContactPage() {
  const page = REAL_PAGES.contact;
  const [sent, setSent] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [protection, setProtection] = useState(PROTECTION[0]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <div className="inside-real">
      <InsideHero page={page} />

      <div className="real-inside">
        <div className="real-inside-inner">
          <div className="real-inside-top real-inside-top--narrow">
            <h1 className="real-inside-h1">{page.h1}</h1>
          </div>

          <div className="real-contact">
            <p className="real-contact-intro">
              If you have a question or need assistance, please feel free to call or email us. Please do not send any
              personal or sensitive information through this contact form via our website.
            </p>

            {sent ? (
              <div className="real-contact-sent" role="status">
                <span className="bank-confirm-icon">
                  <CheckIcon />
                </span>
                <h2>Thank you</h2>
                <p>
                  Your message has been received. A Citizens banker will follow up using your preferred contact method.
                  For immediate help, call <a href="tel:8007975790">800.797.5790</a>.
                </p>
                <button type="button" className="rt-btn" onClick={() => setSent(false)}>
                  Send another message
                </button>
              </div>
            ) : (
              <form className="real-contact-form" onSubmit={handleSubmit}>
                <div className="real-field">
                  <label htmlFor="cf-name">Name*</label>
                  <input id="cf-name" name="your-first-name" required autoComplete="name" />
                </div>
                <div className="real-field">
                  <label htmlFor="cf-phone">Phone*</label>
                  <input id="cf-phone" name="tel-253" required type="tel" autoComplete="tel" />
                </div>
                <div className="real-field">
                  <label htmlFor="cf-email">Email*</label>
                  <input id="cf-email" name="your-email" required type="email" autoComplete="email" />
                </div>
                <div className="real-field">
                  <label htmlFor="cf-address">Address</label>
                  <input id="cf-address" name="your-address" autoComplete="street-address" />
                </div>
                <div className="real-field">
                  <label htmlFor="cf-city">City</label>
                  <input id="cf-city" name="your-city" autoComplete="address-level2" />
                </div>
                <div className="real-field">
                  <label htmlFor="cf-state">State</label>
                  <select id="cf-state" name="state" defaultValue="West Virginia">
                    <option>Select State</option>
                    <option>Maryland</option>
                    <option>Ohio</option>
                    <option>Pennsylvania</option>
                    <option>Virginia</option>
                    <option>West Virginia</option>
                  </select>
                </div>
                <div className="real-field">
                  <label htmlFor="cf-zip">Zip</label>
                  <input id="cf-zip" name="number-199" inputMode="numeric" autoComplete="postal-code" />
                </div>

                <fieldset className="real-fieldset">
                  <legend>What is your reason for contacting us today?*</legend>
                  {REASONS.map((item) => (
                    <label key={item} className="real-radio">
                      <input
                        type="radio"
                        name="reason"
                        value={item}
                        required
                        checked={reason === item}
                        onChange={() => setReason(item)}
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </fieldset>

                {reason.includes('loan protection') && (
                  <fieldset className="real-fieldset">
                    <legend>
                      If you answered &ldquo;I would like to request more information on loan protection coverage
                      options&rdquo; to the above question, which option do you want more information about?
                    </legend>
                    {PROTECTION.map((item) => (
                      <label key={item} className="real-radio">
                        <input
                          type="radio"
                          name="protection"
                          value={item}
                          checked={protection === item}
                          onChange={() => setProtection(item)}
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </fieldset>
                )}

                <div className="real-field">
                  <label htmlFor="cf-time">Best time to reach you?*</label>
                  <select id="cf-time" name="menu-196" defaultValue="Morning" required>
                    <option>Select Time of Day</option>
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                  </select>
                </div>
                <div className="real-field">
                  <label htmlFor="cf-method">How to reach you?*</label>
                  <select id="cf-method" name="menu-197" defaultValue="Call" required>
                    <option>Select Contact Method</option>
                    <option>Call</option>
                    <option>Email</option>
                  </select>
                </div>
                <div className="real-field">
                  <label htmlFor="cf-comments">Questions/Comments</label>
                  <textarea id="cf-comments" name="textarea-259" rows={5} />
                </div>

                <p className="real-contact-note">
                  Please keep in mind that communications via email are not secure. Please do not include personal
                  identifying information such as account information and social security numbers in any email you send
                  to us.
                </p>

                <button type="submit" className="rt-btn">
                  Submit
                </button>
              </form>
            )}

            <div className="real-contact-info">
              <section aria-labelledby="call-us-title">
                <h2 id="call-us-title">Call Us</h2>
                <ul className="real-contact-phones">
                  {CONTACT_PHONES.map((item) => (
                    <li key={item.label}>
                      <span>{item.label}</span>
                      <a href={`tel:${item.phone.replace(/\./g, '')}`}>{item.phone}</a>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="mail-title">
                <h2 id="mail-title">Mail · Routing Number</h2>
                <address>
                  {BANK_MAILING.name}
                  <br />
                  {BANK_MAILING.lines.map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </address>
                <p>
                  Routing Number: <strong>{BANK_MAILING.routing}</strong>
                </p>
              </section>

              <section aria-labelledby="lost-card-title" className="real-lost-card">
                <h2 id="lost-card-title">Visa Debit Card</h2>
                <h3>
                  <PhoneIcon /> Lost or stolen debit card | fraudulent activity
                </h3>
                <p>To report a lost/stolen debit card or fraudulent activity, call:</p>
                <a className="real-big-phone" href="tel:8007975790">
                  800.797.5790
                </a>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
