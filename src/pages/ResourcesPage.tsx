import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Home, KeyRound } from 'lucide-react';

export function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'seller' ? 'seller' : 'buyer';

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Buyer &amp; Seller Resources</div>
          <h1 className="page-banner__title">Guided Frameworks for Every Stage</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            Clear preparation steps for buyers navigating the 518 market and homeowners preparing a
            property for architectural presentation.
          </p>

          <div style={{ marginTop: '1.5rem' }}>
            <div className="segmented-control" role="group" aria-label="Resource audience">
              <button
                type="button"
                aria-pressed={activeTab === 'buyer'}
                className="segmented-control__btn"
                onClick={() => setSearchParams({ tab: 'buyer' })}
              >
                <KeyRound size={14} aria-hidden="true" />
                <span>Buyer Resources</span>
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'seller'}
                className="segmented-control__btn"
                onClick={() => setSearchParams({ tab: 'seller' })}
              >
                <Home size={14} aria-hidden="true" />
                <span>Seller Resources</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {activeTab === 'buyer' ? (
            <div className="grid-3">
              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <ClipboardList size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>1. Define Search Criteria</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Narrow down municipal corridors, commute access, architectural style, and budget
                  parameters. Save custom filters in the Buyer Portal for structured comparison.
                </p>
              </article>

              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>2. Private Showings &amp; Review</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Request private appointments or weekend open-house slots directly from any property
                  detail page. Review mechanical systems, roof age, and lot boundaries early.
                </p>
              </article>

              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <KeyRound size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>3. Offer &amp; Attorney Diligence</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  In New York State transactions, coordinate early with local real estate counsel and
                  qualified home inspectors following offer acceptance.
                </p>
              </article>
            </div>
          ) : (
            <div className="grid-3">
              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <Home size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>1. Pre-Listing Assessment</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Walk through deferred maintenance, natural lighting, and curb appeal priorities
                  with a 518 Realty advisor before photography day.
                </p>
              </article>

              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <ClipboardList size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>2. Architectural Storytelling</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Highlight floorplan flow, documented upgrades, utility profiles, and neighborhood
                  walkability through calm editorial photography and clear fact sheets.
                </p>
              </article>

              <article className="surface-card" style={{ padding: '1.75rem' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.6rem' }}>3. Structured Showing Management</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Note: In this initial release scope, seller-facing updates are coordinated directly
                  with your advisor rather than a separate self-service seller portal.
                </p>
              </article>
            </div>
          )}

          <div
            className="surface-stone"
            style={{
              marginTop: '2.5rem',
              padding: '2rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.4rem' }}>Ready to explore properties or request an advisory call?</h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.25rem' }}>
                Jump into Property Discovery or manage your saved searches inside the Buyer Portal.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/properties" className="btn btn--primary">
                Browse Listings
              </Link>
              <Link to="/contact" className="btn btn--secondary">
                Contact Us
              </Link>
            </div>
          </div>

          <div
            id="faq-privacy"
            className="surface-card"
            style={{ marginTop: '2.5rem', padding: 'clamp(1.5rem, 3vw, 2.25rem)', scrollMarginTop: '6rem' }}
          >
            <div className="eyebrow">Frequently Asked Questions &amp; Privacy Notice</div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>
              Prototype Data Handling &amp; Brokerage FAQ
            </h2>
            <div className="grid-2">
              <div>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Are these live MLS listings or real agent profiles?
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  No. All listings carrying <code>DEMO-518-*</code> identifiers, architectural
                  photography, and advisor profiles are illustrative prototype placeholders. Live
                  RESO Web API feeds are intentionally excluded from this phase.
                </p>
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Where are enquiries, saved homes, and profile edits stored?
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  Submissions and saved items persist locally in your browser&apos;s storage for
                  demonstration continuity across reloads. No external emails are sent and no data is
                  transmitted to a production CRM server.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
