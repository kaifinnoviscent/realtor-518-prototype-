import { Link } from 'react-router-dom';
import { usePrototype } from '../state/PrototypeContext';

export function InsightsPage() {
  const { articles } = usePrototype();

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="eyebrow">Blog &amp; Market Information · Sample Editorial</div>
          <h1 className="page-banner__title">518 Regional Perspectives</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)', maxWidth: '62ch' }}>
            Illustrative articles and market briefs demonstrating editorial publishing layout. Live
            regional market statistics will be supplied from verified brokerage sources.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container container--narrow" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {articles.map((article) => (
            <article
              key={article.id}
              id={article.slug}
              className="surface-card"
              style={{ overflow: 'hidden', scrollMarginTop: '6rem' }}
            >
              <img
                src={article.image}
                alt={article.title}
                style={{ width: '100%', aspectRatio: '16 / 8', objectFit: 'cover' }}
                width={900}
                height={450}
              />
              <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                  <span className="badge badge--sage">{article.category}</span>
                  <span>{article.publishedAt}</span>
                  <span>· {article.readTime}</span>
                </div>

                <h2 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)' }}>{article.title}</h2>
                <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-slate)' }}>{article.excerpt}</p>

                <div style={{ display: 'grid', gap: '1.25rem', marginTop: '0.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border-subtle)' }}>
                  {article.sections.map((sec) => (
                    <div key={sec.heading}>
                      <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: '0.35rem' }}>
                        {sec.heading}
                      </h3>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{sec.body}</p>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: '0.75rem' }}>
                  <Link to="/properties" className="btn btn--secondary btn--sm">
                    Explore Matching Listings
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
