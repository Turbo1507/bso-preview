/* Юрстраницы (consent.html, legal-info.html): один адрес на все языки.
   Свой маленький словарь, а не общий i18n.js: тот синхронизирует планировки
   и пины Nuanu, здесь это не нужно. <title> всегда на английском. */
(function () {
  var JS = document.currentScript.src.replace(/[^/]*$/, '');
  var DICT = {
    ru: {
      "legal.back": "← Вернуться на сайт Black Sands Oasis",
      "consent.title": "Согласие на обработку персональных данных — Black Sands Oasis",
      "consent.h1": "Согласие на обработку персональных данных",
      "consent.intro": "Оставляя заявку на сайте, в мессенджере или на личной консультации, вы даёте согласие PT. UNIT NUANU PROPERTY (Jl Pantai Nyanyi No. 88, Beraban, Tabanan, Bali 80351, Indonesia) на обработку своих персональных данных на условиях, изложенных ниже.",
      "consent.h2_what": "Какие данные обрабатываются",
      "consent.what1": "Имя и контактные данные: телефон, мессенджер (WhatsApp/Telegram), email",
      "consent.what2": "Содержание обращения и запрошенные материалы (презентация, финансовая модель, планировки)",
      "consent.what3": "Технические данные браузера/устройства и куки при посещении сайта: для статистики и измерения рекламы, в том числе через Meta Pixel",
      "consent.h2_why": "Цели обработки",
      "consent.why1": "Обработка заявки и обратная связь по проекту Black Sands Oasis",
      "consent.why2": "Проведение консультаций, подбор юнита, отправка индивидуального предложения",
      "consent.why3": "Коммуникация по статусу сделки и объекта",
      "consent.why4": "Улучшение сайта и сервиса",
      "consent.h2_basis": "Правовое основание",
      "consent.basis": "Обработка осуществляется на основании вашего согласия и в объёме, необходимом для заключения и исполнения договора, в соответствии с Законом Республики Индонезия № 27 от 2022 года «О защите персональных данных» (UU No. 27/2022 tentang Pelindungan Data Pribadi).",
      "consent.h2_safety": "Защита данных",
      "consent.safety": "Данные хранятся в защищённых информационных системах с ограниченным доступом сотрудников по принципу необходимой достаточности. Компания применяет организационные и технические меры защиты, соразмерные характеру обрабатываемых данных.",
      "consent.h2_third": "Передача третьим лицам",
      "consent.third": "Компания не продаёт персональные данные третьим лицам. Подрядчики и партнёры, привлекаемые для обработки заявок (например, платёжные и коммуникационные сервисы), получают доступ только к данным, необходимым для выполнения своей задачи. Для измерения рекламы на сайте работает Meta Pixel (Meta Platforms): Meta получает технические данные о посещении и действиях на сайте по своей политике конфиденциальности.",
      "consent.h2_rights": "Ваши права",
      "consent.right1": "Запросить доступ к своим данным",
      "consent.right2": "Потребовать исправления неточных данных",
      "consent.right3": "Потребовать удаления данных",
      "consent.right4": "Ограничить обработку",
      "consent.right5": "Отозвать согласие в любой момент — это не влияет на законность обработки до отзыва",
      "consent.h2_operator": "Оператор данных",
      "consent.note": "Для отзыва согласия или вопросов по обработке данных — свяжитесь с нами через форму на сайте.",
      "docs.title": "Документы и разрешения — Black Sands Oasis",
      "docs.h1": "Документы и разрешения",
      "docs.intro": "Что оформлено по проекту Black Sands Oasis и что закрепляет договор.",
      "docs.h2_pbg": "Разрешение на строительство",
      "docs.pbg": "Разрешение PBG (Persetujuan Bangunan Gedung) получено. Его выдаёт правительство Индонезии, без него строить нельзя. Стройка идёт с февраля 2026 года.",
      "docs.h2_land": "Право на землю",
      "docs.land": "Leasehold 35 лет плюс гарантированное продление на 20 лет. Проект строится внутри кластера Nuanu на земле, предоставленной по договору с Wooden Fish Village (Nuanu).",
      "docs.h2_warranty": "Гарантии",
      "docs.w1": "25 лет на конструктив",
      "docs.w2": "5 лет на внутренние инженерные сети",
      "docs.w3": "1 год на отделку и технику",
      "docs.h2_deal": "Договоры",
      "docs.deal1": "Бронирование: депозит $1,500 закрепляет юнит и фиксирует цену на 14 дней. Депозит невозвратный.",
      "docs.deal2": "Покупка: 30% после подписания договоров, остальное по фиксированным датам. Характеристики юнита, сроки и условия записаны в договоре.",
      "docs.h2_dev": "Застройщик",
      "docs.dev_before": "PT. UNIT NUANU PROPERTY, компания с ограниченной ответственностью, зарегистрирована в Индонезии. Адрес и реквизиты на странице ",
      "docs.dev_link": "Юридическая информация",
      "docs.h2_copy": "Копии документов",
      "docs.copy_before": "Менеджер покажет разрешение, договоры и спецификацию юнита",
      "legal.title": "Юридическая информация — Black Sands Oasis",
      "legal.h1": "Юридическая информация",
      "legal.h2_company": "Реквизиты компании",
      "legal.company1": "PT. UNIT NUANU PROPERTY — компания с ограниченной ответственностью, учреждённая и действующая по законодательству Республики Индонезия.",
      "legal.company2": "Юридический адрес: Jl Pantai Nyanyi No. 88, Beraban, Tabanan, Bali 80351, Indonesia.",
      "legal.h2_activity": "Деятельность",
      "legal.activity": "Компания специализируется на девелопменте жилой и коммерческой недвижимости на Бали: проектирование, строительство и меблировка объектов, включая бренд UNIT.FURNITURE. Проект Black Sands Oasis реализуется в кластере Nuanu на земле, предоставленной по договору с Wooden Fish Village (Nuanu).",
      "legal.h2_materials": "Статус материалов сайта",
      "legal.mat1": "Все материалы на сайте (тексты, визуализации, рендеры, планировки, расчёты доходности) носят исключительно информационный характер и не являются публичной офертой.",
      "legal.mat2": "Визуализации могут отличаться от итогового результата строительства.",
      "legal.mat3": "Точные характеристики юнита, сроки и условия сделки фиксируются в договоре бронирования/купли-продажи, заключаемом индивидуально.",
      "legal.mat4": "Указанные на сайте цены — ориентировочные (prelaunch), в долларах США для справки; валюта расчётов фиксируется договором.",
      "legal.h2_ip": "Интеллектуальная собственность",
      "legal.ip": "Товарные знаки UNIT и UNIT.FURNITURE, структура сайта, тексты, фотографии и визуализации являются интеллектуальной собственностью компании либо используются на основании соответствующих прав/разрешений. Копирование и использование без согласия компании не допускается.",
      "legal.h2_pd": "Обработка персональных данных",
      "legal.pd_before": "Условия обработки персональных данных посетителей сайта и клиентов описаны отдельно — см. ",
      "legal.pd_link": "Согласие на обработку персональных данных",
      "legal.h2_contacts": "Контакты",
      "legal.contacts": "По юридическим вопросам и вопросам партнёрства: через форму на сайте или менеджера, указанного при обращении."
    },

    en: {
      "legal.back": "← Back to the Black Sands Oasis site",
      "consent.title": "Personal Data Consent — Black Sands Oasis",
      "consent.h1": "Personal Data Consent",
      "consent.intro": "By submitting a request on the site, in a messenger or at a personal consultation, you consent to PT. UNIT NUANU PROPERTY (Jl Pantai Nyanyi No. 88, Beraban, Tabanan, Bali 80351, Indonesia) processing your personal data on the terms set out below.",
      "consent.h2_what": "What data is processed",
      "consent.what1": "Name and contact details: phone, messenger (WhatsApp/Telegram), email",
      "consent.what2": "The content of your request and the materials you asked for (presentation, financial model, floor plans)",
      "consent.what3": "Technical browser/device data and cookies collected during your visit, for statistics and ad measurement, including via Meta Pixel",
      "consent.h2_why": "Purposes of processing",
      "consent.why1": "Handling your request and getting back to you about the Black Sands Oasis project",
      "consent.why2": "Running consultations, selecting a unit, sending an individual offer",
      "consent.why3": "Communication about the status of the deal and the property",
      "consent.why4": "Improving the site and the service",
      "consent.h2_basis": "Legal basis",
      "consent.basis": "Processing is carried out on the basis of your consent and to the extent required to conclude and perform the contract, in accordance with Law of the Republic of Indonesia No. 27 of 2022 on Personal Data Protection (UU No. 27/2022 tentang Pelindungan Data Pribadi).",
      "consent.h2_safety": "Data protection",
      "consent.safety": "Data is stored in secured information systems with employee access limited on a need-to-know basis. The company applies organisational and technical safeguards proportionate to the nature of the data processed.",
      "consent.h2_third": "Transfer to third parties",
      "consent.third": "The company does not sell personal data to third parties. Contractors and partners engaged to process requests (for example, payment and communication services) are given access only to the data required to perform their task. The site uses Meta Pixel (Meta Platforms) to measure advertising: Meta receives technical data about your visit and actions on the site under its own privacy policy.",
      "consent.h2_rights": "Your rights",
      "consent.right1": "Request access to your data",
      "consent.right2": "Request correction of inaccurate data",
      "consent.right3": "Request deletion of your data",
      "consent.right4": "Restrict processing",
      "consent.right5": "Withdraw consent at any time — this does not affect the lawfulness of processing before the withdrawal",
      "consent.h2_operator": "Data controller",
      "consent.note": "To withdraw your consent or ask a question about data processing, contact us through the form on the site.",
      "docs.title": "Documents and Permits — Black Sands Oasis",
      "docs.h1": "Documents and Permits",
      "docs.intro": "What is already in place for Black Sands Oasis and what the contract secures.",
      "docs.h2_pbg": "Building permit",
      "docs.pbg": "The PBG permit (Persetujuan Bangunan Gedung) has been obtained. It is issued by the Indonesian government and is required before any construction. Building has been under way since February 2026.",
      "docs.h2_land": "Land rights",
      "docs.land": "A 35-year leasehold plus a guaranteed 20-year extension. The project is being built inside the Nuanu cluster on land provided under an agreement with Wooden Fish Village (Nuanu).",
      "docs.h2_warranty": "Warranties",
      "docs.w1": "25 years on the structure",
      "docs.w2": "5 years on internal utilities",
      "docs.w3": "1 year on finishes and appliances",
      "docs.h2_deal": "Contracts",
      "docs.deal1": "Reservation: a $1,500 deposit secures the unit and fixes the price for 14 days. The deposit is non-refundable.",
      "docs.deal2": "Purchase: 30% after the contracts are signed, the rest on fixed dates. Unit specifications, timelines and terms are set out in the contract.",
      "docs.h2_dev": "Developer",
      "docs.dev_before": "PT. UNIT NUANU PROPERTY, a limited liability company registered in Indonesia. Address and details are on the page ",
      "docs.dev_link": "Company Legal Information",
      "docs.h2_copy": "Copies of documents",
      "docs.copy_before": "A manager will show you the permit, the contracts and the unit specifications",
      "legal.title": "Company Legal Information — Black Sands Oasis",
      "legal.h1": "Company Legal Information",
      "legal.h2_company": "Company details",
      "legal.company1": "PT. UNIT NUANU PROPERTY is a limited liability company incorporated and operating under the laws of the Republic of Indonesia.",
      "legal.company2": "Registered address: Jl Pantai Nyanyi No. 88, Beraban, Tabanan, Bali 80351, Indonesia.",
      "legal.h2_activity": "Activities",
      "legal.activity": "The company develops residential and commercial real estate in Bali: design, construction and furnishing of properties, including the UNIT.FURNITURE brand. Black Sands Oasis is being delivered inside the Nuanu cluster on land provided under an agreement with Wooden Fish Village (Nuanu).",
      "legal.h2_materials": "Status of the site materials",
      "legal.mat1": "All materials on the site (texts, visualisations, renders, floor plans, yield calculations) are for information only and do not constitute a public offer.",
      "legal.mat2": "Visualisations may differ from the final built result.",
      "legal.mat3": "The exact characteristics of a unit, timelines and terms of the deal are fixed in the reservation / purchase agreement concluded individually.",
      "legal.mat4": "Prices shown on the site are indicative (prelaunch) and quoted in US dollars for reference; the settlement currency is fixed in the contract.",
      "legal.h2_ip": "Intellectual property",
      "legal.ip": "The UNIT and UNIT.FURNITURE trademarks, the structure of the site, texts, photographs and visualisations are the intellectual property of the company or are used under the relevant rights/permissions. Copying and use without the company’s consent is not permitted.",
      "legal.h2_pd": "Personal data processing",
      "legal.pd_before": "The terms on which the personal data of site visitors and clients is processed are described separately — see ",
      "legal.pd_link": "Personal Data Consent",
      "legal.h2_contacts": "Contacts",
      "legal.contacts": "For legal and partnership enquiries: through the form on the site or the manager handling your request."
    }
  };

  /* остальные языки лежат в js/i18n-<код>.js вместе со словарём главной */
  window.BSO_LEGAL = window.BSO_LEGAL || {};
  var CODES = (window.bsoLang && window.bsoLang.codes) || ['en', 'ru'];

  function apply(lang) {
    var dict = DICT[lang] || window.BSO_LEGAL[lang];
    if (!dict) { load(lang); return; }
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var v = dict[k] != null ? dict[k] : DICT.en[k];
      if (v != null) el.textContent = v;
    });
    var back = document.getElementById('legalBack');
    if (back) back.href = (/^\/bso-preview\//.test(location.pathname) ? '/bso-preview/v2-texts/v28/' + (lang === 'ru' ? '' : lang + '/') : window.bsoLang ? window.bsoLang.url(lang) : '/') + '#footer';
    if (window.bsoLangSync) window.bsoLangSync(lang);
  }
  function load(lang) {
    var sc = document.createElement('script');
    sc.src = JS + 'i18n-' + lang + '.js?v=20261226';
    sc.onload = function () { if (window.BSO_LEGAL[lang]) apply(lang); };
    document.head.appendChild(sc);
  }

  /* язык: выбор в куки, иначе адрес, с которого пришли (/fr/ → fr), иначе EN */
  var lang = window.bsoLang && window.bsoLang.get();
  if (!lang) {
    var m = /(?:^|\/v28)\/([a-z]{2})\//.exec(document.referrer ? (new URL(document.referrer, location.href)).pathname : '');
    if (m && CODES.indexOf(m[1]) >= 0 && document.referrer.indexOf(location.host) >= 0) lang = m[1];
    else if (/\/v2-texts\/v28\/(index\.html)?([?#]|$)/.test(document.referrer) && document.referrer.indexOf(location.host) >= 0) lang = 'ru';
  }
  /* consent → legal-info: адрес уже без языка, держим его на время вкладки */
  try { if (!lang) lang = sessionStorage.getItem('bso_legal_lang'); if (lang) sessionStorage.setItem('bso_legal_lang', lang); } catch (e) {}
  apply(lang || 'en');
  document.addEventListener('bso:lang', function (e) {
    try { sessionStorage.setItem('bso_legal_lang', e.detail); } catch (x) {}
    apply(e.detail);
  });

  /* «← на сайт» — обычная ссылка на index.html#footer. history.back() не годится:
     после перехода consent → legal-info он уводил обратно на consent. */
})();
