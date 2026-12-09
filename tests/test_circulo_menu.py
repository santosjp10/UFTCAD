# Círculo v8.26 (como no AutoCAD/ZWCAD): menu com Centro-Raio, Centro-Diâmetro, 2 Pontos, 3 Pontos, TTR e TTT;
# opções digitadas no C (3P/2P/TTR e D); tangência a linhas, círculos, arcos e lados de polilinha; mouse real.
# Uso: pip install playwright && playwright install chromium && python tests/test_circulo_menu.py
import sys, os, math
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def same(C,exp,t=1e-4): return C is not None and all(abs(C[i]-exp[i])<=t for i in range(3))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    E("localStorage.removeItem('educad-circulo-metodo')")
    def last(): return E("(()=>{var c=S.ents.filter(e=>e.tp==='circ').pop();return c?[c.cx,c.cy,c.r]:null})()")
    def fresh(pre=''):
        E("()=>{if(S.ds)ncEnd();setTool('select');S.ents=[];S.sel=[];S.vp={x:400,y:330,sc:5};renderAll();}")
        if pre: E("()=>{"+pre+";renderAll();}")
    def menu(met):
        pg.click('#rb-circle-dd'); pg.wait_for_timeout(60); pg.click(f'#circ-menu .am-it[data-met="{met}"]'); pg.wait_for_timeout(40)
    def typ(seq):
        for t in seq: E("cmdSubmit("+repr(t)+")")
    # ── menu
    ok('Botão Círculo com seta ▾',E("!!document.querySelector('#rb-circle #rb-circle-dd')"))
    pg.click('#rb-circle-dd'); pg.wait_for_timeout(80)
    nm=E("Array.from(document.querySelectorAll('#circ-menu .am-it span')).map(s=>s.textContent)")
    ok('Menu com os 6 métodos do AutoCAD',nm==['Centro, Raio','Centro, Diâmetro','2 Pontos','3 Pontos','Tangente, Tangente, Raio','Tangente, Tangente, Tangente'],nm)
    ok('Ícone e dica em cada método',E("document.querySelectorAll('#circ-menu .am-it svg').length")==6 and E("Array.from(document.querySelectorAll('#circ-menu .am-it')).every(i=>i.title.length>20)"))
    vis=E("getComputedStyle(document.getElementById('circ-menu')).display"); ok('Menu visível e com o estilo do menu do Arco',vis=='block' and E("getComputedStyle(document.querySelector('#circ-menu .am-it')).display")=='flex')
    pg.keyboard.press('Escape'); ok('Esc fecha o menu',not E("document.getElementById('circ-menu').classList.contains('show')"))
    pg.click('#rb-arc-dd'); pg.wait_for_timeout(50); pg.click('#rb-circle-dd'); pg.wait_for_timeout(50)
    ok('Abrir um menu fecha o outro (Arco × Círculo)',E("document.getElementById('circ-menu').classList.contains('show')&&!document.getElementById('arc-menu').classList.contains('show')"))
    pg.keyboard.press('Escape')
    # ── métodos
    fresh(); menu('cr'); typ(['0,0','10'])
    ok('Centro, Raio: comando clássico (C), raio digitado',E("S.tool")=='circle' and same(last(),[0,0,10]),last())
    fresh(); menu('cd'); st=E("[S.tool,S.ds&&S.ds.phase]"); typ(['0,0','20'])
    ok('Centro, Diâmetro: diâmetro 20 → raio 10',st==['circm','c'] and same(last(),[0,0,10]),(st,last()))
    fresh(); menu('cd'); typ(['5,5','12,5'])
    ok('Centro, Diâmetro com vírgula decimal (12,5 → r 6,25)',same(last(),[5,5,6.25]),last())
    fresh(); menu('2p'); typ(['0,0','20,0'])
    ok('2 Pontos: as pontas do diâmetro',same(last(),[10,0,10]),last())
    fresh(); menu('3p'); typ(['0,0','10,10','20,0'])
    ok('3 Pontos: círculo pelos três pontos',same(last(),[10,0,10]),last())
    fresh(); menu('3p'); typ(['0,0','10,0','20,0'])
    ok('3 Pontos alinhados: avisa e não cria',last() is None and 'alinhados' in E("document.getElementById('cmdlog').textContent"))
    E("()=>{if(S.ds)ncEnd();}")
    L2="addE({tp:'line',x1:0,y1:0,x2:100,y2:0});addE({tp:'line',x1:0,y1:0,x2:0,y2:100})"
    fresh(L2); menu('ttr'); typ(['30,0','0,30','10'])
    ok('TTR: duas retas perpendiculares, raio 10 → centro (10; 10)',same(last(),[10,10,10]),last())
    fresh(L2); menu('ttr'); typ(['30,0','0,30','']); ok('TTR: Enter usa o último raio (10)',same(last(),[10,10,10]),last())
    fresh("addE({tp:'line',x1:-50,y1:0,x2:50,y2:0});addE({tp:'circ',cx:0,cy:30,r:10})"); menu('ttr'); typ(['0,0','0,20','10'])
    ok('TTR: reta × círculo (tangente externo)',same(last(),[0,10,10]),last())
    fresh("addE({tp:'line',x1:-50,y1:0,x2:50,y2:0});addE({tp:'line',x1:-50,y1:5,x2:50,y2:5})"); menu('ttr'); typ(['0,0','0,5','10'])
    ok('TTR impossível (retas paralelas a 5, raio 10): avisa e pede outro raio',last() is None and E("S.ds&&S.ds.phase")=='rad')
    typ(['2.5']); ok('…e aceita o novo raio (2,5): entre as paralelas, na altura dos cliques',same(last(),[0,2.5,2.5]),last())
    TRI="addE({tp:'line',x1:0,y1:0,x2:40,y2:0});addE({tp:'line',x1:40,y1:0,x2:0,y2:30});addE({tp:'line',x1:0,y1:30,x2:0,y2:0})"
    fresh(TRI); menu('ttt'); typ(['20,0','20,15','0,15'])
    ok('TTT: círculo inscrito no triângulo 3-4-5 (centro (10; 10), r 10)',same(last(),[10,10,10]),last())
    TRIL="addE({tp:'line',x1:-100,y1:0,x2:100,y2:0});addE({tp:'line',x1:-40,y1:60,x2:80,y2:-30});addE({tp:'line',x1:0,y1:-100,x2:0,y2:100})"
    fresh(TRIL); menu('ttt'); typ(['30,0','48,-6','0,-30'])
    ok('TTT: os cliques escolhem outra solução (círculo exinscrito, centro (30; −30), r 30)',same(last(),[30,-30,30]),last())
    fresh("addE({tp:'pl',closed:true,pts:[{x:0,y:0},{x:40,y:0},{x:0,y:30}]})"); menu('ttt'); typ(['20,0','20,15','0,15'])
    ok('TTT nos lados de uma polilinha fechada',same(last(),[10,10,10]),last())
    fresh("addE({tp:'line',x1:-50,y1:0,x2:60,y2:0});addE({tp:'line',x1:-50,y1:20,x2:60,y2:20});addE({tp:'circ',cx:0,cy:10,r:5})"); menu('ttt'); typ(['15,0','15,20','5,10'])
    ok('TTT: duas retas e um círculo',same(last(),[15,10,10]),last())
    fresh("addE({tp:'circ',cx:0,cy:0,r:10});addE({tp:'circ',cx:40,cy:0,r:10});addE({tp:'arc',cx:20,cy:30,r:10,sa:0,ea:Math.PI})"); menu('ttt'); typ(['10,0','30,0','20,40'])
    c=last()
    def tang(c,cx,cy,r): d=math.hypot(c[0]-cx,c[1]-cy); return min(abs(d-(r+c[2])),abs(d-abs(r-c[2])))<1e-6
    ok('TTT: três círculos/arcos (problema de Apolônio)',c is not None and tang(c,0,0,10) and tang(c,40,0,10) and tang(c,20,30,10),c)
    fresh(); menu('ttt'); typ(['50,50'])
    ok('TTT: clique no vazio avisa e continua pedindo o objeto',E("S.ds&&S.ds.phase")=='t1' and 'Clique sobre uma linha' in E("document.getElementById('cmdlog').textContent"))
    E("()=>{if(S.ds)ncEnd();}")
    # ── opções digitadas no C clássico
    fresh(); E("setTool('circle')"); typ(['3P','0,0','10,10','20,0']); ok('C → 3P (digitado)',same(last(),[10,0,10]),last())
    fresh(); E("setTool('circle')"); typ(['2P','0,0','20,0']); ok('C → 2P (digitado)',same(last(),[10,0,10]),last())
    fresh(L2); E("setTool('circle')"); typ(['TTR','30,0','0,30','10']); ok('C → TTR (digitado)',same(last(),[10,10,10]),last())
    fresh(); E("setTool('circle')"); typ(['3,4','D','10']); ok('C → centro → D (diâmetro) 10',same(last(),[3,4,5]),last())
    fresh(); E("setTool('circle')"); typ(['0,0','7']); ok('C clássico continua: centro e raio digitado',same(last(),[0,0,7]),last())
    # ── mouse real com pré-visualização
    fresh(); menu('3p'); box=pg.locator('#cw').bounding_box()
    def scr(x,y): s=E(f"w2s({x},{y})"); return box['x']+s['x'],box['y']+s['y']
    for q in [(0,0),(10,10)]: pg.mouse.click(*scr(*q)); pg.wait_for_timeout(40)
    pg.mouse.move(*scr(20,0)); pg.wait_for_timeout(80)
    ok('Pré-visualização do círculo antes do terceiro clique',E("S.ds&&S.ds.phase")=='p3')
    pg.mouse.click(*scr(20,0)); pg.wait_for_timeout(40); ok('3 Pontos com o mouse',same(last(),[10,0,10],0.5),last())
    # ── botão lembra o último método
    E("()=>{if(S.ds)ncEnd();}"); pg.click('#rb-circle',position={'x':12,'y':14}); pg.wait_for_timeout(40)
    ok('Clicar no botão repete o último método (3 Pontos)',E("S.tool")=='circm' and E("S.ds.met")=='3p')
    E("()=>{if(S.ds)ncEnd();}")
    ok('Dica e ícone do botão acompanham o método',E("document.getElementById('rb-circle').title").startswith('Círculo — 3 Pontos'))
    pg.reload(); pg.wait_for_timeout(500)
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    ok('Último método lembrado ao reabrir',E("CIRC_LAST")=='3p')
    pg.click('#rb-circle',button='right'); pg.wait_for_timeout(60)
    ok('Botão direito abre o menu, com o método atual marcado',E("document.querySelector('#circ-menu .am-it.cur').dataset.met")=='3p')
    pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40)
    ok('Teclado: ↓ e Enter escolhem TTR',E("CIRC_LAST")=='ttr' and E("S.ds&&S.ds.met")=='ttr')
    E("()=>{if(S.ds)ncEnd();}")
    ok('Faixa de opções continua com no máximo duas linhas',E("document.getElementById('ribbon').getBoundingClientRect().height")<=160)
    E("()=>{S.ents=[];addE({tp:'pl',closed:true,pts:[{x:0,y:0},{x:40,y:0},{x:0,y:30}]});}")
    ok('Clique no lado de fechamento de uma polilinha fechada é reconhecido',E("hitEnt(S.ents[0],0,15)") and not E("hitEnt(S.ents[0],-5,15)"))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
