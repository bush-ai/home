import { parseMediaUrl, withDetails } from '../media/resolve.js';

// Links stay ordinary links without JavaScript, and for new-tab clicks.
document.addEventListener('click', async event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[data-media]');
  const media = link && parseMediaUrl(link.href);
  if (!media) return;
  event.preventDefault();
  try {
    const { openPlayer } = await import('./media-player.js');
    const { media: title, mediaRatio: ratio, mediaVideo } = link.dataset;
    openPlayer(withDetails(media, { ratio, video: mediaVideo !== undefined }), title);
  } catch {
    window.open(link.href, '_blank', 'noopener');
  }
});
