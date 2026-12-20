/* Карта ЦПК — навчальна інтерактивна карта кодексу («один відрізок з гілками»).
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-karta></div> + window.KARTA_CPK; opt.tools — посилання на тренажери. */
(function (w, d) {
  'use strict';
  var TOOLS = { korabel: 'Тренажер «Корабель»', sposib: 'Тренажер «Спосіб захисту»', zbir: 'Калькулятор збору' };
  var MARK = { side: 'поворот', exit: 'можливий фініш', par: 'паралельна колія' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function parse(txt) {
    var blocks = [], b = null, g = null, p = null;
    txt.split('\n').forEach(function (line) {
      line = line.trim(); if (!line) return;
      var f = line.split('|'), lvl = f[0], node = { t: f[1], a: f[2], m: f[3] || '', kids: [] };
      if (lvl === 'B') { node.desc = f[3] || ''; node.m = ''; b = node; blocks.push(b); g = p = null; }
      else if (lvl === 'G') { g = node; b.kids.push(g); p = null; }
      else if (lvl === 'P') { p = node; (g || b).kids.push(p); }
      else if (lvl === 'A') { (p || g || b).kids.push(node); }
    });
    return blocks;
  }

  function num(x) { var m = String(x).match(/^(\d+)(?:-(\d+))?/); return m ? +m[1] + (m[2] ? +m[2] / 100 : 0) : NaN; }
  function mount(root, K, opt) {
    if (!root || !K) return;
    opt = opt || {};
    var tools = opt.tools || {};
    var blocks = parse(K.data);
    /* Індекс для пошуку статей, яких немає на карті окремо. */
    var arts = [], chaps = [], kc = 0;
    (function walk(list, parent) { list.forEach(function (n) {
      if (n.kids.length) { n.k = 'k' + (kc++); var r = n.t.match(/ст\.\s*([\d\-]+)\s*[–-]\s*([\d\-]+)\)/); if (r) chaps.push({ node: n, from: num(r[1]), to: num(r[2]) }); walk(n.kids, n); }
      else { var m = n.t.match(/^([\d\-]+)\./); if (m && parent) arts.push({ n: num(m[1]), t: m[1], parent: parent });
        else { var r2 = n.t.match(/ст\.\s*([\d\-]+)\s*[–-]\s*([\d\-]+)\)/); if (r2) chaps.push({ node: n, from: num(r2[1]), to: num(r2[2]) }); } }
    }); })(blocks, null);
    function near(x) {
      if (isNaN(x)) return null;
      var c = chaps.filter(function (c) { return x >= c.from && x <= c.to; }).sort(function (a, b) { return (a.to - a.from) - (b.to - b.from); })[0];
      var lo = null, hi = null;
      arts.forEach(function (a) { if (a.n < x && (!lo || a.n > lo.n)) lo = a; if (a.n > x && (!hi || a.n < hi.n)) hi = a; });
      if (c) return { node: c.node, exact: true, lo: lo && lo.t, hi: hi && hi.t };
      if (!lo) return null;
      if (hi && hi.parent === lo.parent) return { node: lo.parent, exact: true, lo: lo.t, hi: hi.t };
      return { between: true, lo: lo, hi: hi };
    }
    root.classList.add('tz', 'km');
    var url = function (a) { return K.law + '#' + a; };

    function badges(m) {
      var out = '';
      (m || '').split(',').forEach(function (x) {
        x = x.trim(); if (!x) return;
        if (MARK[x]) out += '<span class="km-tag km-' + x + '">' + MARK[x] + '</span>';
        var t = x.match(/^tool:(\w+)/);
        if (t && TOOLS[t[1]]) out += tools[t[1]] ? '<a class="km-tag km-tool" href="' + esc(tools[t[1]]) + '">' + TOOLS[t[1]] + '</a>' : '<span class="km-tag km-tool">' + TOOLS[t[1]] + '</span>';
      });
      return out;
    }
    function artHtml(n) {
      var num = n.t.match(/^([\d\-–]+)\.\s*(.*)$/);
      return '<li class="km-art' + (n.m ? ' km-m-' + n.m.split(':')[0] : '') + '"><a href="' + esc(url(n.a)) + '" target="_blank" rel="noopener">' +
        (num ? '<b>ст. ' + esc(num[1]) + '</b> ' + esc(num[2]) : esc(n.t)) + '</a> ' + badges(n.m) + '</li>';
    }
    function nodeHtml(n, depth) {
      if (!n.kids.length && depth > 1) return artHtml(n);
      var arts = n.kids.filter(function (k) { return !k.kids.length; }).length === n.kids.length;
      var kind = (n.m || '').split(':')[0];
      return '<li class="km-node km-d' + depth + (kind ? ' km-m-' + kind : '') + '" data-k="' + n.k + '"><details' + (depth === 1 && opt.openFirst ? ' open' : '') + '><summary><span class="km-plus" aria-hidden="true"></span>' +
        esc(n.t) + ' ' + badges(n.m) + '</summary>' +
        '<ul class="' + (arts ? 'km-arts' : 'km-kids') + '">' + n.kids.map(function (k) { return k.kids.length ? nodeHtml(k, depth + 1) : artHtml(k); }).join('') +
        '<li class="km-src"><a href="' + esc(url(n.a)) + '" target="_blank" rel="noopener">Відкрити в чинному тексті ЦПК →</a></li></ul></details></li>';
    }

    root.innerHTML =
      '<p class="tz-badge">Навчальна карта · ЦПК України в чинній редакції</p>' +
      '<h2 class="tz-h">Цивільний процес на одному відрізку</h2>' +
      '<p class="tz-how">Кодекс — це одна пряма. На ній по черзі стоять блоки: від фундаменту до виконання рішення. Натисніть блок на відрізку, потім розгортайте «+» до глав і статей. Кожна стаття веде до чинного тексту на zakon.rada.gov.ua (ред. ' + esc(K.edition) + ').</p>' +
      '<div class="km-legend"><span class="km-tag km-side">поворот</span> провадження може звернути вбік (без руху, зупинення, закриття) <span class="km-tag km-exit">можливий фініш</span> справа може закінчитися тут <span class="km-tag km-par">паралельна колія</span> інший порядок того самого шляху</div>' +
      '<nav class="km-line" aria-label="Відрізок кодексу"><ol>' + blocks.map(function (b, i) {
        return '<li><button type="button" data-b="' + i + '"><span class="km-dot">' + (i + 1) + '</span><span class="km-lbl">' + esc(b.t) + '</span></button></li>';
      }).join('') + '</ol></nav>' +
      '<div class="km-tools"><button type="button" class="tz-btn km-all">Розгорнути все</button><button type="button" class="tz-btn km-none">Згорнути все</button>' +
      '<label class="km-find">Пошук статті або слова <input type="search" placeholder="напр. 185 або медіація" inputmode="search"></label></div>' +
      '<ol class="km-blocks">' + blocks.map(function (b, i) {
        return '<li class="km-block" id="km-b' + i + '"><details><summary><span class="km-dot">' + (i + 1) + '</span><span><b>' + esc(b.t) + '</b><br><span class="km-desc">' + esc(b.desc) + '</span></span></summary>' +
          '<ul class="km-kids">' + b.kids.map(function (k) { return k.kids.length ? nodeHtml(k, 1) : artHtml(k); }).join('') + '</ul></details></li>';
      }).join('') + '</ol>' +
      '<p class="km-none-found tz-small" hidden>Нічого не знайдено.</p>' +
      '<p class="tz-small">Показано ключові статті кожної глави; повний текст — за посиланням «Відкрити в чинному тексті ЦПК». Карта — навчальна схема, не офіційний текст.</p>';

    var line = root.querySelectorAll('.km-line button'), bl = root.querySelectorAll('.km-block');
    function openBlock(i) {
      bl.forEach(function (x, j) { x.classList.toggle('km-on', j === i); });
      line.forEach(function (x, j) { x.classList.toggle('km-on', j === i); x.setAttribute('aria-current', j === i ? 'step' : 'false'); });
      var det = bl[i].querySelector('details'); det.open = true;
      bl[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
      line[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    line.forEach(function (b) { b.addEventListener('click', function () { openBlock(+b.getAttribute('data-b')); }); });
    bl.forEach(function (x, i) { x.querySelector('details').addEventListener('toggle', function (e) {
      if (e.target.open) { line.forEach(function (y, j) { y.classList.toggle('km-on', j === i); }); }
    }); });
    root.querySelector('.km-all').addEventListener('click', function () { root.querySelectorAll('.km-blocks details').forEach(function (x) { x.open = true; }); });
    root.querySelector('.km-none').addEventListener('click', function () { root.querySelectorAll('.km-blocks details').forEach(function (x) { x.open = false; }); });

    var inp = root.querySelector('.km-find input'), none = root.querySelector('.km-none-found');
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase();
      var items = root.querySelectorAll('.km-blocks li');
      if (!q) { items.forEach(function (li) { li.hidden = false; li.classList.remove('km-hit'); }); none.hidden = true; return; }
      var isNum = /^\d+(-\d+)?$/.test(q), any = false;
      items.forEach(function (li) { li.hidden = true; li.classList.remove('km-hit'); });
      root.querySelectorAll('.km-blocks .km-art').forEach(function (li) {
        var txt = li.textContent.toLowerCase();
        var hit = isNum ? new RegExp('ст\\. ' + q.replace('-', '\\-') + '(\\D|$)').test(txt) : txt.indexOf(q) >= 0;
        if (hit) {
          any = true; li.hidden = false; li.classList.add('km-hit');
          for (var p = li.parentElement; p && p !== root; p = p.parentElement) {
            if (p.tagName === 'LI') p.hidden = false;
            if (p.tagName === 'DETAILS') p.open = true;
          }
        }
      });
      root.querySelectorAll('.km-src').forEach(function (li) { li.hidden = true; });
      none.hidden = any;
      none.innerHTML = 'Нічого не знайдено.';
      if (!any && isNum) {
        /* Статті немає на карті окремо: показати главу, до якої вона належить. */
        var f = near(num(q));
        if (f && f.between) {
          none.innerHTML = 'Статті ' + esc(q) + ' окремо на карті немає. Вона між ст. ' + esc(f.lo.t) + ' («' + esc(f.lo.parent.t) + '»)' + (f.hi ? ' і ст. ' + esc(f.hi.t) + ' («' + esc(f.hi.parent.t) + '»)' : '') +
            '. <a href="' + esc(K.law) + '" target="_blank" rel="noopener">Знайдіть її у змісті чинного ЦПК →</a>';
        } else if (f) {
          none.innerHTML = 'Статті ' + esc(q) + ' окремо на карті немає. ' + 'Вона в розділі' + ' «' + esc(f.node.t) + '»' +
            (f.lo || f.hi ? ' (найближчі на карті: ' + [f.lo, f.hi].filter(Boolean).map(function (x) { return 'ст. ' + esc(x); }).join(' і ') + ')' : '') +
            '. <a href="' + esc(url(f.node.a)) + '" target="_blank" rel="noopener">Відкрити цей розділ у чинному тексті ЦПК →</a>';
          var li = root.querySelector('[data-k="' + f.node.k + '"]');
          if (li) { for (var p2 = li; p2 && p2 !== root; p2 = p2.parentElement) { if (p2.tagName === 'LI') p2.hidden = false; if (p2.tagName === 'DETAILS') p2.open = true; }
            li.querySelectorAll('li').forEach(function (x) { x.hidden = false; }); }
        }
      }
    });
  }
  w.Karta = { mount: mount, parse: parse };
  d.addEventListener('DOMContentLoaded', function () {
    d.querySelectorAll('[data-karta]').forEach(function (n) {
      var t = {}; ['korabel', 'sposib', 'zbir'].forEach(function (k) { var v = n.getAttribute('data-tool-' + k); if (v) t[k] = v; });
      mount(n, w.KARTA_CPK, { tools: t });
    });
  });
})(window, document);
