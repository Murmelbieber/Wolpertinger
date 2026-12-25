#!/usr/bin/env python3
"""Fotos für Wolpertinger von Wikimedia Commons holen, prüfen und als WebP speichern.

Befehle (im Repo-Ordner ausführen):
  python3 tools/fotos.py suchen "Capra ibex"            Kandidaten auf Commons suchen (mit Lizenz, Größe, Qualitätsbild-Markierung)
  python3 tools/fotos.py holen <id> "File:Name.jpg" [--label Männchen] [--nr 2]
                                                        Foto laden, Lizenz prüfen, img/<id>-<nr>.webp schreiben und
                                                        den fertigen pics-Eintrag für data.js als JSON ausgeben
  python3 tools/fotos.py umwandeln                      Alle img/*.jpg|png in WebP umwandeln und data.js anpassen
  python3 tools/fotos.py pruefen                        data.js + i18n/en.js prüfen: ids eindeutig, Texte und Fotos vorhanden

Nur Pillow wird gebraucht. Bei "zu vielen Anfragen" (HTTP 429) wartet das Skript und versucht es erneut.
"""
import html, io, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'img')
API = 'https://commons.wikimedia.org/w/api.php'
UA = 'WolpertingerBot/1.0 (https://github.com/murmelbieber/wolpertinger)'
WIDTH = 500          # Breite der Fotos in der App
QUALITY = 78         # WebP-Qualität: gut für Handy-Bildschirme, ~40 % kleiner als JPEG
OK_LIC = re.compile(r'^(CC0|Public domain|PD|CC BY(-SA)? \d(\.\d)?( [a-z]+)?)', re.I)


def get(url, tries=6):
    wait = 5
    for i in range(tries):
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and i < tries - 1:
                w = int(e.headers.get('Retry-After') or wait)
                print(f'  … Commons bremst (HTTP {e.code}), warte {w}s', file=sys.stderr)
                time.sleep(w); wait = min(wait * 2, 120); continue
            raise


def api(tries=6, **p):
    p.update(format='json', formatversion='2')
    wait = 10
    for i in range(tries):
        d = json.loads(get(API + '?' + urllib.parse.urlencode(p)))
        err = (d.get('error') or {}).get('code', '')
        if 'too-busy' not in err and err != 'maxlag':
            if err:
                sys.exit(f'Commons-Fehler: {d["error"].get("info", err)}')
            return d
        # Die Suche ist manchmal überlastet und liefert dann nur einen Fehler statt Treffern
        print(f'  … Commons-Suche ausgelastet, warte {wait}s', file=sys.stderr)
        time.sleep(wait); wait = min(wait * 2, 120)
    return None


def plain(s):
    s = re.sub(r'<[^>]+>', '', s or '')
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def info(title):
    d = api(action='query', titles=title, prop='imageinfo|categories', clshow='', cllimit='50',
            iiprop='url|size|extmetadata', iiurlwidth=WIDTH)
    if d is None:
        sys.exit('Commons ist gerade überlastet, bitte später erneut versuchen.')
    pg = d['query']['pages'][0]
    if 'imageinfo' not in pg:
        sys.exit(f'Nicht gefunden: {title}')
    ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {})
    cats = ' '.join(c['title'] for c in pg.get('categories', []))
    return {
        'title': pg['title'], 'page': ii['descriptionurl'], 'thumb': ii.get('thumburl') or ii['url'],
        'w': ii['width'], 'h': ii['height'],
        'lic': plain(m.get('LicenseShortName', {}).get('value')),
        'author': plain(m.get('Artist', {}).get('value')) or plain(m.get('Credit', {}).get('value')),
        'quality': ('Featured' if 'Featured pictures' in cats else 'Quality' if 'Quality images' in cats else ''),
    }


def suchen(q):
    d = api(tries=3, action='query', generator='search', gsrsearch=f'filetype:bitmap {q}', gsrnamespace=6, gsrlimit=20,
            prop='imageinfo', iiprop='size|extmetadata')
    if d is None:
        # Volltextsuche überlastet: stattdessen die Commons-Kategorie der Art durchsehen (läuft ohne Suchserver)
        print(f'  … Suche überlastet, nehme Bilder aus "Category:{q}"', file=sys.stderr)
        d = api(action='query', generator='categorymembers', gcmtitle=f'Category:{q}', gcmtype='file', gcmlimit=40,
                prop='imageinfo', iiprop='size|extmetadata')
        if d is None:
            sys.exit('Commons ist gerade überlastet, bitte später erneut versuchen.')
    rows = []
    for pg in d.get('query', {}).get('pages', []):
        ii = (pg.get('imageinfo') or [{}])[0]; m = ii.get('extmetadata', {})
        lic = plain(m.get('LicenseShortName', {}).get('value'))
        assess = plain(m.get('Assessments', {}).get('value'))
        rows.append((pg.get('index', 99), pg['title'], ii.get('width'), ii.get('height'), lic, assess))
    for _, t, w, h, lic, a in sorted(rows, key=lambda r: (not r[5], r[0])):
        mark = '✗' if not OK_LIC.match(lic) else ' '
        print(f'{mark} {t}  [{w}×{h}] {lic} {("★ " + a) if a else ""}')
    print('\n✗ = Lizenz nicht erlaubt. Mit "holen" übernehmen; Bild danach ansehen und prüfen, ob die Art stimmt.')


def save_webp(data_or_path, out):
    from PIL import Image, ImageOps
    im = Image.open(io.BytesIO(data_or_path) if isinstance(data_or_path, bytes) else data_or_path)
    im = ImageOps.exif_transpose(im).convert('RGB')
    if im.width > WIDTH:
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
    im.save(out, 'WEBP', quality=QUALITY, method=6)
    return im.size


def holen(tid, title, label='', nr=1):
    if not title.startswith('File:'):
        title = 'File:' + title
    i = info(title)
    if not OK_LIC.match(i['lic']):
        sys.exit(f'Lizenz nicht erlaubt: {i["lic"]!r} ({i["page"]}). Bitte anderes Foto wählen.')
    if not i['author']:
        sys.exit(f'Kein Urheber angegeben: {i["page"]}. Bitte anderes Foto wählen.')
    os.makedirs(IMG, exist_ok=True)
    out = os.path.join(IMG, f'{tid}-{nr}.webp')
    # thumb.wikimedia.org ist hier gesperrt, upload.wikimedia.org liefert dieselbe Vorschau
    thumb = re.sub(r'^https://thumb\.wikimedia\.org/', 'https://upload.wikimedia.org/', i['thumb']).split('?')[0]
    size = save_webp(get(thumb), out)
    print(f'✓ {out} {size[0]}×{size[1]}, {os.path.getsize(out) // 1024} KB, {i["lic"]}, {i["quality"] or "ohne Auszeichnung"}',
          file=sys.stderr)
    print(json.dumps({'l': label, 'f': f'img/{tid}-{nr}.webp', 'a': i['author'][:120], 'c': i['lic'], 'u': i['page']},
                     ensure_ascii=False))


def load_js():
    js = ("globalThis.self=globalThis;require(process.argv[1]+'/data.js');require(process.argv[1]+'/i18n/en.js');"
          "process.stdout.write(JSON.stringify({t:self.TIERE,en:self.FT.en}))")
    return json.loads(subprocess.check_output(['node', '-e', js, ROOT]))


def umwandeln():
    data = os.path.join(ROOT, 'data.js'); src = open(data, encoding='utf-8').read(); n = 0
    for f in sorted(os.listdir(IMG)):
        base, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png'):
            continue
        old = os.path.join(IMG, f); before = os.path.getsize(old)
        save_webp(old, os.path.join(IMG, base + '.webp')); os.remove(old)
        src = src.replace(f'"img/{f}"', f'"img/{base}.webp"'); n += 1
        print(f'{f} → {base}.webp ({before // 1024} → {os.path.getsize(os.path.join(IMG, base + ".webp")) // 1024} KB)')
    open(data, 'w', encoding='utf-8').write(src)
    print(f'{n} Fotos umgewandelt.')


def pruefen():
    d = load_js(); t, en = d['t'], d['en']; err = []
    ids = [x['id'] for x in t]; scis = [x['sci'] for x in t]
    err += [f'doppelte id: {i}' for i in sorted({i for i in ids if ids.count(i) > 1})]
    err += [f'doppelter wiss. Name: {s}' for s in sorted({s for s in scis if scis.count(s) > 1})]
    for x in t:
        if x['k'] not in ('saeuger', 'voegel', 'fische', 'amphibien', 'reptilien', 'wirbellose'):
            err.append(f'{x["id"]}: unbekannte Klasse {x["k"]}')
        if re.search(r'spinne(?!r)', x['g'] + ' ' + x['de'], re.I) and x['g'] != 'Meeressäuger' and not x.get('sp'):
            err.append(f'{x["id"]}: Spinne ohne "sp": 1 (sonst zeigt „Keine Spinnen“ sie trotzdem)')
        if x['id'] not in en or len(en[x['id']]) != 7:
            err.append(f'{x["id"]}: englischer Text fehlt oder unvollständig')
        if x['p']['warn'] and x.get('v') not in (0, 1, 2):
            err.append(f'{x["id"]}: Warnhinweis ohne "v" (2 = gefährlich, 1 = beißt/sticht/giftig, 0 = nur Schutzhinweis)')
        if x.get('v') and not x['p']['warn']:
            err.append(f'{x["id"]}: "v" ohne Warnhinweis')
        for p in x['pics']:
            if not os.path.exists(os.path.join(ROOT, p['f'])):
                err.append(f'{x["id"]}: Foto fehlt {p["f"]}')
            if not p['f'].endswith('.webp'):
                err.append(f'{x["id"]}: Foto nicht als WebP ({p["f"]}) – "umwandeln" ausführen')
            if not (p.get('a') and p.get('c') and p.get('u')):
                err.append(f'{x["id"]}: Fotonachweis unvollständig')
    used = {p['f'] for x in t for p in x['pics']}
    err += [f'Foto ohne Tier: img/{f}' for f in sorted(os.listdir(IMG)) if f'img/{f}' not in used]
    print('\n'.join(err) or f'✓ {len(t)} Tiere, alles in Ordnung.')
    sys.exit(1 if err else 0)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == 'suchen': suchen(' '.join(a[1:]))
    elif a[0] == 'holen':
        label = a[a.index('--label') + 1] if '--label' in a else ''
        nr = int(a[a.index('--nr') + 1]) if '--nr' in a else 1
        holen(a[1], a[2], label, nr)
    elif a[0] == 'umwandeln': umwandeln()
    elif a[0] == 'pruefen': pruefen()
    else: sys.exit(__doc__)
