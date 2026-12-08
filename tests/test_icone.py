# Ícone v8.23 ("Talhão georreferenciado"): arquivos, tamanhos, manifesto, favicon, cache offline e logotipo na tela.
# Uso: pip install playwright && playwright install chromium && python tests/test_icone.py
import sys, os, json, struct
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def png(f):
    b=open(os.path.join(ROOT,'icons',f),'rb').read(); w,h=struct.unpack('>II',b[16:24]); return b[:8]==b'\x89PNG\r\n\x1a\n',w,h,b[25]
for f,s in [('icon-192.png',192),('icon-512.png',512),('icon-maskable-512.png',512),('favicon-32.png',32),('apple-touch-icon.png',180)]:
    v,w,h,ct=png(f); ok(f'{f} é PNG {s}×{s}',v and w==s and h==s,(w,h))
ok('Ícone "any" com cantos transparentes (RGBA)',png('icon-512.png')[3]==6)
ok('Maskable e Apple sem transparência (fundo cheio)',png('icon-maskable-512.png')[3]==2 and png('apple-touch-icon.png')[3]==2)
for f in ['icon.svg','favicon.svg','icon-maskable.svg']:
    t=open(os.path.join(ROOT,'icons',f),encoding='utf8').read(); ok(f'{f}: SVG com o talhão (vértices laranja e broto verde)',t.startswith('<svg') and '#ffb020' in t and '#3ddc84' in t and '#19c3ff' in t)
man=json.load(open(os.path.join(ROOT,'manifest.webmanifest'),encoding='utf8'))
ok('Manifesto com 192, 512 e maskable',sorted((i['sizes'],i['purpose']) for i in man['icons'])==[('192x192','any'),('512x512','any'),('512x512','maskable')])
sw=open(os.path.join(ROOT,'sw.js'),encoding='utf8').read()
ok('Manifesto e ícones com endereço versionado (?v=) para furar o cache do navegador',all(i['src'].endswith('?v='+man['icons'][0]['src'].split('?v=')[1]) and '?v=8.' in i['src'] for i in man['icons']))
ok('Service worker revalida no servidor e acha o ícone offline mesmo com ?v=',"cache: 'no-cache'" in sw and "cache: 'reload'" in sw and 'ignoreSearch: true' in sw)
ok('Ícones novos no cache offline',all(x in sw for x in ['icons/icon.svg','icons/favicon.svg','icons/favicon-32.png','icons/apple-touch-icon.png']))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    ok('Favicon SVG e PNG 32 no <head>',E("!!document.querySelector('link[rel=icon][type=\"image/svg+xml\"][href^=\"icons/favicon.svg?v=\"]')&&!!document.querySelector('link[rel=icon][sizes=\"32x32\"]')"))
    ok('Ícone da Apple 180 px',E("document.querySelector('link[rel=apple-touch-icon]').getAttribute('href')").startswith('icons/apple-touch-icon.png?v='))
    ok('Logotipo ao lado do nome no topo, carregado',E("(()=>{var i=document.querySelector('.logo .logo-ic');return !!i&&i.complete&&i.naturalWidth>0})()"))
    ok('Nome "EduCAD 2D" sem espaços extras',E("document.querySelector('.logo').textContent.trim()")=='EduCAD 2D')
    ok('Ícone na tela de abertura e na janela Sobre',E("!!document.querySelector('.ss-logo .ss-ic')&&!!document.querySelector('#ov-about h3 img')"))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
