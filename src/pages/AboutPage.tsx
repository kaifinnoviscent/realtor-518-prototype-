import { Link } from 'react-router-dom';
import { Compass, FileCheck2, Landmark, ShieldCheck } from 'lucide-react';
import { usePrototype } from '../state/PrototypeContext';

export function AboutPage() {
  const { cmsContent } = usePrototype();

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">About 518 Realty · Brokerage Philosophy</div>
          <h1 className="page-banner__title">{cmsContent.brokerageTitle}</h1>
          <p style={{ marginTop: '0.75rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            {cmsContent.brokerageSummary}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-split">
            <div className="editorial-split__media">
              <img
                src="/images/web/neighborhood-street.jpg"
                alt="Historic tree-lined residential streetscape in the 518 region"
                width={800}
                height={600}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h2 className="section-title">A boutique regional model built on clarity</h2>
              <p style={{ color: 'var(--color-slate)' }}>
                Real estate decisions across the 518 corridor span diverse property profiles—from
                restored Center Square townhomes and Delmar colonials to Saratoga estates, Troy
                mixed-use storefronts, and rural Columbia County acreage.
              </p>
              <p style={{ color: 'var(--color-slate)' }}>
                This client presentation prototype demonstrates how 518 Realty pairs calm,
                editorial property discovery with an integrated Buyer Portal and internal CRM
                workflow—keeping buyers informed and advisors organized without clutter.
              </p>

              <div className="alert alert--info">
                <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span>
                  <strong>Client Prototype Note:</strong> Brokerage address, licensing numbers,
                  team biographies, and property metrics are represented with clearly marked
                  placeholders pending final client sign-off.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--stone">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <div className="eyebrow">Practice Pillars</div>
              <h2 className="section-title">How we serve buyers, sellers &amp; investors</h2>
            </div>
          </div>

          <div className="grid-3">
            <div className="surface-card" style={{ padding: '1.75rem' }}>
              <Compass size={22} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Architectural Context</h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                Every listing presentation emphasizes structure, natural light, lot orientation, and
                documented mechanical systems rather than superficial hype.
              </p>
            </div>

            <div className="surface-card" style={{ padding: '1.75rem' }}>
              <FileCheck2 size={22} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Structured Buyer Support</h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                Registered buyers can bookmark homes, organize saved search alerts, revisit recently
                toured listings, and coordinate showings seamlessly.
              </p>
            </div>

            <div className="surface-card" style={{ padding: '1.75rem' }}>
              <Landmark size={22} style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }} aria-hidden="true" />
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Operational Accountability</h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                Every web enquiry and showing request flows directly into the brokerage CRM for
                clear advisor assignment, status tracking, and responsive follow-up.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/properties" className="btn btn--primary">
              Browse Properties
            </Link>
            <Link to="/advisors" className="btn btn--secondary">
              Meet Our Advisors
            </Link>
            <Link to="/contact" className="btn btn--secondary">
              Contact the Studio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
