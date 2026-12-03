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

export function mapsLink(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password &&
      (['share.google', 'maps.app.goo.gl', 'maps.google.com'].includes(url.hostname) ||
        (url.hostname === 'www.google.com' && url.pathname.startsWith('/maps')))) {
      return url.href;
    }
  } catch {
    return undefined;
  }
}
