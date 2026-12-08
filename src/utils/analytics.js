/**
 * Lightweight Google Analytics 4 (G-WX8V8HH57V) Custom Event Helper
 */
export function trackGaEvent(eventName, params = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  } catch {
    // Non-blocking analytics fallback
  }
}
