/* Прод-сборка v28: node v2-texts/_build-prod28.mjs <папка> <версия>.
   Тело страниц из v28, шапка (canonical, hreflang, разметка, пиксель) из корневых страниц, картинки в /v28/.
   Разметка FAQ собирается из видимых вопросов, чтобы не расходилась с текстом */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync } from 'fs';
import { dirname } from 'path';
const [out, V] = process.argv.slice(2);
if (!out || !V) throw new Error('нужны папка и версия');
const put = (f, s) => { mkdirSync(dirname(`${out}/${f}`), { recursive: true }); writeFileSync(`${out}/${f}`, s); };
const copy = (a, b) => { mkdirSync(dirname(`${out}/${b}`), { recursive: true }); copyFileSync(a, `${out}/${b}`); };
const rd = f => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['en', 'ru', 'id', 'fr', 'es', 'uk', 'it', 'tr', 'nl'];
const paths = s => s.replaceAll('v2-texts/v28/opt/v2-texts/var/img/', 'v28/img/').replaceAll('v2-texts/v28/opt/', 'v28/')
  .replaceAll('v2-texts/v28/bso28.', 'v28/bso28.').replaceAll('v2-texts/about.js', 'v28/about.js').replaceAll('v2-texts/bso3d-embed.js', 'js/bso3d-embed.js');
const ver = s => s.replace(/((?:src|href)="(?:js|css|v28)\/[\w./-]+\.(?:js|css))(?:\?v=[^"]*)?"/g, `$1?v=${V}"`);
const must = (s, a, b) => { if (!s.includes(a)) throw new Error('не найдено: ' + a.slice(0, 80)); return s.replace(a, b); };
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const used = new Set();

for (const l of LANGS) {
  const src = rd(`v2-texts/v28/${l === 'ru' ? '' : l + '/'}index.html`), root = rd(l === 'en' ? 'index.html' : `${l}/index.html`);
  let head = root.slice(0, root.indexOf('</head>'));
  const h28 = src.slice(0, src.indexOf('</head>'));
  let body = src.slice(src.indexOf('</head>'));

  const css = [...h28.matchAll(/<link rel="stylesheet"[^>]*>/g)].map(m => m[0]).join('\n');
  let first = true;
  head = head.replace(/<link rel="stylesheet"[^>]*>\n?/g, () => first ? (first = false, css + '\n') : '');

  const faq = [...body.matchAll(/<div class="faq-item[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>[\s\S]*?<div class="faq-a"[^>]*>\s*<div>([\s\S]*?)<\/div>/g)].map(m => [plain(m[1]), plain(m[2])]);
  if (faq.length !== 5) throw new Error(`${l}: вопросов ${faq.length}`);
  head = head.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, a, j, c) => {
    const d = JSON.parse(j), f = d['@graph'].find(x => x['@type'] === 'FAQPage');
    f.mainEntity = faq.map(([q, t]) => ({ '@type': 'Question', name: /[?？]$/.test(q) ? q : q + '?', acceptedAnswer: { '@type': 'Answer', text: t } }));
    return `${a}\n${JSON.stringify(d, null, 2)}\n${c}`;
  });

  // карта на своём домене открывается поверх страницы, новая вкладка нужна только превью
  const n = body.length;
  body = body.replace(/<script>document\.addEventListener\("click",function\(e\)\{var a=e\.target\.closest\("\.js-map-open,#bso3d"\)[\s\S]*?<\/script>\n?/, '');
  if (body.length === n) throw new Error(l + ': скрипт превью карты не найден');
  body = body.replaceAll(l === 'ru' ? 'v2-texts/v28/#' : `v2-texts/v28/${l}/#`, l === 'en' ? '#' : `/${l}/#`);

  const page = ver(paths(head + body));
  for (const bad of ['bso-preview', 'v2-texts', 'noindex', 'bsoPixel=function(){}']) if (page.includes(bad)) throw new Error(`${l}: осталось ${bad}`);
  for (const need of ['__BSO_LEAD_NONCE__', 'rel="canonical"', 'hreflang="x-default"', "fbq('init'"]) if (!page.includes(need)) throw new Error(`${l}: нет ${need}`);
  for (const m of page.matchAll(/v28\/((?:assets|img)\/[^"'\s?)]+)/g)) used.add(m[1]);
  put(l === 'en' ? 'index.html' : `${l}/index.html`, page);
}

let js = rd('v2-texts/v28/bso28.js');
js = must(js, "a.href = '/bso-preview/v2-texts/v28/' + (l === 'ru' ? '' : l + '/');", "a.href = '/' + (l === 'en' ? '' : l + '/');");
js = must(js, '/* в превью у языков свои адреса, русский в корне v28 */', '/* у каждого языка свой адрес, английский в корне */');
js = paths(js);
if (/bso-preview|v2-texts/.test(js)) throw new Error('bso28.js: остались пути превью');
put('v28/bso28.js', js);
copy('v2-texts/v28/bso28.css', 'v28/bso28.css');
copy('v2-texts/about.js', 'v28/about.js');

for (const f of ['js/main.js', 'js/v2.js', 'js/units-plan.js', 'v2-texts/v28/bso28.js'])
  for (const m of rd(f).matchAll(/assets\/[\w./-]+\.\w+/g)) if (existsSync('v2-texts/v28/opt/' + m[0])) used.add(m[0]);
// webp лежит парой к jpg/png, скрипты подбирают его сами
for (const u of [...used]) { const w = u.replace(/\.(jpg|png)$/, '.webp'); if (existsSync('v2-texts/v28/opt/' + w)) used.add(w); }
for (const u of used) copy('v2-texts/v28/opt/' + u.replace(/^img\//, 'v2-texts/var/img/'), 'v28/' + u);

for (const f of readdirSync('js').filter(f => /\.js$/.test(f))) copy('js/' + f, 'js/' + f);
for (const f of ['css/styles.css', 'css/v2.css', 'css/bso3d-embed.css']) copy(f, f);
for (const f of ['documents.html', 'consent.html', 'legal-info.html']) put(f, ver(rd(f)));
console.log('страниц', LANGS.length, 'картинок и видео', used.size);
