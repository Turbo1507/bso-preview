# Ужатые копии картинок для v28: python3 -I v2-texts/v28/opt.py (из корня site)
# Берёт все картинки, на которые ссылаются v28 (html, css) и общие скрипты, кладёт копии в v2-texts/v28/opt/<тот же путь>.
# Оригиналы не трогает. JPG: длинная сторона до 1600 (галерея и обложки до 1920), качество 76, прогрессивный.
# PNG: pngquant 70–90. WEBP: cwebp 74. Если копия не меньше оригинала, кладёт оригинал.
import re, os, subprocess, shutil, sys
ROOT = os.getcwd()
SRC = ['v2-texts/v28/index.html', 'v2-texts/v28/en/index.html', 'v2-texts/v28/bso28.css', 'v2-texts/v28/bso28.js',
       'js/main.js', 'js/v2.js', 'v2-texts/bso3d-embed.js', 'css/v2.css', 'css/styles.css']
OUT = 'v2-texts/v28/opt'
refs = set()
for f in SRC:
    t = open(f, encoding='utf-8').read()
    refs |= set(re.findall(r"((?:assets|v2-texts/var/img)/[\w\-./]+?\.(?:jpe?g|png|webp))", t))
BIG = re.compile(r'gal-|hero-|cover|cta-|stella|nuanu-masterplan|why-bali|villa-private-pool|villa-exterior')
tot0 = tot1 = 0
for r in sorted(refs):
    if not os.path.exists(r):
        continue
    dst = os.path.join(OUT, r); os.makedirs(os.path.dirname(dst), exist_ok=True)
    ext = r.rsplit('.', 1)[1].lower(); side = 1920 if BIG.search(r) else 1600
    tmp = dst + '.tmp.' + ext
    try:
        if ext in ('jpg', 'jpeg'):
            subprocess.run(['magick', r, '-resize', f'{side}x{side}>', '-strip', '-interlace', 'Plane', '-sampling-factor', '4:2:0', '-quality', '72', tmp], check=True)
        elif ext == 'png':
            subprocess.run(['magick', r, '-resize', f'{side}x{side}>', tmp + '.png'], check=True)
            p = subprocess.run(['pngquant', '--quality', '70-92', '--speed', '1', '--force', '--output', tmp, tmp + '.png'])
            if p.returncode != 0: shutil.copy(tmp + '.png', tmp)
            os.remove(tmp + '.png')
        elif ext == 'webp':
            subprocess.run(['magick', r, '-resize', f'{side}x{side}>', tmp + '.png'], check=True)
            subprocess.run(['cwebp', '-quiet', '-q', '74', '-m', '6', tmp + '.png', '-o', tmp], check=True)
            os.remove(tmp + '.png')
    except Exception as e:
        print('ошибка', r, e); shutil.copy(r, tmp)
    a, b = os.path.getsize(r), os.path.getsize(tmp)
    if b >= a: shutil.copy(r, dst); os.remove(tmp); b = a
    else: os.replace(tmp, dst)
    tot0 += a; tot1 += b
print(f'картинок {len(refs)}, было {tot0/1e6:.1f} МБ, стало {tot1/1e6:.1f} МБ')
