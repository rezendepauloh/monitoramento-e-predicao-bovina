/**
 * Lógica pura do coletor Apis (sem dependências de DOM) para facilitar testes unitários.
 */

export const APP_VERSION = '1.0.0';

export const DEFAULT_COLLARS = Object.freeze([
  { id: 'Colar 01', code: '01', color: 'Azul',       swatch: '#2563eb', textOnSwatch: '#ffffff' },
  { id: 'Colar 02', code: '02', color: 'Verde',      swatch: '#16a34a', textOnSwatch: '#ffffff' },
  { id: 'Colar 03', code: '03', color: 'Amarelo',    swatch: '#eab308', textOnSwatch: '#111111' },
  { id: 'Colar 04', code: '04', color: 'Roxo',       swatch: '#9333ea', textOnSwatch: '#ffffff' },
  { id: 'Colar 05', code: '05', color: 'Marrom',     swatch: '#854d0e', textOnSwatch: '#ffffff' },
  { id: 'Colar 06', code: '06', color: 'Laranja',    swatch: '#ea580c', textOnSwatch: '#ffffff' },
  { id: 'Colar 07', code: '07', color: 'Branco',     swatch: '#f8fafc', textOnSwatch: '#111111' },
  { id: 'Colar 08', code: '08', color: 'VerdeFolha', swatch: '#65a30d', textOnSwatch: '#111111' }
]);

export const DEFAULT_BEHAVIORS = Object.freeze([
  'Andando',
  'Comendo/Procurando',
  'Deitado (parado)',
  'Em pé (parado)',
  'Ruminando (Deitado)',
  'Ruminando (Em pé)'
]);

export const CALIBRATION_LABEL = 'Calibração';

export function createDefaultConfig() {
  return {
    experimentName: 'Experimento_Embrapa',
    collarCount: 8,
    behaviors: [...DEFAULT_BEHAVIORS],
    haptics: true,
    reminderMinutes: 0, // 0 = desligado (máxima economia de bateria)
    keepAwake: false    // Wake Lock desligado por padrão para poupar tela
  };
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Formata timestamp no padrão exato do Apis Android legado:
 * `yyyy-MM-dd HH:mm:ss GMT-04:00-0400`
 *
 * @param {Date} date
 * @param {number} [tzOffsetMinutes] Offset em minutos no formato de Date.prototype.getTimezoneOffset()
 */
export function formatLegacyTimestamp(date, tzOffsetMinutes = date.getTimezoneOffset()) {
  // Calcula componentes no fuso especificado usando deslocamento em UTC
  const localMs = date.getTime() - tzOffsetMinutes * 60_000;
  const shifted = new Date(localMs);

  const yyyy = shifted.getUTCFullYear();
  const mm = pad2(shifted.getUTCMonth() + 1);
  const dd = pad2(shifted.getUTCDate());
  const hh = pad2(shifted.getUTCHours());
  const mi = pad2(shifted.getUTCMinutes());
  const ss = pad2(shifted.getUTCSeconds());

  // getTimezoneOffset() retorna positivo a oeste de UTC (ex.: Campo Grande UTC-4 => +240)
  const sign = tzOffsetMinutes > 0 ? '-' : '+';
  const absMin = Math.abs(tzOffsetMinutes);
  const offH = pad2(Math.floor(absMin / 60));
  const offM = pad2(absMin % 60);

  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss} GMT${sign}${offH}:${offM}${sign}${offH}${offM}`;
}

/**
 * Cria um registro de anotação estruturado.
 */
export function createAnnotation({
  seq,
  collar,
  behavior,
  now = new Date(),
  gps = null,
  tzOffsetMinutes
}) {
  const epochMs = now.getTime();
  return {
    seq,
    collarId: collar.id,
    collarColor: collar.color,
    behavior,
    epochMs,
    isoTimestamp: now.toISOString(),
    legacyTimestamp: formatLegacyTimestamp(now, tzOffsetMinutes),
    lat: gps && Number.isFinite(gps.lat) ? Number(gps.lat.toFixed(7)) : null,
    lon: gps && Number.isFinite(gps.lon) ? Number(gps.lon.toFixed(7)) : null
  };
}

function escapeCsvField(value, delimiter = ',') {
  const str = value == null ? '' : String(value);
  if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exporta no formato legado `Apis.csv` (separador `;`, sem cabeçalho),
 * 100% compatível com o pipeline histórico do mestrado (ex.: exp_21/Apis.csv).
 */
export function exportLegacyApisCsv(records) {
  return records
    .map((r) => {
      const lat = r.lat == null ? '0' : String(r.lat);
      const lon = r.lon == null ? '0' : String(r.lon);
      return [
        r.collarId,
        lat,
        lon,
        String(r.epochMs),
        r.legacyTimestamp,
        r.collarColor,
        r.behavior
      ]
        .map((v) => String(v).replace(/;/g, ','))
        .join(';');
    })
    .join('\n') + (records.length ? '\n' : '');
}

/**
 * Exporta no formato moderno v2 (UTF-8 com cabeçalho e ISO-8601),
 * ideal para ingestão direta no novo `pipelines/preprocessing` (Polars).
 */
export function exportModernCsv(records) {
  const header = 'seq,iso_timestamp,epoch_ms,collar_id,collar_color,behavior,lat,lon';
  const rows = records.map((r) =>
    [
      r.seq,
      r.isoTimestamp,
      r.epochMs,
      r.collarId,
      r.collarColor,
      r.behavior,
      r.lat == null ? '' : r.lat,
      r.lon == null ? '' : r.lon
    ]
      .map((v) => escapeCsvField(v, ','))
      .join(',')
  );
  return [header, ...rows].join('\n') + '\n';
}

/**
 * Retorna mapa `{ collarId -> última anotação }` para exibir status rápido em cada colar.
 */
export function getLatestByCollar(records) {
  const latest = new Map();
  for (const r of records) {
    latest.set(r.collarId, r);
  }
  return latest;
}

/**
 * Formata intervalo relativo curto (ex.: "agora", "2m", "1h") sem precisar de timers rápidos.
 */
export function formatShortTime(epochMs) {
  const d = new Date(epochMs);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}
