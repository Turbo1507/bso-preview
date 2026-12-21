// Фото не достаёт до края рамки: картинка меньше контейнера или по краю снимка резкая тёмная полоса.
const p = require('/Users/dima/.claude/агенты/дизайнер/qa/node_modules/puppeteer-core');
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  for (const [w, h] of [[390, 664], [820, 1106], [1280, 690], [1440, 900], [1920, 945]]) {
    const pg = await b.newPage(); await pg.setViewport({ width: w, height: h });
    await pg.goto('http://localhost:8794/bso-preview/v2-texts/v28/', { waitUntil: 'networkidle2' });
    await pg.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')); await new Promise(r => setTimeout(r, 1500));
    console.log(w, await pg.evaluate(async () => {
      const o = [], seen = new Set();
      for (const i of document.querySelectorAll('section img')) {
        if (!i.offsetWidth || !i.naturalWidth) continue;
        const I = i.getBoundingClientRect(), c = getComputedStyle(i), f = i.closest('.c-photo,.fi-card,.tm-photo,.gr-ph');
        if (f) { const F = f.getBoundingClientRect(), d = [I.left - F.left, I.top - F.top, F.right - I.right, F.bottom - I.bottom].map(v => +v.toFixed(2)); if (Math.max(...d) > .4) o.push('рамка больше фото ' + i.src.split('/').pop() + ' ' + d); }
        if (c.objectFit === 'contain' && !i.closest('.plans-collage-topview,.plans-toggle-panel')) o.push('contain ' + i.src.split('/').pop());
        if (seen.has(i.src)) continue; seen.add(i.src);
        const k = document.createElement('canvas'), W = k.width = 200, H = k.height = i.naturalHeight; const x = k.getContext('2d'); x.drawImage(i, 0, 0, W, H);
        const row = y => { const q = x.getImageData(0, y, W, 1).data; let s = 0; for (let n = 0; n < q.length; n += 4) s += q[n] + q[n + 1] + q[n + 2]; return s / W / 3; };
        const e = [row(0), row(8), row(H - 1), row(H - 9)]; if (e[0] < e[1] * .5 && e[1] > 25 || e[2] < e[3] * .5 && e[3] > 25) o.push('полоса в файле ' + i.src.split('/').pop() + ' ' + e.map(Math.round));
      }
      return o;
    })); await pg.close();
  }
  await b.close();
})();
