// Animowane figurki ćwiczeń: pozy opisane kilkoma punktami, łokcie i kolana liczone same.
'use strict';
const LEN = { arm: 24, leg: 32.5 };
const lean = (x, y, deg, more = {}) => {
  const r = (deg * Math.PI) / 180;
  return { h: [x, y], n: [x + 46 * Math.sin(r), y - 46 * Math.cos(r)], f: [90, 146], ...more };
};
const up = (more = {}) => lean(90, 83, 0, { a: [94, 88], ...more });
const FIG = {
  squat: { eq: 'back', p: [lean(90, 83, 3, { a: [84, 42] }), lean(68, 113, 38, { a: [80, 88] })] },
  goblet: { eq: 'kb', p: [lean(90, 83, 0, { a: [104, 54] }), lean(68, 113, 28, { a: [103, 88] })] },
  airsquat: { p: [up({ a: [96, 86] }), lean(68, 113, 36, { a: [140, 74] })] },
  deadlift: { eq: 'bar', p: [lean(70, 106, 55, { a: [101, 130] }), lean(90, 83, 0, { a: [96, 88] })] },
  rdl: { eq: 'bar', p: [lean(90, 83, 0, { a: [96, 88] }), lean(72, 87, 76, { a: [104, 124] })] },
  lunge: {
    p: [
      lean(84, 86, 0, { a: [86, 90], f: [112, 146], f2: [58, 146] }),
      lean(84, 113, 4, { a: [88, 116], f: [112, 146], f2: [46, 144] }),
    ],
  },
  bulgarian: {
    eq: 'benchL',
    p: [
      lean(92, 88, 6, { a: [98, 92], f: [104, 146], f2: [46, 116] }),
      lean(84, 112, 14, { a: [98, 116], f: [104, 146], f2: [46, 116] }),
    ],
  },
  legpress: {
    eq: 'press',
    p: [
      { n: [38, 92], h: [72, 122], a: [70, 118], f: [104, 84] },
      { n: [38, 92], h: [72, 122], a: [70, 118], f: [122, 84] },
    ],
  },
  legcurl: {
    eq: 'benchP',
    ks: 1,
    p: [
      { n: [138, 104], h: [92, 106], a: [150, 126], f: [28, 108] },
      { n: [138, 104], h: [92, 106], a: [150, 126], f: [62, 76] },
    ],
  },
  thrust: {
    eq: 'benchT',
    p: [
      { n: [58, 112], h: [92, 138], a: [94, 128], f: [122, 146] },
      { n: [58, 110], h: [103, 110], a: [104, 102], f: [122, 146] },
    ],
  },
  bridge: {
    p: [
      { n: [52, 142], h: [98, 142], a: [94, 146], f: [124, 146] },
      { n: [52, 142], h: [94, 122], a: [94, 146], f: [124, 146] },
    ],
  },
  calf: { p: [up(), lean(90, 74, 0, { a: [94, 79], f: [90, 137], toe: [100, 146] })] },
  bench: {
    eq: 'benchbar',
    es: -1,
    p: [
      { n: [60, 104], h: [106, 106], a: [64, 58], f: [128, 146] },
      { n: [60, 104], h: [106, 106], a: [70, 92], f: [128, 146] },
    ],
  },
  dbbench: {
    eq: 'benchdb',
    es: -1,
    p: [
      { n: [60, 104], h: [106, 106], a: [64, 58], f: [128, 146] },
      { n: [60, 104], h: [106, 106], a: [72, 92], f: [128, 146] },
    ],
  },
  incline: {
    eq: 'inclinedb',
    es: -1,
    p: [
      { n: [66, 80], h: [98, 113], a: [82, 36], f: [128, 146] },
      { n: [66, 80], h: [98, 113], a: [86, 72], f: [128, 146] },
    ],
  },
  fly: {
    v: 'f',
    eq: 'db',
    p: [
      { a: [8, 4], f: [9, 146] },
      { a: [44, 40], f: [9, 146] },
    ],
  },
  pushup: {
    p: [
      { n: [143, 108], h: [100, 125], a: [144, 148], f: [40, 144] },
      { n: [148, 134], h: [103, 138], a: [144, 148], f: [40, 144] },
    ],
  },
  kneepush: {
    p: [
      { n: [139, 108], h: [102, 130], a: [142, 148], k: [74, 145], f: [50, 124] },
      { n: [146, 134], h: [104, 139], a: [142, 148], k: [74, 145], f: [50, 124] },
    ],
  },
  dips: {
    eq: 'bars',
    p: [lean(90, 78, 4, { a: [92, 80], f: [72, 128] }), lean(86, 98, 18, { a: [92, 80], f: [66, 144] })],
  },
  pullup: {
    eq: 'pull',
    es: -1,
    p: [
      { n: [100, 62], h: [98, 108], a: [100, 14], f: [84, 164] },
      { n: [96, 28], h: [92, 74], a: [100, 14], f: [76, 130] },
    ],
  },
  pulldown: {
    eq: 'cableTop',
    es: 1,
    p: [
      { n: [80, 66], h: [80, 112], a: [92, 20], f: [110, 146] },
      { n: [77, 67], h: [80, 112], a: [94, 66], f: [110, 146] },
    ],
  },
  bbrow: { eq: 'bar', p: [lean(70, 92, 62, { a: [112, 118] }), lean(70, 92, 62, { a: [94, 94] })] },
  dbrow: {
    eq: 'dbbench2',
    p: [
      lean(70, 90, 70, { a: [112, 122], a2: [134, 112] }),
      lean(70, 90, 70, { a: [90, 88], a2: [134, 112] }),
    ],
  },
  cablerow: {
    eq: 'cableMid',
    p: [
      { n: [72, 82], h: [66, 128], a: [116, 100], f: [122, 138] },
      { n: [62, 82], h: [66, 128], a: [82, 104], f: [122, 138] },
    ],
  },
  superman: {
    p: [
      { n: [128, 142], h: [82, 144], a: [176, 146], f: [20, 146] },
      { n: [126, 128], h: [82, 144], a: [170, 112], f: [24, 122] },
    ],
  },
  ohp: { eq: 'bar', es: -1, p: [up({ a: [102, 40] }), up({ a: [93, -9] })] },
  lateral: {
    v: 'f',
    eq: 'db',
    p: [
      { a: [15, 86], f: [10, 146] },
      { a: [56, 44], f: [10, 146] },
    ],
  },
  facepull: { eq: 'cableMid', es: -1, p: [up({ a: [136, 42] }), up({ a: [106, 28] })] },
  pike: {
    es: -1,
    p: [
      { n: [118, 104], h: [88, 70], a: [130, 146], f: [58, 144] },
      { n: [128, 122], h: [92, 78], a: [132, 146], f: [58, 144] },
    ],
  },
  curl: { eq: 'db', p: [up({ e: [88, 64], a: [96, 87] }), up({ e: [90, 64], a: [106, 46] })] },
  pushdown: { eq: 'cableTop', p: [up({ e: [88, 64], a: [108, 52] }), up({ e: [88, 64], a: [98, 86] })] },
  chairdip: {
    eq: 'benchL',
    es: 1,
    p: [
      { n: [66, 72], h: [72, 112], a: [52, 114], f: [124, 146] },
      { n: [66, 92], h: [74, 134], a: [52, 114], f: [124, 146] },
    ],
  },
  plank: {
    p: [
      { n: [138, 122], h: [94, 132], e: [140, 146], a: [162, 146], f: [31, 145] },
      { n: [138, 120], h: [94, 129], e: [140, 146], a: [162, 146], f: [31, 145] },
    ],
  },
  sideplank: {
    p: [
      { n: [136, 118], h: [94, 134], e: [140, 146], a: [160, 146], a2: [132, 72], f: [34, 146] },
      { n: [136, 116], h: [94, 128], e: [140, 146], a: [160, 146], a2: [132, 70], f: [34, 146] },
    ],
  },
  deadbug: {
    p: [
      { n: [58, 142], h: [104, 142], a: [60, 96], a2: [60, 96], f: [138, 112], f2: [138, 112] },
      { n: [58, 142], h: [104, 142], a: [14, 130], a2: [60, 96], f: [167, 136], f2: [138, 112] },
    ],
  },
  legraise: {
    p: [
      { n: [48, 142], h: [94, 142], a: [92, 146], f: [158, 140] },
      { n: [48, 142], h: [94, 142], a: [92, 146], f: [102, 79] },
    ],
  },
  crunch: {
    p: [
      { n: [54, 142], h: [100, 142], a: [48, 132], f: [126, 146] },
      { n: [62, 118], h: [100, 142], a: [56, 108], f: [126, 146] },
    ],
  },
  climber: {
    p: [
      { n: [143, 106], h: [98, 116], a: [146, 148], f: [38, 144], f2: [104, 142] },
      { n: [143, 106], h: [98, 116], a: [146, 148], f: [104, 142], f2: [38, 144] },
    ],
  },
  jack: {
    v: 'f',
    p: [
      { a: [14, 86], f: [6, 146] },
      { a: [22, -8], f: [30, 143] },
    ],
  },
  burpee: {
    p: [
      up(),
      lean(66, 116, 62, { a: [122, 146] }),
      { n: [143, 108], h: [100, 125], a: [144, 148], f: [40, 144] },
      lean(66, 116, 62, { a: [122, 146] }),
      lean(90, 70, 0, { a: [94, -20], f: [90, 134] }),
    ],
  },
  swing: { eq: 'kb', p: [lean(68, 96, 64, { a: [78, 108] }), lean(90, 83, -2, { a: [136, 50] })] },
  // rozgrzewka i rozciąganie
  march: {
    p: [
      up({ a: [106, 64], f: [90, 146], f2: [116, 118], a2: [78, 82] }),
      up({ a: [78, 82], f: [116, 118], f2: [90, 146], a2: [106, 64] }),
    ],
  },
  arms: {
    v: 'f',
    p: [
      { a: [16, 86], f: [10, 146] },
      { a: [50, 40], f: [10, 146] },
      { a: [18, -8], f: [10, 146] },
      { a: [50, 40], f: [10, 146] },
    ],
  },
  hips: {
    v: 'f',
    p: [
      { a: [15, 80], f: [14, 146], dx: -9 },
      { a: [15, 80], f: [14, 146], dx: 9 },
    ],
  },
  legswing: {
    p: [
      up({ a: [130, 60], f: [90, 146], f2: [54, 128] }),
      up({ a: [130, 60], f: [90, 146], f2: [134, 116] }),
    ],
  },
  catcow: {
    mid: true,
    p: [
      { n: [124, 108], h: [80, 108], a: [126, 148], k: [80, 140], f: [48, 146], b: -9 },
      { n: [124, 104], h: [80, 102], a: [126, 148], k: [80, 138], f: [48, 146], b: 9 },
    ],
  },
  thoracic: {
    v: 'f',
    p: [
      { a: [40, 52], f: [12, 146], tw: -14 },
      { a: [40, 52], f: [12, 146], tw: 14 },
    ],
  },
  fold: { p: [lean(82, 84, 100, { a: [112, 132] }), lean(80, 85, 116, { a: [108, 138] })] },
  quad: {
    ks: -1,
    p: [
      up({ a: [76, 82], f: [90, 146], f2: [72, 86], a2: [122, 60] }),
      up({ a: [74, 80], f: [90, 146], f2: [70, 82], a2: [122, 58] }),
    ],
  },
  hipflex: {
    p: [
      lean(82, 106, 0, { a: [104, 104], f: [116, 146], k2: [70, 138], f2: [38, 144] }),
      lean(92, 112, -4, { a: [110, 110], f: [116, 146], k2: [70, 138], f2: [38, 144] }),
    ],
  },
  chest: {
    v: 'f',
    p: [
      { a: [40, 34], f: [10, 146] },
      { a: [48, 40], f: [10, 146] },
    ],
  },
  child: {
    p: [
      { n: [108, 128], h: [64, 126], a: [152, 146], k: [88, 144], f: [54, 146] },
      { n: [106, 134], h: [62, 128], a: [154, 147], k: [88, 144], f: [54, 146] },
    ],
  },
  cobra: {
    p: [
      { n: [118, 122], h: [80, 144], a: [130, 147], f: [18, 146] },
      { n: [112, 112], h: [80, 143], a: [128, 147], f: [18, 146] },
    ],
  },
  calfst: {
    eq: 'wall',
    p: [
      lean(92, 88, 20, { a: [150, 58], f: [112, 146], f2: [56, 146] }),
      lean(98, 90, 22, { a: [150, 60], f: [118, 146], f2: [56, 146] }),
    ],
  },
  overhead: {
    v: 'f',
    p: [
      { a: [10, -8], f: [10, 146], tw: -7, dx: -3 },
      { a: [10, -8], f: [10, 146], tw: 7, dx: 3 },
    ],
  },
};
const FMAP = {
  'Przysiad ze sztangą': 'squat',
  'Przysiad goblet': 'goblet',
  'Przysiad bez obciążenia': 'airsquat',
  'Martwy ciąg': 'deadlift',
  'Rumuński martwy ciąg': 'rdl',
  Wykroki: 'lunge',
  'Przysiad bułgarski': 'bulgarian',
  'Wyciskanie nogami': 'legpress',
  'Uginanie nóg na maszynie': 'legcurl',
  'Wznosy bioder (hip thrust)': 'thrust',
  'Mostek biodrowy': 'bridge',
  'Wspięcia na palce': 'calf',
  'Wyciskanie sztangi leżąc': 'bench',
  'Wyciskanie hantli leżąc': 'dbbench',
  'Wyciskanie hantli na skosie': 'incline',
  Rozpiętki: 'fly',
  Pompki: 'pushup',
  'Pompki na kolanach': 'kneepush',
  'Pompki na poręczach': 'dips',
  Podciąganie: 'pullup',
  'Ściąganie drążka': 'pulldown',
  'Wiosłowanie sztangą': 'bbrow',
  'Wiosłowanie hantlem': 'dbrow',
  'Wiosłowanie na wyciągu': 'cablerow',
  Superman: 'superman',
  'Wyciskanie nad głowę': 'ohp',
  'Wznosy bokiem': 'lateral',
  'Face pull': 'facepull',
  'Pompki pike': 'pike',
  'Uginanie ramion': 'curl',
  'Uginanie młotkowe': 'curl',
  'Prostowanie ramion na wyciągu': 'pushdown',
  'Dipy na krześle': 'chairdip',
  Deska: 'plank',
  'Deska bokiem': 'sideplank',
  'Dead bug': 'deadbug',
  'Unoszenie nóg': 'legraise',
  Brzuszki: 'crunch',
  'Mountain climbers': 'climber',
  Pajacyki: 'jack',
  Burpees: 'burpee',
  'Swing z kettlem': 'swing',
};
const P1 = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`,
  mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* Staw między A i B przy dwóch kościach długości l, zgięty w stronę s. Zwraca [staw, koniec]. */
function ik(A, B, l, s) {
  let dx = B[0] - A[0],
    dy = B[1] - A[1],
    d = Math.hypot(dx, dy) || 0.01;
  if (d > 2 * l - 0.2) {
    const k = (2 * l - 0.2) / d;
    dx *= k;
    dy *= k;
    d *= k;
    B = [A[0] + dx, A[1] + dy];
  }
  const q = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [[A[0] + dx / 2 - (s * dy * q) / d, A[1] + dy / 2 + (s * dx * q) / d], B];
}
function poseAt(F, t) {
  const n = F.p.length,
    seg = n === 2 ? 1 : n,
    x = n === 2 ? (1 - Math.cos(t * 2 * Math.PI)) / 2 : (t * seg) % seg;
  const i = n === 2 ? 0 : Math.floor(x),
    u0 = n === 2 ? x : x - i,
    u = n === 2 ? u0 : u0 * u0 * (3 - 2 * u0),
    a = F.p[i],
    b = F.p[(i + 1) % n],
    o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p = a[k] ?? b[k],
      q = b[k] ?? a[k];
    o[k] = Array.isArray(p) ? mix(p, q, u) : p + (q - p) * u;
  }
  return o;
}
const ln = (c, ...p) => `<path class="${c}" d="M${p.map(P1).join('L')}"/>`;
const plate = (p, r = 13) =>
  `<circle class="eq" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/><circle class="eq2" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.5"/>`;
const bell = (p) =>
  `<path class="eqd" d="M${(p[0] - 6).toFixed(1)} ${p[1].toFixed(1)}h12"/><path class="eqe" d="M${(p[0] - 7).toFixed(1)} ${(p[1] - 5).toFixed(1)}v10M${(p[0] + 7).toFixed(1)} ${(p[1] - 5).toFixed(1)}v10"/>`;
const kettle = (p) => `<circle class="eqf" cx="${p[0].toFixed(1)}" cy="${(p[1] + 9).toFixed(1)}" r="8"/>`;
const rect = (x, y, w, hh) => `<rect class="eqb" x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>`;
const EQB = {
  benchL: () => rect(30, 118, 34, 6) + rect(36, 124, 4, 26) + rect(54, 124, 4, 26),
  benchP: () => rect(44, 112, 104, 6) + rect(56, 118, 4, 32) + rect(132, 118, 4, 32),
  benchT: () => rect(34, 118, 30, 6) + rect(46, 124, 5, 26),
  benchbar: () => rect(38, 112, 78, 6) + rect(48, 118, 4, 32) + rect(102, 118, 4, 32),
  inclinedb: () => `<path class="eqw" d="M56 82L98 122H120"/>` + rect(84, 122, 4, 28),
  pull: () => rect(60, 10, 80, 4),
  bars: () => rect(66, 82, 54, 4) + rect(70, 86, 4, 64) + rect(112, 86, 4, 64),
  press: () => `<path class="eqw" d="M26 84L66 132H84"/>`,
  dbbench2: () => rect(118, 114, 50, 6) + rect(126, 120, 4, 30) + rect(156, 120, 4, 30),
  wall: () => rect(152, 20, 5, 130),
  cableTop: () => rect(150, 8, 5, 142),
  cableMid: () => rect(168, 30, 5, 120),
};
EQB.benchdb = EQB.benchbar;
/* Rysuje klatkę t z przedziału 0..1 */
function figFrame(key, t) {
  const F = FIG[key],
    o = poseAt(F, t);
  let out = '<path class="floor" d="M14 151H186"/>' + (EQB[F.eq]?.() || '');
  if (F.v === 'f') {
    const dx = o.dx || 0,
      tw = ((o.tw || 0) * Math.PI) / 180,
      H = [100 + dx, 83],
      N = [H[0] + 46 * Math.sin(tw), 83 - 46 * Math.cos(tw)];
    const side = (s) => {
      const S = [N[0] + s * 9 * Math.cos(tw), N[1] + 5 + s * 9 * Math.sin(tw)],
        ca = Math.cos(tw),
        sa = Math.sin(tw),
        v = [s * o.a[0], o.a[1] - 83],
        A = [H[0] + v[0] * ca - v[1] * sa, 83 + v[0] * sa + v[1] * ca];
      const [E, B] = ik(S, A, LEN.arm, o.a[1] > 60 ? -s : s),
        hip = [H[0] + s * 5, H[1]],
        [K, G] = ik(hip, [100 + s * o.f[0], o.f[1]], LEN.leg, -s);
      return ln('limb', hip, K, G) + ln('limb', S, E, B) + (F.eq === 'db' ? bell(B) : '');
    };
    return (
      out +
      ln('limb', [N[0], N[1] + 4], H) +
      ln(
        'limb',
        [N[0] - 9 * Math.cos(tw), N[1] + 5 - 9 * Math.sin(tw)],
        [N[0] + 9 * Math.cos(tw), N[1] + 5 + 9 * Math.sin(tw)],
      ) +
      ln('limb', [H[0] - 5, 83], [H[0] + 5, 83]) +
      side(-1) +
      side(1) +
      `<circle class="head" cx="${(N[0] + 13 * Math.sin(tw)).toFixed(1)}" cy="${(N[1] - 13 * Math.cos(tw)).toFixed(1)}" r="9.5"/>`
    );
  }
  const { n, h: hip } = o,
    L = Math.hypot(n[0] - hip[0], n[1] - hip[1]) || 1,
    d = [(n[0] - hip[0]) / L, (n[1] - hip[1]) / L],
    S = [n[0] - d[0] * 5, n[1] - d[1] * 5];
  const leg = (f, k, c, ks = F.ks || -1) => {
    const [K, G] = k ? [k, f] : ik(hip, f, LEN.leg, ks),
      foot =
        o.toe && c === 'limb'
          ? o.toe
          : Math.abs(G[1] - 146) < 7 && G[0] > hip[0] - 24 && d[1] < -0.3
            ? [G[0] + 10, 147]
            : null;
    return ln(c, hip, K, G) + (foot ? ln(c, G, foot) : '');
  };
  const armAt = (a, e) => (e ? [e, a] : ik(S, a, LEN.arm, F.es || 1));
  const [E, A] = armAt(o.a, o.e);
  if (o.f2) out += leg(o.f2, o.k2, 'back');
  if (o.a2) {
    const [e2, b2] = ik(S, o.a2, LEN.arm, 1);
    out += ln('back', S, e2, b2);
  }
  if (F.eq === 'back') out += plate(mix(S, A, 0.4));
  out += o.b
    ? `<path class="limb" d="M${P1(hip)}Q${((hip[0] + n[0]) / 2).toFixed(1)} ${((hip[1] + n[1]) / 2 + o.b).toFixed(1)} ${P1(n)}"/>`
    : ln('limb', hip, n);
  out += leg(o.f, o.k, 'limb');
  const hd = key === 'crunch' ? [-0.75, -0.66] : d;
  out += `<circle class="head" cx="${(n[0] + hd[0] * 12).toFixed(1)}" cy="${(n[1] + hd[1] * 12).toFixed(1)}" r="9.5"/>`;
  if (F.eq === 'cableTop') out += ln('wire', [152, 12], A);
  if (F.eq === 'cableMid') out += ln('wire', [170, key === 'facepull' ? 34 : 104], A);
  if (F.eq === 'press') out += ln('eqw', [o.f[0] + 3, 62], [o.f[0] + 3, 106]);
  out += ln('limb', S, E, A);
  if (F.eq === 'bar' || F.eq === 'benchbar') out += plate(A, 12);
  if (/db/.test(F.eq || '')) out += bell(A);
  if (F.eq === 'kb') out += kettle(A);
  if (key === 'thrust') out += plate([o.h[0], o.h[1] - 9], 10);
  return out;
}
const fig = (key, c = '') =>
  key && FIG[key]
    ? `<svg class="fig ${c}" data-fig="${key}" viewBox="${key === 'ohp' || key === 'jack' || key === 'burpee' || key === 'arms' || key === 'overhead' ? '10 -24 180 180' : '10 0 180 156'}" role="img" aria-label="Animacja ruchu">${figFrame(key, 0)}</svg>`
    : '';
const figFor = (name, c) => fig(FMAP[name], c);
let figT = 0;
function figLoop(t) {
  if (t - figT > 33 && !document.hidden) {
    figT = t;
    for (const e of document.querySelectorAll('.fig[data-fig]')) {
      const r = e.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const n = FIG[e.dataset.fig].p.length;
      e.innerHTML = figFrame(e.dataset.fig, (t / (n > 2 ? 900 * n : 2600)) % 1);
    }
  }
  requestAnimationFrame(figLoop);
}
/* Bez animacji pokazujemy środek ruchu, żeby było widać, na czym polega. */
if (!calm()) requestAnimationFrame(figLoop);
