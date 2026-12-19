// Отступы каждого блока: поле сверху, заголовок → лид, шапка → содержимое, поле снизу. Мерим от заглавных.
// node v2-texts/v28/rhythm.cjs [en/]
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  for (const [w, h] of [[360, 640], [390, 844], [820, 1106], [1024, 768], [1280, 690], [1440, 900], [1920, 945]]) {
    const pg = await b.newPage();
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await pg.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900 });
    await pg.goto('http://localhost:8794/bso-preview/v2-texts/v28/' + (process.argv[2] || ''), { waitUntil: 'networkidle2' });
    await pg.addStyleTag({ content: '.reveal{transform:none!important;transition:none!important}' });
    console.log(w + 'x' + h + '\n' + await pg.evaluate(() => [...document.querySelectorAll('body section')].map(s => {
      const hd = s.querySelector('.b-head') || s.querySelector('h2') && s.querySelector('h2').parentElement; if (!hd) return '  ' + s.id + ' —';
      const R = e => e.getBoundingClientRect(), S = R(s), h2 = R(s.querySelector('h2')), ld = s.querySelector('.lead'), H = hd.matches('.b-head') ? R(hd) : h2;
      const vis = [...s.querySelectorAll('*')].filter(e => e.offsetWidth > 8 && e.offsetHeight > 3 && !hd.contains(e) && !e.contains(hd) && !e.closest('svg') && getComputedStyle(e).position !== 'absolute' && !e.closest('.ct-bg,.faq-item:not(.is-open) .faq-a'));
      const below = vis.map(R).filter(r => r.top >= H.bottom - 1 && r.left < H.right && r.right > H.left);
      const all = vis.map(R).map(r => r.bottom).filter(v => v <= S.bottom + 1);
      const n = v => Math.round(v * 10) / 10;
      return '  ' + s.id.padEnd(17) + ' верх ' + n(h2.top - S.top) + ' | h2→лид ' + (ld && hd.contains(ld) ? n(R(ld).top - h2.bottom) : '—') + ' | шапка→содержимое ' + (below.length ? n(Math.min(...below.map(r => r.top)) - H.bottom) : '—') + ' | низ ' + n(S.bottom - Math.max(H.bottom, ...all));
    }).join('\n')));
    await pg.close();
  }
  await b.close();
})();
