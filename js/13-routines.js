// Rozgrzewka i rozciąganie z odliczaniem oraz podpowiedź ciężaru na kolejną serię.
'use strict';
const MV = {
  march: ['Marsz w miejscu', 'Unoś kolana wysoko, pracuj ramionami.'],
  arms: ['Krążenia ramion', 'Zataczaj szerokie koła, zmień kierunek w połowie.'],
  hips: ['Krążenia bioder', 'Powoli, w obie strony.'],
  airsquat: ['Przysiady bez obciążenia', 'Spokojne tempo, pięty na podłodze.'],
  legswing: ['Wymachy nóg', 'Przytrzymaj się ściany. Zmień nogę w połowie.'],
  catcow: ['Koci grzbiet', 'Na zmianę zaokrąglaj i wyginaj plecy.'],
  thoracic: ['Skręty tułowia', 'Biodra zostają na wprost.'],
  lunge: ['Wykroki', 'Zmieniaj nogę po każdym powtórzeniu.'],
  jack: ['Pajacyki', 'Lekko, na podgrzanie ciała.'],
  kneepush: ['Pompki na kolanach', 'Kilka wolnych powtórzeń.'],
  bridge: ['Mostek biodrowy', 'Napnij pośladki u góry.'],
  fold: ['Skłon w przód', 'Kolana lekko ugięte, rozluźnij kark.'],
  quad: ['Rozciąganie uda', 'Pięta do pośladka. Zmień nogę w połowie.'],
  hipflex: ['Wykrok w klęku', 'Biodra delikatnie w przód. Zmień nogę w połowie.'],
  chest: ['Otwieranie klatki', 'Łokcie w tył, ściągnij łopatki.'],
  child: ['Pozycja dziecka', 'Oddychaj spokojnie, wydłuż ręce.'],
  cobra: ['Kobra', 'Biodra na podłodze, barki w dół.'],
  calfst: ['Rozciąganie łydki', 'Pięta na podłodze. Zmień nogę w połowie.'],
  overhead: ['Skłony boczne', 'Ręce w górze, powoli na boki.'],
};
const ROUT = {
  w0: [
    'Rozgrzewka całego ciała',
    30,
    ['march', 'arms', 'hips', 'airsquat', 'catcow', 'thoracic', 'lunge', 'jack'],
  ],
  w1: ['Rozgrzewka: góra', 30, ['march', 'arms', 'thoracic', 'catcow', 'kneepush', 'chest']],
  w2: ['Rozgrzewka: nogi', 30, ['march', 'hips', 'legswing', 'airsquat', 'lunge', 'bridge']],
  s0: ['Rozciąganie całego ciała', 40, ['fold', 'quad', 'hipflex', 'chest', 'overhead', 'cobra', 'child']],
  s1: ['Rozciąganie: góra', 40, ['chest', 'overhead', 'thoracic', 'cobra', 'child']],
  s2: ['Rozciąganie: nogi', 40, ['fold', 'quad', 'hipflex', 'calfst', 'child']],
};
const routMin = (r) => Math.max(1, R((r[2].length * (r[1] + 5)) / 60));
/* Wybiera zestaw pasujący do ćwiczeń: 1 góra, 2 nogi, 0 całe ciało. */
function routFor(names) {
  const g = names.map((n) => EX.find((e) => e.n === n)?.g).filter(Boolean),
    legs = g.filter((x) => x === 'Nogi').length,
    top = g.filter((x) => ['Klatka', 'Plecy', 'Barki', 'Ręce'].includes(x)).length;
  return legs && !top ? 2 : top && !legs ? 1 : 0;
}
let rp = null;
const play = $('#play');
function startRoutine(k) {
  rp = { k, i: 0, prep: true, left: 5, end: Date.now() + 5000, paused: false };
  close();
  play.classList.add('on');
  document.body.style.overflow = 'hidden';
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
  } catch (e) {}
  wake();
  drawPlay();
}
function drawPlay() {
  const [name, sec, L] = ROUT[rp.k],
    end = rp.i >= L.length,
    m = MV[L[rp.i]];
  play.innerHTML = `<div class="in"><div class="top"><button class="ic" data-a="rClose" aria-label="Zakończ">${ic('x')}</button><h2>${name}</h2>${end ? '' : `<b>${rp.i + 1} z ${L.length}</b>`}</div>${
    end
      ? `<div class="pend"><i class="badge">${ic('ok')}</i><h1>Zrobione</h1><p class="mut">${rp.k[0] === 'w' ? 'Ciało rozgrzane, możesz zaczynać.' : 'Dobra robota. Napij się wody i odpocznij.'}</p><button class="b main w mt" data-a="rClose">Gotowe</button></div>`
      : `<div class="pbar">${L.map((_, j) => `<i class="${j < rp.i ? 'on' : j === rp.i ? 'cur' : ''}"></i>`).join('')}</div>${fig(L[rp.i], 'huge')}<h1>${m[0]}</h1><p class="mut">${m[1]}</p><p class="count"><span id="pc"></span><small id="pl"></small></p><div class="btns"><button class="b g" data-a="rPause" id="pp">Pauza</button><button class="b main g" data-a="rNext">${rp.i < L.length - 1 ? 'Następne' : 'Zakończ'}</button></div>${L[rp.i + 1] ? `<p class="note center">Potem: ${MV[L[rp.i + 1]][0]}</p>` : ''}</div>`
  }`;
  tickPlay();
}
function tickPlay() {
  if (!rp || rp.i >= ROUT[rp.k][2].length) return;
  if (!rp.paused) rp.left = Math.ceil((rp.end - Date.now()) / 1000);
  if (rp.left <= 0) {
    beep();
    if (rp.prep) {
      rp.prep = false;
      rp.left = ROUT[rp.k][1];
      rp.end = Date.now() + rp.left * 1000;
    } else {
      rp.i++;
      rp.prep = true;
      rp.left = 5;
      rp.end = Date.now() + 5000;
      drawPlay();
      return;
    }
  }
  $('#pc').textContent = rp.left;
  $('#pl').textContent = rp.paused ? 'Pauza' : rp.prep ? 'Przygotuj się' : 'sekund';
  play.classList.toggle('prep', rp.prep);
}
setInterval(tickPlay, 250);
/* Jeśli ostatnio wyszły wszystkie serie z planu, proponujemy odrobinę więcej. */
function nextLoad(e) {
  const p = prev(e.n),
    u = unit(e.n);
  if (!p || !e.goal || p.length < e.goalSets || p.some((s) => s.r < e.goal)) return null;
  const kg = Math.min(...p.map((s) => s.kg || 0));
  return kg
    ? { kg: kg + 2.5, r: e.goal, l: `${f1(kg + 2.5)} kg` }
    : {
        kg: 0,
        r: Math.min(...p.map((s) => s.r)) + (u ? 5 : 1),
        l: u ? `${Math.min(...p.map((s) => s.r)) + 5} s` : `${Math.min(...p.map((s) => s.r)) + 1} powtórzeń`,
      };
}
Object.assign(A_, {
  routines() {
    sheet(
      'Rozgrzewka i rozciąganie',
      [
        ['w', 'Przed treningiem'],
        ['s', 'Po treningu'],
      ]
        .map(
          ([k, t]) =>
            `<h3 class="mt" style="margin-bottom:8px">${t}</h3><div class="list">${Object.keys(ROUT)
              .filter((x) => x[0] === k)
              .map(
                (x) =>
                  `<button class="row" data-a="rStart" data-v="${x}">${fig(ROUT[x][2][1], 'mini')}<span class="g"><b>${ROUT[x][0]}</b><small>${ROUT[x][2].length} ruchów, około ${routMin(ROUT[x])} min</small></span>${ic('next')}</button>`,
              )
              .join('')}</div>`,
        )
        .join('') +
        '<p class="note">Rozciągaj się bez bólu i spokojnie oddychaj. Przy urazie najpierw porozmawiaj z fizjoterapeutą.</p>',
    );
  },
  rStart: startRoutine,
  rNext() {
    rp.i++;
    rp.prep = true;
    rp.paused = false;
    rp.left = 5;
    rp.end = Date.now() + 5000;
    drawPlay();
  },
  rPause(v, b) {
    rp.paused = !rp.paused;
    if (!rp.paused) rp.end = Date.now() + rp.left * 1000;
    b.textContent = rp.paused ? 'Wznów' : 'Pauza';
    tickPlay();
  },
  rClose() {
    rp = null;
    play.classList.remove('on');
    play.innerHTML = '';
    if (!$('#wk').classList.contains('on')) document.body.style.overflow = '';
  },
  useLoad(v) {
    const e = db.active.ex[+v],
      n = nextLoad(e);
    e.sets.forEach((s) => s.ok || Object.assign(s, { kg: n.kg, r: n.r }));
    e.used = true;
    save();
    const top = $('#wk').scrollTop;
    wk();
    $('#wk').scrollTop = top;
  },
});
