import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_COLLARS,
  createAnnotation,
  exportLegacyApisCsv,
  exportModernCsv,
  formatLegacyTimestamp,
  getLatestByCollar
} from '../js/core.js';

test('formatLegacyTimestamp matches Embrapa Apis.csv format (UTC-4 Campo Grande)', () => {
  // 2018-07-04 09:04:21 GMT-04:00 => 2018-07-04T13:04:21.000Z
  const date = new Date('2018-07-04T13:04:21.000Z');
  const formatted = formatLegacyTimestamp(date, 240);
  assert.equal(formatted, '2018-07-04 09:04:21 GMT-04:00-0400');
});

test('exportLegacyApisCsv produces semicolon-delimited rows compatible with legacy pipeline', () => {
  const date = new Date('2018-07-04T13:04:21.000Z');
  const rec = createAnnotation({
    seq: 1,
    collar: DEFAULT_COLLARS[0],
    behavior: 'Em pé (parado)',
    now: date,
    gps: { lat: -20.4435782, lon: -54.7229311 },
    tzOffsetMinutes: 240
  });

  const csv = exportLegacyApisCsv([rec]);
  assert.equal(
    csv,
    `Colar 01;-20.4435782;-54.7229311;${date.getTime()};2018-07-04 09:04:21 GMT-04:00-0400;Azul;Em pé (parado)\n`
  );
});

test('exportLegacyApisCsv defaults missing GPS (Eco mode) to 0;0', () => {
  const date = new Date('2026-12-13T19:00:00.000Z');
  const rec = createAnnotation({
    seq: 2,
    collar: DEFAULT_COLLARS[3],
    behavior: 'Comendo/Procurando',
    now: date,
    gps: null,
    tzOffsetMinutes: 240
  });

  const csv = exportLegacyApisCsv([rec]);
  assert.match(csv, /^Colar 04;0;0;\d+;2026-12-13 15:00:00 GMT-04:00-0400;Roxo;Comendo\/Procurando\n$/);
});

test('exportModernCsv includes ISO-8601 header and escapes special characters', () => {
  const date = new Date('2026-12-13T19:00:00.000Z');
  const rec = createAnnotation({
    seq: 1,
    collar: DEFAULT_COLLARS[1],
    behavior: 'Andando, alerta',
    now: date,
    gps: null,
    tzOffsetMinutes: 240
  });

  const csv = exportModernCsv([rec]);
  const lines = csv.trim().split('\n');
  assert.equal(lines[0], 'seq,iso_timestamp,epoch_ms,collar_id,collar_color,behavior,lat,lon');
  assert.equal(
    lines[1],
    `1,2026-12-13T19:00:00.000Z,${date.getTime()},Colar 02,Verde,"Andando, alerta",,`
  );
});

test('getLatestByCollar returns the most recent annotation per collar', () => {
  const r1 = createAnnotation({ seq: 1, collar: DEFAULT_COLLARS[0], behavior: 'Andando', now: new Date(1000) });
  const r2 = createAnnotation({ seq: 2, collar: DEFAULT_COLLARS[0], behavior: 'Deitado (parado)', now: new Date(2000) });
  const r3 = createAnnotation({ seq: 3, collar: DEFAULT_COLLARS[1], behavior: 'Ruminando (Em pé)', now: new Date(3000) });

  const latest = getLatestByCollar([r1, r2, r3]);
  assert.equal(latest.get('Colar 01').behavior, 'Deitado (parado)');
  assert.equal(latest.get('Colar 02').behavior, 'Ruminando (Em pé)');
});
