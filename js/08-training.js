// Plany, ćwiczenia i tryb treningu.
'use strict';

const unit = (n) => EX.find((e) => e.n === n)?.u || '';
const prev = (n) => {
  for (const s of Object.keys(db.days).sort().reverse())
    for (const w of [...db.days[s].workouts].reverse()) {
      const e = w.ex?.find((e) => e.n === n);
      if (e?.sets.length) return e.sets;
    }
  return null;
};
const setT = (s, u) => (u ? `${s.r} s` : `${s.kg ? f1(s.kg) + ' kg × ' : ''}${s.r}`);
let plan = null,
  lock = null,
  ac = null;
const WEEK = [1, 2, 3, 4, 5, 6, 0],
  DAYN = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
let wd = null; // dzień tygodnia wybrany w zakładce Trening, null oznacza dziś
const dayList = (L) =>
  L.length === 7
    ? 'Codziennie'
    : WEEK.filter((d) => L.includes(d))
        .map((d) => DOW[d])
        .join(', ');
const planDaysNote = () =>
  plan.days.length
    ? 'W te dni plan sam pojawi się w zakładkach Trening i Dzień.'
    : 'Bez wybranych dni plan będzie tylko na liście Moje plany.';
const planMin = (p) => Math.max(5, R(p.ex.reduce((a, e) => a + e.s * (e.rest + 40), 0) / 300) * 5);
const keepPlan = () => {
  if (!$('[name=pn]', sh)) return;
  plan.name = V('pn');
  plan.t = V('pt') || plan.t;
};
/* Tydzień treningowy: siedem dni i plan przypisany do wybranego dnia. */
function weekPlan() {
  const now = dt(T).getDay(),
    w = wd ?? now,
    L = plansOn(w),
    did = day(T).workouts;
  return `<section class="wkplan"><div class="row sp"><h2>Mój tydzień</h2><button class="link" data-a="planFor" data-v="${w}">Nowy plan</button></div>
<div class="week7" role="group" aria-label="Dzień tygodnia">${WEEK.map(
    (d) =>
      `<button data-a="wday" data-v="${d}" aria-pressed="${d === w}" aria-label="${DAYN[d]}${d === now ? ', dziś' : ''}, ${
        plansOn(d).length
          ? h(
              plansOn(d)
                .map((p) => p.name)
                .join(', '),
            )
          : 'wolne'
      }">${DOW[d]}<i class="${plansOn(d).length ? 'has' : ''}"></i></button>`,
  ).join('')}</div>
<div class="wkday"><h3>${DAYN[w]}${w === now ? ', dziś' : ''}</h3>${
    L.map(
      (p) =>
        `<article class="card plan"><div class="row sp"><div class="g"><h3>${h(p.name)}</h3><small>O ${p.t}, około ${planMin(p)} min${w === now && did.some((x) => x.pid === p.id) ? '. Zrobione' : ''}</small></div><button class="link" data-a="plan" data-v="${p.id}" aria-label="Edytuj plan ${h(p.name)}">Edytuj</button></div><ul class="exl">${p.ex.map((e) => `<li><span>${h(e.n)}</span><b>${e.s} × ${e.r}${unit(e.n) ? ' s' : ''}</b></li>`).join('')}</ul>${w === now ? `<button class="b main w" data-a="start" data-v="${p.id}">${did.some((x) => x.pid === p.id) ? 'Zrób jeszcze raz' : 'Zacznij trening'}</button>` : ''}</article>`,
    ).join('') || '<p class="mut empty">Dzień wolny od treningu.</p>'
  }<button class="b w" data-a="assign" data-v="${w}">${L.length ? 'Zmień plany na ten dzień' : 'Przypisz plan do tego dnia'}</button></div></section>`;
}
function assignSheet(w) {
  sheet(
    DAYN[w],
    `<p class="mut">Zaznacz plany, które chcesz robić w ten dzień co tydzień.</p>${db.plans.length ? `<div class="list mt">${db.plans.map((p) => `<button class="row" role="checkbox" aria-checked="${p.days?.includes(w)}" data-a="assignOne" data-v="${p.id}" data-d="${w}"><span class="g"><b>${h(p.name)}</b><small>${p.days?.length ? dayList(p.days) + ', ' + p.t : 'Bez przypisanych dni'}</small></span><i class="box">${ic('ok')}</i></button>`).join('')}</div>` : ''}<button class="b w mt" data-a="planFor" data-v="${w}">Utwórz nowy plan na ten dzień</button><button class="b main w" style="margin-top:8px" data-a="close">Gotowe</button>`,
  );
}
function planSheet() {
  sheet(
    plan.id ? 'Plan treningowy' : 'Nowy plan',
    `${inp('Nazwa', 'pn', plan.name, 'maxlength="60" placeholder="np. Góra, nogi, push"')}<h3 class="mt">W które dni ćwiczysz?</h3><div class="week7 pick" role="group" aria-label="Dni treningu">${WEEK.map((d) => `<button data-a="pday" data-v="${d}" aria-pressed="${plan.days.includes(d)}" aria-label="${DAYN[d]}">${DOW[d]}</button>`).join('')}</div><p class="note" id="pdn" style="margin-top:8px">${planDaysNote()}</p>${inp('Godzina treningu', 'pt', plan.t, 'type="time"')}<div class="row sp mt"><h3>Ćwiczenia</h3><button class="link" data-a="exs" data-v="1">Dodaj ćwiczenie</button></div>${
      plan.ex
        .map(
          (e, i) =>
            `<div class="mt"><div class="row"><b class="g">${h(e.n)}</b>${i ? `<button class="ic p" data-a="exUp" data-v="${i}" aria-label="Przesuń wyżej ${h(e.n)}">${ic('up')}</button>` : ''}<button class="ic p" data-a="exRm" data-v="${i}" aria-label="Usuń ${h(e.n)}">${ic('x')}</button></div><div class="three">${[
              ['Serie', 's'],
              [unit(e.n) ? 'Sekundy' : 'Powtórzenia', 'r'],
              ['Przerwa (s)', 'rest'],
            ]
              .map(
                ([l, k]) =>
                  `<label class="f" style="margin-top:4px">${l}<input ${dec} data-ex="${i}" data-k="${k}" value="${e[k]}"></label>`,
              )
              .join('')}</div></div>`,
        )
        .join('') || '<p class="mut">Dodaj pierwsze ćwiczenie z bazy.</p>'
    }<button class="b main w mt" data-a="planSave">Zapisz plan</button>${plan.id ? '<button class="b w bad" style="margin-top:8px" data-a="planRm">Usuń plan</button>' : ''}`,
  );
}
let exPick = false,
  exG = '';
function exList(q = '') {
  const g = [...new Set(EX.map((e) => e.g))].filter((k) => !exG || k === exG);
  return (
    g
      .map((k) => {
        const L = EX.filter((e) => e.g === k && norm(e.n + e.g).includes(norm(q)));
        return L.length
          ? `<h3 class="mt" style="margin-bottom:6px">${k}</h3><div class="list">${L.map((e) => (exPick ? `<button class="row" data-a="exAdd" data-v="${h(e.n)}"><span class="g"><b>${h(e.n)}</b><small>${h(e.t)}</small></span></button>` : `<button class="row" data-a="ex" data-v="${h(e.n)}"><span class="g"><b>${h(e.n)}</b><small>${h(e.t)}</small></span>${ic('next')}</button>`)).join('')}</div>`
          : '';
      })
      .join('') +
    (exPick && q.trim()
      ? `<button class="b w mt" data-a="exAdd" data-v="${h(q.trim())}">Dodaj własne: ${h(q.trim())}</button>`
      : '')
  );
}
function wk() {
  const a = db.active;
  $('#wk').classList.toggle('on', !!a);
  if (!a) {
    $('#rest').classList.remove('on');
    document.body.style.overflow = '';
    return;
  }
  document.body.style.overflow = 'hidden';
  $('#wk').innerHTML =
    `<div class="in"><div class="top"><button class="ic" data-a="wkHide" aria-label="Schowaj trening">${ic('back')}</button><h2>${h(a.name)}</h2><b class="num" id="el"></b></div><button class="b w" data-a="rStart" data-v="w${routFor(a.ex.map((e) => e.n))}">Zacznij od rozgrzewki, około ${routMin(ROUT['w' + routFor(a.ex.map((e) => e.n))])} min</button>${a.ex
      .map((e, i) => {
        const u = unit(e.n),
          p = prev(e.n),
          tip = EX.find((x) => x.n === e.n)?.t;
        const nl = !e.used && !e.sets.some((s) => s.ok) && nextLoad(e);
        return `<section><div class="row exh"><div class="g"><h2>${h(e.n)}</h2>${tip ? `<small>${h(tip)}</small>` : ''}</div>${figFor(e.n, 'thumb')}</div>${p ? `<small class="num"><b>Ostatnio:</b> ${p.map((s) => setT(s, u)).join(', ')}</small>` : ''}${nl ? `<div class="nl"><span class="g">Ostatnio wyszły wszystkie serie. Spróbuj <b>${nl.l}</b>, jeśli było lekko.</span><button class="b" data-a="useLoad" data-v="${i}">Ustaw</button></div>` : ''}<div class="set sethd"><span></span><span>${u ? '' : 'kg'}</span><span>${u ? 'Sekundy' : 'Powt.'}</span><span></span></div>${e.sets.map((s, j) => `<div class="set"><b class="num mut">${j + 1}</b>${u ? '<span></span>' : `<input ${dec} data-w="${i},${j},kg" value="${s.kg || ''}" placeholder="0" aria-label="${h(e.n)}, seria ${j + 1}, kilogramy">`}<input inputmode="numeric" data-w="${i},${j},r" value="${s.r || ''}" placeholder="0" aria-label="${h(e.n)}, seria ${j + 1}, ${u ? 'sekundy' : 'powtórzenia'}"><button class="ok" role="checkbox" aria-checked="${!!s.ok}" data-a="setOk" data-v="${i},${j}" aria-label="Seria ${j + 1} zrobiona">${ic('ok')}</button></div>`).join('')}<button class="link" data-a="setAdd" data-v="${i}">Dodaj serię</button></section>`;
      })
      .join(
        '',
      )}<button class="b w mt" data-a="rStart" data-v="s${routFor(a.ex.map((e) => e.n))}">Rozciąganie, około ${routMin(ROUT['s' + routFor(a.ex.map((e) => e.n))])} min</button><button class="b main w" style="margin-top:8px" data-a="wkEnd">Zakończ trening</button><button class="b w bad" style="margin-top:8px" data-a="wkDrop">Porzuć trening</button></div>`;
  tick();
}
const ms = (s) => ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0');
function beep() {
  try {
    [0, 0.25, 0.5].forEach((t) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, ac.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + t + 0.18);
      o.connect(g).connect(ac.destination);
      o.start(ac.currentTime + t);
      o.stop(ac.currentTime + t + 0.2);
    });
  } catch (e) {}
  navigator.vibrate?.(300);
}
function tick() {
  const a = db.active;
  if (!a) return;
  const el = $('#el');
  if (el) el.textContent = ms(Math.max(0, ((Date.now() - a.start) / 1000) | 0));
  const on = $('#wk').classList.contains('on'),
    r = $('#rest'),
    l = a.rest ? Math.ceil((a.rest - Date.now()) / 1000) : 0;
  if (a.rest && l <= 0) {
    if (l > -3) beep();
    a.rest = 0;
    save();
  }
  r.classList.toggle('on', on && l > 0);
  if (l > 0 && $('#rt')) {
    $('#rt').textContent = ms(l);
    r.style.setProperty('--v', Math.min(1, l / (a.rlen || l)));
  }
}
setInterval(tick, 500);
async function wake() {
  try {
    lock = await navigator.wakeLock?.request('screen');
  } catch (e) {}
}
