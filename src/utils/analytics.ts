/**
 * Optional, privacy-first GA4 & GSC readiness hooks.
 * Remains completely inert (zero network requests) unless VITE_GA4_MEASUREMENT_ID
 * is explicitly set at build time.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA4_ID = (import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined)?.trim();
const GSC_TOKEN = (import.meta.env.VITE_GSC_VERIFICATION as string | undefined)?.trim();

let initialized = false;

export function initOptionalAnalytics(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  if (GSC_TOKEN && !document.head.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = GSC_TOKEN;
    document.head.appendChild(meta);
  }

  if (!GA4_ID || !/^G-[A-Z0-9]+$/i.test(GA4_ID)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA4_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined' || !GA4_ID || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: `https://www.bakingconverter.org${path}`,
  });
}

export function trackToolEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !GA4_ID || !window.gtag) return;
  window.gtag('event', eventName, params);
}
