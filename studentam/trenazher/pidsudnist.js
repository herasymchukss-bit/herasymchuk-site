/* Перевірка підсудності: куди подавати цивільний позов (ст. 26–30 ЦПК, ред. 25.11.2026, звірено 20.12.2026).
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-pidsudnist></div>. Мова — за <html lang> ('en' — англійська). */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var CPK = 'https://zakon.rada.gov.ua/laws/show/1618-15#';
  var A = { 19: 'n6169', 26: 'n6207', 27: 'n6210', 28: 'n6213', 29: 'n6230', 30: 'n6232', 31: 'n6241' };
  function ref(art, part) {
    var t = EN ? 'Art. ' + art + (part ? '(' + part + ')' : '') + ' CPC' : (part ? 'ч. ' + part + ' ' : '') + 'ст. ' + art + ' ЦПК';
    return '<a href="' + CPK + A[art] + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + t + '</a>';
  }
  var T = EN ? {
    badge: 'Learning tool · not legal advice',
    how: 'Answer three questions. The tool shows which court can hear a civil claim and why, with a link to each article of the Civil Procedure Code of Ukraine (CPC, in Ukrainian).',
    q0: '1. Is any of these true?', none: 'None of these',
    ex: [
      ['re', 'The claim concerns real estate (land, a flat, a house)'],
      ['arrest', 'Release of property from arrest'],
      ['heir', 'A creditor of a deceased person sues before the heirs accept the inheritance'],
      ['carrier', 'A claim against a carrier under a contract of carriage (cargo, passengers, luggage, mail)'],
      ['counter', 'A counterclaim, or a claim by a third party with its own demands about the subject of the dispute'],
      ['abroad', 'Both parties are Ukrainian citizens living abroad, or it is a divorce of a Ukrainian and a foreigner living abroad'],
      ['judge', 'A party is a court or a judge']
    ],
    q1: '2. Who is the defendant?',
    def: [['fo', 'An individual'], ['uo', 'A legal entity'], ['many', 'Several defendants in different places'], ['unknown', 'An individual whose registered address is unknown'], ['noua', 'A defendant with no residence in Ukraine']],
    q2: '3. What is the claim about? Tick all that apply.',
    kinds: [
      ['alim', 'Child support, paternity, or a labour dispute'],
      ['div', 'Divorce, and the claimant supports minor children or cannot travel to the defendant for health or other good reasons'],
      ['divag', 'Divorce, and the spouses agree on the court'],
      ['health', 'Harm from injury, other damage to health or death, or harm caused by a criminal offence'],
      ['state', 'Harm from unlawful acts of investigators, prosecutors or a court'],
      ['cons', 'Consumer protection'],
      ['prop', 'Damage to property'],
      ['branch', 'A dispute arising from the activity of a branch or representative office'],
      ['place', 'A contract that names the place of performance'],
      ['notary', 'A notary\u2019s writ of execution (vykonavchyi napys)'],
      ['secur', 'Losses caused by measures securing a claim'],
      ['war', 'Protection of an individual\u2019s rights in connection with Russia\u2019s armed aggression, occupation or an emergency']
    ],
    res: 'Where to file', excl: 'Exclusive jurisdiction: no other court can be chosen.',
    choose: 'You may choose any of these courts', only: 'File here',
    r: {
      re: 'At the location of the property or its main part. If there are several properties, at the location of the most valuable one',
      arrest: 'At the location of the property or its main part',
      heir: 'At the location of the inherited property or its main part',
      carrier: 'At the location of the carrier',
      counter: 'In the court hearing the original claim, unless another rule of exclusive jurisdiction points to a different court',
      abroad: 'The court is chosen by a Supreme Court judge. Apply to the Supreme Court first',
      judge: 'The court is set by a ruling of a higher court. The claim is filed with the court that has jurisdiction under the general rules; its head sends the case up within five days. If the party is the Supreme Court or its judge, general rules apply',
      fo: 'At the defendant\u2019s registered place of residence or stay',
      uo: 'At the defendant\u2019s location under the Unified State Register (YeDR)',
      many: 'At the residence or location of any one of the defendants, as the claimant chooses',
      unknown: 'At the location of the defendant\u2019s property, or the last known registered address, or the last known place of work',
      noua: 'At the location of the defendant\u2019s property or the last known registered address in Ukraine',
      alim: 'At the claimant\u2019s registered place of residence or stay',
      div: 'At the claimant\u2019s registered place of residence or stay',
      divag: 'At the registered place of residence or stay of either spouse',
      health: 'At the claimant\u2019s registered place of residence or stay, or where the harm was caused',
      state: 'At the claimant\u2019s registered place of residence or stay',
      cons: 'At the consumer\u2019s registered place of residence or stay, where the harm was caused, or where the contract is performed',
      prop: 'Where the harm was caused',
      branch: 'At the location of the branch or representative office',
      place: 'At the place of performance of the contract',
      notary: 'At the place where the writ is executed (claim against the creditor)',
      secur: 'At the place where the security measures were applied (the court that applied them)',
      war: 'At the claimant\u2019s place of residence or stay'
    },
    find: 'How to find the specific court: it is the local general court whose territory covers that address. For courts in areas of hostilities or occupation, the Supreme Court may have changed territorial jurisdiction by order: check the Supreme Court website.',
    civ: 'First make sure the case is civil at all (' + ref(19) + '). Disputes with a public authority acting as a power, or between businesses, usually go to administrative or commercial courts.',
    wrong: 'If the claim goes to the wrong court, the court transfers the case to the proper one (' + ref(31, 1) + ').',
    small: 'Educational guide. Checked against the CPC as amended on 25 November 2026. It does not cover every special case.'
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    how: 'Дайте відповідь на три питання. Інструмент покаже, до якого суду можна подати цивільний позов і чому, з посиланням на кожну статтю ЦПК.',
    q0: '1. Чи є серед цього ваш випадок?', none: 'Нічого з переліченого',
    ex: [
      ['re', 'Позов щодо нерухомого майна (земля, квартира, будинок)'],
      ['arrest', 'Зняття арешту з майна'],
      ['heir', 'Кредитор спадкодавця подає позов до прийняття спадщини спадкоємцями'],
      ['carrier', 'Позов до перевізника з договору перевезення (вантаж, пасажири, багаж, пошта)'],
      ['counter', 'Зустрічний позов або позов третьої особи із самостійними вимогами щодо предмета спору'],
      ['abroad', 'Обидві сторони — громадяни України, які живуть за кордоном, або розірвання шлюбу громадянина України з іноземцем за кордоном'],
      ['judge', 'Однією зі сторін є суд або суддя']
    ],
    q1: '2. Хто відповідач?',
    def: [['fo', 'Фізична особа'], ['uo', 'Юридична особа'], ['many', 'Кілька відповідачів у різних місцях'], ['unknown', 'Фізична особа, зареєстроване місце проживання якої невідоме'], ['noua', 'Відповідач, який не має місця проживання чи перебування в Україні']],
    q2: '3. Про що позов? Позначте все, що підходить.',
    kinds: [
      ['alim', 'Аліменти, визнання батьківства або трудовий спір'],
      ['div', 'Розірвання шлюбу, і на утриманні позивача є діти або він не може з поважних причин виїхати до відповідача'],
      ['divag', 'Розірвання шлюбу, і подружжя домовилося про суд'],
      ['health', 'Шкода від каліцтва, ушкодження здоров\u2019я, смерті або кримінального правопорушення'],
      ['state', 'Шкода від незаконних дій органів розслідування, прокуратури або суду'],
      ['cons', 'Захист прав споживачів'],
      ['prop', 'Шкода майну'],
      ['branch', 'Спір із діяльності філії чи представництва'],
      ['place', 'Договір, у якому вказано місце виконання'],
      ['notary', 'Виконавчий напис нотаріуса'],
      ['secur', 'Збитки від заходів забезпечення позову'],
      ['war', 'Захист прав фізичної особи у зв\u2019язку зі збройною агресією РФ, окупацією чи надзвичайною ситуацією']
    ],
    res: 'Куди подавати', excl: 'Виключна підсудність: обрати інший суд не можна.',
    choose: 'Можна обрати будь-який із цих судів', only: 'Подавайте сюди',
    r: {
      re: 'За місцезнаходженням майна або його основної частини. Якщо об\u2019єктів кілька — за місцезнаходженням найдорожчого',
      arrest: 'За місцезнаходженням майна або його основної частини',
      heir: 'За місцезнаходженням спадкового майна або його основної частини',
      carrier: 'За місцезнаходженням перевізника',
      counter: 'У суді, де розглядається первісний позов, якщо інше правило виключної підсудності не вказує на інший суд',
      abroad: 'Суд визначає суддя Верховного Суду. Спершу звертаються до Верховного Суду',
      judge: 'Підсудність визначає ухвалою суд вищої інстанції. Позов подають до суду за загальними правилами, його голова протягом п\u2019яти днів передає справу до суду вищої інстанції. Якщо стороною є Верховний Суд чи його суддя — діють загальні правила',
      fo: 'За зареєстрованим місцем проживання або перебування відповідача',
      uo: 'За місцезнаходженням відповідача згідно з ЄДР',
      many: 'За місцем проживання або місцезнаходженням одного з відповідачів, на вибір позивача',
      unknown: 'За місцезнаходженням майна відповідача, за останнім відомим зареєстрованим місцем проживання чи перебування або за місцем його постійного заняття (роботи)',
      noua: 'За місцезнаходженням майна відповідача або за останнім відомим зареєстрованим місцем проживання чи перебування в Україні',
      alim: 'За зареєстрованим місцем проживання чи перебування позивача',
      div: 'За зареєстрованим місцем проживання чи перебування позивача',
      divag: 'За зареєстрованим місцем проживання чи перебування будь-кого з подружжя',
      health: 'За зареєстрованим місцем проживання чи перебування позивача або за місцем заподіяння шкоди',
      state: 'За зареєстрованим місцем проживання чи перебування позивача',
      cons: 'За зареєстрованим місцем проживання чи перебування споживача, місцем заподіяння шкоди або виконання договору',
      prop: 'За місцем заподіяння шкоди',
      branch: 'За місцезнаходженням філії чи представництва',
      place: 'За місцем виконання договору',
      notary: 'За місцем виконання напису (позов до стягувача)',
      secur: 'За місцем застосування заходів забезпечення (до суду, який їх застосував)',
      war: 'За місцем проживання чи перебування позивача'
    },
    find: 'Як знайти конкретний суд: це місцевий загальний суд, до території якого належить ця адреса. Для судів у районах бойових дій чи окупації Верховний Суд міг змінити територіальну підсудність розпорядженням — перевірте на сайті Верховного Суду.',
    civ: 'Спершу переконайтеся, що спір цивільний (' + ref(19) + '). Спори з органом влади, який здійснює владні повноваження, чи між підприємцями зазвичай розглядають адміністративні або господарські суди.',
    wrong: 'Якщо позов подано не до того суду, суд передає справу до належного (' + ref(31, 1) + ').',
    small: 'Навчальна підказка. Звірено з ЦПК у редакції від 25.11.2026. Не охоплює всіх особливих випадків.'
  };
  var NORM = { re: [30, 1], arrest: [30, 2], heir: [30, 3], carrier: [30, 4], counter: [30, 6], abroad: [29], judge: [26, '1, 2'],
    fo: [27, 1], uo: [27, 2], many: [28, 15], unknown: [28, 9], noua: [28, 10],
    alim: [28, 1], div: [28, 2], divag: [28, 2], health: [28, 3], state: [28, 4], cons: [28, 5], prop: [28, 6], branch: [28, 7], place: [28, 8], notary: [28, 12], secur: [28, 14], war: [28, 17] };
  var EXCL = { re: 1, arrest: 1, heir: 1, carrier: 1, counter: 1 };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function mount(root) {
    root.classList.add('tz');
    var radio = function (name, list, sel) { return list.map(function (o) { return '<label class="tz-chk"><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === sel ? ' checked' : '') + '> ' + esc(o[1]) + '</label>'; }).join(''); };
    root.innerHTML =
      '<p class="tz-badge">' + T.badge + '</p><p class="tz-how">' + T.how + '</p>' +
      '<div class="tz-card"><form class="ps-form">' +
      '<fieldset class="ps-q"><legend>' + T.q0 + '</legend>' + radio('ex', [['no', T.none]].concat(T.ex), 'no') + '</fieldset>' +
      '<fieldset class="ps-q ps-def"><legend>' + T.q1 + '</legend>' + radio('def', T.def, 'fo') + '</fieldset>' +
      '<fieldset class="ps-q ps-kind"><legend>' + T.q2 + '</legend>' + T.kinds.map(function (o) { return '<label class="tz-chk"><input type="checkbox" name="k" value="' + o[0] + '"> ' + esc(o[1]) + '</label>'; }).join('') + '</fieldset>' +
      '</form><div class="ps-out" aria-live="polite"></div></div>' +
      '<ul class="tz-notes"><li>' + T.civ + '</li><li>' + T.wrong + '</li><li>' + T.find + '</li></ul>' +
      '<p class="tz-small">' + T.small + '</p>';
    var form = root.querySelector('.ps-form'), out = root.querySelector('.ps-out');
    function item(k) { var n = NORM[k]; return '<li>' + esc(T.r[k]) + ' <span class="ps-n">(' + ref(n[0], n[1]) + ')</span></li>'; }
    function upd() {
      var ex = form.querySelector('[name=ex]:checked').value, def = form.querySelector('[name=def]:checked').value;
      var ks = [].map.call(form.querySelectorAll('[name=k]:checked'), function (x) { return x.value; });
      var special = ex !== 'no';
      root.querySelector('.ps-def').hidden = root.querySelector('.ps-kind').hidden = special;
      var h = '<p class="zb-res">' + T.res + '</p>';
      if (special) {
        h += (EXCL[ex] ? '<p class="ps-excl">' + T.excl + '</p>' : '') + '<p class="ps-lead">' + T.only + ':</p><ul class="ps-list">' + item(ex) + '</ul>';
      } else {
        var list = [def].concat(ks);
        h += '<p class="ps-lead">' + (list.length > 1 ? T.choose : T.only) + ':</p><ul class="ps-list">' + list.map(item).join('') + '</ul>' +
          (list.length > 1 ? '<p class="tz-small">' + (EN ? 'The choice is the claimant\u2019s, except for exclusive jurisdiction (' + ref(28, 16) + ').' : 'Вибір належить позивачеві, крім випадків виключної підсудності (' + ref(28, 16) + ').') + '</p>' : '');
      }
      out.innerHTML = h;
    }
    form.addEventListener('change', upd); form.addEventListener('submit', function (e) { e.preventDefault(); });
    upd();
  }
  w.Pidsudnist = { mount: mount };
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-pidsudnist]').forEach(function (n) { mount(n); }); });
})(window, document);
