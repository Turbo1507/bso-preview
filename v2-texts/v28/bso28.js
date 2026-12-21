/* Короткие слова и числа держим со следующим словом, чтобы не висели в конце строки. Работает для любого языка страницы */
function bsoTypo(root) {
  var N = '\u00a0', w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
  while ((n = w.nextNode())) {
    if (!/\S \S/.test(n.data) || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
    var t = n.data
      .replace(/(^|[\s\u00a0(«“])([A-Za-zА-Яа-яЁёÀ-ÿ]{1,2}|для|без|над|под|при|про|the|and|for) (?=\S)/g, '$1$2' + N)
      .replace(/([\s\u00a0])([A-Za-zА-Яа-яЁё]{1,2}) (?=\S)/g, '$1$2' + N)
      .replace(/([\s\u00a0])(в|к|с|у|о|и|а|на|by|to|of|in) $/, '$1$2' + N)
      .replace(/аэропорта Нгурах/, 'аэропорта' + N + 'Нгурах')
      .replace(/(\d) (?=[A-Za-zА-Яа-яЁё²]{1,9}(?![A-Za-zА-Яа-яЁё]))/g, '$1' + N);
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
    var B = window.BSO_NUANU_BADGE_PIN || { dot: [21.23, 20.8] };
    var items = [{ t: 'Black Sands Oasis', x: B.dot[0], y: B.dot[1], bso: true }].concat(NUANU_PINS.map(function (p) {
      var s = SHORT[p.en];
      return { t: s && lang === 'ru' ? s[0] : s && lang === 'en' ? s[1] : pinName(p, lang), full: pinName(p, lang), x: p.dot[0], y: p.dot[1] };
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
      it.px = Math.round(it.x / 100 * W); it.py = Math.round(it.y / 100 * H);
    });
    var G = 4, placed = [], dots = items.map(function (it) { return [it.px - 5, it.py - 5, it.px + 5, it.py + 5]; });
    function hit(a, b, g) { return a[0] < b[2] + g && b[0] < a[2] + g && a[1] < b[3] + g && b[1] < a[3] + g; }
    items.forEach(function (it, n) {
      var best = null;
      for (var k = 0; k < 12 && !best; k++) [-1, 1].some(function (dir) {
        var stem = 10 + k * 8;
        return [0, -.3, .3, -.5, .5].some(function (sh) {
          var x = Math.max(8, Math.min(W - it.cw - 8, Math.round(it.px - it.cw / 2 + sh * (it.cw - 16))));
          var y = dir < 0 ? it.py - stem - it.ch : it.py + stem;
          var r = [x, y, x + it.cw, y + it.ch];
          if (y < 8 || y + it.ch > H - 8 || x > it.px - 6 || x + it.cw < it.px + 6) return false;
          if (placed.some(function (p) { return hit(r, p, G); }) || dots.some(function (d, j) { return j !== n && hit(r, d, 1); })) return false;
          best = { r: r, dir: dir, stem: stem, x: x, y: y }; return true;
        });
      });
      if (!best) { it.el.remove(); return; }
      placed.push(best.r);
      placed.push([it.px - 1, best.dir < 0 ? best.y + it.ch : it.py, it.px + 1, best.dir < 0 ? it.py : best.y]);
      it.el.style.left = it.px + 'px'; it.el.style.top = it.py + 'px';
      it.el.children[0].style.left = (best.x - it.px) + 'px'; it.el.children[0].style.top = (best.y - it.py) + 'px';
      it.el.children[1].style.height = best.stem + 'px'; it.el.children[1].style.top = (best.dir < 0 ? -best.stem : 0) + 'px';
    });
  }
  var w = -1, sync = window.__bsoSyncNuanuPins;
  window.__bsoSyncNuanuPins = function (l) { if (sync) sync(l); render(); };
  function go() { if (wrap.clientWidth !== w) { w = wrap.clientWidth; render(); } }
  window.addEventListener('resize', go);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  go();
})();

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

/* в превью готовы RU и EN, список языков ведёт на их адреса */
document.querySelectorAll('[data-lang-opt="ru"],[data-lang-opt="en"]').forEach(function (a) {
  a.href = '/bso-preview/v2-texts/v28/' + (a.getAttribute('data-lang-opt') === 'en' ? 'en/' : '');
});

/* Лёгкое видео хиро на телефоне: v2.js ставит общий ролик, подменяем на ужатую копию */
(function () {
  var v = document.getElementById('heroVideo'), s = v && v.querySelector('source');
  if (!s) return;
  var src = s.getAttribute('src') || '';
  if (/^assets\/hero-tour/.test(src)) { s.setAttribute('src', 'v2-texts/v28/opt/' + src.replace('-2.mp4', '-3.mp4')); v.poster = 'v2-texts/v28/opt/assets/hero-tour-poster-mobile-3.jpg'; v.load(); v.play().catch(function () {}); }
})();
