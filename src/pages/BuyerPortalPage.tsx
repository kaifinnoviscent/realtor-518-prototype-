import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Clock,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Pencil,
  Trash2,
  UserCog,
} from 'lucide-react';
import { InfoTip } from '../components/InfoTip';
import { PageHelp } from '../components/PageHelp';
import { PropertyCard } from '../components/PropertyCard';
import { usePrototype } from '../state/PrototypeContext';
import type { BuyerEnquiry } from '../types/domain';
import { formatPrice } from '../utils/format';
import { matchesSearch } from '../utils/search';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function enquiryBadgeClass(status: BuyerEnquiry['status']) {
  if (status === 'Showing Pending (Demo)' || status === 'Contacted (Demo)') return 'badge badge--brass';
  if (status === 'Showing Scheduled (Demo)') return 'badge badge--forest';
  if (status === 'Reviewed (Demo)' || status === 'Qualified (Demo)') return 'badge badge--success';
  if (status === 'Archived (Demo)') return 'badge badge--stone';
  return 'badge badge--info';
}

type BuyerTab = 'overview' | 'favorites' | 'searches' | 'recent' | 'enquiries' | 'profile' | 'notifications';

const TAB_HELP: Record<BuyerTab, string> = {
  overview: 'Your private area on the website. The boxes below show what you have saved and sent; click one to open it.',
  favorites: 'Homes you marked with the heart, kept together so you can compare them.',
  searches:
    'A saved search remembers your filters (area, price, size). At launch you get an email when a new home matches. You choose how often.',
  recent: 'The last homes you opened, newest first, so you can find them again.',
  enquiries: 'Messages and visit requests you sent. The status updates when our staff act on them.',
  profile: 'Your contact details, so an agent can reach you.',
  notifications: 'Choose which emails you want. This demo shows a preview and sends nothing.',
};

const TABS: { id: BuyerTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'favorites', label: 'Saved Properties', icon: Heart },
  { id: 'searches', label: 'Saved Searches', icon: Bookmark },
  { id: 'recent', label: 'Recently Viewed', icon: Clock },
  { id: 'enquiries', label: 'Enquiry History', icon: MessageSquare },
  { id: 'profile', label: 'Profile Settings', icon: UserCog },
  { id: 'notifications', label: 'Email Alerts', icon: Bell },
];

export function BuyerPortalPage() {
  const {
    isBuyerSignedIn,
    signInBuyerDemo,
    signOutBuyerDemo,
    buyerAccount,
    updateBuyerProfile,
    properties,
    favorites,
    recentlyViewed,
    savedSearches,
    removeSavedSearch,
    updateSavedSearch,
    updateSavedSearchFrequency,
    buyerEnquiries,
    emailPreferences,
    updateEmailPreferences,
  } = usePrototype();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: BuyerTab = TABS.find((t) => t.id === searchParams.get('tab'))?.id ?? 'overview';

  const [profileForm, setProfileForm] = useState({
    fullName: buyerAccount.fullName,
    email: buyerAccount.email,
    phone: buyerAccount.phone,
    preferredNeighborhoods: buyerAccount.preferredNeighborhoods,
    budgetRange: buyerAccount.budgetRange,
  });

  const [profileError, setProfileError] = useState('');
  const searchesHeadingRef = useRef<HTMLHeadingElement>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [editingSearchId, setEditingSearchId] = useState<string | null>(null);
  const [editingSearchName, setEditingSearchName] = useState('');

  useEffect(() => {
    setProfileForm({
      fullName: buyerAccount.fullName,
      email: buyerAccount.email,
      phone: buyerAccount.phone,
      preferredNeighborhoods: buyerAccount.preferredNeighborhoods,
      budgetRange: buyerAccount.budgetRange,
    });
  }, [buyerAccount]);

  const profileDirty = (Object.keys(profileForm) as (keyof typeof profileForm)[]).some(
    (key) => profileForm[key] !== buyerAccount[key]
  );
  const editProfile = (updates: Partial<typeof profileForm>) => {
    setProfileForm((p) => ({ ...p, ...updates }));
    setProfileSaved(false);
    setProfileError('');
  };
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      setProfileError('Please enter your full name.');
      document.getElementById('bp-name')?.focus();
      return;
    }
    if (!EMAIL_PATTERN.test(profileForm.email.trim())) {
      setProfileError('Please enter a valid email address (for example, name@domain.com).');
      document.getElementById('bp-email')?.focus();
      return;
    }
    updateBuyerProfile({
      ...profileForm,
      fullName: profileForm.fullName.trim(),
      email: profileForm.email.trim(),
    });
    setProfileSaved(true);
  };

  if (!isBuyerSignedIn) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <div className="empty-state">
            <h1 style={{ fontSize: '2rem' }}>Sign in to access your Buyer Portal</h1>
            <p style={{ color: 'var(--color-slate)', maxWidth: '46ch', fontSize: 'var(--text-sm)' }}>
              Your saved listings, custom search alerts, and showing enquiry history live here.
              Use the demonstration sign-in below for client presentations.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => signInBuyerDemo({ useSampleBuyer: true })}
              >
                Enter Demo Buyer Portal
              </button>
              <Link to="/login" className="btn btn--secondary">
                Sign In or Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const favoriteProperties = properties.filter((p) => favorites.includes(p.id));
  const recentProperties = recentlyViewed
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const matches = (queryParams: string) => {
    const params = new URLSearchParams(queryParams);
    return properties.filter((p) => matchesSearch(p, params));
  };
  const matchCount = (queryParams: string) => {
    const count = matches(queryParams).length;
    return `${count} propert${count === 1 ? 'y' : 'ies'}`;
  };
  // The alert preview is built from the newest saved search and the listings that match it today.
  const previewSearch = savedSearches[0];
  const previewMatches = previewSearch ? matches(previewSearch.queryParams).slice(0, 3) : [];

  const setTab = (tab: BuyerTab) => {
    setSearchParams({ tab }, { replace: true });
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <div className="eyebrow">Buyer Portal · Demonstration Session</div>
              <h1 className="page-banner__title">Welcome back, {buyerAccount.fullName}</h1>
              <p style={{ marginTop: '0.35rem', color: 'var(--color-slate)', fontSize: 'var(--text-sm)' }}>
                {buyerAccount.preferredNeighborhoods || buyerAccount.budgetRange ? (
                  <>
                    Focus areas: {buyerAccount.preferredNeighborhoods || 'Not set'} · Target:{' '}
                    {buyerAccount.budgetRange || 'Not set'}
                  </>
                ) : (
                  <>
                    Add your preferred areas and budget in{' '}
                    <button type="button" className="link-btn" onClick={() => setTab('profile')}>
                      Profile Settings
                    </button>{' '}
                    to personalise this workspace.
                  </>
                )}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <Link to="/properties" className="btn btn--primary btn--sm">
                Browse Listings
              </Link>
              <Link to="/login" className="btn btn--secondary btn--sm">
                Switch Account
              </Link>
              <button type="button" className="btn btn--secondary btn--sm" onClick={signOutBuyerDemo}>
                <LogOut size={14} aria-hidden="true" />
                <span>Sign Out (Demo)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container">
          <div className="portal-shell">
            <nav className="portal-nav" aria-label="Buyer portal sections">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className="portal-nav__btn"
                    aria-current={activeTab === tab.id ? 'page' : undefined}
                    onClick={() => setTab(tab.id)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {TAB_HELP[activeTab] && (
                <PageHelp key={activeTab} id={`buyer-${activeTab}`} title="What is this?">
                  {TAB_HELP[activeTab]}
                </PageHelp>
              )}
              {activeTab === 'overview' && (
                <>
                  <div className="grid-4">
                    <button type="button" className="metric-tile metric-tile--action" onClick={() => setTab('favorites')}>
                      <div className="metric-tile__label">Saved Homes</div>
                      <div className="metric-tile__value">{favoriteProperties.length}</div>
                      <div className="metric-tile__note">Bookmarked listings</div>
                    </button>
                    <button type="button" className="metric-tile metric-tile--action" onClick={() => setTab('searches')}>
                      <div className="metric-tile__label">Saved Searches</div>
                      <div className="metric-tile__value">{savedSearches.length}</div>
                      <div className="metric-tile__note">Alert rules configured</div>
                    </button>
                    <button type="button" className="metric-tile metric-tile--action" onClick={() => setTab('recent')}>
                      <div className="metric-tile__label">Recently Viewed</div>
                      <div className="metric-tile__value">{recentProperties.length}</div>
                      <div className="metric-tile__note">Session viewing log</div>
                    </button>
                    <button type="button" className="metric-tile metric-tile--action" onClick={() => setTab('enquiries')}>
                      <div className="metric-tile__label">Enquiries &amp; Showings</div>
                      <div className="metric-tile__value">{buyerEnquiries.length}</div>
                      <div className="metric-tile__note">Submitted in demo</div>
                    </button>
                  </div>

                  <div className="surface-card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '1.45rem' }}>Saved Properties</h2>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTab('favorites')}>
                        Manage all
                      </button>
                    </div>
                    {favoriteProperties.length === 0 ? (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                        No saved properties yet. Tap the heart icon on any listing to keep track of it here.
                      </p>
                    ) : (
                      <div className="grid-2">
                        {favoriteProperties.slice(0, 2).map((prop) => (
                          <PropertyCard key={prop.id} property={prop} />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="surface-card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h2 style={{ fontSize: '1.45rem' }}>Recent Enquiries &amp; Showings</h2>
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setTab('enquiries')}>
                        View full history
                      </button>
                    </div>
                    {buyerEnquiries.length === 0 && (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                        No enquiries yet. Use “Request Showing” or “Property Enquiry” on any listing and it
                        will appear here.
                      </p>
                    )}
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      {buyerEnquiries.slice(0, 3).map((enq) => (
                        <div
                          key={enq.id}
                          style={{
                            padding: '0.9rem 1rem',
                            border: '1px solid var(--color-border-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            gap: '0.75rem',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600 }}>{enq.propertyTitle}</div>
                            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-slate)' }}>
                              {enq.type} · {enq.createdAt}
                              {enq.preferredDate ? ` · Requested: ${enq.preferredDate}` : ''}
                            </div>
                          </div>
                          <span className={enquiryBadgeClass(enq.status)}>{enq.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'favorites' && (
                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>
                    Saved Properties ({favoriteProperties.length})
                  </h2>
                  {favoriteProperties.length === 0 ? (
                    <div className="empty-state">
                      <p style={{ color: 'var(--color-slate)' }}>You haven’t saved any properties yet.</p>
                      <Link to="/properties" className="btn btn--primary btn--sm">
                        Explore Listings
                      </Link>
                    </div>
                  ) : (
                    <div className="grid-2">
                      {favoriteProperties.map((prop) => (
                        <PropertyCard key={prop.id} property={prop} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'searches' && (
                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div>
                      <h2 ref={searchesHeadingRef} tabIndex={-1} style={{ fontSize: '1.6rem' }}>
                        Saved Searches
                      </h2>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                        Re-run saved filter sets or adjust demonstration alert frequency.
                      </p>
                    </div>
                    <Link to="/properties" className="btn btn--secondary btn--sm">
                      Create New Search
                    </Link>
                  </div>

                  {savedSearches.length === 0 ? (
                    <div className="empty-state">
                      <p style={{ color: 'var(--color-slate)' }}>No saved searches configured.</p>
                      <Link to="/properties" className="btn btn--primary btn--sm">
                        Filter Listings
                      </Link>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {savedSearches.map((search) => (
                        <div
                          key={search.id}
                          style={{
                            padding: '1.1rem',
                            border: '1px solid var(--color-border-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '1rem',
                          }}
                        >
                          <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                            {editingSearchId === search.id ? (
                              <form
                                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const nextName = editingSearchName.trim();
                                  if (!nextName) return;
                                  updateSavedSearch(search.id, { name: nextName });
                                  setEditingSearchId(null);
                                }}
                              >
                                <label htmlFor={`edit-ss-${search.id}`} className="visually-hidden">
                                  Search label for {search.name}
                                </label>
                                <input
                                  id={`edit-ss-${search.id}`}
                                  type="text"
                                  className="field__input"
                                  style={{ minHeight: '38px', flex: '1 1 180px' }}
                                  value={editingSearchName}
                                  onChange={(e) => setEditingSearchName(e.target.value)}
                                  required
                                />
                                <button type="submit" className="btn btn--primary btn--sm">
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="btn btn--ghost btn--sm"
                                  onClick={() => setEditingSearchId(null)}
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <>
                                <div style={{ fontWeight: 600 }}>{search.name}</div>
                                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-slate)', marginTop: '0.2rem' }}>
                                  {search.criteriaSummary} · Saved {search.createdAt}
                                </div>
                                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, marginTop: '0.2rem' }}>
                                  {matchCount(search.queryParams)} matching now
                                </div>
                              </>
                            )}
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                            <select
                              aria-label={`Alert frequency for ${search.name}`}
                              className="field__select"
                              style={{ width: 'auto', minHeight: '36px', paddingBlock: '0.25rem', fontSize: 'var(--text-xs)' }}
                              value={search.frequency}
                              onChange={(e) =>
                                updateSavedSearchFrequency(
                                  search.id,
                                  e.target.value as 'Instant' | 'Daily' | 'Weekly'
                                )
                              }
                            >
                              <option value="Instant">Instant (Demo)</option>
                              <option value="Daily">Daily (Demo)</option>
                              <option value="Weekly">Weekly (Demo)</option>
                            </select>

                            <Link to={`/properties${search.queryParams}`} className="btn btn--secondary btn--sm">
                              Run Search
                            </Link>

                            <button
                              type="button"
                              className="icon-btn"
                              style={{ minWidth: '38px', minHeight: '38px' }}
                              aria-label={`Edit saved search ${search.name}`}
                              onClick={() => {
                                setEditingSearchId(search.id);
                                setEditingSearchName(search.name);
                              }}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              className="icon-btn"
                              style={{ minWidth: '38px', minHeight: '38px' }}
                              aria-label={`Delete saved search ${search.name}`}
                              onClick={() => {
                                removeSavedSearch(search.id);
                                // The focused row disappears: keep keyboard focus in the section.
                                searchesHeadingRef.current?.focus();
                              }}
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'recent' && (
                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>
                    Recently Viewed Properties ({recentProperties.length})
                  </h2>
                  {recentProperties.length === 0 ? (
                    <div className="empty-state">
                      <p style={{ color: 'var(--color-slate)' }}>Listings you open will appear here.</p>
                      <Link to="/properties" className="btn btn--primary btn--sm">
                        Explore Listings
                      </Link>
                    </div>
                  ) : (
                    <div className="grid-2">
                      {recentProperties.map((prop) => (
                        <PropertyCard key={prop.id} property={prop} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'enquiries' && (
                <div className="surface-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>
                    Enquiry &amp; Showing Request History
                  </h2>
                  <div className="label-row" style={{ marginBottom: '1rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                    What each status means
                    <InfoTip topic="request progress">
                      “Logged” or “Showing Pending” means we received it, and “Reviewed” means someone has read it.
                      It changes to Contacted, Showing Scheduled, Qualified or Archived as staff update it.
                    </InfoTip>
                  </div>
                  {buyerEnquiries.length === 0 ? (
                    <div className="empty-state">
                      <p style={{ color: 'var(--color-slate)' }}>
                        You haven’t sent any enquiries or showing requests yet.
                      </p>
                      <Link to="/properties" className="btn btn--primary btn--sm">
                        Find a Property
                      </Link>
                    </div>
                  ) : (
                  <div className="table-region" role="region" aria-labelledby="buyer-enquiry-caption" tabIndex={0}>
                    <table className="data-table data-table--responsive">
                      <caption id="buyer-enquiry-caption" className="visually-hidden">
                        Submitted enquiries and showing requests
                      </caption>
                      <thead>
                        <tr>
                          <th>Property / Subject</th>
                          <th>Type</th>
                          <th>Preferred Date</th>
                          <th>Submitted</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {buyerEnquiries.map((enq) => (
                          <tr key={enq.id}>
                            <th>
                              {enq.propertyId ? (
                                <Link to={`/properties/${enq.propertyId}`} style={{ color: 'var(--color-forest)', textDecoration: 'underline' }}>
                                  {enq.propertyTitle}
                                </Link>
                              ) : (
                                enq.propertyTitle
                              )}
                              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-slate)', marginTop: '0.2rem' }}>
                                {enq.message}
                              </div>
                            </th>
                            <td data-label="Type">{enq.type}</td>
                            <td data-label="Preferred Date">{enq.preferredDate ?? '—'}</td>
                            <td data-label="Submitted">{enq.createdAt}</td>
                            <td data-label="Status">
                              <span className={enquiryBadgeClass(enq.status)}>{enq.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="surface-card" style={{ padding: '1.75rem' }}>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>Profile Management (Demo)</h2>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.5rem' }}>
                    Changes update your local prototype session only.
                  </p>
                  <form className="form-stack" onSubmit={handleProfileSubmit} noValidate>
                    {profileError && (
                      <div className="alert alert--warning" role="alert">
                        <span>{profileError}</span>
                      </div>
                    )}
                    <div className="form-row form-row--2">
                      <div className="field">
                        <label className="field__label" htmlFor="bp-name">Full name</label>
                        <input
                          id="bp-name"
                          type="text"
                          className="field__input"
                          value={profileForm.fullName}
                          onChange={(e) => editProfile({ fullName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="bp-email">Email address</label>
                        <input
                          id="bp-email"
                          type="email"
                          className="field__input"
                          value={profileForm.email}
                          onChange={(e) => editProfile({ email: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-row form-row--2">
                      <div className="field">
                        <label className="field__label" htmlFor="bp-phone">Phone number</label>
                        <input
                          id="bp-phone"
                          type="tel"
                          className="field__input"
                          value={profileForm.phone}
                          onChange={(e) => editProfile({ phone: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="bp-budget">Target budget range</label>
                        <input
                          id="bp-budget"
                          type="text"
                          className="field__input"
                          value={profileForm.budgetRange}
                          onChange={(e) => editProfile({ budgetRange: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label className="field__label" htmlFor="bp-areas">Preferred neighborhoods / corridors</label>
                      <input
                        id="bp-areas"
                        type="text"
                        className="field__input"
                        value={profileForm.preferredNeighborhoods}
                        onChange={(e) => editProfile({ preferredNeighborhoods: e.target.value })}
                        placeholder="e.g. Saratoga Springs, Delmar…"
                      />
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="btn btn--primary" disabled={!profileDirty}>
                        Save Profile Changes (Demo)
                      </button>
                      {profileSaved && !profileDirty && (
                        <span className="form-actions__status" role="status">
                          Profile saved to this demo session.
                        </span>
                      )}
                      {profileDirty && (
                        <button
                          type="button"
                          className="btn btn--ghost"
                          onClick={() => {
                            setProfileForm({
                              fullName: buyerAccount.fullName,
                              email: buyerAccount.email,
                              phone: buyerAccount.phone,
                              preferredNeighborhoods: buyerAccount.preferredNeighborhoods,
                              budgetRange: buyerAccount.budgetRange,
                            });
                            setProfileError('');
                          }}
                        >
                          Discard changes
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="surface-card" style={{ padding: '1.75rem' }}>
                  <h2 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>
                    Email Alert Preferences (Placeholder)
                  </h2>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
                    Toggle notification channels for demonstration purposes. Live email delivery via
                    Amazon SES is intentionally excluded from this frontend prototype.
                  </p>

                  <div className="form-stack">
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={emailPreferences.instantPriceAlerts}
                        onChange={(e) => updateEmailPreferences({ instantPriceAlerts: e.target.checked })}
                      />
                      <span>
                        <strong>Saved property price &amp; status updates</strong>
                        <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          Notify when a favorited listing changes price or enters contract.
                        </span>
                      </span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={emailPreferences.savedSearchDigest}
                        onChange={(e) => updateEmailPreferences({ savedSearchDigest: e.target.checked })}
                      />
                      <span>
                        <strong>Saved search matching listings digest</strong>
                        <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          Summary of new properties matching your saved search criteria.
                        </span>
                      </span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={emailPreferences.openHouseReminders}
                        onChange={(e) => updateEmailPreferences({ openHouseReminders: e.target.checked })}
                      />
                      <span>
                        <strong>Weekend open house reminders</strong>
                        <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          Friday afternoon reminder for upcoming open houses in your corridors.
                        </span>
                      </span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={emailPreferences.marketBriefing}
                        onChange={(e) => updateEmailPreferences({ marketBriefing: e.target.checked })}
                      />
                      <span>
                        <strong>Monthly 518 Realty editorial market brief</strong>
                        <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          Monthly architecture and regional market commentary (demo preference only).
                        </span>
                      </span>
                    </label>
                  </div>

                  <h3 style={{ fontSize: '1.35rem', margin: '1.75rem 0 0.75rem' }}>
                    What a saved search email would look like
                  </h3>
                  {!emailPreferences.savedSearchDigest ? (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                      Saved search emails are turned off above, so you would not receive one.
                    </p>
                  ) : !previewSearch ? (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
                      Save a search first. <Link to="/properties" style={{ textDecoration: 'underline' }}>Go to property search</Link>
                    </p>
                  ) : (
                    <div className="email-preview">
                      <div className="email-preview__head">
                        <span>To: {buyerAccount.email}</span>
                        <strong>
                          Subject: {matchCount(previewSearch.queryParams)} for “{previewSearch.name}”
                        </strong>
                        <span>Preview only. No email is sent.</span>
                      </div>
                      <div className="email-preview__body">
                        {previewMatches.length === 0 ? (
                          <span>No properties match this search today, so no email would be sent.</span>
                        ) : (
                          previewMatches.map((p) => (
                            <div key={p.id}>
                              <Link to={`/properties/${p.id}`} style={{ fontWeight: 600, textDecoration: 'underline' }}>
                                {p.title}
                              </Link>
                              <div style={{ color: 'var(--color-slate)' }}>
                                {formatPrice(p.price)} · {p.city}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
