// Wszystkie akcje przycisków.
'use strict';

const press = (b) => {
  b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
};
const find = (v) => day().items.find((i) => i.id === v);
const goto = (d) => {
  cur = d > T ? T : d;
};
const A_ = {
  close,
  undo() {
    undo?.();
    undo = null;
    $('#toast').classList.remove('on');
    save();
    render();
  },
  yes() {
    const f = yes;
    close();
    f();
  },
  tab(v) {
    move(() => {
      tab = v;
      render(1);
    });
  },
  day(v) {
    move(() => {
      goto(v);
      render();
    });
  },
  goDay(v) {
    move(() => {
      goto(v);
      tab = 'today';
      render(1);
    });
  },
  mon(v) {
    const d = dt(hmo + '-15');
    d.setMonth(d.getMonth() + +v);
    const x = iso(d).slice(0, 7);
    if (x <= T.slice(0, 7)) {
      hmo = x;
      render();
    }
  },
  tick(v) {
    const i = find(v);
    i.done = !i.done;
    i.skip = false;
    save();
    popped = i.done ? v : '';
    render();
    popped = '';
  },
  itWater(v) {
    const d = touch(),
      i = find(v);
    d.water += 250;
    i.done = true;
    save();
    render();
    toast('Dodano 250 ml', () => {
      d.water = Math.max(0, d.water - 250);
      i.done = false;
    });
  },
  shift(v) {
    const i = find(v);
    sheet(
      'Przesuń: ' + i.name,
      `<div class="btns">${[15, 30, 60, 120].map((m) => `<button class="b g" data-a="sh" data-v="${v}" data-m="${m}">Za ${span(m)}</button>`).join('')}</div>${inp('Albo o konkretnej godzinie', 'st', hm(nowM() + 30), 'type="time"')}<button class="b main w mt" data-a="sh" data-v="${v}">Przesuń</button><button class="b w" style="margin-top:8px" data-a="skip" data-v="${v}">Pomiń dziś</button>`,
    );
  },
  sh(v, b) {
    const i = find(v),
      o = i.t,
      t = b.dataset.m ? hm(nowM() + +b.dataset.m) : V('st');
    if (!t) return;
    i.t = t;
    i.skip = false;
    done();
    toast('Przesunięto na ' + t, () => {
      i.t = o;
    });
  },
  skip(v) {
    const i = find(v);
    i.skip = true;
    done();
    toast('Pominięto: ' + i.name, () => {
      i.skip = false;
    });
  },
  item(v) {
    itemSheet(v ? find(v) : null, false);
  },
  tpl(v) {
    itemSheet(v ? db.template.find((t) => t.id === v) : null, true);
  },
  ty(v, b) {
    press(b);
    $('#mw').hidden = v !== 'meal';
  },
  im(v, b) {
    press(b);
  },
  rep(v, b) {
    press(b);
  },
  pm(v, b) {
    press(b);
  },
  tg(v, b) {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  },
  itemSave() {
    const type = segV('ty'),
      m = +segV('im'),
      n =
        V('name').trim() ||
        (type === 'meal' ? MEALS[m] : type === 'train' ? 'Trening' : type === 'water' ? 'Woda' : ''),
      t = V('t');
    if (!n) return bad('name', 'Wpisz nazwę punktu.');
    if (!t) return bad('t', 'Wybierz godzinę.');
    const o = { t, name: n, type, meal: type === 'meal' ? m : null },
      d = touch(T);
    let x = edit.x;
    if (edit.tpl) {
      o.days = [...sh.querySelectorAll('[data-a=tg][aria-pressed=true]')].map((b) => +b.dataset.v);
      if (!o.days.length) return toast('Wybierz co najmniej jeden dzień.');
      if (x) Object.assign(x, o);
      else db.template.push((x = { id: id(), ...o }));
      const has = o.days.includes(dt(T).getDay()),
        i = d.items.find((i) => i.tid === x.id),
        { days, ...y } = o;
      if (i && !i.done) {
        if (has) Object.assign(i, y);
        else d.items = d.items.filter((z) => z !== i);
      } else if (!i && has) d.items.push({ id: id(), tid: x.id, ...y, done: false });
      syncPlans();
    } else if (x) Object.assign(x, o);
    else {
      let tid;
      if (segV('rep') === '1') {
        tid = id();
        db.template.push({ id: tid, ...o, days: [0, 1, 2, 3, 4, 5, 6] });
      }
      d.items.push({ id: id(), tid, ...o, done: false });
    }
    done(edit.x ? 'Zapisano zmiany' : 'Dodano: ' + n);
  },
  itemDel() {
    const { x, tpl } = edit;
    if (tpl) {
      db.template = db.template.filter((t) => t !== x);
      const d = touch(T),
        g = d.items.filter((i) => i.tid === x.id && !i.done);
      d.items = d.items.filter((i) => !g.includes(i));
      done();
      toast('Usunięto: ' + x.name, () => {
        db.template.push(x);
        d.items.push(...g);
      });
    } else {
      const d = touch();
      d.items = d.items.filter((i) => i !== x);
      done();
      toast('Usunięto: ' + x.name, () => d.items.push(x));
    }
  },
  addFood(v) {
    meal = +v;
    pick = null;
    foodSheet();
  },
  web() {
    webSearch();
  },
  scan,
  food(v) {
    portion(res[+v]);
  },
  own(v, b) {
    own(b.dataset.code, $('#q')?.value || '');
  },
  code: byCode,
  codeGo() {
    byCode(V('cd'));
  },
  ownSave(v, b) {
    const f = {
      id: b.dataset.id || 'w' + id(),
      n: V('n').trim(),
      k: num(V('k')),
      p: num(V('p')),
      f: num(V('f')),
      c: num(V('c')),
      g: num(V('g')) || 100,
    };
    if (!f.n) return bad('n', 'Wpisz nazwę produktu.');
    if (V('k').trim() === '') return bad('k', 'Wpisz kalorie na 100 g.');
    if (f.k > 900 || f.p + f.f + f.c > 105)
      return bad('k', 'Sprawdź wartości, w 100 g nie może być aż tyle.');
    if (b.dataset.code) f.code = b.dataset.code;
    if (b.dataset.id) {
      for (const k of ['foods', 'favs', 'recent']) db[k] = db[k].map((x) => (x.id === f.id ? f : x));
    } else db.foods.unshift(f);
    save();
    render();
    if (ownBack) {
      A_.mine();
      toast('Zapisano produkt');
    } else portion(f);
  },
  pg(v) {
    $('#pg').value = v;
    live();
  },
  put() {
    const g = num($('#pg').value),
      { f, entry } = sel;
    if (!g) return bad('g', 'Wpisz ilość większą od zera.');
    const x = at(f, g);
    if (pick) {
      rec.ing.push({ id: f.id, n: f.n, g, ...x });
      return recSheet();
    }
    const m = +segV('pm');
    if (entry) Object.assign(entry, { g, ...x, meal: m });
    else {
      const { ing, por, ...src } = f,
        d = touch();
      d.food.push({ id: id(), n: f.n, g, ...x, meal: m, src });
      db.recent = [src, ...db.recent.filter((r) => fkey(r) !== fkey(f))].slice(0, 30);
      markAuto(d, (i) => i.type === 'meal' && i.meal === m);
    }
    done(entry ? 'Zapisano zmiany' : 'Dodano: ' + f.n);
  },
  editEntry(v) {
    const e = day().food.find((f) => f.id === v),
      b = e.src || {
        id: e.id,
        n: e.n,
        k: (e.k / e.g) * 100,
        p: (e.p / e.g) * 100,
        f: (e.f / e.g) * 100,
        c: (e.c / e.g) * 100,
        g: e.g,
      };
    pick = null;
    portion(b, e);
  },
  delEntry() {
    const e = sel.entry,
      d = touch();
    d.food = d.food.filter((f) => f !== e);
    done();
    toast('Usunięto: ' + e.n, () => d.food.push(e));
  },
  delFood() {
    const f = sel.f,
      z = (k) => (db[k] = db[k].filter((x) => x !== f && x.id !== f.id));
    ['foods', 'favs', 'recent'].forEach(z);
    save();
    foodSheet();
    toast('Usunięto: ' + f.n);
  },
  mineDel(v) {
    sel = { f: db.foods.find((f) => f.id === v) };
    A_.delFood();
    render();
    A_.mine();
  },
  fav(v, b) {
    const { f } = sel,
      on = db.favs.some((x) => fkey(x) === fkey(f));
    db.favs = on ? db.favs.filter((x) => fkey(x) !== fkey(f)) : [{ ...f }, ...db.favs];
    save();
    b.setAttribute('aria-pressed', !on);
    $('span', b).textContent = on ? 'Dodaj do ulubionych' : 'Usuń z ulubionych';
  },
  copyMeal(v) {
    const m = +v,
      d = touch(),
      L = day(add(cur, -1))
        .food.filter((f) => f.meal === m)
        .map((f) => ({ ...clone(f), id: id() }));
    d.food.push(...L);
    markAuto(d, (i) => i.type === 'meal' && i.meal === m);
    save();
    render();
    toast('Skopiowano: ' + MEALS[m], () => {
      d.food = d.food.filter((f) => !L.includes(f));
    });
  },
  recipe(v) {
    rec = v ? clone(db.recipes.find((r) => r.id === v)) : { n: '', por: 1, ing: [] };
    recSheet();
  },
  recAdd() {
    keepRec();
    pick = rec;
    foodSheet();
  },
  recDel(v) {
    keepRec();
    rec.ing.splice(+v, 1);
    recSheet();
  },
  recSave() {
    keepRec();
    const t = rt();
    if (!rec.n.trim()) return bad('rn', 'Wpisz nazwę przepisu.');
    if (!t.g) return toast('Dodaj co najmniej jeden składnik.');
    const r = {
        id: rec.id || 'r' + id(),
        n: rec.n.trim(),
        por: rec.por,
        ing: rec.ing,
        k: (t.k / t.g) * 100,
        p: (t.p / t.g) * 100,
        f: (t.f / t.g) * 100,
        c: (t.c / t.g) * 100,
        g: R(t.g / rec.por),
      },
      i = db.recipes.findIndex((x) => x.id === r.id);
    i < 0 ? db.recipes.push(r) : (db.recipes[i] = r);
    for (const k of ['favs', 'recent'])
      db[k] = db[k].map((x) => {
        if (x.id !== r.id) return x;
        const { ing, por, ...y } = r;
        return y;
      });
    done('Zapisano przepis');
  },
  recEat() {
    const r = db.recipes.find((r) => r.id === rec.id);
    meal = mealNow();
    portion(r);
  },
  recRm() {
    const r = db.recipes.find((r) => r.id === rec.id);
    db.recipes = db.recipes.filter((x) => x !== r);
    done();
    toast('Usunięto przepis', () => db.recipes.push(r));
  },
  water(v) {
    const d = touch(),
      n = +v;
    d.water += n;
    save();
    render();
    toast(`Dodano ${n} ml`, () => {
      d.water = Math.max(0, d.water - n);
    });
  },
  waterS() {
    sheet(
      'Woda',
      `<p class="big num">${fmt(day().water)} <span class="mut" style="font-size:1rem">ml</span></p><div class="btns mt">${[150, 250, 330, 500].map((n) => `<button class="b g" data-a="waterAdd" data-v="${n}">+${n}</button>`).join('')}</div>${inp('Albo ustaw całość na ten dzień (ml)', 'wa', day().water, 'inputmode="numeric"')}<button class="b main w mt" data-a="waterSet">Zapisz</button>`,
    );
  },
  waterAdd(v) {
    close();
    A_.water(v);
  },
  waterSet() {
    touch().water = Math.min(20000, R(num(V('wa'))));
    done('Zapisano wodę');
  },
  stepsS() {
    sheet(
      'Kroki',
      `${inp('Liczba kroków tego dnia', 'sp', day().steps || '', 'inputmode="numeric" id="sp"')}<div class="btns mt"><button class="b g" data-a="paste">Wklej ze schowka</button><button class="b main g" data-a="stepsSave">Zapisz</button></div><section><h3>Szybciej, przez Skróty</h3><p class="note" style="margin-top:4px">Aplikacja z przeglądarki nie ma dostępu do aplikacji Zdrowie. Możesz to obejść jednym skrótem:</p><ol class="note" style="padding-left:20px"><li>W aplikacji Skróty utwórz nowy skrót.</li><li>Dodaj czynność, która znajduje próbki danych zdrowotnych. Wybierz kroki z dzisiaj.</li><li>Dodaj obliczanie statystyk i wybierz sumę.</li><li>Dodaj kopiowanie do schowka.</li></ol><p class="note">Potem uruchom skrót, wróć tutaj i dotknij „Wklej ze schowka”. Jeśli nosisz też zegarek, porównaj wynik z aplikacją Zdrowie, bo suma może liczyć kroki podwójnie.</p></section>`,
    );
  },
  async paste() {
    try {
      const t = (await navigator.clipboard.readText())
          .trim()
          .replace(/[.,]\d{1,2}$/, '')
          .replace(/[^\d]/g, ''),
        n = +t;
      if (!n || n > 200000) return toast('W schowku nie ma liczby kroków.');
      $('#sp').value = n;
    } catch (e) {
      toast('Brak dostępu do schowka. Wpisz liczbę ręcznie.');
    }
  },
  stepsSave() {
    touch().steps = Math.min(200000, R(num(V('sp'))));
    done('Zapisano kroki');
  },
  goals() {
    const g = db.goals;
    sheet(
      'Dzienne cele',
      `<div class="two">${[
        ['Kalorie (kcal)', 'kcal'],
        ['Białko (g)', 'p'],
        ['Tłuszcze (g)', 'f'],
        ['Węglowodany (g)', 'c'],
        ['Woda (ml)', 'water'],
        ['Kroki', 'steps'],
      ]
        .map(([l, k]) => inp(l, k, g[k], 'inputmode="numeric"'))
        .join('')}</div><button class="b main w mt" data-a="goalsSave">Zapisz cele</button>`,
    );
  },
  goalsSave() {
    const g = {};
    for (const k in db.goals) {
      g[k] = R(num(V(k)));
      if (!g[k]) return bad(k, 'Wpisz liczbę większą od zera.');
    }
    if (g.kcal < 1200)
      return bad('kcal', 'Najniższy cel to 1200 kcal. Niższy ustal z lekarzem lub dietetykiem.');
    setGoals(g);
    done('Zapisano cele');
  },
  cardio() {
    sheet(
      'Inna aktywność',
      `${inp('Co robisz', 'cn', '', 'list="cl" maxlength="60"')}<datalist id="cl">${['Spacer', 'Bieg', 'Rower', 'Pływanie', 'Joga', 'Rozciąganie', 'Piłka nożna'].map((x) => `<option value="${x}">`).join('')}</datalist>${inp('Czas (min)', 'cm2', '30', 'inputmode="numeric"')}<button class="b main w mt" data-a="cardioSave">Zapisz aktywność</button>`,
    );
  },
  cardioSave() {
    const n = V('cn').trim(),
      m = R(num(V('cm2')));
    if (!n) return bad('cn', 'Wpisz rodzaj aktywności.');
    if (!m) return bad('cm2', 'Wpisz czas w minutach.');
    const d = touch();
    d.workouts.push({ id: id(), name: n, min: m, ex: [] });
    markAuto(d, (i) => i.type === 'train' && !i.pid);
    done('Zapisano: ' + n);
  },
  wView(v) {
    const w = day().workouts.find((w) => w.id === v);
    sheet(
      w.name,
      `<p class="mut num">${w.min} min</p>${(w.ex || []).map((e) => `<div class="mt"><h3>${h(e.n)}</h3><p class="num mut">${e.sets.map((s) => setT(s, unit(e.n))).join(', ')}</p></div>`).join('')}<button class="b w bad mt" data-a="wDel" data-v="${v}">Usuń trening</button>`,
    );
  },
  wDel(v) {
    const d = touch(),
      w = d.workouts.find((w) => w.id === v);
    d.workouts = d.workouts.filter((x) => x !== w);
    done();
    toast('Usunięto trening', () => d.workouts.push(w));
  },
  plan(v) {
    plan = { name: '', ex: [], days: [], t: '18:00', ...(v ? clone(db.plans.find((p) => p.id === v)) : {}) };
    planSheet();
  },
  planFor(v) {
    plan = { name: '', ex: [], days: [+v], t: '18:00' };
    planSheet();
  },
  pday(v, b) {
    const d = +v,
      on = plan.days.includes(d);
    plan.days = on ? plan.days.filter((x) => x !== d) : [...plan.days, d];
    b.setAttribute('aria-pressed', !on);
    $('#pdn').textContent = planDaysNote();
  },
  wday(v) {
    wd = +v === dt(T).getDay() ? null : +v;
    render();
  },
  assign(v) {
    assignSheet(+v);
  },
  assignOne(v, b) {
    const p = db.plans.find((p) => p.id === v),
      d = +b.dataset.d,
      has = p.days?.includes(d);
    p.days = has ? p.days.filter((x) => x !== d) : [...(p.days || []), d];
    p.t ||= '18:00';
    syncPlans();
    save();
    render();
    assignSheet(d);
    $(`[data-a=assignOne][data-v="${v}"]`, sh)?.focus();
  },
  exs(v) {
    exPick = v === '1';
    exG = '';
    if (exPick) keepPlan();
    sheet(
      'Ćwiczenia',
      `<label class="f" style="margin:0">Szukaj ćwiczenia<input id="eq" type="search" autocomplete="off"></label>${seg('exg', [['', 'Wszystkie'], ...[...new Set(EX.map((e) => e.g))].map((g) => [g, g])], '', 'chips')}<div id="el2">${exList()}</div>`,
    );
  },
  exAdd(v) {
    plan.ex.push({ n: v, s: 3, r: unit(v) ? 30 : 10, rest: 60 });
    planSheet();
  },
  exRm(v) {
    keepPlan();
    plan.ex.splice(+v, 1);
    planSheet();
  },
  exUp(v) {
    keepPlan();
    const i = +v;
    [plan.ex[i - 1], plan.ex[i]] = [plan.ex[i], plan.ex[i - 1]];
    planSheet();
  },
  planSave() {
    keepPlan();
    plan.name = plan.name.trim();
    if (!plan.name) return bad('pn', 'Wpisz nazwę planu.');
    if (!plan.ex.length) return toast('Dodaj co najmniej jedno ćwiczenie.');
    plan.ex.forEach((e) => {
      e.s = Math.min(20, Math.max(1, R(e.s)));
      e.r = Math.max(1, R(e.r));
      e.rest = Math.min(900, R(e.rest));
    });
    if (plan.id) db.plans[db.plans.findIndex((p) => p.id === plan.id)] = plan;
    else db.plans.push({ ...plan, id: id() });
    syncPlans();
    done(plan.days.length ? `Zapisano plan: ${dayList(plan.days).toLowerCase()}` : 'Zapisano plan');
  },
  planRm() {
    const p = db.plans.find((p) => p.id === plan.id);
    db.plans = db.plans.filter((x) => x !== p);
    syncPlans();
    done();
    toast('Usunięto plan', () => {
      db.plans.push(p);
      syncPlans();
    });
  },
  start(v) {
    const go = () => {
      const p = db.plans.find((p) => p.id === v);
      db.active = {
        start: Date.now(),
        date: T,
        name: p.name,
        pid: p.id,
        rest: 0,
        ex: p.ex.map((e) => {
          const q = prev(e.n);
          return {
            n: e.n,
            rest: e.rest,
            goal: e.r,
            goalSets: e.s,
            sets: Array.from({ length: e.s }, (_, j) => ({
              kg: q?.[Math.min(j, q.length - 1)]?.kg || 0,
              r: e.r,
              ok: false,
            })),
          };
        }),
      };
      save();
      render();
      wk();
      $('#wk').scrollTop = 0;
      wake();
    };
    db.active
      ? ask(
          'Masz trening w toku',
          'Nowy trening zastąpi niezapisany: ' + db.active.name + '.',
          'Zacznij nowy',
          go,
          true,
        )
      : go();
  },
  resume() {
    wk();
    wake();
  },
  wkHide() {
    $('#wk').classList.remove('on');
    $('#rest').classList.remove('on');
    document.body.style.overflow = '';
    render();
  },
  setOk(v, b) {
    const [i, j] = v.split(','),
      e = db.active.ex[i],
      s = e.sets[j];
    if (!s.ok && !s.r) return toast(unit(e.n) ? 'Wpisz czas w sekundach.' : 'Wpisz liczbę powtórzeń.');
    s.ok = !s.ok;
    b.setAttribute('aria-checked', s.ok);
    if (s.ok) {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        ac.resume();
      } catch (x) {}
      db.active.rest = e.rest ? Date.now() + e.rest * 1000 : 0;
      db.active.rlen = e.rest;
    }
    save();
    tick();
  },
  setAdd(v) {
    const S = db.active.ex[+v].sets,
      l = S.at(-1);
    S.push({ kg: l?.kg || 0, r: l?.r || 0, ok: false });
    save();
    wk();
  },
  restP() {
    db.active.rest += 30000;
    db.active.rlen = (db.active.rlen || 0) + 30;
    save();
    tick();
  },
  restX() {
    db.active.rest = 0;
    save();
    tick();
  },
  wkEnd() {
    const a = db.active,
      ex = a.ex
        .map((e) => ({ n: e.n, sets: e.sets.filter((s) => s.ok).map(({ kg, r }) => ({ kg, r })) }))
        .filter((e) => e.sets.length);
    if (!ex.length) return toast('Odhacz co najmniej jedną serię albo porzuć trening.');
    const d = touch(a.date);
    d.workouts.push({
      id: id(),
      name: a.name,
      pid: a.pid,
      min: Math.max(1, R((Date.now() - a.start) / 60000)),
      ex,
    });
    const own = d.items.find((i) => i.pid && i.pid === a.pid);
    if (own) own.done = true;
    else markAuto(d, (i) => i.type === 'train' && !i.pid);
    db.active = null;
    lock?.release?.();
    cur = a.date;
    tab = 'train';
    wk();
    done('Trening zapisany');
  },
  wkDrop() {
    ask(
      'Porzucić trening?',
      'Odhaczone serie nie zostaną zapisane.',
      'Porzuć trening',
      () => {
        db.active = null;
        lock?.release?.();
        save();
        wk();
        render();
      },
      true,
    );
  },
  theme(v) {
    db.theme = v;
    save();
    render();
  },
  async ics() {
    if (!db.template.length) return toast('Najpierw dodaj punkty do stałego planu.');
    await out('plan-dnia.ics', 'text/calendar', ics());
  },
  async backup() {
    if (await out(`rytm-dnia-${T}.json`, 'application/json', JSON.stringify(db))) toast('Kopia gotowa');
  },
  restore() {
    $('#file').click();
  },
  wipe() {
    ask(
      'Usunąć wszystkie dane?',
      'Znikną wszystkie dni, przepisy, plany, cele i zdjęcia. Tego nie da się cofnąć, jeśli nie masz kopii.',
      'Usuń dane',
      () => {
        db = fresh();
        idb('readwrite', (s) => s.clear()).catch(() => {});
        first = true;
        try {
          localStorage.removeItem(KEY);
        } catch (e) {}
        openToday();
        cur = T;
        wk();
        render(1);
        openSetup();
        toast('Dane usunięte');
      },
      true,
    );
  },
};
Object.assign(A_, {
  met(v) {
    met = v;
    render();
    $('#mc')?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  },
  rng(v) {
    rng = +v;
    render();
  },
  recs() {
    const n = records().length;
    sheet(
      'Moje rekordy',
      n
        ? `<label class="f" style="margin:0">Kolejność<select id="rs">${[
            ['at', 'Ostatnio trenowane'],
            ['n', 'Alfabetycznie'],
            ['kg', 'Największy ciężar'],
          ]
            .map(([k, l]) => `<option value="${k}" ${k === rsort ? 'selected' : ''}>${l}</option>`)
            .join('')}</select></label><div class="list mt" id="rl">${recList()}</div>`
        : '<p class="empty mut">Rekordy pojawią się po pierwszym zapisanym treningu z planu.</p>',
    );
  },
  ex: exSheet,
  exg(v, b) {
    press(b);
    exG = v;
    $('#el2').innerHTML = exList($('#eq').value);
  },
  bodyS() {
    const b = day().body || {};
    sheet(
      'Sen i pomiary',
      `<div class="two">${inp('Sen (godziny)', 'sleep', b.sleep ? f1(b.sleep) : '', dec)}${inp('Waga (kg)', 'bw', b.w ? f1(b.w) : '', dec)}</div>${inp('Obwód pasa (cm), jeśli chcesz', 'waist', b.waist ? f1(b.waist) : '', dec)}<h3 class="mt">Energia w ciągu dnia</h3>${seg(
        'en',
        ENERGY.map((l, i) => [i + 1, l]),
        b.en || '',
        'chips',
      )}<button class="b main w mt" data-a="bodySave">Zapisz</button><p class="note">Zapis dotyczy dnia: ${dlong(cur)}. Puste pola zostaną pominięte.</p>`,
    );
  },
  en(v, b) {
    const on = b.getAttribute('aria-pressed') === 'true';
    press(b);
    if (on) b.setAttribute('aria-pressed', 'false');
  },
  bodySave() {
    const v = { sleep: num(V('sleep')), w: num(V('bw')), waist: num(V('waist')), en: +segV('en') || 0 };
    if (v.sleep > 24) return bad('sleep', 'Doba ma 24 godziny.');
    if (v.w && (v.w < 30 || v.w > 300)) return bad('bw', 'Wpisz wagę od 30 do 300 kg.');
    if (v.waist && (v.waist < 40 || v.waist > 250)) return bad('waist', 'Wpisz obwód od 40 do 250 cm.');
    const d = touch();
    if (Object.values(v).some(Boolean)) d.body = v;
    else delete d.body;
    done('Zapisano pomiary');
  },
  shop() {
    const L = [...db.shop].sort((a, b) => a.ok - b.ok);
    sheet(
      'Lista zakupów',
      `<form class="row" data-form="shopAdd"><input name="sn" class="g" style="margin:0" placeholder="Co kupić?" aria-label="Co kupić" maxlength="80" autocomplete="off"><button class="b main">Dodaj</button></form>${L.length ? `<div class="list mt">${L.map((x) => `<div class="row"><button class="ck" role="checkbox" aria-checked="${x.ok}" aria-label="${h(x.n)}" data-a="shopTick" data-v="${x.id}"><i class="box">${ic('ok')}</i></button><span class="g ${x.ok ? 'off' : ''}">${h(x.n)}${x.g ? ` <small class="inl">${fmt(x.g)} g</small>` : ''}</span><button class="ic p" data-a="shopDel" data-v="${x.id}" aria-label="Usuń ${h(x.n)}">${ic('x')}</button></div>`).join('')}</div><div class="btns mt"><button class="b g" data-a="shopSend">Udostępnij</button><button class="b g" data-a="shopClear" ${L.some((x) => x.ok) ? '' : 'disabled'}>Usuń kupione</button></div>` : '<p class="empty mut">Lista jest pusta. Wpisz produkt albo otwórz przepis i dodaj wszystkie składniki naraz.</p>'}`,
    );
  },
  shopAdd() {
    const n = V('sn').trim();
    if (!n) return bad('sn', '');
    db.shop.push({ id: id(), n, g: 0, ok: false });
    save();
    A_.shop();
    $('[name=sn]').focus();
  },
  shopTick(v) {
    const x = db.shop.find((x) => x.id === v);
    x.ok = !x.ok;
    save();
    A_.shop();
  },
  shopDel(v) {
    const x = db.shop.find((x) => x.id === v);
    db.shop = db.shop.filter((y) => y !== x);
    save();
    A_.shop();
    toast('Usunięto: ' + x.n, () => {
      db.shop.push(x);
      if (dlg.open) A_.shop();
    });
  },
  shopClear() {
    const old = db.shop;
    db.shop = old.filter((x) => !x.ok);
    save();
    A_.shop();
    toast('Usunięto kupione', () => {
      db.shop = old;
      if (dlg.open) A_.shop();
    });
  },
  async shopSend() {
    const t = db.shop
      .filter((x) => !x.ok)
      .map((x) => '- ' + x.n + (x.g ? ` (${fmt(x.g)} g)` : ''))
      .join('\n');
    if (!t) return toast('Wszystko już kupione.');
    try {
      if (navigator.share && matchMedia('(pointer:coarse)').matches)
        await navigator.share({ title: 'Lista zakupów', text: t });
      else {
        await navigator.clipboard.writeText(t);
        toast('Skopiowano listę');
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Nie udało się udostępnić listy.');
    }
  },
  recShop() {
    keepRec();
    for (const i of rec.ing) {
      const x = db.shop.find((x) => !x.ok && x.n === i.n);
      x ? (x.g += i.g) : db.shop.push({ id: id(), n: i.n, g: i.g, ok: false });
    }
    save();
    render();
    toast('Dodano składniki do listy zakupów');
  },
  mine() {
    sheet(
      'Moje produkty',
      `${db.foods.length ? `<div class="two"><label class="f" style="margin:0">Szukaj<input id="mq" type="search" autocomplete="off"></label><label class="f" style="margin:0">Kolejność<select id="ms"><option value="n">Alfabetycznie</option><option value="k">Najmniej kalorii</option><option value="p">Najwięcej białka</option></select></label></div><div id="ml">${mineList()}</div>` : '<p class="empty mut">Nie masz jeszcze własnych produktów. Dodaj pierwszy, przepisując wartości z etykiety.</p>'}<button class="b main w mt" data-a="mineNew">Nowy produkt</button>`,
    );
  },
  mineNew() {
    own('', '', null, true);
  },
  mineEdit(v) {
    own(
      '',
      '',
      db.foods.find((f) => f.id === v),
      true,
    );
  },
  report() {
    out('rytm-dnia-bledy.txt', 'text/plain', errs().join('\n'));
  },
});
function mineList() {
  const q = norm($('#mq')?.value || ''),
    s = $('#ms')?.value || 'n',
    L = db.foods
      .filter((f) => norm(f.n).includes(q))
      .sort((a, b) => (s === 'k' ? a.k - b.k : s === 'p' ? b.p - a.p : a.n.localeCompare(b.n, 'pl')));
  return L.length
    ? `<div class="list mt">${L.map((f) => `<button class="row" data-a="mineEdit" data-v="${f.id}"><span class="g"><b>${h(f.n)}</b><small>${fmt(f.k)} kcal, białko ${f1(f.p)} g w 100 g</small></span>${ic('next')}</button>`).join('')}</div>`
    : '<p class="empty mut">Nie ma takiego produktu.</p>';
}
