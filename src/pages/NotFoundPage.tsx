import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

interface NotFoundPageProps {
  title?: string;
  message?: string;
}

/** Shared not-found state for unknown routes and unknown listing IDs. */
export function NotFoundPage({
  title = 'We couldn’t find that page',
  message = 'The link may be out of date or mistyped. Browse current demonstration listings or return to the homepage.',
}: NotFoundPageProps) {
  return (
    <section className="section">
      <div className="container container--narrow">
        <div className="empty-state">
          <div className="empty-state__icon">
            <Compass size={22} aria-hidden="true" />
          </div>
          <h1 style={{ fontSize: '2rem' }}>{title}</h1>
          <p style={{ color: 'var(--color-slate)', maxWidth: '46ch', fontSize: 'var(--text-sm)' }}>{message}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
            <Link to="/properties" className="btn btn--primary">
              Browse Properties
            </Link>
            <Link to="/" className="btn btn--secondary">
              Go to Homepage
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
