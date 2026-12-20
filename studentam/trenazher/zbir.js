/* Калькулятор судового збору (цивільне судочинство) — навчальний інструмент.
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Ставки: ст. 4 Закону «Про судовий збір» (ред. 15.11.2026), звірено 20.12.2026.
   20.12.2026: два режими — «Один документ» і «Позов із кількома вимогами» (покроково, multiFee), пільги, обидві суми (паперово / «Електронний суд»).
   Використання: <div data-zbir></div>; потрібні params.js і fee.js. */
(function (w, d) {
  'use strict';
  var LAW = 'https://zakon.rada.gov.ua/laws/show/3674-17';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var EN = d.documentElement.lang === 'en';
  var L = EN ? {
    badge: 'Learning tool · not legal advice',
    h: 'Court fee calculator',
    how: 'Civil cases in Ukraine. Choose one document, or build a claim demand by demand, and the calculator shows the fee and how it was reached. Rates: <a href="' + LAW + '#n32" target="_blank" rel="noopener" hreflang="uk">Article 4 of the Law of Ukraine “On Court Fee”</a> (in Ukrainian).',
    modes: ['One document', 'Claim with several demands'],
    doc: 'Document', who: 'Who files', fo: 'Individual', fop: 'Sole proprietor (FOP)', uo: 'Legal entity',
    baseL: 'The first-instance claim was', prop: 'a property claim', nonprop: 'a non-property claim',
    sumClaim: 'Claim value, UAH', sumReview: 'Amount in dispute, UAH', year: 'Year of filing', claimYear: 'Year the claim was filed',
    soc: 'Dispute about social, labour, family or housing rights (except ownership) or harm to health',
    el: 'I file through Electronic Court (× 0.8)',
    free: 'Exemption', freeNo: 'No exemption',
    stage: 'What I file', stages: ['Statement of claim', 'Appeal', 'Cassation appeal'],
    plts: 'Number of claimants', defs: 'Defendants for this demand', price: 'Value, UAH', appealed: 'appealed',
    add: '+ Add a demand', del: 'Remove the demand', dem: 'Demand',
    groups: { p: 'Property demands (have a money value)', n: 'Non-property demands', d: 'Family', f: 'No fee for the claimant' },
    credit: 'Credit a fee already paid, UAH', creditHint: 'For securing the claim or evidence before the claim, or for a court order application in the same dispute.',
    alt: function (x, e) { return e ? 'On paper it would be ' + x + '.' : 'Through Electronic Court: ' + x + ' (× 0.8).'; },
    notes: [
      'SM is the subsistence minimum for able-bodied persons on 1 January of the year of filing.',
      'The 0.8 factor applies to every document filed through Electronic Court. For an appeal or cassation, 150% or 200% is taken from the full claim rate, and 0.8 applies only if the appeal itself is filed electronically (Supreme Court, case 160/19149/23, 2 July 2024).',
      'Each non-property demand is paid separately, even when the demands are related. Property demands are added into one claim value with one upper limit (<a href="' + LAW + '#n73" target="_blank" rel="noopener" hreflang="uk">Article 6(3) of the Law</a>; Article 176(1)(10) CPC).',
      'The court may defer, spread, reduce or waive the fee, taking into account the person\u2019s finances: for example, when the fee exceeds 5% of last year\u2019s income, for servicemen, parents of children under 14, large or low-income families (<a href="' + LAW + '#n99" target="_blank" rel="noopener" hreflang="uk">Article 8 of the Law</a>).',
      'After a settlement, withdrawal or admission of the claim before the merits hearing, 50% of the fee is returned, and 60% if the parties agreed through mediation (<a href="' + LAW + '#n90" target="_blank" rel="noopener" hreflang="uk">Article 7(3) of the Law</a>).',
      'The calculator does not cover commercial and administrative cases.'
    ],
    exNote: 'An exemption linked to the type of case does not cover an application to secure the claim or evidence: it is paid on general terms (para 6 of Plenum resolution No. 10 of 17.10.2014). Exemptions for persons with a disability (group I or II) and Chornobyl victims cover it.',
    small: 'Educational calculation. Before filing, check the current text of the law and the court\u2019s payment details.',
    enter: 'Enter an amount above zero, and the calculation will appear here.',
    enterM: 'Enter the value of each property demand, and the calculation will appear here.',
    order: 'An appeal cannot be filed before the claim. Check the years.',
    res: 'Court fee: ',
    draft: function (ys) { return 'The subsistence minimum for ' + ys + ' is taken from the adopted budget. Before paying, check the amount against the published law.'; }
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    h: 'Калькулятор судового збору',
    how: 'Цивільне судочинство. Оберіть один документ або складіть позов вимога за вимогою — калькулятор покаже ставку і шлях до неї. Ставки — <a href="' + LAW + '#n32" target="_blank" rel="noopener">ст. 4 Закону «Про судовий збір»</a>.',
    modes: ['Один документ', 'Позов із кількома вимогами'],
    doc: 'Документ', who: 'Хто подає', fo: 'Фізична особа', fop: 'Фізична особа — підприємець', uo: 'Юридична особа',
    baseL: 'Позов у першій інстанції був', prop: 'майнового характеру', nonprop: 'немайнового характеру',
    sumClaim: 'Ціна позову, грн', sumReview: 'Оспорювана сума, грн', year: 'Рік подання', claimYear: 'Рік, коли подано позов',
    soc: 'Спір про соціальні, трудові, сімейні, житлові права (крім права власності) або шкоду здоров\u2019ю',
    el: 'Подаю через «Електронний суд» (× 0,8)',
    free: 'Пільга', freeNo: 'Пільги немає',
    stage: 'Що подаю', stages: ['Позовна заява', 'Апеляційна скарга', 'Касаційна скарга'],
    plts: 'Кількість позивачів', defs: 'Відповідачів за цією вимогою', price: 'Сума (вартість), грн', appealed: 'оскаржую',
    add: '+ Додати вимогу', del: 'Видалити вимогу', dem: 'Вимога',
    groups: { p: 'Майнові вимоги (мають грошову оцінку)', n: 'Немайнові вимоги', d: 'Сімейні', f: 'Позивач не сплачує збір' },
    credit: 'Зарахувати раніше сплачений збір, грн', creditHint: 'За забезпечення позову чи доказів, подане до позову, або за заяву про видачу судового наказу в тому самому спорі.',
    alt: function (x, e) { return e ? 'Паперово було б ' + x + '.' : 'Через «Електронний суд»: ' + x + ' (× 0,8).'; },
    notes: [
      'ПМ — прожитковий мінімум для працездатних осіб на 1 січня року, в якому подають документ.',
      'Коефіцієнт 0,8 застосовують до кожного документа, поданого через «Електронний суд». В апеляції й касації 150 % чи 200 % беруть від повної ставки за позов, а 0,8 — лише якщо скаргу подано електронно (КАС ВС, справа 160/19149/23, 02.07.2024).',
      'За кожну немайнову вимогу збір сплачують окремо, навіть якщо вимоги пов\u2019язані. Майнові вимоги додають в одну ціну позову з однією верхньою межею (<a href="' + LAW + '#n73" target="_blank" rel="noopener">ч. 3 ст. 6 Закону</a>; п. 10 ч. 1 ст. 176 ЦПК).',
      'Суд може відстрочити, розстрочити, зменшити збір або звільнити від нього з урахуванням майнового стану: наприклад, якщо збір перевищує 5 % річного доходу, для військовослужбовців, батьків дітей до 14 років, багатодітних і малозабезпечених сімей (<a href="' + LAW + '#n99" target="_blank" rel="noopener">ст. 8 Закону</a>).',
      'Після мирової угоди, відмови від позову чи визнання позову до розгляду по суті повертають 50 % збору, а якщо домовилися через медіацію — 60 % (<a href="' + LAW + '#n90" target="_blank" rel="noopener">ч. 3 ст. 7 Закону</a>).',
      'Калькулятор не охоплює господарські й адміністративні справи.'
    ],
    exNote: 'Пільга за видом справи не поширюється на заяву про забезпечення позову чи доказів: її оплачують на загальних підставах (п. 6 постанови Пленуму ВССУ № 10 від 17.10.2014). Пільги для осіб з інвалідністю I–II груп і постраждалих від Чорнобильської катастрофи на неї поширюються.',
    small: 'Навчальний розрахунок. Перед поданням перевірте чинну редакцію закону і реквізити суду.',
    enter: 'Введіть суму більшу за нуль, і розрахунок з\u2019явиться тут.',
    enterM: 'Введіть суму кожної майнової вимоги, і розрахунок з\u2019явиться тут.',
    order: 'Скаргу не можна подати раніше за позов. Перевірте роки.',
    res: 'Судовий збір: ',
    draft: function (ys) { return 'Прожитковий мінімум на ' + ys + ' рік узято з ухваленого бюджету. Перед сплатою звірте суму з опублікованим законом.'; }
  };
  var uid = 0;
  function num(v) { return parseFloat(String(v).replace(/[\s\u00a0]/g, '').replace(EN ? /,/g : ',', EN ? '' : '.')); }

  function mount(root) {
    var P = w.TZ_PARAMS, years = Object.keys(P.pm).map(Number), id = 'zb' + (uid++);
    var opts = function (a, sel) { return a.map(function (y) { return '<option' + (y === sel ? ' selected' : '') + '>' + y + '</option>'; }).join(''); };
    var itemOpts = ['p', 'n', 'd', 'f'].map(function (g) {
      var ks = Object.keys(FEE_ITEMS).filter(function (k) { var x = FEE_ITEMS[k][0]; return g === 'd' ? (x === 'd' || x === 's') : x === g; });
      return '<optgroup label="' + esc(L.groups[g]) + '">' + ks.map(function (k) { return '<option value="' + k + '">' + esc(FEE_ITEMS[k][1]) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    root.classList.add('tz');
    root.innerHTML =
      '<p class="tz-badge">' + L.badge + '</p>' +
      (root.hasAttribute('data-noh') ? '' : '<h2 class="tz-h">' + L.h + '</h2>') +
      '<p class="tz-how">' + L.how + '</p>' +
      '<div class="tz-card"><form class="tz-calc tz-zbir" data-f>' +
      '<div class="zb-modes tz-wide" role="radiogroup">' + L.modes.map(function (m, i) { return '<label class="zb-mode"><input type="radio" name="' + id + '-m" value="' + i + '"' + (i ? '' : ' checked') + '> ' + m + '</label>'; }).join('') + '</div>' +
      '<label class="zb-one tz-wide">' + L.doc + ' <select data-k="doc">' + Object.keys(FEE_KINDS).map(function (k) { return '<option value="' + k + '">' + esc(FEE_KINDS[k]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="zb-many">' + L.stage + ' <select data-k="stage">' + L.stages.map(function (s, i) { return '<option value="' + ['first', 'appeal', 'cass'][i] + '">' + s + '</option>'; }).join('') + '</select></label>' +
      '<label>' + L.who + ' <select data-k="payer"><option value="fo">' + L.fo + '</option><option value="fop">' + L.fop + '</option><option value="uo">' + L.uo + '</option></select></label>' +
      '<label class="zb-one zb-base">' + L.baseL + ' <select data-k="base"><option value="prop">' + L.prop + '</option><option value="nonprop">' + L.nonprop + '</option></select></label>' +
      '<label class="zb-one zb-sum"><span data-k="suml">' + L.sumClaim + '</span> <input class="zb-num" data-k="sum" inputmode="decimal" autocomplete="off" value="60000"></label>' +
      '<label>' + L.year + ' <select data-k="year">' + opts(years.filter(function (y) { return y >= P.scenarioYear; }), P.thisYear) + '</select></label>' +
      '<label class="zb-claim">' + L.claimYear + ' <select data-k="claim">' + opts(years, P.scenarioYear) + '</select></label>' +
      '<label class="zb-many zb-plts">' + L.plts + ' <input class="zb-num" data-k="plts" inputmode="numeric" autocomplete="off" value="1"></label>' +
      '<div class="zb-many zb-items tz-wide"></div>' +
      '<p class="zb-many tz-wide"><button type="button" class="zb-add">' + L.add + '</button></p>' +
      '<label class="zb-many zb-credit tz-wide">' + L.credit + ' <input class="zb-num" data-k="credit" inputmode="decimal" autocomplete="off" value="0"><span class="tz-small">' + L.creditHint + '</span></label>' +
      '<label class="tz-wide zb-free">' + L.free + ' <select data-k="free"><option value="">' + L.freeNo + '</option>' + FEE_FREE.map(function (f) { return '<option value="' + f[0] + '">' + esc(f[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="tz-chk zb-soc tz-wide"><input data-k="soc" type="checkbox"> ' + L.soc + '</label>' +
      '<label class="tz-chk zb-el tz-wide"><input data-k="el" type="checkbox"> <b>' + L.el + '</b></label>' +
      '</form><div class="zb-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes">' + L.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="tz-small">' + L.small + '</p>';

    var $ = function (k) { return root.querySelector('[data-k="' + k + '"]'); };
    var box = root.querySelector('.zb-items');
    function addItem(type, price) {
      var row = d.createElement('div'); row.className = 'zb-item';
      row.innerHTML = '<label class="zb-it-t">' + L.dem + ' <select class="zb-it-type">' + itemOpts + '</select></label>' +
        '<label class="zb-it-p">' + L.price + ' <input class="zb-num zb-it-price" inputmode="decimal" autocomplete="off" value="' + (price || '') + '"></label>' +
        '<label class="zb-it-d">' + L.defs + ' <input class="zb-num zb-it-defs" inputmode="numeric" autocomplete="off" value="1"></label>' +
        '<label class="tz-chk zb-it-a"><input class="zb-it-app" type="checkbox" checked> ' + L.appealed + '</label>' +
        '<button type="button" class="zb-del" aria-label="' + esc(L.del) + '" title="' + esc(L.del) + '">×</button>' +
        '<p class="zb-it-why tz-small"></p>';
      row.querySelector('.zb-it-type').value = type;
      row.querySelector('.zb-del').addEventListener('click', function () { row.remove(); upd(); });
      row.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
      box.appendChild(row);
    }
    addItem('money', 100000); addItem('inv');
    root.querySelector('.zb-add').addEventListener('click', function () { addItem('othern'); upd(); var s = box.lastChild.querySelector('select'); if (s) s.focus(); });

    function show(sel, on) { root.querySelectorAll(sel).forEach(function (x) { x.hidden = !on; }); }
    function result(r, alt, e, warn) {
      var a = alt == null || alt === r.sum ? '' : '<p class="zb-alt">' + esc(L.alt(feeUah(alt), e)) + '</p>';
      return '<p class="zb-res">' + L.res + '<b>' + esc(feeUah(r.sum)) + '</b></p>' + a + '<ol class="zb-steps">' + r.steps.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' + (warn || '');
    }
    function upd() {
      var many = root.querySelector('input[name="' + id + '-m"]:checked').value === '1';
      var kind = $('doc').value, who = $('payer').value, stage = $('stage').value, e = $('el').checked;
      var review = many ? stage !== 'first' : (kind === 'appeal' || kind === 'cass' || kind === 'newly' || kind === 'oappeal');
      var priced = !many && (kind === 'prop' || kind === 'split' || kind === 'moral' || ((kind === 'appeal' || kind === 'cass' || kind === 'newly') && $('base').value === 'prop'));
      show('.zb-one', !many); show('.zb-many', many);
      show('.zb-base', !many && (kind === 'appeal' || kind === 'cass' || kind === 'newly'));
      root.querySelector('.zb-sum').hidden = !priced;
      show('.zb-claim', review);
      show('.zb-plts', many && !review); show('.zb-credit', many && !review);
      root.querySelector('.zb-soc').hidden = !review || who === 'uo' || kind === 'oappeal';
      $('suml').textContent = review ? L.sumReview : L.sumClaim;
      box.querySelectorAll('.zb-item').forEach(function (row) {
        var g = FEE_ITEMS[row.querySelector('.zb-it-type').value][0];
        row.querySelector('.zb-it-p').hidden = !(g === 'p' || g === 's');
        row.querySelector('.zb-it-d').hidden = g !== 'n' || review;
        row.querySelector('.zb-it-a').hidden = !review;
        row.querySelector('.zb-it-why').textContent = FEE_ITEMS[row.querySelector('.zb-it-type').value][2];
      });
      var year = +$('year').value, claimYear = +$('claim').value, out = root.querySelector('.zb-out');
      if (review && claimYear > year) { out.innerHTML = '<p>' + L.order + '</p>'; return; }
      var draft = P.draftYears.some(function (y) { return y === year || (review && y === claimYear); });
      var warn = draft ? '<p class="tz-small zb-warn">' + L.draft(P.draftYears.join(', ')) + '</p>' : '';
      var fr = $('free').value, F = FEE_FREE.filter(function (f) { return f[0] === fr; })[0];
      if (F && !(!many && kind === 'motion' && !F[4])) {
        out.innerHTML = '<p class="zb-res">' + L.res + '<b>' + esc(feeUah(0)) + '</b></p><ol class="zb-steps"><li>' + esc(FEE_T.ex(F[1])) + '</li><li><a href="' + F[3] + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + esc(F[2]) + '</a></li></ol><p class="tz-small zb-warn">' + L.exNote + '</p>';
        return;
      }
      if (F) warn = '<p class="tz-small zb-warn">' + L.exNote + '</p>' + warn;
      var r, alt;
      if (many) {
        var items = [], miss = false;
        box.querySelectorAll('.zb-item').forEach(function (row) {
          var t = row.querySelector('.zb-it-type').value, g = FEE_ITEMS[t][0], pr = num(row.querySelector('.zb-it-price').value), app = row.querySelector('.zb-it-app').checked;
          if ((g === 'p' || g === 's') && !(pr > 0) && (!review || app)) miss = true;
          items.push({ type: t, price: pr > 0 ? pr : 0, defs: Math.max(1, parseInt(row.querySelector('.zb-it-defs').value, 10) || 1), appealed: app });
        });
        if (miss) { out.innerHTML = '<p>' + L.enterM + '</p>'; return; }
        var o = { who: who, year: year, stage: stage, claimYear: claimYear, social: $('soc').checked, plaintiffs: Math.max(1, parseInt($('plts').value, 10) || 1), credit: Math.max(0, num($('credit').value) || 0), items: items };
        r = multiFee(Object.assign({ e: e }, o)); alt = multiFee(Object.assign({ e: !e }, o)).sum;
      } else {
        var price = num($('sum').value);
        if (priced && !(price > 0)) { out.innerHTML = '<p>' + L.enter + '</p>'; return; }
        var q = { kind: kind, who: who, price: price, year: year, base: $('base').value, claimYear: claimYear, social: $('soc').checked };
        r = courtFee(Object.assign({ e: e }, q)); alt = courtFee(Object.assign({ e: !e }, q)).sum;
      }
      out.innerHTML = result(r, alt, e, warn);
    }
    root.querySelector('[data-f]').addEventListener('submit', function (ev) { ev.preventDefault(); });
    root.querySelectorAll('form > label select, form > label input, .zb-modes input').forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
    upd();
  }
  w.Zbir = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () {
    d.querySelectorAll('[data-zbir]').forEach(function (n) { mount(n); });
  });
})(window, document);
