# Mapa v8.18: linhas legíveis sobre a imagem (espessura mínima na tela e contorno de contraste) e SNAP de grade
# suspenso enquanto o mapa está visível (o cursor não salta para a grade escondida sob a imagem).
# Uso: pip install playwright && playwright install chromium && python tests/test_mapa3.py
import sys, os, re, json, zlib, struct
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def png(rgb):
    raw=b''.join(b'\x00'+bytes(rgb)*256 for _ in range(256))
    def ch(t,d): c=struct.pack('>I',len(d))+t+d; return c+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',256,256,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')
T=png((60,90,50))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.route(re.compile(r'https://(server\.arcgisonline\.com|clarity\.maptiles\.arcgis\.com|metadata\.maptiles\.arcgis\.com|s3-us-west-2\.amazonaws\.com)/.*'),lambda r:r.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*','Content-Type':'image/png'},body=T))
    pg.goto('file://'+path); pg.wait_for_timeout(600); E=pg.evaluate
    E("()=>{var o=document.getElementById('ov-recover'); if(o) o.classList.remove('show');}")
    E("tplCreate('topografico')")
    def lw(col='#ffffff',w=0.5): return E(f"(()=>{{var c=document.createElement('canvas').getContext('2d');var e={{tp:'line',x1:0,y1:0,x2:1,y2:1,ly:S.curLy,col:'{col}',lw:{w}}};applyStyle(c,e,false);return [c.lineWidth,c.shadowColor,c.shadowBlur];}})()")
    a=lw(); ok('Sem mapa: espessura como antes (0,5 mm = 0,5 px na tela), sem contorno',abs(a[0]-0.5)<1e-9 and a[2]==0,a)
    E("geoGoTo('-11.7286, -49.0681')"); pg.wait_for_timeout(500)
    ok('Com o mapa: o painel mostra as opções de linhas e SNAP',E("!!document.getElementById('geo-halo')&&!!document.getElementById('geo-minw')&&!!document.getElementById('geo-nosnap')"))
    ok('Padrões: contorno ligado, espessura mínima 2 px, SNAP de grade suspenso',E("[geoMapCfg().halo,geoMapCfg().minw,geoMapCfg().nosnap]")==[True,2,True] and E("document.getElementById('geo-halo').checked") and E("document.getElementById('geo-minw').value")=='2')
    a=lw(); ok('Linha de 0,5 mm vira 2 px na tela',abs(a[0]-2)<1e-9,a)
    a=lw(w=1.0); ok('Linhas mais grossas continuam mais grossas (1,0 mm = 4 px)',abs(a[0]-4)<1e-9,a)
    a=lw('#ffffff'); ok('Cor clara ganha contorno escuro',a[2]>0 and a[1].startswith('rgba(0, 0, 0'),a)
    a=lw('#202020'); ok('Cor escura ganha contorno claro',a[2]>0 and a[1].startswith('rgba(255, 255, 255'),a)
    ok('Linhas de construção e cursor com contorno (canvas de desenho e de sobreposição)',E("S.cD.style.filter.indexOf('drop-shadow')>=0&&S.cO.style.filter.indexOf('drop-shadow')>=0"))
    ok('Linhas de construção com no mínimo 1,6 px sobre o mapa',E("(()=>{S.gD.lineWidth=0.7;var v=S.gD.lineWidth;S.gD.lineWidth=1;return v;})()")>=1.6)
    E("()=>{var s=document.getElementById('geo-minw');s.value='0';s.dispatchEvent(new Event('change'));}"); a=lw()
    ok('Espessura "real": volta a 0,5 px',abs(a[0]-0.5)<1e-9 and E("(()=>{S.gD.lineWidth=0.7;var v=S.gD.lineWidth;S.gD.lineWidth=1;return v;})()")<1)
    E("()=>{var s=document.getElementById('geo-minw');s.value='3';s.dispatchEvent(new Event('change'));}"); a=lw(); ok('Espessura mínima 3 px',abs(a[0]-3)<1e-9,a)
    E("()=>{var h=document.getElementById('geo-halo');h.checked=false;h.dispatchEvent(new Event('change'));}"); a=lw()
    ok('Contorno desligado',a[2]==0 and E("S.cD.style.filter")=='')
    E("()=>{var h=document.getElementById('geo-halo');h.checked=true;h.dispatchEvent(new Event('change'));var s=document.getElementById('geo-minw');s.value='2';s.dispatchEvent(new Event('change'));}")
    # SNAP de grade
    E("()=>{var d=ll2d(-11.7286,-49.0681);geoView(d,20);S.modes.osnap=false;S.modes.polar=false;}")
    box=pg.locator('#cw').bounding_box()
    def dev():
        out=[]
        for dx in range(3,150,7): # v8.34: varre mais de um passo da grade, em qualquer tamanho de janela
            x,y=box['x']+500+dx,box['y']+300+dx/3; pg.mouse.move(x,y); pg.wait_for_timeout(20)
            h=E("S.hover"); w=E(f"(()=>{{var r=document.getElementById('cw').getBoundingClientRect();return s2w({x}-r.left,{y}-r.top);}})()")
            out.append(((h['x']-w['x'])**2+(h['y']-w['y'])**2)**0.5*E("S.vp.sc"))
        return max(out)
    E("setTool('line')")
    ok('SNAP F9 continua ligado (o modo do usuário não muda)',E("S.modes.snap&&S.modes.grid"))
    d1=dev(); ok('Sobre o mapa, o cursor fica onde o mouse aponta (sem salto para a grade de 1 m)',d1<1.0,round(d1,2))
    E("()=>{var c=document.getElementById('geo-nosnap');c.checked=false;c.dispatchEvent(new Event('change'));}")
    d2=dev(); ok('Desmarcando "Suspender", o SNAP de grade volta a agir',d2>3,round(d2,2))
    E("()=>{var c=document.getElementById('geo-nosnap');c.checked=true;c.dispatchEvent(new Event('change'));}")
    E("()=>{var r=document.querySelector('#geo-src input[value=\"\"]');r.checked=true;r.dispatchEvent(new Event('change'));}"); pg.wait_for_timeout(100)
    d3=dev(); ok('Mapa desligado: SNAP de grade normal',d3>3,round(d3,2))
    a=lw(); ok('Mapa desligado: espessura e contorno normais',abs(a[0]-0.5)<1e-9 and a[2]==0 and E("S.cD.style.filter")=='')
    E("()=>{if(S.ds)ncEnd();}")
    # persistência e folha
    E("()=>{var r=document.querySelector('#geo-src input[value=esri]');r.checked=true;r.dispatchEvent(new Event('change'));var s=document.getElementById('geo-minw');s.value='3';s.dispatchEvent(new Event('change'));}")
    D=json.loads(E("JSON.stringify(buildDoc())")); ok('As opções ficam gravadas no desenho',D['geoMap']['minw']==3 and D['geoMap']['halo']==True and D['geoMap']['nosnap']==True)
    E("()=>{switchSpace(S.layouts[0].id);}"); a=lw(); ok('Na folha (Layout) nada muda',a[2]==0 and E("S.cD.style.filter")=='')
    E("()=>{switchSpace('model');}")
    ok('Sem erros JavaScript',not errs,errs)
    b.close()
fails=[n for n,c in R if not c]; print(f'\n{len(R)-len(fails)}/{len(R)} testes OK'); sys.exit(1 if fails else 0)
