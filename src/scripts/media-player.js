import { adapters } from '../media/adapters.js';
import { isVideo, platformNames } from '../media/resolve.js';

let ui;
let unmount;

function build() {
  const dialog = document.createElement('dialog');
  dialog.className = 'player';
  dialog.innerHTML = `
    <div class="player-bar">
      <a class="player-source" target="_blank" rel="noopener noreferrer"></a>
      <button class="player-close" type="button" aria-label="Close" autofocus>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <div class="player-stage"></div>
    <div class="player-message" role="status"></div>`;
  const [source, close, stage, message] = ['.player-source', '.player-close', '.player-stage', '.player-message'].map(name => dialog.querySelector(name));

  close.addEventListener('click', () => dialog.close());
  // Clicks on the backdrop target the dialog itself. Ignore drags that began inside it.
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    event.stopPropagation();
    if (event.target === dialog && pressedBackdrop) dialog.close();
  });
  // Keep Escape from also closing the search panel or menu behind the player.
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('close', () => {
    clear();
    unlockScroll();
  });
  document.body.append(dialog);
  return { dialog, source, stage, message };
}

function clear() {
  unmount?.();
  unmount = null;
}

function lockScroll() {
  const root = document.documentElement;
  const width = root.clientWidth;
  root.classList.add('player-open');
  // Fill the space left by a classic scrollbar so the page does not shift.
  document.body.style.paddingRight = `${root.clientWidth - width}px`;
}

function unlockScroll() {
  document.documentElement.classList.remove('player-open');
  document.body.style.paddingRight = '';
}

export function openPlayer(media, title) {
  ui ??= build();
  const { dialog, source, stage, message } = ui;
  clear();

  const video = isVideo(media);
  const label = `${video ? 'Watch' : 'View'} on ${platformNames[media.provider]} ↗`;
  dialog.setAttribute('aria-label', title || (video ? 'Video player' : 'Post'));
  dialog.dataset.provider = media.provider;
  dialog.style.setProperty('--ratio', (media.ratio || '16:9').replace(':', '/'));
  source.href = media.url;
  source.textContent = label;
  message.replaceChildren();
  dialog.dataset.state = 'loading';

  const controller = new AbortController();
  // A fresh element per video keeps late callbacks away from the next one.
  const target = document.createElement('div');
  target.className = 'player-target';
  stage.replaceChildren(target);
  const settle = (state, render) => () => {
    if (controller.signal.aborted || dialog.dataset.state === 'error') return;
    dialog.dataset.state = state;
    render?.();
  };

  if (!dialog.open) {
    lockScroll();
    dialog.showModal();
  }
  const cleanup = adapters[media.provider](target, media, {
    theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
    signal: controller.signal,
    onReady: settle('ready'),
    onError: settle('error', () => {
      target.remove();
      const text = document.createElement('p');
      text.textContent = video ? 'This video can’t be played here.' : 'This post can’t be shown here.';
      const link = source.cloneNode(true);
      link.className = 'button';
      message.append(text, link);
    }),
  });
  unmount = () => {
    controller.abort();
    cleanup?.();
    stage.replaceChildren(); // Removing the frame stops playback.
  };
}
