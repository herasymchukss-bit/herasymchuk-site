/* СУДОВИЙ ЗБІР: цивільні справи, ст. 4 Закону «Про судовий збір».
   who: 'fo' фізична особа, 'fop' ФОП, 'uo' юридична особа
   Мова — за <html lang>: 'en' дає англійські підписи й кроки (сторінка /en/tools/court-fee-calculator/), інакше українська. */
const FEE_EN = typeof document !== 'undefined' && document.documentElement.lang === 'en';
const r2 = x => Math.round((x + 1e-9) * 100) / 100;
const feeNum = x => String(x).replace('.', FEE_EN ? '.' : ',');
const feeUah = n => FEE_EN ? 'UAH ' + n.toLocaleString('en-US', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) : uah(n);
const FEE_KINDS = FEE_EN ? {
  prop:   'Property claim (claim for money or property)',
  nonprop:'Non-property claim (one demand)',
  divorce:'Divorce claim',
  split:  'Division of property on divorce',
  motion: 'Application to secure a claim or evidence, to review a default judgment, or in special (non-contentious) proceedings',
  order:  'Application for a court order (summary procedure)',
  cancel: 'Application to cancel a court order',
  appeal: 'Appeal against a judgment',
  cass:   'Cassation appeal against a judgment',
  ruling: 'Appeal or cassation appeal against a procedural ruling'
} : {
  prop:   'Позов майнового характеру',
  nonprop:'Позов немайнового характеру (одна вимога)',
  divorce:'Позов про розірвання шлюбу',
  split:  'Позов про поділ майна при розірванні шлюбу',
  motion: 'Заява про забезпечення позову чи доказів, про перегляд заочного рішення, в окремому провадженні',
  order:  'Заява про видачу судового наказу',
  cancel: 'Заява про скасування судового наказу',
  appeal: 'Апеляційна скарга на рішення',
  cass:   'Касаційна скарга на рішення',
  ruling: 'Апеляційна чи касаційна скарга на ухвалу'
};
const FEE_T = FEE_EN ? {
  pct: (p, price, raw) => `${feeNum(p)}% of ${feeUah(price)} = ${feeUah(raw)}`,
  lim: (lo, hi, pm) => `Limits: at least ${feeNum(lo)} SM (${feeUah(r2(lo * pm))}), at most ${hi} SM (${feeUah(hi * pm)})`,
  low: 'Below the minimum, so the minimum applies',
  high: 'Above the maximum, so the maximum applies',
  ok: 'Within the limits',
  fix: (k, pm) => `${feeNum(k)} SM × ${feeUah(pm)} = ${feeUah(r2(k * pm))}`,
  pm: (y, pm) => `Subsistence minimum (SM) for able-bodied persons on 1 January ${y}: ${feeUah(pm)}`,
  base: (y, pm) => `Rate for the claim filed in ${y} (SM ${feeUah(pm)}):`,
  mult: (k, base, sum) => `${k * 100}% of ${feeUah(base)} = ${feeUah(sum)}`,
  cap: (cap, sum) => `Upper limit for individuals and sole proprietors: ${cap} SM = ${feeUah(sum)}`,
  nocap: (cap, v) => `Upper limit of ${cap} SM (${feeUah(v)}) not reached`,
  e: (sum, x) => `Filed through Electronic Court: ${feeUah(sum)} × 0.8 = ${feeUah(x)}`
} : {
  pct: (p, price, raw) => `${feeNum(p)} % від ${feeUah(price)} = ${feeUah(raw)}`,
  lim: (lo, hi, pm) => `Межі: не менше ${feeNum(lo)} ПМ (${feeUah(r2(lo * pm))}), не більше ${hi} ПМ (${feeUah(hi * pm)})`,
  low: 'Сума нижча за мінімум, тому береться мінімум',
  high: 'Сума вища за максимум, тому береться максимум',
  ok: 'Сума в межах',
  fix: (k, pm) => `${feeNum(k)} ПМ × ${feeUah(pm)} = ${feeUah(r2(k * pm))}`,
  pm: (y, pm) => `Прожитковий мінімум для працездатних осіб на 1 січня ${y} року: ${feeUah(pm)}`,
  base: (y, pm) => `Ставка за позов, поданий ${y} року (ПМ ${feeUah(pm)}):`,
  mult: (k, base, sum) => `${k * 100} % від ${feeUah(base)} = ${feeUah(sum)}`,
  cap: (cap, sum) => `Верхня межа для фізичної особи та ФОП: ${cap} ПМ = ${feeUah(sum)}`,
  nocap: (cap, v) => `Верхньої межі ${cap} ПМ (${feeUah(v)}) не досягнуто`,
  e: (sum, x) => `Подання через електронний суд: ${feeUah(sum)} × 0,8 = ${feeUah(x)}`
};
function claimRate(kind, who, price, pm, s) {
  const pct = (p, lo, hi) => {
    const raw = r2(price * p / 100);
    s.push(FEE_T.pct(p, price, raw));
    s.push(FEE_T.lim(lo, hi, pm));
    if (raw < lo * pm) { s.push(FEE_T.low); return r2(lo * pm); }
    if (raw > hi * pm) { s.push(FEE_T.high); return hi * pm; }
    s.push(FEE_T.ok); return raw;
  };
  const fix = k => { s.push(FEE_T.fix(k, pm)); return r2(k * pm); };
  switch (kind) {
    case 'prop':    return who === 'uo' ? pct(1.5, 1, 350) : pct(1, 0.4, 5);
    case 'nonprop': return fix(who === 'fo' ? 0.4 : 1);
    case 'divorce': return fix(0.4);
    case 'split':   return pct(1, 0.4, 3);
    case 'motion':  return fix(who === 'fo' ? 0.2 : 0.5);
    case 'order':   return fix(0.1);
    case 'cancel':  return fix(0.05);
    case 'ruling':  return fix(who === 'fo' ? 0.2 : 1);
  }
}
function courtFee(o) {
  const s = [], pm = PARAMS.pm[o.year]; let sum;
  s.push(FEE_T.pm(o.year, pm));
  if (o.kind === 'appeal' || o.kind === 'cass') {
    const k = o.kind === 'appeal' ? 1.5 : 2, cap = o.kind === 'appeal' ? (o.social ? 3 : 8) : (o.social ? 5 : 10);
    s.push(FEE_T.base(o.claimYear, PARAMS.pm[o.claimYear]));
    const base = claimRate(o.base, o.who, o.price, PARAMS.pm[o.claimYear], s);
    sum = r2(base * k); s.push(FEE_T.mult(k, base, sum));
    if (o.who !== 'uo' && (o.base !== 'nonprop' || o.social)) {
      if (sum > cap * pm) { sum = cap * pm; s.push(FEE_T.cap(cap, sum)); }
      else s.push(FEE_T.nocap(cap, cap * pm));
    }
  } else sum = claimRate(o.kind, o.who, o.price, pm, s);
  if (o.e) { const x = r2(sum * 0.8); s.push(FEE_T.e(sum, x)); sum = x; }
  return {sum, steps: s};
}
