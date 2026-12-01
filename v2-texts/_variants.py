# Варианты блока 2 «О Black Sands Oasis»: v2-texts/vN/index.html = v2-texts/index.html с блоком из var/aN.html
# Запуск из site/: python -I v2-texts/_variants.py 1 2 3   (без номеров — все, что есть в var/)
import re, sys, pathlib

root = pathlib.Path(__file__).resolve().parent
base = (root / 'index.html').read_text(encoding='utf-8')
NBSP = chr(160)
SHORT = r'(в|и|с|к|у|о|а|я|до|на|по|от|за|из|не|ни|для|без|при|под|над|про|об)'

def nb(t):
    t = re.sub(r'(?<![\w<="/-])' + SHORT + r' (?![^<>]*>)', lambda m: m.group(1) + NBSP, t, flags=re.I)
    t = re.sub(r'(\d) (м²|мин|минут|минуты|метров|года|году|год|лет|га|гектаров|ч|м|месяца|месяцев|юнитов|виллы|вилл|студий|пентхаусов|форматов)(?![\w])', lambda m: m.group(1) + NBSP + m.group(2), t)
    return t

nums = sys.argv[1:] or sorted(p.stem[1:] for p in (root / 'var').glob('a*.html'))
start = base.index('<section class="section about" id="about">')
end = base.index('</section>', start) + len('</section>')
for n in nums:
    block = nb((root / 'var' / f'a{n}.html').read_text(encoding='utf-8'))
    h = base[:start] + block.strip() + base[end:]
    css = f'<link rel="stylesheet" href="v2-texts/var/a{n}.css?v={pathlib.Path(root / "var" / f"a{n}.css").stat().st_mtime_ns % 100000}">'
    h = h.replace('<link rel="stylesheet" href="v2-texts/about.css', css + '\n<link rel="stylesheet" href="v2-texts/about.css', 1)
    js = root / 'var' / f'a{n}.js'
    if js.exists():
        h = h.replace('<script src="v2-texts/about.js', f'<script src="v2-texts/var/a{n}.js?v={js.stat().st_mtime_ns % 100000}"></script>\n<script src="v2-texts/about.js', 1)
    out = root / f'v{n}'
    out.mkdir(exist_ok=True)
    (out / 'index.html').write_text(h, encoding='utf-8')
    print(f'v{n}/index.html', len(h))
