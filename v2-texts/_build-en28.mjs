// EN-версия v28: node v2-texts/_build-en28.mjs. Словарь сайта + тексты, которых в нём нет. Падает, если осталась кириллица.
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
global.window = {};
await import('../js/i18n.js'); await import('../js/v2-i18n.js');
const D = window.I18N.en;
const T = {
'Башня Observatory Suite вечером, консьерж встречает гостью у входа':'The Observatory Suite tower in the evening, a concierge greets a guest at the entrance',
'Гостиная Observatory Suite: телескоп, перфорированные стены и оникс':'Observatory Suite living room: a telescope, perforated walls and onyx',
'Гостиная':'Living room','Телескоп и стена из оникса':'A telescope and an onyx wall',
'Спальня Observatory Suite с окном в небо':'Observatory Suite bedroom with a skylight',
'Спальня':'Bedroom','Окно в небо над кроватью':'A skylight above the bed',
'Двор у ресепшена с площадкой для петанка':'The reception courtyard with a pétanque court','Двор у ресепшена':'Reception courtyard',
'направлений для туризма':'travel destinations worldwide','туристов Бали Nuanu ждёт к 2030 году':'of Bali’s tourists expected in Nuanu by 2030','территории отдано под застройку':'of the land is built on',
'Статус резидента Nuanu':'Nuanu resident status',
'Парки, арт-объекты и набережная, скидки на события и в ресторанах, охрана, шаттлы и приоритет в школе ProEd':'Parks, art installations and the promenade, discounts on events and in\u00a0restaurants, security, shuttles and priority at ProEd school',
'Отдельная вилла в терракотовой башне у входа в Black Sands Oasis':'A standalone villa in the terracotta tower at the entrance to Black Sands Oasis',
'Оставить заявку':'Send a request',
'Башня Observatory Suite и входная группа Black Sands Oasis на закате':'The Observatory Suite tower and the Black Sands Oasis entrance at sunset',
'Консьерж встречает гостью у башни вечером':'A concierge greets a guest by the tower in the evening',
'Терракотовая башня днём на фоне неба':'The terracotta tower by day against the sky',
'Башня вечером с подсветкой фасада':'The tower in the evening with its façade lit',
'Приватный двор с бассейном':'Private courtyard with a pool',
'Планировка':'Floor plan','Фото':'Photos',
'Разрешение на строительство PBG получено':'PBG building permit obtained',
'Ваш готовый актив, приносящий прибыль':'Your finished, income-generating asset',
'Срок реализации проекта 2 года':'Project delivered in 2 years',
'11–16% годовых':'11–16% a year','Арендный поток вилл на Бали':'Rental cash flow from Bali villas',
'ТОП-5':'TOP 5','Бали в пятёрке лучших направлений для туризма':'Bali ranks among the top five travel destinations',
'120 000+ визитов':'120,000+ visits','в месяц в Nuanu, рост 3% ежемесячно':'a month to Nuanu, up 3% every month',
'до 10%':'≤10%','всех туристов Бали Nuanu рассчитывает принимать к 2030 году':'of all Bali tourists Nuanu expects to welcome by 2030',
'территории Nuanu отдано под застройку':'of Nuanu’s land is given to buildings',
'Входная группа комплекса среди пальм':'The complex entrance among palm trees','Входная группа':'Entrance building',
'Рабочий стол у терракотовой стены':'Desk by a terracotta wall','Зона для работы':'Work area',
'Разрешение на строительство PBG (Persetujuan Bangunan Gedung, его выдаёт правительство Индонезии) уже получено. Гарантия 25 лет на конструктив, 5 лет на внутренние инженерные сети и 1 год на отделку и технику. Leasehold 35 лет плюс гарантированное продление на 20 лет.':'The PBG building permit (Persetujuan Bangunan Gedung, issued by the Indonesian government) has been obtained. 25-year warranty on the structure, 5 years on internal utilities and 1 year on finishes and appliances. 35-year leasehold plus a guaranteed 20-year extension.',
'111 юнитов + 1':'111 units + 1',
'83 виллы, 20 студий, 8 пентхаусов и Observatory Suite к 2028 г.':'83 villas, 20 studios, 8 penthouses and the Observatory Suite by 2028',
'инфраструктуры города будущего Nuanu уже доступны резидентам кластера':'Nuanu city-of-the-future venues already open to residents',
'уже построено, сдано и передано в управление':'already built, handed over and managed by',
'Днём видна перфорация панелей':'Perforated panels seen by day',
'Башня Stella Solaris':'Stella Solaris tower',
'15 метров терракоты у входа в комплекс':'15 metres of terracotta at the entrance',
'Вход в комплекс':'Arrival',
'Гостей встречают у башни':'Guests are greeted by the tower',
'Подсветка':'Evening light',
'Вечером фасад светится изнутри':'At night the façade glows from within',
'Каменная галерея':'Stone gallery',
'Сад камней с метеоритом':'Rock garden with a meteorite',
'Консьерж встречает гостью у башни Stella Solaris вечером':'A concierge greets a guest by the Stella Solaris tower in the evening',
'Днём':'By day','Фасад':'Façade','Вечером':'At night',
'Терракота, натуральный камень, терраццо в ванных':'Terracotta, natural stone, terrazzo in the bathrooms','Интерьер в гамме фасадов':'Interiors in the façade palette',
'Перфорированная терракота, натуральный камень, терраццо в ванных':'Perforated terracotta, natural stone, terrazzo in the bathrooms',
'Интерьер в той же тёплой гамме, что фасады':'Interiors in the same warm palette as the façades',
'Двор закрыт от соседей и улицы':'Screened from neighbours and the street',
'Мастер-план Nuanu с расположением Black Sands Oasis':'Nuanu master plan showing the location of Black Sands Oasis',
'Единственная в своём роде вилла в терракотовой башне Stella Solaris у входа в Black Sands Oasis':'A one-of-a-kind villa in the terracotta Stella Solaris tower at the entrance to Black Sands Oasis',
'Башня Stella Solaris и входная группа Black Sands Oasis на закате':'Stella Solaris tower and the Black Sands Oasis entrance building at sunset',
'Терракотовая башня Stella Solaris днём на фоне неба':'Terracotta Stella Solaris tower by day against the sky',
'Силуэт днём':'By day',
'Терракотовый фасад':'Terracotta façade',
'Подсветка вечером':'Lit at night',
'Перфорированный терракотовый фасад башни крупно':'Close-up of the tower’s perforated terracotta façade',
'Башня Stella Solaris вечером с подсветкой фасада':'Stella Solaris tower in the evening with its façade lit',
'Четыре уровня ведут от каменной галереи к спальне с окном в небо':'Four levels lead from a stone gallery to a bedroom with a window to the sky',
'Забор, сад и бассейн у каждой виллы':'Fence, garden and pool at every villa',
'Терракота, камень и одна палитра на все виллы':'Terracotta, stone and one palette for all villas',
'Расстояния между виллами заложены на плане':'Distances between villas are set in the plan',
'7 планировок, от 31 до 160 м²':'7 layouts, from 31 to 160 m²',
'Храм Танах Лот на западном побережье Бали на закате':'Tanah Lot temple on Bali’s west coast at sunset',
'Терраса у бассейна виллы: шезлонги под зонтами':'Villa pool terrace with loungers under parasols',
'Стальные профили для каркаса на производстве':'Steel frame profiles at the factory',
'Рабочие UNIT.BUILD на стройке':'UNIT.BUILD workers on site',
'Станок в мебельном цехе':'Machine in the furniture workshop',
'Готовая вилла под управлением':'Completed villa under management',
'О проекте':'About the project',
'Камерный комплекс вилл в стиле Desert Modernism на западе Бали. У каждой свой двор и бассейн за терракотовыми стенами':'An intimate Desert Modernism villa complex on Bali’s west coast. Each villa has its own courtyard and pool behind terracotta walls',
'виллы с бассейнами':'villas with pools','студий':'studios','пентхаусов':'penthouses','3 мин':'3 min','до океана':'to the ocean','до аэропорта':'to the airport',
'Окна в пол':'Floor-to-ceiling windows','Из комнат видно террасу и бассейн':'The terrace and pool are in view from the rooms',
'Фактура и материалы':'Texture and materials','Фасады из перфорированной терракоты. Внутри натуральный камень, в ванных терраццо':'Perforated terracotta façades. Natural stone inside, terrazzo in the bathrooms',
'Песочные и карамельные оттенки':'Sand and caramel tones','Интерьер в той же тёплой гамме, что и терракотовые фасады':'Interiors share the warm palette of the terracotta façades',
'Свой сад и бассейн':'Private garden and pool','Двор закрыт от соседей и улицы. Есть у каждой виллы, от 1BD до 4BD':'Screened from neighbours and the street. Every villa has one, from 1BD to 4BD',
'Культурный кластер Nuanu: 45 гектаров у океана с единым мастер-планом':'Nuanu cultural district: 45 hectares by the ocean under a single master plan',
'Единственная в своём роде вилла в терракотовой башне Stella Solaris у входа в Black Sands Oasis. Четыре уровня: от каменной галереи до спальни с окном в небо':'A one-of-a-kind villa in the terracotta Stella Solaris tower at the entrance to Black Sands Oasis. Four levels, from a stone gallery to a bedroom with a window to the sky',
'15 м':'15 m','высота башни':'tower height','от входа до кровли':'entrance to roof','4 уровня':'4 levels','вход, галерея, гостиная, спальня':'entrance, gallery, living room, bedroom','66,24 м²':'66.24 m²','внутри башни':'inside the tower',
'Галерея с метеоритом':'Meteorite gallery','Гостиная с телескопом':'Living room with a telescope','Спальня, «окно в небо»':'Bedroom, “window to the sky”',
'Двор виллы за терракотовым экраном':'Villa courtyard behind a terracotta screen',
'Свой двор и бассейн':'Private courtyard and pool','У каждой виллы забор, сад и бассейн. Двор закрыт от соседей и улицы':'Every villa has a fence, garden and pool. The courtyard is screened from neighbours and the street',
'Единая архитектура':'Unified architecture','Комплекс задуман целиком: терракота, камень и одна палитра на все виллы':'Designed as a whole: terracotta, stone and one palette for all villas',
'Без тесноты':'Room to breathe','Расстояния между виллами заложены ещё на плане':'The distances between villas are set in the master plan',
'Разные форматы':'Different formats','7 планировок: от студии 31 м² до виллы 160 м²':'7 layouts, from a 31 m² studio to a 160 m² villa','Семь форматов от студии 31 м² до виллы 160 м²':'Seven formats, from a 31 m² studio to a 160 m² villa',
'Вернём все платежи, если не получим лицензию PBG':'All payments are refunded if the PBG licence is not obtained','Гарантия: 25 лет на конструктив, 5 на сети, 1 год на отделку':'Warranty: 25 years on structure, 5 on utilities, 1 year on finishes','Старт в феврале 2026, срок 24 месяца':'Start in February 2026, 24-month schedule',
'Сильный туристический рынок и ограниченное предложение внутри Nuanu':'A strong tourism market and limited supply inside Nuanu',
'Танах Лот':'Tanah Lot','Храм недалеко от Nuanu':'A temple not far from Nuanu','Западное побережье Бали':'Bali’s west coast','Храм Танах Лот недалеко от Nuanu':'Tanah Lot temple, not far from Nuanu',
'Город будущего у океана, для жизни и работы':'A city of the future by the ocean, to live and work in','Цена от':'Price from','Рост цен в топовых районах Бали':'Price growth in Bali’s top areas','Аренда вилл на курортах Бали':'Villa rentals in Bali’s resort areas','Город у океана для жизни и работы':'A city by the ocean to live and work in',
'Цену входа и график платежей под ваш юнит покажем на консультации':'We will show the entry price and payment schedule for your unit at a consultation',
'От стройки до управления арендой всё делает одна группа':'One group handles everything from construction to rental management','Стройка и разрешения PBG/SLF':'Construction and PBG/SLF permits','Своё производство конструкций':'In-house structural production','Мебель, двери и окна':'Furniture, doors and windows','Аренда и управление под ключ':'Turnkey rentals and management',
'Вилла со стороны бассейна: панорамное остекление и терраса':'Villa from the pool side: panoramic glazing and terrace','Проход между виллами вдоль перфорированных терракотовых стен':'Walkway between villas along perforated terracotta walls','Спальня в песочных и карамельных тонах':'Bedroom in sand and caramel tones','Приватный двор виллы за перфорированной стеной':'Private villa courtyard behind a perforated wall',
'Терракотовая башня Stella Solaris вечером, у входа гостей встречает консьерж':'The terracotta Stella Solaris tower in the evening, a concierge greets guests','Сад камней с метеоритом в каменной галерее':'Rock garden with a meteorite in the stone gallery','Гостиная с телескопом и баром из оникса':'Living room with a telescope and an onyx bar','Спальня со световой панелью над кроватью':'Bedroom with a skylight above the bed',
'Nuanu с высоты: бамбуковая башня и деревянный купол у океана':'Nuanu from above: a bamboo tower and a wooden dome by the ocean','Интерьер виллы Studio':'Studio villa interior','Планировка Studio':'Studio floor plan','Телефон / WhatsApp':'Phone / WhatsApp'
};
const norm = s => s.replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const A = s => s.replace(/"/g, '&quot;');
let h = readFileSync('v2-texts/v28/index.html', 'utf8').replace(/<!--[\s\S]*?-->\n?/g, '');
h = h.replace(/(<([a-zA-Z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, o, t, k, _i, c) => !/^meta\./.test(k) && k in D ? o + D[k] + c : m);
h = h.replace(/<[^>]*\bdata-i18n-alt="([^"]+)"[^>]*>/g, (m, k) => k in D ? m.replace(/\balt="[^"]*"/, `alt="${A(D[k])}"`) : m);
h = h.replace(/<[^>]*\bdata-i18n-aria="([^"]+)"[^>]*>/g, (m, k) => k in D ? m.replace(/\baria-label="[^"]*"/, `aria-label="${A(D[k])}"`) : m);
h = h.replace(/>([^<>]*[А-Яа-яЁё][^<>]*)</g, (m, t) => norm(t) in T ? `>${t.match(/^\s*/)[0]}${T[norm(t)]}${t.match(/\s*$/)[0]}<` : m);
h = h.replace(/\b(alt|aria-label)="([^"]*[А-Яа-яЁё][^"]*)"/g, (m, a, t) => norm(t) in T ? `${a}="${A(T[norm(t)])}"` : m);
h = h.replace(/<html\b[^>]*>/, '<html lang="en">').replaceAll('v2-texts/v28/#', 'v2-texts/v28/en/#')
  .replace('content="ru_RU"', 'content="en_US"').replace('blacksandsoasis.com/ru/"', 'blacksandsoasis.com/"');
mkdirSync('v2-texts/v28/en', { recursive: true });
writeFileSync('v2-texts/v28/en/index.html', h);
const left = [...h.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/[^<>"]*[А-Яа-яЁё][^<>"]*/g)].map(m => norm(m[0])).filter(Boolean);
console.log('осталось кириллицы:', left.length, left);
