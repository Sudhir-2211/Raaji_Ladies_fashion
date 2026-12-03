export function indianMobile(value: string) {
  const digits = value.replace(/[ ()-]/g, '').replace(/^\+/, '');
  return /^(?:91)?[6-9]\d{9}$/.test(digits) ? digits.slice(-10) : null;
}

export function callLink(value: string) {
  const number = indianMobile(value);
  return number ? 'tel:+91' + number : undefined;
}

export function whatsappLink(value: string) {
  const number = indianMobile(value);
  return number ? 'https://wa.me/91' + number : undefined;
}

const verifiedPlaceIds = new Map([
  ['/j4mzEfa6xKWc6cEn8', 'ChIJiXPE84hjUjoRyhgcgolqgAI'],
  ['/hlb26qSrDnSRx4HLl', 'ChIJgV8MyItjUjoRWkkMcbABLxA'],
]);

export function mapsLink(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return undefined;
    if (url.hostname === 'share.google') {
      // Existing branch records store Google Search share links. Resolve the two verified shops to their exact Maps listings.
      const placeId = verifiedPlaceIds.get(url.pathname);
      if (placeId) {
        const params = new URLSearchParams({ api: '1', query: 'Raaji Ladies Fashion, Korattur', query_place_id: placeId });
        return 'https://www.google.com/maps/search/?' + params;
      }
    }
    if (['share.google', 'maps.app.goo.gl', 'maps.google.com'].includes(url.hostname) ||
      (url.hostname === 'www.google.com' && /^\/maps(?:\/|$)/.test(url.pathname))) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}
