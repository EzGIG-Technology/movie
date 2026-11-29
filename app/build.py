import pathlib, json
d = pathlib.Path(__file__).parent; root = d.parent
imgs = {p.stem: 'img/'+p.name for p in sorted((root/'img').iterdir()) if p.suffix in ('.jpg','.png')}
html = f'''<title>TAPIS Klasifikasi Filem</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap">
<style>
{(d/'style.css').read_text()}
</style>
<div class="waves" aria-hidden="true"></div>
<div id="app"></div>
<div id="modalRoot"></div>
<div class="toasts" id="toasts" aria-live="polite"></div>
<script>
const LOGO_LIGHT = 'img/lpf-logo.png';
const LOGO_DARK = 'img/lpf-logo.png';
const IMGS = {json.dumps(imgs)};
{(d/'data.js').read_text()}
{(d/'views.js').read_text()}
{(d/'arch.js').read_text()}
{(d/'mech.js').read_text()}
{(d/'officer.js').read_text()}
{(d/'dist.js').read_text()}
{(d/'pub.js').read_text()}
{(d/'mgmt.js').read_text()}
{(d/'lpf.js').read_text()}
{(d/'intl.js').read_text()}
{(d/'core.js').read_text()}
</script>
'''
(root/'myklasifikasi.html').write_text(html)
(root/'index.html').write_text('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+html+'</body></html>')
(root/'files.json').write_text(json.dumps({v:v for v in imgs.values()}))
print(len(html), 'imgs:', len(imgs))
