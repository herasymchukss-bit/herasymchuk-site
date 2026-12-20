/* Тренажер «Як обрати спосіб захисту» — кіль корабля.
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-sposib></div> + дані window.SPOSIB_ZAKHYSTU. */
(function (w, d) {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function links(a) { return (a || []).map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join(', '); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function mount(root, D) {
    if (!root || !D) return;
    var pts = {}, max = D.cases.length * 10;
    root.classList.add('tz');
    root.innerHTML =
      '<p class="tz-badge">Навчальний тренажер · вигадані ситуації · не юридична консультація</p>' +
      '<h2 class="tz-h">Як обрати спосіб захисту</h2>' +
      '<p class="tz-how">Спосіб захисту — кіль позову: на ньому тримається все інше. Добрі докази не врятують позов, якщо обрано спосіб, який не відновить право. Спершу пройдіть чотири питання, потім оберіть спосіб у кожній ситуації. Перша спроба — 10 балів, друга — 5.</p>' +
      (w.TREE ? '<section class="tz-card sp-nav"><h3 class="tz-h3">Що сталося з правом?</h3><p class="tz-small">Кілька питань приведуть до способу, норми, формули вимоги й типової помилки.</p><div class="sp-tree" aria-live="polite"></div></section>' +
        '<h3 class="tz-h3 sp-drill">Перевірте себе: ' + D.cases.length + ' ситуацій</h3>' : '') +
      '<div class="tz-score sp-score" aria-live="polite"></div>' +
      '<ol class="sp-steps">' + D.steps.map(function (s) { return '<li><b>' + esc(s.q) + '</b> ' + esc(s.a) + '</li>'; }).join('') + '</ol>' +
      '<div class="sp-cases"></div><p class="tz-total sp-total" aria-live="polite"></p>' +
      '<p class="tz-small">Норми ЦК звірено ' + esc(D.checkedAt) + ' за zakon.rada.gov.ua. Перед використанням перевіряйте чинну редакцію і практику Верховного Суду.</p>';
    var wrap = root.querySelector('.sp-cases');
    /* Навігатор «Що сталося з правом?» — дерево з навчальної версії (remedy.js: TREE, REM, CHECKS). */
    var path = [], tbox = root.querySelector('.sp-tree');
    function tree() {
      if (!tbox) return;
      var node = 'start', crumbs = [];
      path.forEach(function (i) { var a = w.TREE[node].a[i]; crumbs.push(a[0]); node = a[1]; });
      var head = crumbs.length ? '<p class="sp-path">' + crumbs.map(esc).join(' <span aria-hidden="true">→</span> ') + '</p>' : '';
      var back = path.length ? '<div class="tz-bar"><button type="button" class="tz-btn" data-t="back">Назад</button><button type="button" class="tz-btn" data-t="new">Спочатку</button></div>' : '';
      if (node.indexOf('R:') === 0) {
        var r = w.REM[node.slice(2)];
        tbox.innerHTML = head + '<div class="sp-res"><h4>' + r.n + '</h4><dl><dt>Норма</dt><dd>' + r.l().join(', ') + '</dd><dt>Як звучить вимога</dt><dd class="sp-ask">' + r.p + '</dd><dt>До кого</dt><dd>' + r.who + '</dd><dt>Типова помилка</dt><dd>' + (typeof r.bad === 'function' ? r.bad() : r.bad) + '</dd></dl></div>' + back;
      } else {
        tbox.innerHTML = head + '<p class="sp-tq"><b>' + w.TREE[node].q + '</b></p>' + w.TREE[node].a.map(function (a, i) { return '<button type="button" class="tz-opt" data-i="' + i + '">' + a[0] + '</button>'; }).join('') + back;
      }
    }
    if (tbox) tbox.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i != null) path.push(+b.dataset.i); else if (b.dataset.t === 'back') path.pop(); else path = [];
      tree(); var f = tbox.querySelector('button'); if (f) f.focus({ preventScroll: true });
    });
    tree();
    function score() {
      var s = 0, done = 0; for (var k in pts) { s += pts[k]; done++; }
      root.querySelector('.sp-score').innerHTML = '<span>Ситуацій: <b>' + done + '/' + D.cases.length + '</b></span><span>Бали: <b>' + s + '</b> з ' + max + '</span>';
      if (done === D.cases.length) {
        var r = s / max;
        root.querySelector('.sp-total').innerHTML = 'Разом: <b>' + s + ' з ' + max + '</b>. ' + (r >= 0.9 ? 'Кіль міцний.' : r >= 0.6 ? 'Майже: перечитайте пояснення до помилок.' : 'Варто повернутися до чотирьох питань угорі.');
      }
    }
    D.cases.forEach(function (c, i) {
      var f = d.createElement('fieldset'); f.className = 'tz-q';
      f.innerHTML = '<legend>' + (i + 1) + '. ' + esc(c.title) + '</legend><p class="sp-fab">' + esc(c.fab) + '</p><p class="tz-small">Оберіть найефективніший спосіб захисту:</p>';
      var fb = d.createElement('div'); fb.className = 'tz-fb'; fb.hidden = true;
      var tries = 0;
      shuffle(c.options).forEach(function (o) {
        var b = d.createElement('button'); b.type = 'button'; b.className = 'tz-opt'; b.textContent = o.t;
        b.addEventListener('click', function () {
          if (c.id in pts) return;
          tries++;
          if (o.ok) {
            pts[c.id] = tries === 1 ? 10 : tries === 2 ? 5 : 0;
            b.classList.add('tz-opt-ok');
            f.querySelectorAll('.tz-opt').forEach(function (x) { x.disabled = true; });
            fb.hidden = false; fb.className = 'tz-fb tz-fb-ok';
            fb.innerHTML = '<b>Так.</b> ' + esc(c.why) + ' <span class="tz-links">' + links(c.links) + '</span>';
            score();
          } else {
            b.classList.add('tz-opt-bad'); b.disabled = true;
            fb.hidden = false; fb.className = 'tz-fb tz-fb-bad';
            fb.innerHTML = '<b>Не той кіль.</b> ' + esc(o.why);
          }
        });
        f.appendChild(b);
      });
      f.appendChild(fb);
      wrap.appendChild(f);
    });
    score();
  }
  w.Sposib = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () {
    d.querySelectorAll('[data-sposib]').forEach(function (n) { mount(n, w.SPOSIB_ZAKHYSTU); });
  });
})(window, document);
