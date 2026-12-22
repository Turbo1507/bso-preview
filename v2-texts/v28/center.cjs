// Текст по центру плашки: поле сверху (до заглавной) против поля снизу (до базовой линии).
// node v2-texts/v28/center.cjs [ru|en|all]
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
const L = (process.env.LANGS ? process.env.LANGS.split(',').map((x) => x + '/') : null) || { ru: [''], en: ['en/'], all: ['', 'en/'] }[process.argv[2] || 'ru'];
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  let n = 0;
  for (const l of L) for (const [w, h] of [[360, 640], [390, 664], [744, 1026], [1024, 768], [1280, 690], [1440, 900], [1920, 945]]) {
    const pg = await b.newPage();
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await pg.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900 });
    await pg.goto('http://localhost:8794/bso-preview/v2-texts/v28/' + l, { waitUntil: 'networkidle2' });
    const r = await pg.evaluate(() => {
      const cv = document.createElement('canvas').getContext('2d'), out = {};
      const ink = (box) => {
        const tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let t = 1e9, bt = -1e9, x;
        while ((x = tw.nextNode())) {
          if (!x.data.trim()) continue;
          const e = x.parentElement, c = getComputedStyle(e);
          if (c.visibility === 'hidden' || +c.opacity === 0) continue;
          const g = document.createRange(); g.selectNodeContents(x);
          const rs = [...g.getClientRects()].filter(q => q.width > 1); if (!rs.length) continue;
          cv.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
          const m = cv.measureText('Н'), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent;
          const base = q => (q.top + q.bottom) / 2 + (A - D) / 2;
          t = Math.min(t, base(rs[0]) - m.actualBoundingBoxAscent); bt = Math.max(bt, ...rs.map(base));
        }
        return bt > 0 || t < 1e9 ? [t, bt] : null;
      };
      for (const e of document.querySelectorAll('body *')) {
        if (e.closest('svg,script,.lead-modal,[hidden]') || !e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
        const c = getComputedStyle(e), R = e.getBoundingClientRect();
        const bg = c.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) > 0;
        if (!bg || e.matches('.c-row,.plans-info') || R.height < 18 || R.height > 170 || R.width < 24 || e.querySelector('img')) continue;
        const i = ink(e); if (!i) continue;
        // в кнопках низ меряем по хвостам «у, д, р»: по глазу текст стоит на 1-2 px выше базовой середины
        const btn = e.matches('a,button:not(.faq-q)') && /[уурдцщфgjpqy]/.test(e.textContent) ? parseFloat(getComputedStyle(e).fontSize) * .21 : 0;
        const up = i[0] - R.top, dn = R.bottom - i[1] - btn, d = up - dn;
        if (Math.abs(d) < (e.matches('.btn,.bso3d-open,.plans-map-btn') && !btn ? 4 : 1.6)) continue; // кнопка без хвостов стоит на той же строке, что и с хвостами
        const k = (e.closest('section,header,footer') || {}).id + ' ' + e.tagName.toLowerCase() + '.' + String(e.className).split(' ').slice(0, 2).join('.');
        (out[k] = out[k] || []).push(up.toFixed(1) + '/' + dn.toFixed(1) + ' «' + e.textContent.trim().slice(0, 22) + '»');
      }
      return out;
    });
    console.log((l || 'ru ') + w + 'x' + h);
    for (const k in r) { n++; console.log('   ' + k + ' ×' + r[k].length + ': ' + r[k].slice(0, 3).join(' | ')); }
    await pg.close();
  }
  console.log('групп с перекосом:', n);
  await b.close();
})();
