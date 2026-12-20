/* Тренажер «Корабель» — навчальний пазл процесуальних документів.
   © Сергій Герасимчук, 2026. Автономний модуль: без мережевих запитів,
   без cookies і localStorage, нічого не зберігає й не надсилає.
   Використання: Trenazher.mount(element, window.TRENAZHER_SCENARII[id]). */
(function (w, d) {
  'use strict';

  var SHIP_SVG =
    '<svg viewBox="0 0 800 340" role="img" aria-labelledby="tz-ship-t" class="tz-ship-svg">' +
    '<title id="tz-ship-t">Корабель: кожна деталь — обов\u2019язковий елемент документа</title>' +
    '<path class="tz-water" d="M0 268 Q50 258 100 268 T200 268 T300 268 T400 268 T500 268 T600 268 T700 268 T800 268 V340 H0Z"/>' +
    '<g class="tz-p" data-ship="prychal"><rect x="10" y="226" width="118" height="16" rx="2"/><rect x="22" y="242" width="10" height="70"/><rect x="62" y="242" width="10" height="70"/><rect x="102" y="242" width="10" height="70"/><text x="69" y="218">причал</text></g>' +
    '<path class="tz-hull" d="M160 196 H600 L600 262 H220 Z"/>' +
    '<g class="tz-p" data-ship="nis"><path d="M600 196 H760 L600 262 Z"/><text x="650" y="222">ніс</text></g>' +
    '<g class="tz-p" data-ship="kil"><path d="M214 262 H604 L596 276 H222 Z"/><text x="410" y="294">кіль</text></g>' +
    '<g class="tz-p" data-ship="trium"><rect x="250" y="214" width="200" height="40" rx="3"/><text x="350" y="239">трюм</text></g>' +
    '<g class="tz-p" data-ship="paluba"><rect x="160" y="184" width="440" height="12"/><circle cx="455" cy="172" r="6"/><rect x="450" y="178" width="10" height="6"/><circle cx="480" cy="172" r="6"/><rect x="475" y="178" width="10" height="6"/><text x="495" y="211">палуба</text></g>' +
    '<g class="tz-p" data-ship="vantazh"><rect x="500" y="150" width="34" height="34"/><rect x="536" y="150" width="34" height="34"/><rect x="518" y="118" width="34" height="32"/><text x="535" y="110">вантаж</text></g>' +
    '<g class="tz-p" data-ship="manifest"><rect x="196" y="122" width="100" height="62" rx="3"/><text x="246" y="158">маніфест</text></g>' +
    '<g class="tz-p" data-ship="palyvo"><rect x="318" y="96" width="34" height="88"/><path d="M314 96 H356 L352 86 H318 Z"/><text x="335" y="78">паливо</text></g>' +
    '<g class="tz-p" data-ship="prapor"><rect x="408" y="30" width="5" height="154"/><path d="M413 32 L470 46 L413 60 Z"/><text x="440" y="22">прапор</text></g>' +
    '<g class="tz-p" data-ship="yakir"><path d="M566 206 V300 M552 300 Q566 316 580 300 M556 220 H576" fill="none"/><circle cx="566" cy="206" r="5"/><text x="566" y="330">якір</text></g>' +
    '<g class="tz-p" data-ship="lotsman"><path d="M672 290 H776 L760 310 H688 Z"/><rect x="712" y="274" width="24" height="16"/><text x="724" y="330">лоцман</text></g>' +
    '</svg>';

  function el(tag, attrs, html) {
    var e = d.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function links(arr) {
    return (arr || []).map(function (l) {
      return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join(', ');
  }
  function money(x) { return x.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function mount(root, sc) {
    if (!root || !sc) return;
    var slotById = {}; sc.slots.forEach(function (s) { slotById[s.id] = s; });
    var partById = {}; sc.parts.forEach(function (p) { partById[p.id] = p; });
    var S = { placed: {}, sel: null, fails: {}, hints: {}, locked: {}, checks: 0, storm: {}, done: false };
    var maxBuild = sc.slots.reduce(function (a, s) { return a + (s.key ? 20 : 10); }, 0);
    var maxStorm = (sc.storm || []).length * 10;

    root.classList.add('tz');
    root.innerHTML = '';

    /* --- шапка, фабула --- */
    var head = el('div', { class: 'tz-head' },
      '<p class="tz-badge">Навчальний тренажер · вигадана справа · не юридична консультація</p>' +
      '<h2 class="tz-h">' + esc(sc.title) + '</h2>');
    root.appendChild(head);

    var fab = el('details', { class: 'tz-fab', open: '' },
      '<summary>Фабула справи</summary>' + sc.fabula.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '<p class="tz-small">' + esc(sc.fabulaNote) + '</p>');
    root.appendChild(fab);

    var how = el('p', { class: 'tz-how' },
      '<b>Як грати.</b> Зберіть корабель — позовну заяву. Кожне гніздо — обов\u2019язковий елемент за кодексом. ' +
      'Натисніть на порожнє гніздо й оберіть деталь зі списку або оберіть деталь на складі, а потім гніздо (на комп\u2019ютері можна перетягнути). Частина деталей — пастки з типовими помилками. ' +
      'Натисніть «Перевірити корабель». Бали: перша правильна перевірка гнізда — 10 (кіль — 20), кожна помилка чи підказка знімає частину балів.');
    root.appendChild(how);

    /* --- рахунок --- */
    var score = el('div', { class: 'tz-score', 'aria-live': 'polite' });
    root.appendChild(score);

    /* --- корабель --- */
    var shipWrap = el('div', { class: 'tz-shipwrap' }, SHIP_SVG);
    root.appendChild(shipWrap);

    var grid = el('div', { class: 'tz-grid' });
    var slotsCol = el('div', { class: 'tz-slots' });
    var binCol = el('div', { class: 'tz-bin' }, '<h3 class="tz-h3">Склад деталей</h3><p class="tz-small">Деталей більше, ніж гнізд: зайві — пастки.</p>');
    var binList = el('div', { class: 'tz-binlist', role: 'list' });
    binCol.appendChild(binList);
    grid.appendChild(slotsCol); grid.appendChild(binCol);
    root.appendChild(grid);

    var bar = el('div', { class: 'tz-bar' });
    var btnCheck = el('button', { type: 'button', class: 'tz-btn tz-primary' }, 'Перевірити корабель');
    var btnReset = el('button', { type: 'button', class: 'tz-btn' }, 'Почати спочатку');
    bar.appendChild(btnCheck); bar.appendChild(btnReset);
    root.appendChild(bar);
    var status = el('div', { class: 'tz-status', 'aria-live': 'polite' });
    root.appendChild(status);

    var after = el('div', { class: 'tz-after' });
    root.appendChild(after);

    /* --- гнізда --- */
    var slotEls = {};
    sc.slots.forEach(function (s, i) {
      var box = el('div', { class: 'tz-slot' + (s.key ? ' tz-key' : ''), 'data-slot': s.id });
      box.innerHTML =
        '<div class="tz-slot-h"><span class="tz-num">' + (i + 1) + '</span>' +
        '<span><b>' + esc(s.name) + '</b> — ' + esc(s.what) + '<br><span class="tz-norm">' + esc(s.norm) + ' ЦПК</span></span></div>' +
        '<div class="tz-dropw"><button type="button" class="tz-drop" aria-label="Гніздо: ' + esc(s.what) + '"><span class="tz-empty">Порожнє гніздо — натисніть, щоб обрати деталь</span></button>' +
        '<button type="button" class="tz-x" hidden aria-label="Зняти деталь із гнізда «' + esc(s.name) + '»" title="Зняти деталь">×</button></div>' +
        '<div class="tz-pick" hidden></div>' +
        '<div class="tz-fb" hidden></div>' +
        '<button type="button" class="tz-hint">Підказка (−2)</button>';
      var drop = box.querySelector('.tz-drop');
      box.querySelector('.tz-x').addEventListener('click', function () { unplace(s.id); drop.focus(); say('Деталь повернуто на склад.'); });
      drop.addEventListener('click', function () { onSlotClick(s.id); });
      drop.addEventListener('dragover', function (e) { if (!S.locked[s.id]) { e.preventDefault(); box.classList.add('tz-over'); } });
      drop.addEventListener('dragleave', function () { box.classList.remove('tz-over'); });
      drop.addEventListener('drop', function (e) {
        e.preventDefault(); box.classList.remove('tz-over');
        var pid = e.dataTransfer.getData('text/plain'); if (pid) place(pid, s.id);
      });
      box.querySelector('.tz-hint').addEventListener('click', function (e) {
        var fb = box.querySelector('.tz-fb');
        if (!S.hints[s.id]) S.hints[s.id] = 1;
        fb.hidden = false; fb.className = 'tz-fb tz-fb-hint';
        fb.innerHTML = esc(s.hint) + ' <span class="tz-links">' + links(s.links) + '</span>';
        e.target.disabled = true; renderScore();
      });
      slotsCol.appendChild(box);
      slotEls[s.id] = box;
    });

    /* --- деталі --- */
    var partEls = {};
    shuffle(sc.parts).forEach(function (p) {
      var b = el('button', { type: 'button', class: 'tz-part', draggable: 'true', role: 'listitem', 'data-part': p.id }, esc(p.text));
      b.addEventListener('click', function () { onPartClick(p.id); });
      b.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move'; });
      partEls[p.id] = b;
      binList.appendChild(b);
    });

    function slotOf(pid) { for (var k in S.placed) if (S.placed[k] === pid) return k; return null; }

    function onPartClick(pid) {
      var at = slotOf(pid);
      if (at) { if (S.locked[at]) return; delete S.placed[at]; S.sel = null; render(); return; }
      S.sel = S.sel === pid ? null : pid; render();
      if (S.sel) say('Деталь обрано. Тепер оберіть гніздо.');
    }
    /* Зняти деталь із гнізда хрестиком: вона повертається на склад, червона позначка зникає. */
    function unplace(sid) {
      if (S.locked[sid] || !S.placed[sid]) return;
      delete S.placed[sid];
      var box = slotEls[sid], fb = box.querySelector('.tz-fb');
      box.classList.remove('tz-bad');
      if (!fb.classList.contains('tz-fb-hint')) fb.hidden = true;
      render();
    }
    function onSlotClick(sid) {
      if (S.locked[sid]) return;
      if (S.sel) { place(S.sel, sid); return; }
      if (S.placed[sid]) { unplace(sid); return; }
      togglePicker(sid);
    }
    function togglePicker(sid) {
      var pk = slotEls[sid].querySelector('.tz-pick');
      var open = pk.hidden;
      root.querySelectorAll('.tz-pick').forEach(function (x) { x.hidden = true; x.innerHTML = ''; });
      if (!open) return;
      pk.innerHTML = '<p class="tz-small">Оберіть деталь для цього гнізда:</p>';
      shuffle(sc.parts).forEach(function (p) {
        if (slotOf(p.id)) return;
        var b = el('button', { type: 'button', class: 'tz-part' }, esc(p.text));
        b.addEventListener('click', function () { pk.hidden = true; pk.innerHTML = ''; place(p.id, sid); slotEls[sid].querySelector('.tz-drop').focus(); });
        pk.appendChild(b);
      });
      pk.hidden = false;
    }
    function place(pid, sid) {
      if (S.locked[sid]) return;
      var prev = slotOf(pid); if (prev && S.locked[prev]) return;
      if (prev) delete S.placed[prev];
      S.placed[sid] = pid; S.sel = null;
      root.querySelectorAll('.tz-pick').forEach(function (x) { x.hidden = true; x.innerHTML = ''; });
      var fb = slotEls[sid].querySelector('.tz-fb');
      if (!fb.classList.contains('tz-fb-hint')) fb.hidden = true;
      slotEls[sid].classList.remove('tz-bad');
      render();
    }

    function slotPoints(s) {
      if (!S.locked[s.id]) return 0;
      var base = s.key ? 20 : 10;
      var v = base - 3 * (S.fails[s.id] || 0) - 2 * (S.hints[s.id] || 0);
      return Math.max(Math.round(base * 0.3), v);
    }
    function stormPoints() {
      var t = 0; for (var k in S.storm) t += S.storm[k].pts; return t;
    }
    function renderScore() {
      var b = sc.slots.reduce(function (a, s) { return a + slotPoints(s); }, 0);
      var st = stormPoints();
      var locked = Object.keys(S.locked).length;
      score.innerHTML =
        '<span>Корабель: <b>' + locked + '/' + sc.slots.length + '</b> деталей</span>' +
        '<span>Бали за збирання: <b>' + b + '</b> з ' + maxBuild + '</span>' +
        (maxStorm ? '<span>Шторм: <b>' + st + '</b> з ' + maxStorm + '</span>' : '');
      return b + st;
    }

    function render() {
      sc.slots.forEach(function (s) {
        var box = slotEls[s.id], drop = box.querySelector('.tz-drop'), pid = S.placed[s.id];
        drop.innerHTML = pid ? '<span class="tz-in">' + esc(partById[pid].text) + '</span>' + ''
                             : '<span class="tz-empty">' + (S.sel ? 'Поставити сюди' : 'Порожнє гніздо — натисніть, щоб обрати деталь') + '</span>';
        box.classList.toggle('tz-filled', !!pid);
        box.querySelector('.tz-x').hidden = !pid || !!S.locked[s.id];
        box.classList.toggle('tz-ok', !!S.locked[s.id]);
        box.classList.toggle('tz-target', !!S.sel && !S.locked[s.id]);
        var g = shipWrap.querySelector('[data-ship="' + s.ship + '"]');
        if (g) {
          g.classList.toggle('tz-on', !!pid);
          g.classList.toggle('tz-gold', !!S.locked[s.id]);
          g.classList.toggle('tz-red', box.classList.contains('tz-bad'));
        }
      });
      sc.parts.forEach(function (p) {
        var b = partEls[p.id], at = slotOf(p.id);
        b.classList.toggle('tz-sel', S.sel === p.id);
        b.classList.toggle('tz-used', !!at);
        b.setAttribute('aria-pressed', S.sel === p.id ? 'true' : 'false');
        b.disabled = !!(at && S.locked[at]);
      });
      renderScore();
    }

    function say(t) { status.textContent = t; }

    btnCheck.addEventListener('click', function () {
      S.checks++;
      var ok = 0, bad = 0, empty = 0;
      sc.slots.forEach(function (s) {
        var box = slotEls[s.id], fb = box.querySelector('.tz-fb'), pid = S.placed[s.id];
        if (S.locked[s.id]) { ok++; return; }
        if (!pid) { empty++; box.classList.remove('tz-bad'); return; }
        var p = partById[pid];
        if (p.slot === s.id) {
          S.locked[s.id] = true; ok++;
          box.classList.remove('tz-bad');
          fb.hidden = false; fb.className = 'tz-fb tz-fb-ok';
          fb.innerHTML = 'Правильно. <span class="tz-links">' + links(s.links) + '</span>';
        } else {
          bad++; S.fails[s.id] = (S.fails[s.id] || 0) + 1;
          box.classList.add('tz-bad');
          fb.hidden = false; fb.className = 'tz-fb tz-fb-bad';
          var why = p.why || ('Ця деталь — з іншого гнізда («' + esc(slotById[p.slot].name) + '»).');
          fb.innerHTML = '<b>Не пасує.</b> ' + (p.why ? esc(why) : why) + (p.links ? ' <span class="tz-links">' + links(p.links) + '</span>' : '');
        }
      });
      render();
      if (ok === sc.slots.length) { signStep(); return; }
      say('Перевірено: правильно ' + ok + ', помилок ' + bad + ', порожніх гнізд ' + empty + '. Виправте червоні деталі.');
    });

    btnReset.addEventListener('click', function () { mount(root, sc); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    /* --- склад після збирання: решта деталей — пастки --- */
    function closeBin() {
      var left = sc.parts.filter(function (p) { return !slotOf(p.id); });
      binCol.innerHTML = '<h3 class="tz-h3">Склад деталей</h3><p class="tz-binnote"><b>Корабель зібрано.</b> Решта ' + left.length + ' ' + (left.length % 10 >= 2 && left.length % 10 <= 4 && (left.length % 100 < 10 || left.length % 100 >= 20) ? 'деталі' : 'деталей') + ' на складі — пастки, їх ставити не треба.</p>' +
        '<details class="tz-dq"><summary>Показати пастки</summary><ul class="tz-left">' + left.map(function (p) { return '<li>' + esc(p.text) + '</li>'; }).join('') + '</ul></details>';
    }
    /* --- останній крок: підпис (з навчальної версії) --- */
    function signStep() {
      if (S.done || S.signing) return; S.signing = true;
      btnCheck.disabled = true;
      closeBin();
      say('Усі ' + sc.slots.length + ' деталей на місці. Лишився підпис.');
      if (!sc.sign) { finish(); return; }
      var box = el('section', { class: 'tz-card tz-sign' },
        '<h3 class="tz-h3">Усі ' + sc.slots.length + ' деталей на місці. Чи можна відпливати?</h3>' +
        '<p>Ще ні. ' + esc(sc.sign.text) + ' <span class="tz-links">' + links(sc.sign.links) + '</span></p>' +
        '<p class="tz-small">Перевірок знадобилося: ' + S.checks + '.</p>');
      var b = el('button', { type: 'button', class: 'tz-btn tz-primary' }, 'Підписати заяву');
      b.addEventListener('click', function () { box.remove(); finish(); });
      box.appendChild(b);
      after.innerHTML = ''; after.appendChild(box);
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      b.focus({ preventScroll: true });
    }

    /* --- фініш: калькулятор, документ, шторм, обговорення --- */
    function finish() {
      if (S.done) return; S.done = true;
      btnCheck.disabled = true;
      say('Корабель зібрано! Тепер документ, калькулятор судового збору і шторм — заперечення відповідача.');
      shipWrap.classList.add('tz-sail');

      after.innerHTML = '';
      after.appendChild(calc());
      after.appendChild(doc());
      if (sc.storm && sc.storm.length) after.appendChild(storm());
      after.appendChild(discuss());
      after.appendChild(el('p', { class: 'tz-small' }, 'Норми звірено ' + esc(sc.checkedAt) + ': ' + esc(sc.sources) + '. Перед використанням перевіряйте чинну редакцію.'));
      after.querySelector('h3').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function calc() {
      var P = sc.params;
      var box = el('section', { class: 'tz-card' },
        '<h3 class="tz-h3">Паливо: калькулятор судового збору</h3>' +
        '<p class="tz-small">Майновий позов фізичної особи: 1% ціни позову, але не менше 0,4 і не більше 5 прожиткових мінімумів для працездатних осіб на 1 січня року подання; в електронній формі — коефіцієнт 0,8 (ст. 4 Закону «Про судовий збір»). Прожитковий мінімум на ' + P.pmYear + ' рік — ' + money(P.pm) + ' грн; з 1 січня наступного року перевірте новий розмір.</p>' +
        '<div class="tz-calc"><label>Ціна позову, грн <input type="number" min="0" step="0.01" value="' + P.claim + '" class="tz-in-claim"></label>' +
        '<label>Прожитковий мінімум, грн <input type="number" min="0" step="0.01" value="' + P.pm + '" class="tz-in-pm"></label>' +
        '<label class="tz-chk"><input type="checkbox" class="tz-in-el"> Подаю через «Електронний суд»</label></div>' +
        '<p class="tz-calc-out" aria-live="polite"></p>');
      var c = box.querySelector('.tz-in-claim'), pm = box.querySelector('.tz-in-pm'), ec = box.querySelector('.tz-in-el'), out = box.querySelector('.tz-calc-out');
      function upd() {
        var v = +c.value || 0, m = +pm.value || 0;
        var raw = v * 0.01, lo = 0.4 * m, hi = 5 * m;
        var fee = Math.min(Math.max(raw, lo), hi), why = raw < lo ? 'спрацював мінімум 0,4 ПМ' : raw > hi ? 'спрацював максимум 5 ПМ' : '1% ціни позову';
        var fin = ec.checked ? fee * 0.8 : fee;
        out.innerHTML = '1% = ' + money(raw) + ' грн; межі: ' + money(lo) + ' – ' + money(hi) + ' грн → <b>' + money(Math.round(fin * 100) / 100) + ' грн</b> (' + why + (ec.checked ? ', × 0,8' : '') + ').';
      }
      [c, pm, ec].forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
      upd();
      return box;
    }

    function doc() {
      var box = el('section', { class: 'tz-card tz-doc' }, '<h3 class="tz-h3">Ваш корабель на воді: навчальна позовна заява</h3>');
      var paper = el('div', { class: 'tz-paper' });
      paper.appendChild(el('div', { class: 'tz-wm', 'aria-hidden': 'true' }, 'НАВЧАЛЬНИЙ ПРИКЛАД'));
      var html = '';
      sc.assemble.forEach(function (a) {
        if (a.title) { html += '<p class="tz-doc-t">' + esc(sc.documentTitle).replace(/\n/g, '<br>') + '</p>'; return; }
        if (a.text) { html += '<p>' + esc(a.text) + '</p>'; return; }
        var t = partById[S.placed[a.slot]].text;
        html += '<p' + (a.strong ? ' class="tz-doc-ask"' : '') + '>' + (a.label ? '<b>' + esc(a.label) + ':</b> ' : '') + esc(t) + '</p>';
      });
      html += '<p class="tz-small">Дата, підпис позивача.</p>';
      paper.insertAdjacentHTML('beforeend', html);
      box.appendChild(paper);
      box.appendChild(el('p', { class: 'tz-warn' }, '<b>Навчальний приклад, не для подання до суду.</b> Це схема структури на вигаданій справі, а не юридична консультація. Результат справи залежить від фактів і доказів.'));
      return box;
    }

    function storm() {
      var box = el('section', { class: 'tz-card tz-storm' },
        '<h3 class="tz-h3">Шторм: захистіть позов</h3><p class="tz-small">Відповідач подав відзив. Оберіть найкращу відповідь на кожне заперечення. Перша спроба — 10 балів, друга — 5.</p>');
      sc.storm.forEach(function (it, i) {
        var q = el('fieldset', { class: 'tz-q' }, '<legend>' + (i + 1) + '. ' + esc(it.q) + '</legend>');
        var fb = el('div', { class: 'tz-fb', hidden: '' });
        var tries = 0;
        shuffle(it.options).forEach(function (o) {
          var b = el('button', { type: 'button', class: 'tz-opt' }, esc(o.t));
          b.addEventListener('click', function () {
            if (S.storm[i] && S.storm[i].done) return;
            tries++;
            if (o.ok) {
              S.storm[i] = { done: true, pts: tries === 1 ? 10 : tries === 2 ? 5 : 0 };
              b.classList.add('tz-opt-ok');
              q.querySelectorAll('.tz-opt').forEach(function (x) { x.disabled = true; });
              fb.hidden = false; fb.className = 'tz-fb tz-fb-ok';
              fb.innerHTML = '<b>Відбито.</b> ' + esc(it.why) + ' <span class="tz-links">' + links(it.links) + '</span>';
              renderScore(); total();
            } else {
              b.classList.add('tz-opt-bad'); b.disabled = true;
              fb.hidden = false; fb.className = 'tz-fb tz-fb-bad';
              fb.innerHTML = 'Слабкий захист. Спробуйте іншу відповідь.';
            }
          });
          q.appendChild(b);
        });
        q.appendChild(fb);
        box.appendChild(q);
      });
      box.appendChild(el('p', { class: 'tz-total', 'aria-live': 'polite' }));
      return box;
    }

    function total() {
      var n = 0; for (var k in S.storm) if (S.storm[k].done) n++;
      if (n < sc.storm.length) return;
      var sum = renderScore(), max = maxBuild + maxStorm, r = sum / max;
      var rank = r >= 0.88 ? 'Капітан' : r >= 0.65 ? 'Штурман' : 'Юнга';
      var t = after.querySelector('.tz-total');
      t.innerHTML = 'Разом: <b>' + sum + ' з ' + max + '</b> балів. Звання: <b>' + rank + '</b>. ' +
        (rank === 'Капітан' ? 'Документ і захист — на рівні.' : 'Перегляньте червоні пояснення й спробуйте ще раз.');
    }

    function discuss() {
      var box = el('section', { class: 'tz-card' }, '<h3 class="tz-h3">Питання для обговорення на занятті</h3>');
      /* Лише питання: відповіді лишаються у викладача. */
      box.appendChild(el('ol', { class: 'tz-dlist' }, (sc.discussion || []).map(function (it) { return '<li>' + esc(it.q) + '</li>'; }).join('')));
      return box;
    }

    render();
  }

  w.Trenazher = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () {
    var nodes = d.querySelectorAll('[data-trenazher]');
    for (var i = 0; i < nodes.length; i++) {
      var id = nodes[i].getAttribute('data-trenazher');
      mount(nodes[i], (w.TRENAZHER_SCENARII || {})[id]);
    }
  });
})(window, document);
