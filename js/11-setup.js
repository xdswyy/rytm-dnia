// Konfiguracja przed pierwszym uruchomieniem: imię, dane, aktywność, cel i wynik.
'use strict';
const SX = [
  ['m', 'Mężczyzna', ''],
  ['k', 'Kobieta', ''],
];
const ACT = [
  [1.2, 'Siedząca', 'Praca przy biurku, mało ruchu'],
  [1.4, 'Lekka', 'Trochę chodzenia, 1 lub 2 treningi w tygodniu'],
  [1.6, 'Średnia', 'Dużo ruchu albo 3 do 5 treningów w tygodniu'],
  [1.8, 'Duża', 'Praca fizyczna albo trening prawie codziennie'],
];
const GOAL = [
  ['lose', 'Schudnąć', 'Łagodny deficyt, o 15% mniej kalorii'],
  ['keep', 'Utrzymać wagę', 'Tyle kalorii, ile zużywasz'],
  ['gain', 'Przytyć', 'Mała nadwyżka, o 10% więcej kalorii'],
];
const STEPS_FOR = { 1.2: 7000, 1.4: 8000, 1.6: 10000, 1.8: 12000 };
const SKIES = ['night', 'dawn', 'dawn', 'day', 'day', 'day'];
const setup = $('#setup');
let su = null; // { i: krok, p: szkic profilu, can: czy można zamknąć }

const needSetup = () => !db.profile?.name;
function openSetup(can = false) {
  const p = db.profile || {};
  su = {
    i: 0,
    can,
    p: { name: '', sex: '', age: '', ht: '', act: '', goal: '', ...p, w: lastWeight(T) || p.w || '' },
  };
  setup.innerHTML = '<div class="pop-card" role="dialog" aria-modal="true" aria-labelledby="sq"></div>';
  setup.classList.add('on');
  fitSetup();
  document.body.style.overflow = 'hidden';
  for (const s of ['main', 'nav']) $(s).inert = true;
  drawSetup(0);
}
/* Okno mieści się nad klawiaturą telefonu. */
function fitSetup() {
  const v = window.visualViewport;
  if (!su || !v) return;
  setup.style.height = v.height + 'px';
  setup.style.top = v.offsetTop + 'px';
  setup.classList.toggle('tight', v.height < 600);
}
visualViewport?.addEventListener('resize', fitSetup);
visualViewport?.addEventListener('scroll', fitSetup);
/* Słońce przesuwa się po łuku do nowego kroku, a wynik kaloryczny odlicza w górę. */
function animateSetup(from, to) {
  if (calm()) return;
  const t0 = performance.now(),
    r = [0, STEP.length - 1],
    sunEl = $('.sun', setup),
    line = $('.gone', setup),
    kcal = $('#sukcal'),
    end = kcal && +kcal.dataset.n;
  const f = (t) => {
    if (!sunEl.isConnected) return;
    const q = Math.min(1, Math.max(0, (t - t0) / 650)),
      k = 1 - (1 - q) ** 3,
      p = arcPos(from + (to - from) * k, r);
    sunEl.setAttribute('transform', `translate(${p[0]} ${p[1]})`);
    line.setAttribute('d', arcTo(p));
    if (kcal) kcal.textContent = fmt(end * k);
    if (q < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
function closeSetup() {
  su = null;
  setup.classList.remove('on');
  setup.innerHTML = '';
  document.body.style.overflow = '';
  for (const s of ['main', 'nav']) $(s).inert = false;
}
const same = (a, b) =>
  a && ['sex', 'age', 'ht', 'w', 'act', 'goal'].every((k) => String(a[k]) === String(b[k]));
/* Przy samym dopisaniu imienia nie nadpisujemy celów ustawionych ręcznie. */
const setupResult = () => {
  if (same(db.profile, su.p)) return { ...calc(su.p), g: db.goals, kept: true };
  const r = calc(su.p);
  return { ...r, g: { ...r.g, steps: STEPS_FOR[su.p.act] || 8000 } };
};
const choices = (key, L) =>
  `<div class="choices" role="radiogroup" aria-labelledby="sq">${L.map(([v, t, d]) => `<button type="button" role="radio" aria-checked="${String(su.p[key]) === String(v)}" class="choice" data-a="suPick" data-k="${key}" data-v="${v}"><span class="g"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i>${ic('ok')}</i></button>`).join('')}</div>`;
const field = (l, n, u, a) =>
  `<label class="f">${l}<span class="unit"><input name="${n}" value="${h(su.p[n] === '' ? '' : f1(su.p[n]))}" ${a} autocomplete="off"><span>${u}</span></span></label>`;
const STEP = [
  () => [
    'Jak masz na imię?',
    'Ułożę plan pod Ciebie. Zajmie to około minuty, a dane zostaną tylko na tym urządzeniu.',
    `<label class="f">Imię<input name="name" value="${h(su.p.name)}" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="next"></label>${su.can ? '' : '<button type="button" class="link" data-a="restore">Mam kopię zapasową, wczytaj ją</button>'}`,
  ],
  () => [
    `Cześć, ${h(su.p.name)}. Jaka jest Twoja płeć?`,
    'Wzór na zapotrzebowanie kaloryczne liczy ją inaczej dla kobiet i mężczyzn.',
    choices('sex', SX),
  ],
  () => [
    'Podaj wiek, wzrost i wagę',
    'Z tych danych wyliczę, ile energii i wody potrzebujesz.',
    field('Wiek', 'age', 'lat', 'inputmode="numeric" enterkeyhint="next"') +
      field('Wzrost', 'ht', 'cm', dec) +
      field('Waga', 'w', 'kg', dec),
  ],
  () => ['Ile ruszasz się na co dzień?', 'Wybierz to, co pasuje do zwykłego tygodnia.', choices('act', ACT)],
  () => ['Jaki masz cel?', 'Możesz go zmienić w każdej chwili w zakładce Cele.', choices('goal', GOAL)],
  () => {
    const { g, note, rest, total, kept } = setupResult();
    return [
      `${h(su.p.name)}, oto Twoje cele`,
      kept
        ? 'Twoje dane się nie zmieniły, więc zostawiam dotychczasowe cele.'
        : 'Tyle potrzebujesz każdego dnia.',
      `<div class="card res"><small>Kalorie</small><p class="big"><span id="sukcal" data-n="${g.kcal}">${fmt(g.kcal)}</span> kcal</p><div class="mac">${[
        ['Białko', g.p],
        ['Tłuszcze', g.f],
        ['Węglowodany', g.c],
      ]
        .map(([n, v]) => `<div><small>${n}</small><b>${fmt(v)} g</b></div>`)
        .join(
          '',
        )}</div></div><div class="two res2"><div class="card"><small>Woda</small><strong>${f1(g.water / 1000)} l</strong></div><div class="card"><small>Kroki</small><strong>${fmt(g.steps)}</strong></div></div>${note ? `<p class="note"><b>${note}</b></p>` : ''}${kept ? '' : `<details><summary>Jak to policzyłem</summary><p class="note" style="margin-top:0">W spoczynku zużywasz około ${fmt(rest)} kcal, a z codziennym ruchem około ${fmt(total)} kcal (wzór Mifflina i St Jeora). Potem uwzględniłem cel. Białko to 1,6 g, a woda około 30 ml na kilogram masy ciała.</p></details>`}<p class="note">To szacunek, nie porada medyczna. W ciąży, podczas karmienia lub przy chorobie ustal cele z lekarzem.</p>`,
    ];
  },
];
function drawSetup(d = 0) {
  const i = su.i,
    n = STEP.length,
    [q, sub, body] = STEP[i](),
    r = [0, n - 1],
    p = arcPos(i, r);
  $('.pop-card', setup).innerHTML =
    `<form data-form="suNext" novalidate><header class="sky ${SKIES[i]}"><div class="skin"><div class="row sp"><button type="button" class="ic back" data-a="suBack" aria-label="Wstecz" ${i ? '' : 'style="visibility:hidden"'}>${ic('back')}</button><span class="stepno">Krok ${i + 1} z ${n}</span>${su.can ? `<button type="button" class="ic back" data-a="suClose" aria-label="Zamknij">${ic('x')}</button>` : '<span class="ic" style="visibility:hidden"></span>'}</div><svg class="suarc" viewBox="0 0 390 224" aria-hidden="true"><path class="base" d="${arcTo([AR.cx + AR.rx, AR.by])}"/><path class="gone" d="${arcTo(p)}"/>${Array.from(
      { length: n },
      (_, k) => {
        const [x, y] = arcPos(k, r);
        return `<circle class="pt ${k < i ? 'on' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`;
      },
    ).join(
      '',
    )}<g class="sun ${i ? '' : 'moon'}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><circle class="halo" r="27"/><circle class="disc" r="15"/></g></svg></div><svg class="hill" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true"><path class="far" d="M0 34C60 4 120 6 190 28S330 44 390 12V60H0z"/><path class="near" d="M0 52C70 26 150 30 220 44S340 52 390 36V61H0z"/></svg></header><div class="body ${d > 0 ? 'fwd' : d < 0 ? 'rev' : ''}"><h1 id="sq" tabindex="-1">${q}</h1><p class="mut">${sub}</p><div class="fields">${body}</div><p class="err" id="suerr" role="alert"></p></div><footer><button class="b main w">${i === n - 1 ? (su.can ? 'Zapisz cele' : 'Zaczynamy') : 'Dalej'}</button></footer></form>`;
  if (d) animateSetup(i - d, i);
  (i === 0 && matchMedia('(pointer:fine)').matches ? $('[name=name]', setup) : $('#sq')).focus({
    preventScroll: true,
  });
}
/* Zwraca false i pokazuje błąd przy polu, gdy krok nie jest uzupełniony. */
function readStep() {
  const p = su.p,
    val = (n) => $(`[name="${n}"]`, setup).value,
    choose = (k) => p[k] !== '' || (($('#suerr').textContent = 'Wybierz jedną z opcji.'), false);
  if (su.i === 0) {
    p.name = val('name').trim().replace(/\s+/g, ' ');
    return p.name ? true : (bad('name', 'Wpisz swoje imię.', setup), false);
  }
  if (su.i === 1) return choose('sex');
  if (su.i === 2) {
    for (const [n, lo, hi, m] of [
      ['age', 13, 100, 'Wpisz wiek od 13 do 100 lat.'],
      ['ht', 120, 230, 'Wpisz wzrost od 120 do 230 cm.'],
      ['w', 30, 300, 'Wpisz wagę od 30 do 300 kg.'],
    ]) {
      const v = num(val(n));
      if (v < lo || v > hi) return (bad(n, m, setup), false);
      p[n] = n === 'age' ? Math.floor(v) : v;
    }
    return true;
  }
  if (su.i === 3) return choose('act');
  if (su.i === 4) return choose('goal');
  return true;
}
const go = (d) => {
  su.i += d;
  drawSetup(d);
};
Object.assign(A_, {
  setup() {
    openSetup(true);
  },
  suClose() {
    closeSetup();
    render();
  },
  suBack() {
    if (su.i === 2) for (const n of ['age', 'ht', 'w']) su.p[n] = num($(`[name=${n}]`, setup).value) || '';
    go(-1);
  },
  suPick(v, b) {
    const k = b.dataset.k;
    su.p[k] = k === 'act' ? +v : v;
    for (const x of setup.querySelectorAll('.choice')) x.setAttribute('aria-checked', x === b);
    $('#suerr').textContent = '';
  },
  suNext() {
    if (!readStep()) return;
    if (su.i < STEP.length - 1) return go(1);
    const { g } = setupResult(),
      d = touch(T),
      old = db.profile,
      p = su.p,
      was = su.can;
    if (!old || old.w !== p.w) d.body = { waist: 0, sleep: 0, en: 0, ...d.body, w: p.w };
    db.profile = { ...p };
    setGoals({ ...g });
    save();
    move(() => {
      closeSetup();
      if (!was) {
        tab = 'today';
        cur = T;
      }
      render(1);
      if (!was) rise();
    });
    toast(was ? 'Zapisano cele' : 'Gotowe. Miłego dnia, ' + p.name);
  },
});
setup.addEventListener('click', (e) => {
  if (e.target === setup && su?.can) A_.suClose();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && su?.can && !dlg.open) A_.suClose();
});
