/* Строк звернення до адміністративного суду (ст. 120, 122 КАС, ред. 23.10.2026, звірено 20.12.2026).
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-kas-strok></div>. Мова — за <html lang>. */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var KAS = 'https://zakon.rada.gov.ua/laws/show/2747-15#';
  var A = { 120: 'n10383', 121: 'n10394', 122: 'n10401', 123: 'n10409' };
  var DAY = 864e5;
  function ref(a, part) { return '<a href="' + KAS + A[a] + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + (EN ? 'Art. ' + a + (part ? '(' + part + ')' : '') + ' CAP' : (part ? 'ч. ' + part + ' ' : '') + 'ст. ' + a + ' КАС') + '</a>'; }
  function parse(s) { var p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function dmy(t) { var x = new Date(t); return ('0' + x.getUTCDate()).slice(-2) + '.' + ('0' + (x.getUTCMonth() + 1)).slice(-2) + '.' + x.getUTCFullYear(); }
  // ч. 3, 4 ст. 120 КАС: строк у місяцях спливає у відповідне число останнього місяця, а якщо такого числа немає — в останній день місяця
  function addMonths(t, n) { var x = new Date(t), y = x.getUTCFullYear(), m = x.getUTCMonth() + n, dd = x.getUTCDate(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return Date.UTC(y, m, Math.min(dd, last)); }
  function workday(t) { var wd = new Date(t).getUTCDay(); return wd === 6 ? t + 2 * DAY : wd === 0 ? t + DAY : t; }
  var WD = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', 'п\u2019ятницю', 'суботу'];
  // [код, місяців, частина ст. 122, опис, з якої події]
  var K = EN ? [
    ['p6', 6, 2, 'A person challenges a decision, action or inaction of a public authority (general rule)', 'Date you learned or should have learned of the violation'],
    ['pre3', 3, 4, 'After an administrative (pre-trial) complaint that was decided', 'Date you received the decision on your complaint'],
    ['pre6', 6, 4, 'After an administrative complaint that was not decided or not delivered in time', 'Date you filed the complaint with the authority'],
    ['srv', 1, 5, 'Public service: admission, service, dismissal', 'Date you learned or should have learned of the violation'],
    ['auth', 3, 2, 'A public authority sues (unless a law sets another period)', 'Date the grounds for the claim arose']
  ] : [
    ['p6', 6, 2, 'Особа оскаржує рішення, дію чи бездіяльність суб’єкта владних повноважень (загальне правило)', 'Дата, коли ви дізналися або мали дізнатися про порушення'],
    ['pre3', 3, 4, 'Після досудового оскарження (скаргу розглянули)', 'Дата вручення вам рішення за скаргою'],
    ['pre6', 6, 4, 'Після скарги, яку не розглянули або рішення не вручили вчасно', 'Дата звернення зі скаргою до органу'],
    ['srv', 1, 5, 'Публічна служба: прийняття, проходження, звільнення', 'Дата, коли ви дізналися або мали дізнатися про порушення'],
    ['auth', 3, 2, 'Позов подає суб’єкт владних повноважень (якщо закон не встановлює іншого)', 'Дата виникнення підстав для вимоги']
  ];
  var L = EN ? {
    h: 'Administrative case: time limit to go to court',
    how: 'For claims against public authorities under the Code of Administrative Procedure of Ukraine (CAP). Choose the situation and the start date.',
    kind: 'Situation', from: 'Start date', res: 'Last day to file the claim', bad: 'Enter the start date.',
    per: function (n) { return n === 1 ? '1 month' : n + ' months'; },
    s0: function (n, p) { return 'Period: ' + n + ' (' + ref(122, p) + ').'; },
    s1: function (a) { return 'The period starts the next day: ' + a + ' (' + ref(120, 1) + ').'; },
    s2: function (e) { return 'A period in months ends on the same date of the last month, or on the last day of that month if there is no such date: ' + e + ' (' + ref(120, 3) + ', ' + ref(120, 4) + ').'; },
    shift: function (b, wd) { return 'That day is a ' + wd + ', so the last day is the next working day: ' + b + ' (' + ref(120, 6) + ').'; },
    today: function (left) { return left >= 0 ? 'As of today, ' + left + ' days left.' : 'As of today, the period has expired. You can ask the court to restore it, giving good reasons; otherwise the claim will be returned or left without consideration (' + ref(121, 1) + ', ' + ref(123) + ').'; },
    notes: ['Mediation does not stop the period (' + '<a href="' + KAS + A[122] + '" target="_blank" rel="noopener" hreflang="uk">Art. 122(6) CAP</a>).', 'The CAP has no automatic extension for martial law. A missed period may be restored if the court finds the reasons valid.', 'Tax disputes, elections, sanctions and some other cases have special periods; this tool does not cover them.', 'A claim posted before midnight of the last day is on time (Art. 120(9) CAP).']
  } : {
    h: 'Адміністративна справа: строк звернення до суду',
    how: 'Для позовів до органів влади за Кодексом адміністративного судочинства (КАС). Оберіть ситуацію й дату початку.',
    kind: 'Ситуація', from: 'Дата початку', res: 'Останній день для подання позову', bad: 'Вкажіть дату початку.',
    per: function (n) { return n === 1 ? '1 місяць' : n + (n < 5 ? ' місяці' : ' місяців'); },
    s0: function (n, p) { return 'Строк: ' + n + ' (' + ref(122, p) + ').'; },
    s1: function (a) { return 'Перебіг починається наступного дня: ' + a + ' (' + ref(120, 1) + ').'; },
    s2: function (e) { return 'Строк у місяцях спливає у відповідне число останнього місяця, а якщо такого числа немає — в останній день місяця: ' + e + ' (' + ref(120, 3) + ', ' + ref(120, 4) + ').'; },
    shift: function (b, wd) { return 'Цей день припадає на ' + wd + ', тому останнім днем є перший робочий день: ' + b + ' (' + ref(120, 6) + ').'; },
    today: function (left) { return left >= 0 ? 'Станом на сьогодні лишилося ' + left + ' дн.' : 'Станом на сьогодні строк сплив. Можна просити суд поновити його з поважних причин; інакше позов повернуть або залишать без розгляду (' + ref(121, 1) + ', ' + ref(123) + ').'; },
    notes: ['Медіація не впливає на перебіг строку (' + ref(122, 6) + ').', 'Автоматичного продовження строків на час воєнного стану КАС не передбачає. Пропущений строк суд може поновити, якщо визнає причини поважними.', 'У податкових, виборчих, санкційних та деяких інших спорах — особливі строки; калькулятор їх не рахує.', 'Позов, зданий на пошту до 24:00 останнього дня, подано вчасно (' + ref(120, 9) + ').']
  };
  function calc(kind, from) {
    var k = K.filter(function (x) { return x[0] === kind; })[0], s = parse(from), steps = [];
    steps.push(L.s0(L.per(k[1]), k[2]));
    steps.push(L.s1(dmy(s + DAY)));
    var e = addMonths(s, k[1]);
    steps.push(L.s2(dmy(e)));
    var e2 = workday(e);
    if (e2 !== e) steps.push(L.shift(dmy(e2), WD[new Date(e).getUTCDay()]));
    return { end: e2, steps: steps };
  }
  function mount(root) {
    root.classList.add('tz');
    root.innerHTML = '<div class="tz-card"><h3 class="sk-h">' + L.h + '</h3><p class="tz-how">' + L.how + '</p><form class="ks-form">' +
      '<fieldset class="ps-q"><legend>' + L.kind + '</legend>' + K.map(function (k, i) { return '<label class="tz-chk"><input type="radio" name="ks" value="' + k[0] + '"' + (i ? '' : ' checked') + '> ' + k[3] + ' — ' + L.per(k[1]) + '</label>'; }).join('') + '</fieldset>' +
      '<label class="sk-l"><span class="ks-from">' + L.from + '</span><input class="ks-d" type="date" required></label></form>' +
      '<div class="ks-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes">' + L.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    var f = root.querySelector('.ks-form'), out = root.querySelector('.ks-out'), di = root.querySelector('.ks-d');
    var now = new Date(); di.value = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - 30 * DAY).toISOString().slice(0, 10);
    function upd() {
      var kind = f.querySelector('[name=ks]:checked').value, k = K.filter(function (x) { return x[0] === kind; })[0];
      root.querySelector('.ks-from').textContent = k[4];
      if (!di.value) { out.innerHTML = '<p>' + L.bad + '</p>'; return; }
      var r = calc(kind, di.value), t = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), left = Math.round((r.end - t) / DAY);
      out.innerHTML = '<p class="zb-res">' + L.res + ': <b>' + dmy(r.end) + '</b></p><ol class="zb-steps">' + r.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="tz-small zb-warn">' + L.today(left) + '</p>';
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    f.addEventListener('input', upd); f.addEventListener('change', upd);
    upd();
  }
  w.KasStrok = { calc: calc, addMonths: addMonths };
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-kas-strok]').forEach(mount); });
})(window, document);
