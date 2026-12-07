import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Info,
  MapPin,
  Share2,
} from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { ModalDialog } from '../components/ModalDialog';
import { PropertyCard } from '../components/PropertyCard';
import { SchematicMap } from '../components/SchematicMap';
import { InfoTip } from '../components/InfoTip';
import { PROPERTY_STATUS_HELP } from '../data/help';
import { usePrototype } from '../state/PrototypeContext';
import { formatNumber, formatPrice, getPropertyStatusBadgeClass } from '../utils/format';
import { isIllustration, thumbImageSrc } from '../utils/images';
import { NotFoundPage } from './NotFoundPage';

export function PropertyDetailPage() {
  const { id } = useParams();
  const { properties } = usePrototype();
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <NotFoundPage
        title="This listing isn’t available"
        message="The demonstration listing you’re looking for doesn’t exist or has been removed. Browse the current illustrative inventory instead."
      />
    );
  }

  // Keyed so gallery and form state reset when moving between listings.
  return <PropertyDetail key={property.id} propertyId={property.id} />;
}

function PropertyDetail({ propertyId }: { propertyId: string }) {
  const {
    properties,
    advisors,
    favorites,
    toggleFavorite,
    recordRecentlyViewed,
    adminSettings,
    pushToast,
  } = usePrototype();

  const property = properties.find((p) => p.id === propertyId)!;
  const location = useLocation();
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const backTo = typeof rawFrom === 'string' && rawFrom.startsWith('/properties') ? rawFrom : '/properties';
  const advisor = advisors.find((a) => a.id === property.agentId) ?? advisors[0];
  const isFavorited = favorites.includes(property.id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [mobileEnquiryMode, setMobileEnquiryMode] = useState<'Enquiry' | 'Showing Request' | null>(null);
  const imageCount = property.images.length;
  const showImage = (idx: number) => setActiveImageIdx((idx + imageCount) % imageCount);
  const activeSrc = property.images[activeImageIdx] ?? property.images[0];
  const pricePerSqft = property.sqft ? Math.round(property.price / property.sqft) : null;

  useEffect(() => {
    recordRecentlyViewed(property.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [property.id]);

  const related = properties
    .filter((p) => p.id !== property.id && p.category === property.category)
    .slice(0, 3);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast('Listing link copied to clipboard.');
    } catch {
      pushToast('Share URL ready in your browser address bar.');
    }
  };

  return (
    <>
      <section className="section section--compact" style={{ paddingBottom: '1.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <Link
              to={backTo}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                color: 'var(--color-forest)',
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Property Discovery</span>
            </Link>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                aria-pressed={isFavorited}
                onClick={() => toggleFavorite(property.id)}
              >
                <Heart
                  size={15}
                  aria-hidden="true"
                  fill={isFavorited ? 'currentColor' : 'none'}
                  style={isFavorited ? { color: 'var(--color-error)' } : undefined}
                />
                <span>{isFavorited ? 'Saved to Favorites' : 'Save Property'}</span>
              </button>

              <button type="button" className="btn btn--secondary btn--sm" onClick={handleShare}>
                <Share2 size={15} aria-hidden="true" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Property Header Above Fold */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <span className={getPropertyStatusBadgeClass(property.status)}>{property.status}</span>
              <span className="badge badge--stone">{property.category}</span>
              <span className="badge badge--stone">{property.propertyType}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                {property.mlsNumber}
              </span>
              <InfoTip topic="status and listing number">
                <dl>
                  <div>
                    <dt>{property.status}</dt>
                    <dd>{PROPERTY_STATUS_HELP[property.status]}</dd>
                  </div>
                  <div>
                    <dt>{property.mlsNumber}</dt>
                    <dd>
                      The listing’s reference number. Quote it when you contact an agent. “DEMO” means this
                      is a sample, not a real MLS listing.
                    </dd>
                  </div>
                </dl>
              </InfoTip>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.5rem 1.5rem' }}>
              <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.5rem)' }}>{property.title}</h1>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(1.5rem, 2.5vw, 2.15rem)',
                  fontWeight: 500,
                  color: 'var(--color-forest)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {formatPrice(property.price)}
              </div>
            </div>

            <p style={{ marginTop: '0.3rem', color: 'var(--color-slate)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: 'var(--text-sm)' }}>
              <MapPin size={15} aria-hidden="true" />
              <span>
                {property.address}, {property.city}, {property.state} {property.zip} ({property.neighborhood})
              </span>
            </p>
          </div>

          {/* Photographic Gallery */}
          <div
            className={`detail-gallery ${imageCount === 1 ? 'detail-gallery--single' : ''}`}
            role="group"
            aria-roledescription="gallery"
            aria-label={`${property.title} images`}
          >
            <div className="detail-gallery__main">
              <img
                src={activeSrc}
                className={isIllustration(activeSrc) ? 'detail-gallery__img--illustration' : undefined}
                alt={
                  isIllustration(activeSrc)
                    ? `Illustrative parcel plan for ${property.title} (not a photograph)`
                    : `${property.title} — photo ${activeImageIdx + 1} of ${imageCount}`
                }
                width={1200}
                height={750}
              />
              {imageCount > 1 && (
                <>
                  <button
                    type="button"
                    className="detail-gallery__nav detail-gallery__nav--prev"
                    aria-label="Previous photo"
                    onClick={() => showImage(activeImageIdx - 1)}
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="detail-gallery__nav detail-gallery__nav--next"
                    aria-label="Next photo"
                    onClick={() => showImage(activeImageIdx + 1)}
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                  <span className="detail-gallery__counter" aria-live="polite">
                    {activeImageIdx + 1} / {imageCount}
                  </span>
                </>
              )}
            </div>
            {imageCount > 1 && (
              <div className="detail-gallery__thumbs" role="group" aria-label="Choose a photo">
                {property.images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    className="detail-gallery__thumb-btn"
                    aria-current={activeImageIdx === index ? 'true' : undefined}
                    aria-label={`View photo ${index + 1} of ${imageCount}`}
                    onClick={() => setActiveImageIdx(index)}
                  >
                    <img src={thumbImageSrc(src)} alt="" width={400} height={300} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
          {property.mediaNote && (
            <p className="detail-gallery__note">
              <Info size={14} aria-hidden="true" />
              <span>{property.mediaNote}</span>
            </p>
          )}

          {/* Main Content + Sticky Enquiry Rail */}
          <div className="detail-layout">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', minWidth: 0 }}>
              {property.openHouseSlot && (
                <div className="alert alert--warning">
                  <Calendar size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                  <span>
                    <strong>Scheduled Open House (Demo):</strong> {property.openHouseSlot}
                  </span>
                </div>
              )}

              {/* Essential Specifications */}
              <dl className="spec-grid" aria-label="Property specifications">
                {property.beds !== null && (
                  <div>
                    <dt className="spec-grid__label">Bedrooms</dt>
                    <dd className="spec-grid__value">{property.beds}</dd>
                  </div>
                )}
                {property.baths !== null && (
                  <div>
                    <dt className="spec-grid__label">Bathrooms</dt>
                    <dd className="spec-grid__value">{property.baths}</dd>
                  </div>
                )}
                {property.sqft !== null && (
                  <div>
                    <dt className="spec-grid__label">Interior Area</dt>
                    <dd className="spec-grid__value">{formatNumber(property.sqft)} sq ft</dd>
                  </div>
                )}
                <div>
                  <dt className="spec-grid__label">Lot Size</dt>
                  <dd className="spec-grid__value">{property.lotSize}</dd>
                </div>
                <div>
                  <dt className="spec-grid__label">{property.yearBuilt ? 'Year Built' : 'Property Type'}</dt>
                  <dd className="spec-grid__value">{property.yearBuilt ?? property.propertyType}</dd>
                </div>
                {pricePerSqft !== null && (
                  <div>
                    <dt className="spec-grid__label">Price / sq ft</dt>
                    <dd className="spec-grid__value">{formatPrice(pricePerSqft)}</dd>
                  </div>
                )}
              </dl>

              {/* Architectural Description */}
              <div>
                <h2 style={{ fontSize: '1.65rem', marginBottom: '0.75rem' }}>About This Property</h2>
                <p style={{ color: 'var(--color-slate)', fontSize: 'var(--text-base)', lineHeight: 1.75 }}>
                  {property.description}
                </p>
              </div>

              {/* Features & Highlights */}
              <div className="grid-2">
                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Features &amp; Amenities</h2>
                  <ul style={{ display: 'grid', gap: '0.65rem' }}>
                    {property.features.map((feat) => (
                      <li key={feat} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                        <Check size={16} style={{ color: 'var(--color-forest)', flexShrink: 0, marginTop: '3px' }} aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Property Facts</h2>
                  <dl style={{ display: 'grid', gap: '0.75rem' }}>
                    {property.highlights.map((item) => (
                      <div
                        key={item.label}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          paddingBottom: '0.6rem',
                          borderBottom: '1px solid var(--color-border-subtle)',
                          fontSize: 'var(--text-sm)',
                        }}
                      >
                        <dt style={{ color: 'var(--color-muted)' }}>{item.label}</dt>
                        <dd style={{ margin: 0, fontWeight: 600, color: 'var(--color-charcoal)', textAlign: 'right' }}>
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Location & Map Context */}
              <div className="surface-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.35rem' }}>Location &amp; Neighborhood Context</h2>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                      {property.neighborhood} · {property.city}, {property.state} {property.zip}
                    </p>
                  </div>
                  <Link to="/properties?view=map" className="btn btn--secondary btn--sm">
                    Explore Regional Map
                  </Link>
                </div>

                <SchematicMap
                  allProperties={properties}
                  pins={[property]}
                  selectedId={property.id}
                  className="map-board--detail"
                  label={`Illustrative location schematic for ${property.address}`}
                  pinText={(p) => `${p.city} · ${formatPrice(p.price)}`}
                />
                <p className="map-split__hint">
                  {property.neighborhood} sits in the {property.mapCoords.district} area of this schematic.
                  Exact location and boundaries will come from the live listing.
                </p>
              </div>

              {/* MLS Attribution Placeholder */}
              <div className="surface-stone" style={{ padding: '1.25rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: 'var(--text-xs)', color: 'var(--color-slate)' }}>
                <Info size={17} style={{ color: 'var(--color-forest)', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <div>
                  <strong style={{ color: 'var(--color-charcoal)', display: 'block', marginBottom: '0.2rem' }}>
                    {property.mlsAttribution}
                  </strong>
                  <span>{adminSettings.mlsDisclaimer}</span>
                </div>
              </div>
            </div>

            {/* Sticky Desktop Enquiry & Showing Rail */}
            <aside className="detail-sticky-rail" aria-label="Property enquiry and advisor contact">
              <div className="surface-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingBottom: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border-subtle)' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: '3rem',
                      height: '3rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-forest)',
                      color: 'var(--color-brass-light)',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: 'var(--font-serif)',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {advisor.initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-brass)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Listing Advisor (Demo)
                    </div>
                    <Link to={`/advisors/${advisor.id}`} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', fontWeight: 500 }}>
                      {advisor.name}
                    </Link>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{advisor.phone}</div>
                  </div>
                </div>

                <EnquiryForm
                  propertyId={property.id}
                  propertyTitle={property.title}
                  defaultType="Showing Request"
                  compact
                />
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Related Listings */}
      {related.length > 0 && (
        <section className="section section--stone">
          <div className="container">
            <div className="section-header">
              <div className="section-header__copy">
                <div className="eyebrow">Similar {property.category} Listings</div>
                <h2 className="section-title">Explore comparable properties</h2>
              </div>
              <Link to={`/properties?category=${property.category}`} className="btn btn--secondary">
                View all {property.category}
              </Link>
            </div>

            <div className="grid-3">
              {related.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile Non-Obstructive Sticky Action Bar */}
      <div className="mobile-detail-cta-bar" role="region" aria-label="Quick property actions">
        <div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{property.mlsNumber}</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-forest)' }}>
            {formatPrice(property.price)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setMobileEnquiryMode('Enquiry')}
          >
            Enquire
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => setMobileEnquiryMode('Showing Request')}
          >
            Book Showing
          </button>
        </div>
      </div>

      <ModalDialog
        open={mobileEnquiryMode !== null}
        onClose={() => setMobileEnquiryMode(null)}
        title={mobileEnquiryMode === 'Showing Request' ? 'Request Private Showing' : 'Property Enquiry'}
        subtitle={property.title}
      >
        {mobileEnquiryMode && (
          <EnquiryForm
            propertyId={property.id}
            propertyTitle={property.title}
            defaultType={mobileEnquiryMode}
            compact
            onDone={() => setMobileEnquiryMode(null)}
          />
        )}
      </ModalDialog>
    </>
  );
}
