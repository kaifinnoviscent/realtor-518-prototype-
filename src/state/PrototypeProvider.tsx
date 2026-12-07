import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_ADMIN_ACCOUNT,
  DEMO_BUYER_PASSCODE,
  INITIAL_ADMIN_SETTINGS,
  INITIAL_ADVISORS,
  INITIAL_BUYER_ACCOUNT,
  INITIAL_BUYER_PORTFOLIOS,
  INITIAL_CMS_CONTENT,
  INITIAL_CRM_LEADS,
  INITIAL_PAGE_CONTENT,
  INITIAL_PROPERTIES,
  INITIAL_SYNC_LOGS,
  MARKET_ARTICLES,
} from '../data/mockData';
import type {
  AdminSettings,
  AdvisorProfile,
  BuyerAccount,
  BuyerEnquiry,
  BuyerEnquiryStatus,
  BuyerPortfolio,
  CmsContent,
  CrmLead,
  DemoRole,
  EmailPreferences,
  LeadStatus,
  ManagedBuyerRecord,
  MarketArticle,
  MlsSyncLog,
  PageContent,
  PropertyListing,
  SavedSearch,
} from '../types/domain';
import {
  type AuthAttemptResult,
  type EnquirySubmitResult,
  PrototypeContext,
  type PrototypeContextValue,
  type RegisterAttemptResult,
  type ToastAction,
  type ToastMessage,
} from './PrototypeContext';
import { clearEvents, trackEvent } from '../utils/analytics';
import { resetViewerPreferences } from '../utils/demoReset';

const STORAGE_KEY = '518-realty-demo-state-v2';
const LEGACY_STORAGE_KEY = '518-realty-demo-state-v1';

const EMPTY_GUEST_ACCOUNT: BuyerAccount = {
  id: 'guest',
  fullName: '',
  email: '',
  phone: '',
  preferredNeighborhoods: '',
  budgetRange: '',
  registeredAt: '',
};

const DEFAULT_EMAIL_PREFERENCES: EmailPreferences = {
  instantPriceAlerts: true,
  savedSearchDigest: true,
  openHouseReminders: true,
  marketBriefing: false,
};

interface PersistedDemoState {
  schemaVersion: 2;
  activeBuyerId: string | null;
  isAdminDemoSignedIn: boolean;
  buyerPortfolios: Record<string, BuyerPortfolio>;
  guestFavorites: string[];
  guestRecentlyViewed: string[];
  properties: PropertyListing[];
  leads: CrmLead[];
  cmsContent: CmsContent;
  syncLogs: MlsSyncLog[];
  adminSettings: AdminSettings;
  articles: MarketArticle[];
  pageContent: PageContent;
}

const DEFAULT_PERSISTED_STATE: PersistedDemoState = {
  schemaVersion: 2,
  activeBuyerId: null,
  isAdminDemoSignedIn: false,
  buyerPortfolios: INITIAL_BUYER_PORTFOLIOS,
  guestFavorites: [],
  guestRecentlyViewed: [],
  properties: INITIAL_PROPERTIES,
  leads: INITIAL_CRM_LEADS,
  cmsContent: INITIAL_CMS_CONTENT,
  syncLogs: INITIAL_SYNC_LOGS,
  adminSettings: INITIAL_ADMIN_SETTINGS,
  articles: MARKET_ARTICLES,
  pageContent: INITIAL_PAGE_CONTENT,
};

/** Stored page text may predate newer fields, so merge page by page over the defaults. */
function mergePageContent(stored?: Partial<PageContent>): PageContent {
  return {
    about: { ...INITIAL_PAGE_CONTENT.about, ...stored?.about },
    resources: { ...INITIAL_PAGE_CONTENT.resources, ...stored?.resources },
    insights: { ...INITIAL_PAGE_CONTENT.insights, ...stored?.insights },
    contact: { ...INITIAL_PAGE_CONTENT.contact, ...stored?.contact },
  };
}

function sanitizeOfficeAddress(settings: AdminSettings): AdminSettings {
  if (settings.officeAddress?.includes('450 Broadway')) {
    return { ...settings, officeAddress: INITIAL_ADMIN_SETTINGS.officeAddress };
  }
  return settings;
}

function mapLeadStatusToEnquiryStatus(
  leadStatus: LeadStatus,
  leadType: CrmLead['type']
): BuyerEnquiryStatus {
  switch (leadStatus) {
    case 'Contacted':
      return 'Contacted (Demo)';
    case 'Showing Scheduled':
      return 'Showing Scheduled (Demo)';
    case 'Qualified':
      return 'Qualified (Demo)';
    case 'Archived':
      return 'Archived (Demo)';
    case 'New':
    default:
      return leadType === 'Showing Request' ? 'Showing Pending (Demo)' : 'Logged (Demo)';
  }
}

function loadPersistedState(): PersistedDemoState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<PersistedDemoState>;
      const portfolios: Record<string, BuyerPortfolio> = {
        ...INITIAL_BUYER_PORTFOLIOS,
      };
      if (parsed.buyerPortfolios && typeof parsed.buyerPortfolios === 'object') {
        for (const [id, item] of Object.entries(parsed.buyerPortfolios)) {
          if (!item || typeof item !== 'object' || !item.account) continue;
          const seed = INITIAL_BUYER_PORTFOLIOS[id];
          portfolios[id] = {
            account: { ...(seed?.account ?? INITIAL_BUYER_ACCOUNT), ...item.account },
            favorites: Array.isArray(item.favorites) ? item.favorites : seed?.favorites ?? [],
            recentlyViewed: Array.isArray(item.recentlyViewed)
              ? item.recentlyViewed
              : seed?.recentlyViewed ?? [],
            savedSearches: Array.isArray(item.savedSearches)
              ? item.savedSearches
              : seed?.savedSearches ?? [],
            enquiries: Array.isArray(item.enquiries) ? item.enquiries : seed?.enquiries ?? [],
            emailPreferences: {
              ...DEFAULT_EMAIL_PREFERENCES,
              ...(seed?.emailPreferences ?? {}),
              ...(item.emailPreferences ?? {}),
            },
            status: item.status === 'Paused' ? 'Paused' : 'Active',
          };
        }
      }

      const activeBuyerId =
        typeof parsed.activeBuyerId === 'string' && portfolios[parsed.activeBuyerId]
          ? parsed.activeBuyerId
          : null;

      return {
        schemaVersion: 2,
        activeBuyerId,
        isAdminDemoSignedIn: Boolean(parsed.isAdminDemoSignedIn),
        buyerPortfolios: portfolios,
        guestFavorites: Array.isArray(parsed.guestFavorites) ? parsed.guestFavorites : [],
        guestRecentlyViewed: Array.isArray(parsed.guestRecentlyViewed)
          ? parsed.guestRecentlyViewed
          : [],
        properties:
          Array.isArray(parsed.properties) && parsed.properties.length > 0
            ? parsed.properties
            : INITIAL_PROPERTIES,
        leads: Array.isArray(parsed.leads) ? parsed.leads : INITIAL_CRM_LEADS,
        cmsContent: { ...INITIAL_CMS_CONTENT, ...(parsed.cmsContent ?? {}) },
        syncLogs: Array.isArray(parsed.syncLogs) ? parsed.syncLogs : INITIAL_SYNC_LOGS,
        adminSettings: sanitizeOfficeAddress({
          ...INITIAL_ADMIN_SETTINGS,
          ...(parsed.adminSettings ?? {}),
        }),
        articles: Array.isArray(parsed.articles) ? parsed.articles : MARKET_ARTICLES,
        pageContent: mergePageContent(parsed.pageContent),
      };
    }

    // Migrate v1 demo state if present
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!rawV1) return DEFAULT_PERSISTED_STATE;
    const v1 = JSON.parse(rawV1) as {
      isBuyerSignedIn?: boolean;
      buyerAccount?: BuyerAccount;
      buyerFavorites?: string[];
      guestFavorites?: string[];
      recentlyViewed?: string[];
      savedSearches?: SavedSearch[];
      buyerEnquiries?: BuyerEnquiry[];
      emailPreferences?: EmailPreferences;
      leads?: CrmLead[];
      cmsContent?: CmsContent;
      syncLogs?: MlsSyncLog[];
      adminSettings?: AdminSettings;
    };

    const portfolios = { ...INITIAL_BUYER_PORTFOLIOS };
    let activeBuyerId: string | null = null;
    if (v1.buyerAccount?.id) {
      const targetId = v1.buyerAccount.id;
      const seed = INITIAL_BUYER_PORTFOLIOS[targetId];
      portfolios[targetId] = {
        account: { ...(seed?.account ?? INITIAL_BUYER_ACCOUNT), ...v1.buyerAccount },
        favorites: Array.isArray(v1.buyerFavorites) ? v1.buyerFavorites : seed?.favorites ?? [],
        recentlyViewed: Array.isArray(v1.recentlyViewed)
          ? v1.recentlyViewed
          : seed?.recentlyViewed ?? [],
        savedSearches: Array.isArray(v1.savedSearches)
          ? v1.savedSearches
          : seed?.savedSearches ?? [],
        enquiries: Array.isArray(v1.buyerEnquiries)
          ? v1.buyerEnquiries
          : seed?.enquiries ?? [],
        emailPreferences: {
          ...DEFAULT_EMAIL_PREFERENCES,
          ...(v1.emailPreferences ?? {}),
        },
        status: 'Active',
      };
      if (v1.isBuyerSignedIn) activeBuyerId = targetId;
    }

    return {
      schemaVersion: 2,
      activeBuyerId,
      isAdminDemoSignedIn: false,
      buyerPortfolios: portfolios,
      guestFavorites: Array.isArray(v1.guestFavorites) ? v1.guestFavorites : [],
      guestRecentlyViewed: [],
      properties: INITIAL_PROPERTIES,
      leads: Array.isArray(v1.leads) ? v1.leads : INITIAL_CRM_LEADS,
      cmsContent: { ...INITIAL_CMS_CONTENT, ...(v1.cmsContent ?? {}) },
      syncLogs: Array.isArray(v1.syncLogs) ? v1.syncLogs : INITIAL_SYNC_LOGS,
      adminSettings: sanitizeOfficeAddress({
        ...INITIAL_ADMIN_SETTINGS,
        ...(v1.adminSettings ?? {}),
      }),
      articles: MARKET_ARTICLES,
      pageContent: INITIAL_PAGE_CONTENT,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [advisors] = useState<AdvisorProfile[]>(INITIAL_ADVISORS);
  const [articles, setArticles] = useState<MarketArticle[]>(initial.articles);
  const [pageContent, setPageContent] = useState<PageContent>(initial.pageContent);
  const publishedArticles = useMemo(() => articles.filter((a) => a.published !== false), [articles]);

  const [activeBuyerId, setActiveBuyerId] = useState<string | null>(initial.activeBuyerId);
  const [isAdminDemoSignedIn, setIsAdminDemoSignedIn] = useState<boolean>(
    initial.isAdminDemoSignedIn
  );
  const [buyerPortfolios, setBuyerPortfolios] = useState<Record<string, BuyerPortfolio>>(
    initial.buyerPortfolios
  );
  const [guestFavorites, setGuestFavorites] = useState<string[]>(initial.guestFavorites);
  const [guestRecentlyViewed, setGuestRecentlyViewed] = useState<string[]>(
    initial.guestRecentlyViewed
  );

  const [properties, setProperties] = useState<PropertyListing[]>(initial.properties);
  const [leads, setLeads] = useState<CrmLead[]>(initial.leads);
  const [cmsContent, setCmsContent] = useState<CmsContent>(initial.cmsContent);
  const [syncLogs, setSyncLogs] = useState<MlsSyncLog[]>(initial.syncLogs);
  const [isMlsSyncing, setIsMlsSyncing] = useState(false);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(initial.adminSettings);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // In-memory only (never persisted to localStorage) for verifying same-session registered passcodes.
  const sessionPasscodesRef = useRef<Map<string, string>>(new Map());
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  const activePortfolio = activeBuyerId ? buyerPortfolios[activeBuyerId] ?? null : null;
  const isBuyerSignedIn = Boolean(activePortfolio);
  const demoRole: DemoRole = isAdminDemoSignedIn
    ? 'admin'
    : isBuyerSignedIn
      ? 'buyer'
      : 'guest';

  const buyerAccount = activePortfolio ? activePortfolio.account : EMPTY_GUEST_ACCOUNT;
  const favorites = activePortfolio ? activePortfolio.favorites : guestFavorites;
  const recentlyViewed = activePortfolio ? activePortfolio.recentlyViewed : guestRecentlyViewed;
  const savedSearches = useMemo(
    () => (activePortfolio ? activePortfolio.savedSearches : []),
    [activePortfolio]
  );
  const buyerEnquiries = useMemo(
    () => (activePortfolio ? activePortfolio.enquiries : []),
    [activePortfolio]
  );
  const emailPreferences = activePortfolio
    ? activePortfolio.emailPreferences
    : DEFAULT_EMAIL_PREFERENCES;

  const managedBuyers = useMemo<ManagedBuyerRecord[]>(() => {
    return Object.values(buyerPortfolios).map((p) => {
      const alertsEnabled = Object.values(p.emailPreferences).some(Boolean);
      return {
        id: p.account.id,
        name: p.account.fullName,
        email: p.account.email,
        registeredAt: p.account.registeredAt,
        savedCount: p.favorites.length,
        savedSearchesCount: p.savedSearches.length,
        alertsEnabled,
        status: p.status,
      };
    });
  }, [buyerPortfolios]);

  useEffect(() => {
    try {
      const payload: PersistedDemoState = {
        schemaVersion: 2,
        activeBuyerId,
        isAdminDemoSignedIn,
        buyerPortfolios,
        guestFavorites,
        guestRecentlyViewed,
        properties,
        leads,
        cmsContent,
        syncLogs,
        adminSettings,
        articles,
        pageContent,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [
    activeBuyerId,
    isAdminDemoSignedIn,
    buyerPortfolios,
    guestFavorites,
    guestRecentlyViewed,
    properties,
    leads,
    cmsContent,
    syncLogs,
    adminSettings,
    articles,
    pageContent,
  ]);

  const pushToast = useCallback((text: string, action?: ToastAction) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    // Auto-dismiss timing (pausable on hover/focus) lives in ToastViewport.
    setToasts((prev) => [...prev.slice(-2), { id, text, action }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleFavorite = useCallback(
    (propertyId: string) => {
      const prop = properties.find((p) => p.id === propertyId);
      const currentList = activePortfolio ? activePortfolio.favorites : guestFavorites;
      const exists = currentList.includes(propertyId);
      const nextList = exists
        ? currentList.filter((id) => id !== propertyId)
        : [propertyId, ...currentList];

      if (activeBuyerId && activePortfolio) {
        setBuyerPortfolios((prev) => ({
          ...prev,
          [activeBuyerId]: {
            ...prev[activeBuyerId],
            favorites: nextList,
          },
        }));
      } else {
        setGuestFavorites(nextList);
      }

      if (!exists) trackEvent('property_saved', prop?.title ?? propertyId);

      pushToast(
        exists
          ? `Removed ${prop?.title ?? 'listing'} from saved properties.`
          : `Saved ${prop?.title ?? 'listing'}${activePortfolio ? ' to your Buyer Portal.' : ' (session shortlist).'}`
      );
    },
    [properties, activeBuyerId, activePortfolio, guestFavorites, pushToast]
  );

  const recordRecentlyViewed = useCallback(
    (propertyId: string) => {
      if (activeBuyerId) {
        setBuyerPortfolios((prev) => {
          const current = prev[activeBuyerId];
          if (!current) return prev;
          if (current.recentlyViewed[0] === propertyId) return prev;
          const filtered = current.recentlyViewed.filter((id) => id !== propertyId);
          return {
            ...prev,
            [activeBuyerId]: {
              ...current,
              recentlyViewed: [propertyId, ...filtered].slice(0, 8),
            },
          };
        });
      } else {
        setGuestRecentlyViewed((prev) => {
          if (prev[0] === propertyId) return prev;
          const filtered = prev.filter((id) => id !== propertyId);
          return [propertyId, ...filtered].slice(0, 8);
        });
      }
    },
    [activeBuyerId]
  );

  const saveSearch = useCallback(
    (
      name: string,
      criteriaSummary: string,
      queryParams: string,
      frequency: SavedSearch['frequency'] = 'Daily'
    ) => {
      if (!activeBuyerId || !activePortfolio) return false;
      const entry: SavedSearch = {
        id: `ss-${Date.now()}`,
        name,
        criteriaSummary,
        frequency,
        queryParams,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setBuyerPortfolios((prev) => ({
        ...prev,
        [activeBuyerId]: {
          ...prev[activeBuyerId],
          savedSearches: [entry, ...prev[activeBuyerId].savedSearches],
        },
      }));
      pushToast(`Saved search "${name}" added to your Buyer Portal (Demo).`);
      return true;
    },
    [activeBuyerId, activePortfolio, pushToast]
  );

  const removeSavedSearch = useCallback(
    (searchId: string) => {
      if (!activeBuyerId || !activePortfolio) return;
      const list = activePortfolio.savedSearches;
      const index = list.findIndex((s) => s.id === searchId);
      if (index === -1) return;
      const removed = list[index];
      const ownerId = activeBuyerId;

      setBuyerPortfolios((prev) => ({
        ...prev,
        [ownerId]: {
          ...prev[ownerId],
          savedSearches: prev[ownerId].savedSearches.filter((s) => s.id !== searchId),
        },
      }));

      pushToast(`Removed saved search "${removed.name}".`, {
        label: 'Undo',
        onAction: () =>
          setBuyerPortfolios((prev) => {
            const owner = prev[ownerId];
            if (!owner || owner.savedSearches.some((s) => s.id === removed.id)) return prev;
            const next = [...owner.savedSearches];
            next.splice(Math.min(index, next.length), 0, removed);
            return {
              ...prev,
              [ownerId]: {
                ...owner,
                savedSearches: next,
              },
            };
          }),
      });
    },
    [activeBuyerId, activePortfolio, pushToast]
  );

  const updateSavedSearch = useCallback(
    (searchId: string, updates: { name?: string; frequency?: SavedSearch['frequency'] }) => {
      if (!activeBuyerId) return;
      setBuyerPortfolios((prev) => {
        const owner = prev[activeBuyerId];
        if (!owner) return prev;
        return {
          ...prev,
          [activeBuyerId]: {
            ...owner,
            savedSearches: owner.savedSearches.map((s) =>
              s.id === searchId
                ? {
                    ...s,
                    ...(updates.name !== undefined ? { name: updates.name } : {}),
                    ...(updates.frequency !== undefined ? { frequency: updates.frequency } : {}),
                  }
                : s
            ),
          },
        };
      });
      if (updates.name !== undefined && updates.frequency === undefined) {
        pushToast('Saved search label updated (Demo).');
      } else if (updates.frequency !== undefined && updates.name === undefined) {
        pushToast(`Alert cadence updated to ${updates.frequency} (Demo).`);
      } else {
        pushToast('Saved search updated (Demo).');
      }
    },
    [activeBuyerId, pushToast]
  );

  const updateSavedSearchFrequency = useCallback(
    (searchId: string, frequency: SavedSearch['frequency']) => {
      updateSavedSearch(searchId, { frequency });
    },
    [updateSavedSearch]
  );

  const signInBuyerDemo = useCallback(
    (options?: { useSampleBuyer?: boolean; buyerId?: string }) => {
      const targetId =
        options?.buyerId ??
        (options?.useSampleBuyer ? INITIAL_BUYER_ACCOUNT.id : activeBuyerId ?? INITIAL_BUYER_ACCOUNT.id);
      const target = buyerPortfolios[targetId];
      if (!target) return;

      const merged = Array.from(new Set([...guestFavorites, ...target.favorites]));
      const carried = guestFavorites.filter((id) => !target.favorites.includes(id)).length;

      setBuyerPortfolios((prev) => ({
        ...prev,
        [targetId]: {
          ...prev[targetId],
          favorites: merged,
        },
      }));
      setGuestFavorites([]);
      setActiveBuyerId(targetId);
      setIsAdminDemoSignedIn(false);

      pushToast(
        carried > 0
          ? `Signed in as ${target.account.fullName} (demo session). ${carried} property${carried === 1 ? '' : ' listings'} saved as a guest added to your account.`
          : `Signed in as ${target.account.fullName} (demo session).`
      );
    },
    [activeBuyerId, buyerPortfolios, guestFavorites, pushToast]
  );

  const signInAdminDemo = useCallback(() => {
    setActiveBuyerId(null);
    setIsAdminDemoSignedIn(true);
    pushToast('Signed in to Demo Brokerage Administrator session.');
  }, [pushToast]);

  const signOutAdminDemo = useCallback(() => {
    setIsAdminDemoSignedIn(false);
    pushToast('Signed out of Demo Administrator view.');
  }, [pushToast]);

  const signInWithCredentials = useCallback(
    (rawEmail: string, password: string): AuthAttemptResult => {
      const email = rawEmail.trim().toLowerCase();
      if (email === DEMO_ADMIN_ACCOUNT.email) {
        if (password !== DEMO_ADMIN_ACCOUNT.passcode) {
          return {
            ok: false,
            field: 'password',
            message: `Incorrect demo administrator passcode. Use "${DEMO_ADMIN_ACCOUNT.passcode}" for the demo administrator account.`,
          };
        }
        signInAdminDemo();
        return { ok: true, role: 'admin' };
      }

      const matched = Object.values(buyerPortfolios).find(
        (p) => p.account.email.toLowerCase() === email
      );
      if (!matched) {
        return {
          ok: false,
          field: 'email',
          message:
            'No demonstration account matches that email address. Use a demo account listed below or create a new account.',
        };
      }
      if (matched.status === 'Paused') {
        return {
          ok: false,
          field: 'email',
          message:
            'This demonstration buyer account is currently paused by staff. Reactivate it in Staff Dashboard -> Buyer Accounts or choose another demo account.',
        };
      }

      const isSeededBuyer = Boolean(INITIAL_BUYER_PORTFOLIOS[matched.account.id]);
      if (isSeededBuyer) {
        if (password !== DEMO_BUYER_PASSCODE) {
          return {
            ok: false,
            field: 'password',
            message: `Incorrect demo passcode. Seeded demo buyer accounts use passcode "${DEMO_BUYER_PASSCODE}".`,
          };
        }
      } else if (sessionPasscodesRef.current.has(email)) {
        if (sessionPasscodesRef.current.get(email) !== password) {
          return {
            ok: false,
            field: 'password',
            message: 'Incorrect password for this demonstration account.',
          };
        }
      }

      signInBuyerDemo({ buyerId: matched.account.id });
      return { ok: true, role: 'buyer' };
    },
    [buyerPortfolios, signInAdminDemo, signInBuyerDemo]
  );

  const registerBuyerDemo = useCallback(
    (payload: {
      fullName: string;
      email: string;
      phone: string;
      passcode?: string;
    }): RegisterAttemptResult => {
      const emailLower = payload.email.trim().toLowerCase();
      const duplicate =
        emailLower === DEMO_ADMIN_ACCOUNT.email ||
        Object.values(buyerPortfolios).some(
          (p) => p.account.email.toLowerCase() === emailLower
        );
      if (duplicate) {
        return {
          ok: false,
          field: 'email',
          message:
            'An account with this email already exists in the demo directory. Sign in instead or use a different email address.',
        };
      }

      // A newly registered account starts clean: only what this visitor saved as a guest
      // carries over. No other buyer's records are ever attached to a new account.
      const accountId = `buyer-demo-${Date.now()}`;
      const today = new Date().toISOString().slice(0, 10);
      const newPortfolio: BuyerPortfolio = {
        account: {
          id: accountId,
          fullName: payload.fullName.trim(),
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          preferredNeighborhoods: '',
          budgetRange: '',
          registeredAt: today,
        },
        favorites: [...guestFavorites],
        recentlyViewed: [],
        savedSearches: [],
        enquiries: [],
        emailPreferences: { ...DEFAULT_EMAIL_PREFERENCES },
        status: 'Active',
      };

      if (payload.passcode) {
        sessionPasscodesRef.current.set(emailLower, payload.passcode);
      }

      setBuyerPortfolios((prev) => ({
        ...prev,
        [accountId]: newPortfolio,
      }));
      setGuestFavorites([]);
      setActiveBuyerId(accountId);
      setIsAdminDemoSignedIn(false);
      pushToast('Demo buyer account created (local prototype session).');
      return { ok: true };
    },
    [buyerPortfolios, guestFavorites, pushToast]
  );

  const signOutBuyerDemo = useCallback(() => {
    setActiveBuyerId(null);
    pushToast('Signed out of demonstration Buyer Portal.');
  }, [pushToast]);

  const updateBuyerProfile = useCallback(
    (updates: Partial<BuyerAccount>) => {
      if (!activeBuyerId) return;
      setBuyerPortfolios((prev) => {
        const current = prev[activeBuyerId];
        if (!current) return prev;
        return {
          ...prev,
          [activeBuyerId]: {
            ...current,
            account: { ...current.account, ...updates },
          },
        };
      });
      pushToast('Buyer profile details updated in demo session.');
    },
    [activeBuyerId, pushToast]
  );

  const updateEmailPreferences = useCallback(
    (updates: Partial<EmailPreferences>) => {
      if (!activeBuyerId) return;
      setBuyerPortfolios((prev) => {
        const current = prev[activeBuyerId];
        if (!current) return prev;
        return {
          ...prev,
          [activeBuyerId]: {
            ...current,
            emailPreferences: { ...current.emailPreferences, ...updates },
          },
        };
      });
      pushToast('Email notification preferences saved (Demo placeholder — no emails sent).');
    },
    [activeBuyerId, pushToast]
  );

  const submitLeadOrEnquiry: PrototypeContextValue['submitLeadOrEnquiry'] = useCallback(
    (payload): EnquirySubmitResult => {
      const normEmail = payload.email.trim().toLowerCase();
      const normMsg = payload.message.trim();
      const normDate = payload.requestedDate ?? '';
      const isDuplicate = leads.some(
        (l) =>
          l.email.toLowerCase() === normEmail &&
          l.propertyTitle === payload.propertyTitle &&
          l.type === payload.type &&
          (l.requestedDate ?? '') === normDate &&
          l.message.trim() === normMsg
      );
      if (isDuplicate) {
        pushToast('A matching request was already submitted in this demo session.');
        return { ok: false, reason: 'duplicate' };
      }

      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const nowTime = now.toTimeString().slice(0, 5);
      const stamp = Date.now();
      const leadId = `lead-${stamp}`;
      const enquiryId = `enq-${stamp}`;

      if (activeBuyerId && activePortfolio) {
        const newEnquiry: BuyerEnquiry = {
          id: enquiryId,
          leadId,
          propertyId: payload.propertyId,
          propertyTitle: payload.propertyTitle,
          type: payload.type,
          preferredDate: payload.requestedDate,
          message: normMsg,
          status:
            payload.type === 'Showing Request' ? 'Showing Pending (Demo)' : 'Logged (Demo)',
          createdAt: today,
        };
        setBuyerPortfolios((prev) => ({
          ...prev,
          [activeBuyerId]: {
            ...prev[activeBuyerId],
            enquiries: [newEnquiry, ...prev[activeBuyerId].enquiries],
          },
        }));
      }

      const prop = properties.find((p) => p.id === payload.propertyId);
      const newLead: CrmLead = {
        id: leadId,
        buyerAccountId: activeBuyerId ?? undefined,
        enquiryId: activeBuyerId ? enquiryId : undefined,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        propertyId: payload.propertyId,
        propertyTitle: payload.propertyTitle,
        type: payload.type,
        status: 'New',
        assignedAgentId: payload.agentId ?? prop?.agentId ?? adminSettings.defaultLeadAssignment,
        requestedDate: payload.requestedDate,
        message: normMsg,
        notes: [],
        createdAt: `${today} ${nowTime}`,
      };
      setLeads((prev) => [newLead, ...prev]);
      trackEvent('enquiry_sent', payload.type);
      pushToast(
        activeBuyerId
          ? `${payload.type} recorded (demo) — visible in your Buyer Portal and the Staff Dashboard.`
          : `${payload.type} recorded (demo) — visible in the Staff Dashboard leads list.`
      );
      return { ok: true };
    },
    [leads, properties, adminSettings.defaultLeadAssignment, activeBuyerId, activePortfolio, pushToast]
  );

  const updateLeadStatus = useCallback(
    (leadId: string, status: LeadStatus) => {
      const targetLead = leads.find((l) => l.id === leadId);
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));

      if (targetLead?.buyerAccountId && targetLead.enquiryId) {
        const ownerId = targetLead.buyerAccountId;
        const enquiryId = targetLead.enquiryId;
        const mapped = mapLeadStatusToEnquiryStatus(status, targetLead.type);
        setBuyerPortfolios((prev) => {
          const owner = prev[ownerId];
          if (!owner) return prev;
          return {
            ...prev,
            [ownerId]: {
              ...owner,
              enquiries: owner.enquiries.map((e) =>
                e.id === enquiryId ? { ...e, status: mapped } : e
              ),
            },
          };
        });
      }

      pushToast(`Lead status updated to "${status}".`);
    },
    [leads, pushToast]
  );

  const assignLeadAgent = useCallback(
    (leadId: string, agentId: string) => {
      const advisor = advisors.find((a) => a.id === agentId);
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, assignedAgentId: agentId } : l))
      );
      pushToast(`Lead assigned to ${advisor?.name ?? 'Advisor'} (Demo).`);
    },
    [advisors, pushToast]
  );

  const addLeadNote = useCallback(
    (leadId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const timestamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 5)}`;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                notes: [
                  ...l.notes,
                  {
                    id: `note-${Date.now()}`,
                    author: 'Demo Broker Admin',
                    text: trimmed,
                    createdAt: timestamp,
                  },
                ],
              }
            : l
        )
      );
      pushToast('Internal CRM note added.');
    },
    [pushToast]
  );

  const toggleManagedBuyerStatus = useCallback(
    (buyerId: string) => {
      setBuyerPortfolios((prev) => {
        const target = prev[buyerId];
        if (!target) return prev;
        return {
          ...prev,
          [buyerId]: {
            ...target,
            status: target.status === 'Active' ? 'Paused' : 'Active',
          },
        };
      });
      pushToast('Buyer account status updated (Demo).');
    },
    [pushToast]
  );

  const updatePropertyListing = useCallback(
    (
      propertyId: string,
      updates: Partial<Pick<PropertyListing, 'status' | 'price' | 'openHouseSlot'>>
    ) => {
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, ...updates } : p))
      );
      pushToast('Illustrative listing record updated in demo workspace.');
    },
    [pushToast]
  );

  const updateCmsContent = useCallback(
    (updates: Partial<CmsContent>) => {
      setCmsContent((prev) => ({ ...prev, ...updates }));
      pushToast('Homepage content published. Open the homepage to see it.');
    },
    [pushToast]
  );

  const toggleFeaturedProperty = useCallback(
    (propertyId: string) => {
      setCmsContent((prev) => {
        const exists = prev.featuredPropertyIds.includes(propertyId);
        const next = exists
          ? prev.featuredPropertyIds.filter((id) => id !== propertyId)
          : [...prev.featuredPropertyIds, propertyId];
        return { ...prev, featuredPropertyIds: next };
      });
      pushToast('Featured homepage selection updated.');
    },
    [pushToast]
  );

  const runSimulatedMlsSync = useCallback(
    (mode: 'success' | 'failure' = 'success') => {
      if (isMlsSyncing) return;
      setIsMlsSyncing(true);
      syncTimerRef.current = window.setTimeout(() => {
        const now = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 8)}`;
        const entry: MlsSyncLog =
          mode === 'failure'
            ? {
                id: `sync-${Date.now()}`,
                timestamp: now,
                feedName: 'RESO Web API Placeholder Feed',
                recordsChecked: 0,
                recordsUpdated: 0,
                status: 'Simulated Error',
                note: 'Simulated sync failure: RESO endpoint unreachable in offline demonstration mode (no live feed connected).',
              }
            : {
                id: `sync-${Date.now()}`,
                timestamp: now,
                feedName: 'RESO Web API Placeholder Feed',
                recordsChecked: properties.length,
                recordsUpdated: 0,
                status: 'Simulated Success',
                note: 'Simulated diagnostic check completed — demonstration dataset verified (no live MLS connection).',
              };
        setSyncLogs((prev) => [entry, ...prev]);
        setIsMlsSyncing(false);
        pushToast(
          mode === 'failure'
            ? 'Simulated MLS sync error logged (placeholder only).'
            : 'Simulated MLS health check logged (placeholder only).'
        );
      }, 350);
    },
    [isMlsSyncing, properties.length, pushToast]
  );

  const updateAdminSettings = useCallback(
    (updates: Partial<AdminSettings>) => {
      setAdminSettings((prev) => ({ ...prev, ...updates }));
      pushToast('Brokerage prototype settings saved.');
    },
    [pushToast]
  );

  const saveArticle = useCallback(
    (article: MarketArticle) => {
      setArticles((prev) =>
        prev.some((a) => a.id === article.id)
          ? prev.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev]
      );
      pushToast(article.published === false ? 'Article saved as a draft.' : 'Article published.');
    },
    [pushToast]
  );

  const deleteArticle = useCallback(
    (articleId: string) => {
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
      pushToast('Article deleted.');
    },
    [pushToast]
  );

  const updatePageContent = useCallback(
    (next: PageContent) => {
      setPageContent(next);
      pushToast('Page text published.');
    },
    [pushToast]
  );

  const restoreDefaultAdminSettings = useCallback(() => {
    setAdminSettings(INITIAL_ADMIN_SETTINGS);
    pushToast('Brokerage prototype settings restored to defaults.');
  }, [pushToast]);

  const resetDemoData = useCallback(() => {
    setActiveBuyerId(null);
    setIsAdminDemoSignedIn(false);
    setBuyerPortfolios(INITIAL_BUYER_PORTFOLIOS);
    setGuestFavorites([]);
    setGuestRecentlyViewed([]);
    setProperties(INITIAL_PROPERTIES);
    setLeads(INITIAL_CRM_LEADS);
    setCmsContent(INITIAL_CMS_CONTENT);
    setSyncLogs(INITIAL_SYNC_LOGS);
    setIsMlsSyncing(false);
    setAdminSettings(INITIAL_ADMIN_SETTINGS);
    setArticles(MARKET_ARTICLES);
    setPageContent(INITIAL_PAGE_CONTENT);
    sessionPasscodesRef.current.clear();
    clearEvents();
    resetViewerPreferences();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    pushToast('Prototype demonstration data reset to defaults.');
  }, [pushToast]);

  const value = useMemo<PrototypeContextValue>(
    () => ({
      properties,
      advisors,
      articles,
      publishedArticles,
      pageContent,
      saveArticle,
      deleteArticle,
      updatePageContent,
      demoRole,
      isAdminDemoSignedIn,
      isBuyerSignedIn,
      buyerAccount,
      buyerPortfolios,
      favorites,
      recentlyViewed,
      savedSearches,
      buyerEnquiries,
      emailPreferences,
      toggleFavorite,
      recordRecentlyViewed,
      saveSearch,
      removeSavedSearch,
      updateSavedSearch,
      updateSavedSearchFrequency,
      signInWithCredentials,
      signInBuyerDemo,
      signInAdminDemo,
      signOutAdminDemo,
      registerBuyerDemo,
      signOutBuyerDemo,
      updateBuyerProfile,
      updateEmailPreferences,
      submitLeadOrEnquiry,
      leads,
      managedBuyers,
      cmsContent,
      syncLogs,
      isMlsSyncing,
      adminSettings,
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
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    }),
    [
      properties,
      advisors,
      articles,
      publishedArticles,
      pageContent,
      saveArticle,
      deleteArticle,
      updatePageContent,
      demoRole,
      isAdminDemoSignedIn,
      isBuyerSignedIn,
      buyerAccount,
      buyerPortfolios,
      favorites,
      recentlyViewed,
      savedSearches,
      buyerEnquiries,
      emailPreferences,
      toggleFavorite,
      recordRecentlyViewed,
      saveSearch,
      removeSavedSearch,
      updateSavedSearch,
      updateSavedSearchFrequency,
      signInWithCredentials,
      signInBuyerDemo,
      signInAdminDemo,
      signOutAdminDemo,
      registerBuyerDemo,
      signOutBuyerDemo,
      updateBuyerProfile,
      updateEmailPreferences,
      submitLeadOrEnquiry,
      leads,
      managedBuyers,
      cmsContent,
      syncLogs,
      isMlsSyncing,
      adminSettings,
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
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    ]
  );

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}
