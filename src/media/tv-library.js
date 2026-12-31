import { creatorDirectory, data, recent } from '../data.js';
import { resolveMedia } from './resolve.js';

const providers = ['youtube', 'twitch'];

// Clips have no author field, so use the creator directory, the library note, or the channel in the link.
function creatorName(item) {
  if (item.author) return item.author.replace(/\s+/g, ' ').trim();
  const creator = creatorDirectory.find(entry => entry.contentIds.includes(item.id));
  if (creator) return creator.name;
  const channel = item.note?.match(/^Video library: .*\bChannel: (.+?)\.?$/)?.[1];
  return channel || item.url.match(/twitch\.tv\/([^/]+)\/clip\//)?.[1] || '';
}

/** Every confirmed YouTube and Twitch video that the player can open, without duplicates. */
export function tvLibrary() {
  const videos = new Map();
  for (const item of recent([...data.community, ...data.clips, ...data.media])) {
    const media = item.status === 'confirmed' && resolveMedia(item);
    if (!media || !providers.includes(media.provider)) continue;
    const id = `${media.provider}:${media.id}`;
    if (videos.has(id)) continue;
    videos.set(id, {
      id,
      media,
      title: item.title,
      creator: creatorName(item),
      seconds: item.durationSeconds,
      thumbnail: item.thumbnail?.url || (media.provider === 'youtube' ? `https://i.ytimg.com/vi/${media.id}/mqdefault.jpg` : undefined),
    });
  }
  return [...videos.values()];
}
