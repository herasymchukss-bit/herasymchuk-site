/* Калькулятор санкцій КУпАП і КК: штраф у неоподатковуваних мінімумах (НМДГ) → гривні.
   Норми: п. 5 підрозд. 1 розд. XX ПКУ (17 грн для штрафів; ПСП — для кваліфікації), пп. 169.1.1 ПКУ (ПСП = 50 % ПМ на 1 січня).
   Санкції — дослівно з КУпАП (ред. 15.11.2026) і КК (ред. 28.11.2026), звірено з zakon.rada.gov.ua 20.12.2026.
   © Сергій Герасимчук, 2026. Працює лише в браузері, нічого не зберігає й не надсилає.
   Використання: <div data-sankcii="kupap"></div> або <div data-sankcii="kk"></div>. Мова — за <html lang>. */
(function (w, d) {
  'use strict';
  var EN = d.documentElement.lang === 'en';
  var FINE = 17;
  // ПМ для працездатних на 1 січня → ПСП = 50 % (пп. 169.1.1 ПКУ)
  var PM = { 2021: 2270, 2022: 2481, 2023: 2684, 2024: 3028, 2025: 3028, 2026: 3328 };
  var URL = { kupap: 'https://zakon.rada.gov.ua/laws/show/8073-10#', kk: 'https://zakon.rada.gov.ua/laws/show/2341-14#' };
  // [стаття, якір, назва UA, назва EN, частини: [№, опис UA, опис EN, санкція UA (дослівно), санкція EN (неофіційний переклад), штрафи [[min,max,who]]]]
  // min 0 = «до max». who: '' — усі, g — громадяни, p — посадові особи / ФОП, d — водії, o — інші особи.
  var DATA = {
    kupap: [
      ['44', 'n241', 'Наркотичні засоби в невеликих розмірах без мети збуту', 'Drugs in small amounts, not for sale', [
        [1, 'Незаконні виробництво, придбання, зберігання, перевезення без мети збуту в невеликих розмірах', 'Illegal production, purchase, storage or transport in small amounts, not for sale',
          'тягнуть за собою накладення штрафу від п’ятдесяти до ста неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від двадцяти до шістдесяти годин, або адміністративний арешт на строк до п’ятнадцяти діб.',
          'a fine of 50 to 100 NMDG, or community service of 20 to 60 hours, or administrative arrest of up to 15 days.', [[50, 100, '']]]]],
      ['51', 'n292', 'Дрібне викрадення чужого майна', 'Petty theft', [
        [1, 'Вартість майна не перевищує 0,5 НМДГ (рахують за ПСП)', 'Value of property up to 0.5 NMDG (counted at the tax social benefit rate)',
          'тягне за собою накладення штрафу від п’ятдесяти до ста неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від двадцяти до тридцяти годин, або адміністративний арешт на строк до п’яти діб.',
          'a fine of 50 to 100 NMDG, or community service of 20 to 30 hours, or administrative arrest of up to 5 days.', [[50, 100, '']]],
        [2, 'Вартість майна від 0,5 до 2 НМДГ (рахують за ПСП)', 'Value of property from 0.5 to 2 NMDG (counted at the tax social benefit rate)',
          'тягне за собою накладення штрафу від ста до трьохсот неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від тридцяти до сорока годин, або виправні роботи на строк до одного місяця з відрахуванням двадцяти процентів заробітку, або адміністративний арешт на строк від п’яти до десяти діб.',
          'a fine of 100 to 300 NMDG, or community service of 30 to 40 hours, or correctional labour of up to 1 month with 20% of earnings withheld, or administrative arrest of 5 to 10 days.', [[100, 300, '']]],
        [3, 'Повторно протягом року', 'Repeated within a year',
          'тягне за собою накладення штрафу від трьохсот до шестисот неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до шістдесяти годин, або виправні роботи на строк від одного до двох місяців з відрахуванням двадцяти процентів заробітку, або адміністративний арешт на строк від десяти до п’ятнадцяти діб.',
          'a fine of 300 to 600 NMDG, or community service of 40 to 60 hours, or correctional labour of 1 to 2 months with 20% of earnings withheld, or administrative arrest of 10 to 15 days.', [[300, 600, '']]],
        [4, 'Особою, яку три і більше разів протягом року стягували за дрібне викрадення', 'By a person penalised for petty theft three or more times within a year',
          'тягнуть за собою накладення штрафу від шестисот до однієї тисячі неоподатковуваних мінімумів доходів громадян або адміністративний арешт на строк п’ятнадцять діб.',
          'a fine of 600 to 1,000 NMDG or administrative arrest of 15 days.', [[600, 1000, '']]]]],
      ['122', 'n927', 'Перевищення швидкості, проїзд на заборонний сигнал, інші порушення ПДР', 'Speeding, running a red light and other traffic violations', [
        [1, 'Перевищення швидкості більш як на 20 км/год, порушення знаків і розмітки, зупинки, стоянки, проїзду пішохідних переходів тощо', 'Speeding by more than 20 km/h, ignoring signs and markings, stopping, parking, pedestrian crossings etc.',
          'тягнуть за собою накладення штрафу в розмірі двадцяти неоподатковуваних мінімумів доходів громадян.',
          'a fine of 20 NMDG.', [[20, 20, '']]],
        [2, 'Проїзд перехресть, на заборонний сигнал світлофора, обгін, дистанція, телефон без «вільних рук» тощо', 'Junctions, running a red light, overtaking, distance, phone without hands-free etc.',
          'тягнуть за собою накладення штрафу в розмірі тридцяти неоподатковуваних мінімумів доходів громадян.',
          'a fine of 30 NMDG.', [[30, 30, '']]],
        [3, 'Ненадання переваги спецтранспорту чи маршрутному транспорту; зупинка, що створює перешкоди', 'Failing to give way to emergency or route vehicles; stopping that obstructs traffic',
          'тягнуть за собою накладення штрафу в розмірі сорока неоподатковуваних мінімумів доходів громадян.',
          'a fine of 40 NMDG.', [[40, 40, '']]],
        [4, 'Перевищення швидкості більш як на 50 км/год', 'Speeding by more than 50 km/h',
          'тягне за собою накладення штрафу в розмірі ста неоподатковуваних мінімумів доходів громадян.',
          'a fine of 100 NMDG.', [[100, 100, '']]],
        [5, 'Порушення частин 1–4, що створили аварійну обстановку', 'Violations under parts 1–4 that created an emergency situation',
          'тягнуть за собою накладення штрафу в розмірі вісімдесяти п’яти неоподатковуваних мінімумів доходів громадян або позбавлення права керування транспортними засобами на строк від шести місяців до одного року.',
          'a fine of 85 NMDG or suspension of the driving licence for 6 months to 1 year.', [[85, 85, '']]]]],
      ['124', 'n943', 'ДТП з пошкодженням транспорту чи майна', 'Road accident damaging vehicles or property', [
        [1, 'Порушення ПДР, що спричинило пошкодження транспортних засобів, вантажу, доріг чи іншого майна', 'Traffic violation that damaged vehicles, cargo, roads or other property',
          'тягне за собою накладення штрафу в розмірі п’ятдесяти неоподатковуваних мінімумів доходів громадян або позбавлення права керування транспортними засобами на строк від шести місяців до одного року.',
          'a fine of 50 NMDG or suspension of the driving licence for 6 months to 1 year.', [[50, 50, '']]]]],
      ['126', 'n957', 'Керування без документів або без права керування', 'Driving without documents or without a licence', [
        [1, 'Немає при собі або не пред’явлено посвідчення водія, реєстраційного документа, поліса', 'Driving licence, registration or insurance not carried or not shown',
          'тягне за собою накладення штрафу в розмірі двадцяти п’яти неоподатковуваних мінімумів доходів громадян.',
          'a fine of 25 NMDG.', [[25, 25, '']]],
        [2, 'Керування особою, яка не має права керування, або передача їй керування', 'Driving by a person with no licence, or handing the wheel to such a person',
          'тягнуть за собою накладення штрафу в розмірі двохсот неоподатковуваних мінімумів доходів громадян.',
          'a fine of 200 NMDG.', [[200, 200, '']]],
        [4, 'Керування особою, позбавленою права керування', 'Driving by a person whose licence was revoked',
          'тягне за собою накладення штрафу в розмірі однієї тисячі двохсот неоподатковуваних мінімумів доходів громадян.',
          'a fine of 1,200 NMDG.', [[1200, 1200, '']]],
        [5, 'Повторно протягом року (частини 2–4)', 'Repeated within a year (parts 2–4)',
          'тягне за собою накладення штрафу в розмірі двох тисяч чотирьохсот неоподатковуваних мінімумів доходів громадян з позбавленням права керування транспортним засобом на строк від п’яти до семи років та з оплатним вилученням транспортного засобу чи без такого.',
          'a fine of 2,400 NMDG with suspension of the driving licence for 5 to 7 years, with or without paid seizure of the vehicle.', [[2400, 2400, '']]]]],
      ['130', 'n1004', 'Керування в стані сп’яніння', 'Drink or drug driving', [
        [1, 'Керування в стані сп’яніння, передача керування такій особі, відмова від огляду', 'Driving while intoxicated, handing the wheel to such a person, refusing a test',
          'тягнуть за собою накладення штрафу на водіїв у розмірі однієї тисячі неоподатковуваних мінімумів доходів громадян з позбавленням права керування транспортними засобами на строк один рік і на інших осіб - накладення штрафу в розмірі однієї тисячі неоподатковуваних мінімумів доходів громадян.',
          'drivers: a fine of 1,000 NMDG with suspension of the driving licence for 1 year; other persons: a fine of 1,000 NMDG.', [[1000, 1000, '']]],
        [2, 'Повторно протягом року', 'Repeated within a year',
          'тягне за собою накладення штрафу на водіїв у розмірі двох тисяч неоподатковуваних мінімумів доходів громадян з позбавленням права керування транспортними засобами на строк три роки та з оплатним вилученням транспортного засобу чи без такого або адміністративний арешт на строк десять діб з позбавленням права керування транспортними засобами на строк три роки та з оплатним вилученням транспортного засобу чи без такого і на інших осіб - накладення штрафу у розмірі двох тисяч неоподатковуваних мінімумів доходів громадян з оплатним вилученням транспортного засобу чи без такого або адміністративний арешт на строк десять діб з оплатним вилученням транспортного засобу чи без такого.',
          'drivers: a fine of 2,000 NMDG with a 3-year licence suspension, with or without paid seizure of the vehicle, or administrative arrest of 10 days with the same; other persons: a fine of 2,000 NMDG or administrative arrest of 10 days, with or without paid seizure of the vehicle.', [[2000, 2000, '']]],
        [3, 'Особою, яку двічі протягом року стягували за таке порушення', 'By a person penalised for this twice within a year',
          'тягнуть за собою накладення штрафу на водіїв у розмірі трьох тисяч неоподатковуваних мінімумів доходів громадян з позбавленням права керування транспортними засобами на строк десять років та з конфіскацією транспортного засобу, який є у приватній власності порушника, або адміністративний арешт на строк п’ятнадцять діб з позбавленням права керування транспортними засобами на строк десять років та з конфіскацією транспортного засобу, який є у приватній власності порушника, і на інших осіб - накладення штрафу у розмірі трьох тисяч неоподатковуваних мінімумів доходів громадян з конфіскацією транспортного засобу, який є у приватній власності порушника, або адміністративний арешт на строк п’ятнадцять діб з конфіскацією транспортного засобу, який є у приватній власності порушника.',
          'drivers: a fine of 3,000 NMDG with a 10-year licence suspension and confiscation of the offender’s own vehicle, or administrative arrest of 15 days with the same; other persons: a fine of 3,000 NMDG or administrative arrest of 15 days, with confiscation of the offender’s own vehicle.', [[3000, 3000, '']]]]],
      ['152', 'n1197', 'Порушення правил благоустрою', 'Breach of local improvement rules', [
        [1, 'Порушення державних стандартів, норм і правил благоустрою населених пунктів', 'Breach of standards and rules on the improvement of settlements',
          'тягнуть за собою накладення штрафу на громадян від двадцяти до вісімдесяти неоподатковуваних мінімумів доходів громадян і на посадових осіб, громадян - суб\'єктів підприємницької діяльності - від п\'ятдесяти до ста неоподатковуваних мінімумів доходів громадян.',
          'citizens: a fine of 20 to 80 NMDG; officials and sole traders: 50 to 100 NMDG.', [[20, 80, 'g'], [50, 100, 'p']]]]],
      ['154', 'n1205', 'Порушення правил утримання собак і котів', 'Breach of rules on keeping dogs and cats', [
        [1, 'Вигул без повідка й намордника, неприбирання екскрементів, незареєстровані собаки тощо', 'Walking without leash or muzzle, not cleaning up, unregistered dogs etc.',
          'тягнуть за собою попередження або накладення штрафу на громадян від десяти до двадцяти неоподатковуваних мінімумів доходів громадян і попередження або накладення штрафу на посадових осіб - від двадцяти до п’ятдесяти неоподатковуваних мінімумів доходів громадян.',
          'a warning or a fine: citizens 10 to 20 NMDG; officials 20 to 50 NMDG.', [[10, 20, 'g'], [20, 50, 'p']]],
        [2, 'Повторно протягом року', 'Repeated within a year',
          'тягнуть за собою накладення штрафу на громадян від двадцяти до тридцяти неоподатковуваних мінімумів доходів громадян і на посадових осіб - від тридцяти до шістдесяти неоподатковуваних мінімумів доходів громадян.',
          'a fine: citizens 20 to 30 NMDG; officials 30 to 60 NMDG.', [[20, 30, 'g'], [30, 60, 'p']]],
        [3, 'Що спричинило шкоду здоров’ю людини або її майну', 'Causing harm to a person’s health or property',
          'тягнуть за собою накладення штрафу на громадян від ста до двохсот неоподатковуваних мінімумів доходів громадян з конфіскацією тварин і на посадових осіб - від двохсот до трьохсот неоподатковуваних мінімумів доходів громадян з конфіскацією тварин.',
          'a fine with confiscation of the animals: citizens 100 to 200 NMDG; officials 200 to 300 NMDG.', [[100, 200, 'g'], [200, 300, 'p']]]]],
      ['173', 'n1725', 'Дрібне хуліганство', 'Petty hooliganism', [
        [1, 'Нецензурна лайка в громадських місцях, образливе чіпляння до громадян тощо', 'Obscene language in public, offensive harassment of people etc.',
          'тягне за собою накладення штрафу від трьох до семи неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до шістдесяти годин, або виправні роботи на строк від одного до двох місяців з відрахуванням двадцяти процентів заробітку, або адміністративний арешт на строк до п\'ятнадцяти діб.',
          'a fine of 3 to 7 NMDG, or community service of 40 to 60 hours, or correctional labour of 1 to 2 months with 20% of earnings withheld, or administrative arrest of up to 15 days.', [[3, 7, '']]]]],
      ['173-2', 'n1733', 'Домашнє насильство', 'Domestic violence', [
        [1, 'Домашнє насильство, що завдало шкоди фізичному або психічному здоров’ю', 'Domestic violence harming physical or mental health',
          'тягне за собою накладення штрафу від двадцяти до сорока неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від тридцяти до сорока годин, або адміністративний арешт на строк до десяти діб.',
          'a fine of 20 to 40 NMDG, or community service of 30 to 40 hours, or administrative arrest of up to 10 days.', [[20, 40, '']]],
        [2, 'Щодо малолітньої чи неповнолітньої особи', 'Against a child',
          'тягне за собою накладення штрафу від тридцяти до шістдесяти неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до п’ятдесяти годин, або адміністративний арешт на строк від двох до десяти діб.',
          'a fine of 30 to 60 NMDG, or community service of 40 to 50 hours, or administrative arrest of 2 to 10 days.', [[30, 60, '']]],
        [3, 'Повторно протягом року', 'Repeated within a year',
          'тягне за собою накладення штрафу від шістдесяти до вісімдесяти неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до шістдесяти годин, або адміністративний арешт на строк від трьох до п’ятнадцяти діб.',
          'a fine of 60 to 80 NMDG, or community service of 40 to 60 hours, or administrative arrest of 3 to 15 days.', [[60, 80, '']]]]],
      ['175-1', 'n1747', 'Куріння в заборонених місцях', 'Smoking in prohibited places', [
        [1, 'Куріння тютюнових виробів там, де це заборонено законом або рішенням ради', 'Smoking where prohibited by law or a council decision',
          'тягне за собою попередження або накладення штрафу від трьох до десяти неоподатковуваних мінімумів доходів громадян.',
          'a warning or a fine of 3 to 10 NMDG.', [[3, 10, '']]],
        [2, 'Повторно протягом року', 'Repeated within a year',
          'тягне за собою накладення штрафу від десяти до двадцяти неоподатковуваних мінімумів доходів громадян.',
          'a fine of 10 to 20 NMDG.', [[10, 20, '']]]]],
      ['178', 'n1770', 'Розпивання алкоголю в заборонених місцях', 'Drinking alcohol in prohibited places', [
        [1, 'Розпивання пива, алкогольних, слабоалкогольних напоїв на вулицях, у парках, транспорті тощо', 'Drinking beer or alcohol in streets, parks, public transport etc.',
          'тягне за собою попередження або накладення штрафу від одного до п\'яти неоподатковуваних мінімумів доходів громадян.',
          'a warning or a fine of 1 to 5 NMDG.', [[1, 5, '']]],
        [2, 'Повторно протягом року', 'Repeated within a year',
          'тягнуть за собою накладення штрафу від трьох до семи неоподатковуваних мінімумів доходів громадян.',
          'a fine of 3 to 7 NMDG.', [[3, 7, '']]],
        [3, 'Особою, яку двічі протягом року стягували за це', 'By a person penalised for this twice within a year',
          'тягнуть за собою накладення штрафу від десяти до двадцяти неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до шістдесяти годин, або виправні роботи на строк від одного до двох місяців з відрахуванням двадцяти процентів заробітку, або адміністративний арешт на строк до п’ятнадцяти діб.',
          'a fine of 10 to 20 NMDG, or community service of 40 to 60 hours, or correctional labour of 1 to 2 months with 20% of earnings withheld, or administrative arrest of up to 15 days.', [[10, 20, '']]]]],
      ['185', 'n1833', 'Злісна непокора поліцейському', 'Malicious disobedience to a police officer', [
        [1, 'Злісна непокора законному розпорядженню або вимозі поліцейського, військовослужбовця тощо', 'Malicious disobedience to a lawful order of a police officer, serviceman etc.',
          'тягне за собою накладення штрафу від восьми до п\'ятнадцяти неоподатковуваних мінімумів доходів громадян або громадські роботи на строк від сорока до шістдесяти годин, або виправні роботи на строк від одного до двох місяців з відрахуванням двадцяти процентів заробітку, або адміністративний арешт на строк до п\'ятнадцяти діб.',
          'a fine of 8 to 15 NMDG, or community service of 40 to 60 hours, or correctional labour of 1 to 2 months with 20% of earnings withheld, or administrative arrest of up to 15 days.', [[8, 15, '']]]]],
      ['210', 'n2264', 'Порушення правил військового обліку', 'Breach of military registration rules', [
        [1, 'Порушення призовниками, військовозобов’язаними, резервістами правил військового обліку', 'Breach of military registration rules by conscripts, persons liable for service, reservists',
          'тягне за собою накладення штрафу від двохсот до трьохсот неоподатковуваних мінімумів доходів громадян.',
          'a fine of 200 to 300 NMDG.', [[200, 300, '']]],
        [2, 'Повторно протягом року', 'Repeated within a year',
          'тягне за собою накладення штрафу від трьохсот до п’ятисот неоподатковуваних мінімумів доходів громадян.',
          'a fine of 300 to 500 NMDG.', [[300, 500, '']]],
        [3, 'В особливий період', 'During a special period',
          'тягне за собою накладення штрафу від однієї тисячі до однієї тисячі п’ятисот неоподатковуваних мінімумів доходів громадян.',
          'a fine of 1,000 to 1,500 NMDG.', [[1000, 1500, '']]]]]
    ],
    kk: [
      ['125', 'n804', 'Умисне легке тілесне ушкодження', 'Intentional minor bodily injury', [
        [1, 'Умисне легке тілесне ушкодження', 'Intentional minor bodily injury',
          'карається штрафом до п\'ятдесяти неоподатковуваних мінімумів доходів громадян або громадськими роботами на строк до двохсот годин, або виправними роботами на строк до одного року.',
          'a fine of up to 50 NMDG, or community service of up to 200 hours, or correctional labour of up to 1 year.', [[0, 50, '']]],
        [2, 'Що спричинило короткочасний розлад здоров’я або незначну втрату працездатності', 'Causing short-term health disorder or minor loss of capacity to work',
          'карається штрафом від п’ятдесяти до ста неоподатковуваних мінімумів доходів громадян або громадськими роботами на строк від ста п’ятдесяти до двохсот сорока годин, або виправними роботами на строк до одного року, або пробаційним наглядом на строк до двох років, або обмеженням волі на той самий строк.',
          'a fine of 50 to 100 NMDG, or community service of 150 to 240 hours, or correctional labour of up to 1 year, or probation supervision of up to 2 years, or restraint of liberty for the same term.', [[50, 100, '']]]]],
      ['126-1', 'n3426', 'Домашнє насильство', 'Domestic violence', [
        [1, 'Умисне систематичне фізичне, психологічне або економічне насильство', 'Intentional systematic physical, psychological or economic violence',
          'карається громадськими роботами на строк від ста п’ятдесяти до двохсот сорока годин або пробаційним наглядом на строк до п’яти років, або обмеженням волі на той самий строк, або позбавленням волі на строк до двох років.',
          'community service of 150 to 240 hours, or probation supervision of up to 5 years, or restraint of liberty for the same term, or imprisonment of up to 2 years.', []]]],
      ['164', 'n1091', 'Ухилення від сплати аліментів', 'Evading child support', [
        [1, 'Злісне ухилення від сплати аліментів на утримання дітей', 'Wilful evasion of child support',
          'карається громадськими роботами на строк від вісімдесяти до ста двадцяти годин або пробаційним наглядом на строк до двох років, або обмеженням волі на той самий строк.',
          'community service of 80 to 120 hours, or probation supervision of up to 2 years, or restraint of liberty for the same term.', []],
        [2, 'Особою, раніше судимою за цією статтею', 'By a person previously convicted under this article',
          'карається громадськими роботами на строк від ста двадцяти до двохсот сорока годин або пробаційним наглядом на строк від двох до трьох років, або обмеженням волі на той самий строк.',
          'community service of 120 to 240 hours, or probation supervision of 2 to 3 years, or restraint of liberty for the same term.', []]]],
      ['185', 'n1209', 'Крадіжка', 'Theft', [
        [1, 'Таємне викрадення чужого майна (понад 2 НМДГ за ПСП; менше — ст. 51 КУпАП)', 'Secret theft of property (above 2 NMDG at the tax social benefit rate; less is Art. 51 CAO)',
          'карається штрафом від однієї тисячі до трьох тисяч неоподатковуваних мінімумів доходів громадян або громадськими роботами на строк від вісімдесяти до двохсот сорока годин, або виправними роботами на строк до двох років, або пробаційним наглядом на строк до п’яти років, або обмеженням волі на той самий строк.',
          'a fine of 1,000 to 3,000 NMDG, or community service of 80 to 240 hours, or correctional labour of up to 2 years, or probation supervision of up to 5 years, or restraint of liberty for the same term.', [[1000, 3000, '']]],
        [2, 'Повторно або за попередньою змовою групою осіб', 'Repeated or by a group by prior conspiracy',
          'карається пробаційним наглядом на строк від трьох до п’яти років або обмеженням волі на строк до п\'яти років або позбавленням волі на той самий строк.',
          'probation supervision of 3 to 5 years, or restraint of liberty of up to 5 years, or imprisonment for the same term.', []],
        [3, 'З проникненням у житло, приміщення чи сховище або із значною шкодою', 'With breaking into a home, premises or storage, or causing significant damage',
          'карається позбавленням волі на строк від трьох до шести років.',
          'imprisonment of 3 to 6 years.', []],
        [4, 'У великих розмірах чи в умовах воєнного або надзвичайного стану', 'On a large scale or under martial law or a state of emergency',
          'карається позбавленням волі на строк від п\'яти до восьми років.',
          'imprisonment of 5 to 8 years.', []],
        [5, 'В особливо великих розмірах або організованою групою', 'On an especially large scale or by an organised group',
          'карається позбавленням волі на строк від семи до дванадцяти років з конфіскацією майна.',
          'imprisonment of 7 to 12 years with confiscation of property.', []]]],
      ['190', 'n1263', 'Шахрайство', 'Fraud', [
        [1, 'Заволодіння чужим майном шляхом обману чи зловживання довірою', 'Obtaining property by deception or abuse of trust',
          'карається штрафом від двох тисяч до трьох тисяч неоподатковуваних мінімумів доходів громадян або громадськими роботами на строк від двохсот до двохсот сорока годин, або виправними роботами на строк до двох років, або пробаційним наглядом на строк до трьох років, або обмеженням волі на той самий строк.',
          'a fine of 2,000 to 3,000 NMDG, or community service of 200 to 240 hours, or correctional labour of up to 2 years, or probation supervision of up to 3 years, or restraint of liberty for the same term.', [[2000, 3000, '']]],
        [2, 'Повторно, групою за змовою або із значною шкодою', 'Repeated, by a group by conspiracy, or causing significant damage',
          'карається штрафом від трьох тисяч до чотирьох тисяч неоподатковуваних мінімумів доходів громадян або виправними роботами на строк від одного до двох років, або обмеженням волі на строк до п’яти років, або позбавленням волі на строк до трьох років.',
          'a fine of 3,000 to 4,000 NMDG, or correctional labour of 1 to 2 years, or restraint of liberty of up to 5 years, or imprisonment of up to 3 years.', [[3000, 4000, '']]],
        [3, 'В умовах воєнного чи надзвичайного стану із значною шкодою', 'Under martial law or a state of emergency, causing significant damage',
          'карається штрафом від чотирьох тисяч до восьми тисяч неоподатковуваних мінімумів доходів громадян або позбавленням волі на строк від трьох до п’яти років.',
          'a fine of 4,000 to 8,000 NMDG or imprisonment of 3 to 5 years.', [[4000, 8000, '']]],
        [4, 'У великих розмірах або з використанням електронно-обчислювальної техніки', 'On a large scale or using computer operations',
          'карається позбавленням волі на строк від трьох до восьми років.',
          'imprisonment of 3 to 8 years.', []],
        [5, 'В особливо великих розмірах або організованою групою', 'On an especially large scale or by an organised group',
          'карається позбавленням волі на строк від п’яти до дванадцяти років з конфіскацією майна.',
          'imprisonment of 5 to 12 years with confiscation of property.', []]]],
      ['191', 'n1273', 'Привласнення, розтрата майна', 'Misappropriation and embezzlement', [
        [1, 'Привласнення чи розтрата ввіреного майна', 'Misappropriation or embezzlement of entrusted property',
          'карається штрафом від двох тисяч до п’яти тисяч неоподатковуваних мінімумів доходів громадян або виправними роботами на строк до двох років, або обмеженням волі на строк до чотирьох років, або позбавленням волі на строк до чотирьох років, з позбавленням права обіймати певні посади чи займатися певною діяльністю на строк до трьох років або без такого.',
          'a fine of 2,000 to 5,000 NMDG, or correctional labour of up to 2 years, or restraint of liberty of up to 4 years, or imprisonment of up to 4 years, with or without a ban on certain positions or activities for up to 3 years.', [[2000, 5000, '']]],
        [2, 'Шляхом зловживання службовою особою своїм службовим становищем', 'By an official abusing their position',
          'карається обмеженням волі на строк до п\'яти років або позбавленням волі на той самий строк, з позбавленням права обіймати певні посади чи займатися певною діяльністю на строк до трьох років.',
          'restraint of liberty of up to 5 years or imprisonment for the same term, with a ban on certain positions or activities for up to 3 years.', []]]],
      ['197-1', 'n1321', 'Самовільне зайняття земельної ділянки та самовільне будівництво', 'Unauthorised occupation of land and unauthorised construction', [
        [1, 'Самовільне зайняття ділянки із значною шкодою (від 100 НМДГ за ПСП)', 'Unauthorised occupation of land causing significant damage (from 100 NMDG at the tax social benefit rate)',
          'карається штрафом від двохсот до трьохсот неоподатковуваних мінімумів доходів громадян або пробаційним наглядом на строк до двох років.',
          'a fine of 200 to 300 NMDG or probation supervision of up to 2 years.', [[200, 300, '']]],
        [2, 'Повторно, групою осіб або щодо особливо цінних земель тощо', 'Repeated, by a group, or on especially valuable land etc.',
          'карається обмеженням волі на строк від двох до чотирьох років або позбавленням волі на строк до двох років.',
          'restraint of liberty of 2 to 4 years or imprisonment of up to 2 years.', []],
        [3, 'Самовільне будівництво на ділянці з частини 1', 'Unauthorised construction on land under part 1',
          'карається штрафом від однієї тисячі до чотирьох тисяч неоподатковуваних мінімумів доходів громадян або пробаційним наглядом на строк до трьох років, або обмеженням волі на той самий строк.',
          'a fine of 1,000 to 4,000 NMDG, or probation supervision of up to 3 years, or restraint of liberty for the same term.', [[1000, 4000, '']]],
        [4, 'Самовільне будівництво на ділянці з частини 2 або повторно', 'Unauthorised construction on land under part 2, or repeated',
          'карається позбавленням волі на строк від одного до трьох років.',
          'imprisonment of 1 to 3 years.', []]]],
      ['286-1', 'n3794', 'ДТП у стані сп’яніння з потерпілими', 'Drink or drug driving causing injury or death', [
        [1, 'Що спричинило середньої тяжкості тілесне ушкодження', 'Causing moderate bodily injury',
          'караються позбавленням волі на строк до трьох років з позбавленням права керувати транспортними засобами на строк від трьох до п’яти років.',
          'imprisonment of up to 3 years with a driving ban of 3 to 5 years.', []],
        [2, 'Що заподіяло тяжке тілесне ушкодження', 'Causing grave bodily injury',
          'караються позбавленням волі на строк від трьох до восьми років з позбавленням права керувати транспортними засобами на строк від п’яти до восьми років.',
          'imprisonment of 3 to 8 years with a driving ban of 5 to 8 years.', []],
        [3, 'Що спричинило смерть потерпілого', 'Causing death',
          'караються позбавленням волі на строк від п’яти до десяти років з позбавленням права керувати транспортними засобами на строк від п’яти до десяти років.',
          'imprisonment of 5 to 10 years with a driving ban of 5 to 10 years.', []],
        [4, 'Що спричинило загибель кількох осіб', 'Causing the death of several persons',
          'караються позбавленням волі на строк від семи до дванадцяти років з позбавленням права керувати транспортними засобами на строк від семи до десяти років.',
          'imprisonment of 7 to 12 years with a driving ban of 7 to 10 years.', []]]],
      ['296', 'n2023', 'Хуліганство', 'Hooliganism', [
        [1, 'Грубе порушення громадського порядку з особливою зухвалістю чи винятковим цинізмом', 'Gross breach of public order with particular insolence or exceptional cynicism',
          'карається штрафом від однієї тисячі до двох тисяч неоподатковуваних мінімумів доходів громадян або пробаційним наглядом на строк до п’яти років, або обмеженням волі на той самий строк.',
          'a fine of 1,000 to 2,000 NMDG, or probation supervision of up to 5 years, or restraint of liberty for the same term.', [[1000, 2000, '']]]]],
      ['309', 'n2147', 'Наркотичні засоби без мети збуту', 'Drugs not for sale', [
        [1, 'Незаконні виробництво, придбання, зберігання, перевезення без мети збуту', 'Illegal production, purchase, storage or transport, not for sale',
          'караються штрафом від однієї тисячі до трьох тисяч неоподатковуваних мінімумів доходів громадян або виправними роботами на строк до двох років, або пробаційним наглядом на строк до п’яти років, або обмеженням волі на той самий строк.',
          'a fine of 1,000 to 3,000 NMDG, or correctional labour of up to 2 years, or probation supervision of up to 5 years, or restraint of liberty for the same term.', [[1000, 3000, '']]],
        [2, 'Групою за змовою, повторно протягом року після засудження або у великих розмірах', 'By a group by conspiracy, repeated within a year of conviction, or in large amounts',
          'караються штрафом від двох тисяч до п’яти тисяч неоподатковуваних мінімумів доходів громадян або позбавленням волі на строк до трьох років.',
          'a fine of 2,000 to 5,000 NMDG or imprisonment of up to 3 years.', [[2000, 5000, '']]],
        [3, 'Із залученням неповнолітнього або в особливо великих розмірах', 'Involving a minor or in especially large amounts',
          'караються позбавленням волі на строк від п\'яти до восьми років.',
          'imprisonment of 5 to 8 years.', []]]],
      ['336', 'n2335', 'Ухилення від призову під час мобілізації', 'Evading conscription during mobilisation', [
        [1, 'Ухилення від призову на військову службу під час мобілізації, на особливий період', 'Evading call-up for military service during mobilisation or a special period',
          'карається позбавленням волі на строк від трьох до п’яти років.',
          'imprisonment of 3 to 5 years.', []]]],
      ['356', 'n2459', 'Самоправство', 'Arbitrariness', [
        [1, 'Самовільне, всупереч закону, вчинення дій, правомірність яких оспорюється, якщо завдано значної шкоди', 'Arbitrary acts contrary to the law whose lawfulness is disputed, causing significant harm',
          'карається штрафом до п\'ятдесяти неоподатковуваних мінімумів доходів громадян або виправними роботами на строк до двох років, або пробаційним наглядом на строк до двох років.',
          'a fine of up to 50 NMDG, or correctional labour of up to 2 years, or probation supervision of up to 2 years.', [[0, 50, '']]]]],
      ['358', 'n2469', 'Підроблення документів', 'Forgery of documents', [
        [1, 'Підроблення посвідчення чи іншого офіційного документа, печаток, штампів, бланків', 'Forging an ID or other official document, seals, stamps or forms',
          'караються штрафом до однієї тисячі неоподатковуваних мінімумів доходів громадян або пробаційним наглядом на строк до двох років, або обмеженням волі на той самий строк.',
          'a fine of up to 1,000 NMDG, or probation supervision of up to 2 years, or restraint of liberty for the same term.', [[0, 1000, '']]],
        [2, 'Складання чи видача завідомо підроблених офіційних документів особою, яка не є службовою', 'Issuing knowingly forged official documents by a non-official',
          'караються штрафом до двохсот неоподатковуваних мінімумів доходів громадян або пробаційним наглядом на строк до трьох років, або обмеженням волі на той самий строк.',
          'a fine of up to 200 NMDG, or probation supervision of up to 3 years, or restraint of liberty for the same term.', [[0, 200, '']]],
        [3, 'Повторно або за попередньою змовою групою осіб', 'Repeated or by a group by prior conspiracy',
          'караються обмеженням волі на строк до п\'яти років або позбавленням волі на той самий строк.',
          'restraint of liberty of up to 5 years or imprisonment for the same term.', []]]],
      ['382', 'n2729', 'Невиконання судового рішення', 'Failure to comply with a court decision', [
        [1, 'Умисне невиконання вироку, рішення, ухвали, постанови суду або перешкоджання їх виконанню', 'Intentional failure to comply with a court judgment or decision, or obstructing it',
          'карається штрафом від п\'ятисот до однієї тисячі неоподатковуваних мінімумів доходів громадян або позбавленням волі на строк до трьох років.',
          'a fine of 500 to 1,000 NMDG or imprisonment of up to 3 years.', [[500, 1000, '']]]]]
    ]
  };
  // Пороги кваліфікації (у разах ПСП): ст. 51 КУпАП; примітки 2–4 до ст. 185 КК.
  var T = EN ? {
    badge: 'Learning tool · not legal advice',
    conv: 'NMDG to hryvnias', n: 'Number of NMDG', yr: 'Year (for qualification amounts)',
    fine: 'As a fine', qual: 'For qualification (thresholds of damage, value)',
    fineN: '17 UAH × NMDG', qualN: function (y) { return 'tax social benefit for ' + y + ' = 50% of the subsistence minimum (' + fmt(PM[y]) + ' UAH) = ' + fmt(PM[y] / 2) + ' UAH × NMDG'; },
    art: 'Article', pick: 'Choose an article', part: 'Part', sanc: 'Sanction (unofficial translation)', inUah: 'Fine in hryvnias',
    upto: 'up to', who: { g: 'citizens', p: 'officials / sole traders' }, nofine: 'No fine in this sanction.',
    src: 'Full text (Ukrainian):', thr: 'What does the value of stolen property mean?', sum: 'Value of property, UAH',
    small: 'Amounts are rounded to kopiyky. The court chooses the penalty within the sanction; this is not a forecast of a decision.',
    code: { kupap: 'Code of Administrative Offences (CAO)', kk: 'Criminal Code (CC)' }
  } : {
    badge: 'Навчальний інструмент · не юридична консультація',
    conv: 'НМДГ у гривні', n: 'Кількість НМДГ', yr: 'Рік (для кваліфікації)',
    fine: 'Як штраф', qual: 'Для кваліфікації (розмір шкоди, вартість майна)',
    fineN: '17 грн × НМДГ', qualN: function (y) { return 'податкова соціальна пільга ' + y + ' р. = 50 % прожиткового мінімуму (' + fmt(PM[y]) + ' грн) = ' + fmt(PM[y] / 2) + ' грн × НМДГ'; },
    art: 'Стаття', pick: 'Оберіть статтю', part: 'Частина', sanc: 'Санкція (дослівно)', inUah: 'Штраф у гривнях',
    upto: 'до', who: { g: 'громадяни', p: 'посадові особи / ФОП' }, nofine: 'Штрафу в цій санкції немає.',
    src: 'Повний текст', thr: 'Що означає вартість викраденого майна?', sum: 'Вартість майна, грн',
    small: 'Суми округлено до копійок. Конкретне покарання в межах санкції обирає суд; це не прогноз рішення.',
    code: { kupap: 'КУпАП', kk: 'КК України' }
  };
  function fmt(x) { var s = (Math.round(x * 100) / 100).toFixed(2).replace(/\.00$/, ''); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, EN ? ',' : '\u202f'); return p.join(EN ? '.' : ','); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function uah(n) { return fmt(n * FINE) + (EN ? ' UAH' : ' грн'); }
  function fineLine(f) {
    var who = f[2] ? (T.who[f[2]] + ': ') : '';
    if (f[0] === 0) return who + T.upto + ' ' + uah(f[1]) + ' (' + T.upto + ' ' + fmt(f[1]) + (EN ? ' NMDG' : ' НМДГ') + ')';
    if (f[0] === f[1]) return who + uah(f[0]) + ' (' + fmt(f[0]) + (EN ? ' NMDG' : ' НМДГ') + ')';
    return who + uah(f[0]) + ' – ' + uah(f[1]) + ' (' + fmt(f[0]) + '–' + fmt(f[1]) + (EN ? ' NMDG' : ' НМДГ') + ')';
  }
  function years() { return Object.keys(PM).sort().reverse(); }
  function classify(x, y) {
    var m = PM[y] / 2, k = x / m, r = [];
    var A = URL.kupap + 'n292', B = URL.kk + 'n1209';
    var lk = function (u, t) { return '<a href="' + u + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + t + '</a>'; };
    if (k <= 0.5) r.push(EN ? 'Up to 0.5 NMDG: petty theft, ' + lk(A, 'Art. 51(1) CAO') + '.' : 'До 0,5 НМДГ: дрібне викрадення, ' + lk(A, 'ч. 1 ст. 51 КУпАП') + '.');
    else if (k <= 2) r.push(EN ? 'From 0.5 to 2 NMDG: petty theft, ' + lk(A, 'Art. 51(2) CAO') + '.' : 'Від 0,5 до 2 НМДГ: дрібне викрадення, ' + lk(A, 'ч. 2 ст. 51 КУпАП') + '.');
    else r.push(EN ? 'Above 2 NMDG: a criminal offence, e.g. theft under ' + lk(B, 'Art. 185(1) CC') + '.' : 'Понад 2 НМДГ: кримінальне правопорушення, наприклад крадіжка за ' + lk(B, 'ч. 1 ст. 185 КК') + '.');
    if (k >= 600) r.push(EN ? '600 NMDG or more: especially large scale (note 4 to Art. 185 CC).' : '600 НМДГ і більше: особливо великий розмір (примітка 4 до ст. 185 КК).');
    else if (k >= 250) r.push(EN ? '250 NMDG or more: large scale (note 3 to Art. 185 CC).' : '250 НМДГ і більше: великий розмір (примітка 3 до ст. 185 КК).');
    else if (k >= 100) r.push(EN ? '100 to 250 NMDG: may be significant damage, taking into account the victim’s financial situation (note 2 to Art. 185 CC).' : 'Від 100 до 250 НМДГ: може бути значна шкода з урахуванням матеріального становища потерпілого (примітка 2 до ст. 185 КК).');
    var head = EN ? fmt(x) + ' UAH = ' + fmt(k) + ' NMDG (1 NMDG = ' + fmt(m) + ' UAH in ' + y + ').' : fmt(x) + ' грн = ' + fmt(k) + ' НМДГ (1 НМДГ = ' + fmt(m) + ' грн у ' + y + ' р.).';
    return '<p class="zb-res">' + head + '</p><ul class="ps-list">' + r.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';
  }
  function mount(root) {
    var code = root.getAttribute('data-sankcii') === 'kk' ? 'kk' : 'kupap', list = DATA[code];
    root.classList.add('tz');
    var yopt = years().map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');
    var aopt = list.map(function (a, i) { return '<option value="' + i + '">' + (EN ? 'Art. ' : 'Ст. ') + a[0] + '. ' + esc(EN ? a[3] : a[2]) + '</option>'; }).join('');
    root.innerHTML =
      '<p class="tz-badge">' + T.badge + '</p>' +
      '<div class="tz-card sk-card"><h3 class="sk-h">' + T.art + ' ' + T.code[code] + '</h3>' +
      '<label class="sk-l">' + T.pick + '<select class="sk-art">' + aopt + '</select></label>' +
      '<div class="sk-out" aria-live="polite"></div></div>' +
      '<div class="tz-card sk-card"><h3 class="sk-h">' + T.conv + '</h3><div class="sk-row">' +
      '<label class="sk-l">' + T.n + '<input class="sk-n" type="number" inputmode="decimal" min="0" step="any" value="100"></label>' +
      '<label class="sk-l">' + T.yr + '<select class="sk-y">' + yopt + '</select></label></div>' +
      '<div class="sk-conv" aria-live="polite"></div></div>' +
      (code === 'kk' ? '<div class="tz-card sk-card"><h3 class="sk-h">' + T.thr + '</h3><div class="sk-row">' +
        '<label class="sk-l">' + T.sum + '<input class="sk-sum" type="number" inputmode="decimal" min="0" step="any" value="5000"></label>' +
        '<label class="sk-l">' + T.yr + '<select class="sk-y2">' + yopt + '</select></label></div><div class="sk-thr" aria-live="polite"></div></div>' : '') +
      '<p class="tz-small">' + T.small + '</p>';
    var $ = function (s) { return root.querySelector(s); };
    function art() {
      var a = list[+$('.sk-art').value], u = URL[code] + a[1];
      $('.sk-out').innerHTML = a[4].map(function (p) {
        return '<div class="sk-part"><p class="sk-pn"><b>' + (EN ? 'Part ' + p[0] : 'Частина ' + p[0]) + '.</b> ' + esc(EN ? p[2] : p[1]) + '</p>' +
          '<p class="sk-s"><span>' + T.sanc + ':</span> ' + esc(EN ? p[4] : p[3]) + '</p>' +
          (p[5].length ? '<p class="sk-f">' + T.inUah + ': <b>' + p[5].map(fineLine).join('; ') + '</b></p>' : '<p class="sk-f sk-nf">' + T.nofine + '</p>') + '</div>';
      }).join('') + '<p class="sk-src"><a href="' + u + '" target="_blank" rel="noopener"' + (EN ? ' hreflang="uk"' : '') + '>' + T.src + ' ' + (EN ? 'Art. ' + a[0] + ' ' + (code === 'kk' ? 'CC' : 'CAO') : 'ст. ' + a[0] + ' ' + T.code[code]) + ' →</a></p>';
    }
    function conv() {
      var n = parseFloat(String($('.sk-n').value).replace(',', '.')) || 0, y = $('.sk-y').value;
      $('.sk-conv').innerHTML = '<p class="zb-res">' + T.fine + ': <b>' + fmt(n * FINE) + (EN ? ' UAH' : ' грн') + '</b></p><p class="tz-small">' + T.fineN + '</p>' +
        '<p class="zb-res">' + T.qual + ': <b>' + fmt(n * PM[y] / 2) + (EN ? ' UAH' : ' грн') + '</b></p><p class="tz-small">' + T.qualN(y) + '</p>';
    }
    function thr() { if (!$('.sk-thr')) return; var x = parseFloat(String($('.sk-sum').value).replace(',', '.')) || 0; $('.sk-thr').innerHTML = classify(x, $('.sk-y2').value); }
    root.addEventListener('input', function () { conv(); thr(); });
    root.addEventListener('change', function () { art(); conv(); thr(); });
    art(); conv(); thr();
  }
  w.Sankcii = { DATA: DATA, PM: PM, FINE: FINE };
  d.addEventListener('DOMContentLoaded', function () { d.querySelectorAll('[data-sankcii]').forEach(mount); });
})(window, document);
