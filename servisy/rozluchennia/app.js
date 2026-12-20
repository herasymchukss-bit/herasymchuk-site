{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const today = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date());
const empty = () => ({kids: [{n: '', d: ''}], date: today, c2: 'u', sn: 'n', ex: 'n', way: 'p', post: '', rt: '', med: '', norec: true});
let D = empty(), step = 0, done = false;
const S = ['Чи потрібен суд', 'Ви і другий із подружжя', 'Шлюб і діти', 'Суд', 'Причини', 'Витрати й подання'];

/* ---------- елементи форми ---------- */
const inp = (k, q, o = {}) => `<label class="f"><span class="q">${q}</span>${o.h ? `<span class="h">${o.h}</span>` : ''}<input id="${k}" name="${k}" type="${o.t || 'text'}" ${o.m ? `inputmode="${o.m}"` : ''} ${o.x ? `max="${o.x}"` : ''} autocomplete="off" value="${esc(D[k] ?? '')}"></label>`;
const rad = (k, q, a, h) => `<fieldset id="${k}" tabindex="-1"><legend>${q}</legend>${h ? `<p class="h">${h}</p>` : ''}${a.map(([v, t]) => `<label class="o"><input type="radio" name="${k}" value="${v}" ${D[k] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
const chk = (k, t) => `<label class="o"><input type="checkbox" name="${k}" ${D[k] ? 'checked' : ''}><span>${t}</span></label>`;
const she = () => D.role === 'w' ? ['чоловік', 'чоловіка', 'ним'] : ['дружина', 'дружини', 'нею'];
const hasKids = () => D.q2 === 'y';

const route = () => {
  if (D.q3 === 'm') return ['Вам потрібен відділ ДРАЦС, а не суд', `Якщо другого з подружжя суд визнав безвісно відсутнім або недієздатним, шлюб розриває відділ ДРАЦС за вашою заявою (${law('sk', 107)}).`];
  if (D.q3 === 'p') return ['Вам потрібна інша заява до суду', `Якщо одного з подружжя засуджено до позбавлення волі, суд розглядає заяву про розірвання шлюбу в окремому провадженні (${law('cpk', 293, 'ч. 3')}). Цей сервіс її не складає. Безоплатна правнича допомога: 0 800 213 103.`];
  if (D.q3 === 'u') return ['Цей позов краще скласти з юристом', `Коли адреса другого з подружжя невідома або він не живе в Україні, діють особливі правила підсудності та вручення документів (${law('cpk', 28, 'ч. 9, 10')}). Зверніться по безоплатну правничу допомогу: 0 800 213 103.`];
  if (D.q1 === 'y' && D.q2 === 'n') return ['Суд вам не потрібен', `Ви обоє згодні й не маєте спільних неповнолітніх дітей. Подайте спільну заяву до відділу ДРАЦС (${law('sk', 106)}) або онлайн у застосунку «Дія». Так швидше. Якщо другий із подружжя не йде до ДРАЦС, поверніться і оберіть «Ні».`];
};
const views = [
  () => `<h2>Чи потрібен вам суд</h2><p class="h">Три запитання. Можливо, є простіший шлях.</p>
    ${rad('q1', 'Чи згодні ви обоє розлучитися?', [['y', 'Так, і ми обоє готові подати заяву'], ['n', 'Ні, або другий із подружжя нічого не робить']])}
    ${rad('q2', 'Чи є у вас спільні діти, яким немає 18 років?', [['y', 'Так'], ['n', 'Ні']])}
    ${rad('q3', 'Чи є щось із цього?', [['0', 'Ні, адреса другого з подружжя в Україні мені відома'], ['u', 'Адреса невідома або він чи вона не живе в Україні'], ['m', 'Суд визнав його чи її безвісно відсутнім або недієздатним'], ['p', 'Хтось із вас засуджений до позбавлення волі']])}
    <details><summary>Якщо вдома є насильство</summary><p>Другий із подружжя отримає копію позову, а в ній буде ваша адреса. Якщо це небезпечно, спершу порадьтеся з юристом безоплатної правничої допомоги: 0 800 213 103. Урядова гаряча лінія: 1547. Національна гаряча лінія: 0 800 500 335 або 116 123 з мобільного. У небезпеці телефонуйте 102.</p></details>
    <div id="rt"></div>`,
  () => { const h = she(); return `<h2>Ви і другий із подружжя</h2>
    ${rad('role', 'Ви у шлюбі', [['w', 'Дружина'], ['m', 'Чоловік']])}
    <h3>Ваші дані</h3>${inp('n1', 'Прізвище, ім’я, по батькові')}<div class="two">${inp('b1', 'Дата народження', {t: 'date', x: today})}${inp('t1', 'РНОКПП (ідентифікаційний код)', {m: 'numeric', h: 'Якщо немає, лишіть порожнім'})}</div>
    ${inp('p1', 'Серія і номер паспорта', {h: 'Лише якщо немає РНОКПП'})}${inp('a1', 'Адреса проживання з індексом')}
    <div class="two">${inp('ph1', 'Телефон', {t: 'tel'})}${inp('e1', 'Електронна пошта', {t: 'email'})}</div>
    ${rad('c1', 'Чи маєте ви електронний кабінет в «Електронному суді»?', [['y', 'Так'], ['n', 'Ні']])}
    <h3>Дані другого з подружжя</h3>${inp('n2', 'Прізвище, ім’я, по батькові')}${inp('a2', 'Адреса зареєстрованого місця проживання з індексом')}
    <div class="two">${inp('b2', 'Дата народження, якщо знаєте', {t: 'date', x: today})}${inp('t2', 'РНОКПП, якщо знаєте', {m: 'numeric'})}${inp('ph2', 'Телефон, якщо знаєте', {t: 'tel'})}${inp('e2', 'Електронна пошта, якщо знаєте', {t: 'email'})}</div>
    ${rad('c2', 'Чи має він або вона електронний кабінет?', [['u', 'Не знаю'], ['y', 'Так'], ['n', 'Ні']])}`; },
  () => `<h2>Шлюб ${hasKids() ? 'і діти' : ''}</h2><p class="h">Дані візьміть зі свідоцтва про шлюб${hasKids() ? ' та свідоцтв про народження' : ''}.</p>
    <div class="two">${inp('md', 'Дата реєстрації шлюбу', {t: 'date', x: today})}${inp('mn', 'Номер актового запису')}</div>${inp('mo', 'Хто зареєстрував шлюб', {h: 'Назва органу, як у свідоцтві'})}
    ${rad('sn', 'Ваше прізвище після розлучення', [['n', 'Я не змінювала або не змінював прізвище'], ['k', 'Хочу залишити теперішнє'], ['r', 'Хочу повернути дошлюбне']])}<div id="snb">${inp('sname', 'Прізвище, яке буде у вас після розлучення')}</div>
    ${hasKids() ? `<h3>Діти до 18 років</h3><div id="kids"></div><button type="button" class="btn" id="addk">Додати дитину</button><h3></h3>${rad('live', 'З ким живуть діти?', [['me', 'Зі мною'], ['he', 'З другим із подружжя'], ['both', 'Почергово']])}` : ''}`,
  () => `<h2>До якого суду подавати</h2><p class="h">Загальне правило: за зареєстрованим місцем проживання другого з подружжя (${law('cpk', 27)}). Але інколи можна обрати свій суд (${law('cpk', 28, 'ч. 2')}).</p>
    ${rad('base', 'Куди ви подаєте?', [['he', 'За його або її зареєстрованим місцем проживання'], ...(hasKids() && D.live !== 'he' ? [['kids', 'За моїм: діти на моєму утриманні']] : []), ['health', 'За моїм: не можу виїхати через здоров’я або іншу поважну причину'], ['deal', 'За адресою одного з нас, бо ми про це домовилися']])}
    <div id="whyb">${inp('why', 'Чому ви не можете виїхати?', {h: 'Коротко, наприклад: доглядаю за хворою матір’ю'})}</div>
    ${inp('court', 'Назва суду', {h: 'Наприклад: До Н-ського районного суду Н-ської області'})}${inp('courtAddr', 'Адреса суду з індексом')}
    <p>Назву й адресу перевірте на <a href="https://court.gov.ua/sudova-vlada/sudy/" target="_blank" rel="noopener">сайті судової влади</a>. Через війну справи частини судів передано іншим: ось <a href="https://court.gov.ua/pidsudnist" target="_blank" rel="noopener">перелік</a>.</p>`,
  () => `<h2>Чому ви хочете розлучитися</h2><p class="h">Суд з’ясовує дійсні причини (${law('sk', 112)}). Інтимних подробиць писати не треба.</p>
    <fieldset id="rs" tabindex="-1"><legend>Позначте те, що справді є</legend>${chk('r1', 'Ми не живемо разом')}<div id="sinceb">${inp('since', 'З якого часу?', {h: 'Наприклад: березня 2026 року'})}</div>${chk('r2', 'Не ведемо спільного господарства і бюджету')}${chk('r3', 'Подружні стосунки припинено')}${chk('r4', 'Маємо різні погляди на сімейне життя')}</fieldset>
    <label class="f"><span class="q">Додати своїми словами</span><span class="h">Не обов’язково. Одне-два речення: факти, без образ.</span><textarea id="rt" name="rt" maxlength="700">${esc(D.rt)}</textarea></label>
    ${chk('norec', `Прошу не давати строк на примирення. Суд може призначити до шести місяців (${law('cpk', 240, 'ч. 7')})`)}
    ${chk('viol', `Було домашнє насильство щодо мене. Тоді строк на примирення не дають (${law('sk', 111, 'ч. 2')}). Позначайте, якщо готові це підтвердити`)}`,
  () => `<h2>Витрати й подання</h2>
    ${rad('way', 'Як ви подаєте позов?', [['p', 'На папері: особисто або поштою'], ['e', 'Через «Електронний суд»: судовий збір менший на 20 %']])}
    ${inp('date', 'Дата подання', {t: 'date'})}<p id="feeline" aria-live="polite"></p>
    ${rad('ex', 'Чи звільнені ви від судового збору?', [['n', 'Ні, плачу'], ['i', 'Так, маю інвалідність I або II групи'], ['o', 'Так, інша підстава']], law('zb', 5))}
    <div id="exi">${rad('grp', 'Група інвалідності', [['I', 'I група'], ['II', 'II група']])}</div><div id="exo">${inp('ext', 'Яка підстава? Вкажіть норму закону')}</div>
    ${inp('post', 'Інші витрати, грн', {m: 'decimal', h: 'Наприклад, пошта. Якщо немає, лишіть порожнім'})}
    ${inp('med', 'Чи намагалися ви врегулювати все до суду?', {h: 'Наприклад: 10.11.2026 ми зверталися до медіатора, домовитися не вдалося. Якщо ні, лишіть порожнім'})}
    ${rad('mil', 'Чи служить хтось із вас у Збройних Силах або іншому військовому формуванні?', [['n', 'Ні'], ['y', 'Так']])}`
];

/* ---------- перевірка ---------- */
const need = [
  () => [['q1'], ['q2'], ['q3']],
  () => [['role'], ['n1'], ['b1'], D.t1 ? ['t1', /^\d{10}$/.test(D.t1.trim()), 'РНОКПП має 10 цифр.'] : ['p1', !!(D.p1 || '').trim(), 'Вкажіть РНОКПП або паспорт.'], ['a1', /\d{5}/.test(D.a1 || ''), 'Додайте до адреси поштовий індекс.'], ['ph1'], ['e1', /^\S+@\S+\.\S+$/.test((D.e1 || '').trim()), 'Перевірте електронну пошту.'], ['c1'], ['n2'], ['a2', /\d{5}/.test(D.a2 || ''), 'Додайте до адреси поштовий індекс.'], ['t2', !D.t2 || /^\d{10}$/.test(D.t2.trim()), 'РНОКПП має 10 цифр.'], ['c2']],
  () => [['md', !!D.md && D.md <= today && (!D.b1 || D.md > D.b1), 'Перевірте дату реєстрації шлюбу.'], ['mn'], ['mo'], ['sname', D.sn === 'n' || !!(D.sname || '').trim(), 'Вкажіть прізвище.'],
    ...(hasKids() ? [...D.kids.flatMap((k, i) => [['kn' + i, !!k.n.trim(), 'Вкажіть ім’я дитини.'], ['kd' + i, !!k.d && k.d <= today && ageOn(k.d, today) < 18, 'Перевірте дату народження: сюди вписують дітей до 18 років.']]), ['live']] : [])],
  () => [['base', !!D.base && !(D.base === 'kids' && (!hasKids() || D.live === 'he')), D.base ? 'Оберіть суд ще раз.' : ''], ['why', D.base !== 'health' || !!(D.why || '').trim(), 'Вкажіть причину.'], ['court'], ['courtAddr']],
  () => [['rs', D.r1 || D.r2 || D.r3 || D.r4 || !!D.rt.trim(), 'Позначте хоча б одну причину або напишіть свою.'], ['since', !D.r1 || !!(D.since || '').trim(), 'Вкажіть, з якого часу не живете разом.']],
  () => [['way', !!D.way && !(D.way === 'e' && D.c1 === 'n'), D.way ? 'Ви вказали, що електронного кабінету не маєте. Без нього позов подають на папері.' : ''], ['date', !!D.date && !!P.pm[+D.date.slice(0, 4)], 'Оберіть дату у 2026 або 2027 році.'], ['ex'], ['grp', D.ex !== 'i' || !!D.grp, 'Оберіть групу.'], ['ext', D.ex !== 'o' || !!(D.ext || '').trim(), 'Вкажіть підставу.'], ['mil']]
];
const check = () => {
  document.querySelectorAll('.bad').forEach(e => e.classList.remove('bad'));
  const bad = need[step]().filter(([k, ok]) => ok === undefined ? !String(D[k] ?? '').trim() : !ok);
  $('err').textContent = bad.length ? bad[0][2] || (bad.length > 1 ? `Заповніть ще ${bad.length} ${bad.length < 5 ? 'поля' : 'полів'}, вони виділені.` : 'Заповніть виділене поле.') : '';
  bad.forEach(([k]) => $(k) && $(k).classList.add('bad'));
  if (bad.length && $(bad[0][0])) $(bad[0][0]).focus();
  return !bad.length;
};

/* ---------- показ ---------- */
const kidsDraw = () => { if (!$('kids')) return; $('kids').innerHTML = D.kids.map((k, i) => `<div class="kid"><label class="f"><span class="q">Прізвище, ім’я, по батькові</span><input id="kn${i}" data-k="${i}" data-p="n" autocomplete="off" value="${esc(k.n)}"></label><label class="f"><span class="q">Дата народження</span><input id="kd${i}" type="date" max="${today}" data-k="${i}" data-p="d" value="${esc(k.d)}"></label>${D.kids.length > 1 ? `<button type="button" class="btn" data-del="${i}">Прибрати</button>` : ''}</div>`).join(''); };
const sync = () => {
  const t = (i, v) => { if ($(i)) $(i).hidden = !v; };
  t('snb', D.sn !== 'n'); t('whyb', D.base === 'health'); t('sinceb', D.r1); t('exi', D.ex === 'i'); t('exo', D.ex === 'o');
  if ($('feeline')) { const x = D.date && fee(D), y = +(D.date || '').slice(0, 4); $('feeline').innerHTML = x && D.ex === 'n' ? `Судовий збір: <b>${money(x)}</b>. Це 0,4 прожиткового мінімуму${D.way === 'e' ? ' зі знижкою 0,8' : ''} (${law('zb', 4)}).${P.draft.includes(y) ? ' Суму на ' + y + ' рік звірте з опублікованим законом про бюджет.' : ''}` : ''; }
  if ($('rt') && step === 0) { const r = D.q1 && D.q2 && D.q3 && route(); $('rt').innerHTML = r ? `<div class="stop"><h2>${r[0]}</h2><p>${r[1]}</p></div>` : D.q1 === 'y' && D.q2 === 'y' && D.q3 === '0' ? `<div class="stop"><h2>Є два шляхи через суд</h2><p>Якщо ви готові скласти письмовий договір про дітей, подайте спільну заяву (${law('sk', 109)}, ${law('cpk', 293, 'ч. 3')}). Цей сервіс її поки не складає.</p><p>Якщо договору немає, один із вас подає позов. Його можна підготувати тут: натисніть «Далі».</p></div>` : ''; }
};
const show = top => {
  $('steps').innerHTML = S.map((s, i) => `<li class="${done || i < step ? 'ok' : i === step ? 'on' : ''}" ${i === step && !done ? 'aria-current="step"' : ''}>${s}</li>`).join('');
  $('f').hidden = done; $('out').hidden = !done; $('err').textContent = '';
  if (!done) { $('f').innerHTML = views[step](); kidsDraw(); sync(); }
  $('nav').innerHTML = (step || done ? '<button type="button" class="btn" data-n="b">Назад</button>' : '') + (done ? '' : `<button type="button" class="btn main" data-n="f">${step === S.length - 1 ? 'Скласти позов' : 'Далі'}</button>`) + '<button type="button" class="btn link" data-n="x">Стерти все</button>' + (P.trial && !done ? '<button type="button" class="btn link" data-n="d">Заповнити вигаданими даними</button>' : '');
  if (top) { const h = (done ? $('out') : $('f')).querySelector('h2'); $('steps').scrollIntoView({block: 'start'}); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); } }
};
let C;
const result = () => {
  D.kids = hasKids() ? D.kids : []; C = claim(D);
  $('out').innerHTML = `<h2>Позов готовий. Прочитайте його повністю</h2><p>Перевірте імена, дати, номер актового запису й суд. За зміст відповідає той, хто підписує.</p>
    <div class="bar"><button type="button" class="btn main" id="save">Завантажити Word</button><button type="button" class="btn" id="copy">Скопіювати текст</button></div><p id="saved" role="status"></p>
    <div class="paper">${C.blocks.map(b => `<p class="${b.a || ''}">${b.h ? `<b>${esc(b.h)}</b> ` : ''}${b.b ? `<b>${esc(b.t)}</b>` : esc(b.t)}</p>`).join('')}</div>
    <h2>Що додати до позову</h2><p class="h">Сюди нічого завантажувати не треба. Зберіть документи самі й позначте готове.</p><ul class="box">${C.att.map((a, i) => `<li><label class="o"><input type="checkbox" id="at${i}"><span>${esc(a[0].toUpperCase() + a.slice(1))}</span></label></li>`).join('')}</ul>
    <h2>Що далі</h2><ol>
      <li>${D.way === 'e' ? 'Підпишіть позов електронним підписом' : 'Роздрукуйте позов і підпишіть його'}. Непідписану заяву суд поверне.</li>
      <li>${D.way === 'e' ? 'Подайте через «Електронний суд». Копії надішліть другому з подружжя через його електронний кабінет, а якщо кабінету немає, цінним листом з описом вкладення' : 'Подайте позов із копіями для другого з подружжя до канцелярії суду або надішліть поштою з описом вкладення'} (${law('cpk', 177)}).</li>
      <li>Якщо в позові щось не так, суд залишить його без руху і дасть до десяти днів на виправлення.</li>
      ${D.viol ? '' : `<li>Суд може дати строк на примирення, до шести місяців (${law('cpk', 240, 'ч. 7')}).</li>`}
      ${D.mil === 'y' ? `<li><b>Військова служба.</b> Якщо один із вас служить, суд може зупинити справу (${law('cpk', 251, 'п. 2 ч. 1')}). Якщо той, хто служить, не проти розгляду, хай письмово про це скаже. Порадьтеся з юристом.</li>` : ''}
      ${D.ex === 'n' ? `<li>Якщо другий із подружжя визнає позов до початку розгляду по суті, суд вирішує питання про повернення вам половини судового збору (${law('cpk', 142, 'ч. 1')}).</li>` : ''}
      <li>Шлюб припиняється в день, коли рішення набере законної сили (${law('sk', 114)}). Суд сам надішле рішення до ДРАЦС (${law('sk', 115)}).</li></ol>
    ${hasKids() ? '<p class="warn">Цей позов не вирішує, з ким житимуть діти, і не стягує аліменти. Для цього потрібні окремі вимоги.</p>' : ''}`;
};
const name = () => `Позов про розірвання шлюбу${P.trial ? ' проба' : ''}.docx`;
const save = async () => {
  const b = makeDocx(C.blocks), s = $('saved');
  try {
    const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (d) await d.save({filename: name(), data: b});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    s.textContent = 'Файл збережено на вашому пристрої. На чужому комп’ютері видаліть його після друку.';
  } catch { s.textContent = 'Файл не зберігся. Спробуйте ще раз або скопіюйте текст.'; }
};
const demo = () => Object.assign(D, {q1: 'n', q2: 'y', q3: '0', role: 'w', n1: 'Вигадана Олена Петрівна', b1: '1990-04-12', t1: '0000000001', a1: '74999, м. Тихогавань, вул. Маячна, 5, кв. 8', ph1: '555-01-01', e1: 'olena@example.com', c1: 'n', n2: 'Вигаданий Ігор Степанович', a2: '74998, м. Вітрилів, вул. Канатна, 3', b2: '1988-09-30', c2: 'u', md: '2014-06-21', mn: '123', mo: 'Тихогаванський відділ державної реєстрації актів цивільного стану', sn: 'r', sname: 'Придумана', kids: [{n: 'Вигаданий Марко Ігорович', d: '2016-02-10'}, {n: 'Вигадана Софія Ігорівна', d: '2019-11-03'}], live: 'me', base: 'kids', court: 'До Тихогаванського міського суду', courtAddr: '74999, м. Тихогавань, вул. Портова, 1', r1: true, since: 'березня 2026 року', r2: true, r3: true, way: 'p', ex: 'n', post: '200', mil: 'n'});

$('f').addEventListener('input', e => { const t = e.target; t.classList.remove('bad'); if (t.dataset.k) D.kids[t.dataset.k][t.dataset.p] = t.value; else if (t.name) D[t.name] = t.type === 'checkbox' ? t.checked : t.value; const fs = t.closest('fieldset'); if (fs) fs.classList.remove('bad'); sync(); });
$('f').addEventListener('submit', e => e.preventDefault());
$('f').addEventListener('click', e => { if (e.target.id === 'addk') { D.kids.push({n: '', d: ''}); kidsDraw(); $('kn' + (D.kids.length - 1)).focus(); } else if (e.target.dataset.del) { D.kids.splice(+e.target.dataset.del, 1); kidsDraw(); } });
let sure = false;
$('nav').addEventListener('click', e => {
  const n = e.target.dataset.n; if (!n) return;
  if (n === 'x' && !sure) { sure = true; e.target.textContent = 'Точно стерти?'; setTimeout(() => { sure = false; if (e.target.isConnected) e.target.textContent = 'Стерти все'; }, 4000); return; }
  if (n === 'x') { D = empty(); step = 0; done = false; C = null; $('out').innerHTML = ''; sure = false; }
  if (n === 'd') { demo(); step = S.length - 1; }
  if (n === 'b') { if (done) { done = false; if (!D.kids.length) D.kids = [{n: '', d: ''}]; } else step--; }
  if (n === 'f') {
    if (!check()) return;
    if (step === 0 && route()) { $('rt').scrollIntoView({block: 'center'}); return; }
    if (step === S.length - 1) { for (let s = 0; s < S.length; s++) { const bad = need[s]().find(([k, ok]) => ok === undefined ? !String(D[k] ?? '').trim() : !ok); if (bad) { step = s; show(true); check(); return; } } done = true; result(); } else step++;
  }
  show(true);
});
$('out').addEventListener('click', e => { if (e.target.id === 'save') save(); if (e.target.id === 'copy') navigator.clipboard.writeText(C.blocks.map(b => (b.h ? b.h + ' ' : '') + b.t).join('\n\n')).then(() => $('saved').textContent = 'Текст скопійовано.', () => $('saved').textContent = 'Не вдалося скопіювати. Виділіть текст нижче вручну.'); });
$('trial').hidden = !P.trial; $('chk').textContent = `Норми звірено ${P.checked} за zakon.rada.gov.ua: ${P.ed}.`;
show();
}
