// Nagłówek: niebo, pasek dni i łuk dnia.
'use strict';

const dname = (s) =>
  s === T
    ? 'Dziś'
    : s === add(T, -1)
      ? 'Wczoraj'
      : dt(s)
          .toLocaleDateString('pl-PL', { weekday: 'long' })
          .replace(/^./, (c) => c.toUpperCase());
const dlong = (s) => dt(s).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
function strip() {
  let e = add(cur, 3);
  if (e > T) e = T;
  return `<div class="strip" role="group" aria-label="Wybierz dzień">${[6, 5, 4, 3, 2, 1, 0]
    .map((n) => {
      const s = add(e, -n);
      return `<button data-a="day" data-v="${s}" aria-pressed="${s === cur}" aria-label="${dlong(s)}">${DOW[dt(s).getDay()]}<b>${dt(s).getDate()}</b></button>`;
    })
    .join('')}</div>`;
}
const phase = () => {
  const m = nowM();
  return m < 300 || m >= 1200 ? 'night' : m < 480 ? 'dawn' : m < 960 ? 'day' : 'dusk';
};
const TOP = { night: '#070d2c', dawn: '#27408f', day: '#0c4aa8', dusk: '#2b1d6b' };
const STARS = [
  [150, 12],
  [186, 34],
  [214, 24],
  [262, 120],
  [300, 60],
  [352, 140],
  [374, 8],
  [16, 168],
  [336, 210],
  [190, 110],
]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.8}"/>`)
  .join('');
const CLOUD =
  '<path d="M20 44h74a15 15 0 0 0 0-30 13 13 0 0 0-5 1A24 24 0 0 0 43 13a16 16 0 0 0-21 8A12 12 0 0 0 20 44z"/>';
function sky(inner, ph = phase()) {
  return `<header class="sky ${ph}"><svg class="deco" viewBox="0 0 390 260" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${ph === 'night' ? STARS : `<g transform="translate(250 18)">${CLOUD}</g><g transform="translate(-34 176) scale(.9)">${CLOUD}</g>`}</svg><div class="skin"><div class="lead">${inner}</div></div><svg class="hill" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path class="far" d="M0 34C60 4 120 6 190 28S330 44 390 12V60H0z"/><path class="near" d="M0 52C70 26 150 30 220 44S340 52 390 36V61H0z"/></svg></header>`;
}
const head = (x = '') =>
  sky(
    `<div class="row sp"><div>${cur === T && tab === 'today' && db.profile?.name ? `<h1>Cześć, ${h(db.profile.name)}</h1><span>Dziś, ${dlong(cur)}</span>` : `<h1>${dname(cur)}</h1><span>${dlong(cur)}</span>`}</div>${cur !== T ? `<button class="b glassy" data-a="day" data-v="${T}">Wróć do dziś</button>` : ''}</div>${strip()}` +
      (x ? `</div><div class="stage">${x}` : ''),
    cur === T ? phase() : 'night',
  );
const title = (t) => sky(`<h1>${t}</h1>`);
/* łuk dnia: czas od pobudki do snu */
const AR = { cx: 195, by: 204, rx: 166, ry: 176 };
let sun = null;
function arcPos(m, [a, b]) {
  const g = Math.PI * (1 - Math.max(0, Math.min(1, (m - a) / (b - a))));
  return [AR.cx + AR.rx * Math.cos(g), AR.by - AR.ry * Math.sin(g)];
}
const arcTo = ([x, y]) =>
  `M${AR.cx - AR.rx} ${AR.by}A${AR.rx} ${AR.ry} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
function arc(d, mid) {
  const is = cur === T,
    L = sorted(d),
    lo = Math.min(360, ...L.map((i) => mn(i.t))) - 20,
    hi = Math.max(1380, ...L.map((i) => mn(i.t))) + 20,
    r = [lo, hi],
    n = is ? nowM() : hi,
    p = arcPos(n, r),
    moon = !is || phase() === 'night';
  sun = { r, n, at: Date.now() };
  return `<div class="arc"><svg viewBox="0 0 390 224" aria-hidden="true"><path class="base" d="${arcTo([AR.cx + AR.rx, AR.by])}"/><path class="gone" d="${arcTo(p)}"/>${L.map(
    (i) => {
      const [x, y] = arcPos(mn(i.t), r);
      return `<circle class="pt ${i.done ? 'on' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i.done ? 6.5 : 5}"/>`;
    },
  ).join(
    '',
  )}<g class="sun ${moon ? 'moon' : ''}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><circle class="halo" r="27"/><circle class="disc" r="15"/>${moon ? '<circle class="crat" cx="-4" cy="-3" r="3.500"/><circle class="crat" cx="5" cy="5" r="2.500"/>' : ''}</g></svg><div class="mid">${mid}</div></div>`;
}
function rise() {
  if (calm()) return;
  const t0 = performance.now(),
    f = (t) => {
      const g = $('.sun'),
        e = $('.gone');
      if (!g || !sun || tab !== 'today' || cur !== T) return;
      const q = Math.min(1, (t - t0) / 1300),
        k = 1 - (1 - q) ** 3,
        p = arcPos(sun.r[0] + (sun.n - sun.r[0]) * k, sun.r);
      g.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
      e.setAttribute('d', arcTo(p));
      if (q < 1) requestAnimationFrame(f);
    };
  requestAnimationFrame(f);
}
function ring(v, g, c, t) {
  const r = 32,
    l = 2 * Math.PI * r,
    p = g ? Math.min(1, v / g) : 0;
  return `<span class="ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="t" cx="40" cy="40" r="${r}"/>${p > 0 ? `<circle class="v" cx="40" cy="40" r="${r}" stroke="var(${c})" stroke-dasharray="${l}" stroke-dashoffset="${l * (1 - p)}"/>` : ''}</svg><span class="num">${t}</span></span>`;
}
function now(d) {
  const n = nowM(),
    u = sorted(d).filter((i) => !i.done && !i.skip),
    late = u.filter((i) => mn(i.t) <= n),
    it = late.at(-1) || u[0];
  if (!it)
    return (
      arc(d, `<h2>${d.items.length ? 'Plan na dziś zrobiony' : 'Na dziś nie ma już planu'}</h2>`) +
      `<p class="under">Możesz dodać coś jeszcze albo odpocząć.</p>`
    );
  const df = mn(it.t) - n,
    l = df > 0 ? `O ${it.t}, za ${span(df)}` : df > -60 ? `Teraz, plan na ${it.t}` : `Czeka od ${it.t}`,
    nx = u.find((i) => i !== it && mn(i.t) > mn(it.t));
  const act = {
    meal: ['addFood', 'Dodaj posiłek', it.meal],
    train: db.plans.some((p) => p.id === it.pid)
      ? ['start', 'Zacznij trening', it.pid]
      : ['tab', 'Wybierz trening', 'train'],
    water: ['itWater', 'Wypite 250 ml', it.id],
  }[it.type];
  return (
    arc(d, `<span>${l}</span><h2>${h(it.name)}</h2>`) +
    `<div class="btns acts">${act ? `<button class="b white w" data-a="${act[0]}" data-v="${h(act[2])}">${act[1]}</button><button class="b glassy g" data-a="tick" data-v="${it.id}">Zrobione</button><button class="b glassy g" data-a="shift" data-v="${it.id}">Przesuń</button>` : `<button class="b white g" data-a="tick" data-v="${it.id}">Zrobione</button><button class="b glassy" data-a="shift" data-v="${it.id}">Przesuń</button>`}</div>${late.length > 1 || nx ? `<p class="under">${late.length > 1 ? `Zaległe wcześniej: ${late.length - 1}. ` : ''}${nx ? `Potem ${nx.t} ${h(nx.name)}` : ''}</p>` : ''}`
  );
}
function pastArc(d) {
  const a = d.items.length,
    b = d.items.filter((i) => i.done).length;
  return arc(d, a ? `<h2>${b} z ${a}</h2><span>punktów planu zrobione</span>` : '<h2>Dzień bez planu</h2>');
}
