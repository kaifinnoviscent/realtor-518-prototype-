import { Link } from 'react-router-dom';
import { GLOSSARY } from '../data/help';

type Readiness = 'Works in demo' | 'Partly' | 'Simulated';

const BADGE: Record<Readiness, string> = {
  'Works in demo': 'badge badge--success',
  Partly: 'badge badge--brass',
  Simulated: 'badge badge--info',
};

/** The agreed scope, line by line, with an honest note on what is real in this prototype. */
const SCOPE: {
  item: string;
  readiness: Readiness;
  note: string;
  beforeLaunch: string;
  links: { to: string; label: string }[];
}[] = [
  {
    item: 'Public website that works on desktop, tablet and mobile',
    readiness: 'Works in demo',
    note: 'Every page adapts to the screen size.',
    beforeLaunch: 'Your final wording, photos and brand assets.',
    links: [{ to: '/', label: 'Homepage' }],
  },
  {
    item: 'Homepage, navigation, search, property, agent, resources, about and contact pages',
    readiness: 'Works in demo',
    note: 'All pages are built, using sample properties and agents.',
    beforeLaunch: 'Real agent profiles, licence details and office address.',
    links: [
      { to: '/properties', label: 'Search' },
      { to: '/advisors', label: 'Agents' },
      { to: '/resources', label: 'Resources' },
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    item: 'Listings from one authorised MLS data provider',
    readiness: 'Simulated',
    note: 'Sample listings only. No MLS is connected.',
    beforeLaunch: 'Choose the provider, get their approval and access. Their display rules apply.',
    links: [{ to: '/admin?section=mls', label: 'Listing feed screen' }],
  },
  {
    item: 'Search by location, price, type, bedrooms, bathrooms and status',
    readiness: 'Works in demo',
    note: 'Filters combine and can be removed one at a time.',
    beforeLaunch: 'Confirm whether any other filters are needed.',
    links: [{ to: '/properties', label: 'Try the filters' }],
  },
  {
    item: 'Results as grid, list and map',
    readiness: 'Partly',
    note: 'Grid and list are complete. The map is a drawing that is not to scale.',
    beforeLaunch: 'Choose a map provider (this may carry a usage fee).',
    links: [{ to: '/properties?view=map', label: 'Map view' }],
  },
  {
    item: 'Buyer registration, login, profile and dashboard',
    readiness: 'Simulated',
    note: 'The screens work, but accounts exist only in this browser and are not secure.',
    beforeLaunch: 'A server with real sign-in and password reset.',
    links: [
      { to: '/register', label: 'Register' },
      { to: '/buyer', label: 'Buyer dashboard' },
    ],
  },
  {
    item: 'Favourites, saved searches, recently viewed and email alerts',
    readiness: 'Partly',
    note: 'Saving and history work. Alert emails are previewed, not sent.',
    beforeLaunch: 'An email sending service and your sender address.',
    links: [
      { to: '/buyer?tab=searches', label: 'Saved searches' },
      { to: '/buyer?tab=notifications', label: 'Email alerts' },
    ],
  },
  {
    item: 'Property enquiry and request-a-showing forms',
    readiness: 'Works in demo',
    note: 'Submissions appear in the staff dashboard. No email is sent.',
    beforeLaunch: 'Decide who is notified of new requests.',
    links: [{ to: '/properties/prop-101', label: 'A property with the form' }],
  },
  {
    item: 'Basic CRM: view, filter, status, notes, assignment and CSV export',
    readiness: 'Works in demo',
    note: 'All actions work and are kept in this browser.',
    beforeLaunch: 'A database so the whole team shares the same records.',
    links: [{ to: '/admin?section=leads', label: 'Leads' }],
  },
  {
    item: 'Administrator dashboard and content management for pages and articles',
    readiness: 'Works in demo',
    note: 'Edit homepage and page text; write, publish and delete articles. Staff sign-in is not enforced.',
    beforeLaunch: 'Staff accounts and permissions. Confirm which pages must be editable.',
    links: [
      { to: '/admin', label: 'Dashboard' },
      { to: '/admin?section=cms&tab=articles', label: 'Articles' },
    ],
  },
  {
    item: 'Search engine basics, analytics setup and production deployment',
    readiness: 'Partly',
    note: 'Page titles and descriptions and analytics events are in place. The demo is hidden from search engines and is not deployed.',
    beforeLaunch: 'Domain name, hosting choice and an analytics account; then sitemap and search indexing.',
    links: [{ to: '/admin?section=analytics', label: 'Analytics screen' }],
  },
];

export function GuidePage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Demo Guide</div>
          <h1 className="page-banner__title">How this demo works</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            Start here if you are new. It explains the parts of the website, the words used and what is
            real today. This page is for the presentation and is removed at launch.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: '3rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Three parts, three kinds of people</h2>
            <div className="grid-3">
              {[
                { title: 'Public website', who: 'For anyone', text: 'Search properties, read guides and send a message.', to: '/', cta: 'Open website' },
                { title: 'Buyer account', who: 'For visitors who sign up', text: 'Saved homes, saved searches, history and email choices.', to: '/buyer', cta: 'Open buyer account' },
                { title: 'Staff dashboard', who: 'For your team only', text: 'See who contacted you (the CRM), follow up and edit the website.', to: '/admin', cta: 'Open staff dashboard' },
              ].map((part) => (
                <div key={part.title} className="surface-card" style={{ padding: '1.5rem', display: 'grid', gap: '0.6rem', alignContent: 'start' }}>
                  <span className="badge badge--stone" style={{ justifySelf: 'start' }}>{part.who}</span>
                  <h3 style={{ fontSize: '1.35rem' }}>{part.title}</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{part.text}</p>
                  <Link to={part.to} className="btn btn--secondary btn--sm" style={{ justifySelf: 'start' }}>
                    {part.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Try the main story</h2>
            <ol className="flow">
              <li>
                <strong>Sign in as the sample buyer</strong>
                <span>
                  Use <Link to="/login" style={{ textDecoration: 'underline' }}>Sign In</Link> and choose the quick demo entry.
                </span>
              </li>
              <li>
                <strong>Ask to see a home</strong>
                <span>
                  On <Link to="/properties/prop-101" style={{ textDecoration: 'underline' }}>this property</Link>, request a showing.
                </span>
              </li>
              <li>
                <strong>Switch to staff</strong>
                <span>
                  In <Link to="/admin?section=leads" style={{ textDecoration: 'underline' }}>Leads</Link>, open the request and change its status.
                </span>
              </li>
              <li>
                <strong>Check as the buyer</strong>
                <span>
                  <Link to="/buyer?tab=enquiries" style={{ textDecoration: 'underline' }}>Enquiry history</Link> shows the new status.
                </span>
              </li>
            </ol>
          </div>

          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>What is included</h2>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {SCOPE.map((row) => (
                <article key={row.item} className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, flex: '1 1 16rem' }}>
                      {row.item}
                    </h3>
                    <span className={BADGE[row.readiness]}>{row.readiness}</span>
                  </div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{row.note}</p>
                  <p style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>Before launch:</strong> {row.beforeLaunch}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {row.links.map((link) => (
                      <Link key={link.to} to={link.to} className="btn btn--ghost btn--sm">
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Words explained</h2>
            <dl className="grid-2">
              {GLOSSARY.map((entry) => (
                <div key={entry.term} className="surface-card" style={{ padding: '1.1rem' }}>
                  <dt style={{ fontWeight: 700 }}>{entry.term}</dt>
                  <dd style={{ margin: '0.3rem 0 0', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                    {entry.meaning}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
