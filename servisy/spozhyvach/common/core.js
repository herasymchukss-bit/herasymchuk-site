/* СПІЛЬНІ ПАРАМЕТРИ Й ДОПОМІЖНІ ФУНКЦІЇ. Щороку з 1 січня: додати рік у pm, прибрати його з draft після опублікування бюджету. */
const P = {trial: false, pm: {2026: 3328, 2027: 3691}, draft: [2027], checked: '20.12.2026'};
const Z = 'https://zakon.rada.gov.ua/laws/show/';
const A = {
  cpk: [Z + '1618-15#', 'ЦПК', {28: 'n6213', 124: 'n6869', 127: 'n6882', 161: 'n7217', 170: 'n7293', 171: 'n7310', 272: 'n8101', 284: 'n8196', 444: 'n9207'}],
  ck: [Z + '435-15#', 'ЦК', {530: 'n2707', 678: 'n3334', 680: 'n3347'}],
  sp: [Z + '1023-12#', 'Закону «Про захист прав споживачів»', {8: 'n99', 9: 'n133', 10: 'n141', 12: 'n268', 13: 'n295', 17: 'n404', 22: 'n499'}],
  zv: [Z + '393/96-вр#', 'Закону «Про звернення громадян»', {5: 'n28', 20: 'n106'}],
  zb: [Z + '3674-17#', 'Закону «Про судовий збір»', {4: 'n32', 5: 'n37'}]
};
const law = (k, n, p) => `<a href="${A[k][0]}${A[k][2][n]}" target="_blank" rel="noopener">${p ? p + ' ' : ''}ст. ${n} ${A[k][1]}</a>`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = iso(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
const workday = s => { const [y, m, d] = s.split('-').map(Number), w = new Date(y, m - 1, d).getDay(); return w === 6 ? addDays(s, 2) : w === 0 ? addDays(s, 1) : s; };
const dUa = s => s.split('-').reverse().join('.');
const num = s => parseFloat(String(s || '').replace(/[\s\u00a0]/g, '').replace(',', '.')) || 0;
const money = n => n.toLocaleString('uk-UA', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' грн';
const end = s => (s || '').trim().replace(/[.\s]+$/, '') + '.';
const bare = s => end(s).slice(0, -1);
const full = s => !!String(s ?? '').trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const mailOk = s => /^\S+@\S+\.\S+$/.test((s || '').trim());
const TRIAL_LINE = 'ПРОБНА ВЕРСІЯ СЕРВІСУ. Документ створено для перевірки, не для подання.';
const AID = '0\u00a0800\u00a0213\u00a0103';
