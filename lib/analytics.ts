import { brand, productionSiteOrigin, publicPages, type PublicPage } from '@/lib/seo';

export const analyticsOrigin = productionSiteOrigin;
export const analyticsPreference = 'raaji-analytics-consent-v1';

const adConsent = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
} as const;

const catalogueSlugs = new Set([
  'all', 'bridal', 'aari-work', 'embroidery', 'scallop', 'designer-blouses',
  'blouses', 'salwar-kurtis', 'lehengas-festive', 'saree-care',
]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ContactEvent = 'whatsapp_click' | 'phone_click' | 'directions_click';
type ContactSource = 'contact_modal' | 'footer' | 'about_branches' | 'estimate_callout';
type AnalyticsEvent =
  | { name: ContactEvent; branchId: string; source: ContactSource }
  | { name: 'branch_select'; branchId: string; source: 'contact_modal' | 'enquiry_form' }
  | { name: 'generate_lead' }
  | { name: 'gallery_view'; categoryId: string; action: 'category' | 'details' | 'home_category' }
  | { name: 'service_view'; categoryId: string; action: 'jump_to_category' | 'view_designs' };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

let configuredId: string | undefined;
let activeId: string | undefined;
let lastPage: PublicPage | undefined;
let galleryCategory: { selection: string | null; id: string } | undefined;
let lastGalleryCategory: string | undefined;

export function publicAnalyticsPage(path: string): PublicPage | undefined {
  return Object.prototype.hasOwnProperty.call(publicPages, path) ? path as PublicPage : undefined;
}

function currentPage() {
  return window.location.origin === analyticsOrigin ? publicAnalyticsPage(window.location.pathname) : undefined;
}

function pageParams(page: PublicPage, previous?: PublicPage) {
  return {
    page_location: analyticsOrigin + page,
    page_title: publicPages[page].label + ' | ' + brand,
    page_referrer: previous ? analyticsOrigin + previous : '',
  };
}

let lastPageParams: ReturnType<typeof pageParams> | undefined;

export function activateAnalytics(id: string) {
  const page = currentPage();
  if (!page) return;
  const browser = window;
  browser[`ga-disable-${id}`] = false;
  if (configuredId !== id) {
    browser.dataLayer ??= [];
    browser.gtag = function () {
      browser.dataLayer?.push(arguments);
    };
    browser.gtag('consent', 'default', { ...adConsent, analytics_storage: 'denied' });
    browser.gtag('consent', 'update', { ...adConsent, analytics_storage: 'granted' });
    const tagConfig = {
      ...pageParams(page),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_flags: 'SameSite=Lax;Secure',
      cookie_expires: 15552000,
      cookie_update: false,
    };
    // Apply these defaults before Google initializes the destination.
    browser.gtag('set', tagConfig);
    browser.gtag('js', new Date());
    browser.gtag('config', id, tagConfig);
    configuredId = id;

    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(script);
  } else if (!activeId) {
    browser.gtag?.('consent', 'update', { ...adConsent, analytics_storage: 'granted' });
  }
  activeId = id;
  trackPageView();
  trackGalleryCategory();
}

export function stopAnalytics(id: string, clearCookies = false) {
  window[`ga-disable-${id}`] = true;
  activeId = undefined;
  lastPage = undefined;
  lastPageParams = undefined;
  lastGalleryCategory = undefined;
  if (!clearCookies) return;

  const streamCookie = '_ga_' + id.slice(2);
  for (const cookie of ['_ga', streamCookie]) {
    document.cookie = cookie + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
  }
}

export function trackPageView() {
  const page = currentPage();
  if (!activeId || !page || page === lastPage) return;
  lastPageParams = pageParams(page, lastPage);
  lastPage = page;
  if (page !== '/gallery') lastGalleryCategory = undefined;
  window.gtag?.('event', 'page_view', { ...lastPageParams, send_to: activeId });
}

export function setAnalyticsGalleryCategory(selection: string | null, categoryId?: string) {
  galleryCategory = categoryId ? { selection, id: categoryId } : undefined;
  if (!galleryCategory) lastGalleryCategory = undefined;
  trackGalleryCategory();
}

function trackGalleryCategory() {
  if (!activeId || !galleryCategory || currentPage() !== '/gallery') return;
  if (galleryCategory.selection !== new URLSearchParams(window.location.search).get('category')) return;
  if (lastGalleryCategory === galleryCategory.id) return;
  lastGalleryCategory = galleryCategory.id;
  trackAnalytics({ name: 'gallery_view', categoryId: galleryCategory.id, action: 'category' });
}

export function trackAnalytics(event: AnalyticsEvent) {
  if (!activeId || !currentPage()) return;
  trackPageView();
  const parameters = { ...lastPageParams, send_to: activeId };
  if ('branchId' in event) {
    if (!uuid.test(event.branchId)) return;
    Object.assign(parameters, { branch_id: event.branchId, interaction_source: event.source });
  }
  if ('categoryId' in event) {
    const categoryId = catalogueSlugs.has(event.categoryId) || uuid.test(event.categoryId) ? event.categoryId : 'other';
    Object.assign(parameters, { category_id: categoryId, action: event.action });
  }
  window.gtag?.('event', event.name, parameters);
}

export function contactTracking(name: ContactEvent, branchId: string, source: ContactSource) {
  return { 'data-contact-event': name, 'data-contact-branch': branchId, 'data-contact-source': source };
}

export function trackAnalyticsLink(event: MouseEvent) {
  if (event.defaultPrevented || (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link) return;

  const { contactEvent, contactBranch, contactSource, serviceCategory, serviceAction } = link.dataset;
  if ((contactEvent === 'whatsapp_click' || contactEvent === 'phone_click' || contactEvent === 'directions_click')
    && contactBranch && (contactSource === 'contact_modal' || contactSource === 'footer'
      || contactSource === 'about_branches' || contactSource === 'estimate_callout')) {
    trackAnalytics({ name: contactEvent, branchId: contactBranch, source: contactSource });
  }
  if (serviceCategory && (serviceAction === 'jump_to_category' || serviceAction === 'view_designs')) {
    trackAnalytics({ name: 'service_view', categoryId: serviceCategory, action: serviceAction });
  }
}
