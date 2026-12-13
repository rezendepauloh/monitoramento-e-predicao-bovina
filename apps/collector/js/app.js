import {
  CALIBRATION_LABEL,
  DEFAULT_BEHAVIORS,
  DEFAULT_COLLARS,
  createAnnotation,
  createDefaultConfig,
  exportLegacyApisCsv,
  exportModernCsv,
  formatShortTime,
  getLatestByCollar
} from './core.js';

const STORAGE_CONFIG_KEY = 'apis-collector-config-v1';
const STORAGE_RECORDS_KEY = 'apis-collector-records-v1';
const STORAGE_THEME_KEY = 'apis-color-scheme';

const state = {
  config: loadConfig(),
  records: loadRecords(),
  selectedCollar: null,
  lastGps: null,
  wakeLock: null,
  reminderTimerId: null
};

const els = {
  meta: document.getElementById('experimentMeta'),
  recordCount: document.getElementById('recordCount'),
  gpsStatus: document.getElementById('gpsStatus'),
  wakeStatus: document.getElementById('wakeStatus'),
  reminderStatus: document.getElementById('reminderStatus'),
  oneShotGpsBtn: document.getElementById('oneShotGpsBtn'),
  reminderBanner: document.getElementById('reminderBanner'),
  dismissReminderBtn: document.getElementById('dismissReminderBtn'),

  collarPanel: document.getElementById('collarPanel'),
  collarGrid: document.getElementById('collarGrid'),
  behaviorPanel: document.getElementById('behaviorPanel'),
  selectedCollarBar: document.getElementById('selectedCollarBar'),
  selectedCollarName: document.getElementById('selectedCollarName'),
  selectedCollarColor: document.getElementById('selectedCollarColor'),
  backToCollarsBtn: document.getElementById('backToCollarsBtn'),
  behaviorGrid: document.getElementById('behaviorGrid'),
  calibrationBtn: document.getElementById('calibrationBtn'),

  lastActionText: document.getElementById('lastActionText'),
  undoBtn: document.getElementById('undoBtn'),

  openHistoryBtn: document.getElementById('openHistoryBtn'),
  historyDialog: document.getElementById('historyDialog'),
  closeHistoryBtn: document.getElementById('closeHistoryBtn'),
  doneHistoryBtn: document.getElementById('doneHistoryBtn'),
  historyList: document.getElementById('historyList'),
  exportLegacyBtn: document.getElementById('exportLegacyBtn'),
  exportModernBtn: document.getElementById('exportModernBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  askClearBtn: document.getElementById('askClearBtn'),

  openSettingsBtn: document.getElementById('openSettingsBtn'),
  settingsDialog: document.getElementById('settingsDialog'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  settingsForm: document.getElementById('settingsForm'),
  experimentNameInput: document.getElementById('experimentNameInput'),
  collarCountInput: document.getElementById('collarCountInput'),
  reminderSelect: document.getElementById('reminderSelect'),
  hapticsCheck: document.getElementById('hapticsCheck'),
  wakeLockCheck: document.getElementById('wakeLockCheck'),
  behaviorInputs: document.getElementById('behaviorInputs'),
  resetDefaultsBtn: document.getElementById('resetDefaultsBtn'),

  confirmClearDialog: document.getElementById('confirmClearDialog')
};

function loadConfig() {
  const base = createDefaultConfig();
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      collarCount: Math.min(8, Math.max(1, Number(parsed.collarCount) || 8)),
      behaviors: Array.isArray(parsed.behaviors) && parsed.behaviors.length > 0
        ? parsed.behaviors.slice(0, 6)
        : base.behaviors
    };
  } catch {
    return base;
  }
}

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(state.config));
  } catch {}
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(state.records));
  } catch {}
}

function applyColorScheme(value) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (value === 'dark' || value === 'light') {
    meta.content = value;
    try { localStorage.setItem(STORAGE_THEME_KEY, value); } catch {}
  } else {
    meta.content = 'light dark';
    try { localStorage.removeItem(STORAGE_THEME_KEY); } catch {}
  }
}

function getStoredColorScheme() {
  try {
    const v = localStorage.getItem(STORAGE_THEME_KEY);
    return v === 'dark' || v === 'light' ? v : 'system';
  } catch {
    return 'system';
  }
}

function vibrate(pattern) {
  if (state.config.haptics && typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern);
  }
}

function updateHeaderMeta() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  els.meta.textContent = `${state.config.experimentName} · ${hh}:${mm}`;
  els.recordCount.textContent = String(state.records.length);

  els.wakeStatus.hidden = !state.config.keepAwake;
  if (state.config.reminderMinutes > 0) {
    els.reminderStatus.textContent = `· Alerta: ${state.config.reminderMinutes}m`;
    els.reminderStatus.hidden = false;
  } else {
    els.reminderStatus.hidden = true;
  }
}

function renderCollars() {
  const latestMap = getLatestByCollar(state.records);
  const activeCollars = DEFAULT_COLLARS.slice(0, state.config.collarCount);
  els.collarGrid.textContent = '';

  for (const collar of activeCollars) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'collar-card';
    btn.style.setProperty('--swatch', collar.swatch);
    btn.style.setProperty('--swatch-text', collar.textOnSwatch);

    const last = latestMap.get(collar.id);

    const top = document.createElement('div');
    top.className = 'collar-top';

    const name = document.createElement('span');
    name.className = 'collar-name';
    name.textContent = collar.id;

    const colorTag = document.createElement('span');
    colorTag.className = 'collar-color-tag';
    colorTag.textContent = collar.color;

    top.append(name, colorTag);

    const lastEl = document.createElement('div');
    lastEl.className = 'collar-last';
    lastEl.textContent = last
      ? `${last.behavior} · ${formatShortTime(last.epochMs)}`
      : 'Sem registro ainda';

    btn.append(top, lastEl);
    btn.addEventListener('click', () => selectCollar(collar));
    els.collarGrid.append(btn);
  }
}

function renderBehaviors() {
  els.behaviorGrid.textContent = '';
  for (const behavior of state.config.behaviors) {
    const label = behavior.trim();
    if (!label) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'behavior-btn';
    btn.textContent = label;
    btn.addEventListener('click', () => recordBehavior(label));
    els.behaviorGrid.append(btn);
  }
}

function renderLastAction() {
  const last = state.records[state.records.length - 1];
  if (!last) {
    els.lastActionText.textContent = 'Nenhuma anotação registrada nesta sessão.';
    els.undoBtn.disabled = true;
    return;
  }

  els.lastActionText.textContent = '';
  const strong = document.createElement('strong');
  strong.textContent = `${last.collarId}: ${last.behavior} `;
  const small = document.createElement('small');
  small.textContent = `(${formatShortTime(last.epochMs)})`;
  els.lastActionText.append(strong, small);
  els.undoBtn.disabled = false;
}

function selectCollar(collar) {
  state.selectedCollar = collar;
  els.selectedCollarBar.style.setProperty('--swatch', collar.swatch);
  els.selectedCollarName.textContent = collar.id;
  els.selectedCollarColor.textContent = collar.color;
  els.collarPanel.hidden = true;
  els.behaviorPanel.hidden = false;
  vibrate(15);
}

function returnToCollars() {
  state.selectedCollar = null;
  els.behaviorPanel.hidden = true;
  els.collarPanel.hidden = false;
}

function recordBehavior(behavior) {
  if (!state.selectedCollar) return;
  const nextSeq = (state.records[state.records.length - 1]?.seq ?? 0) + 1;
  const entry = createAnnotation({
    seq: nextSeq,
    collar: state.selectedCollar,
    behavior,
    now: new Date(),
    gps: state.lastGps
  });

  state.records.push(entry);
  saveRecords();
  vibrate([25, 30, 25]);
  els.reminderBanner.hidden = true;
  scheduleReminder();

  returnToCollars();
  renderCollars();
  renderLastAction();
  updateHeaderMeta();
}

function undoLastRecord() {
  if (state.records.length === 0) return;
  state.records.pop();
  saveRecords();
  vibrate(40);
  renderCollars();
  renderLastAction();
  updateHeaderMeta();
}

/* ---------- GPS sob demanda (1 leitura única — zero watchPosition!) ---------- */
function requestOneShotGps() {
  if (!('geolocation' in navigator)) {
    els.gpsStatus.textContent = 'GPS: indisponível';
    return;
  }
  els.oneShotGpsBtn.disabled = true;
  els.gpsStatus.textContent = 'GPS: obtendo 1 fix...';

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.lastGps = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        capturedAt: Date.now()
      };
      els.gpsStatus.textContent = `GPS: ${state.lastGps.lat.toFixed(5)}, ${state.lastGps.lon.toFixed(5)} (fixo)`;
      els.oneShotGpsBtn.disabled = false;
      vibrate(20);
    },
    () => {
      els.gpsStatus.textContent = 'GPS: sem sinal / negado (Off)';
      els.oneShotGpsBtn.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
  );
}

/* ---------- Lembrete event-driven (substitui o busy-wait 100% CPU do Apis legado) ---------- */
function clearReminder() {
  if (state.reminderTimerId !== null) {
    clearTimeout(state.reminderTimerId);
    state.reminderTimerId = null;
  }
}

function scheduleReminder() {
  clearReminder();
  const mins = Number(state.config.reminderMinutes) || 0;
  if (mins <= 0 || document.hidden) return;
  state.reminderTimerId = setTimeout(() => {
    els.reminderBanner.hidden = false;
    vibrate([100, 120, 100]);
  }, mins * 60_000);
}

/* ---------- Wake Lock opcional (desligado por padrão) ---------- */
async function syncWakeLock() {
  if (!('wakeLock' in navigator)) return;
  if (!state.config.keepAwake || document.hidden) {
    if (state.wakeLock) {
      try { await state.wakeLock.release(); } catch {}
      state.wakeLock = null;
    }
    return;
  }
  if (!state.wakeLock) {
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      state.wakeLock.addEventListener('release', () => { state.wakeLock = null; });
    } catch {}
  }
}

/* ---------- Histórico e Exportação ---------- */
function renderHistory() {
  els.historyList.textContent = '';
  if (state.records.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = 'Nenhum registro nesta sessão.';
    els.historyList.append(li);
    return;
  }

  // Mostra os mais recentes primeiro
  for (let i = state.records.length - 1; i >= 0; i--) {
    const r = state.records[i];
    const li = document.createElement('li');
    li.className = 'history-item';

    const left = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${r.collarId} (${r.collarColor})`;
    const sub = document.createElement('span');
    sub.textContent = r.behavior;
    left.append(title, sub);

    const t = document.createElement('time');
    t.dateTime = r.isoTimestamp;
    t.textContent = formatShortTime(r.epochMs);

    li.append(left, t);
    els.historyList.append(li);
  }
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeSlug(name) {
  return (name || 'experimento').trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
}

/* ---------- Configurações ---------- */
function populateSettingsForm() {
  els.experimentNameInput.value = state.config.experimentName;
  els.collarCountInput.value = String(state.config.collarCount);
  els.reminderSelect.value = String(state.config.reminderMinutes);
  els.hapticsCheck.checked = Boolean(state.config.haptics);
  els.wakeLockCheck.checked = Boolean(state.config.keepAwake);

  const scheme = getStoredColorScheme();
  for (const radio of els.settingsForm.querySelectorAll('input[name="themeScheme"]')) {
    radio.checked = radio.value === scheme;
  }

  els.behaviorInputs.textContent = '';
  for (let i = 0; i < 6; i++) {
    const input = document.createElement('input');
    input.type = 'text';
    input.name = `behavior_${i}`;
    input.placeholder = `Comportamento ${i + 1}`;
    input.value = state.config.behaviors[i] ?? '';
    input.maxLength = 40;
    els.behaviorInputs.append(input);
  }
}

/* ---------- Fallback light-dismiss para navegadores sem <dialog closedby> ---------- */
function installClosedByFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

/* ---------- Eventos ---------- */
els.backToCollarsBtn.addEventListener('click', returnToCollars);
els.calibrationBtn.addEventListener('click', () => recordBehavior(CALIBRATION_LABEL));
els.undoBtn.addEventListener('click', undoLastRecord);
els.oneShotGpsBtn.addEventListener('click', requestOneShotGps);
els.dismissReminderBtn.addEventListener('click', () => {
  els.reminderBanner.hidden = true;
  scheduleReminder();
});

els.openHistoryBtn.addEventListener('click', () => {
  renderHistory();
  els.historyDialog.showModal();
});
els.closeHistoryBtn.addEventListener('click', () => els.historyDialog.close());
els.doneHistoryBtn.addEventListener('click', () => els.historyDialog.close());

els.exportLegacyBtn.addEventListener('click', () => {
  const csv = exportLegacyApisCsv(state.records);
  downloadFile(`${safeSlug(state.config.experimentName)}_Apis.csv`, csv, 'text/csv;charset=utf-8');
});
els.exportModernBtn.addEventListener('click', () => {
  const csv = exportModernCsv(state.records);
  downloadFile(`${safeSlug(state.config.experimentName)}_v2.csv`, csv, 'text/csv;charset=utf-8');
});
els.exportJsonBtn.addEventListener('click', () => {
  const payload = JSON.stringify({ config: state.config, records: state.records }, null, 2);
  downloadFile(`${safeSlug(state.config.experimentName)}.json`, payload, 'application/json');
});

els.askClearBtn.addEventListener('click', () => {
  els.confirmClearDialog.showModal();
});

els.confirmClearDialog.addEventListener('close', () => {
  const action = els.confirmClearDialog.returnValue;
  els.confirmClearDialog.returnValue = '';
  if (action === 'confirm') {
    state.records = [];
    saveRecords();
    renderCollars();
    renderLastAction();
    renderHistory();
    updateHeaderMeta();
    els.historyDialog.close();
  }
});

els.openSettingsBtn.addEventListener('click', () => {
  populateSettingsForm();
  els.settingsDialog.showModal();
});
els.closeSettingsBtn.addEventListener('click', () => els.settingsDialog.close());

els.resetDefaultsBtn.addEventListener('click', () => {
  state.config = createDefaultConfig();
  applyColorScheme('system');
  populateSettingsForm();
});

els.settingsForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(els.settingsForm);
  const behaviors = [];
  for (let i = 0; i < 6; i++) {
    const val = String(data.get(`behavior_${i}`) ?? '').trim();
    if (val) behaviors.push(val);
  }

  state.config = {
    experimentName: els.experimentNameInput.value.trim() || 'Experimento_Embrapa',
    collarCount: Number(els.collarCountInput.value) || 8,
    behaviors: behaviors.length ? behaviors : [...DEFAULT_BEHAVIORS],
    haptics: els.hapticsCheck.checked,
    reminderMinutes: Number(els.reminderSelect.value) || 0,
    keepAwake: els.wakeLockCheck.checked
  };

  applyColorScheme(String(data.get('themeScheme') || 'system'));
  saveConfig();
  renderCollars();
  renderBehaviors();
  updateHeaderMeta();
  scheduleReminder();
  syncWakeLock();
  els.settingsDialog.close();
});

// Sincroniza tema se alterado em outra aba
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_THEME_KEY) {
    document.querySelector('meta[name="color-scheme"]').content = e.newValue ?? 'light dark';
  }
});

// Pausa timers e libera Wake Lock quando o app vai para segundo plano (economia máxima!)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearReminder();
  } else {
    updateHeaderMeta();
    scheduleReminder();
  }
  syncWakeLock();
});

// Atualiza apenas o relógio HH:MM a cada 60s somente enquanto visível
setInterval(() => {
  if (!document.hidden) updateHeaderMeta();
}, 60_000);

// Registra Service Worker para funcionamento 100% offline no pasto
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Inicialização
installClosedByFallback();
renderCollars();
renderBehaviors();
renderLastAction();
updateHeaderMeta();
scheduleReminder();
syncWakeLock();
