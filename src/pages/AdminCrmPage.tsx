import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Building,
  CalendarClock,
  Database,
  Download,
  FileEdit,
  Inbox,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  Settings,
  Star,
  Users,
} from 'lucide-react';
import { AnalyticsPanel } from '../components/admin/AnalyticsPanel';
import { ArticleManager } from '../components/admin/ArticleManager';
import { PageTextEditor } from '../components/admin/PageTextEditor';
import { SectionHelp, type AdminSection } from '../components/admin/sectionHelp';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { InfoTip } from '../components/InfoTip';
import { ToastViewport } from '../components/ToastViewport';
import { LEAD_STATUS_HELP, PROPERTY_STATUS_HELP } from '../data/help';
import { INITIAL_ADMIN_SETTINGS } from '../data/mockData';
import { usePrototype } from '../state/PrototypeContext';
import type { CmsContent, LeadStatus, PropertyCategory, PropertyStatus } from '../types/domain';
import { formatPrice, getLeadStatusBadgeClass, getPropertyStatusBadgeClass } from '../utils/format';
import { smoothBehavior } from '../utils/motion';

type LeadSort = 'newest' | 'oldest' | 'name' | 'status';

const ADMIN_NAV: {
  id: AdminSection;
  label: string;
  hint: string;
  icon: React.ComponentType<{ size?: number }>;
}[] = [
  { id: 'overview', label: 'Dashboard', hint: 'Today at a glance', icon: LayoutDashboard },
  { id: 'leads', label: 'Leads & Enquiries', hint: 'People who contacted you', icon: Inbox },
  { id: 'showings', label: 'Showing Requests', hint: 'Property visit requests', icon: CalendarClock },
  { id: 'buyers', label: 'Buyer Accounts', hint: 'Registered visitors', icon: Users },
  { id: 'listings', label: 'Property Listings', hint: 'Homes shown on the site', icon: Building },
  { id: 'cms', label: 'Website Content', hint: 'Edit pages and articles', icon: FileEdit },
  { id: 'analytics', label: 'Visitor Analytics', hint: 'What visitors look at', icon: BarChart3 },
  { id: 'mls', label: 'MLS Listing Feed', hint: 'Automatic property updates', icon: Database },
  { id: 'settings', label: 'Settings', hint: 'Business contact details', icon: Settings },
];

function LeadStatusTip() {
  return (
    <InfoTip topic="lead stages">
      <dl>
        {LEAD_STATUSES.map((status) => (
          <div key={status}>
            <dt>{status}</dt>
            <dd>{LEAD_STATUS_HELP[status]}</dd>
          </div>
        ))}
      </dl>
    </InfoTip>
  );
}

const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Showing Scheduled', 'Qualified', 'Archived'];
const PROPERTY_STATUSES: PropertyStatus[] = ['Active', 'New Listing', 'Open House', 'Under Contract'];
const PROPERTY_CATEGORIES: PropertyCategory[] = ['Residential', 'Commercial', 'Land'];

const CMS_TABS = [
  { id: 'home', label: 'Homepage' },
  { id: 'pages', label: 'Page text' },
  { id: 'articles', label: 'Articles' },
];

/** The homepage featured grid shows at most this many listings. */
const MAX_FEATURED = 6;

export function AdminCrmPage() {
  const {
    leads,
    advisors,
    properties,
    managedBuyers,
    buyerPortfolios,
    cmsContent,
    syncLogs,
    isMlsSyncing,
    adminSettings,
    isAdminDemoSignedIn,
    signOutAdminDemo,
    updateLeadStatus,
    assignLeadAgent,
    addLeadNote,
    toggleManagedBuyerStatus,
    updatePropertyListing,
    updateCmsContent,
    toggleFeaturedProperty,
    runSimulatedMlsSync,
    updateAdminSettings,
    restoreDefaultAdminSettings,
    resetDemoData,
    pushToast,
  } = usePrototype();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = (searchParams.get('section') as AdminSection) || 'overview';
  const cmsTab = CMS_TABS.find((t) => t.id === searchParams.get('tab'))?.id ?? 'home';

  // Leads & Showings state
  const [leadFilterStatus, setLeadFilterStatus] = useState<string>('');
  const [leadSearch, setLeadSearch] = useState('');
  const [leadSort, setLeadSort] = useState<LeadSort>('newest');
  const [leadAgentFilter, setLeadAgentFilter] = useState('');
  const [leadTypeFilter, setLeadTypeFilter] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id ?? '');
  // The note draft belongs to one lead, so it can never be saved against a different lead
  // when the inspector switches (e.g. the lead leaves the current filter after a status change).
  const [noteDraft, setNoteDraft] = useState<{ leadId: string | null; text: string }>({ leadId: null, text: '' });

  // Buyers inspector state
  const [buyerSearch, setBuyerSearch] = useState('');
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>(managedBuyers[0]?.id ?? '');
  const buyerInspectorRef = useRef<HTMLHeadingElement>(null);

  // Listings filter & editor state
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategoryFilter, setListingCategoryFilter] = useState<string>('');
  const [listingStatusFilter, setListingStatusFilter] = useState<string>('');
  const [editingPropertyId, setEditingPropertyId] = useState<string>(properties[0]?.id ?? '');
  const [listingDraft, setListingDraft] = useState<{
    status: PropertyStatus;
    price: string;
    openHouseSlot: string;
  }>({
    status: properties[0]?.status ?? 'Active',
    price: String(properties[0]?.price ?? ''),
    openHouseSlot: properties[0]?.openHouseSlot ?? '',
  });
  const [listingError, setListingError] = useState('');
  const listingEditorRef = useRef<HTMLHeadingElement>(null);

  // CMS & Settings state
  const [cmsDraft, setCmsDraft] = useState(cmsContent);
  const [cmsSaved, setCmsSaved] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState(adminSettings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [cmsError, setCmsError] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmRestoreSettingsOpen, setConfirmRestoreSettingsOpen] = useState(false);
  const inspectorRef = useRef<HTMLHeadingElement>(null);

  // Re-sync the CMS draft when published content changes (publish, featured toggle, reset),
  // but keep fields the admin is still editing so unsaved edits are not lost.
  const lastCmsContent = useRef(cmsContent);
  useEffect(() => {
    const previous = lastCmsContent.current;
    lastCmsContent.current = cmsContent;
    setCmsDraft((draft) => {
      const next = { ...cmsContent };
      (Object.keys(cmsContent) as (keyof CmsContent)[]).forEach((key) => {
        if (draft[key] !== previous[key]) {
          (next as Record<string, unknown>)[key] = draft[key];
        }
      });
      return next;
    });
  }, [cmsContent]);

  useEffect(() => {
    setSettingsDraft(adminSettings);
  }, [adminSettings]);

  const cmsDirty =
    cmsDraft.announcementBanner !== cmsContent.announcementBanner ||
    cmsDraft.heroHeadline !== cmsContent.heroHeadline ||
    cmsDraft.heroSubheadline !== cmsContent.heroSubheadline ||
    cmsDraft.brokerageTitle !== cmsContent.brokerageTitle ||
    cmsDraft.brokerageSummary !== cmsContent.brokerageSummary;

  const settingsDirty =
    settingsDraft.brokerageDisplayName !== adminSettings.brokerageDisplayName ||
    settingsDraft.contactEmail !== adminSettings.contactEmail ||
    settingsDraft.contactPhone !== adminSettings.contactPhone ||
    settingsDraft.officeAddress !== adminSettings.officeAddress ||
    settingsDraft.mlsDisclaimer !== adminSettings.mlsDisclaimer ||
    settingsDraft.defaultLeadAssignment !== adminSettings.defaultLeadAssignment;

  const settingsMatchDefaults =
    settingsDraft.brokerageDisplayName === INITIAL_ADMIN_SETTINGS.brokerageDisplayName &&
    settingsDraft.contactEmail === INITIAL_ADMIN_SETTINGS.contactEmail &&
    settingsDraft.contactPhone === INITIAL_ADMIN_SETTINGS.contactPhone &&
    settingsDraft.officeAddress === INITIAL_ADMIN_SETTINGS.officeAddress &&
    settingsDraft.mlsDisclaimer === INITIAL_ADMIN_SETTINGS.mlsDisclaimer &&
    settingsDraft.defaultLeadAssignment === INITIAL_ADMIN_SETTINGS.defaultLeadAssignment;

  const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    // Quote every cell and neutralise spreadsheet formulas (public form input reaches this export).
    const escapeCell = (val: string | number) => {
      const text = typeof val === 'string' && /^[=+\-@\t\r]/.test(val) ? `'${val}` : String(val);
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = [
      headers.map(escapeCell).join(','),
      ...rows.map((r) => r.map(escapeCell).join(',')),
    ].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported ${filename} (${rows.length} rows).`);
  };

  const setSection = (sec: AdminSection) => {
    setSearchParams({ section: sec }, { replace: true });
  };

  /** Open Leads from a dashboard number box with no leftover filters, so the list matches the number. */
  const openLeads = (status: string) => {
    setLeadSearch('');
    setLeadAgentFilter('');
    setLeadTypeFilter('');
    setLeadFilterStatus(status);
    setSection('leads');
  };

  const filteredLeads = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    const list = leads.filter((l) => {
      if (activeSection === 'showings' && l.type !== 'Showing Request') return false;
      if (leadFilterStatus && l.status !== leadFilterStatus) return false;
      if (leadAgentFilter && l.assignedAgentId !== leadAgentFilter) return false;
      if (activeSection === 'leads' && leadTypeFilter && l.type !== leadTypeFilter) return false;
      if (q) {
        const hay = `${l.name} ${l.email} ${l.propertyTitle} ${l.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      switch (leadSort) {
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'status':
          return a.status.localeCompare(b.status) || b.createdAt.localeCompare(a.createdAt);
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [leads, activeSection, leadFilterStatus, leadSearch, leadSort, leadAgentFilter, leadTypeFilter]);

  // The inspector only shows a lead that is visible in the current list/filter.
  const selectedLead = filteredLeads.find((l) => l.id === selectedLeadId) ?? filteredLeads[0] ?? null;

  const sectionLeads = activeSection === 'showings' ? leads.filter((l) => l.type === 'Showing Request') : leads;
  const statusCounts = LEAD_STATUSES.map((st) => ({
    status: st,
    count: sectionLeads.filter((l) => l.status === st).length,
  }));

  const inspectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    // On stacked (narrow) layouts the inspector sits below the list: move the user to it.
    if (window.matchMedia('(max-width: 1119px)').matches) {
      window.requestAnimationFrame(() => {
        inspectorRef.current?.scrollIntoView({ block: 'start', behavior: smoothBehavior() });
        inspectorRef.current?.focus({ preventScroll: true });
      });
    }
  };

  // Buyers filtering & inspection
  const filteredBuyers = useMemo(() => {
    const q = buyerSearch.trim().toLowerCase();
    if (!q) return managedBuyers;
    return managedBuyers.filter((b) => `${b.name} ${b.email}`.toLowerCase().includes(q));
  }, [managedBuyers, buyerSearch]);

  const selectedBuyerRecord =
    filteredBuyers.find((b) => b.id === selectedBuyerId) ?? filteredBuyers[0] ?? null;
  const selectedBuyerPortfolio = selectedBuyerRecord
    ? buyerPortfolios[selectedBuyerRecord.id] ?? null
    : null;
  const selectedBuyerSavedListings = selectedBuyerPortfolio
    ? properties.filter((p) => selectedBuyerPortfolio.favorites.includes(p.id))
    : [];
  const selectedBuyerLeads = selectedBuyerPortfolio
    ? leads.filter(
        (l) =>
          l.buyerAccountId === selectedBuyerPortfolio.account.id ||
          l.email.toLowerCase() === selectedBuyerPortfolio.account.email.toLowerCase()
      )
    : [];

  const inspectBuyer = (buyerId: string) => {
    setSelectedBuyerId(buyerId);
    if (window.matchMedia('(max-width: 1119px)').matches) {
      window.requestAnimationFrame(() => {
        buyerInspectorRef.current?.scrollIntoView({ block: 'start', behavior: smoothBehavior() });
        buyerInspectorRef.current?.focus({ preventScroll: true });
      });
    }
  };

  // Listings filtering & editing
  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return properties.filter((p) => {
      if (listingCategoryFilter && p.category !== listingCategoryFilter) return false;
      if (listingStatusFilter && p.status !== listingStatusFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.address} ${p.city} ${p.mlsNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, listingSearch, listingCategoryFilter, listingStatusFilter]);

  const selectedListing =
    filteredListings.find((p) => p.id === editingPropertyId) ?? filteredListings[0] ?? null;

  useEffect(() => {
    if (!selectedListing) return;
    setListingDraft({
      status: selectedListing.status,
      price: String(selectedListing.price),
      openHouseSlot: selectedListing.openHouseSlot ?? '',
    });
    setListingError('');
  }, [selectedListing?.id, selectedListing?.status, selectedListing?.price, selectedListing?.openHouseSlot, selectedListing]);

  const inspectListing = (propertyId: string) => {
    setEditingPropertyId(propertyId);
    if (window.matchMedia('(max-width: 1119px)').matches) {
      window.requestAnimationFrame(() => {
        listingEditorRef.current?.scrollIntoView({ block: 'start', behavior: smoothBehavior() });
        listingEditorRef.current?.focus({ preventScroll: true });
      });
    }
  };

  const advisorName = (agentId: string) => advisors.find((a) => a.id === agentId)?.name ?? 'Unassigned';

  const newLeadsCount = leads.filter((l) => l.status === 'New').length;
  const showingCount = leads.filter((l) => l.type === 'Showing Request').length;
  const residentialCount = properties.filter((p) => p.category === 'Residential').length;
  const commercialCount = properties.filter((p) => p.category === 'Commercial').length;
  const landCount = properties.filter((p) => p.category === 'Land').length;
  const latestSync = syncLogs[0] ?? null;

  const noteInput = noteDraft.leadId === selectedLead?.id ? noteDraft.text : '';

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteInput.trim()) return;
    addLeadNote(selectedLead.id, noteInput);
    setNoteDraft({ leadId: null, text: '' });
  };

  return (
    <div className="admin-shell">
      {/* Admin Sidebar */}
      <aside className="admin-sidebar" aria-label="Admin and CRM sidebar">
        <div>
          <Link to="/" className="brand-mark" aria-label="Return to 518 Realty public website">
            <span className="brand-mark__monogram" aria-hidden="true">
              518
            </span>
            <span className="brand-mark__text">
              <span className="brand-mark__name" style={{ color: 'var(--color-ivory)' }}>
                518 Realty
              </span>
              <span className="brand-mark__sub" style={{ color: 'var(--color-brass-light)' }}>
                Staff Dashboard
              </span>
            </span>
          </Link>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className="admin-sidebar__btn"
                aria-current={activeSection === item.id ? 'page' : undefined}
                aria-label={item.label}
                aria-describedby={`admin-nav-hint-${item.id}`}
                onClick={() => setSection(item.id)}
              >
                <Icon size={16} aria-hidden="true" />
                <span className="admin-sidebar__text">
                  <span>{item.label}</span>
                  <span id={`admin-nav-hint-${item.id}`} className="admin-sidebar__hint">
                    {item.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__demo-box">
            <strong style={{ color: 'var(--color-brass-light)', display: 'block', marginBottom: '0.2rem' }}>
              {isAdminDemoSignedIn ? 'Demo Admin Session Active' : 'Demo Operational Data'}
            </strong>
            Changes are saved in this browser only. No MLS feed or shared database is connected.
          </div>

          <Link to="/guide" className="btn btn--secondary btn--sm btn--full">
            How this demo works
          </Link>
          <Link to="/" className="btn btn--secondary btn--sm btn--full">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Public Site</span>
          </Link>
        </div>
      </aside>

      {/* Main Operational Workspace */}
      <main className="admin-main">
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.75rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div>
            <span className="badge badge--brass" style={{ marginBottom: '0.35rem' }}>
              Demonstration Data · Internal Operations View
            </span>
            <h1 style={{ fontSize: '1.9rem' }}>
              {ADMIN_NAV.find((n) => n.id === activeSection)?.label ?? 'Dashboard'}
            </h1>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Link to="/properties" className="btn btn--secondary btn--sm">
              Preview Public Listings
            </Link>
            <Link to="/buyer" className="btn btn--secondary btn--sm">
              View Buyer Portal
            </Link>
            {isAdminDemoSignedIn && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={signOutAdminDemo}>
                Exit Admin Role
              </button>
            )}
          </div>
        </header>

        <SectionHelp section={ADMIN_NAV.some((n) => n.id === activeSection) ? activeSection : 'overview'} />

        {/* OVERVIEW */}
        {activeSection === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="grid-4">
              <button type="button" className="metric-tile metric-tile--action" onClick={() => openLeads('')}>
                <div className="metric-tile__label">All Leads</div>
                <div className="metric-tile__value">{leads.length}</div>
                <div className="metric-tile__note">Everyone who has contacted you</div>
              </button>
              <button
                type="button"
                className="metric-tile metric-tile--action"
                onClick={() => openLeads('New')}
              >
                <div className="metric-tile__label">Waiting for a Reply</div>
                <div className="metric-tile__value">{newLeadsCount}</div>
                <div className="metric-tile__note">New leads nobody has contacted</div>
              </button>
              <button type="button" className="metric-tile metric-tile--action" onClick={() => setSection('showings')}>
                <div className="metric-tile__label">Showing Requests</div>
                <div className="metric-tile__value">{showingCount}</div>
                <div className="metric-tile__note">People asking to visit a property</div>
              </button>
              <button type="button" className="metric-tile metric-tile--action" onClick={() => setSection('listings')}>
                <div className="metric-tile__label">Properties on the Site</div>
                <div className="metric-tile__value">{properties.length}</div>
                <div className="metric-tile__note">
                  {residentialCount} homes · {commercialCount} commercial · {landCount} land
                </div>
              </button>
            </div>

            <div className="grid-3">
              <button type="button" className="metric-tile metric-tile--action" onClick={() => setSection('buyers')}>
                <div className="metric-tile__label">Registered Buyers</div>
                <div className="metric-tile__value">{managedBuyers.length}</div>
                <div className="metric-tile__note">
                  {managedBuyers.filter((b) => b.status === 'Active').length} active ·{' '}
                  {managedBuyers.filter((b) => b.status === 'Paused').length} paused
                </div>
              </button>
              <button type="button" className="metric-tile metric-tile--action" onClick={() => setSection('cms')}>
                <div className="metric-tile__label">Featured on Homepage</div>
                <div className="metric-tile__value">
                  {cmsContent.featuredPropertyIds.length} / {MAX_FEATURED}
                </div>
                <div className="metric-tile__note">Properties highlighted to visitors</div>
              </button>
              <button type="button" className="metric-tile metric-tile--action" onClick={() => setSection('mls')}>
                <div className="metric-tile__label">Last Listing Update (Simulated)</div>
                <div className="metric-tile__value" style={{ fontSize: '1.25rem', lineHeight: 1.4 }}>
                  {latestSync?.status ?? 'Idle'}
                </div>
                <div className="metric-tile__note tabular-nums">
                  {latestSync?.timestamp ?? 'No sync run yet'}
                </div>
              </button>
            </div>

            <div className="surface-card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>How a website message reaches your team</h2>
              <ol className="flow">
                <li>
                  <strong>Visitor sends a form</strong>
                  <span>A question or a request to see a property.</span>
                </li>
                <li>
                  <strong>It appears as “New”</strong>
                  <span>Listed under Leads &amp; Enquiries automatically.</span>
                </li>
                <li>
                  <strong>An agent takes it</strong>
                  <span>Assigned automatically; you can change who.</span>
                </li>
                <li>
                  <strong>You follow up</strong>
                  <span>Call or email, update the status, add notes.</span>
                </li>
              </ol>
            </div>

            <div className="surface-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.4rem' }}>Recent Enquiries &amp; Showing Requests</h2>
                <button type="button" className="btn btn--primary btn--sm" onClick={() => setSection('leads')}>
                  Open Lead Workspace
                </button>
              </div>

              <div className="table-region" role="region" aria-labelledby="recent-leads-caption" tabIndex={0}>
                <table className="data-table data-table--responsive">
                  <caption id="recent-leads-caption" className="visually-hidden">
                    Recent leads and enquiries
                  </caption>
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Property / Subject</th>
                      <th>Type</th>
                      <th>Assigned Advisor</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...leads]
                      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                      .slice(0, 5)
                      .map((lead) => {
                        const adv = advisors.find((a) => a.id === lead.assignedAgentId);
                        return (
                          <tr key={lead.id}>
                            <th>
                              <div>{lead.name}</div>
                              <div style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-muted)' }}>
                                {lead.email}
                              </div>
                            </th>
                            <td data-label="Subject">{lead.propertyTitle}</td>
                            <td data-label="Type">{lead.type}</td>
                            <td data-label="Advisor">{adv?.name ?? 'Unassigned'}</td>
                            <td data-label="Status">
                              <span className={getLeadStatusBadgeClass(lead.status)}>{lead.status}</span>
                            </td>
                            <td data-label="Created" className="tabular-nums">{lead.createdAt}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* LEADS & SHOWING REQUESTS WORKSPACE */}
        {(activeSection === 'leads' || activeSection === 'showings') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="status-filter" role="group" aria-label="Filter leads by status">
              <button
                type="button"
                className="status-filter__btn"
                aria-pressed={leadFilterStatus === ''}
                onClick={() => setLeadFilterStatus('')}
              >
                All <span className="status-filter__count">{sectionLeads.length}</span>
              </button>
              {statusCounts.map(({ status, count }) => (
                <button
                  key={status}
                  type="button"
                  className="status-filter__btn"
                  aria-pressed={leadFilterStatus === status}
                  onClick={() => setLeadFilterStatus(leadFilterStatus === status ? '' : status)}
                >
                  {status} <span className="status-filter__count">{count}</span>
                </button>
              ))}
            </div>
            <div className="label-row" style={{ marginTop: '-0.5rem', fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
              <span>
                {leadFilterStatus
                  ? `${leadFilterStatus}: ${LEAD_STATUS_HELP[leadFilterStatus as LeadStatus]}`
                  : 'Status shows how far you have got with each person.'}
              </span>
              <LeadStatusTip />
            </div>
            <div className="surface-card" style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <input
                type="search"
                aria-label="Filter leads by contact, email, or property"
                className="field__input"
                style={{ flex: '1 1 220px', minHeight: '40px' }}
                placeholder="Search contact, email, or property…"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
              />

              <select
                aria-label="Show leads handled by"
                className="field__select field__select--compact"
                value={leadAgentFilter}
                onChange={(e) => setLeadAgentFilter(e.target.value)}
              >
                <option value="">All agents</option>
                {advisors.map((adv) => (
                  <option key={adv.id} value={adv.id}>
                    {adv.name}
                  </option>
                ))}
              </select>
              {activeSection === 'leads' && (
                <select
                  aria-label="Show request type"
                  className="field__select field__select--compact"
                  value={leadTypeFilter}
                  onChange={(e) => setLeadTypeFilter(e.target.value)}
                >
                  <option value="">All request types</option>
                  <option value="Enquiry">Property enquiry</option>
                  <option value="Showing Request">Showing request</option>
                  <option value="General Contact">General contact</option>
                </select>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <label htmlFor="lead-sort-select" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                  Sort leads
                </label>
                <select
                  id="lead-sort-select"
                  className="field__select field__select--compact"
                  value={leadSort}
                  onChange={(e) => setLeadSort(e.target.value as LeadSort)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Contact Name (A–Z)</option>
                  <option value="status">Status</option>
                </select>
              </div>

              <InfoTip topic="spreadsheet download">
                Downloads the leads currently listed as a file that opens in Excel or Google Sheets.
              </InfoTip>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() =>
                  downloadCsv(
                    activeSection === 'showings' ? '518-realty-showings-demo.csv' : '518-realty-leads-demo.csv',
                    ['Lead ID', 'Name', 'Email', 'Phone', 'Subject', 'Type', 'Status', 'Advisor', 'Requested Date', 'Created'],
                    filteredLeads.map((l) => [
                      l.id,
                      l.name,
                      l.email,
                      l.phone,
                      l.propertyTitle,
                      l.type,
                      l.status,
                      advisorName(l.assignedAgentId),
                      l.requestedDate ?? '',
                      l.createdAt,
                    ])
                  )
                }
              >
                <Download size={14} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="crm-split">
              <div className="table-region" role="region" aria-labelledby="crm-leads-caption" tabIndex={0}>
                <table className="data-table data-table--responsive">
                  <caption id="crm-leads-caption" className="visually-hidden">
                    CRM lead records
                  </caption>
                  <thead>
                    <tr>
                      <th>Lead</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Received</th>
                      <th>
                        <span className="visually-hidden">Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className={selectedLead?.id === lead.id ? 'data-table__row--selected' : undefined}
                      >
                        <th>
                          <div>{lead.name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-slate)' }}>
                            {lead.propertyTitle}
                          </div>
                        </th>
                        <td data-label="Type">{lead.type}</td>
                        <td data-label="Status">
                          <span className={getLeadStatusBadgeClass(lead.status)}>{lead.status}</span>
                        </td>
                        <td data-label="Received" className="tabular-nums">{lead.createdAt}</td>
                        <td className="data-table__action">
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            aria-pressed={selectedLead?.id === lead.id}
                            aria-label={`Open lead: ${lead.name}`}
                            onClick={() => inspectLead(lead.id)}
                          >
                            {selectedLead?.id === lead.id ? 'Viewing' : 'Open'}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredLeads.length === 0 && (
                      <tr>
                        <td colSpan={5} className="data-table__empty">
                          No leads match these filters.{' '}
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => {
                              setLeadSearch('');
                              setLeadFilterStatus('');
                              setLeadAgentFilter('');
                              setLeadTypeFilter('');
                            }}
                          >
                            Clear filters
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Lead Detail & Operations Panel */}
              {selectedLead ? (
                <section className="surface-card crm-inspector" aria-label="Lead details">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <span className={getLeadStatusBadgeClass(selectedLead.status)}>{selectedLead.status}</span>
                      <h2 ref={inspectorRef} tabIndex={-1} style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>
                        {selectedLead.name}
                      </h2>
                      <dl className="crm-inspector__contact">
                        <div>
                          <dt>Email</dt>
                          <dd>
                            <a href={`mailto:${selectedLead.email}`}>{selectedLead.email}</a>
                          </dd>
                        </div>
                        <div>
                          <dt>Phone</dt>
                          <dd>{selectedLead.phone ? selectedLead.phone : 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt>Received</dt>
                          <dd className="tabular-nums">{selectedLead.createdAt}</dd>
                        </div>
                      </dl>
                    </div>
                    <span className="badge badge--stone">{selectedLead.type}</span>
                  </div>

                  <div style={{ padding: '0.9rem', backgroundColor: 'var(--color-stone)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}>
                    <strong>Subject:</strong> {selectedLead.propertyTitle}
                    {selectedLead.requestedDate && (
                      <div style={{ marginTop: '0.35rem', color: 'var(--color-forest)', fontWeight: 600 }}>
                        Requested Showing: {selectedLead.requestedDate}
                      </div>
                    )}
                    <p style={{ marginTop: '0.5rem', color: 'var(--color-slate)' }}>{selectedLead.message}</p>
                  </div>

                  <div className="form-row form-row--2">
                    <div className="field">
                      <div className="label-row">
                        <label className="field__label" htmlFor="lead-status-select">Lead Status</label>
                        <LeadStatusTip />
                      </div>
                      <select
                        id="lead-status-select"
                        className="field__select"
                        value={selectedLead.status}
                        onChange={(e) => updateLeadStatus(selectedLead.id, e.target.value as LeadStatus)}
                      >
                        {LEAD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <div className="label-row">
                        <label className="field__label" htmlFor="lead-advisor-select">Assigned Advisor</label>
                        <InfoTip topic="who handles it">
                          The agent responsible for replying to this person.
                        </InfoTip>
                      </div>
                      <select
                        id="lead-advisor-select"
                        className="field__select"
                        value={selectedLead.assignedAgentId}
                        onChange={(e) => assignLeadAgent(selectedLead.id, e.target.value)}
                      >
                        {advisors.map((adv) => (
                          <option key={adv.id} value={adv.id}>
                            {adv.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '1rem' }}>
                    <div className="label-row" style={{ marginBottom: '0.65rem' }}>
                      <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 700 }}>
                        Internal CRM Notes ({selectedLead.notes.length})
                      </h3>
                      <InfoTip topic="private notes">
                        Notes for your team only, such as “called, call back Friday”. The visitor never sees them.
                      </InfoTip>
                    </div>
                    {selectedLead.notes.length === 0 ? (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginBottom: '0.75rem' }}>
                        No internal notes yet. Add a follow-up note below.
                      </p>
                    ) : (
                      <ul style={{ display: 'grid', gap: '0.5rem', marginBottom: '0.9rem' }}>
                        {selectedLead.notes.map((n) => (
                          <li
                            key={n.id}
                            style={{
                              padding: '0.65rem 0.85rem',
                              backgroundColor: 'var(--color-ivory)',
                              border: '1px solid var(--color-border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: 'var(--text-xs)',
                            }}
                          >
                            <div style={{ fontWeight: 600, color: 'var(--color-forest)' }}>
                              {n.author} · {n.createdAt}
                            </div>
                            <div style={{ marginTop: '0.2rem', color: 'var(--color-charcoal)' }}>{n.text}</div>
                          </li>
                        ))}
                      </ul>
                    )}

                    <form className="form-stack" onSubmit={handleAddNote}>
                      <div className="field">
                        <label className="field__label" htmlFor="crm-note-input">Add internal note</label>
                        <textarea
                          id="crm-note-input"
                          className="field__textarea"
                          style={{ minHeight: '76px' }}
                          placeholder="Log call outcome, showing confirmation, or disclosure status…"
                          value={noteInput}
                          onChange={(e) => setNoteDraft({ leadId: selectedLead.id, text: e.target.value })}
                        />
                      </div>
                      <button type="submit" className="btn btn--primary btn--sm" disabled={!noteInput.trim()}>
                        Save Internal Note
                      </button>
                    </form>
                  </div>
                </section>
              ) : (
                <div className="empty-state">
                  <p>Select a lead to see its details, status and internal notes.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BUYER ACCOUNTS */}
        {activeSection === 'buyers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="surface-card" style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
              <input
                type="search"
                aria-label="Search buyer accounts by name or email"
                className="field__input"
                style={{ flex: '1 1 240px', minHeight: '40px' }}
                placeholder="Search buyer name or email…"
                value={buyerSearch}
                onChange={(e) => setBuyerSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() =>
                  downloadCsv(
                    '518-realty-buyers-demo.csv',
                    ['ID', 'Name', 'Email', 'Registered', 'Saved Homes', 'Saved Searches', 'Alerts Enabled', 'Status'],
                    filteredBuyers.map((b) => [
                      b.id,
                      b.name,
                      b.email,
                      b.registeredAt,
                      b.savedCount,
                      b.savedSearchesCount,
                      b.alertsEnabled ? 'Yes' : 'No',
                      b.status,
                    ])
                  )
                }
              >
                <Download size={14} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="crm-split">
              <div className="table-region" role="region" aria-labelledby="buyer-accounts-caption" tabIndex={0}>
                <table className="data-table data-table--responsive">
                  <caption id="buyer-accounts-caption" className="visually-hidden">
                    Managed buyer accounts
                  </caption>
                  <thead>
                    <tr>
                      <th>Buyer</th>
                      <th>Saved</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBuyers.map((b) => (
                      <tr
                        key={b.id}
                        className={selectedBuyerRecord?.id === b.id ? 'data-table__row--selected' : undefined}
                      >
                        <th>
                          <div>{b.name}</div>
                          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-muted)' }}>
                            {b.email}
                          </div>
                        </th>
                        <td data-label="Saved Homes" className="tabular-nums">
                          {b.savedCount} homes · {b.savedSearchesCount} searches
                        </td>
                        <td data-label="Status">
                          <span className={b.status === 'Active' ? 'badge badge--success' : 'badge badge--stone'}>
                            {b.status}
                          </span>
                        </td>
                        <td data-label="Actions" className="data-table__action">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              aria-pressed={selectedBuyerRecord?.id === b.id}
                              aria-label={`Inspect buyer: ${b.name}`}
                              onClick={() => inspectBuyer(b.id)}
                            >
                              {selectedBuyerRecord?.id === b.id ? 'Viewing' : 'Inspect'}
                            </button>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() => toggleManagedBuyerStatus(b.id)}
                            >
                              {b.status === 'Active' ? 'Pause' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredBuyers.length === 0 && (
                      <tr>
                        <td colSpan={4} className="data-table__empty">
                          No buyer accounts match &ldquo;{buyerSearch}&rdquo;.{' '}
                          <button type="button" className="link-btn" onClick={() => setBuyerSearch('')}>
                            Clear search
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {selectedBuyerPortfolio && selectedBuyerRecord ? (
                <section className="surface-card crm-inspector" aria-label="Buyer profile details">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <span className={selectedBuyerRecord.status === 'Active' ? 'badge badge--success' : 'badge badge--stone'}>
                        {selectedBuyerRecord.status}
                      </span>
                      <h2 ref={buyerInspectorRef} tabIndex={-1} style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>
                        {selectedBuyerPortfolio.account.fullName}
                      </h2>
                      <dl className="crm-inspector__contact">
                        <div>
                          <dt>Email</dt>
                          <dd>{selectedBuyerPortfolio.account.email}</dd>
                        </div>
                        <div>
                          <dt>Phone</dt>
                          <dd>{selectedBuyerPortfolio.account.phone || 'Not provided'}</dd>
                        </div>
                        <div>
                          <dt>Areas</dt>
                          <dd>{selectedBuyerPortfolio.account.preferredNeighborhoods || 'Not set'}</dd>
                        </div>
                        <div>
                          <dt>Budget</dt>
                          <dd>{selectedBuyerPortfolio.account.budgetRange || 'Not set'}</dd>
                        </div>
                        <div>
                          <dt>Registered</dt>
                          <dd className="tabular-nums">{selectedBuyerPortfolio.account.registeredAt}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: '0.5rem' }}>
                      Saved Properties ({selectedBuyerSavedListings.length})
                    </h3>
                    {selectedBuyerSavedListings.length === 0 ? (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>No saved properties.</p>
                    ) : (
                      <ul style={{ display: 'grid', gap: '0.4rem' }}>
                        {selectedBuyerSavedListings.map((prop) => (
                          <li key={prop.id} style={{ fontSize: 'var(--text-xs)' }}>
                            <Link to={`/properties/${prop.id}`} style={{ color: 'var(--color-forest)', textDecoration: 'underline', fontWeight: 600 }}>
                              {prop.title}
                            </Link>{' '}
                            <span style={{ color: 'var(--color-muted)' }}>· {formatPrice(prop.price)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: '0.5rem' }}>
                      Enquiries &amp; CRM Activity ({selectedBuyerLeads.length || selectedBuyerPortfolio.enquiries.length})
                    </h3>
                    {selectedBuyerLeads.length === 0 && selectedBuyerPortfolio.enquiries.length === 0 ? (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                        No enquiries or showing requests recorded for this buyer.
                      </p>
                    ) : (
                      <ul style={{ display: 'grid', gap: '0.45rem' }}>
                        {(selectedBuyerLeads.length > 0
                          ? selectedBuyerLeads.map((l) => ({
                              id: l.id,
                              title: l.propertyTitle,
                              type: l.type,
                              status: l.status,
                              date: l.createdAt,
                            }))
                          : selectedBuyerPortfolio.enquiries.map((e) => ({
                              id: e.id,
                              title: e.propertyTitle,
                              type: e.type,
                              status: e.status,
                              date: e.createdAt,
                            }))
                        ).map((item) => (
                          <li
                            key={item.id}
                            style={{
                              padding: '0.55rem 0.75rem',
                              backgroundColor: 'var(--color-ivory)',
                              border: '1px solid var(--color-border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: 'var(--text-xs)',
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>{item.title}</div>
                            <div style={{ color: 'var(--color-muted)' }}>
                              {item.type} · {item.status} · {item.date}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              ) : (
                <div className="empty-state">
                  <p>Select a buyer account to inspect their saved homes and enquiry activity.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* WEBSITE CMS & FEATURED PROPERTIES */}
        {activeSection === 'cms' && (
          <div style={{ marginBottom: '1.25rem' }}>
            <div className="segmented-control" role="group" aria-label="What to edit">
              {CMS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="segmented-control__btn"
                  aria-pressed={cmsTab === tab.id}
                  onClick={() => setSearchParams({ section: 'cms', tab: tab.id }, { replace: true })}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* Kept mounted (hidden) so half-written text survives switching between the tabs. */}
        {activeSection === 'cms' && (
          <>
            <div hidden={cmsTab !== 'pages'}>
              <PageTextEditor />
            </div>
            <div hidden={cmsTab !== 'articles'}>
              <ArticleManager />
            </div>
          </>
        )}
        {activeSection === 'cms' && cmsTab === 'home' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="surface-card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Homepage text</h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
                Changes appear on the homepage as soon as you publish. The brokerage intro also heads the About page.
              </p>

              <form
                className="form-stack"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cmsDraft.heroHeadline.trim()) {
                    setCmsError('The hero headline cannot be empty — it is the main heading of the homepage.');
                    document.getElementById('cms-hero-title')?.focus();
                    return;
                  }
                  if (!cmsDraft.brokerageTitle.trim()) {
                    setCmsError('The brokerage intro heading cannot be empty.');
                    document.getElementById('cms-broker-title')?.focus();
                    return;
                  }
                  setCmsError('');
                  updateCmsContent(cmsDraft);
                  setCmsSaved(true);
                }}
              >
                {cmsError && (
                  <div className="alert alert--warning" role="alert">
                    <span>{cmsError}</span>
                  </div>
                )}
                <div className="field">
                  <label className="field__label" htmlFor="cms-banner">Announcement Ribbon (the thin bar at the very top)</label>
                  <input
                    id="cms-banner"
                    type="text"
                    className="field__input"
                    value={cmsDraft.announcementBanner}
                    onChange={(e) => {
                      setCmsDraft((c) => ({ ...c, announcementBanner: e.target.value }));
                      setCmsSaved(false);
                    }}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="cms-hero-title">Hero Headline</label>
                  <input
                    id="cms-hero-title"
                    type="text"
                    className="field__input"
                    value={cmsDraft.heroHeadline}
                    aria-invalid={Boolean(cmsError) && !cmsDraft.heroHeadline.trim()}
                    required
                    onChange={(e) => {
                      setCmsDraft((c) => ({ ...c, heroHeadline: e.target.value }));
                      setCmsSaved(false);
                    }}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="cms-hero-sub">Hero Subheadline</label>
                  <textarea
                    id="cms-hero-sub"
                    className="field__textarea"
                    style={{ minHeight: '84px' }}
                    value={cmsDraft.heroSubheadline}
                    onChange={(e) => {
                      setCmsDraft((c) => ({ ...c, heroSubheadline: e.target.value }));
                      setCmsSaved(false);
                    }}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="cms-broker-title">Brokerage Intro Heading</label>
                  <input
                    id="cms-broker-title"
                    type="text"
                    className="field__input"
                    value={cmsDraft.brokerageTitle}
                    onChange={(e) => {
                      setCmsDraft((c) => ({ ...c, brokerageTitle: e.target.value }));
                      setCmsSaved(false);
                    }}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="cms-broker-summary">Brokerage Intro Summary</label>
                  <textarea
                    id="cms-broker-summary"
                    className="field__textarea"
                    style={{ minHeight: '84px' }}
                    value={cmsDraft.brokerageSummary}
                    onChange={(e) => {
                      setCmsDraft((c) => ({ ...c, brokerageSummary: e.target.value }));
                      setCmsSaved(false);
                    }}
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    Publish CMS Changes (Demo)
                  </button>
                  {cmsDirty && (
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => {
                        setCmsDraft(cmsContent);
                        setCmsError('');
                        setCmsSaved(false);
                      }}
                    >
                      Discard Changes
                    </button>
                  )}
                  {cmsSaved && !cmsDirty && (
                    <span className="form-actions__status" role="status">
                      CMS changes published to live prototype.
                    </span>
                  )}
                </div>
              </form>
            </div>

            <div className="surface-card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
                Featured Homepage Listings ({cmsContent.featuredPropertyIds.length})
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
                Choose which properties are highlighted on the homepage (up to {MAX_FEATURED}).
              </p>
              {cmsContent.featuredPropertyIds.length >= MAX_FEATURED && (
                <p className="alert alert--info" style={{ marginBottom: '1rem', fontSize: 'var(--text-sm)' }}>
                  All {MAX_FEATURED} homepage slots are in use. Remove a featured listing to add another.
                </p>
              )}
              {cmsContent.featuredPropertyIds.length === 0 && (
                <div className="alert alert--warning" style={{ marginBottom: '1rem' }}>
                  <span>No listings are featured. The homepage will show a “browse all listings” prompt instead.</span>
                </div>
              )}

              <div style={{ display: 'grid', gap: '0.65rem' }}>
                {properties.map((prop) => {
                  const isFeatured = cmsContent.featuredPropertyIds.includes(prop.id);
                  const featureLimitReached = !isFeatured && cmsContent.featuredPropertyIds.length >= MAX_FEATURED;
                  return (
                    <div
                      key={prop.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        padding: '0.75rem',
                        border: '1px solid var(--color-border-subtle)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{prop.title}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                          {prop.city} · {formatPrice(prop.price)} · {prop.mlsNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        className={isFeatured ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                        aria-pressed={isFeatured}
                        aria-label={`Feature ${prop.title} on homepage`}
                        disabled={featureLimitReached}
                        title={featureLimitReached ? `The homepage shows up to ${MAX_FEATURED} listings` : undefined}
                        onClick={() => toggleFeaturedProperty(prop.id)}
                      >
                        <Star size={14} aria-hidden="true" fill={isFeatured ? 'currentColor' : 'none'} />
                        <span>{isFeatured ? 'Featured' : 'Feature'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'analytics' && <AnalyticsPanel />}

        {/* PROPERTY LISTINGS OVERVIEW */}
        {activeSection === 'listings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="surface-card" style={{ padding: '1rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
              <input
                type="search"
                aria-label="Search listings by title, city, or MLS ID"
                className="field__input"
                style={{ flex: '1 1 220px', minHeight: '40px' }}
                placeholder="Search title, city, address, or MLS ID…"
                value={listingSearch}
                onChange={(e) => setListingSearch(e.target.value)}
              />
              <select
                aria-label="Filter listings by category"
                className="field__select field__select--compact"
                value={listingCategoryFilter}
                onChange={(e) => setListingCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {PROPERTY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter listings by status"
                className="field__select field__select--compact"
                value={listingStatusFilter}
                onChange={(e) => setListingStatusFilter(e.target.value)}
              >
                <option value="">Any Status</option>
                {PROPERTY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() =>
                  downloadCsv(
                    '518-realty-listings-demo.csv',
                    ['Demo MLS ID', 'Title', 'Address', 'City', 'Category', 'Type', 'Status', 'Price', 'Advisor', 'Featured'],
                    filteredListings.map((p) => [
                      p.mlsNumber,
                      p.title,
                      p.address,
                      p.city,
                      p.category,
                      p.propertyType,
                      p.status,
                      p.price,
                      advisorName(p.agentId),
                      cmsContent.featuredPropertyIds.includes(p.id) ? 'Yes' : 'No',
                    ])
                  )
                }
              >
                <Download size={14} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="label-row" style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)' }}>
              What each property status means
              <InfoTip topic="property statuses">
                <dl>
                  {PROPERTY_STATUSES.map((status) => (
                    <div key={status}>
                      <dt>{status}</dt>
                      <dd>{PROPERTY_STATUS_HELP[status]}</dd>
                    </div>
                  ))}
                </dl>
              </InfoTip>
            </div>

            <div className="crm-split">
              <div className="table-region" role="region" aria-labelledby="admin-listings-caption" tabIndex={0}>
                <table className="data-table data-table--responsive">
                  <caption id="admin-listings-caption" className="visually-hidden">
                    Property listings operational overview
                  </caption>
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredListings.map((prop) => {
                      const isFeatured = cmsContent.featuredPropertyIds.includes(prop.id);
                      const featureLimitReached =
                        !isFeatured && cmsContent.featuredPropertyIds.length >= MAX_FEATURED;
                      return (
                        <tr
                          key={prop.id}
                          className={selectedListing?.id === prop.id ? 'data-table__row--selected' : undefined}
                        >
                          <th>
                            <div>{prop.title}</div>
                            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-muted)' }}>
                              {prop.mlsNumber} · {prop.city}
                            </div>
                          </th>
                          <td data-label="Category">{prop.category}</td>
                          <td data-label="Price" className="tabular-nums">{formatPrice(prop.price)}</td>
                          <td data-label="Status">
                            <span className={getPropertyStatusBadgeClass(prop.status)}>{prop.status}</span>
                          </td>
                          <td data-label="Actions" className="data-table__action">
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                              <button
                                type="button"
                                className="btn btn--secondary btn--sm"
                                aria-pressed={selectedListing?.id === prop.id}
                                aria-label={`Edit listing: ${prop.title}`}
                                onClick={() => inspectListing(prop.id)}
                              >
                                {selectedListing?.id === prop.id ? 'Editing' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                className={isFeatured ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                                aria-pressed={isFeatured}
                                aria-label={`Toggle featured for ${prop.title}`}
                                disabled={featureLimitReached}
                                onClick={() => toggleFeaturedProperty(prop.id)}
                              >
                                <Star size={13} aria-hidden="true" fill={isFeatured ? 'currentColor' : 'none'} />
                                <span>{isFeatured ? 'Featured' : 'Feature'}</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredListings.length === 0 && (
                      <tr>
                        <td colSpan={5} className="data-table__empty">
                          No demonstration listings match those filters.{' '}
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => {
                              setListingSearch('');
                              setListingCategoryFilter('');
                              setListingStatusFilter('');
                            }}
                          >
                            Clear filters
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {selectedListing ? (
                <section className="surface-card crm-inspector" aria-label="Listing details and quick edit">
                  <div>
                    <span className={getPropertyStatusBadgeClass(selectedListing.status)}>
                      {selectedListing.status}
                    </span>
                    <h2 ref={listingEditorRef} tabIndex={-1} style={{ fontSize: '1.45rem', marginTop: '0.5rem' }}>
                      {selectedListing.title}
                    </h2>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: '0.2rem' }}>
                      {selectedListing.address}, {selectedListing.city}, {selectedListing.state} {selectedListing.zip} ·{' '}
                      {selectedListing.mlsNumber}
                    </p>
                  </div>

                  <form
                    className="form-stack"
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      const parsedPrice = Number(listingDraft.price);
                      if (!Number.isFinite(parsedPrice) || parsedPrice < 50000) {
                        setListingError('Please enter a valid illustrative price (at least $50,000).');
                        document.getElementById('admin-listing-price')?.focus();
                        return;
                      }
                      setListingError('');
                      updatePropertyListing(selectedListing.id, {
                        status: listingDraft.status,
                        price: Math.round(parsedPrice),
                        openHouseSlot: listingDraft.openHouseSlot.trim() || undefined,
                      });
                    }}
                  >
                    {listingError && (
                      <div className="alert alert--warning" role="alert">
                        <span>{listingError}</span>
                      </div>
                    )}
                    <div className="form-row form-row--2">
                      <div className="field">
                        <label className="field__label" htmlFor="admin-listing-status">Listing Status</label>
                        <select
                          id="admin-listing-status"
                          className="field__select"
                          value={listingDraft.status}
                          onChange={(e) =>
                            setListingDraft((d) => ({ ...d, status: e.target.value as PropertyStatus }))
                          }
                        >
                          {PROPERTY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label className="field__label" htmlFor="admin-listing-price">Demo Price ($ USD)</label>
                        <input
                          id="admin-listing-price"
                          type="number"
                          min={50000}
                          step={5000}
                          className="field__input"
                          value={listingDraft.price}
                          onChange={(e) => setListingDraft((d) => ({ ...d, price: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label className="field__label" htmlFor="admin-listing-openhouse">
                        Open House Slot (optional)
                      </label>
                      <input
                        id="admin-listing-openhouse"
                        type="text"
                        className="field__input"
                        placeholder="e.g. Sun, Dec 20 · 1:00 PM – 3:00 PM"
                        value={listingDraft.openHouseSlot}
                        onChange={(e) =>
                          setListingDraft((d) => ({ ...d, openHouseSlot: e.target.value }))
                        }
                      />
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button type="submit" className="btn btn--primary btn--sm">
                        Save Listing Changes
                      </button>
                      <Link to={`/properties/${selectedListing.id}`} className="btn btn--secondary btn--sm">
                        Open Public Listing
                      </Link>
                    </div>
                  </form>
                </section>
              ) : (
                <div className="empty-state">
                  <p>Select a listing to inspect or edit illustrative fields.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MLS SYNC STATUS & LOGS */}
        {activeSection === 'mls' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="surface-card" style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <span className="badge badge--warning" style={{ marginBottom: '0.4rem' }}>
                  Not connected: sample data only
                </span>
                <h2 style={{ fontSize: '1.5rem' }}>Automatic listing updates</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginTop: '0.25rem', maxWidth: '58ch' }}>
                  Connecting a real feed needs approval from your MLS provider. Until then these buttons
                  show how a successful or failed update would be recorded.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={isMlsSyncing}
                  onClick={() => runSimulatedMlsSync('success')}
                >
                  <RefreshCw size={16} aria-hidden="true" />
                  <span>{isMlsSyncing ? 'Running Simulated Sync…' : 'Run Simulated Sync Check'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={isMlsSyncing}
                  onClick={() => runSimulatedMlsSync('failure')}
                >
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>Simulate Sync Failure</span>
                </button>
              </div>
            </div>

            <div className="grid-4">
              <div className="metric-tile">
                <div className="metric-tile__label">Current Sync Status</div>
                <div className="metric-tile__value" style={{ fontSize: '1.35rem', lineHeight: 1.35 }}>
                  {isMlsSyncing ? 'Running (Simulated)' : latestSync?.status ?? 'Idle'}
                </div>
                <div className="metric-tile__note">Local prototype simulator</div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile__label">Last Sync Timestamp</div>
                <div className="metric-tile__value tabular-nums" style={{ fontSize: '1.15rem', lineHeight: 1.45 }}>
                  {latestSync?.timestamp ?? '—'}
                </div>
                <div className="metric-tile__note">{latestSync?.feedName ?? 'Placeholder feed'}</div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile__label">Properties Held</div>
                <div className="metric-tile__value">{properties.length}</div>
                <div className="metric-tile__note">
                  {residentialCount} Residential · {commercialCount} Commercial · {landCount} Land
                </div>
              </div>
              <div className="metric-tile">
                <div className="metric-tile__label">Update Attempts Logged</div>
                <div className="metric-tile__value">{syncLogs.length}</div>
                <div className="metric-tile__note">
                  {syncLogs.filter((l) => l.status === 'Simulated Error').length} simulated error log(s)
                </div>
              </div>
            </div>

            <div className="surface-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Synchronization Logs (Demo)</h3>
              <div className="table-region" role="region" aria-labelledby="mls-logs-caption" tabIndex={0}>
                <table className="data-table data-table--responsive">
                  <caption id="mls-logs-caption" className="visually-hidden">
                    MLS synchronization placeholder logs
                  </caption>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Source</th>
                      <th>Listings checked</th>
                      <th>Listings changed</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {syncLogs.map((log) => (
                      <tr key={log.id}>
                        <th className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                          {log.timestamp}
                        </th>
                        <td data-label="Feed">{log.feedName}</td>
                        <td data-label="Checked" className="tabular-nums">{log.recordsChecked}</td>
                        <td data-label="Updated" className="tabular-nums">{log.recordsUpdated}</td>
                        <td data-label="Status">
                          <span
                            className={
                              log.status === 'Simulated Success'
                                ? 'badge badge--success'
                                : log.status === 'Simulated Error'
                                  ? 'badge badge--error'
                                  : 'badge badge--stone'
                            }
                          >
                            {log.status}
                          </span>
                        </td>
                        <td data-label="Notes" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-slate)' }}>
                          {log.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {activeSection === 'settings' && (
          <div className="surface-card" style={{ padding: '1.75rem', maxWidth: '46rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Business details</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
              Sample contact details and the legal notice about listing data, shown across the site.
            </p>
            <form
              className="form-stack"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (!settingsDraft.brokerageDisplayName.trim()) {
                  setSettingsError('Brokerage display name cannot be empty.');
                  document.getElementById('set-name')?.focus();
                  return;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settingsDraft.contactEmail.trim())) {
                  setSettingsError('Please enter a valid contact email address.');
                  document.getElementById('set-email')?.focus();
                  return;
                }
                setSettingsError('');
                updateAdminSettings(settingsDraft);
                setSettingsSaved(true);
              }}
            >
              {settingsError && (
                <div className="alert alert--warning" role="alert">
                  <span>{settingsError}</span>
                </div>
              )}
              <div className="form-row form-row--2">
                <div className="field">
                  <label className="field__label" htmlFor="set-name">Brokerage Display Name</label>
                  <input
                    id="set-name"
                    type="text"
                    className="field__input"
                    value={settingsDraft.brokerageDisplayName}
                    onChange={(e) => {
                      setSettingsDraft((s) => ({ ...s, brokerageDisplayName: e.target.value }));
                      setSettingsSaved(false);
                    }}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="set-phone">Contact Phone</label>
                  <input
                    id="set-phone"
                    type="tel"
                    className="field__input"
                    value={settingsDraft.contactPhone}
                    onChange={(e) => {
                      setSettingsDraft((s) => ({ ...s, contactPhone: e.target.value }));
                      setSettingsSaved(false);
                    }}
                  />
                </div>
              </div>

              <div className="form-row form-row--2">
                <div className="field">
                  <label className="field__label" htmlFor="set-email">Contact Email</label>
                  <input
                    id="set-email"
                    type="email"
                    className="field__input"
                    value={settingsDraft.contactEmail}
                    onChange={(e) => {
                      setSettingsDraft((s) => ({ ...s, contactEmail: e.target.value }));
                      setSettingsSaved(false);
                    }}
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="set-default-advisor">Default Lead Advisor</label>
                  <select
                    id="set-default-advisor"
                    className="field__select"
                    value={settingsDraft.defaultLeadAssignment}
                    onChange={(e) => {
                      setSettingsDraft((s) => ({ ...s, defaultLeadAssignment: e.target.value }));
                      setSettingsSaved(false);
                    }}
                  >
                    {advisors.map((adv) => (
                      <option key={adv.id} value={adv.id}>
                        {adv.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="set-addr">Office Address (Placeholder)</label>
                <input
                  id="set-addr"
                  type="text"
                  className="field__input"
                  value={settingsDraft.officeAddress}
                  onChange={(e) => {
                    setSettingsDraft((s) => ({ ...s, officeAddress: e.target.value }));
                    setSettingsSaved(false);
                  }}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="set-mls">MLS Attribution Disclaimer</label>
                <textarea
                  id="set-mls"
                  className="field__textarea"
                  value={settingsDraft.mlsDisclaimer}
                  onChange={(e) => {
                    setSettingsDraft((s) => ({ ...s, mlsDisclaimer: e.target.value }));
                    setSettingsSaved(false);
                  }}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--primary">
                  Save Settings (Demo)
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={settingsMatchDefaults}
                  onClick={() => setConfirmRestoreSettingsOpen(true)}
                >
                  Restore Default Settings
                </button>
                <button type="button" className="btn btn--secondary" onClick={() => setConfirmResetOpen(true)}>
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Reset All Demo Data</span>
                </button>
                {settingsSaved && !settingsDirty && (
                  <span className="form-actions__status" role="status">
                    Settings saved to demonstration workspace.
                  </span>
                )}
              </div>
            </form>
          </div>
        )}
      </main>

      <ToastViewport label="Admin notifications" />

      <ConfirmDialog
        open={confirmRestoreSettingsOpen}
        title="Restore default brokerage settings?"
        description="This reverts brokerage display name, contact details, office placeholder, and MLS attribution text back to the initial demonstration defaults."
        confirmLabel="Restore Defaults"
        onCancel={() => setConfirmRestoreSettingsOpen(false)}
        onConfirm={() => {
          restoreDefaultAdminSettings();
          setSettingsError('');
          setSettingsSaved(false);
          setConfirmRestoreSettingsOpen(false);
        }}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset all demonstration data?"
        description="This restores the original sample leads, notes, buyer records, CMS content, featured listings, MLS logs and settings in this browser. It cannot be undone."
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
