import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  BookmarkPlus,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { InfoTip } from '../components/InfoTip';
import { PropertyCard } from '../components/PropertyCard';
import { ModalDialog } from '../components/ModalDialog';
import { SchematicMap } from '../components/SchematicMap';
import { PROPERTY_STATUS_HELP } from '../data/help';
import { usePrototype } from '../state/PrototypeContext';
import { trackEvent } from '../utils/analytics';
import { matchesSearch } from '../utils/search';
import { formatCompactPrice, formatPrice } from '../utils/format';
import { thumbImageSrc } from '../utils/images';
import { smoothBehavior } from '../utils/motion';

const PAGE_SIZE = 6;

const MIN_PRICE_OPTIONS = [250000, 500000, 750000, 1000000];
const MAX_PRICE_OPTIONS = [500000, 750000, 1000000, 1500000];

type FilterKey = 'q' | 'category' | 'propertyType' | 'status' | 'minPrice' | 'maxPrice' | 'beds' | 'baths' | 'saved';

export function PropertiesPage() {
  const { properties, saveSearch, isBuyerSignedIn, favorites } = usePrototype();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const resultsRef = useRef<HTMLDivElement>(null);

  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const propertyType = searchParams.get('propertyType') ?? '';
  const status = searchParams.get('status') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const beds = searchParams.get('beds') ?? '';
  const baths = searchParams.get('baths') ?? '';
  const savedOnly = searchParams.get('saved') === '1';
  const sort = searchParams.get('sort') ?? 'featured';
  const rawView = searchParams.get('view');
  const view: 'grid' | 'list' | 'map' = rawView === 'list' || rawView === 'map' ? rawView : 'grid';
  const currentPage = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedMapPropertyId, setSelectedMapPropertyId] = useState<string>('');
  const ignoreHoverUntil = useRef(0);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchFrequency, setSearchFrequency] = useState<'Instant' | 'Daily' | 'Weekly'>('Daily');

  const updateParams = (updates: Partial<Record<FilterKey | 'sort' | 'view' | 'page', string>>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next, { replace: true });
  };
  const updateParam = (key: FilterKey | 'sort' | 'view' | 'page', value: string) => updateParams({ [key]: value });

  const resetFilters = () => {
    const next = new URLSearchParams();
    if (view !== 'grid') next.set('view', view);
    if (sort !== 'featured') next.set('sort', sort);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const list = properties.filter(
      (item) => (!savedOnly || favorites.includes(item.id)) && matchesSearch(item, searchParams)
    );

    return [...list].sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'newest':
          return (b.yearBuilt ?? 0) - (a.yearBuilt ?? 0);
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || b.price - a.price;
      }
    });
  }, [properties, favorites, savedOnly, searchParams, sort]);

  // Which filters visitors use (not what they typed). Waits for typing to settle.
  const usedFilters = [
    q && 'Keyword',
    category && 'Category',
    propertyType && 'Property type',
    status && 'Status',
    (minPrice || maxPrice) && 'Price',
    (beds || baths) && 'Beds / baths',
  ]
    .filter(Boolean)
    .join(' + ');
  useEffect(() => {
    if (!usedFilters) return;
    const timer = window.setTimeout(() => trackEvent('search', usedFilters), 1200);
    return () => window.clearTimeout(timer);
  }, [usedFilters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated =
    view === 'map' ? filtered : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeMapProperty =
    filtered.find((p) => p.id === selectedMapPropertyId) ?? filtered[0] ?? null;

  /** Removable chips describing every active filter. */
  const activeFilters = useMemo(() => {
    const chips: { key: FilterKey; label: string }[] = [];
    if (savedOnly) chips.push({ key: 'saved', label: 'Saved properties only' });
    if (q) chips.push({ key: 'q', label: `“${q}”` });
    if (category) chips.push({ key: 'category', label: category });
    if (propertyType) chips.push({ key: 'propertyType', label: propertyType });
    if (status) chips.push({ key: 'status', label: status });
    if (minPrice) chips.push({ key: 'minPrice', label: `From ${formatCompactPrice(Number(minPrice))}` });
    if (maxPrice) chips.push({ key: 'maxPrice', label: `Up to ${formatCompactPrice(Number(maxPrice))}` });
    if (beds) chips.push({ key: 'beds', label: `${beds}+ beds` });
    if (baths) chips.push({ key: 'baths', label: `${baths}+ baths` });
    return chips;
  }, [savedOnly, q, category, propertyType, status, minPrice, maxPrice, beds, baths]);

  const activeFilterSummary =
    activeFilters.length > 0 ? activeFilters.map((c) => c.label).join(' · ') : 'All 518 Region Listings';
  // Panel filters only (search box and saved toggle sit outside the collapsible panel).
  const panelFilterCount = activeFilters.filter((c) => c.key !== 'q' && c.key !== 'saved').length;

  const handleSaveSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // The "saved properties only" toggle is personal view state, not part of a saved search.
    const searchFilters = activeFilters.filter((c) => c.key !== 'saved');
    const summary =
      searchFilters.length > 0 ? searchFilters.map((c) => c.label).join(' · ') : 'All 518 Region Listings';
    const label = searchName.trim() || summary;
    const params = new URLSearchParams(searchParams);
    params.delete('page');
    params.delete('saved');
    if (saveSearch(label, summary, `?${params.toString()}`, searchFrequency)) {
      setSaveDialogOpen(false);
      setSearchName('');
    }
  };

  const goToPage = (page: number) => {
    updateParam('page', page > 1 ? String(page) : '');
    resultsRef.current?.scrollIntoView({ block: 'start' });
  };

  const selectFromMap = (propertyId: string) => {
    setSelectedMapPropertyId(propertyId);
    // The list scrolls under a resting pointer; ignore the resulting mouseenter events so
    // they do not replace the pin the user just chose.
    ignoreHoverUntil.current = Date.now() + 900;
    // On the two-column desktop layout, bring the matching card into view beside the map.
    if (window.matchMedia('(min-width: 1080px)').matches) {
      document
        .querySelector(`.map-split__list [data-property-id="${propertyId}"]`)
        ?.scrollIntoView({ block: 'nearest', behavior: smoothBehavior() });
    }
  };

  const returnTo = `${location.pathname}${location.search}`;

  const pageTitle = savedOnly
    ? 'Your Saved Properties'
    : status === 'Open House'
      ? 'Upcoming Open Houses & Viewings'
      : status === 'New Listing'
        ? 'New Listings in the 518'
        : category
          ? `${category === 'Land' ? 'Land & Acreage' : `${category} Properties`} in the 518`
          : 'Explore Properties Across the 518 Region';

  return (
    <>
      <section className="page-banner page-banner--compact">
        <div className="container">
          <div className="eyebrow">Property Discovery · Illustrative Demonstration Inventory</div>
          <h1 className="page-banner__title">{pageTitle}</h1>
          <p className="page-banner__lede">
            {savedOnly && !isBuyerSignedIn
              ? 'Properties you have saved in this browser. Sign in to keep them in a Buyer Portal account.'
              : 'Search by place or listing ID, narrow with filters, and switch between grid, list and map views.'}
          </p>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container">
          {/* Search & Filter Toolbar */}
          <search className="discovery-toolbar" aria-label="Property search and filters">
            <div className="discovery-toolbar__row">
              <div className="discovery-toolbar__search">
                <label htmlFor="discovery-q" className="visually-hidden">
                  Search by city, address, neighborhood, or demo MLS ID
                </label>
                <input
                  id="discovery-q"
                  type="search"
                  className="field__input"
                  placeholder="Search city, street, neighborhood, or DEMO-518 ID…"
                  value={q}
                  onChange={(e) => updateParam('q', e.target.value)}
                />
              </div>

              <div className="discovery-toolbar__actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm mobile-only-btn"
                  aria-expanded={mobileFiltersOpen}
                  aria-controls="discovery-filters"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                >
                  <SlidersHorizontal size={15} aria-hidden="true" />
                  <span>
                    {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
                    {panelFilterCount > 0 ? ` (${panelFilterCount})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-pressed={savedOnly}
                  onClick={() => updateParam('saved', savedOnly ? '' : '1')}
                >
                  <Heart size={15} aria-hidden="true" fill={savedOnly ? 'currentColor' : 'none'} />
                  <span>Saved ({favorites.length})</span>
                </button>

                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setSearchName(activeFilterSummary);
                    setSaveDialogOpen(true);
                  }}
                >
                  <BookmarkPlus size={15} aria-hidden="true" />
                  <span>Save Search</span>
                </button>
              </div>
            </div>

            {/* Filter Grid (collapsible on narrow mobile, always expanded >= 640px) */}
            <div
              id="discovery-filters"
              className={`discovery-filters-grid ${mobileFiltersOpen ? '' : 'discovery-filters-grid--collapsed'}`}
            >
              <div className="field">
                <label className="field__label" htmlFor="filter-category">
                  Category
                </label>
                <select
                  id="filter-category"
                  className="field__select"
                  value={category}
                  onChange={(e) => updateParam('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Land">Land</option>
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="filter-type">
                  Property Type
                </label>
                <select
                  id="filter-type"
                  className="field__select"
                  value={propertyType}
                  onChange={(e) => updateParam('propertyType', e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="Single-Family">Single-Family</option>
                  <option value="Modern Estate">Modern Estate</option>
                  <option value="Townhome">Townhome</option>
                  <option value="Mixed-Use Commercial">Mixed-Use Commercial</option>
                  <option value="Retail & Office">Retail &amp; Office</option>
                  <option value="Acreage & Land">Acreage &amp; Land</option>
                </select>
              </div>

              <div className="field">
                <div className="label-row">
                  <label className="field__label" htmlFor="filter-status">
                    Status
                  </label>
                  <InfoTip topic="what each status means">
                    <dl>
                      {Object.entries(PROPERTY_STATUS_HELP).map(([name, meaning]) => (
                        <div key={name}>
                          <dt>{name}</dt>
                          <dd>{meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  </InfoTip>
                </div>
                <select
                  id="filter-status"
                  className="field__select"
                  value={status}
                  onChange={(e) => updateParam('status', e.target.value)}
                >
                  <option value="">Any Status</option>
                  <option value="Active">Active</option>
                  <option value="New Listing">New Listing</option>
                  <option value="Open House">Open House</option>
                  <option value="Under Contract">Under Contract</option>
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="filter-min-price">
                  Min Price
                </label>
                <select
                  id="filter-min-price"
                  className="field__select"
                  value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                >
                  <option value="">No Min</option>
                  {MIN_PRICE_OPTIONS.map((v) => (
                    <option key={v} value={v} disabled={Boolean(maxPrice) && v >= Number(maxPrice)}>
                      {formatPrice(v)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="filter-max-price">
                  Max Price
                </label>
                <select
                  id="filter-max-price"
                  className="field__select"
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                >
                  <option value="">No Max</option>
                  {MAX_PRICE_OPTIONS.map((v) => (
                    <option key={v} value={v} disabled={Boolean(minPrice) && v <= Number(minPrice)}>
                      {formatPrice(v)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" role="group" aria-labelledby="filter-beds-baths-label">
                <span className="field__label" id="filter-beds-baths-label">
                  Beds / Baths
                </span>
                <div className="field__pair">
                  <select
                    id="filter-beds"
                    aria-label="Minimum bedrooms"
                    className="field__select"
                    value={beds}
                    onChange={(e) => updateParam('beds', e.target.value)}
                  >
                    <option value="">Beds</option>
                    <option value="2">2+ beds</option>
                    <option value="3">3+ beds</option>
                    <option value="4">4+ beds</option>
                    <option value="5">5+ beds</option>
                  </select>
                  <select
                    id="filter-baths"
                    aria-label="Minimum bathrooms"
                    className="field__select"
                    value={baths}
                    onChange={(e) => updateParam('baths', e.target.value)}
                  >
                    <option value="">Baths</option>
                    <option value="2">2+ baths</option>
                    <option value="3">3+ baths</option>
                    <option value="4">4+ baths</option>
                  </select>
                </div>
              </div>
            </div>

            {activeFilters.length > 0 && (
              <div className="filter-chips" aria-label="Active filters">
                <ul className="filter-chips__list">
                  {activeFilters.map((chip) => (
                    <li key={chip.key}>
                      <button
                        type="button"
                        className="filter-chip"
                        aria-label={`Remove filter: ${chip.label}`}
                        onClick={() => updateParam(chip.key, '')}
                      >
                        <span>{chip.label}</span>
                        <X size={13} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Clear all</span>
                </button>
              </div>
            )}
          </search>

          {/* Results Count, Sort & Presentation Toggle */}
          <div className="discovery-meta-bar" ref={resultsRef}>
            <h2 className="visually-hidden">Search results</h2>
            <p className="discovery-meta-bar__count" aria-live="polite">
              Showing <strong className="tabular-nums">{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'illustrative property' : 'illustrative properties'}
              {view !== 'map' && totalPages > 1 && (
                <span className="discovery-meta-bar__page">
                  {' '}
                  · page {safePage} of {totalPages}
                </span>
              )}
            </p>

            <div className="discovery-meta-bar__controls">
              <div className="discovery-sort">
                <label htmlFor="sort-select">Sort by</label>
                <select
                  id="sort-select"
                  className="field__select field__select--compact"
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value === 'featured' ? '' : e.target.value)}
                >
                  <option value="featured">Featured First</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="newest">Year Built (Newest)</option>
                </select>
              </div>

              <div className="segmented-control" role="group" aria-label="Results view mode">
                <button
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={view === 'grid'}
                  onClick={() => updateParam('view', '')}
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={view === 'list'}
                  onClick={() => updateParam('view', 'list')}
                >
                  <List size={14} aria-hidden="true" />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={view === 'map'}
                  onClick={() => updateParam('view', 'map')}
                >
                  <MapIcon size={14} aria-hidden="true" />
                  <span>Map</span>
                </button>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {filtered.length === 0 ? (
            savedOnly && favorites.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">
                  <Heart size={22} aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: '1.5rem' }}>No saved properties yet</h2>
                <p style={{ color: 'var(--color-slate)', maxWidth: '44ch', fontSize: 'var(--text-sm)' }}>
                  Select the heart on any listing to keep it here while you compare.
                </p>
                <button type="button" className="btn btn--primary" onClick={resetFilters}>
                  Browse All Listings
                </button>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state__icon">
                  <MapIcon size={22} aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: '1.5rem' }}>No sample listings match those filters</h2>
                <p style={{ color: 'var(--color-slate)', maxWidth: '42ch', fontSize: 'var(--text-sm)' }}>
                  Remove a filter above, widen your price range, or reset all filters to browse the
                  full demonstration portfolio.
                </p>
                <button type="button" className="btn btn--primary" onClick={resetFilters}>
                  Reset All Filters
                </button>
              </div>
            )
          ) : view === 'map' ? (
            /* Map + Synchronized Cards */
            <div className="map-split">
              <div className="map-split__map">
                <SchematicMap
                  allProperties={properties}
                  pins={filtered}
                  selectedId={activeMapProperty?.id}
                  onSelect={selectFromMap}
                  label="Interactive regional map (schematic placeholder)"
                />

                {activeMapProperty && (
                  <div className="map-preview-dock" aria-live="polite">
                    <div className="map-preview-dock__summary">
                      <img
                        src={thumbImageSrc(activeMapProperty.images[0])}
                        alt=""
                        className="map-preview-dock__img"
                        width={76}
                        height={58}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="map-preview-dock__price">
                          {formatPrice(activeMapProperty.price)}
                          <span className="map-preview-dock__mls">{activeMapProperty.mlsNumber}</span>
                        </div>
                        <div className="map-preview-dock__title">{activeMapProperty.title}</div>
                        <div className="map-preview-dock__address">
                          {activeMapProperty.address}, {activeMapProperty.city}
                        </div>
                      </div>
                    </div>
                    <Link to={`/properties/${activeMapProperty.id}`} className="btn btn--primary btn--sm">
                      Open Listing
                    </Link>
                  </div>
                )}
                <p className="map-split__hint">
                  Select a price pin to preview a listing. Hovering or focusing a card highlights its pin.
                </p>
              </div>

              <div className="map-split__list">
                {filtered.map((prop) => (
                  <div
                    key={prop.id}
                    onMouseEnter={() => {
                      if (Date.now() >= ignoreHoverUntil.current) setSelectedMapPropertyId(prop.id);
                    }}
                    onFocus={() => setSelectedMapPropertyId(prop.id)}
                  >
                    <PropertyCard
                      property={prop}
                      layout="list"
                      highlight={activeMapProperty?.id === prop.id}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Grid or List Presentation + Pagination */
            <>
              <div className={view === 'list' ? 'grid' : 'grid-3'}>
                {paginated.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} layout={view} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    disabled={safePage <= 1}
                    onClick={() => goToPage(safePage - 1)}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      className={pageNum === safePage ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                      aria-label={`Page ${pageNum}`}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                      onClick={() => goToPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    disabled={safePage >= totalPages}
                    onClick={() => goToPage(safePage + 1)}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      {isBuyerSignedIn ? (
        <ModalDialog
          open={saveDialogOpen}
          onClose={() => setSaveDialogOpen(false)}
          title="Save Search Alert (Demo)"
          subtitle="Adds this filter set to your Buyer Portal. Alert cadence is illustrative — no emails are sent."
        >
          <form className="form-stack" onSubmit={handleSaveSearchSubmit}>
            <div className="field">
              <label className="field__label" htmlFor="save-search-name">
                Search label
              </label>
              <input
                id="save-search-name"
                type="text"
                className="field__input"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Saratoga 4+ Bedroom Homes…"
                required
              />
              <p className="field__hint">Filters: {activeFilterSummary}</p>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="save-search-freq">
                Alert cadence (Demo placeholder)
              </label>
              <select
                id="save-search-freq"
                className="field__select"
                value={searchFrequency}
                onChange={(e) => setSearchFrequency(e.target.value as 'Instant' | 'Daily' | 'Weekly')}
              >
                <option value="Instant">Instant (Demo)</option>
                <option value="Daily">Daily Summary (Demo)</option>
                <option value="Weekly">Weekly Digest (Demo)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn--secondary" onClick={() => setSaveDialogOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save to Buyer Portal
              </button>
            </div>
          </form>
        </ModalDialog>
      ) : (
        <ModalDialog
          open={saveDialogOpen}
          onClose={() => setSaveDialogOpen(false)}
          title="Sign in to save this search"
          subtitle="Saved searches and alerts live in a Buyer Portal account so you can return to them later."
        >
          <p className="field__hint" style={{ marginBottom: '1rem' }}>
            Filters to save: <strong>{activeFilterSummary}</strong>. After signing in you will return
            here to finish saving.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <Link to={`/register?redirect=${encodeURIComponent(returnTo)}`} className="btn btn--secondary">
              Create Account
            </Link>
            <Link to={`/login?redirect=${encodeURIComponent(returnTo)}`} className="btn btn--primary">
              Sign In to Save
            </Link>
          </div>
        </ModalDialog>
      )}
    </>
  );
}
