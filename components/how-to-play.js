/* How to Play ("Как се играе"), Figma section "How to Play" (992:36427), 2026-12-14.
   A bottom sheet over the lobby, opened by the hero's "Как се играе?" / "How to play?" button,
   with Figma's five steps (component how-to-play_variant 4: 1542:65916, 1542:65958, 1542:66252,
   1542:66294, 1542:66336):
     1 Season & Match (Избери един победител във всеки кръг)
     2 One Winner     (Не повтаряй победител през полусезона)
     3 Predictions    (Направи прогноза: Изход или резултат)
     4 Power Cards    (Използвай коз: Промени играта)
     5 Points & Ranking (Събирай точки: Изкачвай се нагоре), whose button is "Прогнозирай"
   The sheet around the animation (handle, back button, title, page dots, copy, green button) is
   markup from Figma. The animation in each step's "visual-animation" box is the user's own
   export of Figma's Smart Animate prototype (assets/source/how-to-play/kak-se-igrae-preview),
   turned into components/how-to-play-data.js + assets/how-to-play/ by
   tools/extract-how-to-play.py, and played here the way the user's preview plays it: each
   layer has a state per variant, and the variants follow each other on Figma's timings.
   The data (about 1.8 MB with the pictures) loads the first time the sheet opens.
   "Напред" goes to the next step, the back button to the previous one (from step 1 it closes),
   "Прогнозирай" closes the sheet and opens Прогнози like the lobby's own button ('predict').
   On the English lobby the copy is English (components/lang.js); the pictures inside the
   animation are Figma's and keep their Bulgarian words. */
(function () {
  var tx = (window.fensEn && window.fensEn.t) || function (bg) { return bg; };

  // Figma's copy for the five steps; the sheet's height per step is Figma's (577 / 647 / 567)
  var STEPS = [
    { h: 577, title: tx('Избери един победител<br>във всеки кръг', 'Pick one winner<br>every round'),
      text: tx('Един футболен сезон за доказване! 26 кръга.<br>Всеки кръг избираш един отбор, който ще спечели своя мач в Първа лига.',
               'One football season to prove yourself! 26 rounds.<br>Every round you pick one team to win its match in the First League.') },
    { h: 647, title: tx('Не повтаряй победител<br>през полусезона', 'Don’t repeat a winner<br>in a half-season'),
      text: tx('Избраният победител не може да бъде избран отново до края на полусезона. В следващия всички отбори се рестартират.',
               'A team you picked to win can’t be picked again until the half-season ends. In the next one, all teams are available again.') },
    { h: 567, title: tx('Направи прогноза<br>Изход или резултат', 'Make a prediction<br>Result or score'),
      text: tx('При „Изход от мача“ избираш кой отбор ще победи и получаваш 3 т. Ако си по-смел, заложи на „Точен резултат“ – той носи 4 т.',
               'With “Match Result” you pick the team that wins and get 3 pts. Feeling bold? Go for “Correct Score”: it brings 4 pts.') },
    { h: 567, title: tx('Използвай коз<br>Промени играта', 'Use a power card<br>Change the game'),
      text: tx('Разполагаш с 6 коза – по един от всеки на полусезон. Можеш да използваш един коз на кръг и трябва да го избереш преди неговото начало.',
               'You have 6 power cards, one of each per half-season. You can use one card per round and must pick it before the round starts.') },
    { h: 567, title: tx('Събирай точки<br>Изкачвай се нагоре', 'Collect points<br>Climb the ranks'),
      text: tx('Точките от всяка прогноза се добавят към класиранията за полусезона и целия сезон. Изкачи се в класирането и грабни наградите!',
               'Points from every prediction go to the half-season and season rankings. Climb the rankings and grab the prizes!') }
  ];
  var FIGMA_H = 327; // the sheet's height without its animation box (handle, header, dots, copy, button)

  var EASE = { LINEAR: 'linear', EASE_IN: 'cubic-bezier(.42,0,1,1)', EASE_OUT: 'cubic-bezier(0,0,.58,1)',
    EASE_IN_AND_OUT: 'cubic-bezier(.42,0,.58,1)', EASE_IN_BACK: 'cubic-bezier(.3,-.05,.7,-.5)',
    EASE_OUT_BACK: 'cubic-bezier(.45,1.45,.8,1)', EASE_IN_AND_OUT_BACK: 'cubic-bezier(.7,-.4,.4,1.4)',
    GENTLE: 'cubic-bezier(.33,1.18,.55,1)', QUICK: 'cubic-bezier(.2,1.1,.4,1)', BOUNCY: 'cubic-bezier(.3,1.55,.5,1)',
    SLOW: 'cubic-bezier(.3,1.08,.5,1)', INSTANT: 'linear' };

  var root, panel, sheet, stage, dots, title, text, nextBtn, players = [], cur = -1, dataPromise;

  function loadData() {
    if (window.HTP_STEPS) return Promise.resolve();
    if (!dataPromise) dataPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'components/how-to-play-data.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return dataPromise;
  }

  function build() {
    root = document.createElement('div');
    root.className = 'htp';
    root.hidden = true;
    root.innerHTML =
      '<div class="htp__backdrop" data-close></div>' +
      '<div class="htp__panel">' +
        '<span class="htp__handle" aria-hidden="true"></span>' +
        '<div class="htp__sheet" role="dialog" aria-modal="true" aria-label="' + tx('Как се играе', 'How to play') + '">' +
          '<div class="htp__top">' +
            '<div class="htp__header">' +
              '<button class="htp__back" type="button" aria-label="' + tx('Назад', 'Back') + '" data-back>' +
                '<img src="assets/lobby-main/htp-chevron-left.svg" alt="" width="14" height="14">' +
              '</button>' +
              '<p class="htp__heading">' + tx('Как се играе', 'How to play') + '</p>' +
            '</div>' +
            '<div class="htp__visual"><div class="htp__stage"></div></div>' +
            '<div class="htp__dots" aria-hidden="true">' + STEPS.map(function () { return '<span></span>'; }).join('') + '</div>' +
          '</div>' +
          '<div class="htp__bot">' +
            '<div class="htp__copy" aria-live="polite">' +
              '<p class="htp__title"></p>' +
              '<p class="htp__text"></p>' +
            '</div>' +
            '<button class="htp__next" type="button" data-next></button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    panel = root.querySelector('.htp__panel');
    sheet = root.querySelector('.htp__sheet');
    stage = root.querySelector('.htp__stage');
    dots = root.querySelectorAll('.htp__dots span');
    title = root.querySelector('.htp__title');
    text = root.querySelector('.htp__text');
    nextBtn = root.querySelector('.htp__next');

    root.querySelector('[data-close]').addEventListener('click', close);
    root.querySelector('[data-back]').addEventListener('click', function () { cur > 0 ? go(cur - 1) : close(); });
    nextBtn.addEventListener('click', function () {
      if (cur < STEPS.length - 1) { go(cur + 1); return; }
      close();
      setTimeout(function () { document.dispatchEvent(new CustomEvent('predict')); }, 300);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.hidden) close(); });
  }

  // one step's animation: the user's preview player, with its layer tree inside our stage
  function makePlayer(S) {
    var layer = document.createElement('div');
    layer.className = 'htp__layer';
    var ill = document.createElement('div');
    ill.className = 'htp__ill';
    ill.style.width = S.w + 'px';
    ill.style.height = S.h + 'px';
    layer.appendChild(ill);
    stage.appendChild(layer);

    var P = S.P, els = [];
    S.nodes.forEach(function (N, i) {
      var isLeaf = !S.nodes.some(function (m) { return m.p === i; });
      var d = document.createElement('div');
      d.className = 'htp__n';
      (N.p < 0 ? ill : els[N.p].el).appendChild(d);
      if (N.c) { d.style.overflow = 'hidden'; if (N.r) d.style.borderRadius = N.r + 'px'; }
      if (/^desat/.test(N.n)) d.style.mixBlendMode = 'saturation';
      var first = N.st.find(function (s) { return s && s !== 0; });
      var base = first ? [first[2], first[3]] : [1, 1];
      var imgs = {}, txs = {};
      uniq(N.st.filter(function (s) { return s && s[7] >= 0; }).map(function (s) { return s[7]; })).forEach(function (id) {
        var f = S.files[id], im = S.imgs[id];
        if (!f || !im) return;
        var w0 = im[5], h0 = im[6], e = document.createElement('img');
        e.src = f; e.alt = ''; e.decoding = 'async'; e.draggable = false;
        if (isLeaf) {
          var sx = base[0] / w0, sy = base[1] / h0;
          e.style.left = (-P * sx) + 'px'; e.style.top = (-P * sy) + 'px';
          e.style.width = ((w0 + 2 * P) * sx) + 'px'; e.style.height = ((h0 + 2 * P) * sy) + 'px';
        } else {
          e.style.left = (-P / w0 * 100) + '%'; e.style.top = (-P / h0 * 100) + '%';
          e.style.width = ((w0 + 2 * P) / w0 * 100) + '%'; e.style.height = ((h0 + 2 * P) / h0 * 100) + '%';
        }
        e.style.opacity = 0;
        d.appendChild(e);
        imgs[id] = e;
      });
      if (S.texts) uniq(N.st.filter(function (s) { return s && s[8] >= 0; }).map(function (s) { return s[8]; })).forEach(function (id) {
        var T = S.texts[id], bw = base[0];
        var e = document.createElement('div');
        e.className = 'htp__tx';
        e.style.width = base[0] + 'px'; e.style.height = base[1] + 'px';
        e.style.justifyContent = ({ LEFT: 'flex-start', CENTER: 'center', RIGHT: 'flex-end' })[T.a] || 'flex-start';
        var lines = T.sp.map(function (p) { return p.c; }).join('').split('\n').length;
        var inner = document.createElement('div');
        inner.style.whiteSpace = 'pre';
        inner.style.textAlign = ({ LEFT: 'left', CENTER: 'center', RIGHT: 'right' })[T.a] || 'left';
        var LH = Math.min(base[1] / lines, T.sp[0].s * bw * (lines > 1 ? 1.02 : 1.2));
        T.sp.forEach(function (p) {
          var sp = document.createElement('span');
          sp.textContent = p.c;
          sp.style.fontWeight = p.w;
          sp.style.fontStyle = p.i ? 'italic' : 'normal';
          sp.style.fontSize = (p.s * bw) + 'px';
          sp.style.color = 'rgba(' + p.col.join(',') + ')';
          sp.style.letterSpacing = (p.ls * bw) + 'px';
          sp.style.lineHeight = LH + 'px';
          inner.appendChild(sp);
        });
        inner.style.lineHeight = LH + 'px';
        e.appendChild(inner);
        e.style.opacity = 0;
        d.appendChild(e);
        txs[id] = e;
      });
      if (N.p < 0) { d.style.width = S.w + 'px'; d.style.height = S.h + 'px'; }
      els.push({ el: d, N: N, isLeaf: isLeaf, base: base, imgs: imgs, txs: txs });
    });

    function centre(x, y, w, h, r) {
      var t = -r * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      return [x + w / 2 * c - h / 2 * s, y + w / 2 * s + h / 2 * c];
    }

    function apply(v, dur, ease) {
      var tr = dur > 0 ? (ease || 'linear') : null;
      els.forEach(function (o) {
        var s = o.N.st[v], d = o.el, id;
        d.style.transition = tr ? 'transform ' + dur + 's ' + tr + ', opacity ' + dur + 's ' + tr + ', width ' + dur + 's ' + tr + ', height ' + dur + 's ' + tr : 'none';
        for (id in o.imgs) o.imgs[id].style.transition = tr ? 'opacity ' + dur + 's ' + tr : 'none';
        for (id in o.txs) o.txs[id].style.transition = tr ? 'opacity ' + dur + 's ' + tr : 'none';
        if (!s) { d.style.opacity = 0; return; }
        var x = s[0], y = s[1], w = s[2], h = s[3], r = s[4], op = s[5], z = s[6], img = s[7], c;
        if (o.N.p < 0) d.style.opacity = 1;
        else if (o.isLeaf) {
          d.style.width = o.base[0] + 'px'; d.style.height = o.base[1] + 'px';
          c = centre(x, y, w, h, r);
          d.style.transformOrigin = (o.base[0] / 2) + 'px ' + (o.base[1] / 2) + 'px';
          d.style.transform = 'translate(' + (c[0] - o.base[0] / 2) + 'px,' + (c[1] - o.base[1] / 2) + 'px) rotate(' + (-r) + 'deg) scale(' + (w / o.base[0]) + ',' + (h / o.base[1]) + ')';
          d.style.opacity = op;
        } else {
          d.style.width = w + 'px'; d.style.height = h + 'px';
          c = centre(x, y, w, h, r);
          d.style.transformOrigin = '50% 50%';
          d.style.transform = 'translate(' + (c[0] - w / 2) + 'px,' + (c[1] - h / 2) + 'px) rotate(' + (-r) + 'deg)';
          d.style.opacity = op;
        }
        d.style.zIndex = z;
        for (id in o.imgs) o.imgs[id].style.opacity = (+id === img) ? 1 : 0;
        for (id in o.txs) o.txs[id].style.opacity = (+id === s[8]) ? 1 : 0;
      });
    }

    var token = 0;
    function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function play() {
      var my = ++token, v = S.inst.start;
      apply(v, 0);
      (function loop() {
        var re = S.re[v];
        if (my !== token || !re) return;
        sleep(re[1] * 1000).then(function () {
          if (my !== token) return;
          var dur = re[3] === 'INSTANT' ? 0 : re[2];
          apply(re[0], dur, re[4] ? 'cubic-bezier(' + re[4].join(',') + ')' : (EASE[re[3]] || 'linear'));
          v = re[0];
          return sleep(Math.max(dur * 1000, 16));
        }).then(loop);
      })();
    }
    function stop() { token++; }

    return { layer: layer, h: S.h, play: play, stop: stop };
  }

  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function show(i) {
    var s = STEPS[i];
    panel.style.height = s.h + 'px';
    title.innerHTML = s.title;
    text.innerHTML = s.text;
    nextBtn.textContent = i === STEPS.length - 1 ? tx('Прогнозирай', 'Predict') : tx('Напред', 'Next');
    for (var k = 0; k < dots.length; k++) dots[k].classList.toggle('is-active', k === i);
    root.querySelector('.htp__visual').style.height = (s.h - FIGMA_H) + 'px';
  }

  function go(i) {
    var prev = cur;
    cur = i;
    show(i);
    var p = players[i];
    if (!p) return;
    players.forEach(function (o, k) { o.layer.style.zIndex = k === i ? 2 : (k === prev ? 1 : 0); });
    p.layer.style.transition = 'none';
    p.layer.classList.remove('is-on');
    void p.layer.offsetHeight;
    p.layer.style.transition = '';
    p.layer.classList.add('is-on');
    p.play();
    // the previous step fades out while this one fades in (they differ in size, so one can't
    // simply cover the other), and stops once it's gone
    var old = prev >= 0 && prev !== i ? players[prev] : null;
    if (old) {
      old.layer.classList.remove('is-on');
      setTimeout(function () { if (cur !== prev) old.stop(); }, 450);
    }
  }

  function open() {
    if (!root) build();
    if (!root.hidden) return;
    cur = -1;
    show(0);
    root.hidden = false;
    document.documentElement.classList.add('htp-open');
    void root.offsetHeight;
    root.classList.add('is-open');
    loadData().then(function () {
      if (!players.length) players = window.HTP_STEPS.map(makePlayer);
      if (!root.hidden && cur < 0) go(0);
    }).catch(function () { /* the sheet still reads without its animation */ });
  }

  function close() {
    if (!root || root.hidden) return;
    root.classList.remove('is-open');
    document.documentElement.classList.remove('htp-open');
    setTimeout(function () {
      root.hidden = true;
      players.forEach(function (p) { p.stop(); p.layer.classList.remove('is-on'); });
      cur = -1;
    }, 550);
  }

  window.openHowToPlay = open;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.how-to-play');
    if (b) { e.preventDefault(); open(); }
  });
})();
