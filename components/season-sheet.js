/*
 * Сезон: the season sheet, Figma section 2113:31281.
 *   2.3 - Prediction / Schedule / Season (570:37886, modal 579:27740): Първи полусезон, a round's matches
 *   2.4 - … (570:38230): the same with the round dropdown open (dropdown 579:28035)
 *   2.5 - … (570:37936, modal 579:29961): Класация, the league table ("Текуща класация")
 * Opens from Прогнози's "Сезон" chip ([data-season-open]). Втори полусезон has no frame of its own:
 * it is Първи полусезон's layout for rounds 14-26.
 * Samples: round 1 and the table are Figma's; round 7 is Прогнози's Следващ list; the other rounds
 * are a round robin made from round 1 (second half = first half with home and away swapped).
 */
(function () {
  'use strict';

  var TEAMS = {
    'spartak-varna': 'Спартак Варна', 'cska-1948': 'ЦСКА 1948', 'levski': 'Левски', 'dunav': 'Дунав Русе',
    'septemvri': 'Септември София', 'arda': 'Арда Кърджали', 'ludogorets': 'Лудогорец',
    'lokomotiv-plovdiv': 'Локомотив Пловдив', 'botev-vratsa': 'Ботев Враца', 'cherno-more': 'Черно море',
    'slavia': 'Славия', 'cska': 'ЦСКА София', 'botev-plovdiv': 'Ботев Пловдив', 'lokomotiv-sofia': 'Локомотив София'
  };

  // Кръг 1 (Figma 579:27740)
  var ROUND1 = [
    ['spartak-varna', 'cska-1948', '17/07', '19:00'], ['levski', 'dunav', '17/07', '21:15'],
    ['septemvri', 'arda', '18/07', '19:00'], ['ludogorets', 'lokomotiv-plovdiv', '18/07', '21:15'],
    ['botev-vratsa', 'cherno-more', '19/07', '19:30'], ['slavia', 'cska', '20/07', '19:15'],
    ['botev-plovdiv', 'lokomotiv-sofia', '21/07', '21:30']
  ];
  // Кръг 7 = Прогнози's Следващ • Кръг 7
  var ROUND7 = [
    ['cska', 'ludogorets', '22/11', '13:00'], ['arda', 'botev-vratsa', '23/11', '14:30'],
    ['botev-plovdiv', 'dunav', '25/11', '18:00'], ['levski', 'lokomotiv-plovdiv', '27/11', '17:30'],
    ['lokomotiv-sofia', 'septemvri', '28/11', '20:00'], ['slavia', 'cska-1948', '30/11', '18:30'],
    ['cherno-more', 'spartak-varna', '30/11', '20:00']
  ];

  // Класация (Figma 579:29961): team, ИМ, П, Р, З, Т
  var TABLE = [
    ['cska', 14, 10, 4, 0, 34], ['levski', 14, 10, 2, 1, 32], ['ludogorets', 14, 9, 2, 1, 30],
    ['cska-1948', 14, 9, 2, 3, 29], ['botev-plovdiv', 14, 7, 2, 5, 23], ['arda', 14, 6, 3, 5, 21],
    ['spartak-varna', 14, 4, 4, 6, 16], ['slavia', 14, 2, 8, 4, 14], ['cherno-more', 14, 3, 4, 7, 13],
    ['dunav', 14, 3, 3, 8, 12], ['lokomotiv-plovdiv', 14, 3, 3, 8, 12], ['septemvri', 14, 3, 2, 9, 11],
    ['botev-vratsa', 14, 2, 4, 8, 10], ['lokomotiv-sofia', 14, 1, 6, 7, 9]
  ];
  var TABLE_NAMES = { 'cherno-more': 'Черно Море' };

  // the 26 rounds: circle method on round 1's pairs (the first team stays, the rest turn)
  var ROUNDS = (function () {
    var top = ROUND1.map(function (m) { return m[0]; });
    var bot = ROUND1.map(function (m) { return m[1]; });
    var times = ROUND1.map(function (m) { return m[3]; });
    var first = [];
    var day0 = Date.UTC(2026, 6, 17);
    for (var r = 0; r < 13; r++) {
      var games = [];
      for (var k = 0; k < 7; k++) {
        var home = top[k], away = bot[k];
        if (r % 2 && k) { var t = home; home = away; away = t; }
        var d = new Date(day0 + (r * 7 + Math.floor(k * 5 / 7)) * 864e5);
        games.push([home, away, pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1), times[k]]);
      }
      first.push(games);
      // turn: top[1..] and bot move one place round the circle
      var lastTop = top.pop();
      bot.push(lastTop);
      top.splice(1, 0, bot.shift());
    }
    first[0] = ROUND1;
    first[6] = ROUND7;
    var second = first.map(function (games, r) {
      return games.map(function (m, k) {
        var d = new Date(Date.UTC(2027, 1, 13) + (r * 7 + Math.floor(k * 5 / 7)) * 864e5);
        return [m[1], m[0], pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1), m[3]];
      });
    });
    return first.concat(second);
  })();

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function crest(team) { return 'assets/crests/' + team + '-small.webp'; }

  var HALVES = [
    { label: 'Първи полусезон', title: 'Първи полусезон (1-13)', from: 1 },
    { label: 'Втори полусезон', title: 'Втори полусезон (14-26)', from: 14 }
  ];

  var root, sheet, body, tabs, half = 0, round = { 0: 1, 1: 14 }, tab = 0, lastFocus = null;

  function build() {
    root = document.createElement('div');
    root.className = 'season-sheet';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Сезон');
    root.innerHTML =
      '<div class="season-sheet__backdrop" data-close></div>' +
      '<div class="season-sheet__panel">' +
        '<div class="season-sheet__handle" aria-hidden="true"></div>' +
        '<div class="season-sheet__sheet">' +
          '<div class="season-sheet__tabs" role="tablist">' +
            HALVES.map(function (h, i) {
              return '<button class="season-tab" type="button" role="tab" data-tab="' + i + '">' + h.label + '</button>';
            }).join('') +
            '<button class="season-tab season-tab--fit" type="button" role="tab" data-tab="2">' +
              '<img class="season-tab__icon" src="assets/lobby-main/season-podium.svg" alt="">Класация</button>' +
          '</div>' +
          '<div class="season-sheet__body"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    sheet = root.querySelector('.season-sheet__panel');
    body = root.querySelector('.season-sheet__body');
    tabs = Array.prototype.slice.call(root.querySelectorAll('.season-tab'));

    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-close]')) return close();
      var tb = t.closest('.season-tab');
      if (tb) { show(+tb.getAttribute('data-tab')); return; }
      if (t.closest('.season-drop__btn')) { toggleDrop(); return; }
      var item = t.closest('.season-drop__item');
      if (item) { round[half] = +item.getAttribute('data-round'); toggleDrop(false); render(); return; }
      if (!t.closest('.season-drop')) toggleDrop(false);
    });
    dragToClose();
  }

  function show(i) {
    tab = i;
    if (i < 2) half = i;
    tabs.forEach(function (b, n) {
      b.classList.toggle('is-active', n === i);
      b.setAttribute('aria-selected', String(n === i));
    });
    render();
  }

  function render() {
    if (tab === 2) {
      body.innerHTML =
        '<div class="season-sheet__row"><p class="season-sheet__title">Текуща класация</p></div>' +
        '<div class="standing-table">' +
          '<div class="standing-row standing-row--head"><span class="standing-row__pos">#</span>' +
            '<span class="standing-row__team">Отбор</span><span>ИМ</span><span>П</span><span>Р</span><span>З</span>' +
            '<span class="standing-row__pts">Т</span></div>' +
          TABLE.map(function (r, n) {
            return '<div class="standing-row"><span class="standing-row__pos">' + (n + 1) + '</span>' +
              '<span class="standing-row__team"><img src="' + crest(r[0]) + '" alt=""><span>' +
                (TABLE_NAMES[r[0]] || TEAMS[r[0]]) + '</span></span>' +
              '<span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span><span>' + r[4] + '</span>' +
              '<span class="standing-row__pts">' + r[5] + '</span></div>';
          }).join('') +
        '</div>';
      return;
    }
    var h = HALVES[half], cur = round[half];
    var items = '';
    for (var n = h.from; n < h.from + 13; n++) {
      items += '<button class="season-drop__item' + (n === cur ? ' is-active' : '') + '" type="button" role="option" aria-selected="' +
        (n === cur) + '" data-round="' + n + '">Кръг ' + n + '</button>';
    }
    body.innerHTML =
      '<div class="season-sheet__row">' +
        '<p class="season-sheet__title">' + h.title + '</p>' +
        '<div class="season-drop">' +
          '<button class="season-drop__btn" type="button" aria-haspopup="listbox" aria-expanded="false">' +
            '<span>Кръг ' + cur + '</span><img src="assets/lobby-main/season-chevron-down.svg" alt=""></button>' +
          '<div class="season-drop__menu" hidden><div class="season-drop__items" role="listbox">' + items + '</div>' +
            '<div class="season-drop__bar"><div class="season-drop__thumb"></div></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="season-events">' +
        ROUNDS[cur - 1].map(function (m) {
          return '<div class="season-match">' +
            '<div class="season-match__team"><img src="' + crest(m[0]) + '" alt=""><span>' + TEAMS[m[0]] + '</span></div>' +
            '<div class="season-match__time">' + m[2] + ' ' + m[3] + 'ч.</div>' +
            '<div class="season-match__team season-match__team--away"><span>' + TEAMS[m[1]] + '</span><img src="' + crest(m[1]) + '" alt=""></div>' +
          '</div>';
        }).join('') +
      '</div>';
    var list = body.querySelector('.season-drop__items');
    list.addEventListener('scroll', thumb, { passive: true });
  }

  // the dropdown's own scrollbar (Figma: a 3px thumb, 80px tall, #0000001a)
  function thumb() {
    var list = body.querySelector('.season-drop__items');
    var bar = body.querySelector('.season-drop__bar');
    var th = body.querySelector('.season-drop__thumb');
    if (!list || !th) return;
    var room = bar.clientHeight - th.offsetHeight;
    var max = list.scrollHeight - list.clientHeight;
    th.style.transform = 'translateY(' + (max > 0 ? room * list.scrollTop / max : 0) + 'px)';
  }

  function toggleDrop(force) {
    var menu = body.querySelector('.season-drop__menu');
    if (!menu) return;
    var open = force === undefined ? menu.hidden : force;
    menu.hidden = !open;
    body.querySelector('.season-drop__btn').setAttribute('aria-expanded', String(open));
    if (open) {
      var list = menu.querySelector('.season-drop__items');
      var on = list.querySelector('.is-active');
      list.scrollTop = on ? Math.max(0, on.offsetTop - list.clientHeight / 2 + on.offsetHeight / 2) : 0;
      thumb();
    }
  }

  function open() {
    if (!root) build();
    lastFocus = document.activeElement;
    show(tab);
    root.hidden = false;
    document.documentElement.classList.add('season-sheet-open');
    root.offsetWidth; // start the slide from below
    root.classList.add('is-open');
    document.addEventListener('keydown', onKey);
  }

  function close() {
    if (!root || root.hidden || root.classList.contains('is-closing')) return;
    toggleDrop(false);
    root.classList.add('is-closing');
    root.classList.remove('is-open');
    sheet.style.transform = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(function () {
      root.hidden = true;
      root.classList.remove('is-closing');
      document.documentElement.classList.remove('season-sheet-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 250);
  }

  function onKey(e) {
    if (e.key !== 'Escape') return;
    var menu = body.querySelector('.season-drop__menu');
    if (menu && !menu.hidden) toggleDrop(false); else close();
  }

  // drag the handle or the tab row down to close it, as the prediction sheet does
  function dragToClose() {
    var y0 = null, dy = 0;
    sheet.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.season-sheet__handle, .season-sheet__tabs, .season-sheet__row')) return;
      y0 = e.clientY; dy = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      if (dy > 4) {
        sheet.style.transition = 'none';
        sheet.style.transform = 'translate(-50%, ' + dy + 'px)';
      }
    });
    window.addEventListener('pointerup', function () {
      if (y0 === null) return;
      y0 = null;
      sheet.style.transition = '';
      if (dy > 90) { close(); return; }
      sheet.style.transform = '';
      if (dy > 4) { // a drag isn't a tap on the tab under it
        var stop = function (e) { e.stopPropagation(); };
        window.addEventListener('click', stop, { capture: true, once: true });
        setTimeout(function () { window.removeEventListener('click', stop, { capture: true }); }, 60);
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-season-open]')) open();
  });
  window.openSeasonSheet = open;
})();
