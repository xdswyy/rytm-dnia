// Punkty planu dnia.
'use strict';

const TY = [
  ['task', 'Zadanie'],
  ['meal', 'Posiłek'],
  ['water', 'Woda'],
  ['train', 'Trening'],
  ['sleep', 'Sen'],
];
let edit = null;
function itemSheet(x, tpl) {
  edit = { x, tpl };
  const n = !x;
  x = x || {
    t: hm(Math.ceil((nowM() + 1) / 15) * 15),
    name: '',
    type: 'task',
    meal: 0,
    days: [0, 1, 2, 3, 4, 5, 6],
  };
  sheet(
    n ? 'Nowy punkt planu' : 'Punkt planu',
    `${inp('Nazwa', 'name', x.name, 'maxlength="60"')}${inp('Godzina', 't', x.t, 'type="time"')}<h3 class="mt">Rodzaj</h3>${seg('ty', TY, x.type)}<div id="mw" ${x.type === 'meal' ? '' : 'hidden'}><h3 class="mt">Który posiłek</h3>${seg(
      'im',
      MEALS.map((m, i) => [i, m]),
      x.meal ?? 0,
    )}</div>${
      tpl
        ? `<h3 class="mt">Dni</h3><div class="seg">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button data-a="tg" data-v="${d}" aria-pressed="${x.days.includes(d)}">${DOW[d]}</button>`).join('')}</div>`
        : n
          ? `<h3 class="mt">Powtarzanie</h3>${seg(
              'rep',
              [
                ['0', 'Tylko dziś'],
                ['1', 'Codziennie'],
              ],
              '0',
            )}`
          : ''
    }<button class="b main w mt" data-a="itemSave">${n ? 'Dodaj punkt' : 'Zapisz zmiany'}</button>${n ? '' : `${!tpl && !x.done && cur === T ? `<button class="b w" style="margin-top:8px" data-a="shift" data-v="${x.id}">Przesuń lub pomiń</button>` : ''}<button class="b w bad" style="margin-top:8px" data-a="itemDel">${tpl ? 'Usuń ze stałego planu' : 'Usuń z tego dnia'}</button>`}`,
  );
}
