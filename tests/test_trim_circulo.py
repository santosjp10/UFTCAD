# TRIM em círculos e arcos v8.22: interseções reais com os limites (retas limitadas, polilinhas, retângulos,
# arcos de polilinha, elipses), arco aparado entre a ponta e um único corte, mouse real no Chromium.
# Uso: pip install playwright && playwright install chromium && python tests/test_trim_circulo.py
import sys, os, math
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def deg(a): return round((math.degrees(a)+360)%360,2)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1400,'height':850})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    E("()=>{var o=document.getElementById('ov-recover'); if(o) o.classList.remove('show');}")
    box=pg.locator('#cw').bounding_box()
    def scr(x,y):
        s=E(f"w2s({x},{y})"); return box['x']+s['x'], box['y']+s['y']
    def click(x,y):
        pg.mouse.move(*scr(x,y)); pg.wait_for_timeout(40); pg.mouse.click(*scr(x,y)); pg.wait_for_timeout(40)
    def reset():
        E("()=>{S.ents=[];S.sel=[];S.grip=null;S.ds=null;resetHistory();setTool('select');S.teMode='quick';S.vp={x:Math.round(S.cD.width/2)-150,y:Math.round(S.cD.height/2)-150,sc:3};renderAll();}")
    def L(): return E("S.ents.map(e=>Object.assign({},e))")
    def pol(ang,r=40,cx=0,cy=0): a=math.radians(ang); return (cx+r*math.cos(a),cy+r*math.sin(a))
    def startTR(): E("setTool('trim')"); pg.wait_for_timeout(30)
    # Cena da imagem do professor: arco de 90° a 0° (passando por 180° e 270°), retângulo externo como POLILINHA fechada,
    # retângulo interno com linhas soltas e a linha horizontal na altura do centro.
    def cena():
        E("""()=>{addE({tp:'arc',cx:0,cy:0,r:40,sa:Math.PI/2,ea:0,ly:0});
          addE({tp:'pl',closed:true,pts:[{x:-7.5,y:13},{x:93,y:13},{x:93,y:-88},{x:-7.5,y:-88}],ly:0});
          addE({tp:'line',x1:0,y1:5,x2:86,y2:5,ly:0});addE({tp:'line',x1:86,y1:5,x2:86,y2:-80,ly:0});
          addE({tp:'line',x1:86,y1:-80,x2:0,y2:-80,ly:0});addE({tp:'line',x1:0,y1:-80,x2:0,y2:0,ly:0});
          addE({tp:'line',x1:-7.5,y1:0,x2:40,y2:0,ly:0});}""")
    reset(); cena()
    ips=E("getIntersections(S.ents[0],S.ents.slice(1).map(e=>e.id)).map(p=>[+p.x.toFixed(3),+p.y.toFixed(3)])")
    ok('Círculos e arcos são entidades verdadeiras (centro, raio, ângulos)',E("S.ents[0].tp")=='arc' and E("!('pts' in S.ents[0])"))
    ok('Sem cortes falsos nos prolongamentos das linhas',[-39.686,5.0] not in ips and [-40.0,0.0] not in ips,ips)
    ok('Corte real com a polilinha fechada (retângulo externo)',[-7.5,-39.291] in ips,ips)
    ok('Corte real com a linha interna (x = 0)',[0.0,-40.0] in ips,ips)
    startTR(); x,y=pol(200); pg.mouse.move(*scr(x,y)); pg.wait_for_timeout(80)
    ok('Pré-visualização do trecho a remover',E("!!TE_CACHE.res"))
    click(x,y); A=[e for e in L() if e['tp']=='arc']
    ok('Um clique remove o trecho inteiro, da ponta (90°) até o corte com o retângulo',len(A)==1 and abs(deg(A[0]['sa'])-259.21)<0.05 and abs(deg(A[0]['ea'])-0)<1e-6,[(deg(a['sa']),deg(a['ea'])) for a in A])
    E("undo()"); x,y=pol(265); click(x,y); A=sorted([(deg(a['sa']),deg(a['ea'])) for a in L() if a['tp']=='arc'])
    ok('Trecho entre dois cortes (259° a 270°) sai inteiro e ficam as duas partes',len(A)==2 and abs(A[0][0]-90)<1e-6 and abs(A[0][1]-259.21)<0.05 and abs(A[1][0]-270)<1e-6,A)
    E("undo()"); x,y=pol(300); click(x,y); A=[(deg(a['sa']),deg(a['ea'])) for a in L() if a['tp']=='arc']
    ok('Trecho do último corte (270°) até a ponta (0°) sai em um clique',len(A)==1 and abs(A[0][0]-90)<1e-6 and abs(A[0][1]-270)<1e-6,A)
    ok('Um único Ctrl+Z por operação',E("undo(),S.ents.filter(e=>e.tp==='arc').length")==1 and abs(deg(E("S.ents.find(e=>e.tp==='arc').ea")))<1e-6)
    # círculo cortado por um retângulo-polilinha: parte de fora sai em um clique
    reset(); E("()=>{addE({tp:'circ',cx:0,cy:0,r:30,ly:0});addE({tp:'pl',closed:true,pts:[{x:-10,y:-50},{x:50,y:-50},{x:50,y:50},{x:-10,y:50}],ly:0});}")
    startTR(); click(-30,0); A=[e for e in L() if e['tp'] in ('arc','circ')]
    ok('Círculo × retângulo (polilinha): o arco de fora sai em um clique',len(A)==1 and A[0]['tp']=='arc' and abs(A[0]['r']-30)<1e-9 and abs(deg(A[0]['sa'])-250.53)<0.05 and abs(deg(A[0]['ea'])-109.47)<0.05,[(a['tp'],deg(a.get('sa',0)),deg(a.get('ea',0))) for a in A])
    # reta curta: só o prolongamento cruzaria o círculo → não é limite
    reset(); E("()=>{addE({tp:'circ',cx:0,cy:0,r:30,ly:0});addE({tp:'line',x1:-60,y1:0,x2:60,y2:0,ly:0});addE({tp:'line',x1:5,y1:40,x2:5,y2:60,ly:0});}")
    startTR(); click(0,-30); A=[e for e in L() if e['tp'] in ('arc','circ')]
    ok('Reta que não toca o círculo não gera corte (antes: corte no prolongamento)',len(A)==1 and A[0]['tp']=='arc' and abs(deg(A[0]['sa'])-0)<1e-6 and abs(deg(A[0]['ea'])-180)<1e-6,[(deg(a['sa']),deg(a['ea'])) for a in A])
    # arco de polilinha e elipse como limites
    reset(); E("()=>{addE({tp:'circ',cx:0,cy:0,r:30,ly:0});addE({tp:'pl',pts:[{x:0,y:-50,b:0.3},{x:0,y:50}],ly:0});}")
    n=len(E("getIntersections(S.ents[0],[S.ents[1].id])")); ok('Polilinha com arco (bulge) corta o círculo',n==2,n)
    reset(); E("()=>{addE({tp:'circ',cx:0,cy:0,r:30,ly:0});addE({tp:'ell',cx:30,cy:0,rx:15,ry:40,rot:0,ly:0});}")
    n=len(E("getIntersections(S.ents[0],[S.ents[1].id])")); ok('Elipse corta o círculo',n==2,n)
    # tangência e círculo × círculo
    reset(); E("()=>{addE({tp:'circ',cx:0,cy:0,r:30,ly:0});addE({tp:'circ',cx:40,cy:0,r:20,ly:0});}")
    ips=E("getIntersections(S.ents[0],[S.ents[1].id]).map(p=>[+p.x.toFixed(3),+p.y.toFixed(3)])")
    ok('Círculo × círculo: dois cortes reais',len(ips)==2 and all(abs(math.hypot(a,b2)-30)<1e-3 for a,b2 in ips),ips)
    ips=E("entIntersect({tp:'circ',cx:0,cy:0,r:30},{tp:'line',x1:-50,y1:30,x2:50,y2:30}).length"); ok('Reta tangente: um único ponto',ips==1,ips)
    # linha alvo continua prolongável (EXTEND) e o limite continua limitado
    reset(); E("()=>{addE({tp:'line',x1:0,y1:0,x2:10,y2:0,ly:0});addE({tp:'arc',cx:40,cy:0,r:10,sa:Math.PI/2,ea:3*Math.PI/2,ly:0});}")
    E("setTool('extend')"); click(9,0); e=L()[0]
    ok('EXTEND de linha até um arco continua funcionando',abs(e['x2']-30)<1e-6,e['x2'])
    reset(); E("()=>{addE({tp:'line',x1:0,y1:0,x2:10,y2:0,ly:0});addE({tp:'arc',cx:40,cy:0,r:10,sa:-Math.PI/2,ea:Math.PI/2,ly:0});addE({tp:'line',x1:80,y1:-5,x2:80,y2:5,ly:0});}")
    E("setTool('extend')"); click(9,0); e=L()[0]
    ok('EXTEND passa pelo lado aberto do arco (limite é só o arco existente)',abs(e['x2']-50)<1e-6,e['x2'])
    # OSNAP de interseção no lado de fechamento da polilinha
    reset(); E("()=>{addE({tp:'pl',closed:true,pts:[{x:0,y:0},{x:40,y:0},{x:40,y:40},{x:0,y:40}],ly:0});addE({tp:'line',x1:-10,y1:20,x2:10,y2:20,ly:0});}")
    ips=E("entIntersectSnap(S.ents[0],S.ents[1]).map(p=>[p.x,p.y])"); ok('OSNAP interseção no lado de fechamento da polilinha',[0,20] in ips,ips)
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
