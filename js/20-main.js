// Zdarzenia i start aplikacji.
'use strict';
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b) A_[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'q') {
    web = [];
    hits++;
    $('#msg').textContent = '';
    $('#res').innerHTML = results(t.value);
  } else if (t.id === 'mq') $('#ml').innerHTML = mineList();
  else if (t.id === 'pg') live();
  else if (t.id === 'eq') $('#el2').innerHTML = exList(t.value);
  else if (t.dataset.ex) plan.ex[t.dataset.ex][t.dataset.k] = num(t.value);
  else if (t.dataset.w) {
    const [i, j, k] = t.dataset.w.split(',');
    db.active.ex[i].sets[j][k] = num(t.value);
    save();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'q') {
    e.preventDefault();
    e.target.blur();
    webSearch();
  }
});
$('#file').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const n = sane(JSON.parse(await f.text()));
    ask(
      'Wczytać kopię?',
      `Kopia ma ${Object.keys(n.days).length} zapisanych dni. Zastąpi wszystko, co jest teraz w aplikacji.`,
      'Wczytaj kopię',
      () => {
        db = n;
        first = false;
        openToday();
        cur = T;
        save();
        wk();
        render(1);
        if (needSetup()) openSetup();
        else if (su) closeSetup();
        toast('Kopia wczytana');
      },
    );
  } catch (x) {
    toast('Tego pliku nie da się wczytać. Wybierz kopię zapisaną w tej aplikacji.');
  }
});
function roll() {
  if (iso() !== T) {
    const was = cur === T;
    hmo = iso().slice(0, 7);
    wd = null;
    openToday();
    if (was) cur = T;
    render();
  } else if (
    tab === 'today' &&
    cur === T &&
    !dlg.open &&
    !su &&
    !rp &&
    !$('#wk').classList.contains('on') &&
    !$('main').contains(document.activeElement)
  )
    render();
}
setInterval(roll, 30000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    roll();
    tick();
    if (db.active && $('#wk').classList.contains('on')) wake();
  }
});
openToday();
render();
rise();
if (db.active) wk();
if (needSetup()) openSetup();
if (broken) toast('Zapis był uszkodzony. Możesz wczytać kopię zapasową.');
navigator.storage?.persist?.().catch(() => {});
checkBadges(true);
/* Nowa wersja pobiera się w tle. Gdy jest gotowa, wystarczy jedno dotknięcie. */
if (
  'serviceWorker' in navigator &&
  /^https?:$/.test(location.protocol) &&
  document.querySelector('link[rel=manifest]')
) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register('sw.js', { updateViaCache: 'none' })
    .then((r) => {
      document.addEventListener('visibilitychange', () => document.hidden || r.update().catch(() => {}));
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (had) $('#upd').hidden = false;
  });
}
$('#upd').addEventListener('click', () => location.reload());

document.addEventListener('submit', (e) => {
  const f = e.target.dataset?.form;
  if (f) {
    e.preventDefault();
    A_[f]();
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.getAttribute?.('aria-invalid')) {
    t.removeAttribute('aria-invalid');
    (t.closest('label') || t.parentElement).querySelector('.err')?.remove();
  }
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'fs') {
    fsort = t.value;
    $('#res').innerHTML = results($('#q').value);
  } else if (t.id === 'ms') $('#ml').innerHTML = mineList();
  else if (t.id === 'rs') {
    rsort = t.value;
    $('#rl').innerHTML = recList();
  }
});
document.addEventListener('keydown', (e) => {
  const p = e.target.closest?.('.plot'),
    lr = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (p && lr) {
    e.preventDefault();
    const n = CH[p.closest('.chart').dataset.ch].D,
      at = p.dataset.at === '' || p.dataset.at == null ? (lr > 0 ? -1 : n.length) : +p.dataset.at;
    let i = at + lr;
    while (CH[p.closest('.chart').dataset.ch].M.line && n[i] && !n[i].v) i += lr;
    if (n[i]) point(p, i);
    return;
  }
  if (
    dlg.open ||
    su ||
    rp ||
    $('#wk').classList.contains('on') ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  )
    return;
  if (/^[1-5]$/.test(e.key)) A_.tab(NAV[e.key - 1][0]);
  else if (e.key === '/') {
    e.preventDefault();
    A_.addFood(mealNow());
    $('#q').focus();
  } else if (lr && ['today', 'food', 'train'].includes(tab)) {
    const s = add(cur, lr);
    if (s <= T) A_.day(s);
  }
});
addEventListener('error', (e) => {
  logErr(`${e.message} ${e.filename || ''}:${e.lineno || ''}`);
  toast('Coś poszło nie tak. Zmiany sprzed błędu są zapisane.');
});
addEventListener('unhandledrejection', (e) => {
  if (!/transition|abort/i.test(String(e.reason?.name) + e.reason?.message))
    logErr(e.reason?.message || e.reason);
});
addEventListener('storage', (e) => {
  if (e.key === KEY && e.newValue)
    try {
      db = { ...fresh(), ...JSON.parse(e.newValue) };
      if (!dlg.open) render();
    } catch (x) {
      logErr(x.message);
    }
});

Object.assign(A_, {
  /* Pyta serwer o numer wersji. Czyści tylko pliki aplikacji, nigdy dane. */
  async update() {
    toast('Sprawdzam…');
    let v;
    try {
      const r = await fetch('sw.js?t=' + Date.now(), { cache: 'no-store' });
      v = +/rytm-(\d+)/.exec(await r.text())[1];
    } catch (e) {
      return toast('Nie udało się sprawdzić. Połącz się z internetem i spróbuj ponownie.');
    }
    if (v <= VER) return toast('Masz najnowszą wersję.');
    toast('Pobieram wersję ' + v + '…');
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    for (const k of await caches.keys()) await caches.delete(k);
    location.reload();
  },
});
