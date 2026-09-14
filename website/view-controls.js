'use strict';

// Display preferences for the LIBERO leaderboard.
(() => {
  const compact = document.querySelector('#compact-view');
  const focus = document.querySelector('#focus-scores');
  function apply(button, className, enabled) {
    document.body.classList.toggle(className, enabled);
    button.setAttribute('aria-pressed', String(enabled));
  }
  for (const [button, className] of [[compact, 'compact-view'], [focus, 'focus-scores']]) {
    if (!button) continue;
    try { apply(button, className, localStorage.getItem('libero-' + className) === 'true'); } catch (_) {}
    button.onclick = () => {
      const enabled = button.getAttribute('aria-pressed') !== 'true';
      apply(button, className, enabled);
      try { localStorage.setItem('libero-' + className, String(enabled)); } catch (_) {}
    };
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
    });
  });
})();
