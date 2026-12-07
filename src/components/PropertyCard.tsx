import { Link, useLocation } from 'react-router-dom';
import { Bath, BedDouble, Calendar, Heart, Maximize2 } from 'lucide-react';
import type { PropertyListing } from '../types/domain';
import { usePrototype } from '../state/PrototypeContext';
import { formatNumber, formatPrice, getPropertyStatusBadgeClass } from '../utils/format';
import { cardImageProps, isIllustration } from '../utils/images';

interface PropertyCardProps {
  property: PropertyListing;
  layout?: 'grid' | 'list';
  highlight?: boolean;
}

export function PropertyCard({ property, layout = 'grid', highlight = false }: PropertyCardProps) {
  const { favorites, toggleFavorite } = usePrototype();
  const location = useLocation();
  const isFavorited = favorites.includes(property.id);
  const backState =
    location.pathname === '/properties'
      ? { from: `${location.pathname}${location.search}` }
      : undefined;

  return (
    <article
      className={`property-card ${layout === 'list' ? 'property-card--list' : ''} ${highlight ? 'property-card--highlight' : ''}`}
      data-property-id={property.id}
    >
      <div className="property-card__media">
        {/* Duplicate of the title link for pointer users; kept out of the tab order. */}
        <Link to={`/properties/${property.id}`} state={backState} tabIndex={-1} aria-hidden="true">
          <img
            {...cardImageProps(property.images[0])}
            alt={
              isIllustration(property.images[0])
                ? `Illustrative parcel plan for ${property.title} (not a photograph)`
                : `${property.title} in ${property.city}, ${property.state}`
            }
            className="property-card__img"
            width={640}
            height={480}
            loading="lazy"
          />
        </Link>
        {isIllustration(property.images[0]) && (
          <span className="property-card__media-note">Illustrative parcel graphic</span>
        )}
        <div className="property-card__top-bar">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            <span className={getPropertyStatusBadgeClass(property.status)}>{property.status}</span>
            <span className="badge badge--stone">{property.category}</span>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--round property-card__fav"
            aria-label={isFavorited ? `Remove ${property.title} from saved` : `Save ${property.title}`}
            aria-pressed={isFavorited}
            onClick={(e) => {
              e.preventDefault();
              toggleFavorite(property.id);
            }}
          >
            <Heart
              size={17}
              aria-hidden="true"
              fill={isFavorited ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      <div className="property-card__body">
        <div className="property-card__price-row">
          <span className="property-card__price">{formatPrice(property.price)}</span>
          <span className="property-card__mls">{property.mlsNumber}</span>
        </div>

        <div>
          <h3 className="property-card__title">
            <Link to={`/properties/${property.id}`} state={backState}>{property.title}</Link>
          </h3>
          <p className="property-card__address">
            {property.address}, {property.city}, {property.state} {property.zip}
          </p>
        </div>

        {property.openHouseSlot && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-brass)',
              fontWeight: 600,
            }}
          >
            <Calendar size={14} aria-hidden="true" />
            <span>Open House: {property.openHouseSlot}</span>
          </div>
        )}

        <div className="property-card__specs">
          {property.beds !== null && (
            <span className="property-card__spec">
              <BedDouble size={14} aria-hidden="true" />
              {property.beds} Beds
            </span>
          )}
          {property.baths !== null && (
            <span className="property-card__spec">
              <Bath size={14} aria-hidden="true" />
              {property.baths} Baths
            </span>
          )}
          {property.sqft !== null && (
            <span className="property-card__spec">
              <Maximize2 size={14} aria-hidden="true" />
              {formatNumber(property.sqft)} sq ft
            </span>
          )}
          <span className="property-card__spec">{property.lotSize}</span>
        </div>
      </div>
    </article>
  );
}
