import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { EnquiryForm } from '../components/EnquiryForm';
import { usePrototype } from '../state/PrototypeContext';
import { NotFoundPage } from './NotFoundPage';

export function AdvisorProfilePage() {
  const { id } = useParams();
  const { advisors, properties } = usePrototype();
  const advisor = advisors.find((a) => a.id === id);

  if (!advisor) {
    return (
      <NotFoundPage
        title="This advisor profile isn’t available"
        message="The requested advisor profile does not exist in the demonstration directory. Browse our regional advisory team or current listings instead."
      />
    );
  }

  const advisorListings = properties.filter((p) => p.agentId === advisor.id);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <Link
            to="/advisors"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              color: 'var(--color-forest)',
              marginBottom: '1rem',
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Advisor Directory</span>
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem' }}>
            <div
              aria-hidden="true"
              style={{
                width: '5rem',
                height: '5rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-forest)',
                color: 'var(--color-brass-light)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--font-serif)',
                fontSize: '2rem',
                fontWeight: 600,
              }}
            >
              {advisor.initials}
            </div>
            <div>
              <span className="badge badge--brass" style={{ marginBottom: '0.5rem' }}>
                Illustrative Advisor Profile (Placeholder)
              </span>
              <h1 className="page-banner__title">{advisor.name}</h1>
              <p style={{ color: 'var(--color-slate)', marginTop: '0.25rem' }}>{advisor.role}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="detail-layout" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="surface-card" style={{ padding: '1.75rem' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Practice Overview</h2>
                <p style={{ color: 'var(--color-slate)' }}>{advisor.bio}</p>

                <div
                  style={{
                    marginTop: '1.25rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                  }}
                >
                  {advisor.specialties.map((s) => (
                    <span key={s} className="badge badge--sage">
                      {s}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: '1.5rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--color-border-subtle)',
                    display: 'grid',
                    gap: '0.6rem',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-slate)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={15} aria-hidden="true" />
                    <span>{advisor.office}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={15} aria-hidden="true" />
                    <span>{advisor.email}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={15} aria-hidden="true" />
                    <span>{advisor.phone}</span>
                  </div>
                </div>
              </div>

              <div>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
                  Represented Sample Listings ({advisorListings.length})
                </h2>
                <div className="grid-2">
                  {advisorListings.map((prop) => (
                    <PropertyCard key={prop.id} property={prop} />
                  ))}
                </div>
              </div>
            </div>

            <aside className="detail-sticky-rail">
              <div id="contact" className="surface-card" style={{ padding: '1.75rem', scrollMarginTop: '6rem' }}>
                <h2 style={{ fontSize: '1.4rem', marginBottom: '0.35rem' }}>
                  Contact {advisor.name}
                </h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
                  Your message goes to {advisor.name.split(' ')[0]}’s lead list in the staff dashboard
                  (demo only, nothing is emailed).
                </p>
                <EnquiryForm
                  key={advisor.id}
                  agentId={advisor.id}
                  propertyTitle={`Advisor Consultation — ${advisor.name}`}
                  defaultType="General Contact"
                  allowTypeToggle={false}
                  compact
                />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
