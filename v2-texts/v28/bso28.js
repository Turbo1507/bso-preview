/* Короткие слова и числа держим со следующим словом, чтобы не висели в конце строки. Работает для любого языка страницы */
function bsoTypo(root) {
  var N = '\u00a0', w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
  while ((n = w.nextNode())) {
    if (!/\S \S/.test(n.data) || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
    var t = n.data
      .replace(/(^|[\s\u00a0(«“])([A-Za-zА-Яа-яЁёІіЇїЄєҐґÀ-ÿĞğİıŞş]{1,2}|для|без|над|под|при|про|від|між|the|and|for|les|des|une|sur|par|los|las|del|con|por|para|gli|dei|del|per|een|het|van|met|voor|dan|di) (?=\S)/g, '$1$2' + N)
      .replace(/([\s\u00a0])([A-Za-zА-Яа-яЁёІіЇїЄєҐґÀ-ÿĞğİıŞş]{1,2}) (?=\S)/g, '$1$2' + N)
      .replace(/([\s\u00a0])(в|к|с|у|о|и|а|на|by|to|of|in) $/, '$1$2' + N)
      .replace(/аэропорта Нгурах/, 'аэропорта' + N + 'Нгурах')
      .replace(/(\d) (?=[A-Za-zА-Яа-яЁёІіЇїЄєҐґÀ-ÿĞğİıŞş²]{1,9}(?![A-Za-zА-Яа-яЁёІіЇїЄєҐґÀ-ÿĞğİıŞş]))/g, '$1' + N);
    if (t !== n.data) n.data = t;
  }
}
document.querySelectorAll('section, footer').forEach(bsoTypo);

/* Единицы в плитках с цифрами мельче числа: «3 мин», «15 м», «4 уровня» */
document.querySelectorAll('.c-stat b').forEach(function (b) {
  var m = /^([\d.,+]+)[\s\u00a0]+(\D.*)$/.exec(b.textContent.trim());
  if (!m) return;
  var u = document.createElement('small');
  u.textContent = '\u00a0' + m[2];
  b.textContent = m[1];
  b.appendChild(u);
});

/* Точки под лентами: одна на каждую позицию, до которой лента доезжает */
document.querySelectorAll('.c-track').forEach(function (track) {
  var dots = document.getElementById(track.dataset.dots);
  if (!dots) return;
  var pos = [], w = -1;
  function upd() {
    var idx = 0, best = Infinity;
    pos.forEach(function (p, k) { var d = Math.abs(p - track.scrollLeft); if (d < best) { best = d; idx = k; } });
    Array.prototype.forEach.call(dots.children, function (d, j) { d.classList.toggle('on', j === idx); });
  }
  function build() {
    var max = track.scrollWidth - track.clientWidth, c = track.children;
    pos = [];
    if (max > 8) for (var i = 0; i < c.length; i++) {
      var p = Math.min(c[i].offsetLeft - c[0].offsetLeft, max);
      if (!pos.length || p - pos[pos.length - 1] > 8) pos.push(p);
    }
    dots.innerHTML = pos.length > 1 ? pos.map(function () { return '<span></span>'; }).join('') : '';
    upd();
  }
  track.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; build(); } });
  w = innerWidth; build();
});

/* Чипы на мастер-плане: точка на объекте, ножка и подпись. Высоту ножки подбираем так,
   чтобы подписи не налезали друг на друга и не выходили за кадр. Координаты точек из NUANU_PINS (main.js) */
(function () {
  var wrap = document.getElementById('nuPins');
  if (!wrap || typeof NUANU_PINS === 'undefined') return;
  var SHORT = {
    'International School, Kindergarten, Children’s Creativity Village': ['Международная школа', 'International School'],
    'Art Venue for Events': ['Арт-площадка', 'Art Venue'],
    'Pool in the Utopia Cave': ['Бассейн Utopia', 'Utopia Pool'],
    'Restaurant Beer Garden': ['Beer Garden', 'Beer Garden'],
    'Luna Beach Club': ['Luna Beach Club', 'Luna Beach Club'],
    'Thk Tower': ['THK Tower', 'THK Tower'],
    'Aurora Media Park': ['Медиапарк Aurora', 'Aurora Media Park']
  };
  function render() {
    var lang = window.__bsoLang || document.documentElement.lang || 'en';
    var W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W) return;
    var L7 = { 'International School, Kindergarten, Children’s Creativity Village': 'pins.school', 'Art Venue for Events': 'pins.art', 'Pool in the Utopia Cave': 'pins.pool' };
    /* кадр 2:1 обрезан по рамке (object-fit:cover, object-position 50% 25%): точки считаем от целого снимка */
    var iw = Math.max(W, H * 2), ih = iw / 2, CROP = .25;
    var B = window.BSO_NUANU_BADGE_PIN || { dot: [21.23, 20.8] };
    var items = [{ t: 'Black Sands Oasis', x: B.dot[0], y: B.dot[1], bso: true }].concat(NUANU_PINS.map(function (p) {
      var s = SHORT[p.en];
      return { t: s && lang === 'ru' ? s[0] : s && (lang === 'en' || !L7[p.en]) ? s[1] : L7[p.en] ? window.bsoT(L7[p.en]) || pinName(p, lang) : pinName(p, lang), full: pinName(p, lang), x: p.dot[0], y: p.dot[1] };
    }));
    wrap.innerHTML = '';
    items.forEach(function (it) {
      var e = document.createElement('span');
      e.className = 'nu-pin' + (it.bso ? ' nu-pin--bso' : '');
      e.innerHTML = '<span class="nu-chip"></span><i class="nu-stem"></i><i class="nu-dot"></i>';
      e.firstChild.textContent = it.t;
      if (it.full && it.full !== it.t) e.title = it.full;
      wrap.appendChild(e);
      it.el = e; it.cw = Math.ceil(e.firstChild.offsetWidth); it.ch = e.firstChild.offsetHeight;
      it.px = Math.round(it.x / 100 * iw - (iw - W) / 2); it.py = Math.round(it.y / 100 * ih - (ih - H) * CROP);
    });
    var G = 4, dots = items.map(function (it) { return [it.px - 5, it.py - 5, it.px + 5, it.py + 5]; });
    function hit(a, b, g) { return a[0] < b[2] + g && b[0] < a[2] + g && a[1] < b[3] + g && b[1] < a[3] + g; }
    /* раскладка подписей: сначала строго, ножка не перечёркивает чужую подпись; не встали все — другой порядок */
    function solve(order, strict) {
      var placed = [], res = [];
      order.forEach(function (n) {
        var it = items[n], best = null;
        for (var k = 0; k < 12 && !best; k++) [-1, 1].some(function (dir) {
          var stem = 10 + k * 8;
          return [0, -.3, .3, -.5, .5].some(function (sh) {
            var x = Math.max(8, Math.min(W - it.cw - 8, Math.round(it.px - it.cw / 2 + sh * (it.cw - 16))));
            var y = dir < 0 ? it.py - stem - it.ch : it.py + stem;
            var r = [x, y, x + it.cw, y + it.ch];
            if (y < 8 || y + it.ch > H - 8 || x > it.px - 6 || x + it.cw < it.px + 6) return false;
            var leg = [it.px - 1, dir < 0 ? y + it.ch : it.py, it.px + 1, dir < 0 ? it.py : y];
            if (placed.some(function (p) { return hit(r, p, G) || (strict && hit(leg, p, 1)); }) || dots.some(function (d, j) { return j !== n && hit(r, d, 1); })) return false;
            best = { n: n, r: r, leg: leg, dir: dir, stem: stem, x: x, y: y }; return true;
          });
        });
        if (best) { res.push(best); placed.push(best.r, best.leg); }
      });
      return res;
    }
    var base = items.map(function (_, n) { return n; }), out = solve(base, true), seed = 7;
    for (var tr = 0; tr < 300 && out.length < items.length; tr++) {
      var ord = base.slice();
      for (var q = ord.length - 1; q > 1; q--) { seed = (seed * 1103515245 + 12345) % 2147483648; var m = 1 + seed % q, tmp = ord[q]; ord[q] = ord[m]; ord[m] = tmp; }
      var alt = solve(ord, true); if (alt.length > out.length) out = alt;
    }
    if (out.length < items.length) { var soft = solve(base, false); if (soft.length > out.length) out = soft; }
    var ok = {};
    out.forEach(function (b) {
      var it = items[b.n]; ok[b.n] = 1;
      it.el.style.left = it.px + 'px'; it.el.style.top = it.py + 'px';
      it.el.children[0].style.left = (b.x - it.px) + 'px'; it.el.children[0].style.top = (b.y - it.py) + 'px';
      it.el.children[1].style.height = b.stem + 'px'; it.el.children[1].style.top = (b.dir < 0 ? -b.stem : 0) + 'px';
    });
    items.forEach(function (it, n) { if (!ok[n]) it.el.remove(); });
  }
  var w = '', sync = window.__bsoSyncNuanuPins;
  window.__bsoSyncNuanuPins = function (l) { if (sync) sync(l); render(); };
  function go() { var s = wrap.clientWidth + 'x' + wrap.clientHeight; if (s !== w) { w = s; render(); } }
  window.addEventListener('resize', go);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  go();
})();

/* Этажи на схеме стоят рядом, первый слева: в столбик схема не влезала в кадр по высоте */
if (typeof buildFloorsSVG === 'function' && typeof FLOOR_LAYOUTS !== 'undefined') {
  var bsoFloors = buildFloorsSVG;
  buildFloorsSVG = function (layout, lang, labels) {
    var svg = bsoFloors(layout, lang, labels);
    var isPlan = Object.keys(FLOOR_LAYOUTS).some(function (k) { return FLOOR_LAYOUTS[k].plan === layout; });
    if (!isPlan) return svg;
    var a = layout.f1, b = layout.f2, gap = 120, H = Math.max(a.h, b.h), im = svg.querySelectorAll('image');
    var names = FLOOR_LABEL_TEXT[lang] || { f1: window.bsoT('floor.f1'), f2: window.bsoT('floor.f2') };
    svg.querySelectorAll('text').forEach(function (x) { x.remove(); });
    [[im[1], a, 0, names.f1], [im[0], b, a.w + gap, names.f2]].forEach(function (r) {
      r[0].setAttribute('x', r[2]); r[0].setAttribute('y', H - r[1].h);
      var x = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      x.setAttribute('x', r[2] + r[1].w / 2); x.setAttribute('y', H + 64);
      x.setAttribute('text-anchor', 'middle'); x.textContent = r[3];
      svg.appendChild(x);
    });
    svg.setAttribute('viewBox', '0 0 ' + (a.w + b.w + gap) + ' ' + (H + 76));
    return svg;
  };
}

/* Планировки: у студии та же сетка 4×2, что у остальных форматов */
if (typeof COLLAGE_LAYOUTS !== 'undefined') {
  COLLAGE_LAYOUTS.studio = { cols: '1fr 1fr 1fr 1fr', rows: '293px 293px', tiles: [
    { photoIdx: 3, col: '1 / 3', row: '1 / 3' },
    { photoIdx: 1, col: '3', row: '1' },
    { photoIdx: 4, col: '3', row: '2', isTopview: true },
    { photoIdx: 2, col: '4', row: '1 / 3' }
  ] };
  renderPlan('studio', window.__bsoLang || document.documentElement.lang || 'en');
}

/* в превью у языков свои адреса, русский в корне v28 */
document.querySelectorAll('[data-lang-opt]').forEach(function (a) {
  var l = a.getAttribute('data-lang-opt');
  a.href = '/bso-preview/v2-texts/v28/' + (l === 'ru' ? '' : l + '/');
});

/* Лёгкое видео хиро на телефоне: v2.js ставит общий ролик, подменяем на ужатую копию */
(function () {
  var v = document.getElementById('heroVideo'), s = v && v.querySelector('source');
  if (!s) return;
  var src = s.getAttribute('src') || '';
  if (/^assets\/hero-tour/.test(src)) { s.setAttribute('src', 'v2-texts/v28/opt/' + src); v.poster = 'v2-texts/v28/opt/assets/hero-tour-poster-mobile.jpg'; v.load(); v.play().catch(function () {}); }
})();

/* Планировки для скринридера: выбранный формат, что покажет кнопка, название схемы */
(function () {
  var btn = document.getElementById('plansToggleBtn'), tabs = document.getElementById('plansTabs'), box = document.getElementById('plansTogglePanel');
  if (!btn || !tabs || !box) return;
  function sync() {
    var open = btn.getAttribute('aria-expanded') === 'true', tip = btn.querySelector(open ? '.pt-tip--open' : '.pt-tip--closed');
    tabs.querySelectorAll('.plans-tab').forEach(function (t) { t.setAttribute('aria-pressed', t.classList.contains('is-active') || t.classList.contains('active') ? 'true' : 'false'); });
    if (tip) btn.setAttribute('aria-label', tip.textContent);
    var svg = box.querySelector('svg.plan-floors-svg'), n = document.getElementById('planName');
    if (svg && n) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', n.textContent); }
  }
  [btn, tabs].forEach(function (e) { e.addEventListener('click', function () { setTimeout(sync, 0); }); });
  sync();
})();

/* Клавиатура: Esc закрывает меню, фокус уходит в форму заявки и возвращается к кнопке */
(function () {
  var burger = document.getElementById('burger'), modal = document.getElementById('leadModal'), from = null;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger && document.body.classList.contains('menu-open')) { burger.click(); burger.focus(); }
  });
  if (!modal) return;
  var box = modal.querySelector('form');
  if (box) box.setAttribute('tabindex', '-1');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.js-lead-open');
    if (a) from = a;
  }, true);
  var was = modal.classList.contains('is-open');
  new MutationObserver(function () {
    var open = modal.classList.contains('is-open');
    if (open === was) return;
    was = open;
    // фокус на саму форму, а не в поле: на телефоне не выскакивает клавиатура
    if (open) setTimeout(function () { if (box && !modal.contains(document.activeElement)) box.focus({ preventScroll: true }); }, 60);
    else if (from && from.offsetWidth) from.focus({ preventScroll: true });
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();

/* заявка из блока Observatory: в комментарии сразу видно, о чём она */
(() => {
  const cta = document.querySelector('.ot-cta'), t = document.querySelector('#leadForm textarea[name="comment"]');
  if (cta && t) cta.addEventListener('click', () => { if (!t.value.trim()) t.value = 'Observatory Suite'; });
})();

/* форму открыли снова: старое «Спасибо» или ошибка не висят */
document.querySelectorAll('.js-lead-open').forEach(el => el.addEventListener('click', () => {
  const s = document.querySelector('#leadForm [data-status]');
  if (s) { s.textContent = ''; s.className = 'lead-status'; }
}));

/* цифры в контактах: колонка по ширине своего текста, иначе линия липнет к следующей цифре */
(() => {
  const box = document.querySelector('.ct-stats'); if (!box) return;
  const cols = [...box.children], r = document.createRange();
  const fit = () => {
    box.style.gridTemplateColumns = ''; box.style.columnGap = '';
    if (innerWidth <= 767) return;
    const left = cols.map((c) => c.getBoundingClientRect().left);
    const w = cols.map((c, i) => Math.ceil(Math.max(...[...c.querySelectorAll(':scope > b, :scope > span')].map((e) => { r.selectNodeContents(e); return r.getBoundingClientRect().right - left[i]; }))) + 1);
    const gap = Math.floor((box.clientWidth - w.reduce((a, b) => a + b, 0)) / (cols.length - 1));
    if (gap < 40) return;
    box.style.gridTemplateColumns = w.map((x) => x + 'px').join(' ');
    box.style.columnGap = gap + 'px';
    box.style.setProperty('--ln', -Math.round(gap / 2) + 'px');
  };
  let was = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== was) { was = innerWidth; fit(); } });
  fit(); addEventListener('load', fit); if (document.fonts) document.fonts.ready.then(fit);
})();
