// Ekrany: Dzień, Jedzenie, Trening, Postępy, Cele.
'use strict';
let popped = '';
function rail(d) {
  const is = cur === T,
    n = nowM();
  let put = !is;
  const L = [],
    line = `<li class="nw"><time>${hm(n)}</time><hr></li>`;
  for (const i of sorted(d)) {
    if (!put && mn(i.t) > n) {
      L.push(line);
      put = true;
    }
    L.push(
      `<li class="${!is || mn(i.t) <= n ? 'past' : ''} ${i.done || i.skip ? 'done' : ''}"><time>${i.t}</time><button class="ck" role="checkbox" aria-checked="${!!i.done}" aria-label="${h(i.name)}" data-a="tick" data-v="${i.id}"><i class="ty-${i.type} ${i.id === popped ? 'pop' : ''}">${ic(i.done ? 'ok' : TI[i.type] || 'flag')}</i></button><button class="it" data-a="item" data-v="${i.id}"><b>${h(i.name)}</b>${sub(i, d)}</button></li>`,
    );
  }
  if (!put) L.push(line);
  return `<ol class="rail">${L.join('')}</ol>`;
}
function sub(i, d) {
  if (i.skip) return '<small>Pominięte</small>';
  if (i.type === 'meal') {
    const k = d.food.filter((f) => f.meal === i.meal).reduce((a, f) => a + f.k, 0);
    if (k) return `<small>${fmt(k)} kcal</small>`;
  }
  if (i.type === 'train' && d.workouts.length)
    return `<small>${h(d.workouts.map((w) => w.name).join(', '))}</small>`;
  return '';
}
const frac = (v, g) => (g ? Math.min(1, v / g) : 0),
  fv = (k, v) => `data-f="${k}" data-to="${v.toFixed(4)}" style="--v:${v.toFixed(4)}"`;
const wave = (d) =>
  `<span class="tank" ${fv('water', frac(d.water, d.goals.water))} aria-hidden="true"><svg viewBox="0 0 400 20" preserveAspectRatio="none"><path d="M0 10c33-12 67-12 100 0s67 12 100 0 67-12 100 0 67 12 100 0V21H0z"/></svg></span>`;
const TRAIL = 'M8 46C40 46 44 12 82 14s36 38 78 34 34-34 76-32 40 30 86 14';
const lastWeight = (to = cur) => {
  for (const s of Object.keys(db.days)
    .filter((s) => s <= to)
    .sort()
    .reverse())
    if (db.days[s].body?.w) return db.days[s].body.w;
  return 0;
};
function tiles(d) {
  const g = d.goals,
    k = sum(d, 'k'),
    p = sum(d, 'p'),
    l = 2 * Math.PI * 50,
    left = g.kcal - k,
    B = d.body || d.habits?.length || d.caf || d.alc || {},
    w = lastWeight();
  return `<div class="bento">
<button class="tile kc" data-a="tab" data-v="food"><span class="lb">Kalorie</span>
  <span class="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="t" cx="60" cy="60" r="50"/><circle class="v ${k ? '' : 'nil'}" cx="60" cy="60" r="50" ${fv('kcal', frac(k, g.kcal)).replace('style="', `style="--l:${l};`)} stroke-dasharray="${l}"/></svg><span><strong>${fmt(k)}</strong><small>z ${fmt(g.kcal)}</small></span></span>
  <small>${left >= 0 ? 'Zostało' : 'Ponad cel'} ${fmt(Math.abs(left))} kcal</small></button>
<div class="tile wa">${wave(d)}<button class="hit" data-a="waterS"><span class="lb">Woda</span><strong>${f1(d.water / 1000)} l</strong><small>z ${f1(g.water / 1000)} l</small></button><button class="add" data-a="water" data-v="250" aria-label="Dodaj 250 ml wody">${ic('plus')}</button></div>
<button class="tile pr" data-a="tab" data-v="food"><span class="lb">Białko</span><strong>${fmt(p)} g</strong><span class="bar"><i ${fv('prot', frac(p, g.p))}></i></span><small>z ${fmt(g.p)} g</small></button>
<button class="tile st" data-a="stepsS"><span class="row sp"><span class="lb">Kroki</span><small>z ${fmt(g.steps)}</small></span><strong>${fmt(d.steps)}</strong><svg class="trail" viewBox="0 0 330 60" aria-hidden="true"><path class="t" d="${TRAIL}"/><path class="v ${d.steps ? '' : 'nil'}" pathLength="1" d="${TRAIL}" ${fv('steps', frac(d.steps, g.steps))}/></svg></button>
<button class="tile sl" data-a="bodyS"><span class="lb">${ic('moon')}Sen</span><strong>${B.sleep ? f1(B.sleep) + ' h' : 'Dodaj'}</strong><small>${B.en ? 'Energia: ' + ENERGY[B.en - 1].toLowerCase() : 'Ostatnia noc'}</small></button>
<button class="tile" data-a="bodyS"><span class="lb">${ic('scale')}Waga</span><strong>${w ? f1(w) + ' kg' : 'Dodaj'}</strong><small>${w && !B.w ? 'Ostatni pomiar' : 'Tego dnia'}</small></button></div>`;
}
const ENERGY = ['Bardzo niska', 'Niska', 'Średnia', 'Dobra', 'Świetna'];
const mealNow = () => {
  const m = nowM();
  return m < 660 ? 0 : m < 990 ? 1 : m < 1080 ? 3 : 2;
};
let hmo = T.slice(0, 7);
const has = (d) =>
  d.food.length || d.water || d.steps || d.workouts.length || d.body || d.items.some((i) => i.done);

const VW = {
  today() {
    const d = day(),
      is = cur === T;
    return (
      head(is ? now(d) : pastArc(d)) +
      `<div class="cols"><div>${tiles(d)}${cafHtml(d)}${habitsHtml(d)}</div>
<section class="col2"><div class="row sp"><h2>Plan dnia</h2>${is ? '<button class="link" data-a="item">Dodaj punkt</button>' : ''}</div>${d.items.length || is ? rail(d) : '<p class="mut">Tego dnia nie było planu. Nadal możesz uzupełnić jedzenie, wodę, kroki i trening.</p>'}</section></div>`
    );
  },

  food() {
    const d = day(),
      g = d.goals,
      k = sum(d, 'k'),
      left = g.kcal - k,
      L = 2 * Math.PI * 84,
      cap = Math.max(k, g.kcal) || 1;
    let acc = 0;
    const m = (n, key, c) =>
      `<div style="--c:var(${c})"><small>${n}</small><b>${fmt(sum(d, key))} <span class="mut">z ${fmt(g[key])} g</span></b><span class="bar"><i ${fv('m' + key, frac(sum(d, key), g[key]))}></i></span></div>`;
    const arcs = MEALS.map((_, i) => {
      const v = (d.food.filter((f) => f.meal === i).reduce((a, f) => a + f.k, 0) / cap) * L,
        o = acc;
      acc += v;
      return v > 0.5
        ? `<circle class="m${i}" cx="110" cy="110" r="84" stroke-dasharray="${Math.max(0.5, v - 3)} ${L}" stroke-dashoffset="${-o}"/>`
        : '';
    }).join('');
    return (
      head() +
      `<div class="cols food"><section class="sum card">
<div class="plate"><svg viewBox="0 0 220 220" aria-hidden="true"><circle class="t" cx="110" cy="110" r="84"/><g transform="rotate(-90 110 110)">${arcs}</g></svg><div><small>${left >= 0 ? 'Zostało' : 'Ponad cel'}</small><strong>${fmt(Math.abs(left))}</strong><small>kcal</small></div></div>
<p class="mut center">Zjedzone ${fmt(k)} z ${fmt(g.kcal)} kcal</p><div class="mac">${m('Białko', 'p', '--prot')}${m('Tłuszcze', 'f', '--amber')}${m('Węglowodany', 'c', '--sleep')}</div>
<button class="b main w mt" data-a="addFood" data-v="${mealNow()}">${ic('plus')}Dodaj jedzenie</button>${winHtml()}</section>
${sugHtml(d)}<div class="meals">${MEALS.map((n, i) => {
        const F = d.food.filter((f) => f.meal === i),
          pr = day(add(cur, -1)).food.some((f) => f.meal === i);
        return `<section class="meal"><div class="row"><i class="dot m${i}"></i><h2 class="g">${n}</h2><span class="mut">${F.length ? fmt(F.reduce((a, f) => a + f.k, 0)) + ' kcal' : ''}</span><button class="ic" data-a="addFood" data-v="${i}" aria-label="Dodaj do: ${n}">${ic('plus')}</button></div>
${F.length ? `<div class="list">${F.map((f) => `<button class="row" data-a="editEntry" data-v="${f.id}"><span class="g"><b>${h(f.n)}</b><small>${fmt(f.g)} g, białko ${f1(f.p)} g</small></span><span>${fmt(f.k)}</span></button>`).join('')}</div>${F.length > 1 ? `<button class="link" data-a="setNew" data-v="${i}">Zapisz jako zestaw</button>` : ''}` : `<p class="mut empty">Nic jeszcze nie dodano.${pr ? ` <button class="link in" data-a="copyMeal" data-v="${i}">Skopiuj z poprzedniego dnia</button>` : ''}</p>`}</section>`;
      }).join('')}</div>
<section class="more"><div class="tile wa pool">${wave(d)}<button class="hit" data-a="waterS"><span class="lb">Woda</span><strong>${fmt(d.water)} ml</strong><small>z ${fmt(g.water)} ml</small></button><div class="btns"><button class="b main g" data-a="water" data-v="250">+250</button><button class="b main g" data-a="water" data-v="500">+500</button><button class="b main g" data-a="waterS">Inna</button></div></div>
<div class="row sp hd"><h2>Moje przepisy</h2><button class="link" data-a="recipe">Nowy przepis</button></div>${db.recipes.length ? `<div class="list">${db.recipes.map((r) => `<button class="row" data-a="recipe" data-v="${r.id}"><span class="g"><b>${h(r.n)}</b><small>${fmt((r.k * r.g) / 100)} kcal w porcji</small></span>${ic('next')}</button>`).join('')}</div>` : '<p class="mut">Zapisz danie, które często jesz, i dodawaj je potem jednym dotknięciem.</p>'}
<div class="list mt"><button class="row" data-a="shop"><span class="g"><b>Lista zakupów</b><small>${db.shop.filter((x) => !x.ok).length ? `Do kupienia: ${db.shop.filter((x) => !x.ok).length}` : 'Pusta'}</small></span>${ic('next')}</button><button class="row" data-a="mine"><span class="g"><b>Moje produkty</b><small>${db.foods.length ? `Zapisane: ${db.foods.length}` : 'Produkty, które dodasz samodzielnie'}</small></span>${ic('next')}</button></div></section></div>`
    );
  },

  train() {
    const d = day(),
      is = cur === T;
    return (
      head() +
      (db.active
        ? `<div class="card live"><div class="g"><small>Trening w toku</small><h2>${h(db.active.name)}</h2></div><button class="b main" data-a="resume">Wróć do treningu</button></div>`
        : '') +
      `<div class="cols train">${is ? weekPlan() : ''}<section class="didit"><div class="row sp"><h2>Wykonane</h2><button class="link" data-a="cardio">Dodaj aktywność</button></div>${d.workouts.length ? `<div class="list">${d.workouts.map((w) => `<button class="row" data-a="wView" data-v="${w.id}"><i class="badge">${ic('ok')}</i><span class="g"><b>${h(w.name)}</b><small>${w.min} min${w.ex?.length ? `, serie: ${w.ex.reduce((a, e) => a + e.sets.length, 0)}` : ''}</small></span>${ic('next')}</button>`).join('')}</div>` : '<p class="mut">Brak treningu tego dnia.</p>'}
<h2 class="hd">Ćwiczenia</h2><div class="list"><button class="row" data-a="exs"><span class="g"><b>Baza ćwiczeń</b><small>${EX.length} ćwiczeń z animacjami</small></span>${ic('next')}</button><button class="row" data-a="routines"><span class="g"><b>Rozgrzewka i rozciąganie</b><small>Zestawy z odliczaniem i animacjami</small></span>${ic('next')}</button><button class="row" data-a="recs"><span class="g"><b>Moje rekordy</b><small>Najlepsze wyniki i postęp w każdym ćwiczeniu</small></span>${ic('next')}</button></div></section>
<section class="col2"><div class="row sp"><h2>Moje plany</h2><button class="link" data-a="plan">Utwórz własny plan</button></div>${is ? '' : '<p class="mut" style="margin-bottom:10px">Trening z planu możesz zacząć tylko dziś.</p>'}<div class="plans">${db.plans.map((p) => `<article class="card plan"><button data-a="plan" data-v="${p.id}" aria-label="Edytuj plan ${h(p.name)}"><h3>${h(p.name)}</h3><p>${h(p.ex.map((e) => e.n).join(', '))}</p></button><div class="row sp"><small>${p.days?.length ? `<b>${dayList(p.days)}</b> o ${p.t}` : 'Bez przypisanych dni'}<br>Serie: ${p.ex.reduce((a, e) => a + e.s, 0)}, około ${planMin(p)} min</small><button class="b main" data-a="start" data-v="${p.id}" ${is ? '' : 'disabled'}>Zacznij</button></div></article>`).join('') || '<p class="mut">Utwórz pierwszy plan.</p>'}</div></section></div>`
    );
  },

  hist() {
    const [y, m] = hmo.split('-').map(Number),
      n = new Date(y, m, 0).getDate(),
      off = (new Date(y, m - 1, 1).getDay() + 6) % 7,
      D = Array.from({ length: n }, (_, i) => `${hmo}-${String(i + 1).padStart(2, '0')}`).filter(
        (s) => s <= T,
      ),
      nm = new Date(y, m - 1, 1)
        .toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })
        .replace(/^./, (c) => c.toUpperCase()),
      ok = D.filter((s) => db.days[s] && has(db.days[s])).reverse();
    return (
      title('Postępy') +
      `<div class="cols"><section>${week()}<h2 class="hd">Wykresy</h2>${seg(
        'met',
        Object.entries(METR).map(([k, x]) => [k, x.n]),
        met,
        'chips',
      )}${seg(
        'rng',
        [
          [7, '7 dni'],
          [30, '30 dni'],
          [90, '90 dni'],
        ],
        rng,
      )}<div class="card" id="mc">${chart('main', METR[met], series(rng, METR[met].get))}</div>${awardsHtml()}</section>
<section class="col2"><div class="card"><div class="row sp month"><button class="ic" data-a="mon" data-v="-1" aria-label="Poprzedni miesiąc">${ic('back')}</button><h2>${nm}</h2><button class="ic" data-a="mon" data-v="1" aria-label="Następny miesiąc" ${hmo >= T.slice(0, 7) ? 'disabled' : ''}>${ic('next')}</button></div><div class="cal">${[1, 2, 3, 4, 5, 6, 0].map((x) => `<small>${DOW[x]}</small>`).join('')}${D.map(
        (s, i) => {
          const d = db.days[s] || blank();
          return `<button data-a="goDay" data-v="${s}" ${i ? '' : `style="grid-column-start:${off + 1}"`} class="${s === T ? 'tod' : ''} ${d.workouts.length ? 'tr' : ''}" aria-label="${dlong(s)}, ${fmt(sum(d, 'k'))} kcal${d.workouts.length ? ', trening' : ''}">${ring(sum(d, 'k'), d.goals.kcal, '--food', i + 1)}</button>`;
        },
      ).join(
        '',
      )}</div><p class="note">Obwódka to kalorie względem celu, zielona kropka to trening. Dotknij dnia, aby go otworzyć.</p></div><div class="list mt"><button class="row" data-a="report2"><span class="g"><b>Raport miesiąca</b><small>Obraz z podsumowaniem do wysłania znajomym</small></span>${ic('next')}</button>${adult() ? `<button class="row" data-a="photos"><span class="g"><b>Zdjęcia sylwetki</b><small>Porównanie przed i po, tylko na telefonie</small></span>${ic('next')}</button>` : ''}</div>
${
  ok.length
    ? `<h2 class="hd">Zapisane dni</h2><div class="list">${ok
        .map((s) => {
          const d = db.days[s];
          return `<button class="row" data-a="goDay" data-v="${s}"><span class="g"><b>${dname(s)}, ${dlong(s)}</b><small>${fmt(sum(d, 'k'))} kcal, ${f1(d.water / 1000)} l wody, ${fmt(d.steps)} kroków</small><small>${[d.workouts.map((w) => h(w.name)).join(', '), d.items.length ? `plan ${d.items.filter((i) => i.done).length} z ${d.items.length}` : ''].filter(Boolean).join(', ')}</small></span>${ic('next')}</button>`;
        })
        .join('')}</div>`
    : '<p class="mut mt">W tym miesiącu nie ma jeszcze zapisów.</p>'
}</section></div>`
    );
  },

  me() {
    const g = db.goals,
      er = errs();
    return (
      title('Cele i ustawienia') +
      `<div class="cols"><section><h2 style="margin-bottom:10px">Twój profil</h2><button class="card who" data-a="setup"><i>${h((db.profile?.name || '?')[0].toUpperCase())}</i><span class="g"><b>${h(db.profile?.name)}</b><small>${db.profile ? `${db.profile.age} ${plural(db.profile.age, 'rok', 'lata', 'lat')}, ${f1(db.profile.ht)} cm, ${f1(lastWeight(T) || db.profile.w)} kg. Cel: ${(GOAL.find((x) => x[0] === db.profile.goal) || GOAL[1])[1].toLowerCase()}` : ''}</small></span>${ic('next')}</button><div class="row sp hd"><h2>Dzienne cele</h2><button class="link" data-a="goals">Zmień</button></div><div class="list">${[
        ['Kalorie', fmt(g.kcal) + ' kcal'],
        ['Białko', g.p + ' g'],
        ['Tłuszcze', g.f + ' g'],
        ['Węglowodany', g.c + ' g'],
        ['Woda', fmt(g.water) + ' ml'],
        ['Kroki', fmt(g.steps)],
      ]
        .map(([a, b]) => `<div class="row"><span class="g">${a}</span><b>${b}</b></div>`)
        .join('')}</div><button class="b w mt" data-a="setup">Zmień dane i przelicz cele</button>
<h2 class="hd">Wygląd</h2>${seg(
        'theme',
        [
          ['', 'Automatyczny'],
          ['light', 'Jasny'],
          ['dark', 'Ciemny'],
        ],
        db.theme,
      )}
${modsHtml()}
<h2 class="hd">Aktualizacja</h2><div class="list"><button class="row" data-a="update"><span class="g"><b>Sprawdź aktualizacje</b><small>Masz wersję ${VER}. Dane zostają bez zmian.</small></span>${ic('next')}</button></div>
<h2 class="hd">Twoje dane</h2><p class="mut">Wszystko jest zapisane tylko na tym urządzeniu. Usunięcie aplikacji usuwa też dane, więc co jakiś czas zrób kopię.</p><div class="btns mt"><button class="b g" data-a="backup">Zapisz kopię</button><button class="b g" data-a="restore">Wczytaj kopię</button></div>${er.length ? '<button class="b w" style="margin-top:8px" data-a="report">Zapisz raport błędów</button>' : ''}<button class="link danger" data-a="wipe">Usuń wszystkie dane</button></section>
<section class="col2"><div class="row sp"><h2>Stały plan tygodnia</h2><button class="link" data-a="tpl">Dodaj punkt</button></div>${
        weekRules().length
          ? `<div class="list">${weekRules()
              .sort((a, b) => mn(a.t) - mn(b.t))
              .map(
                (t) =>
                  `<button class="row" data-a="${t.pid ? 'plan' : 'tpl'}" data-v="${t.pid || t.id}"><time>${t.t}</time><span class="g"><b>${h(t.name)}</b><small>${
                    t.days.length ? dayList(t.days) : 'Zastępują go plany treningowe'
                  }</small></span>${ic('next')}</button>`,
              )
              .join('')}</div>`
          : '<p class="mut">Dodaj punkty, które powtarzają się co tydzień.</p>'
      }
<button class="b w mt" data-a="ics">Dodaj przypomnienia do Kalendarza</button><p class="note">Kalendarz przypomni o punktach planu także przy zamkniętej aplikacji. Po zmianie planu usuń w Kalendarzu stare wydarzenia i dodaj plan ponownie.</p>
<div class="desk"><h2 class="hd">Skróty klawiszowe</h2><div class="list">${[
        ['1 do 5', 'Przejdź do zakładki'],
        ['/', 'Dodaj jedzenie'],
        ['← →', 'Zmień dzień'],
        ['Esc', 'Zamknij okno'],
      ]
        .map(([a, b]) => `<div class="row"><span class="g">${b}</span><kbd>${a}</kbd></div>`)
        .join('')}</div></div>
<p class="note">Dane produktów: Open Food Facts (licencja ODbL). Wartości we wbudowanej liście są przybliżone, przy produktach pakowanych sprawdź etykietę.</p></section></div>`
    );
  },
};

const NAV = [
    ['today', 'Dzień', 'today'],
    ['food', 'Jedzenie', 'food'],
    ['train', 'Trening', 'train'],
    ['hist', 'Postępy', 'chart'],
    ['me', 'Cele', 'me'],
  ],
  last = {};
function render(top) {
  document.documentElement.dataset.theme = db.theme;
  $('main').innerHTML = VW[tab]();
  $('nav div').innerHTML =
    `<span class="brand"><img src="icons/icon-192.png" alt="" width="32" height="32">Rytm dnia</span>` +
    NAV.map(
      ([k, l, i]) =>
        `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></button>`,
    ).join('');
  const top0 = TOP[tab !== 'hist' && tab !== 'me' && cur !== T ? 'night' : phase()];
  $('#tc').content = top0;
  document.documentElement.style.setProperty('--top', top0);
  const F = [...document.querySelectorAll('main [data-f]')];
  F.forEach((e) => e.style.setProperty('--v', last[e.dataset.f] ?? 0));
  if (F.length) F[0].getBoundingClientRect();
  F.forEach((e) => {
    e.style.setProperty('--v', e.dataset.to);
    last[e.dataset.f] = e.dataset.to;
  });
  if (top) scrollTo(0, 0);
}
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const move = (fn) =>
  document.startViewTransition && !calm() && !document.hidden ? document.startViewTransition(fn) : fn();
const done = (m) => {
  save();
  close();
  render();
  if (m) toast(m);
};
