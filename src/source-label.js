export function sourceLabel(url, label) {
  let host;
  try { host = new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return label || 'Website'; }
  const path = new URL(url).pathname.toLowerCase();
  let platform = host;
  if ((host === 'sotwe.com' || host.startsWith('nitter.')) && (/\/status\/\d+/.test(path) || /\b(?:x|twitter)\b/i.test(label || ''))) {
    return `X post via ${host}`;
  }
  if (host === 'x.com' || host === 'twitter.com' || host === 'pbs.twimg.com') platform = 'X';
  else if (host === 'youtube.com' || host === 'youtu.be') platform = 'YouTube';
  else if (host === 'reddit.com' || host === 'redd.it') platform = 'Reddit';
  else if (host.endsWith('twitch.tv')) platform = 'Twitch';
  else if (host.endsWith('faceit.com')) platform = 'FACEIT';
  else if (host.endsWith('omit.gg')) platform = 'OMiT';
  else if (host.endsWith('callofdutyleague.com')) platform = 'CDL';
  else if (host === 'github.com') platform = 'GitHub';
  if (platform === 'OMiT' && path.includes('/matches/')) return 'OMiT — Match Statistics';
  if (platform === 'CDL' && path.includes('/schedule')) return 'CDL — Official Schedule';
  if (platform === 'FACEIT' && path.includes('/championship/')) return 'FACEIT — Tournament';
  return label ? platform + ' — ' + label : platform;
}
