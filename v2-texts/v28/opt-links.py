# Переключает ссылки v28 на ужатые копии из v2-texts/v28/opt/ (там, где копия есть).
# python3 -I v2-texts/v28/opt-links.py  (из корня site), потом node v2-texts/_build-en28.mjs
import re, os
OPT = 'v2-texts/v28/opt/'
pat = re.compile(r'(?<![\w/])((?:assets|v2-texts/var/img)/[\w\-./]+?\.(?:jpe?g|png|webp|mp4))')
def sub(m):
    p = m.group(1)
    return OPT + p if os.path.exists(OPT + p) else p
for f in ['v2-texts/v28/index.html', 'v2-texts/v28/bso28.css']:
    t = open(f, encoding='utf-8').read()
    n = pat.sub(sub, t)
    print(f, 'ссылок заменено', sum(1 for a, b in zip(pat.findall(t), pat.findall(n)) if a != b))
    open(f, 'w', encoding='utf-8').write(n)
