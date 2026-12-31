import { opensInNewTab } from '../outbound-link.js';

const panel = document.querySelector('[data-search-panel]');
const widget = document.querySelector('[data-search-widget]');
const openButton = document.querySelector('[data-search-open]');

if (panel && widget && openButton) {
  const input = panel.querySelector('[data-search-input]');
  const status = panel.querySelector('[data-search-status]');
  const results = panel.querySelector('[data-search-results]');
  let index;
  let pending;

  function render() {
    const terms = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    results.replaceChildren();
    if (!terms.length) {
      status.textContent = 'Enter a search term.';
      return;
    }
    if (!index) {
      status.textContent = pending ? 'Loading search…' : 'Search is unavailable. Close and reopen to try again.';
      return;
    }
    const matches = index.filter(item => {
      const text = `${item.title} ${item.type} ${item.context} ${item.terms}`.toLocaleLowerCase();
      return terms.every(term => text.includes(term));
    });
    const shown = matches.slice(0, 30);
    status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}${matches.length > shown.length ? ' · showing first 30' : ''}` : 'No results found.';
    for (const item of shown) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      const type = document.createElement('span');
      const title = document.createElement('strong');
      const context = document.createElement('span');
      link.href = item.href;
      if (opensInNewTab(item.href)) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      if (item.media) {
        link.dataset.media = item.title;
        if (item.media.ratio) link.dataset.mediaRatio = item.media.ratio;
        if (item.media.video) link.dataset.mediaVideo = '';
        link.setAttribute('aria-haspopup', 'dialog');
      }
      type.className = 'search-result-type';
      type.textContent = item.type;
      title.textContent = item.title;
      context.className = 'search-result-context';
      context.textContent = item.context;
      link.append(type, title, context);
      li.append(link);
      results.append(li);
    }
  }

  async function loadIndex() {
    if (index || pending) return;
    pending = fetch(panel.dataset.indexUrl).then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).then(data => { index = data; }).catch(() => {}).finally(() => { pending = null; render(); });
    render();
    await pending;
  }

  openButton.hidden = false;
  openButton.addEventListener('click', () => {
    if (!panel.hidden) {
      panel.hidden = true;
      openButton.setAttribute('aria-expanded', 'false');
      return;
    }
    panel.hidden = false;
    openButton.setAttribute('aria-expanded', 'true');
    input.focus();
    loadIndex();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.stopPropagation();
      panel.hidden = true;
      openButton.setAttribute('aria-expanded', 'false');
      openButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!panel.hidden && !widget.contains(event.target)) {
      panel.hidden = true;
      openButton.setAttribute('aria-expanded', 'false');
    }
  });
  input.addEventListener('input', render);
}
