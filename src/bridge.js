// Runs in the extension's isolated world. It owns the settings (chrome.storage)
// and hands them to smart-shuffle.js, which runs in the page's own world so it
// can talk to YouTube Music's player and queue.
(() => {
  'use strict';

  const DEFAULTS = { enabled: true, every: 3, showToasts: true };

  const send = (settings) =>
    window.postMessage({ source: 'smart-shuffle-bridge', type: 'settings', settings }, location.origin);

  const load = () =>
    chrome.storage.sync.get(DEFAULTS, (settings) => send({ ...DEFAULTS, ...settings }));

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    const msg = event.data;
    if (msg && msg.source === 'smart-shuffle-page' && msg.type === 'get-settings') load();
  });

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === 'sync') load();
  });

  load();
})();
