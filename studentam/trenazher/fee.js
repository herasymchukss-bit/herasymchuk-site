/* СУДОВИЙ ЗБІР: цивільні справи, ст. 4 Закону «Про судовий збір» (ред. 15.11.2026, звірено 20.12.2026).
   who: 'fo' фізична особа, 'fop' ФОП, 'uo' юридична особа
   Мова — за <html lang>: 'en' дає англійські підписи й кроки (сторінка /en/tools/court-fee-calculator/), інакше українська.
   20.12.2026: додано честь і гідність, обмеження виїзду, нововиявлені обставини, апеляцію на судовий наказ, позов із кількома вимогами (multiFee) і пільги (FEE_FREE). */
const FEE_EN = typeof document !== 'undefined' && document.documentElement.lang === 'en';
const r2 = x => Math.round((x + 1e-9) * 100) / 100;
const feeNum = x => String(x).replace('.', FEE_EN ? '.' : ',');
const feeUah = n => FEE_EN ? 'UAH ' + n.toLocaleString('en-US', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) : uah(n);
const ZB_LAW = 'https://zakon.rada.gov.ua/laws/show/3674-17#';
const FEE_KINDS = FEE_EN ? {
  prop:   'Property claim (claim for money or property)',
  nonprop:'Non-property claim (one demand)',
  divorce:'Divorce claim',
  split:  'Division of property on divorce',
  honor:  'Claim to protect honour, dignity or business reputation (non-property demand)',
  moral:  'Claim for moral damage in an honour, dignity or reputation case',
  motion: 'Application to secure a claim or evidence, to review a default judgment, to explain a judgment, or in special (non-contentious) proceedings',
  order:  'Application for a court order (summary procedure)',
  cancel: 'Application to cancel a court order',
  travel: 'Application to lift a temporary ban on travel abroad',
  appeal: 'Appeal against a judgment (also joining an appeal)',
  cass:   'Cassation appeal against a judgment (also joining a cassation appeal)',
  newly:  'Application for review on newly discovered circumstances',
  oappeal:'Appeal against a court order',
  ruling: 'Appeal or cassation appeal against a procedural ruling'
} : {
  prop:   'Позов майнового характеру',
  nonprop:'Позов немайнового характеру (одна вимога)',
  divorce:'Позов про розірвання шлюбу',
  split:  'Позов про поділ майна при розірванні шлюбу',
  honor:  'Позов про захист честі, гідності, ділової репутації (немайнова вимога)',
  moral:  'Позов про відшкодування моральної шкоди у спорі про честь, гідність, репутацію',
  motion: 'Заява про забезпечення позову чи доказів, перегляд заочного рішення, роз\u2019яснення рішення, в окремому провадженні',
  order:  'Заява про видачу судового наказу',
  cancel: 'Заява про скасування судового наказу',
  travel: 'Заява про скасування тимчасового обмеження у праві виїзду за кордон',
  appeal: 'Апеляційна скарга на рішення (також заява про приєднання)',
  cass:   'Касаційна скарга на рішення (також заява про приєднання)',
  newly:  'Заява про перегляд рішення за нововиявленими обставинами',
  oappeal:'Апеляційна скарга на судовий наказ',
  ruling: 'Апеляційна чи касаційна скарга на ухвалу'
};
const FEE_T = FEE_EN ? {
  pct: (p, price, raw) => `${feeNum(p)}% of ${feeUah(price)} = ${feeUah(raw)}`,
  lim: (lo, hi, pm) => `Limits: at least ${feeNum(lo)} SM (${feeUah(r2(lo * pm))}), at most ${hi} SM (${feeUah(hi * pm)})`,
  limLo: (lo, pm) => `Limit: at least ${feeNum(lo)} SM (${feeUah(r2(lo * pm))}); the law sets no maximum`,
  low: 'Below the minimum, so the minimum applies',
  high: 'Above the maximum, so the maximum applies',
  ok: 'Within the limits',
  fix: (k, pm) => `${feeNum(k)} SM × ${feeUah(pm)} = ${feeUah(r2(k * pm))}`,
  pm: (y, pm) => `Subsistence minimum (SM) for able-bodied persons on 1 January ${y}: ${feeUah(pm)}`,
  base: (y, pm) => `Rate for the claim filed in ${y} (SM ${feeUah(pm)}):`,
  baseOrder: (y, pm) => `Rate for the court order application filed in ${y} (SM ${feeUah(pm)}):`,
  mult: (k, base, sum) => `${k * 100}% of ${feeUah(base)} = ${feeUah(sum)}`,
  cap: (cap, sum) => `Upper limit for individuals and sole proprietors: ${cap} SM = ${feeUah(sum)}`,
  nocap: (cap, v) => `Upper limit of ${cap} SM (${feeUah(v)}) not reached`,
  e: (sum, x) => `Filed through Electronic Court: ${feeUah(sum)} × 0.8 = ${feeUah(x)}`,
  /* позов із кількома вимогами */
  pSum: (list, tot) => `Property demands are added into one claim value (Art. 176(1)(10) CPC): ${list} = ${feeUah(tot)}`,
  pOne: tot => `Claim value of the property demands: ${feeUah(tot)}`,
  pRate: 'Rate for the property part:',
  splitD: 'Division of property together with divorce: a separate rate (Art. 6(3) of the Law “On Court Fee”):',
  splitP: 'Division of property without a divorce demand is an ordinary property demand; it is added to the claim value.',
  div: 'Divorce:',
  non: (name, n, rate, sum) => `Non-property demand “${name}”: ${n} × ${feeUah(rate)} = ${feeUah(sum)}`,
  nonOne: (name, rate) => `Non-property demand “${name}”: ${feeUah(rate)}`,
  nonWhy: 'Each non-property demand is paid separately, even if the demands are related (Art. 6(3) of the Law).',
  defs: 'For several defendants the non-property rate is paid for each defendant (Joint Chamber of the Civil Cassation Court, case 758/5118/21, 18.09.2023).',
  plts: 'With several claimants, each claimant pays the non-property rate (Art. 6(7) of the Law).',
  free: (name, why) => `“${name}”: no fee for the claimant (${why})`,
  total: (list, sum) => `Total: ${list} = ${feeUah(sum)}`,
  credit: (sum, c, x) => `Fee already paid is credited: ${feeUah(sum)} − ${feeUah(c)} = ${feeUah(x)}`,
  creditWhy: 'Credit: a fee for securing the claim or evidence paid before the claim (Art. 136(4) CPC); a fee for a court order application when the claim follows (Art. 164(2) CPC).',
  rv: (k, base, sum) => `Appeal or cassation: ${k * 100}% of the claim rate ${feeUah(base)} = ${feeUah(sum)}`,
  rvNone: 'No demand is marked as appealed.',
  rvCapP: (cap, a, b) => `Upper limit for the property part (individual or sole proprietor): ${cap} SM = ${feeUah(b)}; property part ${feeUah(a)}`,
  rvCapS: (cap, a, b) => `Social, labour, family or housing dispute: at most ${cap} SM = ${feeUah(b)}; amount ${feeUah(a)}`,
  zero: 'No fee to pay.',
  ex: why => `Exemption: ${why}. Court fee: UAH 0.`
} : {
  pct: (p, price, raw) => `${feeNum(p)} % від ${feeUah(price)} = ${feeUah(raw)}`,
  lim: (lo, hi, pm) => `Межі: не менше ${feeNum(lo)} ПМ (${feeUah(r2(lo * pm))}), не більше ${hi} ПМ (${feeUah(hi * pm)})`,
  limLo: (lo, pm) => `Межа: не менше ${feeNum(lo)} ПМ (${feeUah(r2(lo * pm))}); верхньої межі закон не встановлює`,
  low: 'Сума нижча за мінімум, тому береться мінімум',
  high: 'Сума вища за максимум, тому береться максимум',
  ok: 'Сума в межах',
  fix: (k, pm) => `${feeNum(k)} ПМ × ${feeUah(pm)} = ${feeUah(r2(k * pm))}`,
  pm: (y, pm) => `Прожитковий мінімум для працездатних осіб на 1 січня ${y} року: ${feeUah(pm)}`,
  base: (y, pm) => `Ставка за позов, поданий ${y} року (ПМ ${feeUah(pm)}):`,
  baseOrder: (y, pm) => `Ставка за заяву про видачу судового наказу, подану ${y} року (ПМ ${feeUah(pm)}):`,
  mult: (k, base, sum) => `${k * 100} % від ${feeUah(base)} = ${feeUah(sum)}`,
  cap: (cap, sum) => `Верхня межа для фізичної особи та ФОП: ${cap} ПМ = ${feeUah(sum)}`,
  nocap: (cap, v) => `Верхньої межі ${cap} ПМ (${feeUah(v)}) не досягнуто`,
  e: (sum, x) => `Подання через електронний суд: ${feeUah(sum)} × 0,8 = ${feeUah(x)}`,
  pSum: (list, tot) => `Майнові вимоги додаються в одну ціну позову (п. 10 ч. 1 ст. 176 ЦПК): ${list} = ${feeUah(tot)}`,
  pOne: tot => `Ціна позову за майновою вимогою: ${feeUah(tot)}`,
  pRate: 'Ставка за майнову частину:',
  splitD: 'Поділ майна разом із розірванням шлюбу — окрема ставка (ч. 3 ст. 6 Закону «Про судовий збір»):',
  splitP: 'Поділ майна без вимоги про розірвання шлюбу — звичайна майнова вимога, її додано до ціни позову.',
  div: 'Розірвання шлюбу:',
  non: (name, n, rate, sum) => `Немайнова вимога «${name}»: ${n} × ${feeUah(rate)} = ${feeUah(sum)}`,
  nonOne: (name, rate) => `Немайнова вимога «${name}»: ${feeUah(rate)}`,
  nonWhy: 'За кожну немайнову вимогу збір сплачують окремо, навіть якщо вимоги пов\u2019язані між собою (ч. 3 ст. 6 Закону; п. 13 постанови Пленуму ВССУ № 10 від 17.10.2014).',
  defs: 'Якщо відповідачів кілька, немайнову ставку сплачують щодо кожного з них (ОП КЦС ВС, справа 758/5118/21, 18.09.2023).',
  plts: 'Якщо позивачів кілька, кожен сплачує немайнову ставку (ч. 7 ст. 6 Закону).',
  free: (name, why) => `«${name}»: позивач збір не сплачує (${why})`,
  total: (list, sum) => `Разом: ${list} = ${feeUah(sum)}`,
  credit: (sum, c, x) => `Зараховано раніше сплачений збір: ${feeUah(sum)} − ${feeUah(c)} = ${feeUah(x)}`,
  creditWhy: 'Зарахування: збір за забезпечення позову чи доказів, поданого до позову (ч. 4 ст. 136 ЦПК); збір за заяву про видачу судового наказу, якщо потім подаєте позов (ч. 2 ст. 164 ЦПК).',
  rv: (k, base, sum) => `Апеляція чи касація: ${k * 100} % від ставки за позов ${feeUah(base)} = ${feeUah(sum)}`,
  rvNone: 'Жодну вимогу не позначено як оскаржувану.',
  rvCapP: (cap, a, b) => `Верхня межа для майнової частини (фізична особа, ФОП): ${cap} ПМ = ${feeUah(b)}; майнова частина ${feeUah(a)}`,
  rvCapS: (cap, a, b) => `Спір про соціальні, трудові, сімейні, житлові права: не більше ${cap} ПМ = ${feeUah(b)}; сума ${feeUah(a)}`,
  zero: 'Сплачувати нічого.',
  ex: why => `Пільга: ${why}. Судовий збір: 0 грн.`
};
function claimRate(kind, who, price, pm, s) {
  const pct = (p, lo, hi) => {
    const raw = r2(price * p / 100);
    s.push(FEE_T.pct(p, price, raw));
    if (hi == null) { s.push(FEE_T.limLo(lo, pm)); if (raw < lo * pm) { s.push(FEE_T.low); return r2(lo * pm); } s.push(FEE_T.ok); return raw; }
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
    case 'honor':   return fix(0.4);
    case 'moral':   return pct(1.5, 1, null);
    case 'motion':  return fix(who === 'fo' ? 0.2 : 0.5);
    case 'order':   return fix(0.1);
    case 'cancel':  return fix(0.05);
    case 'travel':  return fix(0.2);
    case 'ruling':  return fix(who === 'fo' ? 0.2 : 1);
  }
}
/* Один документ. Апеляція, касація і нововиявлені обставини — від ставки за позов (повної, без 0,8) за ПМ року позову; 0,8 — лише якщо саму скаргу подано електронно
   (КАС ВС, справа 160/19149/23, 02.07.2024). Межі 8/10 ПМ — для фізичних осіб і ФОП за майновими позовами, 3/5 ПМ — у соціальних спорах. */
function courtFee(o) {
  const s = [], pm = PARAMS.pm[o.year]; let sum;
  s.push(FEE_T.pm(o.year, pm));
  if (o.kind === 'appeal' || o.kind === 'cass' || o.kind === 'newly') {
    const k = o.kind === 'cass' ? 2 : 1.5, cap = o.kind === 'cass' ? (o.social ? 5 : 10) : (o.social ? 3 : 8);
    s.push(FEE_T.base(o.claimYear, PARAMS.pm[o.claimYear]));
    const base = claimRate(o.base, o.who, o.price, PARAMS.pm[o.claimYear], s);
    sum = r2(base * k); s.push(FEE_T.mult(k, base, sum));
    if (o.who !== 'uo' && (o.base !== 'nonprop' || o.social)) {
      if (sum > cap * pm) { sum = cap * pm; s.push(FEE_T.cap(cap, sum)); }
      else s.push(FEE_T.nocap(cap, cap * pm));
    }
  } else if (o.kind === 'oappeal') {
    s.push(FEE_T.baseOrder(o.claimYear, PARAMS.pm[o.claimYear]));
    const base = claimRate('order', o.who, 0, PARAMS.pm[o.claimYear], s);
    sum = r2(base * 1.5); s.push(FEE_T.mult(1.5, base, sum));
  } else sum = claimRate(o.kind, o.who, o.price, pm, s);
  if (o.e) { const x = r2(sum * 0.8); s.push(FEE_T.e(sum, x)); sum = x; }
  return {sum, steps: s};
}

/* ПІЛЬГИ. a: якір на zakon.rada.gov.ua; cat: true — пільга за категорією особи (діє і для заяв про забезпечення, скарг на ухвали — п. 6 постанови Пленуму ВССУ № 10 від 17.10.2014).
   Перелік не вичерпний: див. ст. 5 і ч. 2 ст. 3 Закону та спеціальні закони. */
const FEE_FREE = FEE_EN ? [
  ['disab', 'Person with a group I or II disability; legal representative of a child with a disability or of an incapacitated person with a disability', 'Art. 5(1)(9) of the Law', ZB_LAW + 'n37', true],
  ['ubd', 'Combatant (UBD), Hero of Ukraine, injured participant of the Revolution of Dignity, in a case about violation of their rights', 'Art. 5(1)(13) of the Law; the court looks at the subject and grounds of the claim (Grand Chamber, case 545/1149/17, 12.02.2020)', ZB_LAW + 'n37'],
  ['vet', 'War veteran or family member of a fallen veteran or defender, on social protection issues', 'Art. 22(2) of the Law “On the Status of War Veterans”', 'https://zakon.rada.gov.ua/laws/show/3551-12#n512'],
  ['mil', 'Serviceman or reservist, in a case connected with military duty', 'Art. 5(1)(12) of the Law', ZB_LAW + 'n37'],
  ['cons', 'Consumer, in a claim about violation of consumer rights', 'Art. 22(3) of the Consumer Protection Law; also for appeal and cassation (Grand Chamber, case 761/24881/16-ц, 21.03.2018)', 'https://zakon.rada.gov.ua/laws/show/1023-12#n502'],
  ['child', 'Application or appeal to protect the rights of a minor', 'Art. 3(2)(12) of the Law: the fee is not charged', ZB_LAW + 'n11'],
  ['alim', 'Child support: claim, increase, indexation, penalty; court order for child support', 'Art. 5(1)(3) of the Law', ZB_LAW + 'n37'],
  ['wage', 'Unpaid wages or reinstatement at work', 'Art. 5(1)(1) of the Law', ZB_LAW + 'n37'],
  ['health', 'Compensation for injury, other harm to health or death', 'Art. 5(1)(2) of the Law', ZB_LAW + 'n37'],
  ['crime', 'Compensation for material damage caused by a criminal offence', 'Art. 5(1)(6) of the Law', ZB_LAW + 'n37'],
  ['state', 'Damage caused by unlawful acts of public authorities, investigators, prosecutors or courts', 'Art. 3(2)(11) of the Law: the fee is not charged', ZB_LAW + 'n11'],
  ['war', 'Establishing a fact connected with the armed aggression; claim against the Russian Federation for damage', 'Art. 5(1)(21) and (22) of the Law', ZB_LAW + 'n37'],
  ['chern', 'Chornobyl disaster victim of category 1 or 2 (claimant)', 'Art. 5(1)(10) of the Law', ZB_LAW + 'n37', true]
] : [
  ['disab', 'Особа з інвалідністю I чи II групи; законний представник дитини з інвалідністю або недієздатної особи з інвалідністю', 'п. 9 ч. 1 ст. 5 Закону', ZB_LAW + 'n37', true],
  ['ubd', 'Учасник бойових дій, Герой України, постраждалий учасник Революції Гідності — у справі про порушення їхніх прав', 'п. 13 ч. 1 ст. 5 Закону; суд оцінює предмет і підстави позову (ВП ВС, справа 545/1149/17, 12.02.2020)', ZB_LAW + 'n37'],
  ['vet', 'Ветеран війни, член сім\u2019ї загиблого ветерана чи Захисника — у питаннях соціального захисту', 'ч. 2 ст. 22 Закону «Про статус ветеранів війни, гарантії їх соціального захисту»', 'https://zakon.rada.gov.ua/laws/show/3551-12#n512'],
  ['mil', 'Військовослужбовець, військовозобов\u2019язаний, резервіст — у справі, пов\u2019язаній з виконанням військового обов\u2019язку', 'п. 12 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['cons', 'Споживач — позов, пов\u2019язаний з порушенням прав споживача', 'ч. 3 ст. 22 Закону «Про захист прав споживачів»; також апеляція й касація (ВП ВС, справа 761/24881/16-ц, 21.03.2018)', 'https://zakon.rada.gov.ua/laws/show/1023-12#n502'],
  ['child', 'Заява чи скарга про захист прав малолітніх або неповнолітніх', 'п. 12 ч. 2 ст. 3 Закону: збір не справляється', ZB_LAW + 'n11'],
  ['alim', 'Аліменти: стягнення, збільшення, індексація, неустойка; судовий наказ про аліменти', 'п. 3 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['wage', 'Стягнення заробітної плати або поновлення на роботі', 'п. 1 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['health', 'Шкода від каліцтва, іншого ушкодження здоров\u2019я або смерті', 'п. 2 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['crime', 'Матеріальні збитки від кримінального правопорушення', 'п. 6 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['state', 'Шкода від незаконних рішень, дій чи бездіяльності органу влади, слідства, прокуратури або суду', 'п. 11 ч. 2 ст. 3 Закону: збір не справляється', ZB_LAW + 'n11'],
  ['war', 'Встановлення факту у зв\u2019язку зі збройною агресією; позов до РФ про відшкодування шкоди', 'пп. 21, 22 ч. 1 ст. 5 Закону', ZB_LAW + 'n37'],
  ['chern', 'Постраждалий від Чорнобильської катастрофи 1 або 2 категорії (позивач)', 'п. 10 ч. 1 ст. 5 Закону', ZB_LAW + 'n37', true]
];

/* ПОЗОВ ІЗ КІЛЬКОМА ВИМОГАМИ. g: 'p' майнова (додається до ціни позову), 'n' немайнова (окремо кожна), 'd' розірвання шлюбу, 's' поділ майна подружжя, 'f' позивач звільнений.
   Джерела: ст. 176 ЦПК; ч. 3, 7 ст. 6 Закону; пп. 12, 13, 15, 16 постанови Пленуму ВССУ № 10 від 17.10.2014; практика ВС — у підказках. */
const FEE_ITEMS = FEE_EN ? {
  money:  ['p', 'Recovery of money: debt, losses, penalty, 3% per year, inflation losses', 'Art. 176(1)(1) CPC'],
  moral:  ['p', 'Moral damage (an amount of money)', 'a money demand is a property demand (Civil Cassation Court, case 523/4124/21, 07.02.2022)'],
  own:    ['p', 'Recognition of ownership or recovery of property (vindication)', 'value of the property: Art. 176(1)(2) CPC; Grand Chamber, case 910/13737/19, 25.08.2020'],
  invRest:['p', 'Invalidating a contract and returning the property', 'one property demand at the value of the property: paras 15–16 of Plenum resolution No. 10 of 17.10.2014; Commercial Cassation Court, case 910/2675/21, 12.08.2021'],
  lease:  ['p', 'Termination of a lease (hire) contract', 'value: rent for the remaining term, at most for 3 years (Art. 176(1)(8) CPC)'],
  inv:    ['n', 'Invalidating a contract without returning property', 'non-property: para 15 of Plenum resolution No. 10 of 17.10.2014'],
  reg:    ['n', 'Cancelling a state registration, terminating a property right', 'non-property (Civil Cassation Court, case 372/466/20, 26.05.2022)'],
  land:   ['n', 'Return of leased land', 'non-property (Civil Cassation Court, case 733/201/22, 16.08.2023)'],
  obst:   ['n', 'Removing obstacles to the use of property', 'non-property: para 13 of Plenum resolution No. 10 of 17.10.2014'],
  othern: ['n', 'Other demand that has no money value', 'Art. 4(2)(1)(2) of the Law'],
  divorce:['d', 'Divorce', 'Art. 4(2)(1)(3) of the Law'],
  split:  ['s', 'Division of spouses\u2019 property', 'with divorce: a separate rate of 1%, 0.4–3 SM (Art. 6(3) of the Law)'],
  alim:   ['f', 'Child support', 'Art. 5(1)(3) of the Law'],
  wage:   ['f', 'Unpaid wages, reinstatement at work', 'Art. 5(1)(1) of the Law']
} : {
  money:  ['p', 'Стягнення грошей: борг, збитки, пеня, 3 % річних, інфляційні', 'п. 1 ч. 1 ст. 176 ЦПК'],
  moral:  ['p', 'Відшкодування моральної шкоди (сума в грошах)', 'грошова вимога — майнова (КЦС ВС, справа 523/4124/21, 07.02.2022)'],
  own:    ['p', 'Визнання права власності або витребування майна', 'вартість майна: п. 2 ч. 1 ст. 176 ЦПК; ВП ВС, справа 910/13737/19, 25.08.2020'],
  invRest:['p', 'Визнання договору недійсним і повернення майна', 'одна майнова вимога за вартістю майна: пп. 15–16 постанови Пленуму ВССУ № 10 від 17.10.2014; КГС ВС, справа 910/2675/21, 12.08.2021'],
  lease:  ['p', 'Розірвання договору найму (оренди)', 'ціна — платежі за решту строку, не більше ніж за 3 роки (п. 8 ч. 1 ст. 176 ЦПК)'],
  inv:    ['n', 'Визнання договору недійсним без повернення майна', 'немайнова: п. 15 постанови Пленуму ВССУ № 10 від 17.10.2014'],
  reg:    ['n', 'Скасування державної реєстрації, припинення речового права', 'немайнова (КЦС ВС, справа 372/466/20, 26.05.2022)'],
  land:   ['n', 'Повернення орендованої земельної ділянки', 'немайнова (КЦС ВС, справа 733/201/22, 16.08.2023)'],
  obst:   ['n', 'Усунення перешкод у користуванні майном', 'немайнова: п. 13 постанови Пленуму ВССУ № 10 від 17.10.2014'],
  othern: ['n', 'Інша вимога, яка не має грошової оцінки', 'пп. 2 п. 1 ч. 2 ст. 4 Закону'],
  divorce:['d', 'Розірвання шлюбу', 'пп. 3 п. 1 ч. 2 ст. 4 Закону'],
  split:  ['s', 'Поділ майна подружжя', 'разом із розірванням шлюбу — окрема ставка 1 %, 0,4–3 ПМ (ч. 3 ст. 6 Закону)'],
  alim:   ['f', 'Стягнення аліментів', 'п. 3 ч. 1 ст. 5 Закону'],
  wage:   ['f', 'Стягнення заробітної плати, поновлення на роботі', 'п. 1 ч. 1 ст. 5 Закону']
};
/* o: {who, year, stage: 'first'|'appeal'|'cass', claimYear, social, e, plaintiffs, credit, items: [{type, price, defs, appealed}]} */
function multiFee(o) {
  const s = [], rev = o.stage === 'appeal' || o.stage === 'cass';
  const pm = PARAMS.pm[o.year], pmC = PARAMS.pm[rev ? o.claimYear : o.year];
  const items = o.items.filter(it => FEE_ITEMS[it.type] && (!rev || it.appealed));
  const name = it => FEE_ITEMS[it.type][1];
  s.push(FEE_T.pm(o.year, pm));
  if (rev) s.push(FEE_T.base(o.claimYear, pmC));
  if (!items.length) { s.push(rev ? FEE_T.rvNone : FEE_T.zero); return {sum: 0, steps: s}; }
  const hasDiv = items.some(it => FEE_ITEMS[it.type][0] === 'd');
  const prop = items.filter(it => { const g = FEE_ITEMS[it.type][0]; return g === 'p' || (g === 's' && !hasDiv); });
  const split = hasDiv ? items.filter(it => FEE_ITEMS[it.type][0] === 's') : [];
  const parts = []; let propPart = 0;
  if (prop.length) {
    if (items.some(it => FEE_ITEMS[it.type][0] === 's') && !hasDiv) s.push(FEE_T.splitP);
    const tot = r2(prop.reduce((a, it) => a + it.price, 0));
    s.push(prop.length > 1 ? FEE_T.pSum(prop.map(it => feeUah(it.price)).join(' + '), tot) : FEE_T.pOne(tot));
    s.push(FEE_T.pRate);
    const v = claimRate('prop', o.who, tot, pmC, s); parts.push(v); propPart += v;
  }
  items.filter(it => FEE_ITEMS[it.type][0] === 'd').forEach(() => { s.push(FEE_T.div); parts.push(claimRate('divorce', o.who, 0, pmC, s)); });
  if (split.length) {
    s.push(FEE_T.splitD);
    const v = claimRate('split', o.who, r2(split.reduce((a, it) => a + it.price, 0)), pmC, s); parts.push(v); propPart += v;
  }
  const non = items.filter(it => FEE_ITEMS[it.type][0] === 'n');
  if (non.length) {
    const rate = r2((o.who === 'fo' ? 0.4 : 1) * pmC);
    if (non.length > 1) s.push(FEE_T.nonWhy);
    let anyDefs = false;
    non.forEach(it => {
      const n = rev ? 1 : Math.max(1, it.defs | 0) * Math.max(1, o.plaintiffs | 0);
      if (!rev && (it.defs | 0) > 1) anyDefs = true;
      const v = r2(n * rate); parts.push(v);
      s.push(n > 1 ? FEE_T.non(name(it), n, rate, v) : FEE_T.nonOne(name(it), rate));
    });
    if (anyDefs) s.push(FEE_T.defs);
    if (!rev && (o.plaintiffs | 0) > 1) s.push(FEE_T.plts);
  }
  items.filter(it => FEE_ITEMS[it.type][0] === 'f').forEach(it => s.push(FEE_T.free(name(it), FEE_ITEMS[it.type][2])));
  let sum = r2(parts.reduce((a, b) => a + b, 0));
  if (parts.length > 1) s.push(FEE_T.total(parts.map(feeUah).join(' + '), sum));
  if (rev) {
    const k = o.stage === 'cass' ? 2 : 1.5;
    let x = r2(sum * k); s.push(FEE_T.rv(k, sum, x));
    if (o.who !== 'uo') {
      const pk = r2(propPart * k), capP = o.stage === 'cass' ? 10 : 8;
      if (pk > capP * pm) { x = r2(x - pk + capP * pm); s.push(FEE_T.rvCapP(capP, pk, capP * pm)); }
      if (o.social) { const capS = o.stage === 'cass' ? 5 : 3; if (x > capS * pm) { s.push(FEE_T.rvCapS(capS, x, capS * pm)); x = capS * pm; } }
    }
    sum = x;
  }
  if (o.e && sum > 0) { const x = r2(sum * 0.8); s.push(FEE_T.e(sum, x)); sum = x; }
  if (!rev && o.credit > 0 && sum > 0) { const x = r2(Math.max(0, sum - o.credit)); s.push(FEE_T.credit(sum, o.credit, x)); sum = x; }
  if (sum === 0) s.push(FEE_T.zero);
  return {sum, steps: s};
}
