import { BEHAVIOR_PROFILES, createCowWebglSimulator } from '/static/webgl_cow.js';

const BEHAVIOR_COLORS = {
  'Andando': '#3b82f6',
  'Comendo/Procurando': '#22c55e',
  'Deitado (parado)': '#a855f7',
  'Em pé (parado)': '#eab308',
  'Ruminando (Deitado)': '#ec4899',
  'Ruminando (Em pé)': '#f97316',
  'Bebendo água': '#06b6d4'
};

let cachedBenchmark = { runs: [], scenarios: [], methodologies: [], matrix: {} };
let activeModalRun = null;
let cmShowPercent = false;

function fmtInt(n) {
  return Number(n || 0).toLocaleString('pt-BR');
}

function fmtPct(v) {
  return `${(Number(v || 0) * 100).toFixed(1)}%`;
}

function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('pt-BR');
}

function renderBars(container, items, valueFormatter) {
  container.textContent = '';
  if (!items.length) {
    container.textContent = 'Sem dados disponíveis.';
    return;
  }
  const maxVal = Math.max(...items.map((x) => x.value), 1e-9);
  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'bar-row';

    const label = document.createElement('span');
    label.className = 'bar-label';
    label.textContent = item.label;
    label.title = item.label;

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${Math.max(2, (item.value / maxVal) * 100)}%`;
    if (item.color) fill.style.background = item.color;
    track.append(fill);

    const val = document.createElement('span');
    val.className = 'bar-val';
    val.textContent = valueFormatter(item.value);

    row.append(label, track, val);
    container.append(row);
  }
}

/* ---------- Feature #1: Modal Raio-X exclusivo de um modelo ---------- */
function renderModalConfusionMatrix(run) {
  const wrap = document.getElementById('modalConfusionMatrix');
  wrap.textContent = '';

  const table = document.createElement('table');
  table.className = 'cm-table';

  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  const corner = document.createElement('th');
  corner.textContent = 'Real \\ Pred';
  hr.append(corner);
  for (const lbl of run.labels || []) {
    const th = document.createElement('th');
    th.textContent = lbl.split(' ')[0];
    th.title = lbl;
    hr.append(th);
  }
  thead.append(hr);
  table.append(thead);

  const tbody = document.createElement('tbody');
  for (let i = 0; i < (run.labels || []).length; i++) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = run.labels[i];
    tr.append(th);
    const rowVals = (run.confusion_matrix || [])[i] || [];
    const rowSum = rowVals.reduce((a, b) => a + b, 0) || 1;
    for (let j = 0; j < rowVals.length; j++) {
      const td = document.createElement('td');
      const v = rowVals[j];
      const ratio = v / rowSum;
      td.textContent = cmShowPercent ? `${(ratio * 100).toFixed(1)}%` : fmtInt(v);
      td.title = `${fmtInt(v)} (${(ratio * 100).toFixed(1)}%)`;
      td.style.background = i === j
        ? `rgba(34, 197, 94, ${0.14 + ratio * 0.65})`
        : `rgba(239, 68, 68, ${ratio * 0.55})`;
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(tbody);
  wrap.append(table);
}

function openModelModal(run) {
  activeModalRun = run;
  document.getElementById('modalTitle').textContent =
    `${run.model} · ${run.scenario} / ${run.methodology}`;
  document.getElementById('modalSubtitle').textContent =
    `${fmtInt(run.rows)} amostras · ${run.n_groups || '—'} grupos · ${run.n_splits || 5}-fold StratifiedGroupKFold · ${run.balanced ? 'Balanceado' : 'Sem pesos'} · Avaliado em ${fmtDateTime(run.evaluated_at)}`;

  const kpis = document.getElementById('modalKpis');
  kpis.textContent = '';
  const items = [
    ['Acurácia', fmtPct(run.accuracy)],
    ['Acc. Balanceada', fmtPct(run.balanced_accuracy)],
    ['Macro F1', Number(run.macro_f1 || 0).toFixed(3)],
    ['Weighted F1', Number(run.weighted_f1 || 0).toFixed(3)],
    ['Tempo CV', `${run.elapsed_seconds}s`]
  ];
  for (const [label, value] of items) {
    const div = document.createElement('div');
    div.className = 'stat-pill';
    div.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
    kpis.append(div);
  }

  renderModalConfusionMatrix(run);

  // Métricas por classe
  const pcBody = document.getElementById('modalPerClassBody');
  pcBody.textContent = '';
  for (const lbl of run.labels || []) {
    const m = (run.per_class || {})[lbl];
    if (!m) continue;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${lbl}</strong></td>
      <td class="mono">${fmtPct(m.precision)}</td>
      <td class="mono">${fmtPct(m.recall)}</td>
      <td class="mono"><strong>${fmtPct(m.f1_score)}</strong></td>
      <td class="mono">${fmtInt(m.support)}</td>
    `;
    pcBody.append(tr);
  }

  // Acurácia por grupo (exp_XX_ColarYY) ordenada da maior para a menor
  const grpEntries = Object.entries(run.per_group_accuracy || {})
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      color: value >= 0.75 ? '#22c55e' : value >= 0.55 ? '#eab308' : '#ef4444'
    }));
  renderBars(document.getElementById('modalGroupBars'), grpEntries, fmtPct);

  // Chips de atributos usados
  const feats = run.features || [];
  document.getElementById('modalFeatCount').textContent = String(feats.length);
  const chipWrap = document.getElementById('modalFeatureChips');
  chipWrap.textContent = '';
  for (const f of feats) {
    const span = document.createElement('span');
    span.className = 'feature-chip';
    span.textContent = f;
    chipWrap.append(span);
  }

  document.getElementById('modelModal').showModal();
}

/* ---------- Feature #2: Heatmap Cenários × Metodologias ---------- */
function renderScenarioMatrix() {
  const wrap = document.getElementById('scenarioMatrix');
  wrap.textContent = '';
  const { scenarios, methodologies, matrix } = cachedBenchmark;
  if (!scenarios.length || !methodologies.length) {
    wrap.textContent = 'Rode `bovine-predict benchmark` para preencher o comparativo.';
    return;
  }

  const metricKey = document.getElementById('heatmapMetric').value;
  const table = document.createElement('table');
  table.className = 'cm-table';

  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  hr.innerHTML = '<th>Cenário \\ Metodologia</th>';
  for (const m of methodologies) {
    const th = document.createElement('th');
    th.textContent = m;
    hr.append(th);
  }
  thead.append(hr);
  table.append(thead);

  const tbody = document.createElement('tbody');
  for (const sc of scenarios) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = sc;
    tr.append(th);
    for (const m of methodologies) {
      const td = document.createElement('td');
      const cell = (matrix[sc] || {})[m];
      if (!cell) {
        td.textContent = '—';
      } else {
        const val = Number(cell[metricKey] || 0);
        td.className = 'matrix-cell';
        const formatted = metricKey === 'macro_f1' ? val.toFixed(3) : fmtPct(val);
        td.innerHTML = `<strong>${formatted}</strong><small>${cell.model}</small>`;
        const intensity = Math.max(0.08, Math.min(0.75, (val - 0.25) / 0.6));
        td.style.background = `rgba(34, 197, 94, ${intensity})`;
        td.title = `Clique para filtrar ${sc} / ${m}`;
        td.addEventListener('click', () => {
          document.getElementById('filterScenario').value = sc;
          document.getElementById('filterMethod').value = m;
          loadBenchmark();
        });
      }
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(tbody);
  wrap.append(table);
}

/* ---------- Mapa OpenStreetMap (Leaflet) + Gráficos Canvas IMU ---------- */
let gpsLeafletMap = null;
let gpsTrajectoryLayer = null;

const BEHAVIOR_ICONS = {
  'Andando': '🚶',
  'Comendo/Procurando': '🌿',
  'Bebendo água': '💧',
  'Deitado (parado)': '💤',
  'Ruminando (Deitado)': '🐄',
  'Em pé (parado)': '🧍',
  'Ruminando (Em pé)': '🌾'
};

function ensureGpsMap(container) {
  if (gpsLeafletMap) return gpsLeafletMap;
  const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap'
  });
  const satLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { maxZoom: 19, attribution: '&copy; Esri World Imagery' }
  );
  gpsLeafletMap = L.map(container, {
    center: [-20.44, -54.72],
    zoom: 15,
    layers: [osmLayer]
  });
  L.control.layers({ OpenStreetMap: osmLayer, Satélite: satLayer }, null, { position: 'topright' }).addTo(gpsLeafletMap);
  gpsTrajectoryLayer = L.layerGroup().addTo(gpsLeafletMap);
  return gpsLeafletMap;
}

function drawGpsTrajectory(points) {
  const container = document.getElementById('gpsMap');
  if (!container) return;

  const valid = points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon) && (p.lat !== 0 || p.lon !== 0));
  if (valid.length < 2) {
    if (gpsTrajectoryLayer) gpsTrajectoryLayer.clearLayers();
    if (!gpsLeafletMap) {
      container.innerHTML = '<div class="gps-map-empty">Sem coordenadas GPS válidas neste grupo.</div>';
    }
    return;
  }

  if (typeof window.L === 'undefined') {
    container.innerHTML = '<div class="gps-map-empty">Mapa OpenStreetMap indisponível offline (Leaflet não carregado).</div>';
    return;
  }

  const map = ensureGpsMap(container);
  gpsTrajectoryLayer.clearLayers();

  const latLngs = valid.map((p) => [p.lat, p.lon]);
  L.polyline(latLngs, {
    color: '#0ea5e9',
    weight: 3,
    opacity: 0.85
  }).addTo(gpsTrajectoryLayer);

  const step = Math.max(1, Math.floor(valid.length / 80));
  valid.forEach((p, idx) => {
    const isEndpoint = idx === 0 || idx === valid.length - 1;
    if (!isEndpoint && idx % step !== 0) return;

    const color = BEHAVIOR_COLORS[p.behavior] || '#22c55e';
    const emoji = BEHAVIOR_ICONS[p.behavior] || '📍';
    const timeLabel = p.timestamp ? new Date(p.timestamp).toLocaleTimeString('pt-BR') : `#${idx + 1}`;
    const spdLabel = Number.isFinite(p.speed_ms) ? `${Number(p.speed_ms).toFixed(2)} m/s` : '—';
    const popupHtml = `
      <strong>${emoji} ${p.behavior || 'Sem rótulo'}</strong><br>
      Horário: ${timeLabel}<br>
      Velocidade: ${spdLabel}<br>
      Coord: ${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}
    `;

    if (isEndpoint) {
      const tag = idx === 0 ? 'I' : 'F';
      const bg = idx === 0 ? '#16a34a' : '#dc2626';
      const icon = L.divIcon({
        className: '',
        html: `<div class="endpoint-pin" style="width:24px;height:24px;background:${bg};">${tag}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
      L.marker([p.lat, p.lon], { icon })
        .bindPopup(`<strong>${idx === 0 ? 'Início do trajeto' : 'Fim do trajeto'}</strong><br>${popupHtml}`)
        .addTo(gpsTrajectoryLayer);
    } else {
      const icon = L.divIcon({
        className: '',
        html: `<div class="behavior-pin" style="width:22px;height:22px;background:${color};">${emoji}</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11]
      });
      L.marker([p.lat, p.lon], { icon }).bindPopup(popupHtml).addTo(gpsTrajectoryLayer);
    }
  });

  map.fitBounds(L.latLngBounds(latLngs), { padding: [24, 24], maxZoom: 18 });
  setTimeout(() => map.invalidateSize(), 50);
}

function drawImuSeries(points) {
  const canvas = document.getElementById('imuCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const valid = points.filter((p) => Number.isFinite(p.acc_mag) || Number.isFinite(p.odba));
  if (valid.length < 2) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui';
    ctx.fillText('Sem sinais de IMU neste grupo (experimento somente GPS).', 20, 40);
    return;
  }

  const pad = 28;
  const drawLine = (key, color, yMin, yMax) => {
    const span = Math.max(yMax - yMin, 1e-6);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    let started = false;
    valid.forEach((p, i) => {
      const val = p[key];
      if (!Number.isFinite(val)) return;
      const x = pad + (i / (valid.length - 1)) * (w - pad * 2);
      const y = h - pad - ((val - yMin) / span) * (h - pad * 2);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  const accVals = valid.map((p) => p.acc_mag).filter(Number.isFinite);
  const odbaVals = valid.map((p) => p.odba).filter(Number.isFinite);
  if (accVals.length) drawLine('acc_mag', '#3b82f6', Math.min(...accVals), Math.max(...accVals));
  if (odbaVals.length) drawLine('odba', '#22c55e', Math.min(...odbaVals), Math.max(...odbaVals));

  ctx.font = '12px monospace';
  ctx.fillStyle = '#3b82f6';
  ctx.fillText('■ acc_mag', 12, 18);
  ctx.fillStyle = '#22c55e';
  ctx.fillText('■ odba', 100, 18);
}

function renderLegend() {
  const el = document.getElementById('behaviorLegend');
  el.textContent = '';
  for (const [name, color] of Object.entries(BEHAVIOR_COLORS)) {
    const item = document.createElement('span');
    item.className = 'legend-item';
    const dot = document.createElement('span');
    dot.className = 'legend-dot';
    dot.style.background = color;
    item.append(dot, document.createTextNode(name));
    el.append(item);
  }
}

/* ---------- Carregadores da API ---------- */
async function loadOverview() {
  const res = await fetch('/api/overview');
  const data = await res.json();

  if (data.version) {
    document.getElementById('versionPill').textContent = `v${data.version}`;
  }
  document.getElementById('kpiRows').textContent = fmtInt(data.preprocessing.total_aligned_rows);
  document.getElementById('kpiDatasets').textContent = `${data.preprocessing.datasets_count} datasets Parquet`;
  document.getElementById('kpiGroups').textContent = fmtInt(data.preprocessing.total_groups);

  const best = data.benchmark.best_run;
  const bestAcc = data.benchmark.best_by_accuracy || best;
  if (best) {
    document.getElementById('kpiAcc').textContent = fmtPct(bestAcc.accuracy);
    document.getElementById('kpiBestModel').textContent = `${bestAcc.scenario} · ${bestAcc.methodology} · ${bestAcc.model}`;
    document.getElementById('kpiF1').textContent = best.macro_f1.toFixed(3);
    document.getElementById('kpiBalAcc').textContent = `Acurácia balanceada: ${fmtPct(best.balanced_accuracy)}`;

    // Feature #3: Preenche comparativo 2019 vs Novo
    const base2019 = data.dissertation_baseline?.mean_accuracy || 0.48;
    const gainPts = ((bestAcc.accuracy - base2019) * 100).toFixed(1);
    document.getElementById('cmpAcc').textContent = fmtPct(bestAcc.accuracy);
    document.getElementById('cmpAccDelta').textContent = `+${gainPts} p.p. sobre a média de 2019`;
    document.getElementById('cmpTime').textContent = `${bestAcc.elapsed_seconds}s`;
    document.getElementById('cmpGroups').textContent = `${data.preprocessing.total_groups} grupos`;
  }

  document.getElementById('modelBadge').textContent = data.saved_model
    ? `Modelo salvo: ${data.saved_model.model_name}`
    : 'Modo visualização';

  const behItems = Object.entries(data.preprocessing.behavior_counts || {}).map(([label, value]) => ({
    label,
    value,
    color: BEHAVIOR_COLORS[label]
  }));
  renderBars(document.getElementById('behaviorBars'), behItems, fmtInt);

  const featItems = (data.feature_importances || []).slice(0, 10).map((f) => ({
    label: f.feature,
    value: f.importance
  }));
  renderBars(document.getElementById('featureBars'), featItems, (v) => v.toFixed(4));

  // Feature #5: Tabela de cobertura dos 21 experimentos
  cachedAlignments = data.preprocessing.alignments || [];
  paginationState.coverage.page = 1;
  renderCoverageTable();
}

let cachedAlignments = [];
const paginationState = {
  benchmark: { page: 1, pageSize: 10 },
  coverage: { page: 1, pageSize: 10 }
};

function getPageSlice(items, state) {
  const total = items.length;
  if (state.pageSize === 'all') {
    return {
      pageItems: items,
      total,
      page: 1,
      totalPages: 1,
      start: total ? 1 : 0,
      end: total
    };
  }
  const size = Math.max(1, Number(state.pageSize) || 10);
  const totalPages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, state.page), totalPages);
  state.page = page;
  const startIdx = (page - 1) * size;
  const endIdx = Math.min(startIdx + size, total);
  return {
    pageItems: items.slice(startIdx, endIdx),
    total,
    page,
    totalPages,
    start: total ? startIdx + 1 : 0,
    end: endIdx
  };
}

function getVisiblePages(current, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(totalPages - 1, current + 1);
  if (left > 2) pages.push('...');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push('...');
  pages.push(totalPages);
  return pages;
}

function renderPaginationBar(container, meta, onPageChange) {
  container.textContent = '';

  const info = document.createElement('span');
  info.className = 'pagination-info';
  info.textContent = meta.total === 0
    ? 'Nenhum registro encontrado'
    : `Exibindo ${fmtInt(meta.start)}–${fmtInt(meta.end)} de ${fmtInt(meta.total)} registro(s)`;
  container.append(info);

  if (meta.totalPages <= 1) return;

  const controls = document.createElement('div');
  controls.className = 'pagination-controls';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'page-btn';
  prevBtn.textContent = '‹ Anterior';
  prevBtn.disabled = meta.page <= 1;
  prevBtn.addEventListener('click', () => onPageChange(meta.page - 1));
  controls.append(prevBtn);

  for (const item of getVisiblePages(meta.page, meta.totalPages)) {
    if (item === '...') {
      const span = document.createElement('span');
      span.className = 'page-ellipsis';
      span.textContent = '…';
      controls.append(span);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `page-btn${item === meta.page ? ' active' : ''}`;
      btn.textContent = String(item);
      if (item === meta.page) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => onPageChange(item));
      controls.append(btn);
    }
  }

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'page-btn';
  nextBtn.textContent = 'Próxima ›';
  nextBtn.disabled = meta.page >= meta.totalPages;
  nextBtn.addEventListener('click', () => onPageChange(meta.page + 1));
  controls.append(nextBtn);

  container.append(controls);
}

function renderCoverageTable() {
  const covBody = document.getElementById('coverageBody');
  covBody.textContent = '';
  const meta = getPageSlice(cachedAlignments, paginationState.coverage);

  for (const a of meta.pageItems) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${a.experiment_id}</strong></td>
      <td>${a.collar_id}</td>
      <td class="mono">${fmtInt(a.raw_sensor_rows)}</td>
      <td class="mono">${fmtInt(a.apis_rows)}</td>
      <td class="mono"><strong>${fmtInt(a.aligned_rows)}</strong></td>
      <td class="mono">${a.time_mode}</td>
    `;
    covBody.append(tr);
  }

  renderPaginationBar(
    document.getElementById('coveragePagination'),
    meta,
    (nextPage) => {
      paginationState.coverage.page = nextPage;
      renderCoverageTable();
    }
  );
}

function renderBenchmarkTable() {
  const runs = cachedBenchmark?.runs || [];
  const tbody = document.getElementById('benchmarkBody');
  tbody.textContent = '';
  const meta = getPageSlice(runs, paginationState.benchmark);

  for (const run of meta.pageItems) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${run.scenario}</td>
      <td>${run.methodology}</td>
      <td><strong>${run.model}</strong></td>
      <td class="mono">${fmtPct(run.accuracy)}</td>
      <td class="mono">${fmtPct(run.balanced_accuracy)}</td>
      <td class="mono"><strong>${Number(run.macro_f1 || 0).toFixed(3)}</strong></td>
      <td class="mono">${run.elapsed_seconds}s</td>
      <td><button type="button" class="btn-inspect">Raio-X</button></td>
    `;
    tr.querySelector('.btn-inspect').addEventListener('click', (e) => {
      e.stopPropagation();
      openModelModal(run);
    });
    tr.addEventListener('click', () => openModelModal(run));
    tbody.append(tr);
  }

  renderPaginationBar(
    document.getElementById('benchmarkPagination'),
    meta,
    (nextPage) => {
      paginationState.benchmark.page = nextPage;
      renderBenchmarkTable();
    }
  );
}

async function loadBenchmark() {
  const scen = document.getElementById('filterScenario').value;
  const meth = document.getElementById('filterMethod').value;
  const params = new URLSearchParams();
  if (scen) params.set('scenario', scen);
  if (meth) params.set('methodology', meth);

  const res = await fetch(`/api/benchmark?${params}`);
  const data = await res.json();
  cachedBenchmark = data;
  paginationState.benchmark.page = 1;

  const fScen = document.getElementById('filterScenario');
  if (fScen.options.length === 1) {
    for (const s of data.scenarios) fScen.add(new Option(s, s));
  }
  const fMeth = document.getElementById('filterMethod');
  if (fMeth.options.length === 1) {
    for (const m of data.methodologies) fMeth.add(new Option(m, m));
  }

  renderScenarioMatrix();

  document.getElementById('benchmarkSubtitle').textContent =
    `Exibindo ${data.runs.length} modelo(s). Clique em "Raio-X" para abrir o painel dedicado daquele modelo.`;

  renderBenchmarkTable();
}

async function loadGroups() {
  const res = await fetch('/api/groups');
  if (!res.ok) return;
  const data = await res.json();
  const sel = document.getElementById('groupSelect');
  sel.textContent = '';
  for (const g of data.groups) {
    sel.add(new Option(`${g.group_id} (${fmtInt(g.rows)} pts)`, g.group_id));
  }
  if (data.groups.length > 0) {
    await loadSeries(data.groups[0].group_id);
  }
}

async function loadSeries(groupId) {
  const res = await fetch(`/api/series?group_id=${encodeURIComponent(groupId)}`);
  if (!res.ok) return;
  const data = await res.json();
  document.getElementById('seriesMeta').textContent =
    `${data.group_id} · ${fmtInt(data.returned_rows)} de ${fmtInt(data.total_rows)} amostras (${data.source})`;

  // Feature #4: Estatísticas do animal + barra empilhada de comportamentos
  const st = data.stats || {};
  document.getElementById('statDist').textContent = `${fmtInt(Math.round(st.total_distance_m || 0))} m`;
  document.getElementById('statMeanSpd').textContent = `${Number(st.mean_speed_mps || 0).toFixed(2)} m/s`;
  document.getElementById('statMaxSpd').textContent = `${Number(st.max_speed_mps || 0).toFixed(2)} m/s`;
  document.getElementById('statFmt').textContent = st.source_format || '—';

  const bar = document.getElementById('animalBehaviorBar');
  bar.textContent = '';
  for (const b of st.behavior_breakdown || []) {
    const seg = document.createElement('div');
    seg.className = 'stacked-seg';
    seg.style.width = `${(b.pct * 100).toFixed(2)}%`;
    seg.style.background = BEHAVIOR_COLORS[b.behavior] || '#64748b';
    seg.title = `${b.behavior}: ${(b.pct * 100).toFixed(1)}% (${fmtInt(b.count)} amostras)`;
    bar.append(seg);
  }

  drawGpsTrajectory(data.points);
  drawImuSeries(data.points);
}

/* ---------- Fallback light-dismiss para navegadores sem <dialog closedby> ---------- */
function installClosedByFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const modal = document.getElementById('modelModal');
  const outside = (e) => {
    const r = modal.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  modal.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
  modal.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) modal.close(); });
}

document.getElementById('filterScenario').addEventListener('change', loadBenchmark);
document.getElementById('filterMethod').addEventListener('change', loadBenchmark);
document.getElementById('benchmarkPageSize').addEventListener('change', (e) => {
  paginationState.benchmark.pageSize = e.target.value;
  paginationState.benchmark.page = 1;
  renderBenchmarkTable();
});
document.getElementById('coveragePageSize').addEventListener('change', (e) => {
  paginationState.coverage.pageSize = e.target.value;
  paginationState.coverage.page = 1;
  renderCoverageTable();
});
document.getElementById('heatmapMetric').addEventListener('change', renderScenarioMatrix);
document.getElementById('groupSelect').addEventListener('change', (e) => loadSeries(e.target.value));
document.getElementById('closeModelModalBtn').addEventListener('click', () => {
  document.getElementById('modelModal').close();
});
document.getElementById('toggleCmModeBtn').addEventListener('click', (e) => {
  cmShowPercent = !cmShowPercent;
  e.target.textContent = cmShowPercent ? 'Mostrar contagens' : 'Mostrar em %';
  if (activeModalRun) renderModalConfusionMatrix(activeModalRun);
});
document.getElementById('downloadModelJsonBtn').addEventListener('click', () => {
  if (!activeModalRun) return;
  const blob = new Blob([JSON.stringify(activeModalRun, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `modelo_${activeModalRun.scenario}_${activeModalRun.methodology}_${activeModalRun.model}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------- Navegação por Abas + Simulador WebGL2 ---------- */
let cowSimulator = null;
let cowSimulatorAttempted = false;

function updateSimBehaviorMeta(behavior) {
  const profile = BEHAVIOR_PROFILES[behavior];
  if (!profile) return;
  const color = BEHAVIOR_COLORS[behavior] || '#22c55e';
  document.getElementById('simActiveBadge').textContent = behavior;
  document.getElementById('simBehaviorTitle').textContent = behavior;
  document.getElementById('simBehaviorDesc').textContent = profile.desc;
  document.getElementById('simValOdba').textContent = profile.odbaLabel;
  document.getElementById('simValPitch').textContent = profile.pitchLabel;
  document.getElementById('simValGyro').textContent = profile.gyroLabel;
  document.getElementById('simValSpeed').textContent = profile.speedLabel;

  for (const id of ['simMeterOdba', 'simMeterPitch', 'simMeterGyro', 'simMeterSpeed']) {
    document.getElementById(id).style.background = color;
  }
  for (const btn of document.querySelectorAll('#simBehaviorButtons .sim-pill')) {
    btn.classList.toggle('active', btn.dataset.behavior === behavior);
  }
}

function updateSimTelemetryMeters(_behavior, pose) {
  const clampPct = (v) => `${Math.max(3, Math.min(100, Math.round(v * 100)))}%`;
  document.getElementById('simMeterOdba').style.width = clampPct(pose.odbaNorm);
  document.getElementById('simMeterPitch').style.width = clampPct(pose.pitchNorm);
  document.getElementById('simMeterGyro').style.width = clampPct(pose.gyroNorm);
  document.getElementById('simMeterSpeed').style.width = clampPct(pose.speedNorm);
}

function ensureCowSimulator() {
  if (cowSimulatorAttempted) return cowSimulator;
  cowSimulatorAttempted = true;

  const canvas = document.getElementById('cowWebglCanvas');
  const fallback = document.getElementById('simWebglFallback');
  try {
    cowSimulator = createCowWebglSimulator(canvas, { onTelemetry: updateSimTelemetryMeters });
  } catch (err) {
    console.warn('WebGL2 init failed:', err);
    cowSimulator = null;
  }

  if (!cowSimulator) {
    fallback.hidden = false;
  } else {
    fallback.hidden = true;
  }
  updateSimBehaviorMeta('Andando');
  return cowSimulator;
}

function switchTopTab(tabName) {
  const isAbout = tabName === 'about';
  const btnDash = document.getElementById('tabBtnDashboard');
  const btnAbout = document.getElementById('tabBtnAbout');
  const panelDash = document.getElementById('panelDashboard');
  const panelAbout = document.getElementById('panelAbout');

  btnDash.classList.toggle('active', !isAbout);
  btnDash.setAttribute('aria-selected', String(!isAbout));
  btnAbout.classList.toggle('active', isAbout);
  btnAbout.setAttribute('aria-selected', String(isAbout));

  panelDash.hidden = isAbout;
  panelAbout.hidden = !isAbout;

  if (isAbout) {
    const sim = ensureCowSimulator();
    if (sim) sim.setActive(true);
  } else {
    if (cowSimulator) cowSimulator.setActive(false);
    if (gpsLeafletMap) setTimeout(() => gpsLeafletMap.invalidateSize(), 60);
  }
}

document.getElementById('tabBtnDashboard').addEventListener('click', () => switchTopTab('dashboard'));
document.getElementById('tabBtnAbout').addEventListener('click', () => switchTopTab('about'));

document.getElementById('simBehaviorButtons').addEventListener('click', (e) => {
  const btn = e.target.closest('.sim-pill');
  if (!btn) return;
  const behavior = btn.dataset.behavior;
  updateSimBehaviorMeta(behavior);
  if (cowSimulator) cowSimulator.setBehavior(behavior);
});

document.getElementById('simPlayPauseBtn').addEventListener('click', (e) => {
  if (!cowSimulator) return;
  const nowPaused = cowSimulator.setPaused(!cowSimulator.isPaused());
  e.target.textContent = nowPaused ? '▶ Retomar' : '⏸ Pausar';
});

document.getElementById('simResetCamBtn').addEventListener('click', () => {
  if (cowSimulator) cowSimulator.resetCamera();
});

installClosedByFallback();
renderLegend();
await Promise.all([loadOverview(), loadBenchmark(), loadGroups()]);
