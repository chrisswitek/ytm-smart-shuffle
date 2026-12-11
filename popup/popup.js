const DEFAULTS = { enabled: true, every: 3, showToasts: true };

const $ = (id) => document.getElementById(id);
const enabled = $('enabled');
const every = $('every');
const everyOut = $('everyOut');
const showToasts = $('showToasts');

chrome.storage.sync.get(DEFAULTS, (s) => {
  enabled.checked = s.enabled;
  every.value = s.every;
  everyOut.textContent = s.every;
  showToasts.checked = s.showToasts;
  syncDisabled();
});

// Grey out the other settings while Smart Shuffle is turned off.
function syncDisabled() {
  every.disabled = !enabled.checked;
  document.body.classList.toggle('off', !enabled.checked);
}

enabled.addEventListener('change', () => {
  syncDisabled();
  chrome.storage.sync.set({ enabled: enabled.checked });
});
showToasts.addEventListener('change', () => chrome.storage.sync.set({ showToasts: showToasts.checked }));
every.addEventListener('input', () => { everyOut.textContent = every.value; });
every.addEventListener('change', () => chrome.storage.sync.set({ every: Number(every.value) }));
