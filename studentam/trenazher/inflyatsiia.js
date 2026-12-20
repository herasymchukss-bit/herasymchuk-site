/* Калькулятор 3 % річних та інфляційних втрат (ч. 2 ст. 625 ЦК, ред. 05.08.2026; звірено 20.12.2026).
   Інфляційні — за методикою об'єднаної палати КГС ВС: постанови від 05.07.2019 у справі № 905/600/18 і від 26.06.2020 у справі № 905/21/19
   (сума боргу × добуток індексів з місяця, наступного за місяцем платежу; місяці дефляції входять у ланцюг; сукупний індекс округлюється до десятих).
   Воєнний стан: п. 18 Прикінцевих та перехідних положень ЦК — для кредитів і позик з 24.02.2022 відповідальність за ст. 625 не настає.
   © Сергій Герасимчук, 2026. Працює лише в браузері. Потрібен cpi.js. Мова — за <html lang>. */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var CK = 'https://zakon.rada.gov.ua/laws/show/435-15#';
  var WAR = '2022-02-24';
  function money(n) { n = Math.round(n * 100) / 100; return EN ? 'UAH ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' грн'; }
  function pct(n, k) { return n.toFixed(k).replace('.', EN ? '.' : ','); }
  var MON = EN ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    : ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'];
  function ym(y, m) { return MON[m] + ' ' + y; }
  function dmy(s) { var p = s.split('-'); return EN ? p[2] + '.' + p[1] + '.' + p[0] : p[2] + '.' + p[1] + '.' + p[0]; }
  function parse(s) { var p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  var DAY = 864e5;
  var L = EN ? {
    badge: 'Learning tool · not legal advice',
    how: 'Article 625(2) of the Civil Code of Ukraine: a debtor who is late with a money obligation pays the debt adjusted for inflation for the whole period of delay and 3% per year, unless the contract or law sets another rate.',
    sum: 'Debt, UAH', due: 'Last day to pay', paid: 'Day of payment (or today, if unpaid)', rate: 'Interest, % per year',
    loan: 'The debt is under a loan or credit agreement',
    res3: 'Interest (3% per year)', resI: 'Inflation losses', total: 'Together',
    bad: 'Enter a debt above zero and a payment day later than the last day to pay.',
    days: function (a, b, n) { return 'Delay: from ' + dmy(a) + ' to ' + dmy(b) + ' inclusive, ' + n + ' days. The day of payment is not counted.'; },
    yr: function (y, n, dy, r, v) { return y + ': ' + n + ' days of ' + dy + ' × ' + r + '% = ' + money(v); },
    from: function (a, b) { return 'Index months: ' + a + ' to ' + b + ' (from the month after the payment was due to the month before payment).'; },
    chain: function (n, raw, r) { return 'Product of ' + n + ' monthly indices: ' + pct(raw, 3) + '%, rounded to ' + pct(r, 1) + '%'; },
    lossF: function (s, r, v) { return money(s) + ' × ' + pct(r, 1) + '% − ' + money(s) + ' = ' + money(v); },
    noMonth: 'There is no full month of delay, so inflation losses are not charged.',
    defl: 'The combined index is not above 100%: there are no inflation losses for this period.',
    noData: function (m) { return 'The index for ' + m + ' has not been published yet. The calculation stops at the last published month.'; },
    war: 'Loan or credit: under item 18 of the Final and Transitional Provisions of the Civil Code, during martial law (from 24.02.2022) and 30 days after it ends, the borrower is not liable under Article 625. The period from 24.02.2022 is excluded.',
    warAll: 'The whole delay falls within martial law: under item 18 of the Final and Transitional Provisions of the Civil Code, nothing is charged for a loan or credit.',
    notes: [
      'Inflation losses follow the method of the Joint Chamber of the Commercial Cassation Court of the Supreme Court (rulings of 05.07.2019, case No. 905/600/18, and of 26.06.2020, case No. 905/21/19; also the Civil Cassation Court, 16.04.2026, case No. 751/4086/24): debt × product of monthly consumer price indices, deflation months included, combined index rounded to one decimal.',
      'Consumer price indices: State Statistics Service of Ukraine (stat.gov.ua). Data updated: ',
      'Partial payments are not covered yet: with partial payments the Supreme Court calculates month by month (case No. 905/21/19).',
      'Practice differs on some details, such as counting the day of payment. Check the current case law before filing.'
    ],
    small: 'Educational calculation. Not legal advice.'
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    how: '<a href="' + CK + 'n3107" target="_blank" rel="noopener">Ч. 2 ст. 625 ЦК</a>: боржник, який прострочив грошове зобов\u2019язання, на вимогу кредитора сплачує борг з урахуванням індексу інфляції за весь час прострочення і 3 % річних, якщо договір або закон не встановлює іншого розміру.',
    sum: 'Сума боргу, грн', due: 'Останній день строку оплати', paid: 'День оплати (або сьогодні, якщо не сплачено)', rate: 'Проценти річних, %',
    loan: 'Борг за договором кредиту чи позики',
    res3: '3 % річних', resI: 'Інфляційні втрати', total: 'Разом',
    bad: 'Введіть суму боргу більшу за нуль і день оплати пізніший за останній день строку.',
    days: function (a, b, n) { return 'Прострочення: з ' + dmy(a) + ' по ' + dmy(b) + ' включно, ' + n + ' дн. День оплати не враховано.'; },
    yr: function (y, n, dy, r, v) { return y + ' рік: ' + n + ' дн. з ' + dy + ' × ' + pct(r, r % 1 ? 2 : 0) + ' % = ' + money(v); },
    from: function (a, b) { return 'Місяці індексації: ' + a + ' — ' + b + ' (з місяця, наступного за місяцем платежу, до місяця перед оплатою).'; },
    chain: function (n, raw, r) { return 'Добуток ' + n + ' місячних індексів: ' + pct(raw, 3) + ' %, округлено до ' + pct(r, 1) + ' %'; },
    lossF: function (s, r, v) { return money(s) + ' × ' + pct(r, 1) + ' % − ' + money(s) + ' = ' + money(v); },
    noMonth: 'Повного місяця прострочення немає, тому інфляційні втрати не нараховуються.',
    defl: 'Сукупний індекс не перевищує 100 %: інфляційних втрат за цей період немає.',
    noData: function (m) { return 'Індекс за ' + m + ' ще не опубліковано. Розрахунок зупинено на останньому опублікованому місяці.'; },
    war: 'Кредит чи позика: за <a href="' + CK + 'n6706" target="_blank" rel="noopener">п. 18 Прикінцевих та перехідних положень ЦК</a> у період воєнного стану (з 24.02.2022) і 30 днів після його припинення позичальник звільняється від відповідальності за ст. 625. Період з 24.02.2022 не враховано.',
    warAll: 'Усе прострочення припадає на воєнний стан: за <a href="' + CK + 'n6706" target="_blank" rel="noopener">п. 18 Прикінцевих та перехідних положень ЦК</a> за кредитом чи позикою нічого не нараховується.',
    notes: [
      'Інфляційні втрати — за методикою об\u2019єднаної палати КГС ВС (постанови від 05.07.2019 у справі № 905/600/18 і від 26.06.2020 у справі № 905/21/19; також КЦС ВС, постанова від 16.04.2026 у справі № 751/4086/24): борг × добуток місячних індексів споживчих цін, місяці дефляції входять у розрахунок, сукупний індекс округлюється до десятих.',
      'Індекси споживчих цін — Держстат (stat.gov.ua). Дані оновлено: ',
      'Часткові оплати калькулятор поки не враховує: за них Верховний Суд рахує помісячно (справа № 905/21/19).',
      'Щодо окремих деталей, наприклад чи включати день оплати, практика різниться. Перед поданням перевірте актуальну практику.'
    ],
    small: 'Навчальний розрахунок. Не є юридичною консультацією.'
  };

  function calc(o) {
    var C = w.TZ_CPI.m, out = { steps3: [], stepsI: [], warn: [] };
    var start = parse(o.due) + DAY, end = parse(o.paid) - DAY; // прострочення: з наступного дня після строку до дня перед оплатою
    if (o.loan) {
      var war = parse(WAR);
      if (start >= war) { out.allWar = true; out.v3 = out.vI = 0; return out; }
      if (end >= war) { end = war - DAY; out.warn.push(L.war); }
    }
    out.a = iso(start); out.b = iso(end);
    // 3 % річних: по роках, 365 або 366 днів
    var v3 = 0, n = 0, t = start;
    while (t <= end) {
      var y = new Date(t).getUTCFullYear(), ye = Math.min(end, Date.UTC(y, 11, 31)), k = Math.round((ye - t) / DAY) + 1;
      var dy = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365, v = o.sum * o.rate / 100 * k / dy;
      out.steps3.push(L.yr(y, k, dy, o.rate, v)); v3 += v; n += k; t = ye + DAY;
    }
    out.n = n; out.v3 = Math.round(v3 * 100) / 100;
    // Інфляційні: місяці з (місяць платежу + 1) до (місяць оплати − 1)
    var dd = new Date(parse(o.due)), pp = new Date(o.loan && out.warn.length ? end + DAY : parse(o.paid));
    var my = dd.getUTCFullYear(), mm = dd.getUTCMonth() + 1, ly = pp.getUTCFullYear(), lm = pp.getUTCMonth() - 1;
    if (mm > 11) { mm = 0; my++; } if (lm < 0) { lm = 11; ly--; }
    if (my * 12 + mm > ly * 12 + lm) { out.vI = 0; out.stepsI.push(L.noMonth); return out; }
    var prod = 1, cnt = 0, y2 = my, m2 = mm, lastY = my, lastM = mm, miss = null;
    while (y2 * 12 + m2 <= ly * 12 + lm) {
      var arr = C[y2], x = arr && arr[m2];
      if (x == null) { miss = ym(y2, m2); break; }
      prod *= x / 100; cnt++; lastY = y2; lastM = m2;
      m2++; if (m2 > 11) { m2 = 0; y2++; }
    }
    if (!cnt) { out.vI = 0; out.stepsI.push(miss ? L.noData(miss) : L.noMonth); return out; }
    var raw = prod * 100, r = Math.round(raw * 10) / 10;
    out.stepsI.push(L.from(ym(my, mm), ym(lastY, lastM)));
    out.stepsI.push(L.chain(cnt, raw, r));
    if (miss) out.warn.push(L.noData(miss));
    if (r <= 100) { out.vI = 0; out.stepsI.push(L.defl); return out; }
    out.vI = Math.round(o.sum * (r - 100)) / 100;
    out.stepsI.push(L.lossF(o.sum, r, out.vI));
    return out;
  }
  w.Inflyatsiia = { calc: calc };

  function mount(root) {
    root.classList.add('tz');
    var today = iso(Date.now() - new Date().getTimezoneOffset() * 6e4);
    root.innerHTML =
      '<p class="tz-badge">' + L.badge + '</p><p class="tz-how">' + L.how + '</p>' +
      '<div class="tz-card"><form class="tz-calc tz-zbir in-form">' +
      '<label>' + L.sum + ' <input class="in-sum" inputmode="decimal" autocomplete="off" value="100000"></label>' +
      '<label>' + L.rate + ' <input class="in-rate" inputmode="decimal" autocomplete="off" value="3"></label>' +
      '<label>' + L.due + ' <input class="in-due" type="date" value="2025-01-31"></label>' +
      '<label>' + L.paid + ' <input class="in-paid" type="date" value="' + today + '"></label>' +
      '<label class="tz-chk"><input class="in-loan" type="checkbox"> ' + L.loan + '</label>' +
      '</form><div class="in-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes">' + L.notes.map(function (x, i) { return '<li>' + x + (i === 1 ? w.TZ_CPI.updated + '.' : '') + '</li>'; }).join('') + '</ul>' +
      '<p class="tz-small">' + L.small + '</p>';
    var q = function (c) { return root.querySelector('.' + c); }, out = q('in-out');
    function num(s) { s = s.replace(/[\s\u00a0]/g, ''); s = EN ? s.replace(/,/g, '') : s.replace(',', '.'); return parseFloat(s); }
    function upd() {
      var o = { sum: num(q('in-sum').value), rate: num(q('in-rate').value), due: q('in-due').value, paid: q('in-paid').value, loan: q('in-loan').checked };
      if (!(o.sum > 0) || !(o.rate >= 0) || !o.due || !o.paid || parse(o.paid) - parse(o.due) < 2 * DAY) { out.innerHTML = '<p>' + L.bad + '</p>'; return; }
      var r = calc(o);
      if (r.allWar) { out.innerHTML = '<p class="zb-res">' + L.total + ': <b>' + money(0) + '</b></p><p class="tz-small zb-warn">' + L.warAll + '</p>'; return; }
      var li = function (a) { return '<ol class="zb-steps">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; };
      out.innerHTML =
        '<p class="zb-res">' + L.total + ': <b>' + money(r.v3 + r.vI) + '</b></p>' +
        '<p class="in-h">' + L.res3 + ': <b>' + money(r.v3) + '</b></p>' + li([L.days(r.a, r.b, r.n)].concat(r.steps3)) +
        '<p class="in-h">' + L.resI + ': <b>' + money(r.vI) + '</b></p>' + li(r.stepsI) +
        r.warn.map(function (x) { return '<p class="tz-small zb-warn">' + x + '</p>'; }).join('');
    }
    q('in-form').addEventListener('submit', function (e) { e.preventDefault(); });
    root.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
    upd();
  }
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-inflyatsiia]').forEach(function (n) { mount(n); }); });
})(window, document);
