// Shared behavior for the site's <dialog> pop-ups.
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

export function setupModal(dialog, closeButton) {
  closeButton.addEventListener('click', () => dialog.close());
  // Clicks on the backdrop target the dialog itself. Ignore drags that began inside it.
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    event.stopPropagation();
    if (event.target === dialog && pressedBackdrop) dialog.close();
  });
  // Keep Escape from also closing the search panel or menu behind the pop-up.
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.addEventListener('close', unlockScroll);
}

export function openModal(dialog) {
  if (dialog.open) return;
  lockScroll();
  dialog.showModal();
}
