/* Калькулятор позовної давності (ст. 253–261, 264 ЦК, ред. 05.08.2026; звірено 20.12.2026).
   Карантин і воєнний стан: п. 12 і п. 19 ПіПП ЦК (п. 19 виключено Законом № 4434-IX, чинний з 04.09.2025).
   Модель — постанова ВП ВС від 02.07.2025 у справі № 903/602/24 (також КГС ВС 01.12.2025 № 906/1674/23, КЦС ВС 16.04.2026 № 751/4086/24):
   якщо давність не спливла станом на 02.04.2020, її перебіг не тривав з 02.04.2020 по 03.09.2025 і відновився 04.09.2025.
   © Сергій Герасимчук, 2026. Працює лише в браузері. Мова — за <html lang>. */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var CK = 'https://zakon.rada.gov.ua/laws/show/435-15#';
  var A = { 253: 'n1399', 254: 'n1401', 257: 'n1415', 258: 'n1417', 259: 'n1430', 261: 'n1437', 264: 'n1456', 263: 'n1448', 267: 'n1468' };
  function ref(a, part) { return '<a href="' + CK + A[a] + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + (EN ? 'Art. ' + a + (part ? '(' + part + ')' : '') + ' CC' : (part ? 'ч. ' + part + ' ' : '') + 'ст. ' + a + ' ЦК') + '</a>'; }
  var DAY = 864e5, F1 = Date.UTC(2020, 3, 2), F2 = Date.UTC(2025, 8, 3), RES = Date.UTC(2025, 8, 4);
  function parse(s) { var p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function dmy(t) { var x = new Date(t); return ('0' + x.getUTCDate()).slice(-2) + '.' + ('0' + (x.getUTCMonth() + 1)).slice(-2) + '.' + x.getUTCFullYear(); }
  function addYears(t, n) { var x = new Date(t), y = x.getUTCFullYear() + n, m = x.getUTCMonth(), dd = x.getUTCDate(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return Date.UTC(y, m, Math.min(dd, last)); }
  function workday(t) { var wd = new Date(t).getUTCDay(); return wd === 6 ? t + 2 * DAY : wd === 0 ? t + DAY : t; }
  var WD = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', 'п\u2019ятницю', 'суботу'];
  var L = EN ? {
    badge: 'Learning tool · not legal advice',
    how: 'The limitation period is the time within which a person may go to court to protect a civil right. It usually runs from the day the person learned, or could have learned, of the violation and of who committed it (' + ref(261, 1) + ').',
    kind: 'Type of claim', k3: 'General: 3 years (Art. 257)', k1: 'Penalty, fine, defects of goods and other cases of Art. 258(2): 1 year', k4: 'Unjustified assets: 4 years (Art. 258(5))', kc: 'Longer period agreed in writing (Art. 259)',
    years: 'Years', learned: 'Day the person learned or could have learned of the violation', intr: 'The debtor acknowledged the debt (interruption, Art. 264) — date, if any',
    res: 'Last day to file', bad: 'Enter the date.',
    s1: function (a, b) { return 'The period starts the next day: ' + a + ' (' + b + ').'; },
    s1r: function (a) { return 'After the interruption the period starts again from ' + a + ' (' + ref(264, 3) + ').'; },
    s2: function (n, e) { return 'Without quarantine and martial law: ' + n + ' years, until ' + e + ' (' + ref(254, 1) + ').'; },
    before: 'The period ended before 2 April 2020, so the quarantine and martial-law rules do not save it.',
    frz: function (el, rem, e) { return 'On 2 April 2020 the period had not expired: ' + el + ' days had run, ' + rem + ' days remained. It did not run from 02.04.2020 to 03.09.2025 and resumed on 04.09.2025, so the remaining days end on ' + e + '.'; },
    inside: function (e) { return 'The period was due to start between 02.04.2020 and 03.09.2025. It did not run then and started on 04.09.2025, so it ends on ' + e + '.'; },
    shift: function (a, b, wd) { return 'The last day falls on a ' + wd + ', so it moves to the next working day: ' + b + ' (' + ref(254, 5) + ').'; },
    today: function (left) { return left >= 0 ? 'As of today, ' + left + ' days left.' : 'As of today, the period has expired. The court applies it only if the other side asks, and may protect the right if the delay had good reasons (' + ref(267) + ').'; },
    notes: [
      'Quarantine and martial law: if the period had not expired on 2 April 2020, it was extended during quarantine, then suspended during martial law, and resumed on 4 September 2025 (Law No. 4434-IX). This follows the Grand Chamber of the Supreme Court, 2 July 2025, case No. 903/602/24, and the Civil Cassation Court, 16 April 2026, case No. 751/4086/24.',
      'For rights violated between 02.04.2020 and 03.09.2025 the tool starts the period on 04.09.2025: the Supreme Court treats the “extension” as a suspension (Commercial Cassation Court, 1 December 2025, case No. 906/1674/23). Check the case law for your type of claim.',
      'The period is also suspended while the claimant or the defendant serves in the Armed Forces of Ukraine or other military formations under martial law (' + ref(263, '1)(4') + '). The tool does not count this: add the time of service yourself.',
      'Family and labour disputes have their own periods (Art. 72 of the Family Code, Art. 233 of the Labour Code). The tool does not cover them.',
      'Only Saturdays and Sundays are moved. If the last day is a public holiday, check separately whether it is a day off.'
    ],
    small: 'Educational calculation. Not legal advice. Check the facts and the current law before filing.'
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    how: 'Позовна давність — строк, у межах якого особа може звернутися до суду за захистом цивільного права. Здебільшого вона починається від дня, коли особа довідалася або могла довідатися про порушення права або про того, хто його порушив (' + ref(261, 1) + ').',
    kind: 'Вид вимоги', k3: 'Загальна: 3 роки (ст. 257)', k1: 'Неустойка, недоліки товару та інші випадки ч. 2 ст. 258: 1 рік', k4: 'Необґрунтовані активи: 4 роки (ч. 5 ст. 258)', kc: 'Довша давність за письмовою домовленістю (ст. 259)',
    years: 'Років', learned: 'День, коли особа довідалася або могла довідатися про порушення', intr: 'Боржник визнав борг (переривання, ст. 264) — дата, якщо було',
    res: 'Останній день для подання позову', bad: 'Введіть дату.',
    s1: function (a, b) { return 'Перебіг починається наступного дня: ' + a + ' (' + b + ').'; },
    s1r: function (a) { return 'Після переривання перебіг почався заново з ' + a + ' (' + ref(264, 3) + ').'; },
    s2: function (n, e) { return 'Без карантину й воєнного стану: ' + n + ' р., до ' + e + ' (' + ref(254, 1) + ').'; },
    before: 'Строк сплив до 2 квітня 2020 року, тому правила про карантин і воєнний стан його не рятують.',
    frz: function (el, rem, e) { return 'Станом на 2 квітня 2020 року строк не сплив: минуло ' + el + ' дн., лишалося ' + rem + ' дн. З 02.04.2020 по 03.09.2025 він не тривав і відновився 04.09.2025, тож решта днів спливає ' + e + '.'; },
    inside: function (e) { return 'Перебіг мав початися між 02.04.2020 і 03.09.2025. У цей час строк не тривав і почався 04.09.2025, тож він спливає ' + e + '.'; },
    shift: function (a, b, wd) { return 'Останній день припадає на ' + wd + ', тому строк спливає в перший робочий день: ' + b + ' (' + ref(254, 5) + ').'; },
    today: function (left) { return left >= 0 ? 'Станом на сьогодні лишилося ' + left + ' дн.' : 'Станом на сьогодні строк сплив. Суд застосовує давність лише за заявою сторони, а якщо причини пропуску поважні, може захистити право (' + ref(267) + ').'; },
    notes: [
      'Карантин і воєнний стан: якщо давність не спливла станом на 2 квітня 2020 року, її продовжували на час карантину, потім зупинили на час воєнного стану, а 4 вересня 2025 року перебіг відновився (Закон № 4434-IX). Так рахує Велика Палата ВС (постанова від 02.07.2025 у справі № 903/602/24) і КЦС ВС (постанова від 16.04.2026 у справі № 751/4086/24).',
      'Для прав, порушених з 02.04.2020 по 03.09.2025, калькулятор починає перебіг з 04.09.2025: Верховний Суд прирівнює «продовження» до зупинення (постанова КГС ВС від 01.12.2025 у справі № 906/1674/23). Перевірте практику саме для вашої вимоги.',
      'Давність також зупиняється, поки позивач або відповідач перебуває у складі ЗСУ чи інших військових формувань, переведених на воєнний стан (' + ref(263, 1) + ', п. 4). Калькулятор цього не враховує: додайте час служби самостійно.',
      'Сімейні й трудові спори мають власні строки (ст. 72 СК, ст. 233 КЗпП). Калькулятор їх не рахує.',
      'Переноситься лише субота й неділя. Якщо останній день — святковий, окремо перевірте, чи він неробочий.'
    ],
    small: 'Навчальний розрахунок. Не є юридичною консультацією. Перед поданням перевірте обставини і чинну редакцію закону.'
  };

  function calc(o) {
    var steps = [], ev = parse(o.learned), base = ev;
    if (o.intr && parse(o.intr) >= ev) { base = parse(o.intr); }
    var S = base + DAY, E0 = addYears(base, o.n), E;
    steps.push(base === ev ? L.s1(dmy(S), ref(253, 1)) : L.s1r(dmy(S)));
    steps.push(L.s2(o.n, dmy(E0)));
    if (E0 < F1) { steps.push(L.before); E = E0; }
    else if (S <= F1) {
      var el = Math.round((F1 - S) / DAY), tot = Math.round((E0 - S) / DAY) + 1, rem = tot - el;
      E = RES + (rem - 1) * DAY; steps.push(L.frz(el, rem, dmy(E)));
    } else if (S <= RES) { E = addYears(F2, o.n); steps.push(L.inside(dmy(E))); }
    else E = E0;
    var Ew = workday(E);
    if (Ew !== E) steps.push(L.shift(dmy(E), dmy(Ew), WD[new Date(E).getUTCDay()]));
    return { end: Ew, steps: steps };
  }
  w.Davnist = { calc: calc };

  function mount(root) {
    root.classList.add('tz');
    root.innerHTML =
      '<p class="tz-badge">' + L.badge + '</p><p class="tz-how">' + L.how + '</p>' +
      '<div class="tz-card"><form class="tz-calc tz-zbir dv-form">' +
      '<label class="tz-wide">' + L.kind + ' <select class="dv-kind"><option value="3">' + L.k3 + '</option><option value="1">' + L.k1 + '</option><option value="4">' + L.k4 + '</option><option value="c">' + L.kc + '</option></select></label>' +
      '<label class="dv-yl" hidden>' + L.years + ' <input class="dv-years" type="number" min="1" max="50" value="5"></label>' +
      '<label>' + L.learned + ' <input class="dv-learned" type="date" value="2019-06-15"></label>' +
      '<label>' + L.intr + ' <input class="dv-intr" type="date"></label>' +
      '</form><div class="dv-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes">' + L.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="tz-small">' + L.small + '</p>';
    var q = function (c) { return root.querySelector('.' + c); }, out = q('dv-out');
    function upd() {
      var k = q('dv-kind').value; q('dv-yl').hidden = k !== 'c';
      var n = k === 'c' ? Math.max(1, Math.min(50, parseInt(q('dv-years').value, 10) || 0)) : +k;
      if (!q('dv-learned').value) { out.innerHTML = '<p>' + L.bad + '</p>'; return; }
      var r = calc({ n: n, learned: q('dv-learned').value, intr: q('dv-intr').value });
      var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), left = Math.round((r.end - today) / DAY);
      out.innerHTML = '<p class="zb-res">' + L.res + ': <b>' + dmy(r.end) + '</b></p><ol class="zb-steps">' + r.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="tz-small zb-warn">' + L.today(left) + '</p>';
    }
    q('dv-form').addEventListener('submit', function (e) { e.preventDefault(); });
    root.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
    upd();
  }
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-davnist]').forEach(function (n) { mount(n); }); });
})(window, document);
