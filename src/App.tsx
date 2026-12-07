import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { PrototypeProvider } from './state/PrototypeProvider';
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
import { AdminCrmPage } from './pages/AdminCrmPage';
import { NotFoundPage } from './pages/NotFoundPage';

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
    title: 'Admin & CRM Operations Console — 518 Realty',
    description: 'Manage CRM leads, showing requests, buyer accounts, Website CMS, and MLS sync logs.',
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

function RouteSeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META.find((r) => r.match(pathname)) ?? {
      title: 'Page Not Found — 518 Realty',
      description: 'The requested 518 Realty prototype page could not be found.',
    };
    document.title = meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', meta.description);
    }
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <PrototypeProvider>
      <BrowserRouter>
        <ScrollManager />
        <RouteSeoManager />
        <Routes>
          <Route path="/admin" element={<AdminCrmPage />} />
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
