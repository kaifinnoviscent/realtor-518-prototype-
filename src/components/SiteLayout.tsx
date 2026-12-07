import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Info, Menu, RotateCcw, ShieldCheck, User, X } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { ToastViewport } from './ToastViewport';
import { DEMO_DISCLAIMER } from '../data/mockData';
import { usePrototype } from '../state/PrototypeContext';

const PUBLIC_NAV = [
  { to: '/properties', label: 'Properties' },
  { to: '/properties?status=Open+House', label: 'Open Houses' },
  { to: '/advisors', label: 'Advisors' },
  { to: '/resources', label: 'Resources' },
  { to: '/insights', label: 'Market Insights' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const {
    favorites,
    isBuyerSignedIn,
    buyerAccount,
    signInBuyerDemo,
    resetDemoData,
    cmsContent,
    adminSettings,
  } = usePrototype();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const savedHref = isBuyerSignedIn ? '/buyer?tab=favorites' : '/properties?saved=1';
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <div>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* Prototype & Presentation Switcher Bar */}
      <div className="demo-ribbon" role="region" aria-label="Prototype mode notice">
        <div className="container demo-ribbon__inner">
          <div className="demo-ribbon__tag">
            <Info size={13} aria-hidden="true" />
            <span>518 Realty Client Presentation Prototype · Illustrative Data Only</span>
          </div>
          <div className="demo-ribbon__links">
            <span className="demo-ribbon__announcement">{cmsContent.announcementBanner}</span>
            {!isBuyerSignedIn ? (
              <button
                type="button"
                className="demo-ribbon__link"
                style={{ background: 'transparent', border: 0, padding: 0, cursor: 'pointer' }}
                onClick={() => signInBuyerDemo({ useSampleBuyer: true })}
              >
                Load Demo Buyer
              </button>
            ) : (
              <Link to="/buyer" className="demo-ribbon__link">
                Buyer Portal ({buyerAccount.fullName})
              </Link>
            )}
            <Link to="/guide" className="demo-ribbon__link">
              How this demo works
            </Link>
            <Link to="/admin" className="demo-ribbon__link">
              Staff Dashboard
            </Link>
            <button
              type="button"
              className="demo-ribbon__link"
              style={{
                background: 'transparent',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary Consumer Header */}
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand-mark" aria-label="518 Realty Home">
            <span className="brand-mark__monogram" aria-hidden="true">
              518
            </span>
            <span className="brand-mark__text">
              <span className="brand-mark__name" translate="no">
                {adminSettings.brokerageDisplayName}
              </span>
              <span className="brand-mark__sub">Brokerage &amp; Advisory</span>
            </span>
          </Link>

          <nav className="primary-nav" aria-label="Primary navigation">
            {PUBLIC_NAV.map((item) => {
              const isOpenHouseLink = item.to.includes('Open+House');
              const isActive = isOpenHouseLink
                ? location.pathname === '/properties' && location.search.includes('Open+House')
                : location.pathname === item.to && !location.search.includes('Open+House');
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="primary-nav__link"
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <div className="header-desktop-actions">
              <Link
                to={savedHref}
                className="btn btn--ghost btn--sm"
                aria-label={`Saved properties (${favorites.length})`}
              >
                <Heart size={16} aria-hidden="true" />
                <span className="tabular-nums">Saved ({favorites.length})</span>
              </Link>
              {isBuyerSignedIn ? (
                <Link to="/buyer" className="btn btn--primary btn--sm">
                  <User size={15} aria-hidden="true" />
                  <span>Buyer Portal</span>
                </Link>
              ) : (
                <Link to="/login" className="btn btn--primary btn--sm">
                  <User size={15} aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={18} aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <nav
            id="mobile-nav-drawer"
            className="mobile-drawer"
            aria-label="Mobile navigation"
          >
            <div className="mobile-drawer__header">
              <span className="brand-mark__name">{adminSettings.brokerageDisplayName}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <ul className="mobile-drawer__list">
              <li>
                <NavLink
                  to="/"
                  className="mobile-drawer__link"
                  aria-current={location.pathname === '/' ? 'page' : undefined}
                >
                  Home
                </NavLink>
              </li>
              {PUBLIC_NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="mobile-drawer__link">
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to={savedHref} className="mobile-drawer__link">
                  <span>Saved properties ({favorites.length})</span>
                </Link>
              </li>
            </ul>

            <div className="mobile-drawer__footer">
              <Link to={isBuyerSignedIn ? '/buyer' : '/login'} className="btn btn--primary btn--full">
                <User size={16} aria-hidden="true" />
                <span>{isBuyerSignedIn ? 'Buyer Portal' : 'Buyer Sign In / Register'}</span>
              </Link>
              <Link to="/admin" className="btn btn--secondary btn--full">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Staff Dashboard (Demo)</span>
              </Link>
              <Link to="/guide" className="btn btn--secondary btn--full">
                How this demo works
              </Link>
            </div>
          </nav>
        </div>
      )}

      <main id="main-content">{children}</main>

      {/* Editorial Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <div className="brand-mark" style={{ marginBottom: '1rem' }}>
                <span className="brand-mark__monogram" aria-hidden="true">
                  518
                </span>
                <span className="brand-mark__text">
                  <span className="brand-mark__name" style={{ color: 'var(--color-ivory)' }}>
                    {adminSettings.brokerageDisplayName}
                  </span>
                  <span className="brand-mark__sub" style={{ color: 'var(--color-brass-light)' }}>
                    Regional Brokerage Prototype
                  </span>
                </span>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', maxWidth: '34ch', lineHeight: 1.65 }}>
                Architectural homes, historic urban brownstones, boutique commercial spaces, and
                acreage across the 518 region.
              </p>
              <p
                style={{
                  marginTop: '1rem',
                  fontSize: 'var(--text-xs)',
                  color: 'rgba(250, 247, 242, 0.68)',
                  maxWidth: '38ch',
                }}
              >
                {DEMO_DISCLAIMER}
              </p>
            </div>

            <div>
              <h2 className="site-footer__heading">Property Discovery</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/properties" className="site-footer__link">
                    All Properties
                  </Link>
                </li>
                <li>
                  <Link to="/properties?category=Residential" className="site-footer__link">
                    Residential Homes
                  </Link>
                </li>
                <li>
                  <Link to="/properties?category=Commercial" className="site-footer__link">
                    Commercial Assets
                  </Link>
                </li>
                <li>
                  <Link to="/properties?category=Land" className="site-footer__link">
                    Land &amp; Acreage
                  </Link>
                </li>
                <li>
                  <Link to="/properties?status=Open+House" className="site-footer__link">
                    Open Houses
                  </Link>
                </li>
                <li>
                  <Link to="/properties?status=New+Listing" className="site-footer__link">
                    New Listings
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Brokerage &amp; Guidance</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/about" className="site-footer__link">
                    About 518 Realty
                  </Link>
                </li>
                <li>
                  <Link to="/advisors" className="site-footer__link">
                    Advisor Directory
                  </Link>
                </li>
                <li>
                  <Link to="/resources?tab=buyer" className="site-footer__link">
                    Buyer Resources
                  </Link>
                </li>
                <li>
                  <Link to="/resources?tab=seller" className="site-footer__link">
                    Seller Resources
                  </Link>
                </li>
                <li>
                  <Link to="/insights" className="site-footer__link">
                    Market Insights
                  </Link>
                </li>
                <li>
                  <Link to="/resources#faq-privacy" className="site-footer__link">
                    FAQ &amp; Privacy Notice
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="site-footer__link">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Client &amp; Staff Portals</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/buyer" className="site-footer__link">
                    Buyer Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="site-footer__link">
                    Buyer Sign In &amp; Registration
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="site-footer__link">
                    Staff Dashboard (CRM)
                  </Link>
                </li>
                <li>
                  <Link to="/guide" className="site-footer__link">
                    How this demo works
                  </Link>
                </li>
              </ul>
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  fontSize: 'var(--text-xs)',
                }}
              >
                <div style={{ color: 'var(--color-brass-light)', fontWeight: 600 }}>
                  Placeholder Office Details
                </div>
                <div style={{ marginTop: '0.25rem' }}>{adminSettings.officeAddress}</div>
                <div>{adminSettings.contactPhone} · {adminSettings.contactEmail}</div>
              </div>
            </div>
          </div>

          <div className="site-footer__bottom">
            <span>© 2026 {adminSettings.brokerageDisplayName} Prototype · Prepared for Client &amp; Innoviscent Review</span>
            <span>Equal Housing Opportunity · Illustrative Non-Live MLS Demonstration</span>
          </div>
        </div>
      </footer>

      <ToastViewport />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset all demonstration data?"
        description="This clears saved properties, saved searches, enquiries, CRM notes, CMS edits and settings stored in this browser, and restores the original sample data. It cannot be undone."
        confirmLabel="Reset Demo Data"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
}
