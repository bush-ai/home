import { adapters } from '../media/adapters.js';
import { createQueue } from '../media/queue.js';
import { platformNames } from '../media/resolve.js';

const root = document.querySelector('[data-tv]');
const part = name => root.querySelector(`[data-tv-${name}]`);
const [stage, message, start, notice, title, creator, source, list, previous, next, shuffle, fullscreen, autoplay] =
  ['stage', 'message', 'start', 'notice', 'title', 'creator', 'source', 'queue', 'previous', 'next', 'shuffle', 'fullscreen', 'autoplay'].map(part);
const queue = createQueue(JSON.parse(document.querySelector('#tv-library').textContent));

const VISIBLE_QUEUE = 30;
const MAX_FAILURES = 4;
const CLIP_LIMIT = 60; // The longest a Twitch clip can be.
const LOAD_ALLOWANCE = 3; // Seconds a clip may need before it starts.
const AUTOPLAY_WAIT = 10000;
const OPENING_LIMIT = 20 * 60; // Do not open the channel on an hours-long stream.

// Keeps the queue while this tab moves around the site. The browser clears it with the tab.
const SESSION_KEY = 'bush-tv';
const saveSession = () => { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(queue.save())); } catch {} };
const restoreSession = () => { try { return queue.restore(JSON.parse(sessionStorage.getItem(SESSION_KEY))); } catch { return false; } };

// The visitor's only saved preference.
const AUTOPLAY_KEY = 'bush-tv-autoplay';
autoplay.checked = true;
try { autoplay.checked = localStorage.getItem(AUTOPLAY_KEY) !== 'off'; } catch {}

let unmount;
let applyAutoplay; // Tells the current video that the switch changed.
let failures = 0;
let started = false; // True once playback has begun, so later videos may start by themselves.

const clock = total => {
  const [h, m, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, Math.floor(total) % 60];
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s).padStart(2, '0')}`;
};
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

function stop() {
  unmount?.();
  unmount = null;
  applyAutoplay = null;
  notice.replaceChildren();
}

function row(item, playing) {
  const entry = element('li');
  const target = element(playing ? 'div' : 'button', 'tv-row');
  if (playing) entry.setAttribute('aria-current', 'true');
  else {
    target.type = 'button';
    target.dataset.id = item.id;
  }
  const picture = element('span', 'tv-thumb');
  if (item.thumbnail) {
    const image = element('img');
    image.alt = '';
    image.loading = 'lazy';
    image.onerror = () => image.remove();
    image.src = item.thumbnail;
    picture.append(image);
  }
  if (item.seconds) picture.append(element('span', 'tv-length', clock(item.seconds)));
  const text = element('span', 'tv-text');
  if (playing) text.append(element('span', 'tv-playing', root.dataset.state === 'playing' ? 'Now playing' : 'Ready to play'));
  text.append(
    element('strong', '', item.title),
    element('span', 'tv-by', [item.creator, platformNames[item.media.provider]].filter(Boolean).join(' · ')),
  );
  target.append(picture, text);
  entry.append(target);
  return entry;
}

function render() {
  const item = queue.current;
  const upcoming = queue.upcoming.filter(entry => entry !== item).slice(0, VISIBLE_QUEUE);
  list.replaceChildren(...(item ? [row(item, true)] : []), ...upcoming.map(entry => row(entry, false)));
  list.scrollTop = 0;
  previous.disabled = !queue.hasPrevious;
  next.disabled = shuffle.disabled = !upcoming.length;
  if (!item) return;
  saveSession();
  title.textContent = item.title;
  creator.textContent = item.creator;
  source.hidden = false;
  source.href = item.media.url;
  source.textContent = `Watch on ${platformNames[item.media.provider]} ↗`;
}

// Shows the start screen. Nothing is loaded behind it.
function hold(text, label) {
  stop();
  root.dataset.state = 'idle';
  render();
  if (text) message.textContent = text;
  start.textContent = label;
  start.hidden = false;
}

// Counts down a video that cannot report its own ending. The visitor can cancel it.
function advanceAt(deadline) {
  const time = element('span');
  const stay = element('button', '', 'Stay on this video');
  stay.type = 'button';
  const tick = () => {
    const left = Math.ceil((deadline - Date.now()) / 1000);
    time.textContent = `Next video in ${clock(Math.max(0, left))}`;
    if (left <= 0) advance();
  };
  const timer = setInterval(tick, 500);
  stay.addEventListener('click', () => {
    clearInterval(timer);
    notice.replaceChildren();
    next.focus();
  });
  time.setAttribute('aria-hidden', 'true'); // Otherwise announced every second.
  notice.replaceChildren(time, stay);
  tick();
  return () => {
    clearInterval(timer);
    notice.replaceChildren();
  };
}

function play() {
  stop();
  const item = queue.current;
  if (!item) return hold('No videos can be played right now.', 'Try again');
  root.dataset.state = 'playing';
  render();
  start.hidden = true;

  const controller = new AbortController();
  const { signal } = controller;
  const live = callback => (...values) => { if (!signal.aborted) callback(...values); };
  let cancelTimer;
  // A fresh element per video keeps late callbacks away from the next one.
  const target = element('div', 'tv-target');
  stage.replaceChildren(target);
  // Only the first video starts without a click, so only it can be blocked quietly.
  const watchdog = started ? 0 : setTimeout(live(() => hold('', 'Start watching')), AUTOPLAY_WAIT);

  unmount = () => {
    controller.abort();
    clearTimeout(watchdog);
    cancelTimer?.();
    cleanup?.();
    stage.replaceChildren(); // Removing the frame stops playback.
  };
  let cleanup;
  // Errors can arrive before the adapter returns.
  const fail = live(() => {
    if (++failures >= MAX_FAILURES) {
      failures = 0;
      return hold('Videos aren’t loading right now.', 'Try again');
    }
    if (!started) preferOpening();
    queue.discardCurrent();
    play();
    if (!notice.childElementCount) notice.textContent = 'Skipped a video that can’t be played here.';
  });
  cleanup = adapters[item.media.provider](target, item.media, {
    theme: 'dark',
    signal,
    onReady() {},
    onError: () => queueMicrotask(fail),
    onStart: live(() => {
      clearTimeout(watchdog);
      started = true;
      failures = 0;
    }),
    onEnded: live(() => {
      if (autoplay.checked) return advance();
      applyAutoplay = () => { if (autoplay.checked) advance(); };
    }),
    onAutoplayBlocked: live(() => hold('', started ? 'Continue watching' : 'Start watching')),
    onUntracked: live(() => {
      const seconds = item.seconds || (item.media.type === 'clip' ? CLIP_LIMIT : 0);
      if (!started || !seconds) return;
      const deadline = Date.now() + (seconds + LOAD_ALLOWANCE) * 1000;
      applyAutoplay = () => {
        cancelTimer?.();
        // Leave a moment to react when the switch is turned on after the clip has finished.
        cancelTimer = autoplay.checked ? advanceAt(Math.max(deadline, Date.now() + 5000)) : null;
      };
      applyAutoplay();
    }),
  });
}

function advance() {
  queue.next();
  play();
}

start.addEventListener('click', () => {
  started = true;
  if (!queue.current) queue.next();
  play();
  next.focus({ preventScroll: true });
});
next.addEventListener('click', () => { started = true; advance(); });
previous.addEventListener('click', () => { started = true; queue.previous(); play(); });
autoplay.addEventListener('change', () => {
  try { localStorage.setItem(AUTOPLAY_KEY, autoplay.checked ? 'on' : 'off'); } catch {}
  applyAutoplay?.();
});
shuffle.addEventListener('click', () => { queue.shuffle(); render(); });
list.addEventListener('click', event => {
  const target = event.target.closest('button[data-id]');
  if (!target) return;
  started = true;
  queue.select(target.dataset.id);
  play();
  next.focus({ preventScroll: true }); // The chosen row has moved.
});

// The whole set goes fullscreen, not just the video. It stays that way between videos and keeps its
// controls, including the way out: a video frame takes every click, so nothing over it could be relied on.
if (document.fullscreenEnabled) {
  const set = part('set');
  const isFullscreen = () => document.fullscreenElement === set;
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', () => {
    (isFullscreen() ? document.exitFullscreen() : set.requestFullscreen()).catch(() => {});
  });
  // Escape and the players' own buttons change this too, so follow the browser rather than the click.
  document.addEventListener('fullscreenchange', () => {
    // Pressing a player's own button while the set is fullscreen covers these controls, and the player
    // is not told it is fullscreen, so its button cannot undo it. Treat that press as leaving.
    if (!isFullscreen() && set.matches(':fullscreen')) {
      document.exitFullscreen().then(() => document.fullscreenElement && document.exitFullscreen()).catch(() => {});
      return;
    }
    fullscreen.querySelector('span').textContent = isFullscreen() ? 'Exit fullscreen' : 'Fullscreen';
    fullscreen.querySelector('path').setAttribute('d', fullscreen.dataset[isFullscreen() ? 'exit' : 'enter']);
  });
}

// Search results can open the pop-up player. Do not play two videos at once.
document.addEventListener('click', event => {
  if (event.target.closest?.('a[data-media]') && root.dataset.state === 'playing') hold('', 'Continue watching');
}, true);
// Browsers may keep this page in memory after the visitor leaves.
window.addEventListener('pagehide', () => { if (unmount) hold('', 'Continue watching'); });

// YouTube reports whether autoplay worked, which Twitch clips cannot.
function preferOpening() {
  const youtube = item => item.media.provider === 'youtube';
  queue.prefer(youtube);
  queue.prefer(item => youtube(item) && item.seconds <= OPENING_LIMIT);
}

function open() {
  if (restoreSession()) {
    // Twitch cannot report whether it started, so wait for a click.
    if (queue.current.media.provider === 'youtube') play();
    else hold('', 'Continue watching');
    return;
  }
  preferOpening();
  queue.next();
  play();
}
if (document.visibilityState === 'visible') open();
else {
  render();
  document.addEventListener('visibilitychange', open, { once: true });
}
