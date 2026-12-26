// Kopia zapasowa, kalendarz i obliczanie celów.
'use strict';

async function out(name, type, txt) {
  const f = new File([txt], name, { type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try {
      await navigator.share({ files: [f] });
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
  return true;
}
/* Stały plan razem z planami treningowymi, bez dni, w których plan zastępuje ogólny „Trening”. */
const weekRules = () => [
  ...db.template.map((t) => (isGeneric(t) ? { ...t, days: t.days.filter((d) => !plansOn(d).length) } : t)),
  ...db.plans
    .filter((p) => p.days?.length)
    .map((p) => ({ id: 'plan-' + p.id, pid: p.id, t: p.t, name: p.name, type: 'train', days: p.days })),
];
function ics() {
  const D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'],
    z = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' '),
    st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rytm dnia//PL',
    'CALSCALE:GREGORIAN',
    ...weekRules()
      .filter((t) => t.days.length)
      .flatMap((t) => {
        let s = T;
        while (!t.days.includes(dt(s).getDay())) s = add(s, 1);
        return [
          'BEGIN:VEVENT',
          `UID:${t.id}@rytm-dnia`,
          `DTSTAMP:${st}`,
          `DTSTART:${s.replace(/-/g, '')}T${t.t.replace(':', '')}00`,
          'DURATION:PT15M',
          `RRULE:FREQ=WEEKLY;BYDAY=${t.days.map((d) => D[d]).join(',')}`,
          `SUMMARY:${z(t.name)}`,
          'TRANSP:TRANSPARENT',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:${z(t.name)}`,
          'TRIGGER:PT0M',
          'END:VALARM',
          'END:VEVENT',
        ];
      }),
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
const N = (v, d = 0) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : d),
  A = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []),
  S = (v) => String(v ?? '').slice(0, 120),
  I = (v) => S(v).replace(/[^\w-]/g, '') || id(),
  TM = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '12:00');
const DAY = /^\d{4}-\d\d-\d\d$/;
function sane(o) {
  if (!o || typeof o !== 'object' || o.v !== 1 || !o.days) throw 0;
  const g = (x) => Object.fromEntries(Object.entries(fresh().goals).map(([k, v]) => [k, N(x?.[k], v) || v])),
    mt = (x) => ({ k: N(x.k), p: N(x.p), f: N(x.f), c: N(x.c), g: N(x.g, 100) }),
    fd = (x) => ({
      id: I(x.id),
      n: S(x.n),
      ...(x.b ? { b: S(x.b) } : {}),
      ...(x.code ? { code: S(x.code).replace(/\D/g, '') } : {}),
      ...mt(x),
    }),
    ty = (x) => (TY.some((t) => t[0] === x) ? x : 'task'),
    ml = (x) => ([0, 1, 2, 3].includes(x) ? x : null),
    dd = (x) => (Array.isArray(x) ? x.filter((n) => [0, 1, 2, 3, 4, 5, 6].includes(n)) : []),
    pe = (x) => ({ n: S(x.n), s: N(x.s, 3), r: N(x.r, 10), rest: N(x.rest, 60) });
  const days = {};
  for (const [k, d] of Object.entries(o.days))
    if (/^\d{4}-\d\d-\d\d$/.test(k) && d)
      days[k] = {
        planned: !!d.planned,
        goals: g(d.goals),
        ...(Array.isArray(d.habits) ? { habits: d.habits.map(I) } : {}),
        ...(d.caf ? { caf: N(d.caf) } : {}),
        ...(d.alc ? { alc: N(d.alc) } : {}),
        water: N(d.water),
        steps: N(d.steps),
        items: A(d.items).map((i) => ({
          id: I(i.id),
          tid: i.tid ? I(i.tid) : undefined,
          pid: i.pid ? I(i.pid) : undefined,
          t: TM(i.t),
          name: S(i.name),
          type: ty(i.type),
          meal: ml(i.meal),
          done: !!i.done,
          skip: !!i.skip,
        })),
        food: A(d.food).map((f) => ({
          ...fd(f),
          meal: ml(f.meal) ?? 3,
          ...(f.src ? { src: fd(f.src) } : {}),
        })),
        ...(d.body && typeof d.body === 'object'
          ? {
              body: {
                w: N(d.body.w),
                waist: N(d.body.waist),
                sleep: N(d.body.sleep),
                en: Math.min(5, R(N(d.body.en))),
              },
            }
          : {}),
        workouts: A(d.workouts).map((w) => ({
          id: I(w.id),
          pid: w.pid ? I(w.pid) : undefined,
          name: S(w.name),
          min: N(w.min),
          ex: A(w.ex).map((e) => ({ n: S(e.n), sets: A(e.sets).map((s) => ({ kg: N(s.kg), r: N(s.r) })) })),
        })),
      };
  return {
    ...fresh(),
    profile:
      o.profile && typeof o.profile === 'object'
        ? {
            sex: o.profile.sex === 'k' ? 'k' : 'm',
            age: N(o.profile.age),
            ht: N(o.profile.ht),
            w: N(o.profile.w),
            act: N(o.profile.act, 1.4),
            goal: ['lose', 'keep', 'gain'].includes(o.profile.goal) ? o.profile.goal : 'keep',
            name: S(o.profile.name).slice(0, 30),
          }
        : null,
    goals: g(o.goals),
    template: A(o.template).map((t) => ({
      id: I(t.id),
      t: TM(t.t),
      name: S(t.name),
      type: ty(t.type),
      meal: ml(t.meal),
      days: dd(t.days),
    })),
    days,
    foods: A(o.foods).map(fd),
    recipes: A(o.recipes).map((r) => ({ ...fd(r), por: N(r.por, 1) || 1, ing: A(r.ing).map(fd) })),
    favs: A(o.favs).map(fd),
    recent: A(o.recent).map(fd),
    shop: A(o.shop).map((x) => ({ id: I(x.id), n: S(x.n), g: N(x.g), ok: !!x.ok })),
    habits: A(o.habits).map((x) => ({ id: I(x.id), n: S(x.n) })),
    sets: A(o.sets).map((x) => ({
      id: I(x.id),
      n: S(x.n),
      meal: ml(x.meal) ?? 0,
      items: A(x.items).map((f) => ({
        ...fd(f),
        meal: ml(f.meal) ?? 0,
        ...(f.src ? { src: fd(f.src) } : {}),
      })),
    })),
    mods: { habits: o.mods?.habits !== false, caf: o.mods?.caf !== false },
    win:
      o.win && TM(o.win.a) === o.win.a && TM(o.win.b) === o.win.b && winMin(o.win) >= 600
        ? { a: o.win.a, b: o.win.b }
        : null,
    badges: Object.fromEntries(
      BDG.filter((b) => DAY.test(o.badges?.[b[0]])).map((b) => [b[0], o.badges[b[0]]]),
    ),
    chall: A(o.chall)
      .filter((c) => CH0.some((x) => x[0] === c.k) && DAY.test(c.s))
      .map((c) => ({ k: c.k, s: c.s, ...(DAY.test(c.won) ? { won: c.won } : {}) })),
    plans: A(o.plans).map((p) => ({
      id: I(p.id),
      name: S(p.name),
      days: dd(p.days),
      t: p.t ? TM(p.t) : '18:00',
      ex: A(p.ex).map(pe),
    })),
    theme: ['light', 'dark'].includes(o.theme) ? o.theme : '',
  };
}

function calc(p) {
  const b = 10 * p.w + 6.25 * p.ht - 5 * p.age + (p.sex === 'k' ? -161 : 5),
    bmi = p.w / (p.ht / 100) ** 2;
  let g = p.goal,
    note = '';
  if (g === 'lose' && p.age < 18) {
    g = 'keep';
    note = 'Poniżej 18 lat nie obliczamy deficytu. O zmianie wagi porozmawiaj z lekarzem lub dietetykiem.';
  } else if (g === 'lose' && bmi < 20) {
    g = 'keep';
    note = 'Przy tej wadze i wzroście ustawiliśmy utrzymanie wagi, bez deficytu.';
  }
  const k = R(Math.max(b, 1200, b * p.act * { lose: 0.85, keep: 1, gain: 1.1 }[g]) / 10) * 10,
    pr = R(Math.min(p.w, 25 * (p.ht / 100) ** 2) * 1.6),
    f = R((k * 0.3) / 9);
  return {
    note,
    rest: b,
    total: b * p.act,
    g: {
      kcal: k,
      p: pr,
      f,
      c: Math.max(0, R((k - pr * 4 - f * 9) / 4)),
      water: Math.min(3500, Math.max(1500, R((p.w * 30) / 250) * 250)),
      steps: db.goals.steps,
    },
  };
}
const setGoals = (g) => {
  db.goals = g;
  touch(T).goals = { ...g };
};
