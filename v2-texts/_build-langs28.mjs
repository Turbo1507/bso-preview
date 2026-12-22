/* Языковые версии v28: node v2-texts/_build-langs28.mjs [код]. Источник — русская страница.
   Тексты с data-i18n берутся из js/i18n-<код>.js, остальные из _lang28.mjs.
   Новые ключи из _lang28.mjs сборщик сам дописывает в словарь: на странице их читают скрипты.
   Падает, если какая-то фраза осталась без перевода */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { ORDER, ROWS, DICT, DOCS } from './_lang28.mjs';
import { blocks, norm } from './_lang28-blocks.mjs';
const LOC = { id: 'id_ID', fr: 'fr_FR', es: 'es_ES', uk: 'uk_UA', it: 'it_IT', tr: 'tr_TR', nl: 'nl_NL' };
const V = '20261227';
const N = '\u00a0', esc = s => s.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;');
/* неразрывные пробелы: французская пунктуация, проценты, валюта, разряды, «111 + 1» */
const nb = (s, l) => {
  s = s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + N).replace(/(\d) \+ (\d)/g, `$1${N}+${N}$2`).replace(/(\d) (?=[%$])/g, '$1' + N).replace(/\$ (?=\d)/g, '$' + N)
    .replace(/(^|[\s(])(\d{1,3}) (?=\p{L})/gu, `$1$2${N}`).replace(/’s avonds/g, '’s' + N + 'avonds');
  return l === 'fr' ? s.replace(/ (?=[:;?!»])/g, N).replace(/« /g, '«' + N) : s;
};
function setKeys(src, head, obj) {
  const a = src.indexOf(head); if (a < 0) throw new Error('нет ' + head);
  let b = src.indexOf('\n};', a), body = src.slice(a, b);
  for (const [k, v] of Object.entries(obj)) {
    const line = ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`, i = body.indexOf(`\n ${JSON.stringify(k)}:`);
    if (i < 0) body = body.replace(/,?\s*$/, ',') + '\n' + line;
    else { const e = body.indexOf('\n', i + 1); body = body.slice(0, i + 1) + line + (e < 0 ? '' : ',' + body.slice(e)); }
  }
  return src.slice(0, a) + body + src.slice(b);
}
const SRC = readFileSync('v2-texts/v28/index.html', 'utf8').replace(/<!--[\s\S]*?-->\n?/g, '');
const T = Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [norm(k), v]));
const only = process.argv[2]; let bad = 0;
for (const l of ORDER) {
  if (only && l !== only) continue;
  const n = ORDER.indexOf(l), pick = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, nb(v[n], l)]));
  const f = `js/i18n-${l}.js`; let d = readFileSync(f, 'utf8');
  const crlf = d.includes('\r\n'); d = d.replace(/\r\n/g, '\n');
  d = setKeys(d, `window.I18N.${l} = {`, pick(DICT)); d = setKeys(d, `window.BSO_LEGAL.${l} = {`, pick(DOCS));
  writeFileSync(f, crlf ? d.replace(/\n/g, '\r\n') : d);
  const w = {}; new Function('window', d)(w); const D = w.I18N[l], miss = [];
  let h = SRC, out = '', p = 0;
  for (const b of blocks(h)) {
    let t = null;
    if (b.tag === 'title') continue; // title на всех языках английский
    if (b.key && b.key in D) t = D[b.key];
    else if (norm(b.html) in T) t = nb(T[norm(b.html)][n], l);
    else {
      // блок с вложенными ключами: меняем их, остальное там имена и числа
      t = b.html.replace(/(<(\w+)\b[^>]*data-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, o, g, k, _i, c) => k in D ? o + D[k] + c : m);
      if ((l === 'uk' ? /[ыэъё]|Политика/i : /[А-Яа-яЁё]/).test(t.replace(/<[^>]+>/g, ''))) miss.push(norm(b.html));
    }
    out += h.slice(p, b.s) + b.html.match(/^\s*/)[0] + t.trim() + b.html.match(/\s*$/)[0]; p = b.e;
  }
  h = out + h.slice(p);
  h = h.replace(/<[a-zA-Z][^>]*>/g, m => {
    for (const [at, dk] of [['alt', 'data-i18n-alt'], ['aria-label', 'data-i18n-aria']]) {
      const k = (m.match(new RegExp(`\\b${dk}="([^"]+)"`)) || [])[1];
      if (k && k in D) m = m.replace(new RegExp(`\\s${at}="[^"]*"`), ` ${at}="${esc(D[k])}"`);
    }
    return m.replace(/\s(alt|aria-label|placeholder|title)="([^"]*[А-Яа-яЁё][^"]*)"/g, (x, a, v) => {
      if (norm(v) in T) return ` ${a}="${esc(nb(T[norm(v)][n], l))}"`;
      if (l !== 'uk') miss.push(a + ': ' + v); return x;
    });
  });
  h = h.replace(/<html\b[^>]*>/, `<html lang="${l}">`).replaceAll('v2-texts/v28/#', `v2-texts/v28/${l}/#`)
    .replace('content="ru_RU"', `content="${LOC[l]}"`).replace('blacksandsoasis.com/ru/"', `blacksandsoasis.com/${l}/"`)
    .replace(/(<script src="js\/v2-i18n\.js[^>]*><\/script>)/, `$1\n<script src="js/i18n-${l}.js?v=${V}"></script>`);
  mkdirSync(`v2-texts/v28/${l}`, { recursive: true }); writeFileSync(`v2-texts/v28/${l}/index.html`, h);
  if (!h.includes(`js/i18n-${l}.js`)) miss.push('словарь не подключён');
  const cyr = l === 'uk' ? (h.replace(/<script[\s\S]*?<\/script>/g, '').match(/[^<>"]*[ыэъё][^<>"]*/gi) || []) : (h.replace(/<script[\s\S]*?<\/script>/g, '').match(/[^<>"]*[А-Яа-яЁё][^<>"]*/g) || []);
  bad += miss.length + cyr.length;
  console.log(l, 'без перевода:', miss.length, miss, 'русский текст:', cyr.length, cyr.slice(0, 5).map(norm));
}
process.exit(bad ? 1 : 0);
