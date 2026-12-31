// Turns a content URL into something the player can load. Shared by the build and the browser.
const youtubeId = /^[\w-]{11}$/;
const twitchSlug = /^[\w-]{1,120}$/;
const ratioPattern = /^\d{1,2}:\d{1,2}$/;
const xVideoThumbnail = /^https:\/\/pbs\.twimg\.com\/(?:amplify|ext_tw)_video_thumb\//;

export const platformNames = { youtube: 'YouTube', twitch: 'Twitch', x: 'X' };

// Accepts "90", "90s" and "1h2m3s".
function seconds(value) {
  const match = value?.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  return match ? (Number(match[1]) || 0) * 3600 + (Number(match[2]) || 0) * 60 + (Number(match[3]) || 0) : 0;
}

export function parseMediaUrl(value) {
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
  const host = url.hostname.replace(/^(?:www|m|mobile)\./, '');
  const path = url.pathname.split('/').filter(Boolean);
  const media = (provider, type, id, extra) => ({ provider, type, id, url: url.href, ...extra });

  if (host === 'youtube.com' || host === 'youtu.be') {
    const short = host === 'youtube.com' && path[0] === 'shorts';
    const id = host === 'youtu.be' ? path[0]
      : path[0] === 'watch' ? url.searchParams.get('v')
      : ['shorts', 'live', 'embed'].includes(path[0]) ? path[1] : null;
    if (!youtubeId.test(id || '')) return null;
    return media('youtube', short ? 'short' : 'video', id, {
      ratio: short ? '9:16' : '16:9',
      start: seconds(url.searchParams.get('t') || url.searchParams.get('start')),
    });
  }
  if (host === 'clips.twitch.tv' || host === 'twitch.tv') {
    // Clip slugs are case-sensitive, so they cannot come from socialIdentity().
    const slug = host === 'clips.twitch.tv' ? path.length === 1 && path[0] : path[1] === 'clip' && path[2];
    if (slug && twitchSlug.test(slug)) return media('twitch', 'clip', slug, { ratio: '16:9' });
    if (host === 'twitch.tv' && path[0] === 'videos' && /^\d+$/.test(path[1] || '')) {
      return media('twitch', 'vod', path[1], { ratio: '16:9', start: seconds(url.searchParams.get('t')) });
    }
    return null;
  }
  if (host === 'x.com' || host === 'twitter.com') {
    return path[1] === 'status' && /^\d+$/.test(path[2] || '') ? media('x', 'post', path[2]) : null;
  }
  return null;
}

// A post URL on X does not reveal whether it has a video, so the record has to say so.
function hasVideo(item) {
  return item.hasVideo ?? (item.kind === 'video' || xVideoThumbnail.test(item.thumbnail?.url || ''));
}

/** Returns what the player should open for a content record, or null when it should stay a normal link. */
export function resolveMedia(item) {
  const media = item && parseMediaUrl(item.url);
  return media && withDetails(media, { ratio: item.aspectRatio, video: hasVideo(item) });
}

// Adds what the record knows and the URL cannot show.
export function withDetails(media, { ratio, video }) {
  return {
    ...media,
    ...(ratioPattern.test(ratio || '') && { ratio }),
    ...(video && media.type === 'post' && { type: 'video' }), // Clips, VODs and Shorts keep their own type.
  };
}

export const isVideo = media => Boolean(media) && media.type !== 'post';
