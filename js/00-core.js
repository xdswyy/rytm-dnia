// Podstawowe narzędzia: formatowanie, daty, ikony.
'use strict';
// Podnoś razem ze stałą C w sw.js.
const VER = 8;
const $ = (s, r = document) => r.querySelector(s),
  KEY = 'rytm-dnia-1',
  MEALS = ['Śniadanie', 'Obiad', 'Kolacja', 'Przekąski'],
  DOW = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const num = (v) => {
  const n = parseFloat(
    String(v ?? '')
      .replace(/\s/g, '')
      .replace(',', '.'),
  );
  return isFinite(n) && n >= 0 ? n : 0;
};
const R = (n) => Math.round(n),
  fmt = (n) => R(n).toLocaleString('pl-PL', { useGrouping: 'always' }),
  f1 = (n) => (Math.round(n * 10) / 10).toLocaleString('pl-PL');
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const iso = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dt = (s) => new Date(s + 'T12:00'),
  add = (s, n) => {
    const d = dt(s);
    d.setDate(d.getDate() + n);
    return iso(d);
  };
const mn = (t) => {
    const [a, b] = t.split(':');
    return a * 60 + +b;
  },
  hm = (m) => {
    m = Math.max(0, Math.min(1439, m));
    return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  },
  nowM = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
const clone = (o) => JSON.parse(JSON.stringify(o));
const P = {
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  steps: 'M4 16l5-9 4 6 3-4 4 7M4 20h16',
  scale: 'M5 5h14v15H5zM8.500 9.500a5 5 0 0 1 7 0L13.500 12h-3z',
  chart: 'M5 20v-7M12 20V5M19 20v-11',
  drop: 'M12 3.5c3.500 4.200 6 7 6 10.300a6 6 0 0 1-12 0C6 10.500 8.500 7.700 12 3.500z',
  moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z',
  flag: 'M6 21V4M6 5h11l-2.500 4L17 13H6',
  next: 'M9 5l7 7-7 7',
  today:
    'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  food: 'M7 3v7a3 3 0 0 1-3-3V3M7 10v11M10 3v4a3 3 0 0 1-3 3M17 13V3c-3 1-4 4-4 7v3h4v8',
  train: 'M7 7v10M4 9v6M17 7v10M20 9v6M7 12h10',
  hist: 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
  me: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  ok: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6 6 18',
  star: 'M12 4l2.4 5 5.6.8-4 3.9.9 5.5L12 16.600l-4.900 2.600.9-5.500-4-3.900 5.600-.8z',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9v6M11 9v6M14 9v6M16.500 9v6',
  up: 'M12 19V5M6 11l6-6 6 6',
  back: 'M15 5l-7 7 7 7',
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const span = (m) => (m < 60 ? `${m} min` : `${(m / 60) | 0} h${m % 60 ? ` ${m % 60} min` : ''}`);
