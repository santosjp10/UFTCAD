# v8.32: LAYMCH (mudar objetos de camada) e COPYTOLAYER (copiar para outra camada), como no AutoCAD.
# Uso: pip install playwright && playwright install chromium && python tests/test_camadas_cmd.py
import sys, os, json
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':800})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    # camadas: 0, A (id 101), B (id 102, bloqueada mais adiante); objetos: 2 linhas e 1 círculo na 0, 1 linha na B
    def fresh(): E("""()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));if(S.ds)ncEnd();setTool('select');
      S.layers=S.layers.filter(l=>l.id===0);S.layers.push({id:101,nm:'Talhões',col:'#4ec87a',ld:'solid',vis:true,lock:false},{id:102,nm:'Estradas',col:'#e85050',ld:'solid',vis:true,lock:false});
      S.curLy=0;S.ents=[];S.sel=[];S.vp={x:400,y:400,sc:4};resetHistory();
      addE({tp:'line',x1:0,y1:0,x2:20,y2:0});addE({tp:'line',x1:0,y1:10,x2:20,y2:10});addE({tp:'circ',cx:40,cy:5,r:4});
      S.curLy=102;addE({tp:'line',x1:0,y1:50,x2:30,y2:50});S.curLy=0;renderAll();if(typeof renderLayers==='function')renderLayers();}""")
    def typ(*a):
        for t in a: E("cmdSubmit("+json.dumps(t)+")")
    def lys(): return E("S.ents.map(e=>e.ly)")
    def lbl(): return E("document.getElementById('cmdlbl').textContent")
    def logtxt(): return E("(document.getElementById('cmdlog')||document.body).textContent")
    # ── LAYMCH
    fresh(); E("()=>{S.sel=[S.ents[0].id,S.ents[2].id]}"); typ('LAYMCH')
    ok('LAYMCH com pré-seleção: pede o objeto na camada de destino ou [Nome]','camada de destino ou [Nome]' in lbl(),lbl())
    ok('[Nome] clicável',E("Array.from(document.querySelectorAll('#cmdlbl .cmd-opt')).map(s=>s.dataset.k).join()")=='N')
    E("handleClick({x:15,y:50})")
    ok('Clique num objeto da camada Estradas: os 2 objetos passam para ela',lys()==[102,0,102,102],lys())
    ok('Mensagem com o número e o nome da camada','2 objeto(s) alterado(s) para a camada "Estradas"' in logtxt())
    ok('Comando termina',E("S.tool")=='select')
    E("undo()"); ok('Desfazer volta as camadas (um passo só)',lys()==[0,0,0,102])
    fresh(); typ('LAYMCH'); ok('Sem seleção: pede os objetos',E("S.ds.phase")=='sel')
    E("()=>{S.ds.ids=[S.ents[1].id];S.sel=[S.ents[1].id]}"); typ(''); typ('N'); ok('[Nome] lista as camadas existentes','Talhões, Estradas' in lbl(),lbl())
    typ('Inexistente'); ok('Nome inexistente: avisa e pergunta de novo','não existe' in logtxt() and E("S.ds.phase")=='nm')
    typ('talhões'); ok('Nome sem diferenciar maiúsculas: objeto vai para Talhões',lys()==[0,101,0,102],lys())
    fresh(); E("()=>{S.sel=[S.ents[0].id]}"); typ('MUDARCAMADA'); ok('MUDARCAMADA = LAYMCH',E("S.tool")=='laymch'); typ(''); ok('Enter cancela sem alterar',lys()==[0,0,0,102] and E("S.tool")=='select')
    fresh(); E("()=>{S.layers.find(l=>l.id===102).lock=true;S.sel=[S.ents[0].id]}"); typ('LAYMCH'); E("handleClick({x:15,y:50})")
    ok('Camada de destino bloqueada: pode ser escolhida pelo objeto (como no AutoCAD)',lys()[0]==102)
    fresh(); E("()=>{S.sel=[S.ents[0].id]}"); typ('LAYMCH'); E("handleClick({x:200,y:200})"); ok('Clique no vazio: avisa e continua',E("S.ds&&S.ds.phase")=='tgt'); E("ncEnd()")
    # ── COPYTOLAYER
    fresh(); E("()=>{S.sel=[S.ents[0].id,S.ents[1].id]}"); typ('COPYTOLAYER'); typ('N','Talhões')
    ok('COPYTOLAYER: 2 cópias na camada Talhões, originais intactos',E("S.ents.length")==6 and lys()==[0,0,0,102,101,101],lys())
    ok('Cópias no mesmo lugar até escolher o ponto base',E("JSON.stringify([S.ents[4].x1,S.ents[4].y1,S.ents[5].y2])")=='[0,0,10]')
    ok('Pergunta ponto base ou [Deslocamento/Sair] <Sair>','[Deslocamento/Sair] <Sair>' in lbl(),lbl())
    ok('Cópias ficam selecionadas',E("S.sel.join()")==E("[S.ents[4].id,S.ents[5].id].join()"))
    E("()=>{S.hover={x:5,y:5};renderAll()}"); typ('0,0','100,0')
    ok('Ponto base e segundo ponto deslocam só as cópias',E("[S.ents[4].x1,S.ents[5].x2,S.ents[0].x1].join()")=='100,120,0')
    E("undo()"); ok('Desfazer remove as cópias (um passo só)',E("S.ents.length")==4)
    fresh(); E("()=>{S.sel=[S.ents[2].id]}"); typ('COPYTOLAYER'); E("handleClick({x:15,y:50})"); typ('')
    ok('Destino pelo objeto + Enter (Sair): cópia no lugar, camada Estradas',E("S.ents.length")==5 and lys()[4]==102 and E("S.ents[4].cx")==40 and E("S.tool")=='select')
    fresh(); E("()=>{S.sel=[S.ents[2].id]}"); typ('COPIARCAMADA','N','Estradas','D','@0,-30')
    ok('COPIARCAMADA + [Deslocamento] @0,-30',E("S.ents[4].cy")==-25 and lys()[4]==102)
    ok('Mensagem com número de objetos e camada','1 objeto(s) copiado(s) e colocado(s) na camada "Estradas"' in logtxt())
    # botões do painel Camadas, HELP, gravador
    fresh(); E("()=>{S.sel=[S.ents[0].id]}"); pg.click('#btn-laymch'); ok('Botão "⇢ Mudar" no painel Camadas inicia LAYMCH',E("S.tool")=='laymch'); E("ncEnd()")
    E("()=>{S.sel=[S.ents[0].id]}"); pg.click('#btn-copytolayer'); ok('Botão "⧉ Copiar" inicia COPYTOLAYER',E("S.tool")=='copytolayer'); E("ncEnd()")
    E("document.getElementById('cmdinput').value='HELP'"); pg.press('#cmdinput','Enter'); pg.wait_for_timeout(60)
    ok('HELP cita LAYMCH e COPYTOLAYER',('LAYMCH=Mudar objetos de camada' in logtxt()) and ('COPYTOLAYER=Copiar para outra camada' in logtxt()))
    fresh(); typ('GRAVARSCRIPT'); E("()=>{S.sel=[S.ents[0].id]}"); pg.click('#btn-laymch'); typ('N','Talhões')
    ok('Gravador de scripts registra LAYMCH, a seleção, N e Talhões','LAYMCH | 0,0 |  | N | Talhões' in E("SCRREC.toks.map(t=>t.v).join(' | ')"),E("SCRREC.toks.map(t=>t.v).join(' | ')"))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
