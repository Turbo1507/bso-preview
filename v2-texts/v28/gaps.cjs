// Просвет между строками (межстрочный минус заглавная) должен быть в 1,5 раза меньше отступа до следующего текста.
// node v2-texts/v28/gaps.cjs [ru|en|all]
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
const L = (process.env.LANGS ? process.env.LANGS.split(',').map((x) => x + '/') : null) || { ru: [''], en: ['en/'], all: ['', 'en/'] }[process.argv[2] || 'ru'];
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  let n = 0;
  for (const l of L) for (const [w, h] of [[320, 568], [360, 640], [390, 664], [440, 763], [744, 1026], [844, 340], [1024, 768], [1024, 1292], [1280, 690], [1440, 900], [1728, 960], [1920, 945]]) {
    const pg = await b.newPage();
    await pg.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900 });
    await pg.goto('http://localhost:8794/bso-preview/v2-texts/v28/' + l, { waitUntil: 'networkidle2' });
    const r = await pg.evaluate(() => {
      const cv = document.createElement('canvas').getContext('2d'), out = {};
      const T = [...document.querySelectorAll('section :is(h1,h2,h3,h4,p,b,span,li,figcaption,a), footer :is(p,h4,a)')]
        .filter(e => e.offsetParent && [...e.childNodes].some(x => x.nodeType === 3 && x.data.trim()) && !e.closest('.nu-pins,.btn,button,[hidden],.faq-item:not(.is-open)') && !e.parentElement.closest('h1,h2,h3,p,li:not(:has(h3)),figcaption:not(:has(h3))'));
      const I = T.map(e => {
        const c = getComputedStyle(e), g = document.createRange(); e.querySelector('small') ? g.selectNode(e.firstChild) : g.selectNodeContents(e);
        cv.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
        const m = cv.measureText('Н'), k = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        const bs = [...new Set([...g.getClientRects()].filter(q => q.width > 1).map(q => Math.round((q.top + q.bottom) / 2 + k)))].sort((a, b) => a - b);
        const R = e.getBoundingClientRect();
        return { e, cap: parseFloat(c.fontSize) * .714, bs, x: R.left, r: R.right, lh: parseFloat(c.lineHeight) };
      }).filter(i => i.bs.length);
      for (const i of I) {
        const last = i.bs[i.bs.length - 1];
        const nx = I.filter(j => j !== i && j.x < i.r && j.r > i.x && Math.abs(j.x - i.x) < 4 && j.bs[0] - j.cap > last - 2 && j.e.closest('section,footer') === i.e.closest('section,footer')).sort((a, b) => a.bs[0] - b.bs[0])[0];
        if (!nx) continue;
        const gap = nx.bs[0] - nx.cap - last;
        if (gap > 60) continue;
        // многострочный сосед снизу тоже не должен быть рыхлее отступа
        const line = Math.max(i.bs.length > 1 ? i.lh - i.cap : 0, nx.bs.length > 1 ? nx.lh - nx.cap : 0);
        if (!line || gap >= line * 1.5 - .6) continue;
        const s = (i.e.closest('section,footer') || {}).id;
        const k = s + ' ' + i.e.tagName + '→' + nx.e.tagName + ' строки ' + line.toFixed(1) + ' отступ ' + gap.toFixed(1) + (gap <= line ? ' !!' : '');
        (out[k] = out[k] || []).push(i.e.textContent.trim().slice(0, 24));
      }
      return out;
    });
    console.log((l || 'ru ') + w + 'x' + h);
    for (const k in r) { n++; console.log('   ' + k + ' ×' + r[k].length + ' «' + r[k][0] + '»'); }
    await pg.close();
  }
  console.log('нарушений:', n);
  await b.close();
})();
