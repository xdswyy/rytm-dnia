// Okna, komunikaty i pola formularzy.
'use strict';

const dlg = $('#dlg'),
  sh = $('#sh');
let cleanup = null;
function sheet(title, html) {
  cleanup?.();
  cleanup = null;
  sh.innerHTML =
    `<div class="top"><h2 id="dt" tabindex="-1" autofocus>${h(title)}</h2><button class="ic" data-a="close" aria-label="Zamknij">${ic('x')}</button></div>` +
    html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function close() {
  if (dlg.open) dlg.close();
}
dlg.addEventListener('close', () => {
  if (dlg.open) return; // od razu otwarto kolejne okno
  cleanup?.();
  cleanup = null;
  document.body.append($('#toast'));
  sh.innerHTML = '';
  pick = null;
});
dlg.addEventListener('click', (e) => {
  if (e.target === dlg) close();
});
let tt, undo;
function toast(m, u) {
  const t = $('#toast');
  (dlg.open ? dlg : document.body).append(t);
  undo = u;
  t.innerHTML = `<span>${h(m)}</span>` + (u ? '<button data-a="undo">Cofnij</button>' : '');
  t.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove('on'), u ? 5500 : 2800);
}
let yes;
function ask(title, text, label, fn, bad) {
  yes = fn;
  sheet(
    title,
    `<p>${h(text)}</p><div class="btns mt"><button class="b g" data-a="close">Anuluj</button><button class="b g ${bad ? 'bad' : 'main'}" data-a="yes">${h(label)}</button></div>`,
  );
}
const inp = (l, n, v, o = '') =>
  `<label class="f">${l}<input name="${n}" value="${h(v)}" ${o} autocomplete="off"></label>`;
const dec = 'inputmode="decimal"',
  V = (n) => $(`[name="${n}"]`, sh)?.value ?? '';
const seg = (a, opts, v, c = '') =>
  `<div class="seg ${c}" role="group">${opts.map(([k, l]) => `<button data-a="${a}" data-v="${h(k)}" aria-pressed="${String(k) === String(v)}">${h(l)}</button>`).join('')}</div>`;
function bad(n, m, root = sh) {
  const e = $(`[name="${n}"],#${n}`, root);
  if (!e) return toast(m);
  e.setAttribute('aria-invalid', 'true');
  const o = e.closest('label') || e.parentElement;
  o.querySelector('.err')?.remove();
  if (m) o.insertAdjacentHTML('beforeend', `<small class="err" role="alert">${h(m)}</small>`);
  e.focus();
  o.querySelector('.err')?.scrollIntoView({ block: 'nearest' });
}
const segV = (a) => $(`[data-a="${a}"][aria-pressed=true]`, sh)?.dataset.v;
