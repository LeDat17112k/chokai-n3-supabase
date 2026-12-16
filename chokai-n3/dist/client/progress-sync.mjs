import {applyProgress,equal,expandProgress,flattenProgress,progressChanges} from './progress-model.mjs?v=3';

const outboxKey = 'chokai-progress-sync-v1';
const endpoint = '/api/progress';

function readOutbox() {
  try { return JSON.parse(localStorage.getItem(outboxKey)) ?? {}; }
  catch { return {}; }
}

function deviceId() {
  // Also works on a private LAN over HTTP, where randomUUID may be unavailable.
  return Array.from(crypto.getRandomValues(new Uint8Array(18)),byte => byte.toString(16).padStart(2,'0')).join('');
}

export function createProgressSync({getState,applyState,canApply,showStatus,onAuthRequired}) {
  const saved = readOutbox();
  const device = saved.device ?? deviceId();
  let sequence = saved.sequence ?? 0;
  let seeded = saved.seeded === true;
  let seed = saved.seed ?? (seeded ? {} : flattenProgress(getState()));
  let observed = saved.observed ?? flattenProgress(getState());
  let pending = new Map(saved.pending ?? []);
  let flight = saved.flight ?? null;
  let remote = null;
  let request = null;
  let timer = 0;
  let retryDelay = 2500;
  let lastSuccess = 0;

  function store() {
    try {
      localStorage.setItem(outboxKey,JSON.stringify({device,sequence,seeded,seed,observed,pending:[...pending],flight}));
    } catch {
      showStatus('Tiến độ trên thiết bị chưa được lưu');
    }
  }

  function schedule(ms = 600) {
    if (timer) return;
    timer = setTimeout(() => { timer = 0; sync(); },ms);
  }

  function capture() {
    const current = flattenProgress(getState());
    const changed = progressChanges(observed,current);
    if (!changed.length) return;
    for (const [key,before,after] of changed) {
      const existing = pending.get(key);
      const original = existing ? existing[1] : before;
      if (equal(original,after)) pending.delete(key);
      else pending.set(key,[key,original,after]);
    }
    // Detach from the mutable UI state.
    observed = structuredClone(current);
    store();
    showStatus('Đang lưu tiến độ…');
    schedule();
  }

  function applyRemote(force = false) {
    if (!remote || (!force && !canApply())) return;
    capture();
    const merged = applyProgress(remote,{seed:flight?.seed,changes:[...(flight?.changes ?? []),...pending.values()]});
    remote = null;
    if (!progressChanges(observed,merged).some(([key]) => merged[key] !== null || Object.hasOwn(observed,key))) return;
    const next = expandProgress(merged);
    observed = structuredClone(flattenProgress(next));
    store();
    applyState(next);
    return true;
  }

  function sync(keepalive = false) {
    if (request) return request;
    capture();
    if (timer) clearTimeout(timer);
    timer = 0;
    if (!flight && (!seeded || pending.size)) {
      flight = {device,sequence:++sequence,seed,changes:[...pending.values()]};
      seed = {};
      pending = new Map();
      store();
    }
    const batch = flight;
    const body = batch ? JSON.stringify(batch) : undefined;
    request = fetch(endpoint,{
      method:batch ? 'POST' : 'GET',
      headers:batch ? {'Content-Type':'application/json'} : undefined,
      body,
      keepalive:keepalive && (!body || new Blob([body]).size < 60_000),
      cache:'no-store',
      signal:AbortSignal.timeout(12_000)
    }).then(async response => {
      if (response.status === 401 && onAuthRequired &&
        (await response.json().catch(() => null))?.code === 'chokai-sign-in') {
        onAuthRequired();
        return;
      }
      if (!response.ok) throw new Error('progress-' + response.status);
      const data = await response.json();
      if (!data.records || typeof data.records !== 'object') throw new Error('invalid-progress');
      if (batch) { flight = null; seeded = true; }
      remote = data.records;
      retryDelay = 2500;
      lastSuccess = Date.now();
      store();
      applyRemote();
      showStatus(pending.size ? 'Đang lưu tiến độ…' : 'Đã đồng bộ');
    }).catch(() => {
      showStatus('Đã lưu trên máy · đang chờ đồng bộ');
      if (flight || pending.size) {
        schedule(retryDelay);
        retryDelay = Math.min(retryDelay * 2,30_000);
      }
    }).finally(() => {
      request = null;
      if (!flight && pending.size) schedule();
    });
    return request;
  }

  const refresh = () => { if (Date.now() - lastSuccess > 1500 || pending.size || flight) sync(); };
  window.addEventListener('online',refresh);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',() => {
    if (document.visibilityState === 'hidden') { if (pending.size || flight) sync(true); }
    else refresh();
  });
  window.addEventListener('pagehide',() => { if (pending.size || flight) sync(true); });

  return {capture,sync,applyRemote};
}
