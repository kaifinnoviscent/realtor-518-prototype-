import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  Compass,
  FileText,
  Home,
  MapPin,
  Search,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { EnquiryForm } from '../components/EnquiryForm';
import { usePrototype } from '../state/PrototypeContext';
import { cardImageProps } from '../utils/images';

export function HomePage() {
  const { properties, advisors, publishedArticles, cmsContent, adminSettings } = usePrototype();
  const navigate = useNavigate();

  const [locationQuery, setLocationQuery] = useState('');
  const [category, setCategory] = useState('');
  const [propertyType, setPropertyType] = useState('');

  const countBy = (predicate: (p: (typeof properties)[number]) => boolean) => properties.filter(predicate).length;
  const categoryCounts = {
    Residential: countBy((p) => p.category === 'Residential'),
    Commercial: countBy((p) => p.category === 'Commercial'),
    Land: countBy((p) => p.category === 'Land'),
    OpenHouse: countBy((p) => p.status === 'Open House'),
  };
  const listingsLabel = (n: number) => `${n} listing${n === 1 ? '' : 's'}`;

  const featuredListings = properties
    .filter((p) => cmsContent.featuredPropertyIds.includes(p.id))
    .slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationQuery.trim()) params.set('q', locationQuery.trim());
    if (category) params.set('category', category);
    if (propertyType) params.set('propertyType', propertyType);
    navigate(`/properties${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <>
      {/* 1. Architectural Hero + Search Interface */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__media">
          <img
            src="/images/web/hero-estate.jpg"
            alt="Contemporary limestone and cedar estate home surrounded by landscaped grounds at golden hour"
            className="hero__img"
            width={1600}
            height={900}
            fetchPriority="high"
          />
          <div className="hero__scrim" aria-hidden="true" />
        </div>

        <div className="container hero__content">
          <div className="hero__copy">
            <div className="eyebrow" style={{ color: 'var(--color-brass-light)' }}>
              <span>518 Realty · Illustrative Brokerage Prototype</span>
            </div>
            <h1 id="hero-heading" className="hero__title">
              {cmsContent.heroHeadline}
            </h1>
            <p className="hero__subtitle">{cmsContent.heroSubheadline}</p>
          </div>

          <div className="hero__search-panel">
            <search>
              <form className="hero-search-form" onSubmit={handleHeroSearch} aria-label="Search properties">
                <div className="field">
                  <label className="field__label" htmlFor="hero-location">
                    Location, neighborhood, or MLS ID
                  </label>
                  <input
                    id="hero-location"
                    name="q"
                    type="search"
                    className="field__input"
                    placeholder="Saratoga Springs, Delmar, Albany, Troy…"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="hero-category">
                    Category
                  </label>
                  <select
                    id="hero-category"
                    name="category"
                    className="field__select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">All categories</option>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Land">Land &amp; Acreage</option>
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="hero-type">
                    Property type
                  </label>
                  <select
                    id="hero-type"
                    name="propertyType"
                    className="field__select"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                  >
                    <option value="">Any property type</option>
                    <option value="Single-Family">Single-Family</option>
                    <option value="Modern Estate">Modern Estate</option>
                    <option value="Townhome">Townhome</option>
                    <option value="Mixed-Use Commercial">Mixed-Use Commercial</option>
                    <option value="Retail & Office">Retail &amp; Office</option>
                    <option value="Acreage & Land">Acreage &amp; Land</option>
                  </select>
                </div>

                <button type="submit" className="btn btn--primary btn--lg">
                  <Search size={18} aria-hidden="true" />
                  <span>Explore Listings</span>
                </button>
              </form>
            </search>

            <div className="hero__quick-links">
              <span>Popular:</span>
              <Link to="/properties?status=New+Listing" className="hero__quick-link">
                New Listings
              </Link>
              <Link to="/properties?status=Open+House" className="hero__quick-link">
                Open Houses
              </Link>
              <Link to="/properties?view=map" className="hero__quick-link">
                Map View
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Discovery — immediate entry points after the hero */}
      <section className="section section--compact" aria-labelledby="categories-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <div className="eyebrow">Start Browsing</div>
              <h2 id="categories-heading" className="section-title">
                What are you looking for?
              </h2>
            </div>
          </div>

          <div className="grid-4 category-grid">
            <Link to="/properties?category=Residential" className="category-card">
              <img
                src="/images/web/prop-colonial-exterior-640.jpg"
                alt="Classic brick Georgian Colonial residential home"
                className="category-card__img"
                width={640}
                height={480}
                loading="lazy"
              />
              <div className="category-card__scrim" aria-hidden="true" />
              <div className="category-card__content">
                <Home size={20} style={{ color: 'var(--color-brass-light)', marginBottom: '0.5rem' }} aria-hidden="true" />
                <h3 className="category-card__title">Residential Homes</h3>
                <p className="category-card__meta">Estates, colonials &amp; walkable townhomes</p>
                <p className="category-card__count">{listingsLabel(categoryCounts.Residential)}</p>
              </div>
            </Link>

            <Link to="/properties?category=Commercial" className="category-card">
              <img
                src="/images/web/prop-commercial-exterior-640.jpg"
                alt="Brick heritage commercial and mixed-use building"
                className="category-card__img"
                width={640}
                height={480}
                loading="lazy"
              />
              <div className="category-card__scrim" aria-hidden="true" />
              <div className="category-card__content">
                <Building2 size={20} style={{ color: 'var(--color-brass-light)', marginBottom: '0.5rem' }} aria-hidden="true" />
                <h3 className="category-card__title">Commercial</h3>
                <p className="category-card__meta">Mixed-use storefronts &amp; studio offices</p>
                <p className="category-card__count">{listingsLabel(categoryCounts.Commercial)}</p>
              </div>
            </Link>

            <Link to="/properties?category=Land" className="category-card">
              <img
                src="/images/web/land-parcel-ridge.svg"
                alt="Illustrative parcel plan graphic with contour lines and woodland (not a photograph)"
                className="category-card__img"
                width={640}
                height={480}
                loading="lazy"
              />
              <div className="category-card__scrim" aria-hidden="true" />
              <div className="category-card__content">
                <Trees size={20} style={{ color: 'var(--color-brass-light)', marginBottom: '0.5rem' }} aria-hidden="true" />
                <h3 className="category-card__title">Land &amp; Acreage</h3>
                <p className="category-card__meta">Wooded ridge &amp; meadow building lots</p>
                <p className="category-card__count">{listingsLabel(categoryCounts.Land)}</p>
              </div>
            </Link>

            <Link to="/properties?status=Open+House" className="category-card">
              <img
                src="/images/web/prop-townhome-exterior-640.jpg"
                alt="Historic neighborhood townhome hosting an open house"
                className="category-card__img"
                width={640}
                height={480}
                loading="lazy"
              />
              <div className="category-card__scrim" aria-hidden="true" />
              <div className="category-card__content">
                <Calendar size={20} style={{ color: 'var(--color-brass-light)', marginBottom: '0.5rem' }} aria-hidden="true" />
                <h3 className="category-card__title">Open Houses</h3>
                <p className="category-card__meta">Scheduled weekend viewings</p>
                <p className="category-card__count">{listingsLabel(categoryCounts.OpenHouse)}</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Featured Property Listings */}
      <section className="section section--stone" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <div className="eyebrow">Curated Portfolio · Demonstration Inventory</div>
              <h2 id="featured-heading" className="section-title">
                Featured properties across the 518 region
              </h2>
              <p className="section-subtitle">
                A few sample homes, commercial buildings and land parcels worth a look.
              </p>
            </div>
            <Link to="/properties" className="btn btn--secondary">
              <span>View all listings ({properties.length})</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          {featuredListings.length > 0 ? (
            <div className="grid-3">
              {featuredListings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p style={{ color: 'var(--color-slate)', fontSize: 'var(--text-sm)' }}>
                No featured listings are selected right now. Browse the full demonstration inventory instead.
              </p>
              <Link to="/properties" className="btn btn--primary btn--sm">
                Browse All Listings
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 4. Brokerage Introduction */}
      <section className="section" aria-labelledby="brokerage-heading">
        <div className="container">
          <div className="editorial-split">
            <div className="editorial-split__media">
              <img
                src="/images/web/brokerage-studio.jpg"
                alt="518 Realty architectural consultation studio with walnut table and forest green seating"
                width={800}
                height={600}
                loading="lazy"
              />
            </div>

            <div>
              <div className="eyebrow">About 518 Realty</div>
              <h2 id="brokerage-heading" className="section-title">
                {cmsContent.brokerageTitle}
              </h2>
              <p style={{ marginTop: '1rem', color: 'var(--color-slate)', fontSize: 'var(--text-lg)' }}>
                {cmsContent.brokerageSummary}
              </p>

              <div className="pillar-list">
                <div className="pillar-item">
                  <div className="pillar-item__icon">
                    <Compass size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                      Neighborhood-level perspective
                    </h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.2rem' }}>
                      Practical insight across Saratoga Springs, Albany historic districts, Bethlehem,
                      Niskayuna, Troy, and surrounding valleys.
                    </p>
                  </div>
                </div>

                <div className="pillar-item">
                  <div className="pillar-item__icon">
                    <FileText size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                      Clear documentation from tour to closing
                    </h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.2rem' }}>
                      Organized Buyer Portal records for saved searches, enquiries, showing schedules,
                      and property disclosures.
                    </p>
                  </div>
                </div>

                <div className="pillar-item">
                  <div className="pillar-item__icon">
                    <ShieldCheck size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
                      Stewardship over sales volume
                    </h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.2rem' }}>
                      Unrushed private viewings and candid property evaluations tailored to long-term fit.
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/about" className="btn btn--primary">
                  Our Approach
                </Link>
                <Link to="/advisors" className="btn btn--secondary">
                  Meet the Advisors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Agents: who to contact */}
      <section className="section section--stone" aria-labelledby="advisors-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <div className="eyebrow">Our Agents · Sample Profiles</div>
              <h2 id="advisors-heading" className="section-title">
                Who can help you
              </h2>
              <p className="section-subtitle">
                Pick the agent who knows the area or type of property you care about and send them a
                message. It goes straight to that person.
              </p>
            </div>
            <Link to="/advisors" className="btn btn--secondary">
              <span>See all agents</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid-4">
            {advisors.map((advisor) => (
              <article key={advisor.id} className="surface-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: '3.25rem',
                      height: '3.25rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-forest)',
                      color: 'var(--color-brass-light)',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.25rem',
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {advisor.initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ fontSize: '1.2rem' }}>{advisor.name}</h3>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                      {advisor.office}
                    </p>
                  </div>
                </div>

                <div>
                  <p style={{ fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Ask me about
                  </p>
                  <ul style={{ display: 'grid', gap: '0.2rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                    {advisor.specialties.map((spec) => (
                      <li key={spec}>{spec}</li>
                    ))}
                  </ul>
                </div>

                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 'auto' }}>
                  Speaks {advisor.languages.join(' & ')} ·{' '}
                  {listingsLabel(countBy((p) => p.agentId === advisor.id))}
                </p>

                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <Link to={`/advisors/${advisor.id}#contact`} className="btn btn--primary btn--sm btn--full">
                    Message {advisor.name.split(' ')[0]}
                  </Link>
                  <Link to={`/advisors/${advisor.id}`} className="btn btn--secondary btn--sm btn--full">
                    Profile &amp; listings
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Buyer & Seller Resources + Market Insights */}
      <section className="section" aria-labelledby="resources-heading">
        <div className="container">
          <div className="section-header">
            <div className="section-header__copy">
              <div className="eyebrow">Guides &amp; Market Intelligence</div>
              <h2 id="resources-heading" className="section-title">
                Practical resources for buyers &amp; sellers
              </h2>
            </div>
            <Link to="/insights" className="btn btn--secondary">
              <span>All Market Insights</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
            <div className="surface-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <span className="badge badge--sage" style={{ alignSelf: 'flex-start' }}>
                For Buyers
              </span>
              <h3 style={{ fontSize: '1.65rem' }}>Buyer Preparation &amp; Portal Guide</h3>
              <p style={{ color: 'var(--color-slate)', fontSize: 'var(--text-sm)' }}>
                Save preferred residences, organize recurring search alerts, track showing requests,
                and review neighborhood considerations before touring.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: 'auto' }}>
                <Link to="/resources?tab=buyer" className="btn btn--primary btn--sm">
                  Explore Buyer Guide
                </Link>
                <Link to="/buyer" className="btn btn--secondary btn--sm">
                  Open Buyer Portal
                </Link>
              </div>
            </div>

            <div className="surface-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <span className="badge badge--brass" style={{ alignSelf: 'flex-start' }}>
                For Sellers
              </span>
              <h3 style={{ fontSize: '1.65rem' }}>Seller Positioning &amp; Readiness</h3>
              <p style={{ color: 'var(--color-slate)', fontSize: 'var(--text-sm)' }}>
                Architectural photography standards, pre-listing maintenance checklists, and calm
                private-showing coordination with our brokerage team.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: 'auto' }}>
                <Link to="/resources?tab=seller" className="btn btn--primary btn--sm">
                  Explore Seller Guide
                </Link>
                <Link to="/contact" className="btn btn--secondary btn--sm">
                  Request Consultation
                </Link>
              </div>
            </div>
          </div>

          <div className="grid-3">
            {publishedArticles.slice(0, 3).map((article) => (
              <article key={article.id} className="surface-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <img
                  {...cardImageProps(article.image)}
                  alt=""
                  style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }}
                  width={640}
                  height={400}
                  loading="lazy"
                />
                <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                    <span className="badge badge--stone">{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem' }}>{article.title}</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>{article.excerpt}</p>
                  <Link
                    to={`/insights#${article.slug}`}
                    style={{
                      marginTop: 'auto',
                      paddingTop: '0.5rem',
                      fontSize: 'var(--text-sm)',
                      fontWeight: 600,
                      color: 'var(--color-forest)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <span>Read editorial brief</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Strong Enquiry / Contact Section */}
      <section className="section section--forest" aria-labelledby="home-enquiry-heading">
        <div className="container">
          <div className="editorial-split">
            <div>
              <div className="eyebrow">Private Consultation</div>
              <h2 id="home-enquiry-heading" className="section-title" style={{ fontSize: 'var(--text-4xl)' }}>
                Speak directly with a 518 Realty advisor.
              </h2>
              <p className="section-subtitle" style={{ marginTop: '1rem' }}>
                Whether you are exploring neighborhoods across the region, requesting a private
                viewing, or preparing a property for market, send a note to start a focused
                conversation.
              </p>

              <div
                style={{
                  marginTop: '2rem',
                  display: 'grid',
                  gap: '1rem',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(216,190,144,0.25)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: 'var(--text-sm)' }}>
                  <MapPin size={16} style={{ color: 'var(--color-brass-light)', flexShrink: 0 }} aria-hidden="true" />
                  <span>{adminSettings.officeAddress}</span>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'rgba(250,247,242,0.72)' }}>
                  Demo note: your message appears in the Staff Dashboard and, if you are signed in,
                  in your enquiry history. No email is sent.
                </div>
              </div>
            </div>

            <div
              className="surface-card"
              style={{
                padding: 'clamp(1.25rem, 3vw, 2rem)',
                color: 'var(--color-charcoal)',
              }}
            >
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Start an Enquiry (Demo)</h3>
              <EnquiryForm
                propertyTitle="General Brokerage & Advisory Enquiry"
                defaultType="General Contact"
                allowTypeToggle={false}
                compact
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
