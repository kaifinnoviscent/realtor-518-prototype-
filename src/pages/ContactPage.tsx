import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { usePrototype } from '../state/PrototypeContext';

export function ContactPage() {
  const { adminSettings } = usePrototype();

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Contact 518 Realty</div>
          <h1 className="page-banner__title">Schedule a Consultation or Property Briefing</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            Reach out to our illustrative regional brokerage desk. Every message submitted here
            populates the Admin CRM Lead Inbox for client-walkthrough demonstration.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="editorial-split" style={{ alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="editorial-split__media">
                <img
                  src="/images/web/brokerage-studio.jpg"
                  alt="518 Realty consultation studio interior"
                  width={800}
                  height={600}
                />
              </div>

              <div className="surface-card" style={{ padding: '1.75rem', display: 'grid', gap: '1rem' }}>
                <h2 style={{ fontSize: '1.45rem' }}>Studio &amp; Office Details (Placeholder)</h2>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  <MapPin size={17} style={{ color: 'var(--color-forest)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>{adminSettings.officeAddress}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  <Phone size={17} style={{ color: 'var(--color-forest)', flexShrink: 0 }} aria-hidden="true" />
                  <span>{adminSettings.contactPhone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  <Mail size={17} style={{ color: 'var(--color-forest)', flexShrink: 0 }} aria-hidden="true" />
                  <span>{adminSettings.contactEmail}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  <Clock size={17} style={{ color: 'var(--color-forest)', flexShrink: 0 }} aria-hidden="true" />
                  <span>Mon–Sat · 9:00 AM – 6:00 PM · Sunday by Private Appointment (Demo)</span>
                </div>
              </div>
            </div>

            <div className="surface-card" style={{ padding: 'clamp(1.5rem, 3vw, 2.25rem)' }}>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '0.4rem' }}>Send a Message</h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.5rem' }}>
                Questions about residential representation, commercial assets, land parcels, or
                upcoming listings? Write to us below.
              </p>
              <EnquiryForm
                propertyTitle="General Brokerage & Consultation"
                defaultType="General Contact"
                allowTypeToggle={false}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
