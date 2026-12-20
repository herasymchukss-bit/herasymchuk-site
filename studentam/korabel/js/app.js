{
const $ = i => document.getElementById(i), val = x => typeof x === 'function' ? x() : x;

/* ---------- розділи ---------- */
const views = ['korabel', 'zbir', 'zakhyst'];
const route = () => {
  const v = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'korabel';
  views.forEach(x => $('v-' + x).hidden = x !== v);
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
};
addEventListener('hashchange', route);

/* ---------- корабель ---------- */
const S = SCENARIO, total = S.slots.length;
let put, state, cur, order, tries, signed;
const slot = id => S.slots.find(s => s.id === id);
const reset = () => {
  put = {}; state = {}; cur = S.slots[0].id; tries = 0; signed = false;
  order = S.cards.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
};
const okCount = () => S.slots.filter(s => state[s.id] === 'ok').length;
const nextFree = () => { const i = S.slots.findIndex(s => s.id === cur); for (let k = 1; k <= total; k++) { const s = S.slots[(i + k) % total]; if (put[s.id] == null) return s.id; } return cur; };

function place(card, sl) {
  if (state[sl] === 'ok') return;
  for (const k in put) if (put[k] === card) { delete put[k]; delete state[k]; }
  put[sl] = card; delete state[sl]; cur = sl; cur = nextFree(); draw('Деталь у гнізді «' + slot(sl).name + '».');
}
function check() {
  tries++;
  for (const k in put) state[k] = S.cards[put[k]].s === k && S.cards[put[k]].ok ? 'ok' : 'bad';
  const bad = S.slots.find(s => state[s.id] === 'bad'), free = S.slots.find(s => put[s.id] == null), n = okCount();
  cur = (bad || free || slot(cur)).id;
  draw(n === total ? 'Корабель зібрано. Лишився підпис.' : bad ? `Правильно ${n} з ${total}. Червоні деталі треба замінити.` : `Правильно ${n} з ${total}. Помилок немає, заповніть решту гнізд.`);
  if (n === total) $('final').scrollIntoView({block: 'start'});
}
const clearBad = () => { for (const k in state) if (state[k] === 'bad') { delete put[k]; delete state[k]; } draw('Хибні деталі повернуто на склад.'); };

function draw(msg) {
  const s = slot(cur), c = put[cur] != null ? S.cards[put[cur]] : null, st = state[cur], used = new Set(Object.values(put)), done = okCount() === total;
  S.slots.forEach(x => {
    const cl = state[x.id] || (put[x.id] != null ? 'on' : ''), g = document.querySelector(`[data-s="${x.id}"]`), p = $('p-' + x.id);
    g.setAttribute('class', cl); p.className = 'pin ' + cl; p.setAttribute('aria-pressed', x.id === cur);
    p.textContent = (state[x.id] === 'ok' ? '✓ ' : state[x.id] === 'bad' ? '✕ ' : '') + x.name;
    p.setAttribute('aria-label', `${x.name}: ${x.what}. ${{ok: 'Правильно', bad: 'Помилка', on: 'Деталь на місці, ще не перевірено'}[cl] || 'Порожньо'}`);
  });
  const fb = !c || !st ? '' : st === 'ok' ? '<div class="fb ok"><b>Деталь справна</b></div>'
    : `<div class="fb bad"><b>${c.s !== cur ? 'Не те гніздо' : 'Деталь зіпсована'}</b><p>${c.s !== cur ? 'Ця деталь говорить про інше. Прочитайте, що кодекс вимагає саме тут.' : val(c.why)}</p></div>`;
  const anyBad = Object.values(state).includes('bad'), unchecked = Object.keys(put).some(k => !state[k]);
  $('panel').innerHTML = `<h2>${s.name}: ${s.what.toLowerCase()}</h2><p class="ref">${s.ref()}</p>
    <dl><dt>Що вимагає кодекс</dt><dd>${s.need}</dd><dt>Навіщо</dt><dd>${s.why}</dd></dl>
    <div class="put">${c ? `<p>${c.t}</p>${fb}` : '<p class="small">Гніздо порожнє.</p>'}
    <div class="bar">${c ? (st === 'ok' ? '' : '<button class="btn" id="b-out">Зняти деталь</button>') : '<button class="btn" id="b-store">До складу деталей</button>'}</div></div>
    <p id="msg">${msg || `Заповнено ${Object.keys(put).length} з ${total}.`}</p>
    <div class="bar"><button class="btn main" id="b-check" ${unchecked ? '' : 'disabled'}>Перевірити</button>${anyBad ? '<button class="btn" id="b-bad">Зняти всі хибні</button>' : ''}<button class="btn" id="b-new">Спочатку</button></div>`;
  const on = (i, f) => $(i) && ($(i).onclick = f);
  on('b-check', check); on('b-bad', clearBad); on('b-new', () => { reset(); draw(); });
  on('b-out', () => { delete put[cur]; delete state[cur]; draw('Деталь повернуто на склад.'); });
  on('b-store', () => $('store').scrollIntoView({block: 'start'}));
  $('store').hidden = done;
  $('storehint').innerHTML = `Активне гніздо: <b>${s.name.toLowerCase()} (${s.what.toLowerCase()})</b>. Натисніть деталь, щоб поставити її туди, або перетягніть на корабель.`;
  $('cards').innerHTML = order.filter(i => !used.has(i)).map(i => `<button draggable="true" data-c="${i}">${S.cards[i].t}</button>`).join('');
  drawFinal(done);
}
function drawFinal(done) {
  const f = $('final'); f.hidden = !done; if (!done) { f.innerHTML = ''; return; }
  f.innerHTML = !signed
    ? `<h2>Усі ${total} деталей на місці. Чи можна відпливати?</h2><p style="margin-top:12px">Ще ні. ${S.sign()}</p><p class="small">Перевірок знадобилося: ${tries}.</p><button class="btn main" id="b-sign">Підписати заяву</button>`
    : `<h2>Ось як виглядає складений документ</h2><div class="docw"><p class="mark">Навчальний приклад, не для подання до суду. Справа вигадана.</p>${S.doc()}</div>
       <h2 style="margin-top:40px">Питання для обговорення</h2><ol style="margin-top:14px">${S.questions.map(q => `<li>${q}</li>`).join('')}</ol><div class="bar"><button class="btn" id="b-again">Зібрати ще раз</button></div>`;
  if ($('b-sign')) $('b-sign').onclick = () => { signed = true; drawFinal(true); f.scrollIntoView({block: 'start'}); };
  if ($('b-again')) $('b-again').onclick = () => { reset(); draw(); scrollTo(0, 0); };
}
$('facts').innerHTML = S.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('pins').innerHTML = S.slots.map(s => `<button class="pin" id="p-${s.id}" data-p="${s.id}" style="left:${s.x}%;top:${s.y}%"></button>`).join('');
$('pins').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { cur = b.dataset.p; draw(); } };
$('cards').onclick = e => { const b = e.target.closest('[data-c]'); if (b) place(+b.dataset.c, cur); };
$('cards').addEventListener('dragstart', e => { const b = e.target.closest('[data-c]'); if (b) { e.dataTransfer.setData('text/plain', b.dataset.c); e.dataTransfer.effectAllowed = 'move'; $('ship').scrollIntoView({block: 'nearest'}); } });
for (const p of document.querySelectorAll('.pin')) {
  p.ondragover = e => { e.preventDefault(); p.classList.add('over'); };
  p.ondragleave = () => p.classList.remove('over');
  p.ondrop = e => { e.preventDefault(); p.classList.remove('over'); const c = parseInt(e.dataTransfer.getData('text/plain'), 10); if (S.cards[c]) place(c, p.dataset.p); };
}
reset(); draw('Почніть із носа: до якого суду пливемо?');

/* ---------- судовий збір ---------- */
$('f-kind').innerHTML = Object.entries(FEE_KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
const years = Object.keys(PARAMS.pm);
$('f-year').innerHTML = years.filter(y => y >= 2026).map(y => `<option>${y}</option>`).join('');
$('f-claim').innerHTML = years.map(y => `<option>${y}</option>`).join('');
$('f-year').value = $('f-claim').value = PARAMS.filingYear;
const fee = () => {
  const kind = $('f-kind').value, review = kind === 'appeal' || kind === 'cass', base = $('f-base').value, who = $('f-who').value;
  const priced = kind === 'prop' || kind === 'split' || (review && base === 'prop');
  $('w-base').hidden = $('w-claim').hidden = !review; $('w-social').hidden = !review || who === 'uo'; $('w-price').hidden = !priced;
  $('l-price').textContent = review ? 'Оспорювана сума, грн' : 'Ціна позову, грн';
  const price = parseFloat($('f-price').value.replace(/[\s\u00a0]/g, '').replace(',', '.')), year = +$('f-year').value, claimYear = +$('f-claim').value;
  if (priced && !(price > 0)) { $('feeout').innerHTML = '<p>Введіть суму більшу за нуль, і розрахунок з’явиться тут.</p>'; return; }
  if (review && claimYear > year) { $('feeout').innerHTML = '<p>Скаргу не можна подати раніше за позов. Перевірте роки.</p>'; return; }
  const r = courtFee({kind, who, price, year, base, claimYear, social: $('f-social').checked, e: $('f-e').checked});
  $('feeout').innerHTML = `<div>До сплати</div><div class="sum">${uah(r.sum)}</div><ol>${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>${PARAMS.draftYears.some(y => y === year || (review && y === claimYear)) ? '<p class="warn">Прожитковий мінімум на 2027 рік узято з бюджету, ухваленого 10.12.2026. Перед сплатою звірте суму з опублікованим законом.</p>' : ''}`;
};
$('feeform').addEventListener('input', fee); $('feeform').onsubmit = e => e.preventDefault();
$('feenotes').innerHTML = [
  `Ставки: ${law('zb', 4)}. ПМ означає прожитковий мінімум для працездатних осіб на 1 січня року, в якому подають документ.`,
  `Спершу перевірте пільги: ${law('zb', 5)}. Наприклад, позивачі у справах про аліменти збір не сплачують.`,
  `Якщо в позові є майнова і немайнова вимоги, збір платять за обидві. За кожну немайнову вимогу — окремо (${law('zb', 6, 'ч. 3')}).`,
  `В апеляції та касації відсоток узято від повної ставки за позов, навіть якщо позов подавали електронно зі знижкою. Це питання варто звірити з практикою Верховного Суду.`,
  `Калькулятор не охоплює господарські й адміністративні справи та спори про честь, гідність і ділову репутацію.`
].map(x => `<li>${x}</li>`).join('');
fee();

/* ---------- спосіб захисту ---------- */
let path = [];
const tree = () => {
  let node = 'start', crumbs = [];
  for (const i of path) { const a = TREE[node].a[i]; crumbs.push(a[0]); node = a[1]; }
  const head = crumbs.length ? `<div class="path">${crumbs.map(c => `<span>${c}</span>`).join('<span aria-hidden="true">→</span>')}</div>` : '';
  const back = path.length ? '<div class="bar"><button class="btn" id="t-back">Назад</button><button class="btn" id="t-new">Спочатку</button></div>' : '';
  if (node.startsWith('R:')) {
    const r = REM[node.slice(2)];
    $('tree').innerHTML = `${head}<div class="res"><h2>${r.n}</h2><dl><dt>Норма</dt><dd>${r.l().join(', ')}</dd><dt>Як звучить вимога</dt><dd class="ask">${r.p}</dd><dt>До кого</dt><dd>${r.who}</dd><dt>Типова помилка</dt><dd>${val(r.bad)}</dd></dl></div>${back}`;
  } else $('tree').innerHTML = `${head}<h2>${TREE[node].q}</h2><div class="opts">${TREE[node].a.map((a, i) => `<button data-i="${i}">${a[0]}</button>`).join('')}</div>${back}`;
  if ($('t-back')) { $('t-back').onclick = () => { path.pop(); tree(); }; $('t-new').onclick = () => { path = []; tree(); }; }
};
$('tree').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { path.push(+b.dataset.i); tree(); } });
$('checks').innerHTML = CHECKS.map(c => `<li style="margin-bottom:10px">${c}</li>`).join('');
let dn = 0, hit = 0, picked = null;
const drill = () => {
  if (dn === DRILL.length) { $('drill').innerHTML = `<h3>Правильно ${hit} з ${DRILL.length}</h3><div class="bar"><button class="btn" id="d-new">Ще раз</button></div>`; $('d-new').onclick = () => { dn = hit = 0; drill(); }; return; }
  const d = DRILL[dn], ans = picked != null;
  $('drill').innerHTML = `<p class="small">Ситуація ${dn + 1} з ${DRILL.length}</p><p style="font-size:18px">${d.t}</p><div class="opts">${d.o.map(o => `<button data-o="${o}" ${ans ? 'disabled' : ''} class="${!ans ? '' : o === d.c ? 'ok' : o === picked ? 'bad' : ''}">${ans && o === d.c ? '✓ ' : ans && o === picked ? '✕ ' : ''}${REM[o].n}</button>`).join('')}</div>${ans ? `<p>${REM[d.c].l().join(', ')}. ${REM[d.c].who}</p><button class="btn main" id="d-next">Далі</button>` : ''}`;
  if (ans) $('d-next').onclick = () => { dn++; picked = null; drill(); };
};
$('drill').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b && picked == null) { picked = b.dataset.o; if (picked === DRILL[dn].c) hit++; drill(); } });
tree(); drill();

$('checked').textContent = `Норми звірено ${PARAMS.checked} за zakon.rada.gov.ua та LIGA360: ${PARAMS.editions}.`;
route();
}
