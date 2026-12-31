// Each adapter mounts one platform's official player into an element.
// adapter(stage, media, { theme, signal, onReady, onError }) may return a cleanup function.
// Optional callbacks for continuous playback: onStart, onEnded, onAutoplayBlocked, and
// onUntracked when the platform cannot report any of those.
// The caller aborts `signal` and empties `stage` to stop playback.
const scripts = new Map();

function loadScript(src, isReady) {
  if (!scripts.has(src)) {
    scripts.set(src, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const fail = () => {
        clearInterval(poll);
        clearTimeout(timeout);
        script.remove();
        scripts.delete(src); // Allow another attempt the next time a video is opened.
        reject(new Error(`Could not load ${src}`));
      };
      const poll = setInterval(() => {
        if (!isReady()) return;
        clearInterval(poll);
        clearTimeout(timeout);
        resolve();
      }, 50);
      const timeout = setTimeout(fail, 10000);
      script.async = true;
      script.onerror = fail;
      script.src = src;
      document.head.append(script);
    }));
  }
  return scripts.get(src);
}

function mountFrame(stage, src, title, onReady) {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube rejects embeds without a referrer.
  frame.addEventListener('load', onReady, { once: true });
  frame.src = src;
  stage.append(frame);
  return frame;
}

function youtube(stage, media, { signal, onReady, onError, onStart, onEnded, onAutoplayBlocked, onUntracked }) {
  const src = new URL(`https://www.youtube-nocookie.com/embed/${media.id}`);
  src.search = new URLSearchParams({
    autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin,
    ...(media.start && { start: media.start }),
  });
  const frame = mountFrame(stage, src.href, 'YouTube video player', onReady);
  // The API only reports events. If it is blocked, the frame still plays on its own.
  loadScript('https://www.youtube.com/iframe_api', () => window.YT?.Player).then(() => {
    if (signal.aborted) return;
    new window.YT.Player(frame, {
      events: {
        onError,
        onAutoplayBlocked: () => onAutoplayBlocked?.(),
        onStateChange: ({ data }) => {
          if (data === window.YT.PlayerState.PLAYING) onStart?.();
          if (data === window.YT.PlayerState.ENDED) onEnded?.();
        },
      },
    });
  }).catch(() => { if (!signal.aborted) onUntracked?.(); });
}

function twitch(stage, media, { onReady, onError, onUntracked }) {
  // Twitch requires the embedding domain and does not accept IP addresses.
  if (/^[\d.]+$|:/.test(location.hostname)) return onError();
  const clip = media.type === 'clip';
  const src = new URL(clip ? 'https://clips.twitch.tv/embed' : 'https://player.twitch.tv/');
  src.search = new URLSearchParams({
    ...(clip ? { clip: media.id } : { video: `v${media.id}`, ...(media.start && { time: `${media.start}s` }) }),
    parent: location.hostname, autoplay: true, muted: false,
  });
  // Embedded clips send no playback events, so the caller has to use the clip's length.
  mountFrame(stage, src.href, 'Twitch video player', () => { onReady(); onUntracked?.(); });
}

function x(stage, media, { theme, signal, onReady, onError }) {
  const timeout = setTimeout(onError, 12000);
  loadScript('https://platform.twitter.com/widgets.js', () => window.twttr?.widgets?.createTweet)
    .then(() => signal.aborted ? null : window.twttr.widgets.createTweet(media.id, stage, { theme, conversation: 'none', dnt: true, align: 'center' }))
    .then(element => element ? onReady() : onError()) // Deleted and private posts resolve without an element.
    .catch(onError)
    .finally(() => clearTimeout(timeout));
  return () => clearTimeout(timeout);
}

export const adapters = { youtube, twitch, x };
