#!/usr/bin/env python3
"""Render every place (day, night, rain) with the show's own art and report errors.

  cd source && node build.mjs && cd ..
  npx wrangler dev --local --port 8787 --var ADMIN_KEY:test   (in another shell)
  python3 scripts/screens.py [place ...]

Writes scripts/out/sheet.png (look at it) and exits 1 on a page error or a blank picture.
"""
import base64, hashlib, io, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

BASE = os.environ.get('ISHAI_URL', 'http://127.0.0.1:8787')
KEY = os.environ.get('ISHAI_KEY', 'test')
OUT = os.path.join(os.path.dirname(__file__), 'out')
SHOTS = [('day', 12, 'clear'), ('night', 22, 'clear'), ('rain', 16, 'rain')]


def main():
    want = sys.argv[1:]
    errors, rows = [], []
    token = hashlib.sha256(('ishai-dev:' + KEY).encode()).hexdigest()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context()
        ctx.add_cookies([{'name': 'ishai_dev', 'value': token, 'url': BASE}])

        def open_page(path, ready):
            page = ctx.new_page()
            page.on('pageerror', lambda e: errors.append(f'{path}: {e}'))
            page.goto(BASE + path)
            page.wait_for_function(ready, timeout=30000)
            return page

        builder = open_page('/?builder', '!!window.__builder')
        places = [s['id'] for s in builder.evaluate('__builder.menus().scenes')]
        unknown = [w for w in want if w not in places]
        if unknown:
            errors.append('no such place: ' + ', '.join(unknown))
        for place in [x for x in places if not want or x in want]:
            row = []
            for name, hour, weather in SHOTS:
                try:
                    url = builder.evaluate('o => __builder.scene(o).toDataURL()', {'loc': place, 'hour': hour, 'weather': weather, 'frame': 7})
                    im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB')
                    if len(im.getcolors(1 << 20) or range(99)) < 4:
                        errors.append(f'{place} {name}: blank picture')
                    row.append(im)
                except Exception as e:
                    errors.append(f'{place} {name}: {str(e).splitlines()[0]}')
            rows.append((place, row))
        # the sandbox runs the live page: moving people, the dog and the depth queue
        sandbox = open_page('/?sandbox', '!!window.__sandbox')
        for place in want or ['apartment', 'street', 'cafe']:
            if place in places:
                sandbox.evaluate("loc => __sandbox.play({location: loc, action: 'idle', text: 'test', lines: []})", place)
                sandbox.wait_for_timeout(2000)
        browser.close()

    os.makedirs(OUT, exist_ok=True)
    if rows and rows[0][1]:
        w, h = rows[0][1][0].size
        sheet = Image.new('RGB', (w * len(SHOTS), (h + 12) * len(rows)), 'white')
        d = ImageDraw.Draw(sheet)
        for i, (place, row) in enumerate(rows):
            y = i * (h + 12)
            d.text((2, y), place + '  (day / night / rain)', fill='black')
            for j, im in enumerate(row):
                sheet.paste(im, (j * w, y + 12))
        sheet.save(os.path.join(OUT, 'sheet.png'))
    print(f'{len(rows)} places, {len(errors)} errors')
    for e in errors:
        print(' ', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
