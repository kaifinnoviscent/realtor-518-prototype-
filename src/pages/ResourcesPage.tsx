import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Home, KeyRound } from 'lucide-react';
import { MortgageCalculator, SellerProceedsCalculator } from '../components/Calculators';
import { GUIDES, type GuideAudience } from '../data/guides';
import { usePrototype } from '../state/PrototypeContext';
import { onDemoReset } from '../utils/demoReset';

const checklistKey = (audience: GuideAudience) => `518-checklist:${audience}`;

function readChecklist(audience: GuideAudience): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(checklistKey(audience)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function Checklist({ audience }: { audience: GuideAudience }) {
  const items = GUIDES[audience].checklist;
  const [done, setDone] = useState(() => readChecklist(audience));
  useEffect(() => onDemoReset(() => setDone([])), []);
  const count = items.filter((item) => done.includes(item.id)).length;

  const toggle = (id: string, checked: boolean) => {
    const next = checked ? [...done, id] : done.filter((v) => v !== id);
    setDone(next);
    try {
      window.localStorage.setItem(checklistKey(audience), JSON.stringify(next));
    } catch {
      // Storage blocked: ticks last until the page is closed.
    }
  };

  return (
    <div className="surface-card" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
      <div>
        <h2 style={{ fontSize: '1.5rem' }}>Are you ready? A checklist</h2>
        <p role="status" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', margin: '0.25rem 0 0.6rem' }}>
          {count} of {items.length} done. Your ticks are remembered on this device.
        </p>
        <div className="progress" aria-hidden="true">
          <div className="progress__bar" style={{ width: `${(count / items.length) * 100}%` }} />
        </div>
      </div>
      <div className="form-stack">
        {items.map((item) => (
          <label key={item.id} className="checkbox-row">
            <input
              type="checkbox"
              checked={done.includes(item.id)}
              onChange={(e) => toggle(item.id, e.target.checked)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { pageContent, publishedArticles } = usePrototype();
  const activeTab: GuideAudience = searchParams.get('tab') === 'seller' ? 'seller' : 'buyer';
  const guide = GUIDES[activeTab];
  const articleCategory = activeTab === 'buyer' ? 'Buyer Guide' : 'Seller Advisory';
  const related = publishedArticles.filter((a) => a.category === articleCategory);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Buyer &amp; Seller Resources</div>
          <h1 className="page-banner__title">{pageContent.resources.title}</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            {pageContent.resources.intro}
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
                <span>I’m buying</span>
              </button>
              <button
                type="button"
                aria-pressed={activeTab === 'seller'}
                className="segmented-control__btn"
                onClick={() => setSearchParams({ tab: 'seller' })}
              >
                <Home size={14} aria-hidden="true" />
                <span>I’m selling</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        {/* Keyed by audience so checklist and calculator state never carry across tabs. */}
        <div key={activeTab} className="container" style={{ display: 'grid', gap: '3rem' }}>
          <div className="detail-layout" style={{ marginTop: 0 }}>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 'var(--text-3xl)', marginBottom: '1.25rem' }}>{guide.stepsHeading}</h2>
              <ol className="guide-steps">
                {guide.steps.map((step) => (
                  <li key={step.title} className="surface-card guide-step">
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.what}</p>
                      <p className="guide-step__tip">
                        <strong>Your part:</strong> {step.yourPart}
                      </p>
                      {step.link && <Link to={step.link.to}>{step.link.label}</Link>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <aside className="detail-sticky-rail" aria-label="Readiness checklist">
              <Checklist audience={activeTab} />
            </aside>
          </div>

          <div id="calculator" className="surface-stone" style={{ padding: 'clamp(1.25rem, 3vw, 2rem)', scrollMarginTop: '6rem' }}>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>
              {activeTab === 'buyer' ? 'Monthly payment estimator' : 'What would you keep from a sale?'}
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
              Nothing you type here is saved or sent anywhere.
            </p>
            {activeTab === 'buyer' ? <MortgageCalculator /> : <SellerProceedsCalculator />}
          </div>

          <div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>Words you will hear</h2>
            <div className="disclosure-list">
              {guide.questions.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <p className="field__hint" style={{ marginTop: '0.75rem' }}>
              General information, not legal or financial advice. Confirm details with your attorney and lender.
            </p>
          </div>

          {related.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>Further reading</h2>
              <div className="grid-3">
                {related.map((article) => (
                  <article key={article.id} className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.2rem' }}>{article.title}</h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{article.excerpt}</p>
                    <Link to={`/insights#${article.slug}`} className="btn btn--secondary btn--sm" style={{ justifySelf: 'start' }}>
                      <span>Read article</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div
            className="surface-stone"
            style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}
          >
            <div>
              <h2 style={{ fontSize: '1.4rem' }}>
                {activeTab === 'buyer' ? 'Ready to look at homes?' : 'Thinking about selling?'}
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.25rem' }}>
                {activeTab === 'buyer'
                  ? 'Search properties, or ask an agent to guide you.'
                  : 'Send us a message and an agent will arrange a first visit.'}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to={activeTab === 'buyer' ? '/properties' : '/contact'} className="btn btn--primary">
                {activeTab === 'buyer' ? 'Browse Listings' : 'Contact Us'}
              </Link>
              <Link to="/advisors" className="btn btn--secondary">
                Meet the agents
              </Link>
            </div>
          </div>

          <div
            id="faq-privacy"
            className="surface-card"
            style={{ padding: 'clamp(1.5rem, 3vw, 2.25rem)', scrollMarginTop: '6rem' }}
          >
            <div className="eyebrow">Frequently Asked Questions &amp; Privacy Notice</div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>About this demonstration</h2>
            <div className="grid-2">
              <div>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Are these real listings or real agents?
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  No. Listings marked <code>DEMO-518-*</code>, the photos and the agent profiles are
                  samples. A live MLS connection is not part of this prototype.
                </p>
              </div>
              <div>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Where do my messages and saved homes go?
                </h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                  They stay in this browser so the demo remembers them after a reload. No emails are
                  sent and nothing is transmitted to a server.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
