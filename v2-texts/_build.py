# Копия прода (RU) с короткими текстами, дизайн как на проде. Для показа на Pages.
# Запуск из site/: python -I v2-texts/_build.py
import re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'v2-texts'
h = (root / 'ru' / 'index.html').read_text(encoding='utf-8')
NBSP = chr(160)

SHORT = r'(в|и|с|к|у|о|а|я|до|на|по|от|за|из|не|ни|для|без|при|под|над|про|об)'
def nb(t):
    # висячие предлоги к следующему слову, число к единице; внутри тегов не трогаем
    t = re.sub(r'(?<![\w<="/-])' + SHORT + r' (?![^<>]*>)', lambda m: m.group(1) + NBSP, t, flags=re.I)
    t = re.sub(r'(\d) (м²|мин|минут|метров|года|год|лет|га|гектаров|ч|м)(?![\w])', lambda m: m.group(1) + NBSP + m.group(2), t)
    return t

def rep(old, new):
    global h
    pat = re.escape(old).replace('\\ ', ' ').replace(' ', '[ ' + NBSP + ']')
    h2, n = re.subn(pat, lambda m: nb(new), h, count=1)
    if n < 1:
        sys.exit('не найдено: ' + old[:90])
    h = h2

def rx(pattern, new, flags=re.S):
    global h
    h2, n = re.subn(pattern, lambda m: new, h, flags=flags)
    if not n:
        sys.exit('regex не сработал: ' + pattern[:90])
    h = h2

# ---------- обвязка для Pages: свой base, без индексации, без пикселя и SEO прода
rep('<base href="/">', '<base href="/bso-preview/">\n<meta name="robots" content="noindex,nofollow">')
rx(r'<link rel="canonical"[^>]*>\n', '')
rx(r'<link rel="alternate" hreflang[^>]*>\n', '')
rx(r'<meta name="google-site-verification"[^>]*>\n', '')
rx(r'<script>\nwindow\.bsoPixel=.*?</script>\n', '<script>window.bsoPixel=function(){}</script>\n')
rx(r'<script type="application/ld\+json">.*?</script>\n', '')
h = h.replace('href="/ru/#', 'href="v2-texts/#').replace('href="/ru/"', 'href="v2-texts/"')
h = h.replace('href="/assets/', 'href="assets/')
h, n = re.subn(r'(<link rel="stylesheet" href="css/v2\.css[^"]*">\n)', lambda m: m.group(1) + '<link rel="stylesheet" href="v2-texts/prox.css?v=1">\n', h)
if n != 1:
    sys.exit('v2.css не найден')

# ---------- тексты (у изменённых снят data-i18n, иначе словарь вернёт старое)
# виллы
rep('<h3 data-i18n="villas.card1.t">Приватность в личном мини-оазисе</h3>', '<h3>Личный мини-оазис</h3>')
rep('<p data-i18n="villas.card1.p">Свой сад и бассейн, чтобы уединиться и чувствовать себя дома, в комфорте и безопасности</p>', '<p>Свой сад и бассейн</p>')
rep('<h3 data-i18n="villas.card2.t">Ощущение прохлады в жарком климате</h3>', '<h3>Прохлада в жарком климате</h3>')
rep('<p data-i18n="villas.card2.p">Вентиляция, тени, сценарии освещения и материалы: каждая деталь работает на ваш комфорт</p>', '<p>Тень, вентиляция и материалы</p>')
rep('<p data-i18n="villas.card4.p">Терракота, камень, терраццо и песочно-карамельная палитра вписывают виллы в ландшафт</p>', '<p>Терракота, камень, терраццо</p>')

# nuanu
rep('<p class="lead lead-wide reveal" data-i18n="nuanu.lead">Комплекс расположен в культурном кластере Nuanu площадью 45 гектаров на берегу океана с единым мастер-планом и городской инфраструктурой нового поколения</p>',
    '<p class="lead lead-wide reveal">Культурный кластер Nuanu: 45 гектаров у океана с единым мастер-планом</p>')
rx(r'\s*<p class="nuanu-caption"[^>]*>.*?</p>', '')
rep('<p data-i18n="nuanu.stat2.p">до Океана</p>', '<p>до океана</p>')
rep('<p data-i18n="nuanu.stat4.p">до Аэропорта (Ngurah Rai)</p>', '<p>до аэропорта</p>')

# stella solaris
rep('<p data-i18n="sig.p1">15-метровый арт-объект от известного архитектурного бюро, визуальная доминанта проекта</p>', '<p>15-метровый арт-объект у входа в комплекс</p>')

# частная территория: карточки остаются, в каждой одна мысль
rx(r'<h3 data-i18n="priv.card1.title">.*?</h3>\s*<p data-i18n="priv.card1.p">.*?</p>', nb('<h3>Единая архитектура</h3>\n        <p>Комплекс задуман целиком, а не собран из разных домов</p>'))
rx(r'<h3 data-i18n="priv.card2.title">.*?</h3>\s*<p data-i18n="priv.card2.p">.*?</p>', nb('<h3>Без тесноты</h3>\n        <p>Расстояния между виллами продуманы ещё на плане</p>'))
rx(r'<h3 data-i18n="priv.card3.title">.*?</h3>\s*<p data-i18n="priv.card3.p">.*?</p>', nb('<h3>Разные форматы</h3>\n        <p>От студии до семейной резиденции</p>'))

# планировки
rep('<p class="lead lead-wide reveal" data-i18n="plans.lead">В каждом формате ДНК проекта: архитектура, воздух, приватность. Для жизни, отдыха, workation и инвестиций</p>',
    '<p class="lead lead-wide reveal">Семь форматов от студии 31 м² до виллы 160 м²</p>')

# как купить
rep('<li data-i18n="stepsSticky.fact1">Возврат всех платежей, если лицензия PBG не получена</li>', '<li>Вернём все платежи, если не получим лицензию PBG</li>')
rep('<li data-i18n="stepsSticky.fact2">Гарантия 25 лет на конструктив, 5 лет на инженерные сети, 1 год на отделку</li>', '<li>Гарантия: 25 лет на конструктив, 5 на сети, 1 год на отделку</li>')
rep('<li data-i18n="stepsSticky.fact3">Стройка стартует в феврале 2026 и длится 24 месяца по договору</li>', '<li>Старт в феврале 2026, срок 24 месяца</li>')

# почему бали
rep('<p class="lead lead-wide reveal" data-i18n="invest.lead">Бали входит в число сильных туристических направлений мира, а Nuanu усиливает рост за счёт ограниченного предложения</p>',
    '<p class="lead lead-wide reveal">Сильный туристический рынок и ограниченное предложение внутри Nuanu</p>')
rep('<p data-i18n="invest.stat1.p">Ориентир роста стоимости недвижимости в топовых районах Бали</p>', '<p>Рост цен в топовых районах Бали</p>')
rep('<p data-i18n="invest.stat2.p">От краткосрочной аренды вилл на развитых курортах Бали</p>', '<p>Аренда вилл на курортах Бали</p>')
rep('<p data-i18n="invest.stat3.p">Современный город у океана с инфраструктурой для семьи, работы и творчества</p>', '<p>Город у океана для жизни и работы</p>')

# финмодель: без «доходности» и «окупаемости»
rep('<p data-i18n="fin.p">Цена входа, график платежей, прогноз доходности и сроки окупаемости: полную модель покажем на личной консультации</p>',
    '<p>Цену входа и график платежей под ваш юнит покажем на консультации</p>')

# группа UNIT.
rep('<p class="lead reveal" data-i18n="unitgrp.lead">Стройку, производство, мебель и управление Black Sands Oasis ведёт вся группа <b class="u5">UNIT.</b> под одной крышей</p>',
    '<p class="lead reveal">От стройки до управления арендой всё делает одна группа <b class="u5">UNIT.</b></p>')
rep('<p data-i18n="unitgrp.build">Строительная компания с лицензией на строительство и получение соответствующей документации (PBG/SLF)</p>', '<p>Стройка и разрешения PBG/SLF</p>')
rep('<p data-i18n="unitgrp.frames">Высокотехнологичное автоматизированное производство домовых конструкций</p>', '<p>Своё производство конструкций</p>')
rep('<p data-i18n="unitgrp.furniture">Производство корпусной и мягкой мебели, прочных дверей и панорамных окон для домов <b class="u5">UNIT.</b></p>', '<p>Мебель, двери и окна</p>')
rep('<p data-i18n="unitgrp.space">Все вопросы по сдаче в аренду и управлению недвижимостью закрываются под ключ, без участия инвестора</p>', '<p>Аренда и управление под ключ</p>')

# ---------- карта: прод не даёт встраивать, клик открывает карту прода в новой вкладке
emb = (root / 'js' / 'bso3d-embed.js').read_text(encoding='utf-8').replace("'/3d/", "'https://blacksandsoasis.com/3d/").replace("return fetch(u, { priority: 'low', credentials: 'same-origin' }).catch(function () {});", "return Promise.resolve();")
(out / 'bso3d-embed.js').write_text(emb, encoding='utf-8')
rx(r'<script src="js/bso3d-embed\.js[^"]*"></script>',
   '<script>document.addEventListener("click",function(e){var a=e.target.closest(".js-map-open,#bso3d");'
   'if(!a)return;e.preventDefault();e.stopImmediatePropagation();'
   'window.open("https://blacksandsoasis.com/3d/index.html?lang=ru","_blank","noopener")},true)</script>\n'
   '<script src="v2-texts/bso3d-embed.js?v=1"></script>')

# ---------- правки Владимира 23.11
# второй блок: «Минимализм…» и «Виллы в комплексе будущего» сливаются в один блок «О проекте» как у Спейса
about = nb((out / 'about.html').read_text(encoding='utf-8'))
rx(r'<section class="section" id="architecture">.*?<section class="section villas" id="villas">.*?</section>\n', about)
h = h.replace('href="v2-texts/#architecture"', 'href="v2-texts/#about"')
# нижняя липкая полоса «Получить презентацию» + WhatsApp на телефоне убрана
rx(r'<!-- mobile cta -->\n<div class="mob-cta">.*?\n</div>\n', '')
rep('<link rel="stylesheet" href="v2-texts/prox.css?v=1">', '<link rel="stylesheet" href="v2-texts/prox.css?v=1">\n<link rel="stylesheet" href="v2-texts/about.css?v=1">')
rep('<script src="v2-texts/bso3d-embed.js?v=1"></script>', '<script src="v2-texts/bso3d-embed.js?v=1"></script>\n<script src="v2-texts/about.js?v=1"></script>')

(out / 'index.html').write_text(h, encoding='utf-8')
print('v2-texts/index.html', len(h))
