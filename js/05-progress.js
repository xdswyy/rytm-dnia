// Wykresy, podsumowanie tygodnia i rekordy.
'use strict';
/* Wykresy: jeden pomiar naraz, odczyt nad wykresem, tabela pod spodem. */
const METR = {
  k: { n: 'Kalorie', u: 'kcal', c: '--food', get: (d) => sum(d, 'k'), goal: () => db.goals.kcal, f: fmt },
  p: { n: 'Białko', u: 'g', c: '--prot', get: (d) => sum(d, 'p'), goal: () => db.goals.p, f: fmt },
  water: { n: 'Woda', u: 'ml', c: '--water', get: (d) => d.water, goal: () => db.goals.water, f: fmt },
  steps: { n: 'Kroki', u: 'kroków', c: '--move', get: (d) => d.steps, goal: () => db.goals.steps, f: fmt },
  train: {
    n: 'Trening',
    u: 'min',
    c: '--move',
    get: (d) => d.workouts.reduce((a, w) => a + w.min, 0),
    f: fmt,
  },
  sleep: { n: 'Sen', u: 'h', c: '--sleep', get: (d) => d.body?.sleep || 0, f: f1 },
  w: { n: 'Waga', u: 'kg', c: '--ink', get: (d) => d.body?.w || 0, f: f1, line: true },
  waist: { n: 'Pas', u: 'cm', c: '--ink', get: (d) => d.body?.waist || 0, f: f1, line: true },
};
let met = 'k',
  rng = 7;
const CH = {};
const series = (n, get) =>
  Array.from({ length: n }, (_, i) => {
    const s = add(T, i - n + 1),
      d = db.days[s];
    return { s, v: d ? get(d) || 0 : 0 };
  });
const nice = (x) => {
  const p = 10 ** Math.floor(Math.log10(x || 1));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((v) => v >= x - 1e-9);
};
const dshort = (s) => dt(s).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
function chart(key, M, D) {
  CH[key] = { M, D };
  const V = D.filter((x) => x.v > 0);
  if (!V.length)
    return `<p class="mut empty">Brak danych w tym okresie. ${M === METR.w || M === METR.waist || M === METR.sleep ? '<button class="link in" data-a="bodyS">Dodaj pomiar</button>' : 'Zapisuj na bieżąco, a wykres wypełni się sam.'}</p>`;
  const goal = M.goal?.() || 0,
    vals = V.map((x) => x.v);
  let lo = 0,
    hi = nice(Math.max(goal, ...vals));
  if (M.line) {
    const a = Math.min(...vals),
      b = Math.max(...vals),
      pad = Math.max(1, (b - a) * 0.2);
    lo = Math.max(0, Math.floor(a - pad));
    hi = Math.ceil(b + pad);
  }
  const y = (v) => ((v - lo) / (hi - lo)) * 100,
    x = (i) => ((i + 0.5) / D.length) * 100,
    pts = D.map((d, i) => ({ ...d, i })).filter((d) => d.v > 0),
    [rv, rl] = read(key);
  return `<div class="chart" data-ch="${key}" style="--c:var(${M.c})"><p class="read"><strong>${rv}</strong><small>${rl}</small></p><div class="frame"><div class="ax">${[hi, (hi + lo) / 2, lo].map((v) => `<small>${M.f(v)}</small>`).join('')}</div>
<div class="plot ${M.line ? 'ln' : ''} ${D.length > 40 ? 'dense' : ''}" tabindex="0" role="img" aria-label="${M.n}, ${h(rl)}: ${rv}. Strzałkami odczytasz kolejne dni.">${M.line ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map((p) => `${x(p.i).toFixed(2)},${(100 - y(p.v)).toFixed(2)}`).join(' ')}"/></svg>${pts.map((p) => `<i data-i="${p.i}" style="left:${x(p.i)}%;bottom:${y(p.v)}%"></i>`).join('')}` : D.map((d, i) => `<i data-i="${i}" style="height:${d.v ? Math.max(1.5, y(d.v)) : 0}%"></i>`).join('')}${goal ? `<span class="goal" style="bottom:${y(goal)}%"></span>` : ''}<span class="hair" hidden></span></div>
<div class="xl">${[...new Set([0, D.length >> 1, D.length - 1])].map((i) => `<small>${dshort(D[i].s)}</small>`).join('')}</div></div>${goal ? `<p class="note key">Linia: cel ${M.f(goal)} ${M.u}</p>` : ''}
<details><summary>Pokaż jako tabelę</summary><table><thead><tr><th>Dzień</th><th>${M.n} (${M.u})</th></tr></thead><tbody>${[
    ...V,
  ]
    .reverse()
    .map((d) => `<tr><td>${dlong(d.s)}</td><td>${M.f(d.v)}</td></tr>`)
    .join('')}</tbody></table></details></div>`;
}
function read(key, i) {
  const { M, D } = CH[key],
    V = D.filter((x) => x.v > 0);
  if (i != null) return [D[i].v ? `${M.f(D[i].v)} ${M.u}` : 'Brak zapisu', dlong(D[i].s)];
  if (M.line) return [`${M.f(V.at(-1).v)} ${M.u}`, `Ostatni wynik, ${dlong(V.at(-1).s)}`];
  return [`${M.f(V.reduce((a, x) => a + x.v, 0) / V.length)} ${M.u}`, `Średnio z dni z zapisem: ${V.length}`];
}
function point(plot, i) {
  const root = plot.closest('.chart'),
    k = root.dataset.ch,
    D = CH[k].D;
  if (i != null && CH[k].M.line) {
    const c = D.map((d, j) => [Math.abs(j - i), j]).filter(([, j]) => D[j].v > 0);
    i = c.sort((a, b) => a[0] - b[0])[0][1];
  }
  const [a, b] = read(k, i);
  $('.read strong', root).textContent = a;
  $('.read small', root).textContent = b;
  plot.dataset.at = i ?? '';
  plot.querySelectorAll('i').forEach((e) => e.classList.toggle('hot', i != null && +e.dataset.i === i));
  plot.classList.toggle('pointing', i != null);
  const hr = $('.hair', plot);
  hr.hidden = i == null;
  if (i != null) hr.style.left = ((i + 0.5) / D.length) * 100 + '%';
}
document.addEventListener('pointermove', (e) => {
  const p = e.target.closest?.('.plot');
  if (p) {
    const r = p.getBoundingClientRect(),
      n = CH[p.closest('.chart').dataset.ch].D.length;
    point(p, Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))));
  }
});
document.addEventListener('pointerdown', (e) => {
  const p = e.target.closest?.('.plot');
  document.querySelectorAll('.plot.pointing').forEach((q) => q !== p && point(q));
  if (p) {
    const r = p.getBoundingClientRect(),
      n = CH[p.closest('.chart').dataset.ch].D.length;
    point(p, Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))));
  }
});
document.addEventListener('pointerout', (e) => {
  const p = e.target.closest?.('.plot');
  if (p && e.pointerType === 'mouse' && !p.contains(e.relatedTarget)) point(p);
});
function streak() {
  let s = T,
    n = 0;
  if (!has(day(s))) s = add(s, -1);
  while (db.days[s] && has(db.days[s])) {
    n++;
    s = add(s, -1);
  }
  return n;
}
const plural = (n, a, b, c) =>
  n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
/* Ostatnie 7 dni względem poprzednich 7. Średnie liczone tylko z dni z zapisem. */
function week() {
  const avg = (M, from) => {
      const v = Array.from({ length: 7 }, (_, i) => db.days[add(T, -from - i)])
        .filter(Boolean)
        .map(M.get)
        .filter(Boolean);
      return v.length ? v.reduce((a, b) => a + b) / v.length : 0;
    },
    cnt = (from) =>
      Array.from({ length: 7 }, (_, i) => db.days[add(T, -from - i)]?.workouts.length || 0).reduce(
        (a, b) => a + b,
      ),
    st = streak();
  const cmp = (a, b) => {
      if (!a) return 'Brak zapisów';
      if (!b) return 'Brak porównania';
      const p = R((a / b - 1) * 100);
      return p ? `${Math.abs(p)}% ${p > 0 ? 'więcej' : 'mniej'} niż wcześniej` : 'Tak samo jak wcześniej';
    },
    t = cnt(1),
    t0 = cnt(8);
  return `<div class="row sp"><h2>Ostatnie 7 dni</h2><small>${st ? `${st} ${plural(st, 'dzień', 'dni', 'dni')} z zapisem z rzędu` : ''}</small></div><p class="mut" style="margin:-6px 0 10px">Średnio na dzień, bez dzisiejszego.</p><div class="list week">${[
    'k',
    'water',
    'steps',
    'sleep',
  ]
    .map((k) => {
      const M = METR[k],
        a = avg(M, 1);
      return `<button class="row" data-a="met" data-v="${k}"><i class="dot" style="background:var(${M.c})"></i><span class="g"><b>${M.n}</b><small>${cmp(a, avg(M, 8))}</small></span><b>${a ? `${M.f(a)} ${M.u}` : '0'}</b></button>`;
    })
    .join(
      '',
    )}<button class="row" data-a="met" data-v="train"><i class="dot" style="background:var(--move)"></i><span class="g"><b>Treningi</b><small>${t0 ? `Tydzień wcześniej: ${t0}` : 'Brak porównania'}</small></span><b>${t}</b></button></div>`;
}
/* Rekordy */
function records() {
  const m = new Map();
  for (const s of Object.keys(db.days).sort())
    for (const w of db.days[s].workouts)
      for (const e of w.ex || []) {
        if (!e.sets.length) continue;
        const b = [...e.sets].sort((a, b) => b.kg - a.kg || b.r - a.r)[0],
          r = m.get(e.n) || { n: e.n, best: null, H: [] };
        r.H.push({ s, b, sets: e.sets });
        r.at = s;
        if (!r.best || b.kg > r.best.kg || (b.kg === r.best.kg && b.r > r.best.r)) {
          r.best = b;
          r.bs = s;
        }
        m.set(e.n, r);
      }
  return [...m.values()];
}
let rsort = 'at';
const recList = () =>
  records()
    .sort((a, b) =>
      rsort === 'n'
        ? a.n.localeCompare(b.n, 'pl')
        : rsort === 'kg'
          ? b.best.kg - a.best.kg
          : b.at.localeCompare(a.at),
    )
    .map(
      (r) =>
        `<button class="row" data-a="ex" data-v="${h(r.n)}"><span class="g"><b>${h(r.n)}</b><small>${dlong(r.bs)}</small></span><b>${setT(r.best, unit(r.n))}</b></button>`,
    )
    .join('');
function exSheet(n) {
  const e = EX.find((x) => x.n === n),
    r = records().find((x) => x.n === n),
    u = unit(n),
    kg = r?.H.some((x) => x.b.kg);
  sheet(
    n,
    `${figFor(n, 'big')}${e ? `<p class="mut">${h(e.g)}. ${h(e.t)}</p>` : ''}${
      r
        ? `<div class="card mt"><small>Rekord</small><p class="big">${setT(r.best, u)}</p><small>${dlong(r.bs)}</small></div>${
            r.H.length > 1
              ? `<h3 class="mt">Najlepsza seria w treningu</h3><div class="card" style="margin-top:8px">${chart(
                  'ex',
                  { n: 'Wynik', u: kg ? 'kg' : u ? 's' : 'powt.', c: '--move', f: f1, line: true },
                  r.H.map((x) => ({ s: x.s, v: kg ? x.b.kg : x.b.r })),
                )}</div>`
              : ''
          }<h3 class="mt" style="margin-bottom:8px">Treningi</h3><div class="list">${[...r.H]
            .reverse()
            .map(
              (x) =>
                `<div><b>${dlong(x.s)}</b><small>${x.sets.map((s) => setT(s, u)).join(', ')}</small></div>`,
            )
            .join('')}</div>`
        : '<p class="empty mut mt">Nie masz jeszcze wyników w tym ćwiczeniu. Pojawią się po pierwszym treningu.</p>'
    }`,
  );
}
