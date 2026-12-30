import { origin } from './seo.js';

export function opensInNewTab(href) {
  if (!href) return false;
  try {
    const url = new URL(href, origin);
    return ['http:', 'https:'].includes(url.protocol)
      && url.hostname.replace(/^www\./, '') !== new URL(origin).hostname;
  } catch {
    return false;
  }
}
