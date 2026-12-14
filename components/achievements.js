/*
 * Подвизи: the achievements list and its detail sheet.
 *   7.1 - Achievemens / All (662:41779), 7.2 - … / In Progress (671:25069), 7.3 - … / Completed (671:24872):
 *     tab_list_primary + аchievement-card (355 × 110; progress-step Empty / Filled, completed-badge)
 *   7.4 - Achievemens / Мodal 01–04 (477:19029, 574:20662, 574:21460, 574:21714): the sheet that opens on
 *     a card (or its ⓘ): the banner with the name, the rule, "Награди:" with the levels
 *     (level-indicator + level card Current / Default) and, for Дерби усет, "Предстоящи дербита:".
 * Card texts are Figma's; the sheet's rule copy is Figma's for the four it shows and the official rules
 * (docs/fan-league-rules-bg.md §7) for the rest. Progress and prize amounts are samples.
 */
(function () {
  'use strict';

  // groups with tiers (rules §7): a card's sheet lists its tier and the ones above it
  var GROUPS = {
    series: ['hat-trick', 'in-form', 'flawless'],
    exact: ['sniper', 'expert', 'precise-analyst'],
    row: ['double-exact', 'triple-exact'],
    teams: ['variety', 'league-connoisseur']
  };

  var RULE = {
    series: 'Отключваш <b>“Хеттрик”</b> при 3, <b>“Във форма”</b> при 5 и <b>“Безпогрешен”</b> при 10 поредни познати изхода. Грешна прогноза или пропуснат кръг прекъсва серията. Козът “Почивка” я запазва, без да я увеличава.',
    exact: 'Отключваш <b>“Снайперист”</b> при 3, <b>“Експерт”</b> при 5 и <b>“Прецизен анализатор”</b> при 10 познати точни резултата общо за сезона. Не е нужно да са поредни.',
    row: 'Отключваш <b>“Двоен точен”</b> при точен резултат в 2 последователни кръга, а <b>“Троен точен”</b> - в 3.<br>Познат само изход, пропуск или “Почивка” прекъсва поредицата.',
    teams: 'Отключваш <b>“Разнообразие”</b> при 5, а <b>“Познавач на лигата”</b> при 10 различни отбора, чиито победи си познал. Всеки отбор се брои най-много веднъж за сезона.',
    'perfect-month': 'Познай изхода във <b>всеки кръг</b> от един месечен период. Грешка, пропуск или “Почивка” означава, че условието не е изпълнено за този период.',
    'goal-spectacle': 'Познайте точния резултат в мач с <b>поне 5 гола общо</b>. Например 3:2 и 4:1 покриват условието.',
    'trump-master': 'Спечели бонус точки с всеки от трите коза: <b>“Голмайстор”</b>, <b>“Чиста мрежа”</b> и <b>“Всичко или нищо”</b>. Самото използване не е успех; при “Голмайстор” удвояване на 0 т. не носи бонус.',
    'strong-finish': 'Познай изхода във всеки от <b>кръговете 24, 25 и 26</b>. “Почивка” не замества познат изход.',
    'full-season': 'Участвай в поне <b>24 от 26 кръга</b>. Всяка навреме запазена прогноза се брои, включително грешна или анулирана, както и “Почивка”.',
    'derby-instinct': 'Познай<b> точния резултат</b> в мач, предварително обозначен като<b> дерби </b>в играта. Познатият само изход не е достатъчен.'
  };

  // key, name, the card's line, steps, done, state (todo / progress / done), award
  var ACH = [
    { key: 'in-form', name: 'Във Форма', group: 'series', line: '3 / <b>5</b> / 10 поредни познати изхода', of: 5, done: 3, state: 'progress', award: '€10 фрийбет' },
    { key: 'variety', name: 'Разнообразие', group: 'teams', line: 'Познай победи на <b>5</b> / 10 различни отбора', of: 5, done: 4, state: 'progress', award: '€5 фрийбет' },
    { key: 'double-exact', name: 'Двоен Точен', group: 'row', line: '<b>2</b> / 3 поредни точни резултата', of: 2, done: 1, state: 'progress', award: '€5 фрийбет' },
    { key: 'sniper', name: 'Снайперист', group: 'exact', line: '<b>3</b> / 5 / 10 познати точни резултата', of: 3, done: 1, state: 'progress', award: '€5 фрийбет' },
    { key: 'flawless', name: 'Безпогрешен', group: 'series', line: '3 / 5 / <b>10</b> поредни познати изхода', of: 10, done: 0, state: 'todo', award: '€15 фрийбет' },
    { key: 'expert', name: 'Експерт', group: 'exact', line: '3 / <b>5</b> / 10 познати точни резултата', of: 5, done: 0, state: 'todo', award: '€10 фрийбет' },
    { key: 'precise-analyst', name: 'Прецизен анализатор', group: 'exact', line: '3 / 5 / <b>10</b> познати точни резултата', of: 10, done: 0, state: 'todo', award: '€15 фрийбет' },
    { key: 'triple-exact', name: 'Троен Точен', group: 'row', line: '2 / <b>3</b> поредни точни резултата', of: 3, done: 0, state: 'todo', award: '€10 фрийбет' },
    { key: 'league-connoisseur', name: 'Познавач на лигата', group: 'teams', line: 'Познай победи на 5 / <b>10</b> различни отбора', of: 10, done: 0, state: 'todo', award: '€10 фрийбет' },
    { key: 'perfect-month', name: 'Перфектен месец', line: 'Познай изхода във всеки кръг от месеца', of: 4, done: 0, state: 'todo', award: '€5 фрийбет' },
    { key: 'trump-master', name: 'Майстор на козовете', line: 'Спечели бонус с 3 конкретни коза', of: 3, done: 0, state: 'todo', award: '€5 фрийбет' },
    { key: 'strong-finish', name: 'Силен финал', line: 'Познайте изхода в последните 3 кръга', of: 3, done: 0, state: 'todo', award: '€5 фрийбет' },
    // the rules (§8): До финала gives one entry in the season draw, not a free bet
    { key: 'full-season', name: 'До финала', line: 'Участвай в поне 24 от 26 кръга', of: 24, done: 0, state: 'todo', award: 'Участие в тегленето' },
    { key: 'hat-trick', name: 'Хеттрик', group: 'series', line: '3 / 5 / 10 поредни познати изхода', state: 'done', award: '€5 фрийбет' },
    { key: 'goal-spectacle', name: 'Голов спектакъл', line: 'Точен резултат с поне 5 гола', state: 'done', award: '€15 фрийбет' },
    { key: 'derby-instinct', name: 'Дерби усет', line: 'Познай точния резултат в <u>дерби</u>', state: 'done', award: '€5 фрийбет' }
  ];
  var BY_KEY = {};
  ACH.forEach(function (a) { BY_KEY[a.key] = a; });

  // Дерби усет's upcoming derbies (Modal 04): the three match-card states
  var DERBIES = [
    { round: 'Кръг 6', date: 'Четвъртък, 22/11 13:00ч.', home: ['cska', 'ЦСКА'], away: ['ludogorets', 'Лудогорец<br>Разград'], mid: 'predict' },
    { round: 'Кръг 7', date: 'Петък, 23/11 14:30ч.', home: ['spartak-varna', 'Спартак<br>Варна', 'К6'], away: ['botev-vratsa', 'Ботев<br>Враца', 'К1'], mid: 'used' },
    { round: 'Кръг 7', date: 'Петък, 30/11 20:00ч.', home: ['arda', 'Арда<br>Кърджали'], away: ['dunav', 'Дунав<br>Русе', 'К4'], mid: 'soon' }
  ];

  var FILTERS = {
    all: function () { return true; },
    progress: function (a) { return a.state === 'progress'; },
    done: function (a) { return a.state === 'done'; }
  };

  function art(key) { return 'assets/achievements/' + key + '.webp'; }

  function card(a) {
    var body;
    if (a.state === 'done') {
      body = '<div class="ach-card__done"><img src="assets/lobby-main/ach-completed.svg" alt="">Изпълнен</div>';
    } else {
      var steps = '';
      for (var i = 0; i < a.of; i++) steps += '<i' + (i < a.done ? ' class="is-on"' : '') + '></i>';
      body = '<div class="ach-card__bar"><span class="ach-card__steps">' + steps + '</span>' +
        '<span class="ach-card__count">' + a.done + ' от ' + a.of + '</span></div>';
    }
    return '<button class="ach-card ach-card--' + a.state + '" type="button" data-ach="' + a.key + '">' +
      '<img class="ach-card__bgr" src="' + art(a.key) + '" alt="">' +
      '<span class="ach-card__top">' +
        '<span class="ach-card__heading"><span class="ach-card__name">' + a.name + '</span>' +
          '<span class="ach-card__line">' + a.line + '</span></span>' +
        (a.state === 'done' ? '' : body) +
      '</span>' +
      (a.state === 'done' ? body : '') +
      '<span class="ach-card__award"><span>Награда:</span><span class="ach-card__prize">' + a.award + '</span></span>' +
      '<span class="ach-card__info" aria-hidden="true"><img src="assets/lobby-main/ach-info.svg" alt=""></span>' +
    '</button>';
  }

  function renderList(filter) {
    var list = document.querySelector('[data-ach-list]');
    if (!list) return [];
    list.innerHTML = ACH.filter(FILTERS[filter]).map(card).join('');
    return Array.prototype.slice.call(list.children);
  }

  /* ---------- the sheet (7.4) ---------- */
  var root, panel, sheetBody, lastFocus;

  function build() {
    root = document.createElement('div');
    root.className = 'ach-sheet';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML =
      '<div class="ach-sheet__backdrop" data-close></div>' +
      '<div class="ach-sheet__panel">' +
        '<div class="ach-sheet__handle" aria-hidden="true"></div>' +
        '<div class="ach-sheet__sheet"></div>' +
      '</div>';
    document.body.appendChild(root);
    panel = root.querySelector('.ach-sheet__panel');
    sheetBody = root.querySelector('.ach-sheet__sheet');
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) close();
      if (e.target.closest('[data-ach-predict]')) {
        close();
        // as the lobby's "Прогнозирай": Прогнози on График, scrolled to the match list
        setTimeout(function () {
          try { sessionStorage.setItem('fens-predictions-scroll', '1'); } catch (err) { /* opens at the top */ }
          var tab = document.querySelector('.tab-nav__item[href="predictions.html"]');
          if (tab) tab.click(); else window.location.href = 'predictions.html';
        }, 260);
      }
    });
    dragToClose();
  }

  function levels(a) {
    var tiers = a.group ? GROUPS[a.group].slice(GROUPS[a.group].indexOf(a.key)) : [a.key];
    var many = tiers.length > 1;
    var rows = tiers.map(function (k, i) {
      var t = BY_KEY[k];
      return '<div class="ach-level' + (i ? '' : ' is-current') + '">' +
        '<span class="ach-level__heading"><span class="ach-level__name">' + t.name.replace('Точен', 'точен').replace('Форма', 'форма') + '</span>' +
          (many ? '<span class="ach-level__sub">' + (i ? 'Следващо ниво' : 'Текущо ниво') + '</span>' : '') + '</span>' +
        '<span class="ach-level__award">' + t.award + '</span></div>';
    }).join('');
    var dots = '';
    if (many) {
      dots = '<div class="ach-levels__track" aria-hidden="true">' +
        tiers.map(function (k, i) { return (i ? '<i class="ach-levels__line"></i>' : '') + '<i class="ach-levels__dot' + (i ? '' : ' is-current') + '"></i>'; }).join('') +
      '</div>';
    }
    return '<div class="ach-levels">' + dots + '<div class="ach-levels__list">' + rows + '</div></div>';
  }

  function team(t, used) {
    return '<div class="ach-team' + (used ? ' is-used' : '') + '">' +
      '<img src="assets/crests/' + t[0] + '-small.webp" alt=""><span class="ach-team__name">' + t[1] + '</span>' +
      (t[2] ? '<span class="ach-team__used">' + t[2] + '</span>' : '') + '</div>';
  }

  function derbies() {
    return '<div class="ach-derbies"><p class="ach-derbies__title">Предстоящи дербита:</p>' +
      DERBIES.map(function (d) {
        var mid = d.mid === 'predict' ? '<button class="ach-xs-btn" type="button" data-ach-predict>Прогнозирай</button>'
          : d.mid === 'used' ? '<span class="ach-derby__note">И двата отбора са използвани.</span>'
          : '<span class="ach-xs-badge">Предстои</span>';
        return '<div class="ach-derby">' +
          '<div class="ach-derby__time"><span>' + d.round + '</span><img src="assets/lobby-main/ach-dot.svg" alt=""><span>' + d.date + '</span></div>' +
          '<div class="ach-derby__teams">' + team(d.home, !!d.home[2]) +
            '<div class="ach-derby__mid ach-derby__mid--' + d.mid + '">' + mid + '</div>' + team(d.away, !!d.away[2]) + '</div>' +
        '</div>';
      }).join('') + '</div>';
  }

  function open(key) {
    var a = BY_KEY[key];
    if (!a) return;
    if (!root) build();
    lastFocus = document.activeElement;
    root.setAttribute('aria-label', a.name);
    sheetBody.innerHTML =
      '<div class="ach-sheet__top">' +
        '<div class="ach-sheet__banner"><img src="' + art(a.key) + '" alt=""><p>' + a.name.replace('Точен', 'точен').replace('Форма', 'форма') + '</p></div>' +
        '<p class="ach-sheet__rule">' + RULE[a.group || a.key] + '</p>' +
      '</div>' +
      '<div class="ach-sheet__prizes"><p class="ach-sheet__prizes-title"><img src="assets/lobby-main/ach-trophy.svg" alt="">Награди:</p>' + levels(a) + '</div>' +
      (a.key === 'derby-instinct' ? derbies() : '');
    sheetBody.scrollTop = 0;
    root.hidden = false;
    document.documentElement.classList.add('ach-sheet-open');
    root.offsetWidth;
    root.classList.add('is-open');
    document.addEventListener('keydown', onKey);
  }

  function close() {
    if (!root || root.hidden || root.classList.contains('is-closing')) return;
    root.classList.add('is-closing');
    root.classList.remove('is-open');
    panel.style.transform = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(function () {
      root.hidden = true;
      root.classList.remove('is-closing');
      document.documentElement.classList.remove('ach-sheet-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 250);
  }

  function onKey(e) { if (e.key === 'Escape') close(); }

  function dragToClose() {
    var y0 = null, dy = 0;
    panel.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.ach-sheet__handle, .ach-sheet__banner')) return;
      y0 = e.clientY; dy = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      if (dy > 4) { panel.style.transition = 'none'; panel.style.transform = 'translate(-50%, ' + dy + 'px)'; }
    });
    window.addEventListener('pointerup', function () {
      if (y0 === null) return;
      y0 = null;
      panel.style.transition = '';
      if (dy > 90) close(); else panel.style.transform = '';
    });
  }

  /* ---------- the page ---------- */
  var canAnimate = !!Element.prototype.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function riseIn(els) {
    if (!canAnimate) return;
    els.forEach(function (el, n) {
      el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 340, delay: Math.min(n, 7) * 45, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' });
    });
  }

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-ach-tab]'));
  tabs.forEach(function (tab) {
    var f = tab.getAttribute('data-ach-tab');
    var count = tab.querySelector('[data-ach-count]');
    if (count) count.textContent = ACH.filter(FILTERS[f]).length;
    tab.addEventListener('click', function () {
      if (tab.classList.contains('is-active')) return;
      tabs.forEach(function (o) {
        o.classList.toggle('is-active', o === tab);
        o.setAttribute('aria-selected', String(o === tab));
      });
      riseIn(renderList(f));
    });
  });
  renderList('all');

  document.addEventListener('click', function (e) {
    var c = e.target.closest('.ach-card[data-ach]');
    if (c) open(c.getAttribute('data-ach'));
  });
  window.openAchievement = open;
})();
