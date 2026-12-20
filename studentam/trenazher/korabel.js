/* «Корабель»: корабель-лайнер (гнізда з навчальної версії) + справа, бали, «Шторм» і питання з макета сайту.
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-korabel="pozov-borg-rozpyska"></div>; потрібні params.js, korabel-slots.js і файл сценарію. */
(function (w, d) {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var links = function (a) { return (a || []).map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join(', '); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var SHIP = { trium: 'tryum' };
  var plural = function (n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'деталь' : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 'деталі' : 'деталей'; };

  function mount(root, sc) {
    if (!root || !sc) return;
    var V2 = {}; w.KORABEL_SLOTS.forEach(function (s) { V2[s.id] = s; });
    /* гнізда: дані сценарію + опис гнізда з навчальної версії */
    var slots = sc.slots.map(function (s) { var sh = SHIP[s.ship] || s.ship, v = V2[sh] || {}; return { id: s.id, ship: sh, name: v.name || s.name, what: v.what || s.what, key: !!s.key, x: v.x, y: v.y, ref: v.ref, need: v.need || s.hint, why: v.why || '', links: s.links }; });
    var byId = {}; slots.forEach(function (s) { byId[s.id] = s; });
    var parts = sc.parts, pById = {}; parts.forEach(function (p) { pById[p.id] = p; });
    var total = slots.length, maxBuild = slots.reduce(function (a, s) { return a + (s.key ? 20 : 10); }, 0), maxStorm = (sc.storm || []).length * 10;
    var S, order;
    function reset() { S = { put: {}, state: {}, fails: {}, cur: slots[0].id, tries: 0, signed: false, storm: {} }; order = shuffle(parts.map(function (p) { return p.id; })); }

    root.classList.add('kb');
    root.innerHTML =
      '<div class="kb-sky"><div class="kb-in">' +
        '<p class="tz-badge">Навчальний тренажер · вигадана справа · не юридична консультація</p>' +
        '<h2 class="kb-h">Зберіть позов, який попливе</h2>' +
        '<p class="kb-lead">Позовна заява — це корабель. Кожної деталі вимагає кодекс. Оберіть гніздо, візьміть деталь зі складу і перевірте себе. Обережно: частина деталей зіпсована.</p>' +
        '<p class="kb-score" aria-live="polite"></p>' +
      '</div><div class="kb-in kb-grid"><div class="kb-ship">' + w.KORABEL_SVG + '<div class="kb-pins"></div></div><div class="kb-panel" aria-live="polite"></div></div></div>' +
      '<div class="kb-in kb-case"><h3 class="kb-h3">Справа</h3>' + sc.fabula.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<p class="tz-small">' + esc(sc.fabulaNote) + '</p></div>' +
      '<div class="kb-store"><div class="kb-in"><h3 class="kb-h3">Склад деталей</h3><p class="kb-hint"></p><div class="kb-cards"></div></div></div>' +
      '<div class="kb-in kb-final" hidden></div>';
    var $ = function (c) { return root.querySelector(c); };
    var pinsBox = $('.kb-pins'), panel = $('.kb-panel'), cards = $('.kb-cards'), hint = $('.kb-hint'), fin = $('.kb-final'), store = $('.kb-store');
    (function () { var sv = $('.kb-ship svg'), g = d.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'kb-hull'); Array.prototype.slice.call(sv.children, 1).forEach(function (n) { if (n.getAttribute('data-s') !== 'prychal') g.appendChild(n); }); sv.appendChild(g); var top = sv.children[0].cloneNode(); top.setAttribute('class', 'kb-seatop'); sv.appendChild(top); })();
    var dock = d.createElement('div'); dock.className = 'kb-dock'; root.appendChild(dock);
    var sinkBox = d.createElement('div'); sinkBox.className = 'kb-sunk'; sinkBox.hidden = true; $('.kb-ship').appendChild(sinkBox);
    function sink(nBad) {
      var ship = $('.kb-ship'); ship.classList.remove('kb-sink'); void ship.offsetWidth; ship.classList.add('kb-sink');
      sinkBox.innerHTML = '<p class="kb-sunk-t">Корабель затонув</p><p>Хибних деталей: ' + nBad + '. Суд таку заяву не прийме: поверне або залишить без руху.</p><button type="button" class="tz-btn tz-primary" data-a="raise">Підняти й полагодити</button>';
      sinkBox.hidden = false; setTimeout(function () { var b = sinkBox.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, 50);
    }
    function raise() { $('.kb-ship').classList.remove('kb-sink'); sinkBox.hidden = true; var pin = root.querySelector('[data-p="' + S.cur + '"]'); if (pin) pin.focus({ preventScroll: true }); }
    pinsBox.innerHTML = slots.map(function (s) { return '<span class="kb-pw" style="left:' + s.x + '%;top:' + s.y + '%"><button type="button" class="kb-pin" data-p="' + s.id + '"></button><button type="button" class="kb-px" data-px="' + s.id + '" hidden aria-label="Зняти деталь із гнізда «' + esc(s.name) + '»" title="Зняти деталь">×</button></span>'; }).join('');

    var okCount = function () { return slots.filter(function (s) { return S.state[s.id] === 'ok'; }).length; };
    var slotOf = function (pid) { for (var k in S.put) if (S.put[k] === pid) return k; return null; };
    function nextFree() { var i = slots.findIndex(function (s) { return s.id === S.cur; }); for (var k = 1; k <= total; k++) { var s = slots[(i + k) % total]; if (S.put[s.id] == null) return s.id; } return S.cur; }
    function pts(s) { if (S.state[s.id] !== 'ok') return 0; var b = s.key ? 20 : 10; return Math.max(Math.round(b * 0.3), b - 3 * (S.fails[s.id] || 0)); }
    function score() {
      var b = slots.reduce(function (a, s) { return a + pts(s); }, 0), st = 0; for (var k in S.storm) st += S.storm[k].pts;
      $('.kb-score').innerHTML = '<span>Корабель: <b>' + okCount() + '/' + total + '</b></span><span>Бали за збирання: <b>' + b + '</b> з ' + maxBuild + '</span>' + (maxStorm ? '<span>Шторм: <b>' + st + '</b> з ' + maxStorm + '</span>' : '');
      return b + st;
    }

    function place(pid, sid) {
      if (S.state[sid] === 'ok') return;
      var prev = slotOf(pid); if (prev && S.state[prev] === 'ok') return;
      if (prev) { delete S.put[prev]; delete S.state[prev]; }
      S.put[sid] = pid; delete S.state[sid]; S.cur = sid;
      draw('Деталь у гнізді «' + byId[sid].name + '». Перевірте її або переходьте до наступного гнізда.');
    }
    function nextOpen() { var i = slots.findIndex(function (s) { return s.id === S.cur; }), f = null; for (var k = 1; k < total; k++) { var s = slots[(i + k) % total]; if (S.put[s.id] == null) return s.id; if (!f && S.state[s.id] !== 'ok') f = s.id; } return f || S.cur; }
    function unplace(sid, msg) { if (S.state[sid] === 'ok' || S.put[sid] == null) return; delete S.put[sid]; delete S.state[sid]; S.cur = sid; draw(msg || 'Деталь повернуто на склад.'); }
    function check() {
      S.tries++;
      for (var k in S.put) { if (S.state[k] === 'ok') continue; var good = pById[S.put[k]].slot === k; S.state[k] = good ? 'ok' : 'bad'; if (!good) S.fails[k] = (S.fails[k] || 0) + 1; }
      var bad = slots.filter(function (s) { return S.state[s.id] === 'bad'; })[0], free = slots.filter(function (s) { return S.put[s.id] == null; })[0], n = okCount();
      S.cur = (bad || free || byId[S.cur]).id;
      draw(n === total ? 'Корабель зібрано. Лишився підпис.' : bad ? 'Правильно ' + n + ' з ' + total + '. Червоні деталі треба замінити.' : 'Правильно ' + n + ' з ' + total + '. Помилок немає, заповніть решту гнізд.');
      if (n === total) fin.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (!free && bad) { sink(slots.filter(function (x) { return S.state[x.id] === 'bad'; }).length); $('.kb-ship').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    function checkOne(sid) {
      var pid = S.put[sid]; if (pid == null || S.state[sid]) return;
      S.tries++; var good = pById[pid].slot === sid; S.state[sid] = good ? 'ok' : 'bad'; if (!good) S.fails[sid] = (S.fails[sid] || 0) + 1;
      var n = okCount();
      draw(n === total ? 'Корабель зібрано. Лишився підпис.' : good ? 'Правильно. Зібрано ' + n + ' з ' + total + '.' : 'Ця деталь не підходить. Прочитайте пояснення і замініть її.');
      if (n === total) fin.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function clearBad() { for (var k in S.state) if (S.state[k] === 'bad') { delete S.put[k]; delete S.state[k]; } draw('Хибні деталі повернуто на склад.'); }

    function why(p, sid) {
      if (p.wrongFor === '*' || p.wrongFor === sid) return esc(p.why) + (p.links ? ' <span class="tz-links">' + links(p.links) + '</span>' : '');
      return 'Ця деталь говорить про інше. Прочитайте, що кодекс вимагає саме тут.';
    }
    function draw(msg) {
      var s = byId[S.cur], pid = S.put[S.cur], p = pid ? pById[pid] : null, st = S.state[S.cur], used = {}, done = okCount() === total;
      for (var k in S.put) used[S.put[k]] = 1;
      slots.forEach(function (x) {
        var cl = S.state[x.id] || (S.put[x.id] != null ? 'on' : ''), g = root.querySelector('[data-s="' + x.ship + '"]'), b = root.querySelector('[data-p="' + x.id + '"]');
        if (g) g.setAttribute('class', cl);
        b.className = 'kb-pin ' + cl; b.setAttribute('aria-pressed', x.id === S.cur ? 'true' : 'false');
        b.textContent = (S.state[x.id] === 'ok' ? '✓ ' : S.state[x.id] === 'bad' ? '! ' : '') + x.name;
        var px = root.querySelector('[data-px="' + x.id + '"]'); if (px) px.hidden = !(cl === 'on' || cl === 'bad');
        b.setAttribute('aria-label', x.name + ': ' + x.what + '. ' + ({ ok: 'Правильно', bad: 'Помилка', on: 'Деталь на місці, ще не перевірено' }[cl] || 'Порожньо'));
      });
      var fb = !p || !st ? '' : st === 'ok' ? '<div class="kb-fb ok"><b>Деталь справна</b></div>'
        : '<div class="kb-fb bad"><b>' + (p.slot === S.cur || p.wrongFor === S.cur || p.wrongFor === '*' ? 'Деталь зіпсована' : 'Не те гніздо') + '</b><p>' + why(p, S.cur) + '</p></div>';
      var anyBad = Object.keys(S.state).some(function (k) { return S.state[k] === 'bad'; }), unchecked = Object.keys(S.put).some(function (k) { return !S.state[k]; });
      panel.innerHTML = '<h3 class="kb-h3">' + esc(s.name) + ': ' + esc(s.what.toLowerCase()) + (s.key ? ' <span class="kb-key">центральна деталь</span>' : '') + '</h3><p class="kb-ref">' + (s.ref ? s.ref() : links(s.links)) + '</p>' +
        '<dl><dt>Що вимагає кодекс</dt><dd>' + esc(s.need) + '</dd>' + (s.why ? '<dt>Навіщо</dt><dd>' + esc(s.why) + '</dd>' : '') + '</dl>' +
        '<div class="kb-put">' + (p ? '<div class="kb-part">' + (st === 'ok' ? '' : '<button type="button" class="kb-x" data-a="out" aria-label="Зняти деталь із гнізда «' + esc(s.name) + '»" title="Зняти деталь">×</button>') + '<p>' + esc(p.text) + '</p></div>' + fb : '<p class="tz-small">Гніздо порожнє. Візьміть деталь зі складу нижче.</p>') +
        (p ? (!st ? '<div class="kb-bar"><button type="button" class="tz-btn tz-primary" data-a="one">Перевірити цю деталь</button>' + (done || nextOpen() === S.cur ? '' : '<button type="button" class="tz-btn" data-a="next">Наступне гніздо →</button>') + '</div>'
          : st === 'ok' && !done ? '<div class="kb-bar"><button type="button" class="tz-btn" data-a="next">Наступне гніздо →</button></div>' : '')
          : '<div class="kb-bar"><button type="button" class="tz-btn" data-a="store">До складу деталей</button></div>') + '</div>' +
        '<p class="kb-msg">' + esc(msg || 'Заповнено ' + Object.keys(S.put).length + ' з ' + total + '.') + '</p>' +
        '<div class="kb-bar"><button type="button" class="tz-btn' + (Object.keys(S.put).length === total && unchecked ? ' tz-primary' : '') + '" data-a="check"' + (unchecked ? '' : ' disabled') + '>' + (Object.keys(S.put).length === total ? 'Спустити на воду' : 'Перевірити все') + '</button>' + (anyBad ? '<button type="button" class="tz-btn" data-a="bad">Зняти всі хибні</button>' : '') + '<button type="button" class="tz-btn" data-a="new">Спочатку</button></div>';
      var left = order.filter(function (id) { return !used[id]; });
      if (done) {
        hint.innerHTML = '<b>Корабель зібрано.</b> Решта ' + left.length + ' ' + plural(left.length) + ' на складі — пастки, їх ставити не треба.';
        cards.innerHTML = '<details class="tz-dq"><summary>Показати пастки</summary><ul class="kb-left">' + left.map(function (id) { return '<li>' + esc(pById[id].text) + '</li>'; }).join('') + '</ul></details>';
      } else {
        hint.innerHTML = 'Активне гніздо: <b>' + esc(s.name.toLowerCase()) + ' (' + esc(s.what.toLowerCase()) + ')</b>. Натисніть деталь, щоб поставити її туди, або перетягніть на корабель. Деталей більше, ніж гнізд: зайві — пастки.' +
          (p && !st ? ' <button type="button" class="tz-btn tz-primary kb-hint-btn" data-a="one">Перевірити «' + esc(s.name) + '»</button>' : '');
        cards.innerHTML = left.map(function (id) { return '<button type="button" draggable="true" data-c="' + id + '">' + esc(pById[id].text) + '</button>'; }).join('');
      }
      var nPut = Object.keys(S.put).length;
      dock.hidden = done;
      dock.innerHTML = '<span class="kb-dock-s">' + okCount() + '/' + total + '</span>' +
        (p && !st ? '<button type="button" class="tz-btn tz-primary" data-a="one">Перевірити «' + esc(s.name) + '»</button>'
          : nPut === total && unchecked ? '<button type="button" class="tz-btn tz-primary" data-a="check">Спустити на воду</button>'
          : st === 'ok' || st === 'bad' ? '<button type="button" class="tz-btn" data-a="next">Наступне гніздо →</button>'
          : '<button type="button" class="tz-btn" data-a="store">До складу деталей</button>');
      store.classList.toggle('kb-done', done);
      score(); final(done);
    }

    function final(done) {
      fin.hidden = !done; if (!done) { fin.innerHTML = ''; return; }
      if (!S.signed) {
        if (fin.querySelector('[data-a="sign"]')) return;
        fin.innerHTML = '<h3 class="kb-h2">Усі ' + total + ' деталей на місці. Чи можна відпливати?</h3>' +
          '<p>Ще ні. ' + (sc.sign ? esc(sc.sign.text) + ' <span class="tz-links">' + links(sc.sign.links) + '</span>' : '') + '</p>' +
          '<p class="tz-small">Перевірок знадобилося: ' + S.tries + '.</p><button type="button" class="tz-btn tz-primary" data-a="sign">Підписати заяву</button>';
        return;
      }
      if (fin.querySelector('.kb-doc')) return;
      var html = '';
      sc.assemble.forEach(function (a) {
        if (a.title) { html += '<h4>' + esc(sc.documentTitle).replace(/\n/g, '<br>') + '</h4>'; return; }
        if (a.text) { html += '<p>' + esc(a.text) + '</p>'; return; }
        html += '<p' + (a.strong ? ' class="kb-ask"' : '') + '>' + (a.label ? '<b>' + esc(a.label) + ':</b> ' : '') + esc(pById[S.put[a.slot]].doc || pById[S.put[a.slot]].text).replace(/\n/g, '<br>') + '</p>';
      });
      fin.innerHTML = '<h3 class="kb-h2">Ось як виглядає складений документ</h3><div class="kb-doc"><p class="kb-mark">Навчальний приклад, не для подання до суду. Справа вигадана.</p>' + html +
        '<div class="kb-sg"><span>' + esc(sc.signDate || '') + '</span><span class="kb-hand">' + esc(sc.signName || '') + '</span><span>Підпис позивача</span></div></div>' +
        (sc.storm && sc.storm.length ? '<section class="kb-storm"><h3 class="kb-h2">Шторм: захистіть позов</h3><p>Відповідач подав відзив. Оберіть найкращу відповідь на кожне заперечення. Перша спроба — 10 балів, друга — 5.</p>' +
          sc.storm.map(function (it, i) { return '<fieldset class="tz-q" data-q="' + i + '"><legend>' + (i + 1) + '. ' + esc(it.q) + '</legend>' + shuffle(it.options.map(function (o, j) { return j; })).map(function (j) { return '<button type="button" class="tz-opt" data-o="' + j + '">' + esc(it.options[j].t) + '</button>'; }).join('') + '<div class="tz-fb" hidden></div></fieldset>'; }).join('') +
          '<p class="tz-total" aria-live="polite"></p></section>' : '') +
        (sc.twists && sc.twists.length ? '<section class="kb-twist"><h3 class="kb-h2">Один факт змінився</h3><div class="kb-tw"></div></section>' : '') +
        '<h3 class="kb-h2">Питання для обговорення на занятті</h3><ol class="kb-q">' + (sc.discussion || []).map(function (q) { return '<li>' + esc(q.q) + '</li>'; }).join('') + '</ol>' +
        '<p class="tz-small">Судовий збір для будь-якої суми — у вкладці <a href="#zbir">«Судовий збір»</a>. Норми звірено ' + esc(sc.checkedAt) + ': ' + esc(sc.sources) + '.</p>' +
        '<div class="kb-bar"><button type="button" class="tz-btn" data-a="again">Зібрати ще раз</button></div>';
      S.tw = 0; twist();
    }
    /* «Один факт змінився»: студент обирає, яку деталь замінити, а потім — нову деталь. */
    function twist() {
      var box = fin.querySelector('.kb-tw'); if (!box) return;
      var T = sc.twists[S.tw % sc.twists.length];
      box.innerHTML = '<p class="kb-tw-f"><b>Новий факт:</b> ' + esc(T.fact) + '</p><p>Яку деталь корабля тепер треба замінити?</p><div class="kb-tw-s">' +
        slots.map(function (x) { return '<button type="button" class="tz-btn" data-tw-s="' + x.id + '">' + esc(x.name) + '</button>'; }).join('') + '</div><div class="tz-fb" hidden></div><div class="kb-tw-o"></div>';
    }
    function twSlot(b) {
      var T = sc.twists[S.tw % sc.twists.length], box = fin.querySelector('.kb-tw'), fb = box.querySelector('.tz-fb'), sid = b.getAttribute('data-tw-s');
      if (box.querySelector('.kb-tw-o').innerHTML) return;
      if (sid !== T.slot) { b.disabled = true; b.classList.add('tz-opt-bad'); fb.hidden = false; fb.className = 'tz-fb tz-fb-bad'; fb.innerHTML = esc((T.miss && T.miss[sid]) || 'Ця деталь від нового факту не залежить. Шукайте, яку вимогу кодексу він зачіпає.'); return; }
      b.classList.add('kb-tw-on'); fb.hidden = false; fb.className = 'tz-fb tz-fb-ok'; fb.innerHTML = '<b>Так, ' + esc(byId[sid].name.toLowerCase()) + '.</b> Оберіть нову деталь:';
      box.querySelectorAll('[data-tw-s]').forEach(function (x) { x.disabled = true; });
      box.querySelector('.kb-tw-o').innerHTML = '<fieldset class="tz-q"><legend>' + esc(byId[sid].name) + ': ' + esc(byId[sid].what.toLowerCase()) + '</legend>' + shuffle(T.options.map(function (o, j) { return j; })).map(function (j) { return '<button type="button" class="tz-opt" data-tw-o="' + j + '">' + esc(T.options[j].t) + '</button>'; }).join('') + '<div class="tz-fb" hidden></div></fieldset>';
      var f = box.querySelector('[data-tw-o]'); if (f) f.focus({ preventScroll: true });
    }
    function twOpt(b) {
      var T = sc.twists[S.tw % sc.twists.length], o = T.options[+b.getAttribute('data-tw-o')], fs = b.closest('fieldset'), fb = fs.querySelector('.tz-fb');
      if (fs.classList.contains('done')) return;
      fb.hidden = false;
      if (o.ok) {
        fs.classList.add('done'); b.classList.add('tz-opt-ok');
        fb.className = 'tz-fb tz-fb-ok'; fb.innerHTML = '<b>Корабель знову на плаву.</b> ' + esc(T.why) + (T.links ? ' <span class="tz-links">' + links(T.links) + '</span>' : '') +
          (sc.twists.length > 1 ? ' <button type="button" class="tz-btn" data-tw-next>Ще один факт</button>' : '');
      } else { b.disabled = true; b.classList.add('tz-opt-bad'); fb.className = 'tz-fb tz-fb-bad'; fb.innerHTML = esc(o.why || 'Ця деталь не враховує нового факту.'); }
    }
    function stormClick(fs, j) {
      var i = +fs.getAttribute('data-q'), it = sc.storm[i], b = fs.querySelector('[data-o="' + j + '"]'), fb = fs.querySelector('.tz-fb');
      if (S.storm[i] && S.storm[i].done) return;
      S.storm[i] = S.storm[i] || { tries: 0, pts: 0 }; S.storm[i].tries++;
      if (it.options[j].ok) {
        S.storm[i].done = true; S.storm[i].pts = S.storm[i].tries === 1 ? 10 : S.storm[i].tries === 2 ? 5 : 0;
        b.classList.add('tz-opt-ok'); fs.querySelectorAll('.tz-opt').forEach(function (x) { x.disabled = true; });
        fb.hidden = false; fb.className = 'tz-fb tz-fb-ok'; fb.innerHTML = '<b>Відбито.</b> ' + esc(it.why) + ' <span class="tz-links">' + links(it.links) + '</span>';
        var sum = score(), n = Object.keys(S.storm).filter(function (k) { return S.storm[k].done; }).length;
        if (n === sc.storm.length) {
          var r = sum / (maxBuild + maxStorm), rank = r >= 0.88 ? 'Капітан' : r >= 0.65 ? 'Штурман' : 'Юнга';
          fin.querySelector('.tz-total').innerHTML = 'Разом: <b>' + sum + ' з ' + (maxBuild + maxStorm) + '</b> балів. Звання: <b>' + rank + '</b>. ' + (rank === 'Капітан' ? 'Документ і захист — на рівні.' : 'Перегляньте червоні пояснення й спробуйте ще раз.');
        }
      } else {
        b.classList.add('tz-opt-bad'); b.disabled = true;
        fb.hidden = false; fb.className = 'tz-fb tz-fb-bad'; fb.innerHTML = 'Слабкий захист. Спробуйте іншу відповідь.';
      }
    }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
      if (t.hasAttribute('data-px')) { var xs = t.getAttribute('data-px'); unplace(xs); var xp = root.querySelector('[data-p="' + xs + '"]'); if (xp) xp.focus({ preventScroll: true }); return; }
      if (t.hasAttribute('data-p')) { S.cur = t.getAttribute('data-p'); draw(); return; }
      if (t.hasAttribute('data-c')) { place(t.getAttribute('data-c'), S.cur); return; }
      if (t.hasAttribute('data-tw-s')) { twSlot(t); return; }
      if (t.hasAttribute('data-tw-o')) { twOpt(t); return; }
      if (t.hasAttribute('data-tw-next')) { S.tw++; twist(); var f = fin.querySelector('.kb-twist'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (t.hasAttribute('data-o')) { stormClick(t.closest('fieldset'), +t.getAttribute('data-o')); return; }
      var a = t.getAttribute('data-a');
      if (a === 'check') check();
      else if (a === 'one') { checkOne(S.cur); var nb = panel.querySelector('[data-a="next"]') || panel.querySelector('.kb-x') || root.querySelector('[data-p="' + S.cur + '"]'); if (nb) nb.focus({ preventScroll: true }); if (t.classList.contains('kb-hint-btn')) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      else if (a === 'next') { S.cur = nextOpen(); draw(); var pn = root.querySelector('[data-p="' + S.cur + '"]'); if (pn) pn.focus({ preventScroll: true }); }
      else if (a === 'bad') clearBad();
      else if (a === 'raise') raise();
      else if (a === 'new') { raise(); reset(); draw(); }
      else if (a === 'out') { var sid = S.cur; unplace(sid); var pin = root.querySelector('[data-p="' + sid + '"]'); if (pin) pin.focus({ preventScroll: true }); }
      else if (a === 'store') store.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (a === 'sign') { S.signed = true; final(true); fin.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else if (a === 'again') { raise(); reset(); draw('Почніть із носа: до якого суду пливемо?'); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    cards.addEventListener('dragstart', function (e) { var b = e.target.closest('[data-c]'); if (b) { e.dataTransfer.setData('text/plain', b.getAttribute('data-c')); e.dataTransfer.effectAllowed = 'move'; $('.kb-ship').scrollIntoView({ block: 'nearest' }); } });
    root.querySelectorAll('.kb-pin').forEach(function (p) {
      p.addEventListener('dragover', function (e) { e.preventDefault(); p.classList.add('over'); });
      p.addEventListener('dragleave', function () { p.classList.remove('over'); });
      p.addEventListener('drop', function (e) { e.preventDefault(); p.classList.remove('over'); var c = e.dataTransfer.getData('text/plain'); if (pById[c]) place(c, p.getAttribute('data-p')); });
    });
    reset(); draw('Почніть із носа: до якого суду пливемо?');
  }
  w.Korabel = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () {
    var ALL = w.TRENAZHER_SCENARII || {};
    d.querySelectorAll('[data-korabel]').forEach(function (n) {
      var ids = n.getAttribute('data-korabel').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return ALL[x]; });
      if (ids.length < 2) { mount(n, ALL[ids[0]]); return; }
      /* Кілька фабул: перемикач над кораблем; кожна фабула — новий корабель з нуля. */
      var pick = d.createElement('div'); pick.className = 'kb-pick'; pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Оберіть справу');
      pick.innerHTML = '<span class="kb-pick-l">Справа:</span>' + ids.map(function (id, i) { return '<button type="button" data-f="' + id + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + (ALL[id].short || ALL[id].title).replace(/[&<>"]/g, '') + '</button>'; }).join('');
      n.parentNode.insertBefore(pick, n);
      var cur = n;
      function go(id) {
        var fresh = cur.cloneNode(false); fresh.className = ''; cur.parentNode.replaceChild(fresh, cur); cur = fresh;
        pick.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === id ? 'true' : 'false'); });
        mount(cur, ALL[id]);
      }
      pick.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b && b.getAttribute('aria-pressed') !== 'true') { go(b.getAttribute('data-f')); pick.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
      mount(n, ALL[ids[0]]);
    });
  });
})(window, document);
