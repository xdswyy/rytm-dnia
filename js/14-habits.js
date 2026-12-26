// Nawyki, kofeina i alkohol, okno jedzenia oraz przełączniki tych funkcji.
'use strict';
const HAB = [
  'Suplementy',
  'Czytanie',
  'Rozciąganie',
  'Dzień bez słodyczy',
  'Spacer',
  'Bez telefonu przed snem',
];
const CAF = [
    ['Kawa', 90],
    ['Espresso', 65],
    ['Herbata', 45],
    ['Energetyk', 80],
  ],
  ALC = [
    ['Piwo 500 ml', 2],
    ['Wino 150 ml', 1.4],
    ['Kieliszek 40 ml', 1.3],
  ];
const adult = () => (db.profile?.age ?? 18) >= 18;
const habOn = (h, d) => !!d?.habits?.includes(h.id);
function habStreak(x) {
  let s = cur,
    n = 0;
  if (!habOn(x, db.days[s])) s = add(s, -1);
  while (habOn(x, db.days[s])) {
    n++;
    s = add(s, -1);
  }
  return n;
}
function habitsHtml(d) {
  if (!db.mods.habits) return '';
  return `<div class="row sp hd"><h2>Nawyki</h2><button class="link" data-a="habNew">Dodaj nawyk</button></div>${
    db.habits.length
      ? `<div class="habs">${db.habits
          .map((x) => {
            const n = habStreak(x),
              on = habOn(x, d);
            return `<div class="hab ${on ? 'on' : ''}"><button role="checkbox" aria-checked="${on}" data-a="habTick" data-v="${x.id}"><i class="box">${ic('ok')}</i><span class="g"><b>${h(x.n)}</b><small>${n ? `${n} ${plural(n, 'dzień', 'dni', 'dni')} z rzędu` : 'Zacznij serię dziś'}</small></span></button><button class="ic p" data-a="habEdit" data-v="${x.id}" aria-label="Zmień nawyk ${h(x.n)}">${ic('dots')}</button></div>`;
          })
          .join('')}</div>`
      : `<div class="seg chips">${HAB.map((n) => `<button data-a="habQuick" data-v="${n}">${n}</button>`).join('')}</div>`
  }`;
}
/* Średni sen po dniach z daną używką i bez niej. Sen zapisany dziś dotyczy minionej nocy. */
function sleepAfter(key) {
  const a = [],
    b = [];
  for (const s in db.days) {
    const sl = db.days[s].body?.sleep,
      y = db.days[add(s, -1)];
    if (sl && y && has(y)) (y[key] ? a : b).push(sl);
  }
  const m = (x) => x.reduce((p, q) => p + q, 0) / x.length;
  return a.length >= 3 && b.length >= 3 ? [m(a), m(b)] : null;
}
function cafHtml(d) {
  if (!db.mods.caf) return '';
  return `<button class="card duo" data-a="cafS"><span><small>Kofeina</small><strong>${fmt(d.caf || 0)} mg</strong></span>${adult() ? `<span><small>Alkohol</small><strong>${f1(d.alc || 0)} porcji</strong></span>` : ''}${ic('plus')}</button>`;
}
const winMin = (w) => (mn(w.b) - mn(w.a) + 1440) % 1440;
function winHtml() {
  if (!db.win || !adult()) return '';
  const n = nowM(),
    { a, b } = db.win,
    on = n >= mn(a) && n < mn(b);
  return `<p class="winl"><i class="dot" style="background:var(${on ? '--move' : '--mut'})"></i>Okno jedzenia ${a} do ${b}. ${cur !== T ? '' : on ? `Otwarte jeszcze ${span(mn(b) - n)}.` : n < mn(a) ? `Zaczyna się o ${a}.` : 'Na dziś zamknięte. Jeśli jesteś głodny, zjedz.'}</p>`;
}
function modsHtml() {
  const sw = (k, t, s, on) =>
    `<button class="row" role="switch" aria-checked="${on}" data-a="mod" data-v="${k}"><span class="g"><b>${t}</b><small>${s}</small></span><i class="sw"></i></button>`;
  return `<h2 class="hd">Dodatkowe funkcje</h2><div class="list">${sw('habits', 'Nawyki', 'Lista w zakładce Dzień', db.mods.habits)}${sw('caf', adult() ? 'Kofeina i alkohol' : 'Kofeina', 'Licznik w zakładce Dzień', db.mods.caf)}${adult() ? `<button class="row" data-a="winS"><span class="g"><b>Okno jedzenia</b><small>${db.win ? `${db.win.a} do ${db.win.b}` : 'Wyłączone'}</small></span>${ic('next')}</button>` : ''}</div>`;
}
Object.assign(A_, {
  habTick(v) {
    const d = touch();
    d.habits = habOn({ id: v }, d) ? d.habits.filter((x) => x !== v) : [...(d.habits || []), v];
    save();
    render();
  },
  habQuick(v) {
    db.habits.push({ id: id(), n: v });
    save();
    render();
  },
  habNew() {
    const left = HAB.filter((n) => !db.habits.some((x) => x.n === n));
    sheet(
      'Nowy nawyk',
      `${inp('Nazwa', 'hn', '', 'maxlength="40" placeholder="np. 10 minut czytania"')}<button class="b main w mt" data-a="habSave">Dodaj nawyk</button>${left.length ? `<h3 class="mt">Propozycje</h3><div class="seg chips">${left.map((n) => `<button data-a="habPick" data-v="${n}">${n}</button>`).join('')}</div>` : ''}`,
    );
  },
  habPick(v) {
    $('[name=hn]', sh).value = v;
  },
  habEdit(v) {
    const x = db.habits.find((x) => x.id === v);
    sheet(
      'Nawyk',
      `${inp('Nazwa', 'hn', x.n, 'maxlength="40"')}<button class="b main w mt" data-a="habSave" data-v="${v}">Zapisz zmiany</button><button class="b w bad" style="margin-top:8px" data-a="habDel" data-v="${v}">Usuń nawyk</button>`,
    );
  },
  habSave(v) {
    const n = V('hn').trim();
    if (!n) return bad('hn', 'Wpisz nazwę nawyku.');
    const x = db.habits.find((x) => x.id === v);
    x ? (x.n = n) : db.habits.push({ id: id(), n });
    done(x ? 'Zapisano zmiany' : 'Dodano: ' + n);
  },
  habDel(v) {
    const x = db.habits.find((x) => x.id === v);
    db.habits = db.habits.filter((y) => y !== x);
    done();
    toast('Usunięto: ' + x.n, () => db.habits.push(x));
  },
  mod(v) {
    db.mods[v] = !db.mods[v];
    save();
    render();
  },
  cafS() {
    const d = day(),
      c = sleepAfter('caf'),
      a = adult() && sleepAfter('alc'),
      line = (t, r) =>
        `<p class="note"><b>${t}:</b> po takich dniach śpisz średnio ${f1(r[0])} h, po pozostałych ${f1(r[1])} h.</p>`;
    sheet(
      adult() ? 'Kofeina i alkohol' : 'Kofeina',
      `<div class="row sp"><h3>Kofeina</h3><b>${fmt(d.caf || 0)} mg</b></div><div class="seg chips">${CAF.map(([n, m]) => `<button data-a="cafAdd" data-v="${m}">${n}, ${m} mg</button>`).join('')}</div>${adult() ? `<div class="row sp mt"><h3>Alkohol</h3><b>${f1(d.alc || 0)} porcji</b></div><div class="seg chips">${ALC.map(([n, m]) => `<button data-a="alcAdd" data-v="${m}">${n}</button>`).join('')}</div>` : ''}<div class="btns mt"><button class="b g" data-a="cafZero" ${d.caf || d.alc ? '' : 'disabled'}>Wyzeruj ten dzień</button><button class="b main g" data-a="close">Gotowe</button></div>${c ? line('Kofeina a sen', c) : ''}${a ? line('Alkohol a sen', a) : ''}${c || a ? '<p class="note">To tylko zestawienie Twoich zapisów, a nie dowód, że jedno wynika z drugiego.</p>' : '<p class="note">Zapisuj też sen. Po kilku dniach zobaczysz tu zestawienie.</p>'}<p class="note">Wartości są przybliżone. ${adult() ? 'Jedna porcja to 10 g czystego alkoholu. EFSA podaje, że zdrowym dorosłym zwykle nie szkodzi do 400 mg kofeiny dziennie, a w ciąży do 200 mg.' : 'Dla dzieci i młodzieży EFSA podaje około 3 mg kofeiny dziennie na kilogram masy ciała.'}</p>`,
    );
  },
  cafAdd(v) {
    const d = touch();
    d.caf = (d.caf || 0) + +v;
    save();
    render();
    A_.cafS();
  },
  alcAdd(v) {
    const d = touch();
    d.alc = R(((d.alc || 0) + +v) * 10) / 10;
    save();
    render();
    A_.cafS();
  },
  cafZero() {
    const d = touch(),
      o = [d.caf, d.alc];
    d.caf = d.alc = 0;
    done();
    toast('Wyzerowano', () => {
      [d.caf, d.alc] = o;
    });
  },
  winS() {
    const w = db.win || { a: '08:00', b: '20:00' };
    sheet(
      'Okno jedzenia',
      `<p class="mut">Godziny, w których zwykle jesz. Apka tylko je przypomina i niczego nie blokuje.</p><div class="two">${inp('Od', 'wa1', w.a, 'type="time"')}${inp('Do', 'wb1', w.b, 'type="time"')}</div><button class="b main w mt" data-a="winSave">Zapisz</button>${db.win ? '<button class="b w bad" style="margin-top:8px" data-a="winOff">Wyłącz</button>' : ''}<p class="note">Najkrótsze okno to 10 godzin. Przy cukrzycy, w ciąży lub gdy masz trudną relację z jedzeniem, nie ograniczaj godzin bez rozmowy z lekarzem.</p>`,
    );
  },
  winSave() {
    const w = { a: V('wa1'), b: V('wb1') };
    if (!w.a) return bad('wa1', 'Wybierz godzinę.');
    if (!w.b || mn(w.b) <= mn(w.a)) return bad('wb1', 'Koniec musi być później niż początek.');
    if (winMin(w) < 600) return bad('wb1', 'Okno musi mieć co najmniej 10 godzin.');
    db.win = w;
    done('Zapisano okno jedzenia');
  },
  winOff() {
    db.win = null;
    done('Wyłączono okno jedzenia');
  },
});
