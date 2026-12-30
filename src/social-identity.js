// Extract identities from supported public URL forms, including sharing aliases.
export function socialIdentity(platform, value) {
  let u; try { u = new URL(value); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  let match;
  if (platform === 'x' && ['x.com','twitter.com'].includes(host)) match = u.pathname.match(/^\/[^/]+\/status\/(\d+)\/?$/);
  if (platform === 'twitch' && host === 'twitch.tv') match = u.pathname.match(/^\/[^/]+\/clip\/([^/]+)\/?$/);
  if (platform === 'twitch' && host === 'clips.twitch.tv') match = u.pathname.match(/^\/([^/]+)\/?$/);
  if (platform === 'youtube' && host === 'youtube.com') {
    if (u.pathname === '/watch') { const ids = u.searchParams.getAll('v'); if (ids.length === 1 && /^[A-Za-z0-9_-]{11}$/.test(ids[0])) return `youtube|${ids[0]}`; }
    match = u.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})\/?$/);
  }
  if (platform === 'youtube' && host === 'youtu.be') match = u.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
  if (platform === 'reddit' && host === 'reddit.com') match = u.pathname.match(/^\/r\/[A-Za-z0-9_]+\/comments\/([A-Za-z0-9]+)(?:\/.*)?$/i);
  if (platform === 'reddit' && host === 'redd.it') match = u.pathname.match(/^\/([A-Za-z0-9]+)\/?$/i);
  if (!match) return null;
  return platform + '|' + (platform === 'youtube' ? match[1] : match[1].toLowerCase());
}
export function isCanonicalSocialUrl(platform, value) {
  const identity = socialIdentity(platform, value); if (!identity) return false;
  const u = new URL(value); if (u.protocol !== 'https:' || u.username || u.password || u.hash) return false;
  const id = identity.slice(identity.indexOf('|') + 1);
  if (platform === 'youtube') return value === `https://www.youtube.com/watch?v=${id}`;
  if (platform === 'reddit') return value === `https://redd.it/${id}`;
  return !u.search;
}
