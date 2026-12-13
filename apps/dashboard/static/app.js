const BEHAVIOR_COLORS = {
  'Andando': '#3b82f6',
  'Comendo/Procurando': '#22c55e',
  'Deitado (parado)': '#a855f7',
  'Em pé (parado)': '#eab308',
  'Ruminando (Deitado)': '#ec4899',
  'Ruminando (Em pé)': '#f97316',
  'Bebendo água': '#06b6d4'
};

function fmtInt(n) {
  return Number(n || 0).toLocaleString('pt-BR');
}

function fmtPct(v) {
  return `${(Number(v || 0) * 100).toFixed(1)}%`;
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

function renderConfusionMatrix(run) {
  const sec = document.getElementById('modelDetailSection');
  sec.hidden = false;
  document.getElementById('cmTitle').textContent =
    `Matriz de Confusão — ${run.scenario} / ${run.methodology} / ${run.model}`;

  const wrap = document.getElementById('confusionMatrix');
  wrap.textContent = '';

  const table = document.createElement('table');
  table.className = 'cm-table';

  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  const corner = document.createElement('th');
  corner.textContent = 'Real \\ Pred';
  hr.append(corner);
  for (const lbl of run.labels) {
    const th = document.createElement('th');
    th.textContent = lbl.split(' ')[0];
    th.title = lbl;
    hr.append(th);
  }
  thead.append(hr);
  table.append(thead);

  const tbody = document.createElement('tbody');
  for (let i = 0; i < run.labels.length; i++) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = run.labels[i];
    tr.append(th);
    const rowVals = run.confusion_matrix[i] || [];
    const rowSum = rowVals.reduce((a, b) => a + b, 0) || 1;
    for (let j = 0; j < rowVals.length; j++) {
      const td = document.createElement('td');
      const v = rowVals[j];
      const ratio = v / rowSum;
      td.textContent = fmtInt(v);
      td.title = `${(ratio * 100).toFixed(1)}%`;
      td.style.background = i === j
        ? `rgba(34, 197, 94, ${0.12 + ratio * 0.65})`
        : `rgba(239, 68, 68, ${ratio * 0.55})`;
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(tbody);
  wrap.append(table);

  // Tabela por classe
  const pcBody = document.getElementById('perClassBody');
  pcBody.textContent = '';
  for (const lbl of run.labels) {
    const m = run.per_class[lbl];
    if (!m) continue;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${lbl}</strong></td>
      <td class="mono">${fmtPct(m.precision)}</td>
      <td class="mono">${fmtPct(m.recall)}</td>
      <td class="mono">${fmtPct(m.f1_score)}</td>
      <td class="mono">${fmtInt(m.support)}</td>
    `;
    pcBody.append(tr);
  }
}

function drawGpsTrajectory(points) {
  const canvas = document.getElementById('gpsCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const valid = points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  if (valid.length < 2) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui';
    ctx.fillText('Sem coordenadas GPS válidas neste grupo.', 20, 40);
    return;
  }

  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const p of valid) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
  }
  const pad = 28;
  const spanLat = Math.max(maxLat - minLat, 1e-5);
  const spanLon = Math.max(maxLon - minLon, 1e-5);

  const toX = (lon) => pad + ((lon - minLon) / spanLon) * (w - pad * 2);
  const toY = (lat) => h - pad - ((lat - minLat) / spanLat) * (h - pad * 2);

  // Linha de conexão suave
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  valid.forEach((p, idx) => {
    const x = toX(p.lon);
    const y = toY(p.lat);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Pontos coloridos por comportamento
  for (const p of valid) {
    ctx.fillStyle = BEHAVIOR_COLORS[p.behavior] || '#22c55e';
    ctx.beginPath();
    ctx.arc(toX(p.lon), toY(p.lat), 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rótulos de coordenadas nos cantos
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px monospace';
  ctx.fillText(`Lat: ${minLat.toFixed(5)} .. ${maxLat.toFixed(5)}`, 10, 16);
  ctx.fillText(`Lon: ${minLon.toFixed(5)} .. ${maxLon.toFixed(5)}`, 10, h - 8);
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
  if (accVals.length) {
    drawLine('acc_mag', '#3b82f6', Math.min(...accVals), Math.max(...accVals));
  }
  if (odbaVals.length) {
    drawLine('odba', '#22c55e', Math.min(...odbaVals), Math.max(...odbaVals));
  }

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

async function loadOverview() {
  const res = await fetch('/api/overview');
  const data = await res.json();

  document.getElementById('kpiRows').textContent = fmtInt(data.preprocessing.total_aligned_rows);
  document.getElementById('kpiDatasets').textContent = `${data.preprocessing.datasets_count} datasets Parquet`;
  document.getElementById('kpiGroups').textContent = fmtInt(data.preprocessing.total_groups);

  const best = data.benchmark.best_run;
  if (best) {
    document.getElementById('kpiAcc').textContent = fmtPct(best.accuracy);
    document.getElementById('kpiBestModel').textContent = `${best.scenario} · ${best.methodology} · ${best.model}`;
    document.getElementById('kpiF1').textContent = best.macro_f1.toFixed(3);
    document.getElementById('kpiBalAcc').textContent = `Acurácia balanceada: ${fmtPct(best.balanced_accuracy)}`;
  }

  const badge = document.getElementById('modelBadge');
  badge.textContent = data.saved_model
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
}

async function loadBenchmark() {
  const scen = document.getElementById('filterScenario').value;
  const meth = document.getElementById('filterMethod').value;
  const params = new URLSearchParams();
  if (scen) params.set('scenario', scen);
  if (meth) params.set('methodology', meth);

  const res = await fetch(`/api/benchmark?${params}`);
  const data = await res.json();

  // Popula filtros na primeira carga
  const fScen = document.getElementById('filterScenario');
  if (fScen.options.length === 1) {
    for (const s of data.scenarios) {
      fScen.add(new Option(s, s));
    }
  }
  const fMeth = document.getElementById('filterMethod');
  if (fMeth.options.length === 1) {
    for (const m of data.methodologies) {
      fMeth.add(new Option(m, m));
    }
  }

  const tbody = document.getElementById('benchmarkBody');
  tbody.textContent = '';

  data.runs.forEach((run, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${run.scenario}</td>
      <td>${run.methodology}</td>
      <td><strong>${run.model}</strong></td>
      <td class="mono">${fmtPct(run.accuracy)}</td>
      <td class="mono">${fmtPct(run.balanced_accuracy)}</td>
      <td class="mono"><strong>${run.macro_f1.toFixed(3)}</strong></td>
      <td class="mono">${run.elapsed_seconds}s</td>
    `;
    tr.addEventListener('click', () => {
      for (const r of tbody.querySelectorAll('tr')) r.classList.remove('active');
      tr.classList.add('active');
      renderConfusionMatrix(run);
    });
    tbody.append(tr);
    if (idx === 0) {
      tr.classList.add('active');
      renderConfusionMatrix(run);
    }
  });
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
  drawGpsTrajectory(data.points);
  drawImuSeries(data.points);
}

document.getElementById('filterScenario').addEventListener('change', loadBenchmark);
document.getElementById('filterMethod').addEventListener('change', loadBenchmark);
document.getElementById('groupSelect').addEventListener('change', (e) => loadSeries(e.target.value));

renderLegend();
await Promise.all([loadOverview(), loadBenchmark(), loadGroups()]);
