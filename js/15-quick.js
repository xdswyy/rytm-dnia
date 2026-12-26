// Szybkie dodawanie: zestawy, zwykłe wybory o tej porze i podpowiedzi na resztę dnia.
'use strict';
const strip2 = ({ ing, por, ...f }) => f;
const entry = (f, g, m) => ({ id: id(), n: f.n, g, ...at(f, g), meal: m, src: strip2(f) });
/* Co najczęściej pojawiało się w tym posiłku przez ostatnie 30 dni. */
function usual(m) {
  const c = new Map(),
    done = new Set(
      day()
        .food.filter((f) => f.meal === m)
        .map((f) => f.n),
    );
  for (let i = 1; i <= 30; i++)
    for (const f of db.days[add(cur, -i)]?.food || [])
      if (f.meal === m && f.src && !done.has(f.n)) {
        const x = c.get(f.n) || { f: f.src, g: f.g, n: 0 };
        x.n++;
        c.set(f.n, x);
      }
  return [...c.values()]
    .filter((x) => x.n > 1)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
}
let usualL = [];
const setK = (s) => s.items.reduce((a, x) => a + x.k, 0);
function quickSheet() {
  if (pick) return '';
  usualL = usual(meal);
  const S = [...db.sets].sort((a, b) => (b.meal === meal) - (a.meal === meal));
  return (
    (S.length
      ? `<h3 class="mt" style="margin-bottom:8px">Moje zestawy</h3><div class="list">${S.map((s) => `<div class="row"><button class="g" data-a="setPut" data-v="${s.id}"><b>${h(s.n)}</b><small>${s.items.length} ${plural(s.items.length, 'produkt', 'produkty', 'produktów')}, ${fmt(setK(s))} kcal</small></button><button class="ic p" data-a="setDel" data-v="${s.id}" aria-label="Usuń zestaw ${h(s.n)}">${ic('x')}</button><button class="ic" data-a="setPut" data-v="${s.id}" aria-label="Dodaj zestaw ${h(s.n)}">${ic('plus')}</button></div>`).join('')}</div>`
      : '') +
    (usualL.length
      ? `<h3 class="mt" style="margin-bottom:8px">Zwykle jesz to w tym posiłku</h3><div class="list">${usualL.map((x, i) => `<button class="row" data-a="usualPut" data-v="${i}"><span class="g"><b>${h(x.f.n)}</b><small>${fmt(x.g)} g, ${fmt((x.f.k * x.g) / 100)} kcal</small></span><i class="ic">${ic('plus')}</i></button>`).join('')}</div>`
      : '')
  );
}
/* Propozycje mieszczą się w pozostałych kaloriach i uzupełniają białko. */
const NOT =
  /surow|such|olej|oliwa|masło$|cukier|majonez|ketchup|piwo|wino|cola|odżywka|sok |miód|dżem|parmezan|siemię|czekolada|chipsy|kabanos|lody|drożdżówka|mielona|pizza|kebab|hamburger|frytki|sernik|bagietka|masło orz/i;
let sugL = [];
function suggest(d) {
  const g = d.goals,
    k = g.kcal - sum(d, 'k'),
    p = Math.max(0, g.p - sum(d, 'p')),
    eaten = new Set(d.food.map((f) => f.n)),
    seen = new Set(),
    own = new Set([...db.recipes, ...db.favs, ...db.recent].map((f) => f.n));
  const C = [...db.recipes, ...db.favs, ...db.recent, ...FOODS.filter((f) => !NOT.test(f.n))].filter(
    (f) => !eaten.has(f.n) && !seen.has(f.n) && seen.add(f.n) && f.g,
  );
  const need = p > 8 ? Math.max(0.07, p / Math.max(k, 1)) : 0;
  return C.map((f) => ({ ...at(f, f.g), food: f }))
    .filter((x) => x.k >= 60 && x.k <= k + 30)
    .map((x) => ({
      ...x,
      s:
        (need ? Math.min(1.6, x.p / x.k / need) : 0.6) +
        Math.min(1, x.k / Math.min(k, 350)) * 0.7 +
        (own.has(x.food.n) ? 0.6 : 0),
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3);
}
function sugHtml(d) {
  if (cur !== T || !d.food.length) return '';
  const k = d.goals.kcal - sum(d, 'k'),
    p = d.goals.p - sum(d, 'p');
  if (k < 90) return '';
  sugL = suggest(d);
  return sugL.length
    ? `<section class="card sug"><h2>Co jeszcze dziś?</h2><p class="mut">Zostało ${fmt(k)} kcal${p > 0 ? ` i ${fmt(p)} g białka` : ''}.</p>${sugL.map((x, i) => `<button class="row" data-a="sugPut" data-v="${i}"><span class="g"><b>${h(x.food.n)}</b><small>${fmt(x.food.g)} g, ${fmt(x.k)} kcal, białko ${f1(x.p)} g</small></span><i class="ic">${ic('plus')}</i></button>`).join('')}</section>`
    : '';
}
function putAll(L, m, msg) {
  const d = touch();
  d.food.push(...L);
  markAuto(d, (i) => i.type === 'meal' && i.meal === m);
  done();
  toast(msg, () => {
    d.food = d.food.filter((f) => !L.includes(f));
  });
}
Object.assign(A_, {
  usualPut(v) {
    const x = usualL[+v];
    putAll([entry(x.f, x.g, meal)], meal, 'Dodano: ' + x.f.n);
  },
  sugPut(v) {
    const x = sugL[+v];
    meal = mealNow();
    pick = null;
    portion(x.food);
  },
  setPut(v) {
    const s = db.sets.find((s) => s.id === v);
    putAll(
      s.items.map((f) => ({ ...clone(f), id: id(), meal })),
      meal,
      'Dodano zestaw: ' + s.n,
    );
  },
  setNew(v) {
    const F = day().food.filter((f) => f.meal === +v);
    sheet(
      'Nowy zestaw',
      `${inp('Nazwa', 'zn', 'Moje ' + MEALS[+v].toLowerCase(), 'maxlength="40"')}<p class="note">${F.map((f) => `${h(f.n)} ${fmt(f.g)} g`).join(', ')}</p><button class="b main w mt" data-a="setSave" data-v="${v}">Zapisz zestaw</button>`,
    );
  },
  setSave(v) {
    const n = V('zn').trim();
    if (!n) return bad('zn', 'Wpisz nazwę zestawu.');
    db.sets.push({ id: id(), n, meal: +v, items: clone(day().food.filter((f) => f.meal === +v)) });
    done('Zapisano zestaw. Znajdziesz go przy dodawaniu jedzenia.');
  },
  setDel(v) {
    const s = db.sets.find((s) => s.id === v);
    db.sets = db.sets.filter((x) => x !== s);
    save();
    foodSheet();
    toast('Usunięto zestaw', () => {
      db.sets.push(s);
      if (dlg.open) foodSheet();
    });
  },
});
