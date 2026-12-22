// Двойник Босса, автоматическая часть: ловит то, за что он уже ругал и чего не видят остальные скрипты.
// node v2-texts/v28/twin.cjs [ru|en|all] ; ONLY=390,1440 — только эти ширины. Вкладки идут по три, прогон около минуты.
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
const base = process.env.BASE || 'http://localhost:8794/bso-preview/v2-texts/v28/';
const L = (process.env.LANGS ? process.env.LANGS.split(',').map((x) => x + '/') : null) || { ru: [''], en: ['en/'], all: ['', 'en/'] }[process.argv[2] || 'all'];
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number);
const SIZES = [[360, 640], [390, 664], [768, 1024], [1024, 768], [1280, 560], [1280, 690], [1440, 606], [1440, 663], [1440, 790], [1920, 945]].filter(([w]) => !ONLY.length || ONLY.includes(w));
const check = () => {
  const o = [], R = (e) => e.getBoundingClientRect(), T = (e) => e.textContent.replace(/\s+/g, ' ').trim();
  const vis = (e) => e && e.offsetParent && R(e).width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const ink = (box) => { const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), r = { t: 1e9, b: -1e9 }; let n; while ((n = w.nextNode())) { if (!n.data.trim() || !vis(n.parentElement)) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) { r.t = Math.min(r.t, q.top); r.b = Math.max(r.b, q.bottom); } } for (const v of box.querySelectorAll('svg')) if (R(v).width) { r.t = Math.min(r.t, R(v).top); r.b = Math.max(r.b, R(v).bottom); } return r; };
  const secs = [...document.querySelectorAll('body section[id]')];
  const CARD = '.c-photo,.c-stat,.c-row,.st-card,.tm-card,.gr-item,.fi-card,.nu-res,.nu-map';
  for (const s of secs) {
    const cards = [...s.querySelectorAll(CARD)].filter(vis);
    // карточки слиплись или наехали
    for (let i = 0; i < cards.length; i++) for (let j = 0; j < cards.length; j++) {
      const a = R(cards[i]), b = R(cards[j]); if (i === j || cards[i].contains(cards[j]) || cards[j].contains(cards[i])) continue;
      if (a.left < b.right - 4 && b.left < a.right - 4) { const g = b.top - a.bottom; if (g > -40 && g < 7) o.push('карточки вплотную ' + s.id + ' ' + Math.round(g) + ' «' + T(cards[i]).slice(0, 14) + '» / «' + T(cards[j]).slice(0, 14) + '»'); }
    }
    // полупустая плитка; шаги покупки высокие по просьбе Босса 19.12
    for (const c of cards) { if (c.matches('.c-photo,.nu-map,.gr-item,.tm-card,.fi-card,.st-card')) continue; const r = R(c), k = ink(c); if (r.height > 150 && (k.b - k.t) / r.height < .36) o.push('полупустая плитка ' + s.id + ' «' + T(c).slice(0, 18) + '» ' + Math.round(k.b - k.t) + ' из ' + Math.round(r.height)); }
    // соседние колонки одного ряда заканчиваются на одной линии
    for (const g of s.querySelectorAll('.nu-grid,.ab-grid,.iv-wrap,.tr-grid,.ob-photos,.st-list,.gr-grid,.tm-grid')) {
      if (!vis(g) || getComputedStyle(g).display !== 'grid') continue;
      const kids = [...g.children].flatMap((k) => (getComputedStyle(k).display === 'contents' ? [...k.children] : [k])).filter(vis), top = kids.filter((k) => Math.abs(R(k).top - R(kids[0]).top) < 2);
      const low = kids.map((k) => (k.matches('.nu-map') ? k.querySelector('.nu-map-in') : k)).map((k) => R(k).bottom), last = Math.max(...low);
      if (top.length === kids.length && kids.length > 1 && last - Math.min(...low) > 2) o.push('ряд неровный снизу ' + s.id + ' на ' + Math.round(last - Math.min(...low)));
    }
    // подпись повторяет заголовок блока
    const h2 = s.querySelector('h2'); if (h2) for (const h of s.querySelectorAll('h3')) if (vis(h) && T(h).toLowerCase() === T(h2).toLowerCase()) o.push('подпись повторяет заголовок ' + s.id);
    // цифра крупнее заголовка блока
    if (h2) for (const b of s.querySelectorAll('.c-stat b,.ct-stats b')) { if (vis(b) && parseFloat(getComputedStyle(b).fontSize) > parseFloat(getComputedStyle(h2).fontSize) * 1.25) { o.push('цифра крупнее заголовка ' + s.id + ' ' + getComputedStyle(b).fontSize + ' > ' + getComputedStyle(h2).fontSize); break; } }
    // кнопки одного блока одной высоты
    const hs = new Set([...s.querySelectorAll('.btn')].filter(vis).map((b) => Math.round(R(b).height))); if (hs.size > 1) o.push('кнопки разной высоты ' + s.id + ' ' + [...hs]);
    // узкая колонка слов: подпись рассыпалась на 4+ строк
    for (const x of s.querySelectorAll('.c-photo-t p,.c-stat span,.st-card p,.c-row p')) if (vis(x)) { const n = Math.round((R(x).height + 6) / parseFloat(getComputedStyle(x).lineHeight)); if (n > 3) o.push('подпись в ' + n + ' строки «' + T(x).slice(0, 22) + '»'); }
  }
  // запреты по словам и картинкам
  const body = document.body.innerText;
  for (const [re, m] of [[/stella|solaris|стелл?а/i, 'Stella Solaris'], [/единственн|one-of-a-kind/i, '«единственная»'], [/пустынн\S+ модернизм/i, 'пустынный модернизм'], [/рассрочк|окупаемост|installment|payback/i, 'финмодель'], [/clubhouse/i, 'Clubhouse'], [/ · /, 'средняя точка'], [/полный возврат|full refund/i, 'возврат депозита']]) if (re.test(body)) o.push('запрещено: ' + m);
  for (const i of document.images) if (/stella-solaris|gal-clubhouse|tower-day|tower-facade|why-bali-coast/.test(i.currentSrc || i.src)) o.push('не та башня ' + i.src.split('/').pop());
  for (const i of document.querySelectorAll('#observatory img')) if (/obs-(living|bedroom|onyx|meteorite)/.test(i.src)) o.push('интерьер в блоке про башню ' + i.src.split('/').pop());
  if (/\/en\//.test(location.pathname) && /[а-яё]/i.test([...document.querySelectorAll('section,footer')].map((e) => e.innerText).join(''))) o.push('кириллица в EN');
  // текст на фото: что лежит под буквами
  const on = [...document.querySelectorAll('.c-photo-t h3,.c-photo-t p,figcaption.c-photo-t,.ct .lead,.ct h2,.ct-stats span,.hero-sub')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).map((e) => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(), c = getComputedStyle(e); return { t: T(e).slice(0, 22), x: q.left + scrollX, y: q.top + scrollY, w: q.width, h: q.height, c: c.color, big: parseFloat(c.fontSize) >= 24 }; });
  return { o: [...new Set(o)], on };
};
const contrast = async (pg, on, W) => {
  if (!on.length) return [];
  await pg.addStyleTag({ content: '.c-photo-t,.ct h2,.ct .lead,.ct-stats,.hero-in,.site-header,.cookie-note{color:transparent!important}.c-photo-t *,.ct h2 *,.ct .lead *,.ct-stats *,.hero-in *{color:transparent!important}.site-header,.cookie-note{display:none!important}' });
  const out = [];
  for (const q of on) {
    if (q.x < 0 || q.x + q.w > W || q.w < 4) continue;
    const png = await pg.screenshot({ encoding: 'base64', clip: { x: q.x, y: q.y, width: q.w, height: q.h }, captureBeyondViewport: true });
    const r = await pg.evaluate(async (d, col) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const a = x.getImageData(0, 0, c.width, c.height).data, f = col.match(/[\d.]+/g).map(Number), al = f[3] === undefined ? 1 : f[3];
      const lum = (v) => { v = v.map((z) => ((z /= 255) <= .03928 ? z / 12.92 : ((z + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const k = []; for (let i = 0; i < a.length; i += 16) { const g = [a[i], a[i + 1], a[i + 2]], l = lum(g), t = lum(g.map((z, j) => z * (1 - al) + f[j] * al)); k.push((Math.max(l, t) + .05) / (Math.min(l, t) + .05)); }
      k.sort((m, n) => m - n); return k[Math.floor(k.length * .05)];
    }, png, q.c);
    if (r < (q.big ? 3 : 4.5)) out.push('контраст ' + r.toFixed(1) + ' «' + q.t + '»');
  }
  return out;
};
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const jobs = L.flatMap((l) => SIZES.map((s) => [l, ...s])), res = []; let total = 0;
  const work = async () => { while (jobs.length) {
    const [l, w, h] = jobs.shift(), pg = await (await b.createBrowserContext()).newPage(), name = (l ? 'EN ' : 'RU ') + w + '×' + h;
    try {
      await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await pg.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900 });
      await pg.goto(base + l, { waitUntil: 'load', timeout: 45000 });
      await pg.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important;transition:none!important}video{visibility:hidden}' });
      await pg.evaluate(async () => { const m = [...document.querySelectorAll('section .c-photo img,.ct-bg')]; m.forEach((i) => { i.loading = 'eager'; }); await Promise.all(m.map((i) => i.decode().catch(() => {}))); });
      const m = await pg.evaluate(check), k = [390, 1280, 1440].includes(w) && !l ? await contrast(pg, m.on, w) : [], all = [...m.o, ...k];
      total += all.length; res.push(name + ': ' + (all.length ? all.join(' | ') : 'ок'));
    } catch (e) { total++; res.push(name + ': СБОЙ ' + e.message.slice(0, 90)); }
    await pg.browserContext().close();
  } };
  await Promise.all([work(), work(), work()]);
  console.log(res.sort().join('\n') + '\nвсего ' + total); await b.close();
})();
