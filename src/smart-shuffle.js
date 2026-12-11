// Smart Shuffle for YouTube Music
// Runs in the page's own JavaScript world so it can use YouTube Music's
// queue store and its signed-in API client (recommendations stay personal).
//
// Shuffle button cycle:  off -> shuffle -> smart shuffle -> off
(() => {
  'use strict';
  if (window.__smartShuffle) return;

  // ---------------------------------------------------------------- settings
  const settings = { enabled: true, every: 3, showToasts: true };
  const LOOKAHEAD = 25; // how many upcoming songs we keep "smart"
  const MODE_KEY = 'smartShuffle.mode';
  const RECS_KEY = 'smartShuffle.recs';
  const BLOCK_KEY = 'smartShuffle.blocked';

  const readJSON = (storage, key, fallback) => {
    try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const recIds = new Set(readJSON(sessionStorage, RECS_KEY, []));
  const blocked = new Set(readJSON(localStorage, BLOCK_KEY, []));
  const saveRecs = () => sessionStorage.setItem(RECS_KEY, JSON.stringify([...recIds].slice(-500)));
  const saveBlocked = () => localStorage.setItem(BLOCK_KEY, JSON.stringify([...blocked].slice(-1000)));

  let mode = 'off'; // 'off' | 'shuffle' | 'smart'

  // ------------------------------------------------------- YT Music internals
  const queueEl = () => document.querySelector('ytmusic-player-queue#queue') || document.querySelector('ytmusic-player-queue');
  const store = () => queueEl()?.queue?.store?.store;
  const qstate = () => store()?.getState()?.queue;
  const dispatch = (action) => queueEl().dispatch(action);

  const renderer = (item) =>
    item?.playlistPanelVideoRenderer ||
    item?.playlistPanelVideoWrapperRenderer?.primaryRenderer?.playlistPanelVideoRenderer;
  const vidOf = (item) => renderer(item)?.videoId;

  const currentIndex = (s) => {
    if (Number.isInteger(s.selectedItemIndex) && s.selectedItemIndex >= 0) return s.selectedItemIndex;
    return Math.max(0, s.items.findIndex((it) => renderer(it)?.selected));
  };

  const idsInQueue = (s) => {
    const ids = new Set();
    for (const it of [...(s.items || []), ...(s.automixItems || [])]) {
      const id = vidOf(it);
      if (id) ids.add(id);
      for (const c of it?.playlistPanelVideoWrapperRenderer?.counterpart || []) {
        const cid = c?.counterpartRenderer?.playlistPanelVideoRenderer?.videoId;
        if (cid) ids.add(cid);
      }
    }
    return ids;
  };

  async function api(path, body) {
    const nm = document.querySelector('ytmusic-app')?.networkManager;
    if (nm?.fetch) return nm.fetch(path, body);
    // Fallback: plain InnerTube request (not personalised if signed out).
    const key = window.ytcfg?.get('INNERTUBE_API_KEY');
    const context = window.ytcfg?.get('INNERTUBE_CONTEXT');
    const query = new URLSearchParams({ prettyPrint: 'false' });
    if (key) query.set('key', key);
    const res = await fetch(`/youtubei/v1${path}?${query}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context, ...body }),
    });
    return res.json();
  }

  // ----------------------------------------------------------- recommendations
  // We ask YouTube Music for the "radio" of a few songs in your queue. When you
  // are signed in, these radios are personalised to your taste - the same
  // engine behind "Up next" and your Mixes.
  const pool = [];
  const seeded = new Set();

  async function radioFor(videoId) {
    const res = await api('/next', { videoId, playlistId: 'RDAMVM' + videoId, isAudioOnly: true });
    const panel = res?.contents?.singleColumnMusicWatchNextResultsRenderer?.tabbedRenderer
      ?.watchNextTabbedResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.musicQueueRenderer
      ?.content?.playlistPanelRenderer;
    return (panel?.contents || [])
      .map(renderer)
      .filter((r) => r?.videoId && !r.unplayableText && r.videoId !== videoId)
      .map((r) => r.videoId);
  }

  const shuffled = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  async function topUpPool(needed) {
    const s = qstate();
    const cur = currentIndex(s);
    const exclude = idsInQueue(s);
    const usable = (id) => !exclude.has(id) && !recIds.has(id) && !blocked.has(id) && !pool.includes(id);
    pool.splice(0, pool.length, ...pool.filter(usable));

    // Seeds: the song playing now plus random songs you picked (not our picks).
    const yours = s.items.map(vidOf).filter((id) => id && !recIds.has(id));
    const current = vidOf(s.items[cur]);
    const candidates = [current, ...shuffled(yours)].filter((id, i, a) => id && a.indexOf(id) === i);
    let fresh = candidates.filter((id) => !seeded.has(id));
    if (!fresh.length) { seeded.clear(); fresh = candidates; }

    for (const seed of fresh.slice(0, 4)) {
      if (pool.length >= needed + 4) break;
      seeded.add(seed);
      try {
        const ids = (await radioFor(seed)).filter(usable);
        pool.push(...shuffled(ids).slice(0, 6)); // a few per seed keeps the mix varied
      } catch (err) {
        console.warn('[Smart Shuffle] could not load recommendations', err);
      }
    }
    pool.splice(0, pool.length, ...shuffled(pool));
  }

  // ------------------------------------------------------------- queue filling
  let filling = false;
  let fillAgain = false;
  let fillTimer = 0;
  const scheduleFill = (delay = 600) => {
    clearTimeout(fillTimer);
    fillTimer = setTimeout(fill, delay);
  };

  // Where should recommendations go? One after every `settings.every` of your songs.
  function findSlots(s) {
    const cur = currentIndex(s);
    const end = Math.min(s.items.length, cur + 1 + LOOKAHEAD);
    const slots = [];
    let run = 0;
    for (let i = cur + 1; i < end; i++) {
      if (recIds.has(vidOf(s.items[i]))) { run = 0; continue; }
      if (++run >= settings.every) {
        if (!recIds.has(vidOf(s.items[i + 1]))) slots.push(i + 1);
        run = 0;
      }
    }
    // Short queue: still add something after your last song.
    if (end === s.items.length && run > 0 && !slots.length && !recIds.has(vidOf(s.items[end - 1]))) {
      slots.push(end);
    }
    return slots;
  }

  async function fill() {
    if (mode !== 'smart' || !settings.enabled) return;
    if (filling) { fillAgain = true; return; }
    filling = true;
    try {
      const s = qstate();
      if (!s?.items?.length) return;
      const slots = findSlots(s);
      if (!slots.length) return;

      if (pool.length < slots.length) await topUpPool(slots.length);
      const picks = pool.splice(0, slots.length);
      if (!picks.length) return;

      const res = await api('/music/get_queue', { videoIds: picks });
      const byId = new Map();
      for (const d of res?.queueDatas || []) {
        const id = vidOf(d?.content);
        if (id) byId.set(id, d.content);
      }

      // The queue may have moved on while we were fetching; if so, try again.
      const now = qstate();
      if (mode !== 'smart' || now.items.length !== s.items.length || currentIndex(now) !== currentIndex(s)) {
        pool.unshift(...picks);
        fillAgain = true;
        return;
      }

      // Insert from the back so earlier indexes stay valid.
      const pairs = slots.slice(0, picks.length).map((slot, i) => [slot, byId.get(picks[i]), picks[i]]);
      for (const [slot, item, id] of pairs.reverse()) {
        if (!item) continue;
        recIds.add(id);
        dispatch({
          type: 'ADD_ITEMS',
          payload: {
            nextQueueItemId: qstate().nextQueueItemId,
            index: slot,
            items: [item],
            shuffleEnabled: false,
            shouldAssignIds: true,
          },
        });
      }
      saveRecs();
    } catch (err) {
      console.warn('[Smart Shuffle] fill failed', err);
    } finally {
      filling = false;
      decorateSoon();
      if (fillAgain) { fillAgain = false; scheduleFill(1500); }
    }
  }

  function removeRecsAfterCurrent() {
    const s = qstate();
    if (!s?.items) return;
    const cur = currentIndex(s);
    for (let i = s.items.length - 1; i > cur; i--) {
      const id = vidOf(s.items[i]);
      if (recIds.has(id)) {
        dispatch({ type: 'REMOVE_ITEM', payload: i });
        recIds.delete(id);
      }
    }
    pool.length = 0;
    seeded.clear();
    saveRecs();
  }

  function removeOne(videoId) {
    const s = qstate();
    const cur = currentIndex(s);
    const idx = s.items.findIndex((it, i) => i > cur && vidOf(it) === videoId);
    blocked.add(videoId);
    saveBlocked();
    if (idx > cur) {
      dispatch({ type: 'REMOVE_ITEM', payload: idx });
      recIds.delete(videoId);
      saveRecs();
      toast('Removed. Smart Shuffle won’t suggest that one again.');
    } else {
      toast('Smart Shuffle won’t suggest that one again.');
    }
  }

  // ---------------------------------------------------------------- mode/UI
  function setMode(next) {
    if (mode === next) return;
    mode = next;
    localStorage.setItem(MODE_KEY, mode);
    updateButtons();
    decorateSoon();
  }

  function enterSmart() {
    setMode('smart');
    toast('Smart Shuffle on: adding songs you might like');
    fill();
  }

  function exitSmart() {
    setMode('off');
    setTimeout(removeRecsAfterCurrent, 300);
    toast('Shuffle off');
  }

  // YouTube Music enforces Trusted Types, so no innerHTML: build nodes by hand.
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SPARK = ['M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z', 'M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z'];
  const CLOSE = ['M18.3 5.7L13.4 10.6 12 12l6.3 6.3-1.4 1.4L12 14.8l-1.4-1.4-4.9 4.9-1.4-1.4L10.6 12 4.3 5.7l1.4-1.4L12 10.6l4.9-4.9z'];
  const icon = (paths) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    for (const d of paths) {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  };
  const span = (className, ...children) => {
    const el = document.createElement('span');
    el.className = className;
    el.append(...children);
    return el;
  };

  const shuffleButtons = () =>
    document.querySelectorAll('ytmusic-player-bar .shuffle, ytmusic-player-bar .expand-shuffle');

  function updateButtons() {
    for (const btn of shuffleButtons()) {
      if (!btn.querySelector('.ss-indicator')) {
        btn.appendChild(span('ss-indicator', span('ss-spark', icon(SPARK)), span('ss-dot')));
      }
      btn.classList.toggle('ss-on', mode === 'shuffle');
      btn.classList.toggle('ss-smart', mode === 'smart');
      const label = mode === 'smart' ? 'Smart Shuffle on (click to turn off)'
        : mode === 'shuffle' ? 'Shuffle on (click for Smart Shuffle)' : 'Shuffle';
      btn.setAttribute('title', label);
      btn.querySelector('button')?.setAttribute('aria-label', label);
    }
  }

  let decorateQueued = false;
  function decorateSoon() {
    if (decorateQueued) return;
    decorateQueued = true;
    requestAnimationFrame(() => { decorateQueued = false; updateButtons(); decorate(); });
  }

  function decorate() {
    const q = queueEl();
    if (!q) return;
    for (const el of q.querySelectorAll('ytmusic-player-queue-item')) {
      const id = el.data?.videoId;
      const isRec = !!id && recIds.has(id) && !el.closest('#automix-contents');
      el.classList.toggle('ss-rec', isRec);
      let badge = el.querySelector('.ss-badge');
      if (isRec && !badge) {
        badge = span('ss-badge', span('ss-badge-spark', icon(SPARK)), span('ss-badge-close', icon(CLOSE)));
        badge.setAttribute('role', 'button');
        badge.setAttribute('tabindex', '0');
        badge.title = 'Added by Smart Shuffle. Click to remove it and see fewer like it.';
        const wrap = el.querySelector('.byline-wrapper') || el.querySelector('.song-info') || el;
        wrap.prepend(badge);
      } else if (!isRec && badge) {
        badge.remove();
      }
    }
  }

  // Badge clicks (delegated, because YouTube Music recycles queue rows).
  const onBadge = (event) => {
    const badge = event.target.closest?.('.ss-badge');
    if (!badge) return;
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.stopImmediatePropagation();
    event.preventDefault();
    if (event.type !== 'click' && event.type !== 'keydown') return;
    const id = badge.closest('ytmusic-player-queue-item')?.data?.videoId;
    if (id) removeOne(id);
  };
  for (const type of ['click', 'keydown', 'mousedown', 'mouseup', 'pointerdown', 'pointerup']) {
    window.addEventListener(type, onBadge, true);
  }

  // The shuffle button: off -> shuffle -> smart shuffle -> off
  window.addEventListener('click', (event) => {
    if (!settings.enabled) return;
    if (!event.target.closest?.('ytmusic-player-bar .shuffle, ytmusic-player-bar .expand-shuffle')) return;
    const s = qstate();
    if (!s) return;
    if (!s.shuffleEnabled) return; // let YouTube Music turn shuffle on
    if (mode !== 'smart') {
      // Second click: keep the queue shuffled and switch on Smart Shuffle.
      event.stopImmediatePropagation();
      event.preventDefault();
      enterSmart();
    } else {
      exitSmart(); // let YouTube Music turn shuffle off
    }
  }, true);

  let toastEl = null;
  let toastTimer = 0;
  function toast(text) {
    if (!settings.showToasts) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'ss-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.replaceChildren(span('ss-toast-spark', icon(SPARK)), text);
    toastEl.classList.add('ss-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('ss-show'), 2600);
  }

  // ------------------------------------------------------------ keep in sync
  let last = '';
  function onStoreChange() {
    const s = qstate();
    if (!s) return;
    if (!s.shuffleEnabled && mode !== 'off') {
      // Shuffle was switched off some other way (e.g. a new non-shuffled playlist).
      if (mode === 'smart') removeRecsAfterCurrent();
      setMode('off');
    } else if (s.shuffleEnabled && mode === 'off') {
      setMode('shuffle');
    }
    const sig = `${currentIndex(s)}|${s.items.length}|${vidOf(s.items[0])}`;
    if (sig !== last) {
      last = sig;
      if (mode === 'smart') scheduleFill();
    }
    updateButtons();
    decorateSoon();
  }

  function applySettings(next) {
    Object.assign(settings, next);
    settings.every = Math.min(10, Math.max(1, Number(settings.every) || 3));
    if (!settings.enabled && mode === 'smart') {
      removeRecsAfterCurrent();
      setMode('shuffle');
    }
    if (mode === 'smart') scheduleFill(100);
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    const msg = event.data;
    if (msg && msg.source === 'smart-shuffle-bridge' && msg.type === 'settings') applySettings(msg.settings || {});
  });

  function start() {
    const st = store();
    if (!st || !queueEl()?.dispatch) { setTimeout(start, 500); return; }
    const s = st.getState().queue;
    if (s?.shuffleEnabled) {
      mode = localStorage.getItem(MODE_KEY) === 'smart' ? 'smart' : 'shuffle';
    }
    st.subscribe(onStoreChange);
    const watch = (el) => el && new MutationObserver(decorateSoon).observe(el, { childList: true, subtree: true });
    watch(queueEl());
    watch(document.querySelector('ytmusic-player-bar'));
    onStoreChange();
    window.postMessage({ source: 'smart-shuffle-page', type: 'get-settings' }, location.origin);
  }

  window.__smartShuffle = {
    get mode() { return mode; },
    get recommendations() { return [...recIds]; },
    fill,
  };

  start();
})();
