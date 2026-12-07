import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { PrototypeProvider } from './state/PrototypeProvider';
import { usePrototype } from './state/PrototypeContext';
import { trackEvent } from './utils/analytics';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { AboutPage } from './pages/AboutPage';
import { AdvisorsPage } from './pages/AdvisorsPage';
import { AdvisorProfilePage } from './pages/AdvisorProfilePage';
import { ResourcesPage } from './pages/ResourcesPage';
import { InsightsPage } from './pages/InsightsPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { BuyerPortalPage } from './pages/BuyerPortalPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Staff screens are loaded only when opened, so public visitors do not download them.
const AdminCrmPage = lazy(() => import('./pages/AdminCrmPage').then((m) => ({ default: m.AdminCrmPage })));

const ROUTE_META: { match: (path: string) => boolean; title: string; description: string }[] = [
  {
    match: (p) => p === '/',
    title: '518 Realty — Residential, Commercial & Land Advisory (Prototype)',
    description:
      'Architectural homes, historic brownstones, commercial assets, and Hudson-Mohawk acreage across the 518 region.',
  },
  {
    match: (p) => p === '/properties',
    title: 'Property Discovery & Map Search — 518 Realty',
    description:
      'Search and filter illustrative 518 region homes, commercial properties, land parcels, and open houses.',
  },
  {
    match: (p) => p.startsWith('/properties/'),
    title: 'Property Details — 518 Realty',
    description:
      'Review property gallery, architectural specifications, amenities, and schedule a private showing.',
  },
  {
    match: (p) => p === '/advisors' || p.startsWith('/advisors/'),
    title: 'Advisory Team Directory — 518 Realty',
    description: 'Explore illustrative regional real estate advisor profiles and active listings.',
  },
  {
    match: (p) => p === '/resources',
    title: 'Buyer & Seller Resources — 518 Realty',
    description: 'Guides for buyers, sellers, and prototype privacy/FAQ details.',
  },
  {
    match: (p) => p === '/insights',
    title: 'Market Insights — 518 Realty',
    description: 'Regional architecture commentary, buyer checklists, and seller preparation insights.',
  },
  {
    match: (p) => p === '/about',
    title: 'About 518 Realty — Brokerage Philosophy',
    description: 'Learn about 518 Realty’s architectural stewardship and regional advisory model.',
  },
  {
    match: (p) => p === '/contact',
    title: 'Contact Us — 518 Realty',
    description: 'Connect with a 518 Realty advisor for property briefings and consultations.',
  },
  {
    match: (p) => p === '/login' || p === '/register',
    title: 'Buyer Sign In & Registration — 518 Realty',
    description: 'Access your demonstration 518 Realty Buyer Portal account.',
  },
  {
    match: (p) => p === '/buyer',
    title: 'Buyer Portal Dashboard — 518 Realty',
    description: 'Manage saved properties, saved searches, enquiry history, and email alert preferences.',
  },
  {
    match: (p) => p === '/admin',
    title: 'Staff Dashboard — 518 Realty',
    description: 'Leads, showing requests, buyer accounts, website content and visitor analytics.',
  },
  {
    match: (p) => p === '/guide',
    title: 'How This Demo Works — 518 Realty',
    description: 'The parts of the 518 Realty prototype, the words used and what is included.',
  },
];

/**
 * Route-level scroll handling. Client-side navigation keeps the previous scroll offset by
 * default, so footer links would open the next page scrolled to its bottom. Reset to the top on
 * path changes (filters/tabs that only change the query string keep their position) and honour
 * #hash targets such as /resources#faq-privacy.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // Back/forward: leave the browser's restored position alone.
    if (navigationType === 'POP' && !hash) return undefined;
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Wait for the target route to render before scrolling.
      const frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ block: 'start' });
          return;
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    // 'instant' overrides the global `scroll-behavior: smooth` so pages do not animate upward.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash, navigationType]);

  return null;
}

/** Creates the tag on first use, then keeps its value current. */
function setHeadTag(selector: string, create: () => HTMLElement, attribute: string, value: string) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

const metaTag = (key: 'name' | 'property', name: string) => () => {
  const element = document.createElement('meta');
  element.setAttribute(key, name);
  return element;
};

/** Per-page title, description, canonical link and social preview tags, plus page-view tracking. */
function RouteSeoManager() {
  const { pathname } = useLocation();
  const { properties, advisors } = usePrototype();
  const trackedPath = useRef('');

  useEffect(() => {
    const property = properties.find((p) => pathname === `/properties/${p.id}`);
    const advisor = advisors.find((a) => pathname === `/advisors/${a.id}`);
    const meta = property
      ? {
          title: `${property.title}, ${property.city} — 518 Realty`,
          description: property.description.slice(0, 155),
        }
      : advisor
        ? {
            title: `${advisor.name}, Real Estate Agent — 518 Realty`,
            description: advisor.bio.slice(0, 155),
          }
        : ROUTE_META.find((r) => r.match(pathname)) ?? {
            title: 'Page Not Found — 518 Realty',
            description: 'The requested 518 Realty prototype page could not be found.',
          };

    document.title = meta.title;
    const url = `${window.location.origin}${pathname}`;
    setHeadTag('meta[name="description"]', metaTag('name', 'description'), 'content', meta.description);
    setHeadTag('meta[property="og:title"]', metaTag('property', 'og:title'), 'content', meta.title);
    setHeadTag('meta[property="og:description"]', metaTag('property', 'og:description'), 'content', meta.description);
    setHeadTag('meta[property="og:url"]', metaTag('property', 'og:url'), 'content', url);
    setHeadTag(
      'link[rel="canonical"]',
      () => Object.assign(document.createElement('link'), { rel: 'canonical' }),
      'href',
      url
    );

    // Count public pages once per visit to a path; staff and demo-guide screens are not visitors.
    if (trackedPath.current === pathname) return;
    trackedPath.current = pathname;
    if (pathname === '/admin' || pathname === '/guide') return;
    trackEvent('page_view', pathname === '/' ? 'Homepage' : meta.title.split(' — ')[0]);
    if (property) trackEvent('property_view', property.id);
  }, [pathname, properties, advisors]);

  return null;
}

export function App() {
  return (
    <PrototypeProvider>
      <BrowserRouter>
        <ScrollManager />
        <RouteSeoManager />
        <Routes>
          <Route
            path="/admin"
            element={
              <Suspense fallback={<p role="status" style={{ padding: '2rem' }}>Loading staff dashboard…</p>}>
                <AdminCrmPage />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <SiteLayout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/properties" element={<PropertiesPage />} />
                  <Route path="/properties/:id" element={<PropertyDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/advisors" element={<AdvisorsPage />} />
                  <Route path="/advisors/:id" element={<AdvisorProfilePage />} />
                  <Route path="/resources" element={<ResourcesPage />} />
                  <Route path="/insights" element={<InsightsPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/login" element={<AuthPage initialMode="login" />} />
                  <Route path="/register" element={<AuthPage initialMode="register" />} />
                  <Route path="/buyer" element={<BuyerPortalPage />} />
                  <Route path="/guide" element={<GuidePage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </SiteLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </PrototypeProvider>
  );
}

export default App;
