# Lote 3 v8.29 (como no AutoCAD/ZWCAD): cotas novas — comprimento de arco (DIMARC/DAR) e coordenada (DIMORDINATE/DOR) —
# e botões com seta ▾ para Cotas, Trim/Extend, Fillet/Chamfer, Texto, Array e Zoom.
# Uso: pip install playwright ezdxf && playwright install chromium && python tests/test_cotas_menus.py
import sys, os, math, tempfile, json
from playwright.sync_api import sync_playwright
import ezdxf
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def nr(a,b,t=1e-6): return a is not None and abs(a-b)<=t
KEYS=['educad-cota-tipo','educad-trim-tipo','educad-fillet-tipo','educad-texto-tipo','educad-array-tipo','educad-zoom-tipo']
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800},accept_downloads=True)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(300); E=pg.evaluate
    E("(k)=>k.forEach(x=>localStorage.removeItem(x))",KEYS); pg.reload(); pg.wait_for_timeout(500)
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    def fresh(pre=''):
        E("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));if(S.ds)ncEnd();setTool('select');S.ents=[];S.sel=[];S.dimoOrig={x:0,y:0};S.vp={x:500,y:350,sc:4};renderAll();}")
        if pre: E("()=>{"+pre+";renderAll();}")
    def menu(btn,mid,met): pg.click('#'+btn+'-dd'); pg.wait_for_timeout(60); pg.click(f'#{mid} .am-it[data-met="{met}"]'); pg.wait_for_timeout(40)
    def typ(seq):
        for t in seq: E("cmdSubmit("+repr(t)+")")
    def last(tp=None): return E(f"(()=>{{var a=S.ents.filter(e=>{('e.tp==='+repr(tp)) if tp else 'true'});return a.length?JSON.parse(JSON.stringify(a[a.length-1])):null}})()")
    def ents(tp): return E(f"S.ents.filter(e=>e.tp==={tp!r}).map(e=>JSON.parse(JSON.stringify(e)))")
    def prims(): return E("dimPrims(S.ents[S.ents.length-1])")
    def texts(): return [q['txt'] for q in prims() if q['k']=='text']
    # ── menus e faixa de opções
    SPL=[('rb-dim','dim-menu',['Linear','Alinhada','Angular','Comprimento de arco','Raio','Diâmetro','Coordenada']),
         ('rb-trim','trim-menu',['Trim — aparar','Extend — estender']),
         ('rb-fillet','fillet-menu',['Fillet — concordância','Chamfer — chanfro']),
         ('rb-mtext','text-menu',['Texto múltiplo','Texto de uma linha']),
         ('rb-array','array-menu',['Retangular','Polar','Caminho']),
         ('rb-zoom','zoom-menu',['Extensão','Janela','Anterior','Tudo','Objeto','Centro','Escala'])]
    for btn,mid,names in SPL:
        pg.click('#'+btn+'-dd'); pg.wait_for_timeout(80); got=E(f"Array.from(document.querySelectorAll('#{mid} .am-it span')).map(s=>s.textContent)")
        ok(f'Menu {btn[3:]} com as opções',got==names,got)
        ok(f'Menu {btn[3:]}: cada opção com ícone',E(f"Array.from(document.querySelectorAll('#{mid} .am-it')).every(i=>i.querySelector('svg'))"))
        pg.keyboard.press('Escape')
    hid=['rb-dimali','rb-dimr','rb-dimd','rb-dima','rb-extend','rb-chamfer','rb-text','rb-zoomwin','rb-zoomprev']
    ok('Botões absorvidos ficam ocultos (continuam na página)',all(E(f"!!document.getElementById('{i}')") and not pg.locator('#'+i).is_visible() for i in hid))
    ok('Cota em série e de base continuam à vista',pg.locator('#rb-dimcont').is_visible() and pg.locator('#rb-dimbase').is_visible())
    ok('Botões principais com seta ▾ e o comando padrão',[E(f"document.getElementById('{x[0]}').getAttribute('data-cmd')") for x in SPL]==['DLI','TR','F','T','AR','ZE'])
    hs={}
    for w in (1920,1366,1024):
        pg.set_viewport_size({'width':w,'height':768}); pg.wait_for_timeout(150)
        hs[w]=E("document.getElementById('ribbon').getBoundingClientRect().height")
    pg.set_viewport_size({'width':1366,'height':800}); pg.wait_for_timeout(100)
    ok('Faixa de opções com no máximo duas linhas (≤ 160 px) de 1024 a 1920 px',all(h<=160 for h in hs.values()),hs)
    # ── Cotas ▾ escolhe a ferramenta e lembra a escolha
    for met,tool,cmd in [('ali','dimali','DAL'),('ang','dima','DAN'),('rad','dimr','DRA'),('dia','dimd','DDI'),('arc','dimarc','DAR'),('ord','dimord','DOR'),('lin','dim','DLI')]:
        fresh(); menu('rb-dim','dim-menu',met)
        ok(f'Cotas ▾ {met}: ferramenta {tool}, botão passa a {cmd}',E("S.tool")==tool and E("document.getElementById('rb-dim').getAttribute('data-cmd')")==cmd and cmd in E("document.getElementById('rb-dim').title"))
    fresh(); menu('rb-dim','dim-menu','ali'); fresh(); pg.click('#rb-dim'); pg.wait_for_timeout(40)
    ok('Clique no botão repete o último tipo de cota',E("S.tool")=='dimali' and E("localStorage.getItem('educad-cota-tipo')")=='ali')
    ok('Rótulo do botão acompanha a escolha (Alinhada)',E("document.getElementById('rb-dim').textContent").startswith('Alinhada'),E("document.getElementById('rb-dim').textContent"))
    menu('rb-dim','dim-menu','lin'); ok('… e volta a Linear',E("document.getElementById('rb-dim').textContent").startswith('Linear'))
    # ── DIMARC: arco de raio 10, de 0° a 90°
    fresh("addE({tp:'arc',cx:0,cy:0,r:10,sa:0,ea:Math.PI/2})"); typ(['DAR'])
    ok('DAR inicia a cota de comprimento de arco','arco' in E("document.getElementById('cmdlbl').textContent").lower())
    typ(['7.0711,7.0711','10.6066,10.6066']); e=last('dima')
    L=10*math.pi/2
    ok('DIMARC cria a cota (marcada como comprimento de arco)',e and e.get('arcLen') is True and nr(e['vx'],0) and nr(e['x1'],10) and nr(e['y2'],10),e)
    ok('Medida = r·θ = 15,708',nr(E("dimMeasure(S.ents[S.ents.length-1])"),L,1e-6))
    tx=texts(); ok('Texto mostra o comprimento (não o ângulo)',tx and tx[0].replace(',','.').startswith('15.7') and '°' not in tx[0],tx)
    ok('Símbolo ⌒ desenhado sobre o número',sum(1 for q in prims() if q['k']=='arc' and q.get('sym'))==1)
    G=E("dimAngGeom(S.ents[S.ents.length-1])"); ok('Linha de cota no raio escolhido (15), concêntrica',nr(G['R'],15,1e-3) and nr(G['sweep'],math.pi/2,1e-9))
    ok('Repete: volta a pedir o arco',E("S.tool")=='dimarc' and E("S.ds.phase")=='obj')
    typ(['50,50']); ok('Clique fora de arco: mensagem e continua pedindo',len(ents('dima'))==1 and E("S.ds.phase")=='obj')
    E("ncEnd()")
    E("()=>{var e=S.ents[1];scalE(e,{x:0,y:0},2);}"); ok('Escalar ×2: comprimento dobra (31,416)',nr(E("dimMeasure(S.ents[1])"),2*L,1e-6))
    E("()=>{var e=S.ents[1];mirr(e,{x:0,y:0},{x:0,y:1});}"); ok('Espelhar: continua medindo o mesmo arco',nr(E("dimMeasure(S.ents[1])"),2*L,1e-6))
    # trecho em arco de polilinha (semicírculo de raio 5)
    fresh("addE({tp:'pl',pts:[{x:0,y:0,b:1},{x:10,y:0}],closed:false})"); typ(['DAR','5,-5','5,-9']); e=last('dima')
    ok('DIMARC em trecho em arco de polilinha (semicírculo r=5 → 15,708)',e and nr(E("dimMeasure(S.ents[S.ents.length-1])"),5*math.pi,1e-6),e)
    E("ncEnd()")
    # ── DIMORDINATE
    fresh(); typ(['DOR','30,20','30,45']); e=last('dimo')
    ok('DOR: chamada vertical → coordenada X = 30',e and e['ax']=='x' and nr(e['fx'],30) and nr(e['qy'],45) and nr(E("dimMeasure(S.ents[0])"),30),e)
    ok('Texto 30 (vertical, alinhado à chamada)',any(t.replace(',','.').startswith('30') for t in texts()) and any(nr(q.get('rot',0),math.pi/2) for q in prims() if q['k']=='text'),prims())
    ok('Camada de cotas mantida (campo da camada intacto)',e['ly']==2)
    typ(['30,20','60,20']); e=last('dimo'); ok('Chamada horizontal → coordenada Y = 20',e['ax']=='y' and nr(E("dimMeasure(S.ents[1])"),20))
    typ(['30,20','Y','40,50']); e=last('dimo'); ok('Opção Y força a coordenada Y',e['ax']=='y' and nr(E("dimMeasure(S.ents[2])"),20))
    typ(['10,5','25,30']); ok('Chamada com dobra (3 segmentos) quando o fim não está alinhado',sum(1 for q in prims() if q['k']=='line')==3,prims())
    typ(['O','100,100','130,120','130,150']); e=last('dimo'); ok('Opção Origem: X medido a partir da nova origem (30)',nr(e['ox'],100) and nr(E("dimMeasure(S.ents[S.ents.length-1])"),30))
    typ(['O','']); ok('Origem: Enter volta a 0,0',E("S.dimoOrig.x")==0 and E("S.dimoOrig.y")==0)
    E("ncEnd()")
    fresh(); typ(['DOR','-12.5,8','-12.5,30']); E("ncEnd()")
    ok('Coordenada negativa (−12,5)',any('-12' in t for t in texts()),texts())
    E("()=>transl(S.ents[0],20,0)"); ok('Mover: a coordenada acompanha (7,5)',nr(E("dimMeasure(S.ents[0])"),7.5))
    E("()=>rotat(S.ents[0],{x:0,y:0},Math.PI/2)"); e=last('dimo'); ok('Girar 90°: troca o eixo (X → Y)',e['ax']=='y' and nr(e['fx'],-8) and nr(E("dimMeasure(S.ents[0])"),7.5),e)
    g=E("getGrips(S.ents[0]).map(g=>g.key)"); ok('Grips: ponto do elemento e fim da chamada',g==['f','q'],g)
    E("()=>stretchGrip(S.ents[0],'f',{x:-8,y:7.5},{x:-8,y:12})"); ok('Grip do elemento recalcula a coordenada',nr(E("dimMeasure(S.ents[0])"),12))
    ok('Seleção por clique na cota de coordenada',E("hitEnt(S.ents[0],S.ents[0].fx+(S.ents[0].qx-S.ents[0].fx)*0.5,S.ents[0].fy+(S.ents[0].qy-S.ents[0].fy)*0.1,1)") or E("(()=>{var e=S.ents[0],p=dimPrims(e).find(q=>q.k==='line');return hitEnt(e,(p.x1+p.x2)/2,(p.y1+p.y2)/2,0.5)})()"))
    ok('Propriedades: Cota de coordenada',E("TP_NAMES.dimo")=='Cota de coordenada')
    # ── DXF 2000: dimensões nativas, reimportação e salvar/abrir
    fresh("addE({tp:'arc',cx:0,cy:0,r:10,sa:0,ea:Math.PI/2})"); typ(['DAR','7.0711,7.0711','10.6066,10.6066']); E("ncEnd()"); typ(['DOR','30,20','30,45']); typ(['30,20','60,20']); E("ncEnd()")
    with pg.expect_download() as dl: E("expDXF('2000')")
    tmp=os.path.join(tempfile.mkdtemp(),'x.dxf'); dl.value.save_as(tmp); doc=ezdxf.readfile(tmp); M=list(doc.modelspace())
    D=[x for x in M if x.dxftype()=='DIMENSION']
    ok('DXF 2000: três DIMENSION',len(D)==3,[x.dxftype() for x in M])
    od=[x for x in D if (x.dxf.dimtype&15)==6]
    ok('Cotas de coordenada como DIMENSION tipo 6 (X com a marca 64)',len(od)==2 and sorted(bool(x.dxf.dimtype&64) for x in od)==[False,True],[x.dxf.dimtype for x in D])
    ox=[x for x in od if x.dxf.dimtype&64][0]; ok('Ponto do elemento e fim da chamada (13/14)',nr(ox.dxf.defpoint2.x,30) and nr(ox.dxf.defpoint3.y,45))
    ad=[x for x in D if (x.dxf.dimtype&15)==5]; ok('Comprimento de arco: texto fixo com ⌒ e o valor',len(ad)==1 and '\\U+2312' in ad[0].dxf.text and '15' in ad[0].dxf.text,ad and ad[0].dxf.text)
    ok('DXF 2000 válido (auditoria sem erros)',len(doc.audit().errors)==0)
    blk=[x for x in doc.blocks.get(ad[0].dxf.geometry) if x.dxftype()=='ARC']; ok('Bloco da cota traz o arco de cota e o símbolo ⌒',len(blk)>=2)
    with pg.expect_download() as dl2: E("expDXF('12')")
    t12=os.path.join(tempfile.mkdtemp(),'x12.dxf'); dl2.value.save_as(t12); d12=ezdxf.readfile(t12)
    ok('DXF R12: cotas novas explodidas em linhas, arcos e textos',any(x.dxftype()=='TEXT' for x in d12.modelspace()) and not any(x.dxftype()=='DIMENSION' for x in d12.modelspace()))
    raw=open(tmp,'rb').read(); E("()=>{S.ents=[];}"); E("(b)=>importDxfBuffer(new Uint8Array(b).buffer,'x.dxf',true)",list(raw)); pg.wait_for_timeout(200)
    ok('DXF: reimportação traz o desenho das cotas',E("S.ents.length")>3)
    fresh("addE({tp:'arc',cx:0,cy:0,r:10,sa:0,ea:Math.PI/2})"); typ(['DAR','7.0711,7.0711','10.6066,10.6066']); E("ncEnd()"); typ(['DOR','30,20','30,45']); E("ncEnd()")
    d=E("JSON.stringify(buildDoc())"); E(f"applyDoc(JSON.parse({json.dumps(d)}),'t')")
    ok('Salvar/abrir preserva as cotas novas',len(ents('dimo'))==1 and any(x.get('arcLen') for x in ents('dima')))
    # ── Trim/Extend, Fillet/Chamfer, Texto
    for btn,mid,met,tool in [('rb-trim','trim-menu','ex','extend'),('rb-trim','trim-menu','tr','trim'),('rb-fillet','fillet-menu','cha','chamfer'),('rb-fillet','fillet-menu','f','fillet'),
                             ('rb-mtext','text-menu','dt','text'),('rb-mtext','text-menu','mt','mtext')]:
        fresh(); menu(btn,mid,met); ok(f'{btn[3:]} ▾ {met} → {tool}',E("S.tool")==tool)
    fresh(); menu('rb-trim','trim-menu','ex'); fresh(); pg.click('#rb-trim'); pg.wait_for_timeout(40)
    ok('Clique no botão Aparar repete o último (Extend) e mostra EX',E("S.tool")=='extend' and E("document.getElementById('rb-trim').getAttribute('data-cmd')")=='EX')
    menu('rb-trim','trim-menu','tr')
    # ── Array: tipo pré-selecionado
    for met in ['polar','path','rect']:
        fresh("addE({tp:'circ',cx:0,cy:0,r:2});S.sel=[S.ents[0].id]"); menu('rb-array','array-menu',met)
        ok(f'Array ▾ {met}: abre a janela com o tipo marcado',E("document.getElementById('ov-array').classList.contains('show')") and E("document.querySelector('input[name=\"artype\"]:checked').value")==met
           and E(f"document.getElementById('ar-{met}-form').style.display")=='')
    fresh(); menu('rb-array','array-menu','polar'); ok('Array sem seleção: avisa e não abre',not E("document.getElementById('ov-array').classList.contains('show')"))
    menu('rb-array','array-menu','rect'); fresh()
    # ── Zoom
    fresh("addE({tp:'line',x1:0,y1:0,x2:100,y2:50})"); E("()=>{S.vp={x:0,y:0,sc:0.2};renderAll();}")
    menu('rb-zoom','zoom-menu','ext'); ok('Zoom ▾ Extensão enquadra o desenho',E("S.vp.sc")>1)
    menu('rb-zoom','zoom-menu','win'); ok('Zoom ▾ Janela pede os cantos','canto' in E("document.getElementById('cmdlbl').textContent").lower())
    typ(['0,0','20,20']); sc=E("S.vp.sc"); menu('rb-zoom','zoom-menu','prev'); ok('Zoom ▾ Anterior volta à vista anterior',E("S.vp.sc")<sc)
    s0=E("S.vp.sc"); menu('rb-zoom','zoom-menu','esc'); typ(['2x']); ok('Zoom ▾ Escala 2x dobra a ampliação',nr(E("S.vp.sc"),2*s0,1e-6*s0) and E("S.tool")=='select',(s0,E("S.vp.sc")))
    menu('rb-zoom','zoom-menu','cen'); ok('Zoom ▾ Centro pede o ponto central','central' in E("document.getElementById('cmdlbl').textContent").lower()); E("()=>{if(S.ds)ncEnd();}")
    typ(['ZC']); ok('ZC = Zoom Centro','central' in E("document.getElementById('cmdlbl').textContent").lower()); E("()=>{if(S.ds)ncEnd();}")
    menu('rb-zoom','zoom-menu','ext')
    # ── HELP
    E("document.getElementById('cmdinput').value='HELP'"); pg.press('#cmdinput','Enter'); pg.wait_for_timeout(60)
    txt=E("document.getElementById('cmdlog').textContent") if E("!!document.getElementById('cmdlog')") else E("document.body.textContent")
    ok('HELP cita DAR e DOR',('DAR=Comprimento de arco' in txt) and ('DOR=Coordenada' in txt))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
