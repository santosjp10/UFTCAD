# Autoria e licença v8.21: GPLv3 com termos adicionais, janela Sobre, impressão digital do build (SHA-256),
# marcas de autoria nos arquivos exportados (PDF, DXF, SVG, PNG, GeoJSON, KML, JSON, RTF) e comandos SOBRE/CREDITOS.
# Uso: pip install playwright && playwright install chromium && python tests/test_autoria.py
import sys, os, json, re, hashlib
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
dev=path.endswith('dev.html')
# arquivos do repositório
lic=open(os.path.join(ROOT,'LICENSE'),encoding='utf8').read()
ok('LICENSE é a GNU GPL versão 3',lic.lstrip().startswith('GNU GENERAL PUBLIC LICENSE') and 'Version 3, 29 June 2007' in lic)
aut=open(os.path.join(ROOT,'AUTORIA.md'),encoding='utf8').read()
ok('AUTORIA.md com autor, GPL-3.0-or-later e termos da seção 7',all(x in aut for x in ['Jacinto Pereira Santos','GPL-3.0-or-later','seção 7','alínea b','alínea c','alínea e','até a 8.20 foram publicadas sob a Licença MIT']))
mods=sorted(f for f in os.listdir(os.path.join(ROOT,'src','js')) if f.endswith('.js'))
ok('Aviso de autoria e licença no início de cada módulo',all('Jacinto Pereira Santos' in open(os.path.join(ROOT,'src','js',f),encoding='utf8').read()[:300] and 'GPL-3.0-or-later' in open(os.path.join(ROOT,'src','js',f),encoding='utf8').read()[:300] for f in mods),len(mods))
if not dev:
    html=open(path,encoding='utf8').read()
    m=re.search(r"var EDUCAD_BUILD='([0-9a-f]{64})'",html)
    ok('Impressão digital SHA-256 gravada no build',bool(m))
    js=html[html.index('<script>',html.index('</style>'))+8:]; js=js[:js.index('</script>\n</body>')] if '</script>\n</body>' in js else js[:js.rindex('</script>')]
    ok('A impressão é o SHA-256 do código com o marcador',m and hashlib.sha256(js.replace(m.group(1),'@@'+'BUILD@@').encode('utf8')).hexdigest()==m.group(1))
    ok('Metadados de autoria e licença na página',all(x in html for x in ['<meta name="author" content="Jacinto Pereira Santos (UFT)">','<link rel="license" href="https://www.gnu.org/licenses/gpl-3.0.html">','"@type":"SoftwareApplication"','"codeRepository":"https://github.com/santosjp10/UFTCAD"']))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errs=[]; logs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept()); pg.on('console',lambda m:logs.append(m.text))
    pg.goto('file://'+path); pg.wait_for_timeout(700); E=pg.evaluate
    E("()=>{var o=document.getElementById('ov-recover'); if(o) o.classList.remove('show');}")
    ok('Assinatura no console',any('Jacinto Pereira Santos' in l and 'GPL-3.0-or-later' in l for l in logs))
    ok('Mensagem inicial com autor e GPL',E("document.getElementById('cmdlog').textContent.indexOf('© 2026 Jacinto Pereira Santos (UFT) — Software Livre GPL-3.0-or-later')>=0"))
    ok('Barra de status com crédito e GPLv3',E("document.body.textContent.indexOf('© J. P. Santos (UFT) · GPLv3')>=0"))
    E("cmdSubmit('SOBRE')"); pg.wait_for_timeout(300)
    ok('SOBRE abre a janela Sobre',E("document.getElementById('ov-about').classList.contains('show')"))
    T=E("document.getElementById('ov-about').textContent")
    ok('Sobre: autoria, instituição e repositório',all(x in T for x in ['Jacinto Pereira Santos','Universidade Federal do Tocantins','github.com/santosjp10/UFTCAD']))
    ok('Sobre: licença GPL-3.0-or-later e ausência de garantia',('GPL-3.0-or-later' in T) and ('SEM QUALQUER GARANTIA' in T) and ('MIT License' not in T))
    ok('Sobre: termos adicionais da seção 7',('Termos adicionais (GPLv3, seção 7)' in T) and ('não pode remover nem ocultar' in T) and ('deturpar a origem' in T))
    ok('Sobre: "Não deve ser comercializado" substituído por regra compatível com a GPL',('Não deve ser comercializado' not in T) and ('fechar o código de versões derivadas' in T))
    ok('Sobre: como citar',"SANTOS, Jacinto Pereira. EduCAD 2D" in T)
    pg.wait_for_timeout(400)
    integ=E("document.getElementById('ab-integ').textContent")
    if dev: ok('Modo desenvolvimento identificado',E("educadDev()") and 'módulos' in integ,integ)
    else:
        ok('Verificação: código idêntico ao build publicado',integ.startswith('✔'),integ)
        ok('Sobre mostra a impressão digital',E("document.getElementById('ab-build').textContent")==E("EDUCAD_BUILD"))
        ok('SHA-256 interno confere com o do navegador',E("educadSHA256('abc')")=='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
        tam=E("""(async()=>{var sc=Array.from(document.scripts).find(s=>!s.src&&s.text.indexOf('var EDUCAD_BUILD=')>=0);var orig=sc.text;
            Object.defineProperty(sc,'text',{value:orig.replace('Jacinto Pereira Santos','Fulano de Tal'),configurable:true});var r=await educadVerificar();delete sc.text;return r.ok})()""")
        ok('Código alterado (autor trocado) é detectado',tam is False,tam)
    E("closeOv('ov-about')")
    # exportações
    E("()=>{addE({tp:'line',x1:0,y1:0,x2:100,y2:50,ly:0});addE({tp:'circ',cx:50,cy:50,r:20,ly:0});}")
    def grab(js):
        with pg.expect_download() as dl: E(js)
        return dl.value
    for ver in ['2000','12']:
        d=grab(f"expDXF('{ver}')"); t=open(d.path(),'rb').read().decode('cp1252',errors='replace'); h=t.split('SECTION')[0]
        ok(f'DXF {ver} com comentário 999 de autoria no início',t.startswith('999') and 'Jacinto Pereira Santos' in h and 'GPL-3.0-or-later' in h and t.count('EduCAD 2D v')>=1)
    s=E("educadTextoMarca(buildSVG(),'image/svg+xml','educad.svg')"); ok('SVG com comentário de autoria',('<!-- EduCAD 2D v' in s) and ('Jacinto Pereira Santos' in s) and ('<svg' in s))
    d=grab("expPNG()"); pb=open(d.path(),'rb').read()
    ok('PNG com campos tEXt Software/Author/Copyright',pb[:8]==b'\x89PNG\r\n\x1a\n' and b'tEXtSoftware\x00EduCAD 2D' in pb and b'tEXtAuthor\x00Jacinto Pereira Santos' in pb and b'tEXtCopyright' in pb)
    import zlib,struct
    def chunks_ok(b):
        i=8
        while i<len(b):
            L=struct.unpack('>I',b[i:i+4])[0]; tp=b[i+4:i+8]; crc=struct.unpack('>I',b[i+8+L:i+12+L])[0]
            if zlib.crc32(tp+b[i+8:i+8+L])&0xffffffff!=crc: return False
            i+=12+L
            if tp==b'IEND': return True
        return False
    ok('PNG continua válido (CRC de todos os blocos confere)',chunks_ok(pb))
    ok('PNG marcado uma vez só',E("(()=>{var u=new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,1,0,0,0,1,8,6,0,0,0,31,21,196,137,0,0,0,0,73,69,78,68,174,66,96,130]);var a=educadPNGMarca(u),b=educadPNGMarca(a);return a.length>u.length&&b.length===a.length})()"))
    d=grab("saveDoc()"); j=json.load(open(d.path(),encoding='utf8'))
    ok('Desenho .json com "gerador" (autor, licença, build)',j.get('gerador',{}).get('autor')=='Jacinto Pereira Santos' and j['gerador']['licenca']=='GPL-3.0-or-later' and len(j['gerador']['build'])>=3)
    gj=E("educadTextoMarca(JSON.stringify({type:'FeatureCollection',features:[]}),'application/geo+json','a.geojson')")
    ok('GeoJSON com "generator" e ainda válido',json.loads(gj)['generator']['autor']=='Jacinto Pereira Santos' and json.loads(gj)['type']=='FeatureCollection')
    k=E("educadTextoMarca('<?xml version=\"1.0\"?>\\n<kml></kml>','application/vnd.google-earth.kml+xml','a.kml')")
    ok('KML com comentário depois da declaração XML',k.startswith('<?xml') and '<!-- EduCAD 2D' in k)
    rt=E("educadTextoMarca(mdRTF('MEMORIAL DESCRITIVO\\nTeste'),'application/rtf','m.rtf')")
    ok('RTF com propriedades do documento (info/doccomm)','{\\info{\\doccomm Gerado com EduCAD 2D' in rt and rt.startswith('{\\rtf1'))
    pdf=E("(()=>{var b=buildPDF([curLayout()||S.layouts[0]]);var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return s})()") if E("S.layouts&&S.layouts.length") else ''
    if not pdf:
        E("ensureLayouts&&ensureLayouts()"); pdf=E("(()=>{var b=buildPDF([S.layouts[0]]);var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return s})()")
    ok('PDF com Author, Subject (crédito e licença) e Keywords',('/Author (Gerado com EduCAD 2D - software de Jacinto Pereira Santos, UFT)' in pdf) and ('/Subject (EduCAD 2D v' in pdf) and ('GPL-3.0-or-later' in pdf) and ('/Keywords' in pdf))
    ok('CSV e TXT não são alterados',E("educadTextoMarca('a;b','text/csv','x.csv')")=='a;b' and E("educadTextoMarca('abc','text/plain','x.txt')")=='abc')
    ok('Comandos CREDITOS, AUTORIA e LICENCA abrem o Sobre',all(E(f"(()=>{{closeOv('ov-about');cmdSubmit('{c}');return document.getElementById('ov-about').classList.contains('show')}})()") for c in ['CREDITOS','AUTORIA','LICENCA']))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
