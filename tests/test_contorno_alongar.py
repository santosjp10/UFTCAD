# Lote 4 v8.30 (como no AutoCAD/ZWCAD): BOUNDARY/BO (contorno em polilinha, com arcos e ilhas), GRADIENT/GD (degradê),
# LENGTHEN/LEN (delta, percentual, total, dinâmico, ângulo) e ALIGN/AL; botões Hachura ▾, Mover ▾ e Esticar ▾.
# Uso: pip install playwright ezdxf && playwright install chromium && python tests/test_contorno_alongar.py
import sys, os, math, tempfile, json, re
from playwright.sync_api import sync_playwright
import ezdxf
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def nr(a,b,t=1e-6): return a is not None and abs(a-b)<=t
KEYS=['educad-hachura-tipo','educad-mover-tipo','educad-esticar-tipo']
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800},accept_downloads=True)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(300); E=pg.evaluate
    E("(k)=>k.forEach(x=>localStorage.removeItem(x))",KEYS); pg.reload(); pg.wait_for_timeout(500)
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    def fresh(pre=''):
        E("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));if(S.ds)ncEnd();setTool('select');S.ents=[];S.sel=[];S.boIlhas=true;S.lenMode='DE';S.lenVal=0;S.lenAng=false;S.lenPct=100;S.lenTot=1;S.lenTotAng=false;S.vp={x:500,y:350,sc:4};resetHistory();renderAll();}")
        if pre: E("()=>{"+pre+";renderAll();}")
    def menu(btn,mid,met): pg.click('#'+btn+'-dd'); pg.wait_for_timeout(60); pg.click(f'#{mid} .am-it[data-met="{met}"]'); pg.wait_for_timeout(40)
    def typ(*seq):
        for t in seq: E("cmdSubmit("+json.dumps(t)+")")
    def ents(tp): return E(f"S.ents.filter(e=>e.tp==={tp!r}).map(e=>JSON.parse(JSON.stringify(e)))")
    def ent(i): return E(f"JSON.parse(JSON.stringify(S.ents[{i}]))")
    def logtxt(): return E("(document.getElementById('cmdlog')||document.body).textContent")
    # ── menus
    for btn,mid,names,cmd in [('rb-hatch','hatch-menu',['Hachura','Gradiente','Contorno (polilinha)'],'H'),('rb-move','move-menu',['Mover','Alinhar'],'M'),('rb-stretch','stretch-menu',['Esticar','Alongar'],'S')]:
        pg.click('#'+btn+'-dd'); pg.wait_for_timeout(80); got=E(f"Array.from(document.querySelectorAll('#{mid} .am-it span')).map(s=>s.textContent)")
        ok(f'Menu {btn[3:]} com as opções',got==names,got)
        ok(f'Menu {btn[3:]}: ícones',E(f"Array.from(document.querySelectorAll('#{mid} .am-it')).every(i=>i.querySelector('svg'))"))
        pg.keyboard.press('Escape')
        ok(f'Botão {btn[3:]} mantém o comando padrão {cmd}',E(f"document.getElementById('{btn}').getAttribute('data-cmd')")==cmd)
    for btn,mid,met,tool,cmd in [('rb-hatch','hatch-menu','bo','boundary','BO'),('rb-stretch','stretch-menu','len','lengthen','LEN')]:
        fresh(); menu(btn,mid,met); ok(f'{btn[3:]} ▾ {met} → {tool} ({cmd})',E("S.tool")==tool and E(f"document.getElementById('{btn}').getAttribute('data-cmd')")==cmd)
    fresh("addE({tp:'line',x1:0,y1:0,x2:5,y2:0});S.sel=[S.ents[0].id]"); menu('rb-move','move-menu','al')
    ok('Mover ▾ Alinhar → ALIGN com a seleção',E("S.tool")=='align' and E("S.ds.phase")=='s1')
    fresh(); menu('rb-hatch','hatch-menu','gd'); ok('Hachura ▾ Gradiente abre a janela do gradiente',E("document.getElementById('ov-grad').classList.contains('show')"))
    E("closeOv('ov-grad')")
    for btn,mid,met in [('rb-hatch','hatch-menu','h'),('rb-move','move-menu','m'),('rb-stretch','stretch-menu','s')]:
        menu(btn,mid,met); E("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));if(S.ds)ncEnd();}")
    ok('Faixa de opções continua com no máximo duas linhas',E("document.getElementById('ribbon').getBoundingClientRect().height")<=160)
    # ── BOUNDARY
    A_EXP=40*30+math.pi*15**2/2-math.pi*25
    fresh("addE({tp:'line',x1:0,y1:0,x2:40,y2:0});addE({tp:'line',x1:0,y1:0,x2:0,y2:30});addE({tp:'line',x1:0,y1:30,x2:40,y2:30});addE({tp:'arc',cx:40,cy:15,r:15,sa:-Math.PI/2,ea:Math.PI/2});addE({tp:'circ',cx:15,cy:15,r:5})")
    typ('BO','10,25'); pls=ents('pl')
    ok('BO cria contorno + ilha (2 polilinhas fechadas)',len(pls)==2 and all(x['closed'] for x in pls),len(pls))
    out=pls[0]; ok('Contorno com 4 vértices (retas fundidas, arco como arco)',len(out['pts'])==4 and sum(1 for v in out['pts'] if abs(v.get('b',0))>0.5)==1,out['pts'])
    ok('Arco reconstruído exato (bulge = 1, semicírculo)',any(nr(abs(v.get('b',0)),1,1e-9) for v in out['pts']))
    ok('Ilha (círculo) como 2 semicírculos',len(pls[1]['pts'])==2 and all(nr(abs(v['b']),1,1e-12) for v in pls[1]['pts']))
    ap=E("boAreaPer(S.ents.filter(e=>e.tp==='pl')[0].pts)"); ok('Área do contorno exata (40×30 + semicírculo)',nr(abs(ap['a']),1200+math.pi*112.5,1e-6),ap)
    ok('Mensagem com área líquida e perímetro',re.search(r'área 1474[.,]889',logtxt()) and 'perímetro' in logtxt())
    typ('I'); ok('I alterna Ilhas para Não',E("S.boIlhas")==False)
    typ('20,25'); ok('Sem ilhas: só o contorno externo',len(ents('pl'))==3)
    typ('60,60'); ok('Ponto fora de área fechada: avisa e continua',len(ents('pl'))==3 and E("S.tool")=='boundary')
    typ(''); ok('Enter encerra',E("S.tool")=='select')
    E("undo()"); ok('Desfazer tira as polilinhas da última área',len(ents('pl'))==2)
    # junção reta-arco exata (arco de canto, interseção não tessellada)
    fresh("addE({tp:'line',x1:0,y1:0,x2:20,y2:0});addE({tp:'line',x1:0,y1:0,x2:0,y2:20});addE({tp:'line',x1:20,y1:0,x2:20,y2:30});addE({tp:'line',x1:0,y1:20,x2:30,y2:20});addE({tp:'arc',cx:20,cy:20,r:7.3,sa:0,ea:2*Math.PI-0.01})")
    typ('BO','5,5',''); v=ents('pl')[0]['pts']
    ok('Junções reta-arco na interseção exata',any(nr(q['x'],20,1e-9) and nr(q['y'],20-7.3,1e-9) for q in v) and any(nr(q['y'],20,1e-9) and nr(q['x'],20-7.3,1e-9) for q in v),v)
    # ── GRADIENTE
    fresh("addE({tp:'rect',x:0,y:0,w:40,h:20});addE({tp:'circ',cx:20,cy:10,r:4})")
    typ('GD'); ok('GD abre a janela',E("document.getElementById('ov-grad').classList.contains('show')"))
    ok('Cinco tipos com miniatura',E("document.querySelectorAll('#grad-tipos .hpat-it canvas').length")==5)
    pg.click('#grad-tipos .hpat-it[data-gt="CYLINDER"]'); E("()=>{var c=document.getElementById('grad-c1');c.value='#1565c0';c.dispatchEvent(new Event('input'));document.getElementById('grad-ang').value='30';document.getElementById('grad-cen').checked=false;}")
    pg.click('#ov-grad .btn.p'); pg.wait_for_timeout(40)
    ok('OK inicia a escolha das áreas (HATCH)',E("S.tool")=='hatch')
    typ('2,2',''); h=ents('hatch')
    ok('Gradiente criado com tipo, cores, ângulo e centralizado',len(h)==1 and h[0]['htype']=='grad' and h[0]['gt']=='CYLINDER' and h[0]['gc1']=='#1565c0' and nr(h[0]['gang'],30) and h[0]['gcen']==False,h)
    ok('Ilha (círculo) respeitada',len(h[0]['loops'])==2)
    ok('Desenho na tela sem erro',not errs,errs)
    svg=E("buildSVG()"); ok('SVG: linearGradient com as cores',('<linearGradient' in svg) and ('#1565c0' in svg) and 'url(#edgrad' in svg)
    E("()=>{S.ents[2].gt='SPHERICAL'}"); ok('SVG: radialGradient no esférico','<radialGradient' in E("buildSVG()"))
    E("()=>{S.ents[2].gt='CYLINDER'}")
    with pg.expect_download() as dl: E("expDXF('2000')")
    tmp=os.path.join(tempfile.mkdtemp(),'g.dxf'); dl.value.save_as(tmp); doc=ezdxf.readfile(tmp)
    hx=[x for x in doc.modelspace() if x.dxftype()=='HATCH']
    ok('DXF 2000: HATCH com gradiente',len(hx)==1 and hx[0].has_gradient_data,[x.dxftype() for x in doc.modelspace()])
    gd=hx[0].gradient if hx else None
    ok('DXF: nome, ângulo e cores do gradiente',gd and gd.name=='CYLINDER' and nr(gd.rotation,30,1e-6) and tuple(gd.color1)==(0x15,0x65,0xc0),gd and (gd.name,gd.rotation,gd.color1))
    ok('DXF 2000 válido (auditoria sem erros)',len(doc.audit().errors)==0)
    raw=open(tmp,'rb').read(); E("()=>{S.ents=[];}"); E("(b)=>importDxfBuffer(new Uint8Array(b).buffer,'g.dxf',true)",list(raw)); pg.wait_for_timeout(200)
    h2=ents('hatch'); ok('DXF: importação traz o gradiente',len(h2)==1 and h2[0]['htype']=='grad' and h2[0]['gt']=='CYLINDER' and h2[0]['gc1']=='#1565c0' and nr(h2[0]['gang'],30,1e-6) and h2[0]['gcen']==False,h2 and {k:h2[0].get(k) for k in ('htype','gt','gc1','gang','gcen')})
    E("()=>rotat(S.ents[S.ents.length-1],{x:0,y:0},Math.PI/2)"); ok('Girar 90° soma ao ângulo do gradiente',nr(ents('hatch')[0]['gang'],120,1e-6))
    F=E("geomFields(S.ents[S.ents.length-1]).map(f=>f.l)"); ok('Propriedades do gradiente',all(k in F for k in ['Gradiente','Cor 1','Cor 2','Ângulo (°)','Centralizado','Área']),F)
    d=E("JSON.stringify(buildDoc())"); E(f"applyDoc(JSON.parse({json.dumps(d)}),'t')"); ok('Salvar/abrir preserva o gradiente',ents('hatch')[0]['htype']=='grad')
    # ── LENGTHEN
    fresh("addE({tp:'line',x1:0,y1:0,x2:10,y2:0});addE({tp:'arc',cx:0,cy:30,r:10,sa:0,ea:Math.PI/2})")
    typ('LEN','9,0'); ok('LEN: clique mede o objeto',re.search(r'Comprimento atual: 10',logtxt()))
    typ('DE','5','9,0'); e=ent(0); ok('Delta +5 na ponta clicada (fim)',nr(e['x2'],15) and nr(e['x1'],0),e)
    typ('1,0'); e=ent(0); ok('Delta +5 na outra ponta (início)',nr(e['x1'],-5) and nr(e['x2'],15),e)
    typ('U'); ok('Desfazer dentro do comando',nr(ent(0)['x1'],0))
    typ('DE','-20','14,0'); ok('Resultado negativo: recusa sem alterar',nr(ent(0)['x2'],15) and 'negativo' in logtxt())
    typ('P','200','14,0'); ok('Percentual 200% dobra (15 → 30)',nr(ent(0)['x2'],30))
    typ('T','12','29,0'); ok('Total 12',nr(ent(0)['x2'],12))
    typ('DE','A','30','0,40'); a=ent(1); ok('Delta em ângulo no arco (+30° no fim)',nr((a['ea']-a['sa'])*180/math.pi,120,1e-9),a)
    typ('T','A','45','10,30'); a=ent(1); ok('Ângulo total 45° (ponta inicial)',nr((a['ea']-a['sa'])*180/math.pi,45,1e-9) and nr(a['ea']*180/math.pi,120,1e-9),a)
    typ('DE','A','10','5,0'); ok('Modo ângulo em linha: recusa','só para arcos' in logtxt())
    typ('DI','11.5,0','20,7'); ok('Dinâmico: a ponta segue a projeção do cursor (20)',nr(ent(0)['x2'],20) and nr(ent(0)['y2'],0))
    typ(''); ok('Enter encerra',E("S.tool")=='select')
    fresh("addE({tp:'circ',cx:0,cy:0,r:5})"); typ('LEN','DE','2','5,0'); ok('Objeto fechado: mensagem',('fechado' in logtxt()) and nr(ent(0)['r'],5)); typ('')
    fresh("addE({tp:'pl',pts:[{x:0,y:0},{x:10,y:0,b:1},{x:20,y:0}],closed:false})")
    typ('LEN','DE',str(5*math.pi/2),'19.8,-1'); q=ent(0)['pts']
    ok('Polilinha: trecho em arco da ponta cresce (bulge de 270°)',nr(q[1]['b'],math.tan(3*math.pi/8),1e-9) and nr(q[2]['x'],15,1e-9) and nr(q[2]['y'],5,1e-9),q)
    typ('0.5,0'); q=ent(0)['pts']; ok('Polilinha: trecho reto do início cresce',nr(q[0]['x'],-5*math.pi/2,1e-9),q)
    ok('Comprimento total confere',nr(E("lenOf(S.ents[0])"),10+5*math.pi+5*math.pi,1e-9)); typ('')
    # ── ALIGN
    fresh("addE({tp:'rect',x:0,y:0,w:10,h:5});addE({tp:'line',x1:0,y1:0,x2:10,y2:0});S.sel=S.ents.map(e=>e.id)")
    typ('AL','0,0','100,100','10,0','100,120','','N'); L=ent(1)
    ok('ALIGN 2 pares sem escala: move e gira 90°',nr(L['x1'],100) and nr(L['y1'],100) and nr(L['x2'],100,1e-9) and nr(L['y2'],110,1e-9),L)
    E("undo()"); E("()=>{S.sel=S.ents.map(e=>e.id)}")
    typ('AL','0,0','100,100','10,0','100,120','','S'); L=ent(1); ok('ALIGN com escala: 10 → 20',nr(L['y2'],120,1e-9),L)
    E("undo()"); E("()=>{S.sel=[S.ents[1].id]}")
    typ('AL','0,0','5,5',''); L=ent(1); ok('ALIGN com 1 par = mover',nr(L['x1'],5) and nr(L['y2'],5) and nr(L['x2'],15))
    fresh("addE({tp:'line',x1:0,y1:0,x2:10,y2:0})"); typ('AL'); ok('ALIGN sem seleção pede os objetos',E("S.ds.phase")=='sel')
    E("()=>{S.ds.ids=[S.ents[0].id];S.sel=[S.ents[0].id]}"); typ('')
    ok('Enter conclui a seleção e pede o 1º ponto de origem',E("S.ds&&S.ds.phase")=='s1'); E("ncEnd()")
    # ── HELP
    E("document.getElementById('cmdinput').value='HELP'"); pg.press('#cmdinput','Enter'); pg.wait_for_timeout(60); t=logtxt()
    ok('HELP cita GD, BO, LEN e AL',all(k in t for k in ['GD=Gradiente','BO=Contorno','LEN=Alongar','AL=Alinhar']))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
