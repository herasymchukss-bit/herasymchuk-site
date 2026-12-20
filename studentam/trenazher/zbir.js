/* Калькулятор судового збору (цивільне судочинство) — навчальний інструмент.
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Ставки: ст. 4 Закону «Про судовий збір» (ред. 15.11.2026), звірено 20.12.2026.
   Використання: <div data-zbir></div>; потрібні params.js і fee.js. */
(function (w, d) {
  'use strict';
  var LAW = 'https://zakon.rada.gov.ua/laws/show/3674-17';
  function money(x) { x = Math.round(x * 100) / 100; return x.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Розрахунок — courtFee() з fee.js (навчальна версія): ФОП окремо, ставка за позов — за ПМ року позову, межа скарги — за ПМ року скарги. */
  var EN = d.documentElement.lang === 'en';
  var L = EN ? {
    badge: 'Learning tool · not legal advice',
    h: 'Court fee calculator',
    how: 'Civil cases in Ukraine. Choose the document and who files it, enter the amount, and the calculator shows the fee and how it was reached. Rates: <a href="' + LAW + '#n32" target="_blank" rel="noopener" hreflang="uk">Article 4 of the Law of Ukraine “On Court Fee”</a> (in Ukrainian).',
    doc: 'Document', who: 'Who files', fo: 'Individual', fop: 'Sole proprietor (FOP)', uo: 'Legal entity',
    baseL: 'The first-instance claim was', prop: 'a property claim', nonprop: 'a non-property claim',
    sumClaim: 'Claim value, UAH', sumReview: 'Amount in dispute, UAH', year: 'Year of filing', claimYear: 'Year the claim was filed',
    soc: 'Dispute about social, labour, family or housing rights (except ownership) or harm to health',
    el: 'Filed through Electronic Court (× 0.8)',
    notes: [
      'SM is the subsistence minimum for able-bodied persons on 1 January of the year of filing.',
      'Check exemptions first: <a href="' + LAW + '#n37" target="_blank" rel="noopener" hreflang="uk">Article 5 of the Law “On Court Fee”</a>. For example, claimants in child support cases do not pay the fee.',
      'If a claim has a property and a non-property demand, the fee is paid for both. Each non-property demand is paid separately (<a href="' + LAW + '#n73" target="_blank" rel="noopener" hreflang="uk">Article 6(3) of the Law “On Court Fee”</a>).',
      'For appeal and cassation, the percentage is taken from the full claim rate, even if the claim was filed electronically with the discount. Check this point against Supreme Court practice.',
      'The calculator does not cover commercial and administrative cases or disputes about honour, dignity and business reputation.'
    ],
    small: 'Educational calculation. Before filing, check the current text of the law and the court\u2019s payment details.',
    enter: 'Enter an amount above zero, and the calculation will appear here.',
    order: 'An appeal cannot be filed before the claim. Check the years.',
    res: 'Court fee: ',
    draft: function (ys) { return 'The subsistence minimum for ' + ys + ' is taken from the adopted budget. Before paying, check the amount against the published law.'; }
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    h: 'Калькулятор судового збору',
    how: 'Цивільне судочинство. Оберіть документ і платника, введіть суму — калькулятор покаже ставку і шлях до неї. Ставки — <a href="' + LAW + '#n32" target="_blank" rel="noopener">ст. 4 Закону «Про судовий збір»</a>.',
    doc: 'Документ', who: 'Хто подає', fo: 'Фізична особа', fop: 'Фізична особа — підприємець', uo: 'Юридична особа',
    baseL: 'Позов у першій інстанції був', prop: 'майнового характеру', nonprop: 'немайнового характеру',
    sumClaim: 'Ціна позову, грн', sumReview: 'Оспорювана сума, грн', year: 'Рік подання', claimYear: 'Рік, коли подано позов',
    soc: 'Спір про соціальні, трудові, сімейні, житлові права (крім права власності) або шкоду здоров\u2019ю',
    el: 'Подаю через «Електронний суд» (× 0,8)',
    notes: [
      'ПМ — прожитковий мінімум для працездатних осіб на 1 січня року, в якому подають документ.',
      'Спершу перевірте пільги: <a href="' + LAW + '#n37" target="_blank" rel="noopener">ст. 5 Закону «Про судовий збір»</a>. Наприклад, позивачі у справах про аліменти збір не сплачують.',
      'Якщо в позові є майнова і немайнова вимоги, збір платять за обидві. За кожну немайнову вимогу — окремо (<a href="' + LAW + '#n73" target="_blank" rel="noopener">ч. 3 ст. 6 Закону «Про судовий збір»</a>).',
      'В апеляції та касації відсоток узято від повної ставки за позов, навіть якщо позов подавали електронно зі знижкою. Це питання варто звірити з практикою Верховного Суду.',
      'Калькулятор не охоплює господарські й адміністративні справи та спори про честь, гідність і ділову репутацію.'
    ],
    small: 'Навчальний розрахунок. Перед поданням перевірте чинну редакцію закону і реквізити суду.',
    enter: 'Введіть суму більшу за нуль, і розрахунок з\u2019явиться тут.',
    order: 'Скаргу не можна подати раніше за позов. Перевірте роки.',
    res: 'Судовий збір: ',
    draft: function (ys) { return 'Прожитковий мінімум на ' + ys + ' рік узято з ухваленого бюджету. Перед сплатою звірте суму з опублікованим законом.'; }
  };

  /* Розрахунок — courtFee() з fee.js (навчальна версія): ФОП окремо, ставка за позов — за ПМ року позову, межа скарги — за ПМ року скарги. */
  function mount(root) {
    var P = w.TZ_PARAMS, years = Object.keys(P.pm).map(Number);
    var opts = function (a, sel) { return a.map(function (y) { return '<option' + (y === sel ? ' selected' : '') + '>' + y + '</option>'; }).join(''); };
    root.classList.add('tz');
    root.innerHTML =
      '<p class="tz-badge">' + L.badge + '</p>' +
      (root.hasAttribute('data-noh') ? '' : '<h2 class="tz-h">' + L.h + '</h2>') +
      '<p class="tz-how">' + L.how + '</p>' +
      '<div class="tz-card"><form class="tz-calc tz-zbir" id="zb-form">' +
      '<label class="tz-wide">' + L.doc + ' <select id="zb-doc">' + Object.keys(FEE_KINDS).map(function (k) { return '<option value="' + k + '">' + esc(FEE_KINDS[k]) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + L.who + ' <select id="zb-payer"><option value="fo">' + L.fo + '</option><option value="fop">' + L.fop + '</option><option value="uo">' + L.uo + '</option></select></label>' +
      '<label class="zb-base">' + L.baseL + ' <select id="zb-base"><option value="prop">' + L.prop + '</option><option value="nonprop">' + L.nonprop + '</option></select></label>' +
      '<label class="zb-sum"><span id="zb-sum-l">' + L.sumClaim + '</span> <input id="zb-sum" inputmode="decimal" autocomplete="off" value="60000"></label>' +
      '<label>' + L.year + ' <select id="zb-year">' + opts(years.filter(function (y) { return y >= P.scenarioYear; }), P.thisYear) + '</select></label>' +
      '<label class="zb-claim">' + L.claimYear + ' <select id="zb-claim">' + opts(years, P.scenarioYear) + '</select></label>' +
      '<label class="tz-chk zb-soc"><input id="zb-soc" type="checkbox"> ' + L.soc + '</label>' +
      '<label class="tz-chk"><input id="zb-el" type="checkbox"> ' + L.el + '</label>' +
      '</form><div class="zb-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes">' + L.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="tz-small">' + L.small + '</p>';

    var $ = function (id) { return root.querySelector('#' + id); };
    function upd() {
      var kind = $('zb-doc').value, who = $('zb-payer').value, base = $('zb-base').value, review = kind === 'appeal' || kind === 'cass';
      var priced = kind === 'prop' || kind === 'split' || (review && base === 'prop');
      root.querySelector('.zb-base').hidden = root.querySelector('.zb-claim').hidden = !review;
      root.querySelector('.zb-soc').hidden = !review || who === 'uo';
      root.querySelector('.zb-sum').hidden = !priced;
      $('zb-sum-l').textContent = review ? L.sumReview : L.sumClaim;
      var price = parseFloat($('zb-sum').value.replace(/[\s\u00a0]/g, '').replace(EN ? /,/g : ',', EN ? '' : '.')), year = +$('zb-year').value, claimYear = +$('zb-claim').value;
      var out = root.querySelector('.zb-out');
      if (priced && !(price > 0)) { out.innerHTML = '<p>' + L.enter + '</p>'; return; }
      if (review && claimYear > year) { out.innerHTML = '<p>' + L.order + '</p>'; return; }
      var r = courtFee({ kind: kind, who: who, price: price, year: year, base: base, claimYear: claimYear, social: $('zb-soc').checked, e: $('zb-el').checked });
      var draft = P.draftYears.some(function (y) { return y === year || (review && y === claimYear); });
      out.innerHTML = '<p class="zb-res">' + L.res + '<b>' + esc(feeUah(r.sum)) + '</b></p><ol class="zb-steps">' + r.steps.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' +
        (draft ? '<p class="tz-small zb-warn">' + L.draft(P.draftYears.join(', ')) + '</p>' : '');
    }
    $('zb-form').addEventListener('submit', function (e) { e.preventDefault(); });
    root.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
    upd();
  }
  w.Zbir = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () {
    d.querySelectorAll('[data-zbir]').forEach(function (n) { mount(n); });
  });
})(window, document);
