export type PropertyCategory = 'Residential' | 'Commercial' | 'Land';

export type PropertyStatus = 'Active' | 'New Listing' | 'Open House' | 'Under Contract';

export type PropertyType =
  | 'Single-Family'
  | 'Townhome'
  | 'Modern Estate'
  | 'Mixed-Use Commercial'
  | 'Retail & Office'
  | 'Acreage & Land';

export interface PropertyListing {
  id: string;
  mlsNumber: string;
  title: string;
  address: string;
  city: string;
  neighborhood: string;
  state: string;
  zip: string;
  category: PropertyCategory;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: number;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  lotSize: string;
  yearBuilt: number | null;
  openHouseSlot?: string;
  featured: boolean;
  images: string[];
  /** Shown under the gallery when imagery is illustrative rather than photography of the listing. */
  mediaNote?: string;
  description: string;
  features: string[];
  highlights: { label: string; value: string }[];
  mapCoords: { x: number; y: number; district: string };
  agentId: string;
  mlsAttribution: string;
}

export interface AdvisorProfile {
  id: string;
  name: string;
  role: string;
  office: string;
  specialties: string[];
  languages: string[];
  bio: string;
  email: string;
  phone: string;
  initials: string;
  isDemoPlaceholder: boolean;
}

export interface MarketArticle {
  id: string;
  slug: string;
  category: 'Market Brief' | 'Buyer Guide' | 'Seller Advisory' | 'Architecture';
  title: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  image: string;
  sections: { heading: string; body: string }[];
  /** Drafts are hidden from the public site. Undefined means published. */
  published?: boolean;
}

/** Staff-editable text for the standalone website pages. */
export interface PageContent {
  about: { storyHeading: string; storyFirst: string; storySecond: string };
  resources: { title: string; intro: string };
  insights: { title: string; intro: string };
  contact: { title: string; intro: string; hours: string };
}

export interface SavedSearch {
  id: string;
  name: string;
  criteriaSummary: string;
  frequency: 'Instant' | 'Daily' | 'Weekly';
  queryParams: string;
  createdAt: string;
}

export type BuyerEnquiryStatus =
  | 'Logged (Demo)'
  | 'Showing Pending (Demo)'
  | 'Reviewed (Demo)'
  | 'Contacted (Demo)'
  | 'Showing Scheduled (Demo)'
  | 'Qualified (Demo)'
  | 'Archived (Demo)';

export interface BuyerEnquiry {
  id: string;
  leadId?: string;
  propertyId?: string;
  propertyTitle: string;
  type: 'Enquiry' | 'Showing Request' | 'General Contact';
  preferredDate?: string;
  message: string;
  status: BuyerEnquiryStatus;
  createdAt: string;
}

export interface EmailPreferences {
  instantPriceAlerts: boolean;
  savedSearchDigest: boolean;
  openHouseReminders: boolean;
  marketBriefing: boolean;
}

export interface BuyerAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  preferredNeighborhoods: string;
  budgetRange: string;
  registeredAt: string;
}

export interface BuyerPortfolio {
  account: BuyerAccount;
  favorites: string[];
  recentlyViewed: string[];
  savedSearches: SavedSearch[];
  enquiries: BuyerEnquiry[];
  emailPreferences: EmailPreferences;
  status: 'Active' | 'Paused';
}

export type DemoRole = 'guest' | 'buyer' | 'admin';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Showing Scheduled'
  | 'Qualified'
  | 'Archived';

export interface LeadNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CrmLead {
  id: string;
  buyerAccountId?: string;
  enquiryId?: string;
  name: string;
  email: string;
  phone: string;
  propertyId?: string;
  propertyTitle: string;
  type: 'Enquiry' | 'Showing Request' | 'General Contact';
  status: LeadStatus;
  assignedAgentId: string;
  requestedDate?: string;
  message: string;
  notes: LeadNote[];
  createdAt: string;
}

export interface ManagedBuyerRecord {
  id: string;
  name: string;
  email: string;
  registeredAt: string;
  savedCount: number;
  savedSearchesCount: number;
  alertsEnabled: boolean;
  status: 'Active' | 'Paused';
}

export interface CmsContent {
  announcementBanner: string;
  heroHeadline: string;
  heroSubheadline: string;
  brokerageTitle: string;
  brokerageSummary: string;
  featuredPropertyIds: string[];
}

export interface MlsSyncLog {
  id: string;
  timestamp: string;
  feedName: string;
  recordsChecked: number;
  recordsUpdated: number;
  status: 'Placeholder Idle' | 'Simulated Success' | 'Simulated Error';
  note: string;
}

export interface AdminSettings {
  brokerageDisplayName: string;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
  mlsDisclaimer: string;
  defaultLeadAssignment: string;
}
