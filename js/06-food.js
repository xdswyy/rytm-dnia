// Wyszukiwarka, skaner, porcje i przepisy.
'use strict';

let meal = 0,
  pick = null,
  res = [],
  web = [],
  hits = 0,
  fsort = '';
const order = (L) =>
  fsort === 'p' ? [...L].sort((a, b) => b.p - a.p) : fsort === 'k' ? [...L].sort((a, b) => a.k - b.k) : L;
const skel = (n) =>
  `<div class="list mt" aria-hidden="true">${'<div class="skel"><i></i><i></i></div>'.repeat(n)}</div>`;
// // pick = szkic przepisu, gdy wybieramy składnik
const allF = () => [...db.recipes, ...db.foods, ...FOODS],
  norm = (s) =>
    s
      .toLowerCase()
      .replace(/ł/g, 'l')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
const fkey = (f) => f.code || f.id;
function results(q) {
  const w = norm(q).trim().split(/\s+/).filter(Boolean);
  let L;
  if (!w.length) {
    const s = new Set();
    L = [...db.favs, ...db.recent].filter((f) => !s.has(fkey(f)) && s.add(fkey(f)));
    if (!L.length) L = FOODS.slice(0, 12);
  } else
    L = allF()
      .concat(db.recent.filter((f) => f.code))
      .filter((f) => w.every((x) => norm(f.n + ' ' + (f.b || '')).includes(x)))
      .slice(0, 40);
  L = order(L);
  const W = order(web);
  res = [...W, ...L];
  const it = (f, i) =>
    `<button class="row" data-a="food" data-v="${i}"><span class="g"><b>${h(f.n)}</b><small class="num">${f.b ? h(f.b) + ', ' : ''}${fmt(f.k)} kcal w 100 g</small></span></button>`;
  return (
    (w.length ? '' : quickSheet()) +
    (web.length ? `<h3 class="mt">Z Open Food Facts</h3><div class="list">${W.map(it).join('')}</div>` : '') +
    (L.length
      ? `<h3 class="mt" style="margin-bottom:8px">${w.length ? 'Na telefonie' : db.favs.length || db.recent.length ? 'Ulubione i ostatnie' : 'Popularne'}</h3><div class="list">${L.map((f, i) => it(f, i + web.length)).join('')}</div>`
      : w.length
        ? '<p class="note">Nie ma tego na telefonie. Poszukaj w internecie albo dodaj własny produkt.</p>'
        : '')
  );
}
function foodSheet() {
  web = [];
  sheet(
    pick ? 'Dodaj składnik' : MEALS[meal],
    `<label class="f" style="margin:0">Szukaj produktu<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="np. skyr"></label><div class="btns" style="margin-top:10px"><button class="b g" data-a="web" id="wb">Szukaj w internecie</button><button class="b" data-a="scan">${ic('scan')}Skanuj</button><button class="b w" data-a="own">Dodaj własny produkt</button></div><label class="f">Kolejność<select id="fs">${[
      ['', 'Najtrafniejsze'],
      ['p', 'Najwięcej białka'],
      ['k', 'Najmniej kalorii'],
    ]
      .map(([k, l]) => `<option value="${k}" ${k === fsort ? 'selected' : ''}>${l}</option>`)
      .join(
        '',
      )}</select></label><div id="msg" role="status" class="note"></div><div id="res">${results('')}</div>`,
  );
}
function fromOFF(p, code) {
  const n = p.nutriments || {},
    k = n['energy-kcal_100g'] ?? (n['energy-kj_100g'] ?? n.energy_100g) / 4.184;
  if (!isFinite(k) || !p.product_name) return null;
  const b = [].concat(p.brands || [])[0];
  return {
    id: 'o' + (code || p.code),
    code: String(code || p.code),
    n: String(p.product_name).slice(0, 90),
    b: b
      ? String(b)
          .replace(/^\w\w:/, '')
          .split(',')[0]
          .slice(0, 40)
      : '',
    k: num(k),
    p: num(n.proteins_100g),
    f: num(n.fat_100g),
    c: num(n.carbohydrates_100g),
    g: num(p.serving_quantity) || 100,
  };
}
async function get(u) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(u, { signal: c.signal });
    if (r.status === 404) return { status: 0 };
    if (!r.ok) throw 0;
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
async function webSearch() {
  const q = $('#q')?.value.trim(),
    m = $('#msg');
  if (!q || q.length < 2) {
    m.textContent = 'Wpisz nazwę produktu.';
    return;
  }
  m.textContent = 'Szukam w Open Food Facts…';
  $('#res').innerHTML = skel(4);
  const wb = $('#wb');
  wb.disabled = true;
  wb.classList.add('busy');
  const free = () => {
      wb.disabled = false;
      wb.classList.remove('busy');
    },
    my = ++hits,
    F = '&page_size=25&fields=code,product_name,brands,nutriments,serving_quantity',
    c = q.replace(/[":()\[\]{}\\\/*?~^+-]/g, ' ');
  let L = [];
  try {
    const S = async (s) =>
      (await get('https://search.openfoodfacts.org/search?q=' + encodeURIComponent(s) + F)).hits || [];
    try {
      L = await S(c + ' countries:"en:poland"');
    } catch (e) {}
    if (!L.length) L = await S(c);
  } catch (e) {
    try {
      L =
        (
          await get(
            'https://world.openfoodfacts.org/cgi/search.pl?action=process&search_simple=1&json=1&search_terms=' +
              encodeURIComponent(q) +
              F,
          )
        ).products || [];
    } catch (e) {
      free();
      logErr('Wyszukiwanie: ' + (e?.message || 'błąd serwera'));
      if (my === hits && $('#msg')) {
        $('#msg').textContent = 'Brak połączenia z bazą. Sprawdź internet i spróbuj ponownie.';
        $('#res').innerHTML = results(q);
      }
      return;
    }
  }
  free();
  if (my !== hits || !$('#res')) return;
  web = L.map((p) => fromOFF(p))
    .filter(Boolean)
    .slice(0, 20);
  $('#msg').textContent = web.length
    ? ''
    : 'Nic nie znaleziono. Spróbuj innej nazwy albo dodaj własny produkt.';
  $('#res').innerHTML = results(q);
}
async function byCode(code) {
  code = String(code).replace(/\D/g, '');
  if (code.length < 8) return bad('cd', 'Kod powinien mieć co najmniej 8 cyfr.');
  const l = [...db.foods, ...db.recent].find((f) => f.code === code);
  if (l) return portion(l);
  sheet('Szukam produktu', `<p class="mut">Kod ${code}</p>${skel(3)}`);
  try {
    const j = await get(
        `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity`,
      ),
      f = j.status && j.product ? fromOFF(j.product, code) : null;
    if (!dlg.open) return;
    f ? portion(f) : own(code, j.product?.product_name);
  } catch (e) {
    if (dlg.open)
      sheet(
        'Brak połączenia',
        `<p>Nie udało się pobrać produktu ${code}. Sprawdź internet albo wpisz dane z etykiety.</p><div class="btns mt"><button class="b g" data-a="own" data-code="${code}">Wpisz ręcznie</button><button class="b main g" data-a="code" data-v="${code}">Spróbuj ponownie</button></div>`,
      );
  }
}
let ownBack = false;
function own(code, n, f, back) {
  ownBack = !!back;
  const v = (k) => (f ? f1(f[k]) : '');
  sheet(
    f ? 'Edytuj produkt' : 'Własny produkt',
    `${code ? `<p class="note" style="margin:0">Kodu ${h(code)} nie ma w bazie z pełnymi danymi. Przepisz wartości z etykiety, a następnym razem skaner go rozpozna.</p>` : ''}${inp('Nazwa', 'n', f ? f.n : n || '', 'maxlength="80"')}<p class="note">Wartości na 100 g lub 100 ml</p><div class="two">${inp('Kalorie (kcal)', 'k', v('k'), dec)}${inp('Białko (g)', 'p', v('p'), dec)}${inp('Tłuszcze (g)', 'f', v('f'), dec)}${inp('Węglowodany (g)', 'c', v('c'), dec)}</div>${inp('Typowa porcja (g)', 'g', f ? f1(f.g) : '100', dec)}<button class="b main w mt" data-a="ownSave" data-code="${h(code || f?.code || '')}" data-id="${f?.id || ''}">Zapisz produkt</button>${f ? `<button class="b w bad" style="margin-top:8px" data-a="mineDel" data-v="${f.id}">Usuń produkt</button>` : ''}`,
  );
}
let sel = null;
function portion(f, entry) {
  sel = { f, entry };
  const g = entry ? entry.g : f.g || 100,
    fav = db.favs.some((x) => fkey(x) === fkey(f));
  sheet(
    f.n,
    `${f.b ? `<p class="mut">${h(f.b)}</p>` : ''}${inp('Ilość (g lub ml)', 'g', R(g), dec + ' id="pg"')}<div class="seg">${[...new Set([f.g || 100, 50, 100, 200])].map((x) => `<button data-a="pg" data-v="${x}" aria-pressed="false">${x === f.g ? 'Porcja ' : ''}${fmt(x)}</button>`).join('')}</div><div id="calc" class="mt"></div>${
      pick
        ? ''
        : `<h3 class="mt">Posiłek</h3>${seg(
            'pm',
            MEALS.map((m, i) => [i, m]),
            entry ? entry.meal : meal,
          )}`
    }
 <button class="b main w mt" data-a="put">${entry ? 'Zapisz zmiany' : pick ? 'Dodaj składnik' : 'Dodaj'}</button>${entry ? '<button class="b w bad" style="margin-top:8px" data-a="delEntry">Usuń</button>' : `<button class="b w" style="margin-top:8px" data-a="fav" aria-pressed="${fav}">${ic('star')}<span>${fav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}</span></button>`}${!entry && db.foods.includes(f) ? '<button class="b w bad" style="margin-top:8px" data-a="delFood">Usuń produkt z listy</button>' : ''}`,
  );
  live();
}
const at = (f, g) => ({ k: (f.k * g) / 100, p: (f.p * g) / 100, f: (f.f * g) / 100, c: (f.c * g) / 100 });
function live() {
  const x = at(sel.f, num($('#pg').value));
  $('#calc').innerHTML =
    `<span class="big num">${fmt(x.k)}</span> <span class="mut">kcal</span><p class="mut num">Białko ${f1(x.p)} g, tłuszcze ${f1(x.f)} g, węglowodany ${f1(x.c)} g</p>`;
}
let rec = null;
function recSheet() {
  pick = null;
  const t = rt();
  sheet(
    rec.id ? 'Przepis' : 'Nowy przepis',
    `${inp('Nazwa', 'rn', rec.n)}${inp('Liczba porcji', 'rp', rec.por, dec)}<div class="row sp mt"><h3>Składniki</h3><button class="link" data-a="recAdd">Dodaj składnik</button></div>${rec.ing.length ? `<div class="list">${rec.ing.map((i, x) => `<div class="row"><span class="g"><b>${h(i.n)}</b><small class="num">${fmt(i.g)} g, ${fmt(i.k)} kcal</small></span><button class="ic p" data-a="recDel" data-v="${x}" aria-label="Usuń ${h(i.n)}">${ic('x')}</button></div>`).join('')}</div>` : '<p class="mut">Dodaj pierwszy składnik.</p>'}<p class="note num">Całość: ${fmt(t.k)} kcal, ${fmt(t.g)} g</p><button class="b main w mt" data-a="recSave">Zapisz przepis</button>${rec.id ? `<button class="b w" style="margin-top:8px" data-a="recEat">Dodaj porcję do dnia</button><button class="b w" style="margin-top:8px" data-a="recShop">Dodaj składniki do listy zakupów</button><button class="b w bad" style="margin-top:8px" data-a="recRm">Usuń przepis</button>` : ''}`,
  );
}
const rt = () =>
  rec.ing.reduce((a, i) => ({ k: a.k + i.k, p: a.p + i.p, f: a.f + i.f, c: a.c + i.c, g: a.g + i.g }), {
    k: 0,
    p: 0,
    f: 0,
    c: 0,
    g: 0,
  });
const keepRec = () => {
  if ($('[name=rn]', sh)) {
    rec.n = V('rn');
    rec.por = num(V('rp')) || 1;
  }
};
/* skaner */
function script(s) {
  return new Promise((a, b) => {
    if (window.ZXing) return a();
    const e = document.createElement('script');
    e.src = s;
    e.onload = a;
    e.onerror = b;
    document.head.append(e);
  });
}
async function scan() {
  sheet(
    'Skanuj kod kreskowy',
    `<video id="cam" playsinline muted></video><p class="note" id="cm" role="status">Uruchamiam aparat…</p>${inp('Albo wpisz cyfry spod kodu', 'cd', '', 'inputmode="numeric"')}<button class="b w mt" data-a="codeGo">Znajdź produkt</button>`,
  );
  let rd,
    off = false;
  const stop = () => {
    off = true;
    try {
      rd?.reset();
    } catch (e) {}
    const v = $('#cam');
    v?.srcObject?.getTracks().forEach((t) => t.stop());
  };
  cleanup = stop;
  try {
    await script('vendor/zxing.min.js');
    if (off) return;
    const Z = window.ZXing,
      hh = new Map([
        [
          Z.DecodeHintType.POSSIBLE_FORMATS,
          [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E],
        ],
        [Z.DecodeHintType.TRY_HARDER, true],
      ]);
    rd = new Z.BrowserMultiFormatReader(hh, 250);
    await rd.decodeFromConstraints(
      {
        audio: false,
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      },
      'cam',
      (r) => {
        if (r && !off) {
          off = true;
          byCode(r.getText());
        }
      },
    );
    if (off) stop();
    else if ($('#cm'))
      $('#cm').textContent = 'Skieruj aparat na kod. Trzymaj telefon około 15 cm od opakowania.';
  } catch (e) {
    if ($('#cm'))
      $('#cm').textContent =
        e?.name === 'NotAllowedError'
          ? 'Brak zgody na aparat. Zezwól na niego w ustawieniach Safari albo wpisz kod.'
          : 'Aparat jest tu niedostępny. Wpisz cyfry spod kodu.';
  }
}
