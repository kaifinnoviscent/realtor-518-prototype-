import type { PropertyListing } from '../types/domain';
import { formatCompactPrice, formatPrice } from '../utils/format';

interface SchematicMapProps {
  /** Every listing, used to place the district labels consistently. */
  allProperties: PropertyListing[];
  /** Listings shown as pins. */
  pins: PropertyListing[];
  selectedId?: string;
  onSelect?: (propertyId: string) => void;
  label: string;
  className?: string;
  pinText?: (property: PropertyListing) => string;
}

/**
 * Illustrative corridor schematic. Pin positions are relative placements stored on the
 * demo listings (mapCoords), not geocoded coordinates. This is deliberately labelled as
 * a schematic so it is never mistaken for a production map integration.
 */
export function SchematicMap({
  allProperties,
  pins,
  selectedId,
  onSelect,
  label,
  className,
  pinText = (p) => formatCompactPrice(p.price),
}: SchematicMapProps) {
  const districts = new Map<string, { x: number; y: number; n: number }>();
  for (const p of allProperties) {
    const d = districts.get(p.mapCoords.district) ?? { x: 0, y: 0, n: 0 };
    districts.set(p.mapCoords.district, { x: d.x + p.mapCoords.x, y: d.y + p.mapCoords.y, n: d.n + 1 });
  }

  return (
    <div className={`map-board ${className ?? ''}`} role="region" aria-label={label}>
      <div className="map-board__grid-lines" aria-hidden="true" />
      <div className="map-board__river" aria-hidden="true" />

      <div className="map-board__header">
        <span>518 Corridor Schematic · Demo view</span>
        <span className="map-board__scale-note">Not to geographic scale</span>
      </div>

      <div className="map-board__canvas">
        {Array.from(districts.entries()).map(([name, d]) => (
          <span
            key={name}
            className="map-board__district"
            aria-hidden="true"
            style={{ left: `${d.x / d.n}%`, top: `${Math.min(d.y / d.n + 7, 95)}%` }}
          >
            {name}
          </span>
        ))}

        {pins.map((prop) => {
          const isSelected = prop.id === selectedId;
          const text = pinText(prop);
          const accessibleName = `${prop.title}, ${formatPrice(prop.price)}, ${prop.city}`;
          return onSelect ? (
            <button
              key={prop.id}
              type="button"
              className="map-pin"
              data-property-id={prop.id}
              style={{ left: `${prop.mapCoords.x}%`, top: `${prop.mapCoords.y}%` }}
              aria-pressed={isSelected}
              aria-label={accessibleName}
              onClick={() => onSelect(prop.id)}
            >
              {text}
            </button>
          ) : (
            <span
              key={prop.id}
              className="map-pin map-pin--static"
              data-selected={isSelected ? 'true' : undefined}
              style={{ left: `${prop.mapCoords.x}%`, top: `${prop.mapCoords.y}%` }}
            >
              {text}
            </span>
          );
        })}
      </div>
    </div>
  );
}
