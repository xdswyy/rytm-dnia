// Dane: model, zapis w pamięci telefonu, dziennik błędów.
'use strict';

const fresh = () => ({
  v: 1,
  profile: null,
  goals: { kcal: 2000, p: 110, f: 67, c: 240, water: 2000, steps: 8000 },
  template: clone(TEMPLATE),
  days: {},
  foods: [],
  recipes: [],
  favs: [],
  recent: [],
  plans: clone(PLANS),
  shop: [],
  sets: [],
  habits: [],
  mods: { habits: true, caf: true },
  win: null,
  badges: {},
  chall: [],
  active: null,
  theme: '',
});
let db = fresh(),
  first = true,
  mem = false;
let broken = false;
const LOG = 'rytm-log',
  errs = () => {
    try {
      return JSON.parse(localStorage.getItem(LOG)) || [];
    } catch (e) {
      return [];
    }
  };
function logErr(m) {
  try {
    localStorage.setItem(
      LOG,
      JSON.stringify([...errs(), new Date().toISOString() + ' ' + String(m).slice(0, 300)].slice(-50)),
    );
  } catch (e) {}
}
try {
  const s = localStorage.getItem(KEY);
  if (s)
    try {
      db = { ...fresh(), ...JSON.parse(s) };
      first = false;
    } catch (e) {
      broken = true;
      localStorage.setItem(KEY + '-uszkodzone', s);
      logErr('Uszkodzone dane: ' + e.message);
    }
} catch (e) {
  mem = true;
}
function save() {
  laterBadges();
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    mem = false;
  } catch (e) {
    logErr('Zapis: ' + e.message);
    if (!mem) {
      mem = true;
      toast('Nie udało się zapisać danych. Zrób kopię w zakładce Cele.');
    }
  }
}
let T = iso(),
  cur = T,
  tab = 'today';
const blank = () => ({ items: [], food: [], water: 0, steps: 0, workouts: [], goals: { ...db.goals } });
const day = (d = cur) => db.days[d] || blank(),
  touch = (d = cur) => db.days[d] || (db.days[d] = blank());
/* Plany treningowe przypisane do dni tygodnia. Zastępują ogólny punkt „Trening” ze stałego planu. */
const plansOn = (w) => db.plans.filter((p) => p.days?.includes(w)).sort((a, b) => mn(a.t) - mn(b.t));
const isGeneric = (t) => t.type === 'train' && t.name === 'Trening' && !t.pid;
const planItem = (p) => ({
  id: id(),
  pid: p.id,
  t: p.t,
  name: p.name,
  type: 'train',
  meal: null,
  done: false,
});
const ruleItem = (t) => ({
  id: id(),
  tid: t.id,
  t: t.t,
  name: t.name,
  type: t.type,
  meal: t.meal,
  done: false,
});
/* Po zmianie planów poprawia dzisiejszy dzień. Zrobionych punktów nie rusza. */
function syncPlans() {
  const d = touch(T),
    w = dt(T).getDay(),
    on = plansOn(w);
  d.items = d.items.filter((i) => i.done || !i.pid || on.some((p) => p.id === i.pid));
  for (const p of on) {
    const i = d.items.find((i) => i.pid === p.id);
    if (!i) d.items.push(planItem(p));
    else if (!i.done) Object.assign(i, { t: p.t, name: p.name });
  }
  if (on.length) d.items = d.items.filter((i) => i.done || !isGeneric(i) || !i.tid);
  else
    for (const t of db.template)
      if (isGeneric(t) && t.days.includes(w) && !d.items.some((i) => i.tid === t.id))
        d.items.push(ruleItem(t));
}
function openToday() {
  T = iso();
  if (db.days[T]?.planned) return;
  const d = touch(T),
    w = dt(T).getDay();
  d.planned = true;
  d.items.push(
    ...db.template
      .filter(
        (t) =>
          t.days.includes(w) && !(isGeneric(t) && plansOn(w).length) && (!first || mn(t.t) >= nowM() - 30),
      )
      .map(ruleItem),
    ...plansOn(w).map(planItem),
  );
  first = false;
  save();
}
const sum = (d, k) => d.food.reduce((a, x) => a + x[k], 0);
const sorted = (d) => [...d.items].sort((a, b) => mn(a.t) - mn(b.t));
const TI = { meal: 'food', water: 'drop', train: 'train', task: 'flag', sleep: 'moon' };
const markAuto = (d, fn) => {
  const x = sorted(d).find((i) => !i.done && fn(i));
  if (x) x.done = true;
};
