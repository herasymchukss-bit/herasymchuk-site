/* Рушій опитувальника. Сам сервіс описано в service.js (об'єкт SVC). Нічого не надсилає і не зберігає. */
let D, U;
{
const $ = i => document.getElementById(i);
let step = 0, done = false, R = null, conds = [];
const start = () => { D = {date: today, ...JSON.parse(JSON.stringify(SVC.empty || {}))}; };
U = {
  inp: (k, q, o = {}) => `<label class="f"><span class="q">${q}</span>${o.h ? `<span class="h">${o.h}</span>` : ''}<input id="${k}" name="${k}" type="${o.t || 'text'}" ${o.m ? `inputmode="${o.m}"` : ''} ${o.x ? `max="${o.x}"` : ''} autocomplete="off" value="${esc(D[k] ?? '')}"></label>`,
  area: (k, q, h) => `<label class="f"><span class="q">${q}</span>${h ? `<span class="h">${h}</span>` : ''}<textarea id="${k}" name="${k}" maxlength="900">${esc(D[k] ?? '')}</textarea></label>`,
  rad: (k, q, a, h) => `<fieldset id="${k}" tabindex="-1"><legend>${q}</legend>${h ? `<p class="h">${h}</p>` : ''}${a.map(([v, t]) => `<label class="o"><input type="radio" name="${k}" value="${v}" ${D[k] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`,
  chk: (k, t) => `<label class="o"><input type="checkbox" name="${k}" ${D[k] ? 'checked' : ''}><span>${t}</span></label>`,
  set: (id, q, inner, h) => `<fieldset id="${id}" tabindex="-1"><legend>${q}</legend>${h ? `<p class="h">${h}</p>` : ''}${inner}</fieldset>`,
  when: (f, html) => `<div data-w="${conds.push([f]) - 1}">${html}</div>`,
  live: f => `<div data-w="${conds.push([() => true, f]) - 1}" aria-live="polite"></div>`,
  two: html => `<div class="two">${html}</div>`,
  stop: (t, p) => `<div class="stop"><h2>${t}</h2><p>${p}</p></div>`
};
const sync = () => document.querySelectorAll('#f [data-w]').forEach(e => { const [f, h] = conds[e.dataset.w]; e.hidden = !f(); if (h) e.innerHTML = h() || ''; });
const missing = i => SVC.steps[i].need().filter(Boolean).filter(([k, ok]) => ok === undefined ? !full(D[k]) : !ok);
const check = () => {
  document.querySelectorAll('.bad').forEach(e => e.classList.remove('bad'));
  const bad = missing(step);
  $('err').textContent = !bad.length ? '' : bad[0][2] || (bad.length > 1 ? `Заповніть ще ${bad.length} ${bad.length < 5 ? 'поля' : 'полів'}, вони виділені.` : 'Заповніть виділене поле.');
  bad.forEach(([k]) => $(k) && $(k).classList.add('bad'));
  if (bad.length && $(bad[0][0])) $(bad[0][0]).focus();
  return !bad.length;
};
const show = top => {
  $('steps').innerHTML = SVC.steps.map((s, i) => `<li class="${done || i < step ? 'ok' : i === step ? 'on' : ''}" ${i === step && !done ? 'aria-current="step"' : ''}>${s.n}</li>`).join('');
  $('f').hidden = done; $('out').hidden = !done; $('err').textContent = '';
  if (!done) { conds = []; $('f').innerHTML = `<h2>${SVC.steps[step].t || SVC.steps[step].n}</h2>` + SVC.steps[step].v(); sync(); }
  $('nav').innerHTML = (step || done ? '<button type="button" class="btn" data-n="b">Назад</button>' : '') + (done ? '' : `<button type="button" class="btn main" data-n="f">${step === SVC.steps.length - 1 ? SVC.finish : 'Далі'}</button>`) + '<button type="button" class="btn link" data-n="x">Стерти все</button>' + (P.trial && !done ? '<button type="button" class="btn link" data-n="d">Заповнити вигаданими даними</button>' : '');
  if (top) { const h = (done ? $('out') : $('f')).querySelector('h2'); $('steps').scrollIntoView({block: 'start'}); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); } }
};
const blocks = d => (P.trial ? [{t: TRIAL_LINE, a: 'c', b: 1}] : []).concat(d.blocks);
const result = () => {
  R = SVC.result();
  $('out').innerHTML = `<h2>${R.title}</h2><p>${R.intro}</p><p id="saved" role="status"></p>` + R.docs.map((d, i) => `<h3>${d.t}</h3>${d.note ? `<p>${d.note}</p>` : ''}<div class="bar"><button type="button" class="btn main" data-save="${i}">Завантажити Word</button><button type="button" class="btn" data-copy="${i}">Скопіювати текст</button></div>
    <div class="paper">${blocks(d).map(b => `<p class="${b.a || ''}${b.pb ? ' pb' : ''}">${b.h ? `<b>${esc(b.h)}</b> ` : ''}${b.b ? `<b>${esc(b.t)}</b>` : esc(b.t)}</p>`).join('')}</div>`).join('') +
    `<h2>Що додати</h2><p class="h">Сюди нічого завантажувати не треба. Зберіть документи самі й позначте готове.</p><ul class="box">${R.att.map((a, i) => `<li><label class="o"><input type="checkbox" id="at${i}"><span>${esc(a[0].toUpperCase() + a.slice(1))}</span></label></li>`).join('')}</ul>
    <h2>Що далі</h2><ol>${R.next.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ol>${R.warn ? `<p class="warn">${R.warn}</p>` : ''}`;
};
const save = async i => {
  const d = R.docs[i], b = makeDocx(blocks(d)), s = $('saved'), name = d.file + (P.trial ? ' проба' : '') + '.docx';
  try {
    const c = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (c) await c.save({filename: name, data: b});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    s.textContent = 'Файл збережено на вашому пристрої. На чужому комп’ютері видаліть його після друку.';
  } catch { s.textContent = 'Файл не зберігся. Спробуйте ще раз або скопіюйте текст.'; }
};
$('f').addEventListener('input', e => { const t = e.target; t.classList.remove('bad'); if (t.name) D[t.name] = t.type === 'checkbox' ? t.checked : t.value; const fs = t.closest('fieldset'); if (fs) fs.classList.remove('bad'); sync(); });
$('f').addEventListener('submit', e => e.preventDefault());
let sure = false;
$('nav').addEventListener('click', e => {
  const n = e.target.dataset.n; if (!n) return;
  if (n === 'x' && !sure) { sure = true; e.target.textContent = 'Точно стерти?'; setTimeout(() => { sure = false; if (e.target.isConnected) e.target.textContent = 'Стерти все'; }, 4000); return; }
  if (n === 'x') { start(); step = 0; done = false; R = null; $('out').innerHTML = ''; sure = false; }
  if (n === 'd') { start(); Object.assign(D, SVC.demo()); step = SVC.steps.length - 1; }
  if (n === 'b') { if (done) done = false; else step--; }
  if (n === 'f') {
    if (!check()) return;
    if (SVC.steps[step].stop && SVC.steps[step].stop()) { const s = document.querySelector('#f .stop'); if (s) s.scrollIntoView({block: 'center'}); return; }
    if (step === SVC.steps.length - 1) {
      for (let i = 0; i < SVC.steps.length; i++) if (missing(i).length || (SVC.steps[i].stop && SVC.steps[i].stop())) { step = i; show(true); check(); return; }
      done = true; result();
    } else step++;
  }
  show(true);
});
$('out').addEventListener('click', e => {
  const {save: s, copy: c} = e.target.dataset;
  if (s) save(+s);
  if (c) navigator.clipboard.writeText(blocks(R.docs[c]).map(b => (b.h ? b.h + ' ' : '') + b.t).join('\n\n')).then(() => $('saved').textContent = 'Текст скопійовано.', () => $('saved').textContent = 'Не вдалося скопіювати. Виділіть текст вручну.');
});
$('trial').hidden = !P.trial; $('chk').textContent = `Норми звірено ${P.checked} за zakon.rada.gov.ua: ${SVC.ed}.`;
start(); show();
}
