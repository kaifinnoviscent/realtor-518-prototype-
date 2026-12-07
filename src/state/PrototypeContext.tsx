import { createContext, useContext } from 'react';
import type {
  AdminSettings,
  AdvisorProfile,
  BuyerAccount,
  BuyerEnquiry,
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

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastMessage {
  id: string;
  text: string;
  action?: ToastAction;
}

export type AuthAttemptResult =
  | { ok: true; role: 'buyer' | 'admin' }
  | { ok: false; field: 'email' | 'password'; message: string };

export type RegisterAttemptResult =
  | { ok: true }
  | { ok: false; field: 'email'; message: string };

export type EnquirySubmitResult = { ok: true } | { ok: false; reason: 'duplicate' };

export interface PrototypeContextValue {
  properties: PropertyListing[];
  advisors: AdvisorProfile[];
  /** Every article, including drafts. Public pages use `publishedArticles`. */
  articles: MarketArticle[];
  publishedArticles: MarketArticle[];
  pageContent: PageContent;
  /** Creates the article, or replaces the one with the same id. */
  saveArticle: (article: MarketArticle) => void;
  deleteArticle: (articleId: string) => void;
  updatePageContent: (next: PageContent) => void;
  demoRole: DemoRole;
  isAdminDemoSignedIn: boolean;
  isBuyerSignedIn: boolean;
  buyerAccount: BuyerAccount;
  buyerPortfolios: Record<string, BuyerPortfolio>;
  favorites: string[];
  recentlyViewed: string[];
  savedSearches: SavedSearch[];
  buyerEnquiries: BuyerEnquiry[];
  emailPreferences: EmailPreferences;
  toggleFavorite: (propertyId: string) => void;
  recordRecentlyViewed: (propertyId: string) => void;
  /** Saves a search for the signed-in buyer. Returns false (and saves nothing) for guests. */
  saveSearch: (
    name: string,
    criteriaSummary: string,
    queryParams: string,
    frequency?: SavedSearch['frequency']
  ) => boolean;
  removeSavedSearch: (searchId: string) => void;
  updateSavedSearch: (
    searchId: string,
    updates: { name?: string; frequency?: SavedSearch['frequency'] }
  ) => void;
  updateSavedSearchFrequency: (searchId: string, frequency: SavedSearch['frequency']) => void;
  signInWithCredentials: (email: string, password: string) => AuthAttemptResult;
  signInBuyerDemo: (options?: { useSampleBuyer?: boolean; buyerId?: string }) => void;
  signInAdminDemo: () => void;
  signOutAdminDemo: () => void;
  registerBuyerDemo: (payload: {
    fullName: string;
    email: string;
    phone: string;
    passcode?: string;
  }) => RegisterAttemptResult;
  signOutBuyerDemo: () => void;
  updateBuyerProfile: (updates: Partial<BuyerAccount>) => void;
  updateEmailPreferences: (updates: Partial<EmailPreferences>) => void;
  submitLeadOrEnquiry: (payload: {
    name: string;
    email: string;
    phone: string;
    propertyId?: string;
    agentId?: string;
    propertyTitle: string;
    type: 'Enquiry' | 'Showing Request' | 'General Contact';
    requestedDate?: string;
    message: string;
  }) => EnquirySubmitResult;
  leads: CrmLead[];
  managedBuyers: ManagedBuyerRecord[];
  cmsContent: CmsContent;
  syncLogs: MlsSyncLog[];
  isMlsSyncing: boolean;
  adminSettings: AdminSettings;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  assignLeadAgent: (leadId: string, agentId: string) => void;
  addLeadNote: (leadId: string, text: string) => void;
  toggleManagedBuyerStatus: (buyerId: string) => void;
  updatePropertyListing: (
    propertyId: string,
    updates: Partial<Pick<PropertyListing, 'status' | 'price' | 'openHouseSlot'>>
  ) => void;
  updateCmsContent: (updates: Partial<CmsContent>) => void;
  toggleFeaturedProperty: (propertyId: string) => void;
  runSimulatedMlsSync: (mode?: 'success' | 'failure') => void;
  updateAdminSettings: (updates: Partial<AdminSettings>) => void;
  restoreDefaultAdminSettings: () => void;
  toasts: ToastMessage[];
  pushToast: (text: string, action?: ToastAction) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

export const PrototypeContext = createContext<PrototypeContextValue | null>(null);

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) {
    throw new Error('usePrototype must be used inside PrototypeProvider');
  }
  return ctx;
}
