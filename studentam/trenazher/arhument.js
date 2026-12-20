/* Конструктор аргументу: вибір моделі → пояснення, приклад, вправа. Дані — scenarii/arhument-modeli.js (window.ARHUMENT).
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає. Використання: <div data-arhument></div> */
(function (w, d) {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var links = function (a) { return (a || []).map(function (l) { return '<a href="' + esc(l.url) + '"' + (/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l.label) + '</a>'; }).join(', '); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function caseCard(c) { return c ? '<div class="ar-case"><b>' + esc(c.t) + '.</b> ' + esc(c.d) + (c.links ? ' <span class="tz-links">' + links(c.links) + '</span>' : '') + '</div>' : ''; }
  function mount(root, A) {
    if (!root || !A) return;
    root.classList.add('ks');
    root.innerHTML = '<p class="tz-badge">Навчальний тренажер · справжні постанови ВС і вигадані справи · не юридична консультація</p>' +
      '<h2 class="kb-h">Конструктор аргументу</h2><p class="ks-lead">Оберіть модель. Спершу подивіться приклад, потім зберіть аргумент сами: у кожному кроці одна деталь міцна, решта ламають аргумент.</p>' +
      '<div class="kb-pick" role="group" aria-label="Модель аргументу"><span class="kb-pick-l">Модель:</span>' + A.models.map(function (m, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(m.name) + '</button>'; }).join('') + '</div>' +
      '<div class="ar-box"></div><p class="tz-small">' + esc(A.note) + '</p>';
    var box = root.querySelector('.ar-box');
    function show(mi) {
      var M = A.models[mi], E = M.exercise, st = E.steps.map(function () { return { tries: 0, done: false }; });
      var fresh = box.cloneNode(false); box.parentNode.replaceChild(fresh, box); box = fresh;
      box.innerHTML = '<section class="ar-model"><h3 class="kb-h2">' + esc(M.name) + '</h3><p class="ar-formula">' + esc(M.short) + '</p><p>' + esc(M.when) + '</p>' +
        '<h4 class="ar-h">Приклад</h4>' + caseCard(A.cases[M.example.c]) + '<dl class="ar-ex">' + M.example.lines.map(function (l) { return '<dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd>'; }).join('') + '</dl></section>' +
        '<section class="ar-task"><h4 class="ar-h">Ваша вправа</h4>' + caseCard(A.cases[E.c]) + '<p class="ks-lead">' + esc(E.lead) + '</p><p class="kb-score ks-score" aria-live="polite"></p><ol class="ks-chain">' + E.steps.map(function (s, i) {
          return '<li class="ks-step" data-i="' + i + '"><div class="ks-role"><span class="ks-n">' + (i + 1) + '</span>' + esc(s.role) + '</div><fieldset class="tz-q"><legend>' + esc(s.q) + '</legend>' +
            shuffle(s.options.map(function (o, j) { return j; })).map(function (j) { return '<button type="button" class="tz-opt" data-o="' + j + '">' + esc(s.options[j].t) + '</button>'; }).join('') + '<div class="tz-fb" hidden></div></fieldset></li>';
        }).join('') + '</ol><div class="ks-out" hidden></div></section>';
      function score() {
        var pts = st.reduce(function (a, x) { return a + (x.done ? (x.tries === 1 ? 10 : x.tries === 2 ? 5 : 0) : 0); }, 0), n = st.filter(function (x) { return x.done; }).length;
        box.querySelector('.ks-score').innerHTML = '<span>Зібрано: <b>' + n + '/' + st.length + '</b></span><span>Бали: <b>' + pts + '</b> з ' + st.length * 10 + '</span>';
        return n;
      }
      score();
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-o]'); if (b && box.contains(b)) pick(b);
        if (e.target.closest('[data-again]')) { show(mi); root.querySelector('.ar-task').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      function pick(b) {
        var li = b.closest('.ks-step'), i = +li.getAttribute('data-i'), s = E.steps[i], o = s.options[+b.getAttribute('data-o')], fb = li.querySelector('.tz-fb');
        if (st[i].done) return; st[i].tries++;
        var lk = function (x) { return x && x.length ? ' <span class="tz-links">' + links(x) + '</span>' : ''; };
        if (o.ok) {
          st[i].done = true; li.classList.add('ks-ok');
          li.querySelectorAll('.tz-opt').forEach(function (x) { if (x !== b) x.hidden = true; });
          b.classList.add('tz-opt-ok'); b.disabled = true;
          fb.hidden = false; fb.className = 'tz-fb tz-fb-ok'; fb.innerHTML = '<b>Міцно.</b> ' + esc(s.why || '') + lk(s.links);
          var nx = box.querySelector('.ks-step[data-i="' + (i + 1) + '"] .tz-opt');
          if (score() === st.length) finish(); else if (nx) nx.focus({ preventScroll: true });
        } else {
          b.classList.add('tz-opt-bad'); b.disabled = true;
          fb.hidden = false; fb.className = 'tz-fb tz-fb-bad'; fb.innerHTML = '<b>Ламає.</b> ' + esc(o.why || 'Спробуйте іншу деталь.') + lk(o.links);
        }
      }
      function finish() {
        var out = box.querySelector('.ks-out');
        out.innerHTML = '<h3 class="kb-h2">Ваш аргумент за моделлю ' + esc(M.name) + '</h3><div class="kb-doc"><p class="kb-mark">Навчальний приклад, не для подання до суду.</p>' +
          E.steps.map(function (s) { var o = s.options.filter(function (x) { return x.ok; })[0]; return '<p><b>' + esc(s.role) + ':</b> ' + esc(o.t) + (/[.!?]$/.test(o.t) ? '' : '.') + '</p>'; }).join('') + '</div>' +
          '<div class="kb-bar"><button type="button" class="tz-btn" data-again>Пройти ще раз</button></div>';
        out.hidden = false; out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
    root.querySelector('.kb-pick').addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return;
      root.querySelectorAll('[data-m]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      show(+b.getAttribute('data-m'));
    });
    show(0);
  }
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-arhument]').forEach(function (n) { mount(n, w.ARHUMENT); }); });
})(window, document);
