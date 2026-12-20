/* Чек-лист процесуального документа: позов, відзив, апеляційна і касаційна скарги (ЦПК, ред. 25.11.2026; звірено 20.12.2026).
   © Сергій Герасимчук, 2026. Працює лише в браузері, позначки ніде не зберігаються. Мова — за <html lang>. */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var CPK = 'https://zakon.rada.gov.ua/laws/show/1618-15#';
  var A = { 175: 'n7328', 177: 'n7359', 178: 'n7367', 354: 'n8569', 356: 'n8578', 389: 'n8795', 390: 'n8809', 392: 'n8816' };
  /* [ст., частина, пункт, текст UA, текст EN] */
  var DOCS = {
    pozov: { uk: 'Позовна заява', en: 'Statement of claim', items: [
      [175, 3, 1, 'Назва суду першої інстанції, до якого подаєте позов. Підсудність перевірено.', 'Name of the first-instance court. Jurisdiction checked.'],
      [175, 3, 2, 'Дані позивача, відповідача та інших учасників: ім\u2019я чи найменування, адреса з індексом, РНОКПП або код ЄДРПОУ, телефон, e-mail, відомості про електронний кабінет.', 'Details of the claimant, defendant and other participants: name, address with postcode, tax number or company code, phone, e-mail, whether they have an e-court account.'],
      [175, 3, 3, 'Ціна позову (якщо вимога грошова) і обґрунтований розрахунок сум.', 'Claim value (for a money claim) and a reasoned calculation of the amounts.'],
      [175, 3, 4, 'Позовні вимоги: спосіб захисту, який просите застосувати; якщо відповідачів кілька — вимоги до кожного.', 'Demands: the remedy you ask for; with several defendants, the demands against each.'],
      [175, 3, 5, 'Обставини, на яких ґрунтуються вимоги, і докази до кожної з них.', 'Facts supporting the demands and the evidence for each.'],
      [175, 3, 6, 'Відомості про досудове врегулювання, якщо воно було або обов\u2019язкове.', 'Pre-trial settlement steps, if any or if mandatory.'],
      [175, 3, 7, 'Відомості про забезпечення доказів чи позову до подання, якщо було.', 'Securing of evidence or of the claim before filing, if any.'],
      [175, 3, 8, 'Перелік документів і доказів; докази, які не можна подати зараз; у кого оригінали.', 'List of documents and evidence; evidence that cannot be filed now; who holds the originals.'],
      [175, 3, 9, 'Попередній розрахунок судових витрат.', 'Preliminary estimate of legal costs.'],
      [175, 3, 10, 'Підтвердження, що іншого позову до того ж відповідача з тим самим предметом і з тих самих підстав не подано.', 'Confirmation that no other claim with the same subject and grounds has been filed against the same defendant.'],
      [175, 7, 0, 'Для грошових вимог: реквізити рахунку або, якщо рахунку немає, бажаний спосіб отримання коштів.', 'For money claims: bank account details or, if there is none, the preferred way to receive the money.'],
      [175, 2, 0, 'Підпис позивача або представника; для представника — довіреність чи інший документ (ч. 7 ст. 177).', 'Signed by the claimant or a representative; a representative attaches a power of attorney (Art. 177(7)).'],
      [177, 4, 0, 'Документ про сплату судового збору або підстави звільнення від нього (ч. 4 ст. 175).', 'Proof of court fee payment or grounds for exemption (Art. 175(4)).'],
      [177, 1, 0, 'Копії позову й додатків для учасників або, через електронний кабінет, доказ їх надсилання.', 'Copies for the other participants or, when filing through the e-court account, proof of sending them.'],
      [177, 5, 0, 'Додано всі наявні докази, на яких ґрунтуються вимоги.', 'All available evidence supporting the demands is attached.']
    ] },
    vidzyv: { uk: 'Відзив', en: 'Statement of defence', items: [
      [178, 7, 0, 'Строк, який встановив суд (не менше 15 днів з дня вручення ухвали про відкриття). Без відзиву суд вирішить справу за наявними матеріалами (ч. 8).', 'The deadline set by the court (at least 15 days from service of the opening ruling). Without a defence the court decides on the existing file (part 8).'],
      [178, 3, 1, 'Ім\u2019я чи найменування позивача і номер справи.', 'Claimant\u2019s name and the case number.'],
      [178, 3, 2, 'Дані відповідача: ім\u2019я чи найменування, адреса з індексом, РНОКПП або код, зв\u2019язок, e-mail, відомості про електронний кабінет.', 'Defendant\u2019s details: name, address with postcode, tax number or code, contacts, e-mail, e-court account.'],
      [178, 3, 3, 'Які вимоги визнаєте, якщо визнаєте повністю чи частково.', 'Which demands you admit, if any.'],
      [178, 3, 4, 'Які обставини визнаєте і з якою правовою оцінкою позивача погоджуєтеся.', 'Which facts you admit and which legal assessment of the claimant you accept.'],
      [178, 3, 5, 'Заперечення проти обставин і правових підстав позову з посиланням на докази й норми права.', 'Objections to the facts and legal grounds, with evidence and legal provisions.'],
      [178, 3, 6, 'Перелік доказів; які докази не можна подати разом із відзивом і чому.', 'List of evidence; what cannot be filed with the defence and why.'],
      [178, 3, 7, 'Заперечення щодо розміру судових витрат позивача, якщо є.', 'Objections to the claimant\u2019s legal costs, if any.'],
      [178, 3, 8, 'Попередній розрахунок своїх судових витрат.', 'Preliminary estimate of your own legal costs.'],
      [178, 5, 1, 'Докази, що підтверджують заперечення, якщо їх не подав позивач.', 'Evidence supporting the objections, if the claimant has not filed it.'],
      [178, 4, 0, 'Копію відзиву й додатків надіслано іншим учасникам одночасно з поданням до суду; підтвердження додано (п. 2 ч. 5).', 'A copy has been sent to the other participants at the same time as to the court; proof attached (part 5(2)).'],
      [178, 2, 0, 'Підпис відповідача або представника; для представника — довіреність (ч. 6).', 'Signed by the defendant or a representative; power of attorney attached (part 6).']
    ] },
    apel: { uk: 'Апеляційна скарга', en: 'Appeal', items: [
      [354, 1, 0, 'Строк: 30 днів на рішення, 15 днів на ухвалу (з дня проголошення або складення повного тексту). Якщо рішення вручили пізніше — строк можна поновити (ч. 2).', 'Deadline: 30 days for a judgment, 15 for a ruling (from pronouncement or the full text). If served later, the deadline can be renewed (part 2).'],
      [356, 2, 1, 'Назва суду, до якого подаєте скаргу.', 'Name of the court you appeal to.'],
      [356, 2, 2, 'Дані особи, яка подає скаргу: ім\u2019я чи найменування, адреса з індексом, РНОКПП або код, зв\u2019язок, e-mail, електронний кабінет.', 'Details of the appellant: name, address with postcode, tax number or code, contacts, e-mail, e-court account.'],
      [356, 2, 3, 'Дані інших учасників справи.', 'Details of the other participants.'],
      [356, 2, 4, 'Яке рішення чи ухвалу оскаржуєте.', 'Which judgment or ruling you appeal.'],
      [356, 2, 5, 'У чому незаконність або необґрунтованість рішення: неповнота чи неправильність установлення обставин, оцінка доказів, неправильне визначення правовідносин.', 'Why the decision is unlawful or unfounded: incomplete or wrong findings of fact, assessment of evidence, wrong legal classification.'],
      [356, 2, 6, 'Нові обставини й докази та поважні причини, чому їх не подали в першій інстанції; заперечення проти доказів суду першої інстанції.', 'New facts and evidence and good reasons why they were not filed at first instance; objections to the evidence used.'],
      [356, 2, 7, 'Клопотання (прохальна частина): що просите апеляційний суд зробити.', 'Requests: what you ask the appeal court to do.'],
      [356, 2, 8, 'Дата отримання копії рішення; докази цієї дати, якщо є (п. 4 ч. 4).', 'Date you received the decision; proof of that date, if any (part 4(4)).'],
      [356, 2, 9, 'Перелік документів, що додаються.', 'List of attached documents.'],
      [356, 3, 0, 'Підпис особи або представника; довіреність, якщо раніше не подавали (п. 1 ч. 4).', 'Signed by the appellant or a representative; power of attorney if not filed before (part 4(1)).'],
      [356, 4, 3, 'Документ про сплату судового збору або підстави звільнення (ч. 5).', 'Proof of court fee payment or grounds for exemption (part 5).'],
      [356, 4, 2, 'Копії для учасників або, через електронний кабінет, доказ надсилання.', 'Copies for the participants or, via the e-court account, proof of sending.']
    ] },
    kas: { uk: 'Касаційна скарга', en: 'Cassation appeal', items: [
      [389, 3, 0, 'Рішення можна оскаржити в касації: малозначні справи й справи з ціною позову до 250 прожиткових мінімумів — лише у винятках (п. 2 ч. 3).', 'The decision can be appealed in cassation: small claims and claims up to 250 subsistence minimums only in exceptional cases (part 3(2)).'],
      [390, 1, 0, 'Строк: 30 днів з дня проголошення або складення повного тексту; якщо постанову вручили пізніше — строк можна поновити (ч. 2).', 'Deadline: 30 days from pronouncement or the full text; if served later, it can be renewed (part 2).'],
      [392, 2, 1, 'Назва суду: Верховний Суд.', 'Name of the court: the Supreme Court.'],
      [392, 2, 2, 'Дані особи, яка подає скаргу: ім\u2019я чи найменування, адреса з індексом, РНОКПП або код, зв\u2019язок, e-mail, електронний кабінет.', 'Details of the cassation appellant: name, address with postcode, tax number or code, contacts, e-mail, e-court account.'],
      [392, 2, 3, 'Дані інших учасників справи.', 'Details of the other participants.'],
      [392, 2, 4, 'Яке рішення чи ухвалу оскаржуєте.', 'Which decision you appeal.'],
      [392, 2, 5, 'Підстава касаційного оскарження за ч. 2 ст. 389: який саме пункт.', 'The ground for cassation under Art. 389(2): which item.'],
      [389, 2, 1, 'Для п. 1 ч. 2 ст. 389 — постанова ВС з висновком, який суд не врахував; для п. 2 — обґрунтування, чому від висновку слід відступити.', 'For Art. 389(2)(1): the Supreme Court ruling that was ignored; for item 2: why the Court should depart from its conclusion.'],
      [392, 2, 6, 'Клопотання: що просите Верховний Суд зробити.', 'Requests: what you ask the Supreme Court to do.'],
      [392, 2, 7, 'Перелік письмових матеріалів, що додаються.', 'List of attached materials.'],
      [392, 2, 8, 'Дата отримання копії постанови апеляційного суду; докази цієї дати, якщо є (п. 2 ч. 4).', 'Date you received the appeal decision; proof of that date, if any (part 4(2)).'],
      [392, 3, 0, 'Підпис особи або представника; довіреність для представника.', 'Signed by the appellant or a representative; power of attorney attached.'],
      [392, 4, 3, 'Документ про сплату судового збору або підстави звільнення (ч. 5).', 'Proof of court fee payment or grounds for exemption (part 5).'],
      [392, 4, 1, 'Копії для учасників або, через електронний кабінет, доказ надсилання.', 'Copies for the participants or, via the e-court account, proof of sending.']
    ] }
  };
  function ref(a, ch, p) {
    var t = EN ? 'Art. ' + a + (ch ? '(' + ch + ')' : '') + (p ? '(' + p + ')' : '') + ' CPC' : (p ? 'п. ' + p + ' ' : '') + (ch ? 'ч. ' + ch + ' ' : '') + 'ст. ' + a + ' ЦПК';
    return '<a href="' + CPK + A[a] + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + t + '</a>';
  }
  var T = EN ? { badge: 'Learning tool · not legal advice', how: 'Choose the document and tick each item as you check your draft. Every item links to the article of the Civil Procedure Code of Ukraine (CPC, in Ukrainian). Nothing is saved.', done: function (a, b) { return a + ' of ' + b + ' checked'; }, all: 'All items checked. Read the document once more before filing.', reset: 'Clear', print: 'Print' }
    : { badge: 'Навчальний інструмент · не юридична консультація', how: 'Оберіть документ і позначайте пункти, перевіряючи свою чернетку. Кожен пункт має посилання на статтю ЦПК. Позначки ніде не зберігаються.', done: function (a, b) { return 'Перевірено ' + a + ' з ' + b; }, all: 'Усі пункти перевірено. Перечитайте документ ще раз перед поданням.', reset: 'Очистити', print: 'Друкувати' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mount(root) {
    root.classList.add('tz');
    var keys = Object.keys(DOCS);
    root.innerHTML = '<p class="tz-badge">' + T.badge + '</p><p class="tz-how">' + T.how + '</p>' +
      '<div class="ck-tabs" role="tablist">' + keys.map(function (k, i) { return '<button type="button" role="tab" data-k="' + k + '" aria-selected="' + (i === 0) + '">' + esc(DOCS[k][EN ? 'en' : 'uk']) + '</button>'; }).join('') + '</div>' +
      '<div class="tz-card"><p class="ck-prog" aria-live="polite"></p><ol class="ck-list"></ol>' +
      '<p class="ck-act"><button type="button" class="ck-reset">' + T.reset + '</button> <button type="button" class="ck-print">' + T.print + '</button></p></div>';
    var list = root.querySelector('.ck-list'), prog = root.querySelector('.ck-prog'), cur = keys[0];
    function show(k) {
      cur = k;
      root.querySelectorAll('.ck-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-k') === k); });
      list.innerHTML = DOCS[k].items.map(function (it, i) {
        return '<li><label class="tz-chk"><input type="checkbox" data-i="' + i + '"> <span>' + esc(EN ? it[4] : it[3]) + ' <span class="ps-n">(' + ref(it[0], it[1], it[2]) + ')</span></span></label></li>';
      }).join('');
      count();
    }
    function count() {
      var all = list.querySelectorAll('input'), n = list.querySelectorAll('input:checked').length;
      prog.textContent = n === all.length ? T.all : T.done(n, all.length);
      prog.classList.toggle('ck-ok', n === all.length);
    }
    root.querySelector('.ck-tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.getAttribute('data-k')); });
    list.addEventListener('change', count);
    root.querySelector('.ck-reset').addEventListener('click', function () { show(cur); });
    root.querySelector('.ck-print').addEventListener('click', function () { w.print(); });
    show(cur);
  }
  w.Chek = { docs: DOCS };
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-chek]').forEach(function (n) { mount(n); }); });
})(window, document);
