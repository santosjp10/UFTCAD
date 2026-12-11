# v8.31: POLYGON na sequência do AutoCAD — número de lados → centro ou [Aresta] → [Inscrito/Circunscrito] → raio,
# sem janela; raio pelo mouse define tamanho e rotação; raio digitado deixa o lado de baixo horizontal; opções clicáveis.
# Uso: pip install playwright && playwright install chromium && python tests/test_poligono.py
import sys, os, math, json
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def nr(a,b,t=1e-6): return a is not None and abs(a-b)<=t
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    def fresh(): E("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));if(S.ds)ncEnd();setTool('select');S.ents=[];S.sel=[];S.polN=undefined;S.polM=undefined;S.vp={x:500,y:350,sc:4};renderAll();}")
    def typ(*a):
        for t in a: E("cmdSubmit("+json.dumps(t)+")")
    def lbl(): return E("document.getElementById('cmdlbl').textContent")
    def pts(): return E("(()=>{var e=S.ents.filter(e=>e.tp==='pl').pop();return e?e.pts.slice(0,-1):null})()")
    def closed(): return E("(()=>{var e=S.ents.filter(e=>e.tp==='pl').pop();return e&&e.closed&&e.pts[0].x===e.pts[e.pts.length-1].x})()")
    fresh(); pg.click('#rb-polygon'); pg.wait_for_timeout(60)
    ok('Botão Polígono: sem janela, pergunta o número de lados <4>',not E("!!document.querySelector('#ov-polygon.show')") and E("S.tool")=='polygon' and 'número de lados <4>' in lbl(),lbl())
    typ('6'); ok('2º: centro do polígono ou [Aresta]','centro do polígono ou [Aresta]' in lbl())
    typ('0,0'); ok('3º: [Inscrito no círculo/Circunscrito ao círculo] <I>','[Inscrito no círculo/Circunscrito ao círculo] <I>' in lbl())
    typ(''); ok('Enter = Inscrito; 4º: raio do círculo','raio do círculo' in lbl())
    E("()=>{S.hover={x:10,y:0};renderAll();}"); ok('Pré-visualização sem erro',not errs)
    typ('@10<30'); P=pts()
    ok('Raio pelo ponto: 6 vértices a 10 do centro, um vértice no cursor (30°)',P and len(P)==6 and all(nr(math.hypot(q['x'],q['y']),10,1e-9) for q in P) and nr(P[0]['x'],10*math.cos(math.radians(30)),1e-9),P)
    ok('Polilinha fechada',closed()); ok('Comando termina após criar (como no AutoCAD)',E("S.tool")=='select')
    typ('POL'); ok('Número de lados lembrado <6>','<6>' in lbl()); typ('','10,10','C','5')
    P=pts(); ys=sorted(q['y'] for q in P)
    ok('Circunscrito com raio digitado: apótema 5, lado de baixo horizontal',nr(min(ys),5,1e-9) and nr(ys[0],ys[1],1e-9) and nr(max(abs(q['x']-10) for q in P),5/math.cos(math.pi/6),1e-9),P)
    typ('POL','','20,0'); ok('Opção I/C lembrada <C>','<C>' in lbl()); typ('','@0,5')
    P=pts(); ok('Circunscrito pelo mouse: meio de um lado no cursor (apótema 5 para cima)',any(nr((P[i]['x']+P[(i+1)%6]['x'])/2,20,1e-9) and nr((P[i]['y']+P[(i+1)%6]['y'])/2,5,1e-9) for i in range(6)),P)
    typ('POL','4','0,0','I','12,5'); P=pts()
    ok('Raio digitado com vírgula decimal (12,5): quadrado inscrito com lado de baixo horizontal',all(nr(math.hypot(q['x'],q['y']),12.5,1e-9) for q in P) and sorted(round(q['y'],9) for q in P)[0]==sorted(round(q['y'],9) for q in P)[1],P)
    typ('POL','5','A'); ok('[Aresta]: primeiro ponto','primeiro ponto da aresta' in lbl()); typ('0,0'); ok('… segundo ponto','segundo ponto da aresta' in lbl())
    E("()=>{S.hover={x:10,y:0};renderAll();}"); typ('10,0'); P=pts()
    ok('Pela aresta: vértices 1 e 2 exatos, lado 10, polígono à esquerda (acima)',nr(P[0]['x'],0) and nr(P[1]['x'],10) and all(q['y']>=-1e-9 for q in P) and all(nr(math.hypot(P[(i+1)%5]['x']-P[i]['x'],P[(i+1)%5]['y']-P[i]['y']),10,1e-9) for i in range(5)),P)
    fresh(); typ('POL','2'); ok('Lados < 3: recusa e pergunta de novo',E("S.ds&&S.ds.phase")=='n'); typ('2.5'); ok('Lados não inteiro: recusa',E("S.ds.phase")=='n')
    typ('8'); E("ncClick({x:5,y:5})"); typ('X'); ok('Opção inválida: continua perguntando I/C',E("S.ds.phase")=='m')
    # opções clicáveis
    sp=E("Array.from(document.querySelectorAll('#cmdlbl .cmd-opt')).map(s=>s.textContent+'='+s.dataset.k)")
    ok('Opções clicáveis na linha de comando',sp==['Inscrito no círculo=I','Circunscrito ao círculo=C'],sp)
    ok('Texto do prompt inalterado','[Inscrito no círculo/Circunscrito ao círculo] <I>:' in lbl())
    pg.click('#cmdlbl .cmd-opt[data-k="C"]'); pg.wait_for_timeout(40); ok('Clique em "Circunscrito" escolhe C',E("S.ds.phase")=='r' and E("S.ds.m")=='cc')
    E("ncEnd()"); typ('POL','',); sp=E("Array.from(document.querySelectorAll('#cmdlbl .cmd-opt')).map(s=>s.dataset.k)"); ok('[Aresta] clicável',sp==['A'],sp)
    pg.click('#cmdlbl .cmd-opt[data-k="A"]'); pg.wait_for_timeout(40); ok('Clique em Aresta',E("S.ds.phase")=='e1'); E("ncEnd()")
    # Enter repete, desfazer, script e gravação
    fresh(); typ('POL','3','0,0','','5'); E("undo()"); ok('Desfazer remove o polígono',E("S.ents.length")==0)
    E("()=>{if(S.ds)ncEnd();setTool('select')}"); typ(''); ok('Enter no SELECT repete POLYGON',E("S.tool")=='polygon'); E("ncEnd()")
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
