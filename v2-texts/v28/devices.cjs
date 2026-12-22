// Проверка БСО на окнах популярных устройств (размер окна браузера, не экрана).
// node v2-texts/v28/devices.cjs [ru|en|all] [подстрока имени устройства]
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
const base = process.env.BASE || 'http://localhost:8794/bso-preview/v2-texts/v28/';
const D = [
  ['iPhone SE 1', 320, 460, 2], ['Z Fold закрыт', 344, 720, 3], ['Galaxy мал.', 360, 640, 3], ['Galaxy S', 360, 668, 3], ['iPhone SE 3', 375, 553, 2], ['iPhone 13 mini', 375, 628, 3],
  ['iPhone 14-16', 390, 664, 3], ['iPhone 15-16 Pro', 393, 659, 3], ['iPhone 17 Pro', 402, 681, 3], ['Pixel, Galaxy', 412, 732, 2.6], ['iPhone Plus', 430, 739, 3], ['iPhone Pro Max', 440, 763, 3],
  ['iPhone боком', 844, 340, 3], ['Galaxy боком', 780, 310, 3], ['Z Fold открыт', 673, 760, 2.6],
  ['iPad mini', 744, 1026, 2], ['iPad', 810, 1010, 2], ['iPad Air', 820, 1106, 2], ['iPad Pro 11', 834, 1120, 2], ['iPad Pro 13', 1024, 1292, 2],
  ['iPad mini гориз.', 1133, 670, 2], ['iPad гориз.', 1080, 736, 2], ['iPad Air гориз.', 1180, 746, 2], ['iPad Pro 13 гориз.', 1366, 950, 2],
  ['MacBook 13 мельче', 1280, 650, 2], ['Windows 1366', 1366, 625, 1], ['MacBook Air 13', 1440, 780, 2], ['Владимир скриншоты', 1440, 663, 2], ['Владимир с полосой отладки', 1440, 606, 2], ['Владимир MBP 13', 1440, 790, 2], ['Владимир окно 1280×560', 1280, 560, 2], ['Ноутбук низкое окно', 1440, 600, 2], ['MacBook Air M', 1470, 800, 2], ['MacBook Pro 14', 1512, 830, 2], ['Windows 125%', 1536, 730, 1.25],
  ['MacBook Pro 16', 1728, 960, 2], ['Full HD', 1920, 945, 1], ['2K', 2560, 1300, 1], ['Ультраширокий', 3440, 1300, 1],
];
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  const langs = process.env.LANGS ? process.env.LANGS.split(',').map((x) => x + '/') : process.argv[2] === 'en' ? ['en/'] : process.argv[2] === 'all' ? ['', 'en/'] : [''];
  let total = 0;
  // вкладки идут пачкой по шесть, вывод по порядку
  const jobs = langs.flatMap((path) => D.filter(([n]) => !process.argv[3] || n.includes(process.argv[3])).map((d) => [path, ...d])), out = [];
  let next = 0;
  const run = async (path, name, w, h, dpr, n) => {
    const touch = w < 1200 && !/Mac|Win/.test(name);
    const pg = await (await b.createBrowserContext()).newPage();
    const errs = [];
    pg.on('pageerror', (e) => errs.push('JS ' + e.message));
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await pg.setViewport({ width: w, height: h, deviceScaleFactor: Math.min(dpr, 2), isMobile: touch, hasTouch: touch });
    await pg.goto(base + path, { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push(e.message));
    await pg.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important}' });
    await new Promise((r) => setTimeout(r, 500));
    const m = await pg.evaluate((touch) => {
      const o = [], R = (e) => e.getBoundingClientRect(), vis = (e) => e && e.offsetParent && R(e).width > 0 && getComputedStyle(e).visibility !== 'hidden';
      const av = innerHeight - document.querySelector('#header').offsetHeight, land = innerHeight < 420;
      const over = document.documentElement.scrollWidth - innerWidth;
      if (over > 0) o.push('ВЫЛЕТ ' + over);
      // смысловые части блока помещаются в экран
      const PART = innerWidth <= 900 ? { observatory: [['.ot-head', '.ot-photo'], ['.ot-cards', '.ot-cta']], 'steps-sticky': [['.st-head', '.st-list'], ['.st-cta', '.st-facts']], nuanu: [['.b-head', '.nu-map'], ['.nu-stats']], 'unit-group': [['.b-head', '.gr-grid']] } : { plans: [['.container > *:not(.b-head)']] }; // планировки: заголовок может уйти выше экрана
      for (const s of document.querySelectorAll('body section')) {
        if (!s.id || s.id === 'top' || s.id === 'faq' || land) continue;
        const parts = PART[s.id] || [['.container, .gal-wrap']];
        parts.forEach((sel, i) => {
          const el = sel.flatMap((q) => [...s.querySelectorAll(q)]).filter(vis);
          if (!el.length) return;
          const H = Math.round(Math.max(...el.map((x) => R(x).bottom)) - Math.min(...el.map((x) => R(x).top)));
          if (H > av + 2) o.push('экран ' + s.id + (parts.length > 1 ? '/' + (i + 1) : '') + ' ' + H + '>' + av);
        });
      }
      const hero = document.querySelector('#top'), hb = [...hero.querySelectorAll('.btn')].filter(vis);
      const hBottom = Math.max(...hb.map((x) => R(x).bottom + scrollY));
      if (hBottom > innerHeight && !land) o.push('кнопки хиро ниже экрана ' + Math.round(hBottom) + '>' + innerHeight);
      // текст: вылет, мелкий, висячие слова и короткие предлоги
      const seen = new Set();
      for (const e of document.querySelectorAll('section h1,section h2,section h3,section p,section li,section span,section b,section figcaption,section .btn,section button,footer a,footer p,header a')) {
        if (!vis(e)) continue;
        const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own.length) continue;
        const c = getComputedStyle(e), fs = parseFloat(c.fontSize), t = e.textContent.replace(/\s+/g, ' ').trim(), r = R(e);
        if (fs < 12 && !seen.has('m' + t)) { seen.add('m' + t); o.push('мелко ' + fs + ' «' + t.slice(0, 18) + '»'); }
        if (getComputedStyle(e).visibility !== 'hidden' && !e.closest('.c-track,.gal-track,.nu-map,.plans-tabs,.plans-viewer') && (r.right > innerWidth - 6 || r.left < 6)) o.push('к краю «' + t.slice(0, 20) + '» ' + Math.round(r.left) + '–' + Math.round(r.right));
        if (e.scrollWidth > e.clientWidth + 2 && c.display !== 'inline' && !e.closest('.nu-pins')) o.push('не влез «' + t.slice(0, 20) + '»');
        if (t.length < 12) continue;
        const g = document.createRange(), lines = [];
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) {
          g.setStart(n, i); g.setEnd(n, i + 1);
          const q = g.getClientRects()[0]; if (!q || !q.width) continue;
          const L = lines[lines.length - 1];
          if (!L || q.top > L.top + fs * .6) lines.push({ top: q.top, s: n.data[i], l: q.left, r: q.right }); else { L.s += n.data[i]; L.r = Math.max(L.r, q.right); }
        }
        if (lines.length > 1) {
          const mw = Math.max(...lines.map((l) => l.r - l.l)), last = lines[lines.length - 1];
          if ((last.r - last.l) / mw < .22 && !/\s/.test(last.s.trim())) o.push('висит «' + last.s.trim() + '» ← ' + t.slice(0, 26));
          lines.slice(0, -1).forEach((l) => { const x = l.s.trim().split(/[\s\u00a0]/).pop(); if (/^[а-яёa-z]{1,2}$/i.test(x) && !/^(BD|м)$/.test(x)) o.push('предлог в конце «' + l.s.trim().slice(-22) + '»'); });
        }
      }
      // зоны нажатия
      if (touch) for (const e of document.querySelectorAll('header a,header button,section a,section button,footer a,footer button')) {
        if (!vis(e) || e.closest('p')) continue;
        const r = R(e), a = getComputedStyle(e, '::before'); if (e.parentElement.matches('[class*=dots]')) continue; const hh = Math.max(r.height, a.position === 'absolute' && a.content !== 'none' ? parseFloat(a.height) || 0 : 0);
        if (hh < 40 && r.width > 0) o.push('нажать ' + Math.round(hh) + ' «' + (e.textContent.trim() || e.className || e.id).slice(0, 16) + '»');
      }
      // фото: сколько кадра видно
      for (const i of document.querySelectorAll('section img')) {
        if (!vis(i) || !i.naturalWidth) continue;
        const r = R(i), a = r.width / r.height, n = i.naturalWidth / i.naturalHeight, v = Math.min(a, n) / Math.max(a, n);
        if (v < .42 && r.width > 60 && !i.closest('.fi-card,.ct')) o.push('фото видно ' + Math.round(v * 100) + '% ' + i.currentSrc.split('/').pop() + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
        if (!i.closest('.fi-card') && r.width * Math.min(devicePixelRatio, 2) > Math.max(i.naturalWidth, i.naturalHeight * a) * 1.7) o.push('фото мылит ' + i.currentSrc.split('/').pop() + ' ' + i.naturalWidth + ' на ' + Math.round(r.width));
      }
      // цифры в ряду, слипшиеся пары
      for (const t of document.querySelectorAll('.c-stat')) {
        const b1 = t.querySelector('b'), sp = t.querySelector('span');
        if (!vis(t)) continue;
        if (R(sp).top - R(b1).bottom < 7) o.push('слиплось «' + b1.textContent + '»');
        for (const q of t.parentElement.children) if (q !== t && q.matches('.c-stat') && Math.abs(R(q).top - R(t).top) < 1 && R(q).left > R(t).left && Math.abs(R(q.querySelector('b')).top - R(b1).top) > 1) o.push('цифры неровно «' + b1.textContent + '»');
        const ic = t.querySelector('svg'); if (vis(ic) || (ic && R(ic).width && getComputedStyle(ic).display !== 'none')) { const g = document.createRange(); g.selectNodeContents(b1); if (R(ic).left < g.getBoundingClientRect().right + 8) o.push('значок на цифре «' + b1.textContent + '»'); }
      }
      for (const c of document.querySelectorAll('.c-photo')) { const t = c.querySelector('.c-photo-t'); if (vis(c) && t && R(t).height > R(c).height * .6) o.push('текст закрыл фото ' + Math.round(R(t).height / R(c).height * 100) + '% «' + t.textContent.trim().slice(0, 16) + '»'); }
      const pins = document.querySelectorAll('#nuPins .nu-pin').length; if (pins < 16) o.push('пинов ' + pins);
      const ck = document.querySelector('#cookieNote'); if (ck && getComputedStyle(ck).display !== 'none') { const r = R(ck); if (r.height > innerHeight * .5) o.push('cookies закрыли ' + Math.round(r.height / innerHeight * 100) + '% экрана'); if (r.right > innerWidth || r.bottom > innerHeight) o.push('cookies за экраном'); }
      return [...new Set(o)];
    }, touch);
    const all = [...m, ...errs.filter((e) => !/503/.test(e))];
    total += all.length;
    out[n] = ((path ? path.slice(0, 2).toUpperCase() + ' ' : 'RU ') + name + ' ' + w + '×' + h + ': ' + (all.length ? all.join(' | ') : 'ок'));
    await pg.browserContext().close();
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (next < jobs.length) { const n = next++; await run(...jobs[n], n); } }));
  console.log(out.join('\n'));
  console.log('всего', total);
  await b.close();
})();
