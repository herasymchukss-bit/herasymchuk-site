/* СУДОВИЙ ЗБІР: цивільні справи, ст. 4 Закону «Про судовий збір».
   who: 'fo' фізична особа, 'fop' ФОП, 'uo' юридична особа */
const r2 = x => Math.round((x + 1e-9) * 100) / 100;
const FEE_KINDS = {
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
function claimRate(kind, who, price, pm, s) {
  const pct = (p, lo, hi) => {
    const raw = r2(price * p / 100);
    s.push(`${String(p).replace('.', ',')} % від ${uah(price)} = ${uah(raw)}`);
    s.push(`Межі: не менше ${String(lo).replace('.', ',')} ПМ (${uah(r2(lo * pm))}), не більше ${hi} ПМ (${uah(hi * pm)})`);
    if (raw < lo * pm) { s.push('Сума нижча за мінімум, тому береться мінімум'); return r2(lo * pm); }
    if (raw > hi * pm) { s.push('Сума вища за максимум, тому береться максимум'); return hi * pm; }
    s.push('Сума в межах'); return raw;
  };
  const fix = k => { s.push(`${String(k).replace('.', ',')} ПМ × ${uah(pm)} = ${uah(r2(k * pm))}`); return r2(k * pm); };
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
  s.push(`Прожитковий мінімум для працездатних осіб на 1 січня ${o.year} року: ${uah(pm)}`);
  if (o.kind === 'appeal' || o.kind === 'cass') {
    const k = o.kind === 'appeal' ? 1.5 : 2, cap = o.kind === 'appeal' ? (o.social ? 3 : 8) : (o.social ? 5 : 10);
    s.push(`Ставка за позов, поданий ${o.claimYear} року (ПМ ${uah(PARAMS.pm[o.claimYear])}):`);
    const base = claimRate(o.base, o.who, o.price, PARAMS.pm[o.claimYear], s);
    sum = r2(base * k); s.push(`${k * 100} % від ${uah(base)} = ${uah(sum)}`);
    if (o.who !== 'uo' && (o.base !== 'nonprop' || o.social)) {
      if (sum > cap * pm) { sum = cap * pm; s.push(`Верхня межа для фізичної особи та ФОП: ${cap} ПМ = ${uah(sum)}`); }
      else s.push(`Верхньої межі ${cap} ПМ (${uah(cap * pm)}) не досягнуто`);
    }
  } else sum = claimRate(o.kind, o.who, o.price, pm, s);
  if (o.e) { const x = r2(sum * 0.8); s.push(`Подання через електронний суд: ${uah(sum)} × 0,8 = ${uah(x)}`); sum = x; }
  return {sum, steps: s};
}
