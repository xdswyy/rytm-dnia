// Zdjęcia sylwetki w pamięci telefonu (IndexedDB) i raport miesiąca jako obraz.
'use strict';
const idb = (mode, fn) =>
  new Promise((res, rej) => {
    const o = indexedDB.open('rytm-zdjecia', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('p', { keyPath: 'id' });
    o.onerror = () => rej(o.error);
    o.onsuccess = () => {
      const t = o.result.transaction('p', mode),
        r = fn(t.objectStore('p'));
      t.oncomplete = () => {
        o.result.close();
        res(r?.result);
      };
      t.onerror = () => {
        o.result.close();
        rej(t.error);
      };
    };
  });
let phL = [],
  phU = {};
const phFree = () => {
  Object.values(phU).forEach(URL.revokeObjectURL);
  phU = {};
};
const phUrl = (p) => (phU[p.id] ||= URL.createObjectURL(new Blob([p.buf], { type: 'image/jpeg' })));
/* Zmniejsza zdjęcie i usuwa z niego dane o miejscu, bo zapisuje sam obraz. */
async function shrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const im = new Image();
    im.src = u;
    await im.decode();
    const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)),
      c = document.createElement('canvas');
    c.width = R(im.naturalWidth * k);
    c.height = R(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    return await b.arrayBuffer();
  } finally {
    URL.revokeObjectURL(u);
  }
}
async function photosSheet() {
  sheet('Zdjęcia sylwetki', skel(3));
  try {
    phL = (await idb('readonly', (s) => s.getAll())).sort((a, b) => b.d.localeCompare(a.d));
  } catch (e) {
    logErr('Zdjęcia: ' + e?.message);
    return sheet(
      'Zdjęcia sylwetki',
      '<p>Ta przeglądarka nie pozwala zapisać zdjęć. Otwórz apkę z ikony na ekranie początkowym.</p>',
    );
  }
  if (!dlg.open) return;
  sheet(
    'Zdjęcia sylwetki',
    `<p class="mut">Zostają tylko na tym urządzeniu. Nie ma ich w kopii zapasowej, więc ważne zapisz osobno.</p><button class="b main w mt" data-a="phAdd">${ic('plus')}Dodaj zdjęcie z dnia ${dlong(cur)}</button>${phL.length > 1 ? '<button class="b w" style="margin-top:8px" data-a="phCmp">Porównaj pierwsze i ostatnie</button>' : ''}${phL.length ? `<div class="phs">${phL.map((p) => `<button data-a="phOpen" data-v="${p.id}"><img src="${phUrl(p)}" alt="Zdjęcie z ${dlong(p.d)}"><small>${dlong(p.d)}</small></button>`).join('')}</div>` : '<p class="empty mut mt">Zrób pierwsze zdjęcie. Najlepiej zawsze w tym samym miejscu i świetle.</p>'}`,
  );
}
function cmpSheet(a, b) {
  const opt = (s) =>
    phL
      .map(
        (p) =>
          `<option value="${p.id}" ${p.id === s ? 'selected' : ''}>${dlong(p.d)} ${p.d.slice(0, 4)}</option>`,
      )
      .join('');
  sheet(
    'Porównanie',
    `<div class="cmp"><img src="${phUrl(b)}" alt="Po: ${dlong(b.d)}"><img class="ov" src="${phUrl(a)}" alt="Przed: ${dlong(a.d)}"><i></i><input type="range" min="0" max="100" value="50" id="cr" aria-label="Przesuń, aby porównać"></div><div class="two"><label class="f">Przed<select id="ca">${opt(a.id)}</select></label><label class="f">Po<select id="cb">${opt(b.id)}</select></label></div><button class="b w mt" data-a="photos">Wszystkie zdjęcia</button>`,
  );
}
/* Raport bez wagi i kalorii, żeby można go było spokojnie wysłać dalej. */
async function reportCanvas(m) {
  await Promise.all(['400 40px Sans', '700 40px Sans'].map((f) => document.fonts.load(f, 'Aąż'))).catch(
    () => {},
  );
  const L = daysL()
      .filter((s) => s.startsWith(m))
      .map((s) => db.days[s]),
    W = L.reduce((a, d) => a + d.workouts.length, 0),
    min = L.reduce((a, d) => a + d.workouts.reduce((x, w) => x + w.min, 0), 0),
    st = L.reduce((a, d) => a + d.steps, 0),
    wt = L.reduce((a, d) => a + d.water, 0),
    days = L.filter(has).length,
    hb = L.reduce((a, d) => a + (d.habits?.length || 0), 0);
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1350;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, 1350);
  [
    [0, '#2b1d6b'],
    [0.42, '#7d2c85'],
    [0.7, '#cf4463'],
    [1, '#ff9f5e'],
  ].forEach(([p, k]) => g.addColorStop(p, k));
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, 1350);
  const F = (w, s) => (x.font = `${w} ${s}px Sans, system-ui, sans-serif`),
    tx = (t, X, Y, w, s, k = '#fff', al = 'left') => {
      F(w, s);
      x.fillStyle = k;
      x.textAlign = al;
      x.fillText(t, X, Y);
    };
  x.lineCap = 'round';
  x.lineWidth = 9;
  x.strokeStyle = '#ffffff55';
  x.beginPath();
  x.arc(540, 560, 370, Math.PI, 0);
  x.stroke();
  const q = Math.min(1, days / new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()),
    an = Math.PI * (1 + q);
  x.strokeStyle = '#ffd24a';
  x.lineWidth = 13;
  x.beginPath();
  x.arc(540, 560, 370, Math.PI, an);
  x.stroke();
  x.fillStyle = '#ffd24a44';
  x.beginPath();
  x.arc(540 + 370 * Math.cos(an), 560 + 370 * Math.sin(an), 74, 0, 7);
  x.fill();
  x.fillStyle = '#ffd24a';
  x.beginPath();
  x.arc(540 + 370 * Math.cos(an), 560 + 370 * Math.sin(an), 42, 0, 7);
  x.fill();
  const mn2 = dt(m + '-15').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  tx(
    mn2.replace(/^./, (k) => k.toUpperCase()),
    540,
    118,
    650,
    60,
    '#fff',
    'center',
  );
  let nm = db.profile?.name || 'Mój miesiąc',
    z = 84;
  while (F(700, z) && x.measureText(nm).width > 520 && z > 34) z -= 4;
  tx(nm, 540, 400, 700, z, '#fff', 'center');
  tx(`${days} ${plural(days, 'dzień', 'dni', 'dni')} z zapisem`, 540, 470, 500, 40, '#ffffffdd', 'center');
  const R4 = [
    [fmt(W), plural(W, 'trening', 'treningi', 'treningów')],
    [span(min), 'ruchu na treningach'],
    [fmt(st), 'kroków'],
    [f1(wt / 1000) + ' l', 'wypitej wody'],
  ];
  if (hb) R4[1] = min ? R4[1] : [fmt(hb), 'odhaczonych nawyków'];
  R4.forEach(([a, b], i) => {
    const X = 70 + (i % 2) * 480,
      Y = 660 + (i >> 1) * 250;
    x.fillStyle = '#12103bb8';
    x.beginPath();
    x.roundRect(X, Y, 460, 226, 40);
    x.fill();
    let s = 82;
    while (F(700, s) && x.measureText(a).width > 390) s -= 4;
    tx(a, X + 36, Y + 118, 700, s);
    tx(b, X + 36, Y + 178, 500, 36, '#ffffffd0');
  });
  const rc = records()
    .filter((r) => r.bs.startsWith(m) && r.H.length > 1)
    .sort((a, b) => b.best.kg - a.best.kg)[0];
  let foot = rc ? `Rekord: ${rc.n}, ${setT(rc.best, unit(rc.n))}` : '';
  if (foot) {
    let s = 38;
    while (F(600, s) && x.measureText(foot).width > 940) s -= 2;
    tx(foot, 540, 1210, 600, s, '#2b1240', 'center');
  }
  tx('Rytm dnia', 540, 1288, 650, 34, '#2b1240', 'center');
  return c;
}
let repB = null;
Object.assign(A_, {
  photos: photosSheet,
  phAdd() {
    $('#pfile').click();
  },
  phOpen(v) {
    const p = phL.find((p) => p.id === v);
    sheet(
      dlong(p.d) + ' ' + p.d.slice(0, 4),
      `<img class="phbig" src="${phUrl(p)}" alt="Zdjęcie z ${dlong(p.d)}"><div class="btns mt"><button class="b g" data-a="phSave" data-v="${v}">Zapisz lub wyślij</button><button class="b g bad" data-a="phDel" data-v="${v}">Usuń</button></div><button class="b w" style="margin-top:8px" data-a="photos">Wszystkie zdjęcia</button>`,
    );
  },
  phSave(v) {
    const p = phL.find((p) => p.id === v);
    out(`sylwetka-${p.d}.jpg`, 'image/jpeg', p.buf);
  },
  async phDel(v) {
    const p = phL.find((p) => p.id === v);
    await idb('readwrite', (s) => s.delete(v));
    await photosSheet();
    toast('Usunięto zdjęcie', async () => {
      await idb('readwrite', (s) => s.put(p));
      if (dlg.open) photosSheet();
    });
  },
  phCmp() {
    cmpSheet(phL.at(-1), phL[0]);
  },
  async report2() {
    sheet('Raport miesiąca', skel(4));
    const m = hmo,
      c = await reportCanvas(m);
    repB = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (!dlg.open) return;
    const u = URL.createObjectURL(repB);
    sheet(
      'Raport miesiąca',
      `<img class="phbig" src="${u}" alt="Raport miesiąca"><button class="b main w mt" data-a="repSend">Udostępnij lub zapisz</button><p class="note">Celowo nie ma tu wagi ani kalorii. Miesiąc zmienisz strzałkami w kalendarzu.</p>`,
    );
    cleanup = () => URL.revokeObjectURL(u);
  },
  repSend() {
    out(`raport-${hmo}.png`, 'image/png', repB);
  },
});
$('#pfile').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  sheet('Zdjęcia sylwetki', skel(3));
  try {
    const buf = await shrink(f);
    await idb('readwrite', (s) => s.put({ id: id(), d: cur, buf }));
    await photosSheet();
    toast('Dodano zdjęcie');
  } catch (x) {
    logErr('Zdjęcie: ' + x?.message);
    await photosSheet();
    toast('Nie udało się dodać zdjęcia. Wybierz inny plik.');
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'cr') e.target.parentElement.style.setProperty('--p', e.target.value + '%');
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'ca' || e.target.id === 'cb') {
    const g = (i) => phL.find((p) => p.id === $('#' + i).value);
    cmpSheet(g('ca'), g('cb'));
  }
});

dlg.addEventListener('close', () => dlg.open || phFree());
