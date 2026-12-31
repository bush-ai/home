import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isVideo, parseMediaUrl, resolveMedia, withDetails } from '../src/media/resolve.js';

const summary = url => { const m = parseMediaUrl(url); return m && [m.provider, m.type, m.id, m.ratio, m.start].filter(Boolean).join(' '); };
const cases = {
  'https://www.youtube.com/watch?v=yx-_DD7PY9U': 'youtube video yx-_DD7PY9U 16:9',
  'https://youtu.be/yx-_DD7PY9U?t=1m5s': 'youtube video yx-_DD7PY9U 16:9 65',
  'https://www.youtube.com/shorts/V1JGIjXuWbk': 'youtube short V1JGIjXuWbk 9:16',
  'https://www.twitch.tv/connormook/clip/SolidDirtySnakeWow-Ry9hi9jV5J4Uw8Y2': 'twitch clip SolidDirtySnakeWow-Ry9hi9jV5J4Uw8Y2 16:9',
  'https://clips.twitch.tv/GiftedAmazingHornetImGlitch-8uCZ5XoNXjAKDYBb': 'twitch clip GiftedAmazingHornetImGlitch-8uCZ5XoNXjAKDYBb 16:9',
  'https://www.twitch.tv/videos/123456?t=1h2m3s': 'twitch vod 123456 16:9 3723',
  'https://x.com/BushIntel1A/status/2138498818010468826': 'x post 2138498818010468826',
};
for (const [url, expected] of Object.entries(cases)) assert.equal(summary(url), expected, url);
for (const url of [
  'javascript:alert(1)', 'http://www.youtube.com/watch?v=yx-_DD7PY9U', 'https://youtube.com.evil.example/watch?v=yx-_DD7PY9U',
  'https://user@www.youtube.com/watch?v=yx-_DD7PY9U', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/@bush',
  'https://www.twitch.tv/jerseyjerry', 'https://x.com/BushIntel1A', 'https://bush-ai.github.io/duck-dash/', '',
]) assert.equal(parseMediaUrl(url), null, url);

const x = { url: 'https://x.com/a/status/1' };
const playable = item => isVideo(resolveMedia(item));
assert.equal(resolveMedia(x).type, 'post');
assert.equal(playable(x), false);
assert.equal(playable({ ...x, thumbnail: { url: 'https://pbs.twimg.com/media/a.jpg' } }), false);
assert.ok(playable({ ...x, thumbnail: { url: 'https://pbs.twimg.com/amplify_video_thumb/1/img/a.jpg' } }));
assert.ok(playable({ ...x, hasVideo: true }));
assert.equal(playable({ ...x, kind: 'video', hasVideo: false }), false);

// The browser rebuilds media from the link, so its details must not change a clip into a VOD.
for (const [url, type] of [
  ['https://www.twitch.tv/a/clip/Slug', 'clip'], ['https://www.twitch.tv/videos/1', 'vod'], ['https://x.com/a/status/1', 'video'],
]) assert.equal(withDetails(parseMediaUrl(url), { video: true }).type, type, url);

const counts = {};
for (const file of ['bushai-media', 'community-posts', 'clips']) {
  for (const item of JSON.parse(fs.readFileSync(`data/${file}.json`, 'utf8')).records) {
    const media = resolveMedia(item);
    if (item.platform === 'youtube' || item.platform === 'twitch') assert.ok(media, `${file} ${item.id} should be playable`);
    const key = `${item.platform} ${isVideo(media) ? `video${media.ratio === '9:16' ? ' vertical' : ''}` : media ? 'post' : 'link'}`;
    counts[key] = (counts[key] || 0) + 1;
  }
}
console.log('Media resolver checks passed.', counts);
