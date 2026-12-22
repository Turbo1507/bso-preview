// Что ломается от длины слов: шапка, меню, кнопки, все форматы планировок, форма, cookies, цифры в контактах.
// LANGS=fr,tr ONLY=390,1440 node v2-texts/v28/langs.cjs [папка для кадров]
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
const base = process.env.BASE || 'http://localhost:8794/bso-preview/v2-texts/v28/';
const LANGS = (process.env.LANGS || 'id,fr,es,uk,it,tr,nl').split(','), ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number), DIR = process.argv[2];
const SIZES = [[360, 640], [390, 664], [768, 1024], [1024, 768], [1101, 700], [1280, 560], [1280, 690], [1440, 606], [1440, 663], [1440, 900], [1920, 945]].filter(([w]) => !ONLY.length || ONLY.includes(w));
const wait = (n) => new Promise((r) => setTimeout(r, n));
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' }); let total = 0;
  for (const l of LANGS) for (const [w, h] of SIZES) {
    const cx = await b.createBrowserContext(), g = await cx.newPage(), o = [];
    g.on('pageerror', (e) => o.push('JS ' + e.message));
    await g.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await g.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900 });
    await g.goto(base + l + '/', { waitUntil: 'load', timeout: 40000 }); await wait(350);
    o.push(...await g.evaluate(() => {
      const o = [], R = (e) => e.getBoundingClientRect(), vis = (e) => e && e.offsetParent && R(e).width > 0 && getComputedStyle(e).visibility !== 'hidden', T = (e) => e.textContent.replace(/\s+/g, ' ').trim();
      const lines = (e) => { const r = document.createRange(); r.selectNodeContents(e); const y = []; for (const q of r.getClientRects()) if (q.width > 1 && !y.some((v) => Math.abs(v - q.bottom) < 6)) y.push(q.bottom); return y.length; };
      const hd = [...document.querySelectorAll('#header a,#header button')].filter(vis).filter((e) => !e.closest('.lang-dd-list')).sort((a, b) => R(a).left - R(b).left);
      for (let i = 1; i < hd.length; i++) if (R(hd[i]).left < R(hd[i - 1]).right - 1 && Math.abs(R(hd[i]).top - R(hd[i - 1]).top) < 20) o.push('шапка наезд «' + T(hd[i - 1]) + '»×«' + T(hd[i]) + '»');
      for (const e of hd) if (T(e) && (lines(e) > 1 || R(e).right > innerWidth)) o.push('шапка перенос «' + T(e) + '»');
      for (const e of document.querySelectorAll('.btn')) if (vis(e) && (lines(e) > 1 || e.scrollWidth > e.clientWidth + 1)) o.push('кнопка ' + lines(e) + ' стр «' + T(e) + '»');
      const st = [...document.querySelectorAll('.ct-stats > div')].map((d) => lines(d.querySelector('span'))); if (st.some((n) => n !== 2)) o.push('контакты строк ' + st);
      for (const e of document.querySelectorAll('.ct-stats b,.c-stat b,.c-stat span,.plans-tab')) if (vis(e) && lines(e) > 1 && !e.matches('.c-stat span')) o.push('перенос «' + T(e) + '»');
      const ck = document.querySelector('#cookieNote'); if (vis(ck)) { const r = R(ck); if (r.height > innerHeight * .4) o.push('cookies ' + Math.round(r.height / innerHeight * 100) + '%'); if (r.right > innerWidth || r.bottom > innerHeight) o.push('cookies за экраном'); }
      return o;
    }));
    // форматы планировок
    const n = await g.evaluate(() => document.querySelectorAll('#plansTabs .plans-tab').length);
    for (let i = 0; i < n; i++) {
      await g.evaluate((i) => document.querySelectorAll('#plansTabs .plans-tab')[i].click(), i); await wait(60);
      o.push(...await g.evaluate(() => {
        const o = [], R = (e) => e.getBoundingClientRect(), s = document.querySelector('#plans'), nm = document.querySelector('#plansTabs .is-active,#plansTabs .active').textContent.trim(), vis = (e) => e.offsetParent && R(e).width;
        const box = [...s.querySelectorAll('.container > *:not(.b-head)')].filter(vis), H = Math.max(...box.map((e) => R(e).bottom)) - Math.min(...box.map((e) => R(e).top)), av = innerHeight - document.querySelector('#header').offsetHeight;
        if (H > av + 2) o.push('планировка ' + nm + ' ' + Math.round(H) + '>' + av);
        for (const e of s.querySelectorAll('.k,.v,.btn,h3')) if (vis(e) && (e.scrollWidth > e.clientWidth + 1 || R(e).right > innerWidth)) o.push('планировка ' + nm + ' не влез «' + e.textContent.trim() + '»');
        return o;
      }));
    }
    // меню на телефоне
    if (w < 1100) {
      const has = await g.evaluate(() => { const x = document.getElementById('burger'); if (!x || !x.offsetParent) return 0; x.click(); return 1; });
      if (has) { await wait(400); if (DIR && w === 390) await g.screenshot({ path: `${DIR}/${l}-menu.png` }); o.push(...await g.evaluate(() => { const m = [...document.querySelectorAll('.menu,.mobile-menu,#menu,#mobileMenu,.menu-overlay')].find((e) => e.getBoundingClientRect().height > 200); if (!m) return ['меню не найдено']; return m.scrollHeight > m.clientHeight + 2 ? ['меню не влезло ' + m.scrollHeight + '>' + m.clientHeight] : []; })); await g.evaluate(() => document.getElementById('burger').click()); await wait(350); }
    }
    // форма
    await g.evaluate(() => document.querySelector('.ct .btn').click()); await wait(450);
    if (DIR && [390, 1440].includes(w) && [664, 663].includes(h)) await g.screenshot({ path: `${DIR}/${l}-form${w}.png` });
    o.push(...await g.evaluate(() => { const o = [], P = document.querySelector('#leadModal .lead-panel'), d = P.scrollHeight - P.clientHeight; if (d > 2) o.push('форма прокрутка ' + d); for (const e of P.querySelectorAll('label,.csel-val,.btn,h3,select')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 1) o.push('форма не влез «' + e.textContent.trim().slice(0, 30) + '»'); return o; }));
    const u = [...new Set(o)]; total += u.length; if (u.length) console.log(l, w + 'x' + h, u.join(' | '));
    await cx.close();
  }
  console.log('всего', total); await b.close();
})();
