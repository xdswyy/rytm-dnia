// Odznaki i wyzwania. Żadna nie nagradza jedzenia mniej.
'use strict';
const daysL = () => Object.keys(db.days).filter((s) => s <= T);
const count = (fn) => daysL().filter((s) => fn(db.days[s])).length;
function best(fn) {
  let m = 0,
    n = 0,
    p = '';
  for (const s of daysL().sort()) {
    if (!fn(db.days[s])) {
      n = 0;
      p = '';
      continue;
    }
    n = p && add(p, 1) === s ? n + 1 : 1;
    p = s;
    m = Math.max(m, n);
  }
  return m;
}
const okW = (d) => d.water >= d.goals.water,
  okS = (d) => d.steps >= d.goals.steps,
  okZ = (d) => (d.body?.sleep || 0) >= 7,
  wks = () => daysL().reduce((a, s) => a + db.days[s].workouts.length, 0);
const BDG = [
  ['w1', 'Pierwszy trening', 'train', 1, wks],
  ['w10', '10 treningów', 'train', 10, wks],
  ['w50', '50 treningów', 'train', 50, wks],
  ['w100', '100 treningów', 'train', 100, wks],
  ['h7', '7 dni wody z rzędu', 'drop', 7, () => best(okW)],
  ['h30', '30 dni z wodą', 'drop', 30, () => count(okW)],
  ['s1', 'Cel kroków', 'steps', 1, () => count(okS)],
  ['s20', '20 razy cel kroków', 'steps', 20, () => count(okS)],
  ['z7', '7 dobrych nocy', 'moon', 7, () => count(okZ)],
  ['d7', '7 dni zapisu z rzędu', 'hist', 7, () => best(has)],
  ['d30', '30 dni zapisu z rzędu', 'hist', 30, () => best(has)],
  ['r5', '5 własnych przepisów', 'food', 5, () => db.recipes.length],
];
const CH0 = [
  ['water', '7 dni z wypitą wodą', 'Osiągnij cel wody 7 razy w 10 dni', 'drop', 7, 10, (d) => +okW(d)],
  [
    'work',
    '10 treningów w 30 dni',
    'Liczy się każda zapisana aktywność',
    'train',
    10,
    30,
    (d) => d.workouts.length,
  ],
  ['steps', '5 razy cel kroków', 'W ciągu 7 dni', 'steps', 5, 7, (d) => +okS(d)],
  ['sleep', '7 nocy po 7 godzin', 'W ciągu 10 dni', 'moon', 7, 10, (d) => +okZ(d)],
  ['hab', '20 odhaczonych nawyków', 'W ciągu 14 dni', 'ok', 20, 14, (d) => d.habits?.length || 0],
];
function chState(c) {
  const [k, n, s, i, goal, len, fn] = CH0.find((x) => x[0] === c.k),
    end = add(c.s, len - 1);
  let v = 0;
  for (let j = 0; j < len; j++) {
    const d = db.days[add(c.s, j)];
    if (d && add(c.s, j) <= T) v += fn(d);
  }
  return {
    k,
    n,
    s,
    i,
    goal,
    v: Math.min(v, goal),
    won: v >= goal,
    over: T > end,
    left: Math.max(0, R((dt(end) - dt(T)) / 864e5) + 1),
  };
}
let bT;
function checkBadges(quiet) {
  let n = null;
  for (const [k, name, , goal, fn] of BDG)
    if (!db.badges[k] && fn() >= goal) {
      db.badges[k] = T;
      n = name;
    }
  for (const c of db.chall)
    if (!c.won && chState(c).won) {
      c.won = T;
      n = 'wyzwanie ' + chState(c).n;
    }
  if (!n) return;
  save();
  if (!quiet) {
    toast('Zdobyte: ' + n);
    if (tab === 'hist' && !dlg.open) render();
  }
}
const laterBadges = () => {
  clearTimeout(bT);
  bT = setTimeout(() => checkBadges(!!su), 900);
};
const bdgHtml = ([k, n, i, goal, fn]) => {
  const on = db.badges[k],
    v = Math.min(goal, fn());
  return `<div class="bdg ${on ? 'on' : ''}"><i>${ic(i)}<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><circle class="v" cx="40" cy="40" r="36" pathLength="1" stroke-dasharray="${on ? 1 : v / goal} 2" style="${v ? '' : 'opacity:0'}"/></svg></i><b>${n}</b><small>${on ? dshort(on) : `${v} z ${goal}`}</small></div>`;
};
function awardsHtml() {
  const act = db.chall.map((c) => ({ c, x: chState(c) })),
    got = BDG.filter((b) => db.badges[b[0]]),
    next = BDG.filter((b) => !db.badges[b[0]]);
  return `<div class="row sp hd"><h2>Wyzwania</h2><button class="link" data-a="chS">Wybierz wyzwanie</button></div>${act.length ? `<div class="list">${act.map(({ c, x }) => `<div class="row"><i class="chi">${ic(x.won ? 'ok' : x.i)}</i><span class="g"><b>${x.n}</b><small>${x.won ? 'Ukończone' : x.over ? `Koniec czasu, ${x.v} z ${x.goal}` : `${x.v} z ${x.goal}, ${x.left === 1 ? 'ostatni dzień' : `jeszcze ${x.left} dni`}`}</small><span class="bar" style="--c:var(--move)"><i style="--v:${x.v / x.goal}"></i></span></span><button class="ic p" data-a="chDel" data-v="${c.k}" aria-label="Usuń wyzwanie ${x.n}">${ic('x')}</button></div>`).join('')}</div>` : '<p class="mut">Podejmij krótkie wyzwanie, a apka policzy postęp.</p>'}
<div class="row sp hd"><h2>Odznaki</h2><button class="link" data-a="bdgS">Wszystkie (${got.length} z ${BDG.length})</button></div><div class="bdgs">${[...got.slice(-4).reverse(), ...next].slice(0, 4).map(bdgHtml).join('')}</div>`;
}
Object.assign(A_, {
  bdgS() {
    sheet('Odznaki', `<div class="bdgs all">${BDG.map(bdgHtml).join('')}</div>`);
  },
  chS() {
    sheet(
      'Wyzwania',
      `<div class="list">${CH0.map(([k, n, s, i]) => {
        const c = db.chall.find((c) => c.k === k),
          on = c && !chState(c).over && !chState(c).won;
        return `<div class="row"><i class="chi">${ic(i)}</i><span class="g"><b>${n}</b><small>${s}</small></span><button class="b ${on ? '' : 'main'}" data-a="chGo" data-v="${k}" ${on ? 'disabled' : ''}>${on ? 'Trwa' : 'Start'}</button></div>`;
      }).join('')}</div>`,
    );
  },
  chGo(v) {
    db.chall = [...db.chall.filter((c) => c.k !== v), { k: v, s: T }];
    done('Wyzwanie rozpoczęte');
  },
  chDel(v) {
    const c = db.chall.find((c) => c.k === v);
    db.chall = db.chall.filter((x) => x !== c);
    save();
    render();
    toast('Usunięto wyzwanie', () => db.chall.push(c));
  },
});
