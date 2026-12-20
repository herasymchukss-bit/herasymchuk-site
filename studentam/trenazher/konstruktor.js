/* Конструктор позову й аргументу за справжньою постановою ВС. Дані — scenarii/konstruktor-*.js (window.KONSTRUKTOR).
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає. Використання: <div data-konstruktor></div> */
(function (w, d) {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var links = function (a) { return (a || []).map(function (l) { return '<a href="' + esc(l.url) + '"' + (/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l.label) + '</a>'; }).join(', '); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function mount(root, K) {
    if (!root || !K) return;
    root.classList.add('ks');
    root.innerHTML = '<p class="tz-badge">Навчальний тренажер · справжня постанова ВС · не юридична консультація</p>' +
      '<h2 class="kb-h">Позов із рішення: розберіть справжню справу</h2>' +
      (K.tasks.length < 2 ? '' : '<div class="kb-pick" role="group" aria-label="Оберіть завдання"><span class="kb-pick-l">Завдання:</span>' + K.tasks.map(function (t, i) { return '<button type="button" data-t="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(t.tab) + '</button>'; }).join('') + '</div>') +
      '<div class="ks-task"></div>';
    var box = root.querySelector('.ks-task');
    function task(ti) {
      var T = K.tasks[ti], st = T.steps.map(function () { return { tries: 0, done: false }; }), src = T.source || {};
      var fresh = box.cloneNode(false); box.parentNode.replaceChild(fresh, box); box = fresh;
      box.innerHTML = '<figure class="ks-src"><figcaption>' + esc(src.title || '') + '</figcaption>' + (src.quote ? '<blockquote>' + esc(src.quote) + '</blockquote>' : (src.desc ? '<p>' + esc(src.desc) + '</p>' : '')) + '<p class="tz-small">' + esc(src.note || '') + ' <span class="tz-links">' + links(src.links) + '</span></p></figure>' +
        '<p class="ks-lead">' + esc(T.lead) + '</p><p class="kb-score ks-score" aria-live="polite"></p><ol class="ks-chain">' + T.steps.map(function (s, i) {
        return '<li class="ks-step" data-i="' + i + '"><div class="ks-role"><span class="ks-n">' + (i + 1) + '</span>' + esc(s.role) + '</div><fieldset class="tz-q"><legend>' + esc(s.q) + '</legend>' +
          shuffle(s.options.map(function (o, j) { return j; })).map(function (j) { return '<button type="button" class="tz-opt" data-o="' + j + '">' + esc(s.options[j].t) + '</button>'; }).join('') + '<div class="tz-fb" hidden></div></fieldset></li>';
      }).join('') + '</ol><div class="ks-out" hidden></div>';
      function score() {
        var pts = st.reduce(function (a, x) { return a + (x.done ? (x.tries === 1 ? 10 : x.tries === 2 ? 5 : 0) : 0); }, 0), n = st.filter(function (x) { return x.done; }).length;
        box.querySelector('.ks-score').innerHTML = '<span>Зібрано: <b>' + n + '/' + st.length + '</b></span><span>Бали: <b>' + pts + '</b> з ' + st.length * 10 + '</span>';
        return n;
      }
      score();
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-o]'); if (!b || !box.contains(b)) return;
        var li = b.closest('.ks-step'), i = +li.getAttribute('data-i'), s = T.steps[i], o = s.options[+b.getAttribute('data-o')], fb = li.querySelector('.tz-fb');
        if (st[i].done) return; st[i].tries++;
        if (o.ok) {
          st[i].done = true; li.classList.add('ks-ok');
          li.querySelectorAll('.tz-opt').forEach(function (x) { if (x !== b) x.hidden = true; });
          b.classList.add('tz-opt-ok'); b.disabled = true;
          fb.hidden = false; fb.className = 'tz-fb tz-fb-ok'; fb.innerHTML = '<b>Міцно.</b> ' + esc(s.why || '') + (s.links ? ' <span class="tz-links">' + links(s.links) + '</span>' : '');
          var nx = box.querySelector('.ks-step[data-i="' + (i + 1) + '"] .tz-opt');
          if (score() === st.length) finish(); else if (nx) nx.focus({ preventScroll: true });
        } else {
          b.classList.add('tz-opt-bad'); b.disabled = true;
          fb.hidden = false; fb.className = 'tz-fb tz-fb-bad'; fb.innerHTML = '<b>Ламає.</b> ' + esc(o.why || 'Спробуйте іншу деталь.') + (o.links ? ' <span class="tz-links">' + links(o.links) + '</span>' : '');
        }
      });
      function finish() {
        var out = box.querySelector('.ks-out');
        out.innerHTML = '<h3 class="kb-h2">' + (T.id === 'arhument' ? 'Ваш аргумент' : 'Каркас позову') + '</h3><div class="kb-doc"><p class="kb-mark">Навчальний розбір, не для подання до суду.</p>' +
          T.steps.map(function (s) { var o = s.options.filter(function (x) { return x.ok; })[0]; return '<p><b>' + esc(s.role) + ':</b> ' + esc(o.t) + (/[.!?]$/.test(o.t) ? '' : '.') + '</p>'; }).join('') + '</div><p>' + esc(T.result) + '</p>' +
          '<div class="kb-bar"><button type="button" class="tz-btn" data-again>Пройти ще раз</button></div>';
        out.hidden = false; out.querySelector('[data-again]').addEventListener('click', function () { task(ti); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
    if (root.querySelector('.kb-pick')) root.querySelector('.kb-pick').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      root.querySelectorAll('.kb-pick [data-t]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      task(+b.getAttribute('data-t'));
    });
    task(0);
  }
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-konstruktor]').forEach(function (n) { mount(n, w.KONSTRUKTOR); }); });
})(window, document);
