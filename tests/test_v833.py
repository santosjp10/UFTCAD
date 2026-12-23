# v8.33: raio com vírgula, teclas F e Ctrl+Z na linha de comando, conferência final da Aula guiada e normas vigentes.
import sys, os, re, glob
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1366,'height':768})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    E("()=>{window.__L=[];var o=log;log=function(m){__L.push(String(m));return o.apply(this,arguments);};}")
    box=pg.locator('#cw').bounding_box()
    def at(x,y): s=E(f"w2s({x},{y})"); return box['x']+s['x'],box['y']+s['y']
    def typ(*a):  # teclado real, sem tirar o foco de onde ele estiver
        for t in a: pg.keyboard.type(t); pg.keyboard.press('Enter'); pg.wait_for_timeout(25)
    def reset():
        pg.keyboard.press('Escape'); pg.keyboard.press('Escape')
        E("()=>{document.activeElement.blur();document.getElementById('cmdinput').value='';S.ents=[];S.sel=[];S.ds=null;S.modes.snap=false;S.modes.ortho=false;S.modes.polar=false;resetHistory();setTool('select');__L=[];}")
    def foco(): return E("document.activeElement.id")
    n=lambda: E("S.ents.length")
    # ── A1: vírgula decimal
    for v in ('12,5','12.5'):
        reset(); typ('C','50,0',v); ok('Círculo: raio '+v+' = 12,5',E("S.ents.map(e=>[e.cx,e.cy,e.r])")==[[50,0,12.5]])
    reset(); typ('C'); pg.mouse.click(*at(0,0)); pg.mouse.move(*at(40,10)); pg.wait_for_timeout(50); typ('12,5')
    ok('Círculo com centro pelo mouse e raio 12,5',abs(E("S.ents[0].r")-12.5)<1e-9)
    reset(); typ('C','0,0','@3,4'); ok('@3,4 continua sendo ponto da circunferência (raio 5)',E("S.ents[0].r")==5)
    reset(); typ('C','10,20','7'); ok('Centro 10,20 continua sendo coordenada',E("[S.ents[0].cx,S.ents[0].cy,S.ents[0].r]")==[10,20,7])
    reset(); typ('L','0,0','12,5'); tip="__L.filter(m=>m.indexOf('foi lido como o ponto')>=0).length"
    ok('Linha: 12,5 é o ponto 12;5 e aparece o aviso',E("[S.ents[0].x2,S.ents[0].y2]")==[12,5] and E(tip)==1)
    typ('30,40'); ok('O aviso não se repete no mesmo comando',E(tip)==1 and n()==2)
    reset(); typ('L','5,5','@10,0'); ok('Sem aviso no 1º ponto nem em coordenada relativa',E(tip)==0)
    reset(); typ('L'); pg.mouse.click(*at(0,0)); pg.mouse.move(*at(40,0)); pg.wait_for_timeout(50); pg.keyboard.type('10'); pg.keyboard.press('Tab')
    pg.keyboard.press('Control+a'); pg.keyboard.type('22,5'); pg.keyboard.press('Enter'); pg.wait_for_timeout(60)
    e=E("S.ents[0]&&[S.ents[0].x2-S.ents[0].x1,S.ents[0].y2-S.ents[0].y1]"); ok('Entrada dinâmica: ângulo 22,5°',e and abs(e[0]-9.2388)<1e-3 and abs(e[1]-3.8268)<1e-3,e)
    # ── A2: teclas de modo e desfazer
    for k,m in (('F3','osnap'),('F7','grid'),('F8','ortho'),('F9','snap')):
        reset(); typ('L','0,0'); a=E("S.modes."+m); f=foco(); pg.keyboard.press(k); c=E("S.modes."+m); pg.keyboard.press(k)
        ok(k+' com o foco na linha de comando',f=='cmdinput' and c!=a and E("S.modes."+m)==a)
        reset(); a=E("S.modes."+m); pg.keyboard.press(k); ok(k+' com o foco no desenho',E("S.modes."+m)!=a); pg.keyboard.press(k)
    ok('O navegador não recebe F3, F7, F8 e F9 (foco nos dois lugares)',E("""()=>['cmdinput',null].every(id=>['F3','F7','F8','F9'].every(k=>{var t=id?document.getElementById(id):document.body;if(id)t.focus();else document.activeElement.blur();
      var ev=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});t.dispatchEvent(ev);t.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));return ev.defaultPrevented;}))"""))
    ok('Tecla mantida pressionada não alterna sem parar',E("()=>{var a=S.modes.ortho;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'F8',repeat:true,bubbles:true,cancelable:true}));return S.modes.ortho===a;}"))
    reset(); typ('L','0,0'); pg.keyboard.press('F8'); pg.mouse.move(*at(40,9)); pg.wait_for_timeout(50); typ('25')
    ok('F8 após digitar 0,0: a linha sai ortogonal',E("[S.ents[0].x2,S.ents[0].y2].map(v=>Math.round(v*1e6)/1e6)")==[25,0])
    reset(); typ('C','0,0','5'); E("document.getElementById('cmdinput').focus()"); pg.keyboard.press('Control+z'); a=n(); pg.keyboard.press('Control+y')
    ok('Ctrl+Z e Ctrl+Y na linha de comando vazia',a==0 and n()==1)
    pg.keyboard.type('CIRC'); pg.keyboard.press('Control+z'); ok('Com texto digitado, Ctrl+Z não mexe no desenho',n()==1)
    reset(); typ('L','0,0','10,0','10,10'); pg.keyboard.press('Control+z'); typ('20,0')
    ok('Ctrl+Z no meio da Linha: desfaz o segmento e continua do ponto anterior',E("S.ents.map(e=>[e.x1,e.y1,e.x2,e.y2])")==[[0,0,10,0],[10,0,20,0]])
    reset(); typ('PL','0,0','10,0','10,10'); pg.keyboard.press('Control+z'); typ('20,0',''); ok('Ctrl+Z na Polilinha: desfaz o último vértice',E("S.ents[0].pts.map(q=>[q.x,q.y])")==[[0,0],[10,0],[20,0]])
    # ── A5: conferência final
    def cmd(*seq):
        for t in seq: E("t=>{document.getElementById('cmdinput').value=t}",t); pg.press('#cmdinput','Enter'); pg.wait_for_timeout(12)
    def st(): return E("(()=>{var s=exState();return {cur:s.cur,ok:s.res.map(r=>r.ok),msg:s.cur>=0?s.res[s.cur].msg:''};})()")
    def add(js): E("()=>{snapshot();S.ents.push(Object.assign({id:uid(),ly:0,col:null,lw:null,ld:null},"+js+"));renderAll();}")
    def start(i): E("()=>{aulaOpen();exSelect(%d);}"%i); pg.click('#aula-panel .aula-start'); pg.wait_for_timeout(80); E("()=>{S.modes.snap=false;S.dimCurrent='ABNT';}")
    reset(); start(0)
    ok('Desenho vazio: a conferência final não aparece como feita',st()['ok'][-1] is False)
    cmd('REC','0,0','@120,80','C','10,10','4','C','110,10','4','C','10,70','4','C','110,70','4','DLI','0,0','120,0','60,-12','DLI','120,0','120,80','132,40','DDI','10,10','14,10','25,25'); cmd(''); E("setTool('select')")
    ok('Exercício 1 certo é aprovado',st()['cur']==-1,st())
    for nome,js,txt in (('linha a mais',"{tp:'line',x1:5,y1:5,x2:77,y2:61}",'não faz parte'),('círculo a mais',"{tp:'circ',cx:60,cy:40,r:20}",'não faz parte'),('furo repetido',"{tp:'circ',cx:10,cy:10,r:4}",'repetidos'),
      ('lado repetido',"{tp:'line',x1:0,y1:0,x2:60,y2:0}",'repetidas'),('lado que passa do canto',"{tp:'line',x1:0,y1:0,x2:125,y2:0}",'não faz parte'),('arco a mais',"{tp:'arc',cx:50,cy:40,r:9,sa:0,ea:2}",'curva')):
        add(js); s=st(); ok('Exercício 1 reprovado com '+nome,s['cur']==5 and txt in s['msg'],s['msg']); E("undo()")
    add("{tp:'line',x1:5,y1:5,x2:77,y2:61}"); pg.wait_for_timeout(1300); pg.click('#aula-panel .aula-check'); ok('Verificar seleciona o objeto que sobra',E("S.sel.length===1&&S.sel[0]===S.ents[S.ents.length-1].id"))
    ok('A mensagem do Verificar fica à vista em 1366 × 768',E("(()=>{var f=document.querySelector('#aula-panel .aula-fb').getBoundingClientRect(),q=document.getElementById('aula-panel').getBoundingClientRect();return f.bottom<=q.bottom+1&&f.top>=q.top;})()"))
    pg.keyboard.press('Escape'); E("undo()")
    for nome,js in (('linha na camada Construção',"{tp:'line',x1:5,y1:5,x2:77,y2:61,ly:1}"),('linha de centro',"{tp:'line',x1:2,y1:10,x2:18,y2:10,ld:'center'}"),('XLINE',"{tp:'xline',x1:0,y1:0,x2:1,y2:0}"),('texto',"{tp:'txt',x:20,y:30,h:5,txt:'P1',rot:0}")):
        add(js); ok('Exercício 1 aceita '+nome,st()['cur']==-1,st()['msg']); E("undo()")
    # exercício 2
    start(1); cmd('PL','0,0','@60,0','@0,20','@-30,0','@0,20','@-30,0','F','REC','0,-20','@60,-30','L','30,-20','30,-50','','REC','80,0','@30,40','L','80,20','110,20','')
    E("()=>{S.ents[S.ents.length-1].ld='dashed';}"); cmd('DLI','0,0','60,0','30,-8','DLI','0,0','0,40','-10,20','DLI','80,0','110,0','95,-8'); E("setTool('select')")
    ok('Exercício 2 certo é aprovado',st()['cur']==-1,st())
    add("{tp:'line',x1:60,y1:0,x2:60,y2:-20}"); s=st(); ok('Exercício 2: linha de chamada esquecida é apontada, com a saída (camada Construção)',s['cur']==5 and 'Construção' in s['msg'],s['msg'])
    E("()=>{S.ents[S.ents.length-1].ly=1;}"); ok('…e é aceita na camada Construção',st()['cur']==-1)
    # exercício 3: só a geometria
    start(2); cmd('REC','0,0','@8000,6000','REC','700,500','@1200,5000','REC','2500,500','@1200,5000','REC','4300,500','@1200,5000','REC','6100,500','@1200,5000'); E("setTool('select')")
    ok('Exercício 3: geometria pedida sem sobras',E("EX_LIST[2].steps[7].c().ok")); add("{tp:'rect',x:7400,y:500,w:300,h:300}"); ok('Exercício 3: retângulo a mais é apontado',not E("EX_LIST[2].steps[7].c().ok"))
    E("aulaClose()")
    # ── A6: normas
    velhas=re.compile(r'NBR ?(8403|10067|10126|10582|12298|8196)\b'); achou=[os.path.basename(f) for f in glob.glob(os.path.join(ROOT,'src','js','*.js'))+[os.path.join(ROOT,'src','app.html')] if velhas.search(open(f,encoding='utf8').read())]
    ok('Nenhuma norma substituída citada no aplicativo',not achou,achou)
    ok('Aula guiada cita as normas vigentes',E("EX_LIST[1].norm")=='NBR 17006 (vistas) · NBR 16861 (linhas) · NBR 17068 (cotagem)')
    ok('Sem erros JavaScript',not errs,errs)
    b.close()
fails=[n for n,c in R if not c]; print(f'\n{len(R)-len(fails)}/{len(R)} testes OK'); sys.exit(1 if fails else 0)
