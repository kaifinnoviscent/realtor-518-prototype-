/**
 * Analytics foundation. Every event goes to `window.dataLayer` (where Google Tag Manager or a
 * similar tool reads from once the client supplies an account) and to a small log in this browser
 * that powers the Visitor Analytics screen. No names, emails or typed search text are recorded.
 */

export type AnalyticsEventName =
  | 'page_view'
  | 'property_view'
  | 'search'
  | 'property_saved'
  | 'enquiry_sent';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  label: string;
  at: number;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const STORAGE_KEY = '518-realty-analytics-v1';
const MAX_EVENTS = 500;

export function readEvents(): AnalyticsEvent[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as AnalyticsEvent[]) : [];
  } catch {
    return [];
  }
}

export function trackEvent(name: AnalyticsEventName, label: string) {
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: name, label });
  try {
    const next = [...readEvents(), { name, label, at: Date.now() }].slice(-MAX_EVENTS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked or full: the dataLayer still receives the event.
  }
}

export function clearEvents() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
