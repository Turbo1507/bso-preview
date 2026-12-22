/* Разбор страницы на текстовые блоки. Блок — элемент со своим текстом вместе со строчными тегами внутри:
   так переводчик видит фразу целиком и может менять порядок слов */
const VOID = /^(meta|link|img|br|input|source|hr|base|path|circle|rect|use|line|polyline|polygon|ellipse|stop|image)$/i;
export const norm = s => s.replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
export function blocks(h) {
  const out = [], st = [], re = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+/g;
  let m, skip = 0;
  while ((m = re.exec(h))) {
    const t = m[0];
    if (t.startsWith('<!--') || m[1]) continue;
    if (m[3]) {
      if (m[2]) {
        let e; do { e = st.pop(); } while (e && e.tag !== m[3].toLowerCase());
        if (e && e.text && !st.some(p => p.text)) out.push({ s: e.s, e: m.index, tag: e.tag, attrs: e.attrs });
      } else if (!VOID.test(m[3]) && !/\/$/.test(m[4])) st.push({ tag: m[3].toLowerCase(), attrs: m[4], s: re.lastIndex, text: false });
    } else if (/[\p{L}\p{N}]/u.test(t.replace(/&\w+;/g, '')) && st.length) st[st.length - 1].text = true;
  }
  // блок внутри блока не нужен: внешний уже содержит его целиком
  return out.sort((a, b) => a.s - b.s).filter((b, i, a) => !a.some(o => o !== b && o.s <= b.s && o.e >= b.e))
    .map(b => ({ ...b, html: h.slice(b.s, b.e), key: (b.attrs.match(/\bdata-i18n="([^"]+)"/) || [])[1], cls: (b.attrs.match(/\bclass="([^"]+)"/) || [])[1] || '' }));
}
export function attrs(h) {
  return [...h.matchAll(/<[a-zA-Z][^>]*?>/g)].flatMap(m => [...m[0].matchAll(/\s(alt|aria-label|placeholder|title|data-[\w-]+)="([^"]*)"/g)]
    .map(a => ({ tag: m[0], at: a[1], v: a[2], key: a[1] === 'alt' ? (m[0].match(/data-i18n-alt="([^"]+)"/) || [])[1] : a[1] === 'aria-label' ? (m[0].match(/data-i18n-aria="([^"]+)"/) || [])[1] : undefined })));
}
