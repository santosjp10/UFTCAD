# Lote 2 v8.28 (como no AutoCAD/ZWCAD): Retângulo ▾ (2 cantos, dimensões, área, rotacionado, chanfro, concordância;
# REC com opções) e Linha ▾ (linha, linha de construção XLINE — H/V/ângulo/referência/bissetriz/paralela —, semirreta RAY),
# com desenho, seleção, OSNAP, TRIM, OFFSET, transformações, ZOOM Extensão e DXF das linhas infinitas.
# Uso: pip install playwright ezdxf && playwright install chromium && python tests/test_retangulo_linhas.py
import sys, os, math, tempfile, json
from playwright.sync_api import sync_playwright
import ezdxf
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def nr(a,b,t=1e-6): return a is not None and abs(a-b)<=t
def area(pts,closed=True):
    A=0; n=len(pts)
    for i in range(n):
        p=pts[i]; q=pts[(i+1)%n]; A+=p['x']*q['y']-q['x']*p['y']
        b=p.get('b',0)
        if b:
            c=math.hypot(q['x']-p['x'],q['y']-p['y']); th=4*math.atan(b); r=c/(2*math.sin(abs(th)/2)); A+=2*(r*r/2*(abs(th)-math.sin(abs(th))))*(1 if th>0 else -1)
    return A/2
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800},accept_downloads=True)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    E("localStorage.removeItem('educad-retangulo-metodo');localStorage.removeItem('educad-linha-metodo')")
    def fresh(pre=''):
        E("()=>{if(S.ds)ncEnd();setTool('select');S.ents=[];S.sel=[];S.vp={x:500,y:350,sc:4};renderAll();}")
        if pre: E("()=>{"+pre+";renderAll();}")
    def menu(btn,mid,met): pg.click('#'+btn+'-dd'); pg.wait_for_timeout(60); pg.click(f'#{mid} .am-it[data-met="{met}"]'); pg.wait_for_timeout(40)
    def typ(seq):
        for t in seq: E("cmdSubmit("+repr(t)+")")
    def last(tp=None): return E(f"(()=>{{var a=S.ents.filter(e=>{('e.tp==='+repr(tp)) if tp else 'true'});return a.length?JSON.parse(JSON.stringify(a[a.length-1])):null}})()")
    def ents(tp): return E(f"S.ents.filter(e=>e.tp==={tp!r}).map(e=>JSON.parse(JSON.stringify(e)))")
    def ang(e): return (math.degrees(math.atan2(e['y2']-e['y1'],e['x2']-e['x1']))+360)%180
    # ── menus
    for btn,mid,names in [('rb-rectangle','rec-menu',['2 Cantos','Dimensões','Área','Rotacionado','Cantos chanfrados','Cantos arredondados']),
                          ('rb-line','ln-menu',['Linha','Linha de construção','Construção horizontal','Construção vertical','Construção com ângulo','Bissetriz','Paralela (deslocamento)','Semirreta'])]:
        pg.click('#'+btn+'-dd'); pg.wait_for_timeout(80); got=E(f"Array.from(document.querySelectorAll('#{mid} .am-it span')).map(s=>s.textContent)")
        ok(f'Menu {btn[3:]} com os métodos',got==names,got); pg.keyboard.press('Escape')
    # ── retângulo
    fresh(); menu('rb-rectangle','rec-menu','c2'); typ(['0,0','40,20']); e=last()
    ok('2 Cantos: comando REC clássico',E("S.tool")=='rectangle' and e['tp']=='rect' and nr(e['w'],40) and nr(e['h'],20))
    fresh(); menu('rb-rectangle','rec-menu','dim'); typ(['0,0','40','20','@-5,5']); e=last()
    ok('Dimensões 40 × 20, lado escolhido pelo clique (para a esquerda e para cima)',e['tp']=='rect' and nr(e['x'],-40) and nr(e['y'],0) and nr(e['w'],40) and nr(e['h'],20),e)
    fresh(); menu('rb-rectangle','rec-menu','area'); typ(['0,0','800','C','40']); e=last()
    ok('Área 800 com comprimento 40 → largura 20',nr(e['w'],40) and nr(e['h'],20),e)
    fresh(); menu('rb-rectangle','rec-menu','area'); typ(['0,0','800','L','40']); e=last()
    ok('Área 800 com largura 40 → comprimento 20',nr(e['w'],20) and nr(e['h'],40),e)
    fresh(); menu('rb-rectangle','rec-menu','rot'); c,s=math.cos(math.radians(30)),math.sin(math.radians(30))
    typ(['0,0','30',f'{40*c-20*s:.9f},{40*s+20*c:.9f}'.replace(',','x').replace('.',',').replace('x',';') if False else f'@{40*c-20*s:.9f},{40*s+20*c:.9f}']); e=last()
    sides=[math.hypot(e['pts'][(i+1)%4]['x']-e['pts'][i]['x'],e['pts'][(i+1)%4]['y']-e['pts'][i]['y']) for i in range(4)] if e and e['tp']=='pl' else []
    ok('Rotacionado 30°: polilinha fechada 40 × 20 girada',e['tp']=='pl' and e['closed'] and len(e['pts'])==4 and nr(sorted(sides)[0],20,1e-6) and nr(sorted(sides)[3],40,1e-6) and nr(math.degrees(math.atan2(e['pts'][1]['y']-e['pts'][0]['y'],e['pts'][1]['x']-e['pts'][0]['x'])),30,1e-6),sides)
    fresh(); menu('rb-rectangle','rec-menu','rot'); typ(['0,0','10,10','@0,28.2842712']); e=last()
    ok('Rotacionado com ângulo clicado (45°)',e['tp']=='pl' and nr(math.degrees(math.atan2(e['pts'][1]['y']-e['pts'][0]['y'],e['pts'][1]['x']-e['pts'][0]['x'])),45,1e-6),e['pts'][:2])
    fresh(); menu('rb-rectangle','rec-menu','cham'); typ(['5','3','0,0','40,20']); e=last()
    ok('Cantos chanfrados 5 × 3: 8 vértices e área 770',e['tp']=='pl' and len(e['pts'])==8 and nr(area(e['pts']),770),(len(e['pts']),area(e['pts'])))
    ok('Chanfro: distâncias nas posições certas',[(round(q['x'],6),round(q['y'],6)) for q in e['pts']]==[(3,0),(35,0),(40,3),(40,15),(37,20),(5,20),(0,17),(0,5)],e['pts'])
    fresh(); menu('rb-rectangle','rec-menu','cham'); typ(['2','','0,0','10,10']); e=last()
    ok('Chanfro com Enter: segunda distância igual à primeira',nr(area(e['pts']),100-4*2),area(e['pts']))
    fresh(); menu('rb-rectangle','rec-menu','fill'); typ(['5','0,0','40,20']); e=last()
    ok('Cantos arredondados r=5: área 800 − (4 − π)·25',e['tp']=='pl' and nr(area(e['pts']),800-(4-math.pi)*25,1e-6),area(e['pts']))
    bb=E("(()=>{var b=bbox(S.ents[0]);return [b.x,b.y,b.w,b.h]})()"); ok('Concordância: o contorno continua 40 × 20',all(nr(a,b2,1e-6) for a,b2 in zip(bb,[0,0,40,20])),bb)
    fresh(); menu('rb-rectangle','rec-menu','fill'); typ(['15','0,0','40,20'])
    ok('Raio grande demais: avisa e espera outro canto',last() is None and E("S.ds&&S.ds.phase")=='c2' and 'grande demais' in E("document.getElementById('cmdlog').textContent"))
    typ(['40,40']); ok('…e aceita um retângulo que comporte o raio (40 × 40)',last() is not None and nr(area(last()['pts']),1600-(4-math.pi)*225,1e-6))
    ok('Um único Ctrl+Z desfaz o retângulo',E("undo(),S.ents.length")==0)
    fresh(); menu('rb-rectangle','rec-menu','fill'); typ(['5','0,0']); typ(['R','90','@-20,40']); e=last()
    ok('Opções combinadas: concordância + rotação 90°',e['tp']=='pl' and nr(area(e['pts']),800-(4-math.pi)*25,1e-6),area(e['pts']))
    # REC clássico com as opções do AutoCAD
    fresh(); E("setTool('rectangle')"); typ(['CO','5','0,0','40,20']); ok('REC → CO (concordância) digitado',last()['tp']=='pl' and nr(area(last()['pts']),800-(4-math.pi)*25,1e-6))
    fresh(); E("setTool('rectangle')"); typ(['CH','2','','0,0','10,10']); ok('REC → CH (chanfro) digitado',nr(area(last()['pts']),92))
    fresh(); E("setTool('rectangle')"); typ(['0,0','40,20','C','20,10','5']); ok('Depois de um retângulo, C continua sendo o comando CIRCLE',[x['tp'] for x in E("S.ents.map(e=>({tp:e.tp}))")]==['rect','circ'])
    fresh(); E("setTool('rectangle')"); typ(['0,0','40,20']); E("S.sel=[S.ents[0].id]"); typ(['CO','0,0','@50,0','']); ok('Depois de um retângulo, CO continua sendo o comando COPY',[x['tp'] for x in E("S.ents.map(e=>({tp:e.tp}))")]==['rect','rect'])
    fresh(); E("setTool('rectangle')"); typ(['0,0','D','30','10','@1,1']); e=last(); ok('REC → 1º canto → D (dimensões) digitado',e['tp']=='rect' and nr(e['w'],30) and nr(e['h'],10),e)
    fresh(); E("setTool('rectangle')"); typ(['0,0','A','100','C','20']); e=last(); ok('REC → 1º canto → A (área) digitado',nr(e['w'],20) and nr(e['h'],5),e)
    fresh(); E("setTool('rectangle')"); typ(['0,0','R','90','@-20,40']); e=last(); ok('REC → 1º canto → R (rotação) digitado',e['tp']=='pl' and len(e['pts'])==4,e)
    # ── linhas de construção e semirreta
    fresh(); menu('rb-line','ln-menu','xl'); typ(['0,0','10,10','0,10','']); X=ents('xline')
    ok('Linha de construção: várias pelo mesmo ponto',len(X)==2 and all(nr(x['x1'],0) and nr(x['y1'],0) for x in X) and sorted(round(ang(x)) for x in X)==[45,90],X)
    ok('Um único Ctrl+Z desfaz as linhas de construção da execução',E("undo(),S.ents.length")==0)
    fresh(); menu('rb-line','ln-menu','hor'); typ(['0,5','3,-5','']); X=ents('xline'); ok('Construção horizontal',len(X)==2 and all(round(ang(x))%180==0 for x in X) and sorted(round(x['y1']) for x in X)==[-5,5])
    fresh(); menu('rb-line','ln-menu','ver'); typ(['7,0','']); X=ents('xline'); ok('Construção vertical',len(X)==1 and round(ang(X[0]))==90 and nr(X[0]['x1'],7))
    fresh(); menu('rb-line','ln-menu','ang'); typ(['30','0,0','']); X=ents('xline'); ok('Construção com ângulo de 30°',len(X)==1 and nr(ang(X[0]),30,1e-9))
    fresh("addE({tp:'line',x1:0,y1:0,x2:20,y2:20})"); menu('rb-line','ln-menu','ang'); typ(['R','10,10','90','50,0','']); X=ents('xline')
    ok('Ângulo com [Referência]: perpendicular a uma linha de 45°',len(X)==1 and nr(ang(X[0]),135,1e-9),[ang(x) for x in X])
    fresh(); menu('rb-line','ln-menu','bis'); typ(['0,0','10,0','0,10','']); X=ents('xline'); ok('Bissetriz de um ângulo reto (45°)',len(X)==1 and nr(ang(X[0]),45,1e-9))
    fresh(); menu('rb-line','ln-menu','bis'); typ(['0,0','10,0','-10,0','']); X=ents('xline'); ok('Bissetriz de um ângulo raso (perpendicular)',len(X)==1 and nr(ang(X[0]),90,1e-9))
    fresh("addE({tp:'line',x1:0,y1:0,x2:40,y2:0})"); menu('rb-line','ln-menu','par'); typ(['5','20,0','20,3','']); X=ents('xline')
    ok('Paralela a 5 do lado clicado',len(X)==1 and nr(X[0]['y1'],5) and round(ang(X[0]))%180==0,X)
    fresh("addE({tp:'line',x1:0,y1:0,x2:40,y2:0})"); menu('rb-line','ln-menu','par'); typ(['T','20,0','3,-7','']); X=ents('xline')
    ok('Paralela [Através] de um ponto',len(X)==1 and nr(X[0]['y1'],-7),X)
    fresh(); menu('rb-line','ln-menu','ray'); typ(['0,0','10,0','0,10','']); Y=ents('ray'); ok('Semirreta: várias a partir do mesmo ponto',len(Y)==2 and all(nr(y['x1'],0) for y in Y))
    fresh(); typ(['XL','H','0,0','']); ok('XL digitado com H',len(ents('xline'))==1)
    fresh(); typ(['RAY','0,0','5,5','']); ok('RAY digitado',len(ents('ray'))==1)
    fresh(); menu('rb-line','ln-menu','line'); typ(['0,0','10,0','']); ok('Linha: comando L clássico',len(ents('line'))==1)
    # tela, seleção, OSNAP
    fresh("addE({tp:'xline',x1:0,y1:0,x2:1,y2:0});addE({tp:'ray',x1:0,y1:10,x2:1,y2:10})")
    ok('Linha de construção selecionável longe da base',E("hitEnt(S.ents[0],5000,0)") and not E("hitEnt(S.ents[0],5000,5)"))
    ok('Semirreta: só para um lado',E("hitEnt(S.ents[1],300,10)") and not E("hitEnt(S.ents[1],-300,10)"))
    drawn=E("(()=>{var n=0,c=document.createElement('canvas').getContext('2d');var L=c.lineTo.bind(c);c.lineTo=function(x,y){n++;return L(x,y)};c.canvas.width=800;c.canvas.height=600;drawE(c,S.ents[0],false);return n})()")
    ok('Desenho recortado na tela (um segmento)',drawn==1,drawn)
    E("addE({tp:'circ',cx:20,cy:0,r:5})")
    ips=E("entIntersectSnap(S.ents[0],S.ents[2]).map(q=>[+q.x.toFixed(6),+q.y.toFixed(6)])"); ok('OSNAP interseção com círculo',sorted(ips)==[[15,0],[25,0]],ips)
    ok('OSNAP: base da linha de construção como ponto médio; da semirreta como extremidade',E("snapPts(S.ents[0])[0].st")=='mid' and E("snapPts(S.ents[1])[0].st")=='end')
    # TRIM
    fresh("addE({tp:'xline',x1:0,y1:0,x2:1,y2:0});addE({tp:'circ',cx:0,cy:0,r:10})")
    E("doTrim(S.ents[0],{x:0,y:0},[S.ents[1].id])"); Y=ents('ray')
    ok('TRIM dentro do círculo: a linha de construção vira duas semirretas',len(Y)==2 and len(ents('xline'))==0 and sorted(round(y['x1']) for y in Y)==[-10,10],Y)
    fresh("addE({tp:'xline',x1:0,y1:0,x2:1,y2:0});addE({tp:'circ',cx:0,cy:0,r:10})")
    E("doTrim(S.ents[0],{x:50,y:0},[S.ents[1].id])"); Y=ents('ray')
    ok('TRIM fora: sobra uma semirreta para o lado oposto',len(Y)==1 and nr(Y[0]['x1'],10) and Y[0]['x2']<Y[0]['x1'],Y)
    fresh("addE({tp:'ray',x1:-50,y1:0,x2:-49,y2:0});addE({tp:'circ',cx:0,cy:0,r:10})")
    E("doTrim(S.ents[0],{x:40,y:0},[S.ents[1].id])"); L=ents('line'); ok('TRIM da semirreta além do corte: vira linha',len(L)==1 and nr(L[0]['x1'],-50) and nr(L[0]['x2'],10),L)
    fresh("addE({tp:'line',x1:-20,y1:5,x2:20,y2:5});addE({tp:'xline',x1:0,y1:0,x2:0,y2:1})")
    E("doTrim(S.ents[0],{x:10,y:5},[S.ents[1].id])"); L=ents('line'); ok('Linha de construção serve de limite do TRIM',len(L)==1 and nr(L[0]['x2'],0),L)
    # OFFSET, transformações, ZOOM Extensão
    ok('OFFSET de linha de construção',E("(()=>{var e={tp:'xline',x1:0,y1:0,x2:1,y2:0};offsE(e,5);return [e.y1,e.y2]})()")==[5,5])
    ok('Girar 90° em torno da origem',E("(()=>{var e={tp:'ray',x1:2,y1:0,x2:3,y2:0};xformE(e,function(x,y){return {x:-y,y:x};},{kind:'rot',rad:Math.PI/2});return [Math.round(e.x1*1e9)/1e9,e.y1,Math.round(e.x2*1e9)/1e9,e.y2]})()")==[0,2,0,3])
    ok('Mover',E("(()=>{var e={tp:'xline',x1:0,y1:0,x2:1,y2:0};transl(e,3,4);return [e.x1,e.y1,e.x2,e.y2]})()")==[3,4,4,4])
    fresh("addE({tp:'circ',cx:100,cy:100,r:10});addE({tp:'xline',x1:5000,y1:5000,x2:5001,y2:5001})"); E("zoomFit()")
    cen=E("(()=>{var W=cvW(),H=cvH();return [(W/2-S.vp.x)/S.vp.sc,(H/2-S.vp.y)/-S.vp.sc]})()")
    ok('ZOOM Extensão ignora as linhas infinitas',abs(cen[0]-100)<5 and abs(abs(cen[1])-100)<5,cen)
    # PDF/R12 e DXF 2000
    fresh("addE({tp:'line',x1:0,y1:0,x2:100,y2:50});addE({tp:'xline',x1:50,y1:25,x2:51,y2:26});addE({tp:'ray',x1:0,y1:0,x2:0,y2:1})")
    pr=E("entPrims(S.ents[1])[0]"); ok('PDF/R12: linha de construção vira segmento finito além da extensão do desenho',pr['k']=='line' and abs(pr['x1'])<1000 and abs(pr['x2'])<1000 and (pr['x2']-pr['x1'])>100,pr)
    with pg.expect_download() as dl: E("expDXF('2000')")
    tmp=os.path.join(tempfile.mkdtemp(),'x.dxf'); dl.value.save_as(tmp); doc=ezdxf.readfile(tmp); M=list(doc.modelspace())
    xl=[x for x in M if x.dxftype()=='XLINE']; ry=[x for x in M if x.dxftype()=='RAY']
    ok('DXF 2000: XLINE e RAY nativos',len(xl)==1 and len(ry)==1 and nr(xl[0].dxf.start.x,50) and nr(xl[0].dxf.unit_vector.x,math.sqrt(.5),1e-6) and nr(ry[0].dxf.unit_vector.y,1),[(x.dxftype(),tuple(x.dxf.start),tuple(x.dxf.unit_vector)) for x in xl+ry])
    ok('DXF 2000 válido (auditoria sem erros)',len(doc.audit().errors)==0)
    raw=open(tmp,'rb').read(); E("()=>{S.ents=[];}"); E("(b)=>importDxfBuffer(new Uint8Array(b).buffer,'x.dxf',true)",list(raw)); pg.wait_for_timeout(200)
    ok('DXF: importação traz linha de construção e semirreta',len(ents('xline'))==1 and len(ents('ray'))==1)
    with pg.expect_download() as dl2: E("expDXF('12')")
    t12=os.path.join(tempfile.mkdtemp(),'x12.dxf'); dl2.value.save_as(t12); d12=ezdxf.readfile(t12)
    ok('DXF R12: linhas infinitas como LINE na extensão do desenho',sum(1 for x in d12.modelspace() if x.dxftype()=='LINE')==3,[x.dxftype() for x in d12.modelspace()])
    d=E("JSON.stringify(buildDoc())"); E(f"applyDoc(JSON.parse({json.dumps(d)}),'t')"); ok('Salvar/abrir preserva as linhas infinitas',len(ents('xline'))==1 and len(ents('ray'))==1)
    ok('Faixa de opções continua com no máximo duas linhas',E("document.getElementById('ribbon').getBoundingClientRect().height")<=160)
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
