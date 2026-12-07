import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { usePrototype } from '../state/PrototypeContext';

export function AdvisorsPage() {
  const { advisors, properties } = usePrototype();
  const [officeFilter, setOfficeFilter] = useState('');

  const offices = useMemo(
    () => Array.from(new Set(advisors.map((a) => a.office))),
    [advisors]
  );

  const visibleAdvisors = officeFilter
    ? advisors.filter((a) => a.office === officeFilter)
    : advisors;

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Advisor Directory · Illustrative Placeholder Profiles</div>
          <h1 className="page-banner__title">518 Realty Advisory Team</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            Placeholder advisor profiles demonstrating specialty tags, office locations, and
            assigned sample listings. Real agent identities and licensing credentials will be
            populated upon client onboarding.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
              Showing <strong>{visibleAdvisors.length}</strong> placeholder advisor profiles
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', width: '100%', maxWidth: '22rem' }}>
              <label htmlFor="office-filter" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-muted)' }}>
                Filter by office
              </label>
              <select
                id="office-filter"
                className="field__select"
                style={{ width: '100%', minHeight: '40px' }}
                value={officeFilter}
                onChange={(e) => setOfficeFilter(e.target.value)}
              >
                <option value="">All Regional Desks</option>
                {offices.map((office) => (
                  <option key={office} value={office}>
                    {office}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            {visibleAdvisors.map((advisor) => {
              const assignedCount = properties.filter((p) => p.agentId === advisor.id).length;
              return (
                <article
                  key={advisor.id}
                  className="surface-card"
                  style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', minWidth: 0, flex: '1 1 220px' }}>
                      <div
                        aria-hidden="true"
                        style={{
                          width: '3.75rem',
                          height: '3.75rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--color-forest)',
                          color: 'var(--color-brass-light)',
                          display: 'grid',
                          placeItems: 'center',
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.4rem',
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        {advisor.initials}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ fontSize: '1.35rem' }}>{advisor.name}</h2>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                          {advisor.role}
                        </p>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {advisor.office}
                        </p>
                      </div>
                    </div>
                    <span className="badge badge--stone">{assignedCount} Demo Listings</span>
                  </div>

                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{advisor.bio}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {advisor.specialties.map((spec) => (
                      <span key={spec} className="badge badge--sage">
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-slate)',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--color-border-subtle)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Mail size={14} aria-hidden="true" />
                      {advisor.email}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Phone size={14} aria-hidden="true" />
                      {advisor.phone}
                    </span>
                  </div>

                  <div style={{ marginTop: 'auto', display: 'flex', gap: '0.75rem' }}>
                    <Link to={`/advisors/${advisor.id}`} className="btn btn--primary btn--sm">
                      View Advisor Profile
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
