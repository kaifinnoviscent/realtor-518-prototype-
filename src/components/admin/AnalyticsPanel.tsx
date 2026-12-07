import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrototype } from '../../state/PrototypeContext';
import { clearEvents, readEvents, type AnalyticsEvent, type AnalyticsEventName } from '../../utils/analytics';

function topLabels(events: AnalyticsEvent[], name: AnalyticsEventName, limit = 5) {
  const counts = new Map<string, number>();
  events
    .filter((e) => e.name === name)
    .forEach((e) => counts.set(e.label, (counts.get(e.label) ?? 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
}

function BarList({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) {
  const max = rows[0]?.[1] ?? 1;
  return (
    <div className="surface-card" style={{ padding: '1.5rem' }}>
      <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{title}</h2>
      {rows.length === 0 ? (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{empty}</p>
      ) : (
        <ul className="bar-list">
          {rows.map(([label, count]) => (
            <li key={label} className="bar-list__row">
              <span style={{ overflowWrap: 'anywhere' }}>{label}</span>
              <strong className="tabular-nums">{count}</strong>
              <div className="progress" aria-hidden="true">
                <div className="progress__bar" style={{ width: `${(count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AnalyticsPanel() {
  const { properties } = usePrototype();
  const [events, setEvents] = useState(readEvents);
  const total = (name: AnalyticsEventName) => events.filter((e) => e.name === name).length;

  const tiles = [
    { label: 'Pages opened', value: total('page_view'), note: 'Every public page view' },
    { label: 'Property views', value: total('property_view'), note: 'Times a listing page was opened' },
    { label: 'Properties saved', value: total('property_saved'), note: 'Hearts clicked' },
    { label: 'Messages sent', value: total('enquiry_sent'), note: 'Enquiries and showing requests' },
  ];

  const viewedProperties = topLabels(events, 'property_view').map(
    ([id, count]) => [properties.find((p) => p.id === id)?.title ?? id, count] as [string, number]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', maxWidth: '62ch' }}>
          These are real counts of what has been done on the public site <strong>in this browser</strong>.
          At launch, an analytics service collects the same events from all visitors.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Link to="/properties" className="btn btn--secondary btn--sm">
            Try the public site
          </Link>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={events.length === 0}
            onClick={() => {
              clearEvents();
              setEvents([]);
            }}
          >
            Clear counts
          </button>
        </div>
      </div>

      <div className="grid-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="metric-tile">
            <div className="metric-tile__label">{tile.label}</div>
            <div className="metric-tile__value">{tile.value}</div>
            <div className="metric-tile__note">{tile.note}</div>
          </div>
        ))}
      </div>

      <div className="grid-3" style={{ alignItems: 'start' }}>
        <BarList title="Most opened pages" rows={topLabels(events, 'page_view')} empty="No page views recorded yet." />
        <BarList title="Most viewed properties" rows={viewedProperties} empty="Open a listing on the public site and it appears here." />
        <BarList title="Most used search filters" rows={topLabels(events, 'search')} empty="Use the property search filters and they appear here." />
      </div>
    </div>
  );
}
