# Menu de métodos do Arco v8.25 (botão com seta, como no AutoCAD/ZWCAD): 11 métodos, cada um gera o arco certo
# sem digitar opções; o botão repete o último método; teclado, clique fora, botão direito; ARC digitado inalterado.
# Uso: pip install playwright && playwright install chromium && python tests/test_arco_menu.py
import sys, os
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
def near(a,b,t=1e-3): return a is not None and abs(a-b)<=t
def same(A,B,t=1e-3):
    if A is None: return False
    if any(not near(A[i],B[i],t) for i in range(3)): return False
    da=lambda x,y: min(abs(x-y)%360,360-abs(x-y)%360)
    return da(A[3],B[3])<1e-2 and da(A[4],B[4])<1e-2
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1366,'height':800}); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    E("localStorage.removeItem('educad-arco-metodo')")
    ok('Botão Arco com seta ▾',E("!!document.querySelector('#rb-arc #rb-arc-dd')"))
    pg.click('#rb-arc-dd'); pg.wait_for_timeout(100)
    ok('A seta abre o menu de métodos',E("document.getElementById('arc-menu').classList.contains('show')"))
    nm=E("Array.from(document.querySelectorAll('#arc-menu .am-it span')).map(s=>s.textContent)")
    ok('Os 11 métodos do AutoCAD, na mesma ordem',nm==['3 Pontos','Início, Centro, Fim','Início, Centro, Ângulo','Início, Centro, Comprimento','Início, Fim, Ângulo','Início, Fim, Direção','Início, Fim, Raio','Centro, Início, Fim','Centro, Início, Ângulo','Centro, Início, Comprimento','Continuar'],nm)
    ok('Métodos agrupados com separadores e ícone em cada item',E("document.querySelectorAll('#arc-menu .am-sep').length")==4 and E("document.querySelectorAll('#arc-menu .am-it svg').length")==11)
    ok('Cada item explica o que clicar',E("Array.from(document.querySelectorAll('#arc-menu .am-it')).every(i=>i.title.length>20)"))
    mb=pg.locator('#arc-menu').bounding_box(); rb=pg.locator('#rb-arc').bounding_box()
    ok('Menu logo abaixo do botão e dentro da tela',mb['y']>=rb['y']+rb['height']-1 and mb['y']+mb['height']<=800 and mb['x']>=0)
    pg.keyboard.press('Escape'); ok('Esc fecha o menu',not E("document.getElementById('arc-menu').classList.contains('show')"))
    def via_menu(met,seq,pre=None):
        E("()=>{S.ents=[];if(S.ds)ncEnd();}")
        if pre: E(pre)
        pg.click('#rb-arc-dd'); pg.wait_for_timeout(60); pg.click(f'#arc-menu .am-it[data-met="{met}"]'); pg.wait_for_timeout(40)
        st=E("[S.ds&&S.ds.cmd,S.ds&&S.ds.phase,document.getElementById('arc-menu').classList.contains('show')]")
        for t in seq: E("cmdSubmit("+repr(t)+")")
        a=E("(()=>{var a=S.ents.filter(e=>e.tp==='arc').pop();return a?[a.cx,a.cy,a.r,a.sa*180/Math.PI,a.ea*180/Math.PI]:null;})()")
        return st,a
    casos=[('3p',['0,0','10,10','20,0'],[10,0,10,0,180],'s'),
           ('sce',['10,0','0,0','0,10'],[0,0,10,0,90],'s'),
           ('sca',['10,0','0,0','90'],[0,0,10,0,90],'s'),
           ('scl',['10,0','0,0','14.1421356'],[0,0,10,0,90],'s'),
           ('sea',['10,0','0,10','90'],[0,0,10,0,90],'s'),
           ('sed',['10,0','0,10','90'],[0,0,10,0,90],'s'),
           ('ser',['10,0','0,10','10'],[0,0,10,0,90],'s'),
           ('cse',['0,0','10,0','0,20'],[0,0,10,0,90],'c0'),
           ('csa',['0,0','10,0','90'],[0,0,10,0,90],'c0'),
           ('csl',['0,0','10,0','14.1421356'],[0,0,10,0,90],'c0')]
    for met,seq,exp,ph in casos:
        st,a=via_menu(met,seq)
        nome=E(f"arcMetodo('{met}').nm")
        ok(f'{nome}: começa na etapa certa e gera o arco sem digitar opções',st[0]=='arc' and st[1]==ph and not st[2] and same(a,exp),(st,a))
    st,a=via_menu('cont',['20,10'],"addE({tp:'line',x1:0,y1:0,x2:10,y2:0})")
    ok('Continuar: tangente à última linha',st[1]=='cont' and same(a,[10,10,10,270,0]),(st,a))
    st,a=via_menu('sca',['10,0','0,0','-90'])
    ok('Início, Centro, Ângulo negativo = sentido horário',same(a,[0,0,10,270,0]),a)
    st,a=via_menu('ser',['10,0','0,10','-10'])
    ok('Início, Fim, Raio negativo = arco maior (270°)',same(a,[10,10,10,270,180]),a)
    ok('Prompt mostra o método escolhido',(E("(()=>{S.ents=[];if(S.ds)ncEnd();arcRun('csa');var t=NC.arc.prompt(S.ds);ncEnd();return t})()") or '').startswith('ARC (Centro, Início, Ângulo)'))
    # botão repete o último método; memória entre sessões
    E("()=>{S.ents=[];if(S.ds)ncEnd();}"); pg.click('#rb-arc',position={'x':12,'y':14}); pg.wait_for_timeout(40)
    ok('Clicar no botão repete o último método usado',E("S.ds&&S.ds.cmd==='arc'&&S.ds.met")=='csa' and E("S.ds.phase")=='c0')
    E("()=>{if(S.ds)ncEnd();}")
    ok('Dica do botão mostra o último método',E("document.getElementById('rb-arc').title").startswith('Arco — Centro, Início, Ângulo'))
    ok('Ícone do botão passa a ser o do método',E("document.querySelector('#rb-arc svg.arc-ic').outerHTML")==E("(()=>{var d=document.createElement('div');d.innerHTML=arcMetIcon('csa');d.firstChild.setAttribute('class','arc-ic');return d.firstChild.outerHTML})()"))
    pg.reload(); pg.wait_for_timeout(500)
    if E("document.getElementById('ov-recover').classList.contains('show')"): E("closeOv('ov-recover')")
    ok('Último método lembrado ao reabrir o app',E("ARC_LAST")=='csa')
    pg.click('#rb-arc-dd'); pg.wait_for_timeout(60)
    ok('O método atual aparece marcado (✓) no menu',E("document.querySelector('#arc-menu .am-it.cur').dataset.met")=='csa')
    pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40)
    ok('Teclado: setas e Enter escolhem o método (Centro, Início, Ângulo → ↓↓ → Continuar)',E("ARC_LAST")=='cont' and not E("document.getElementById('arc-menu').classList.contains('show')"),E("ARC_LAST"))
    E("()=>{if(S.ds)ncEnd();}")
    pg.click('#rb-arc-dd'); pg.wait_for_timeout(60); pg.mouse.click(700,500); pg.wait_for_timeout(40)
    ok('Clique fora fecha o menu',not E("document.getElementById('arc-menu').classList.contains('show')"))
    pg.click('#rb-arc',button='right'); pg.wait_for_timeout(60)
    ok('Botão direito no Arco também abre o menu',E("document.getElementById('arc-menu').classList.contains('show')"))
    pg.keyboard.press('Escape')
    # ARC digitado continua como no AutoCAD
    E("()=>{S.ents=[];if(S.ds)ncEnd();}"); E("cmdSubmit('A')")
    ok('ARC digitado continua em 3 pontos com as opções [Centro]',E("S.ds&&S.ds.cmd==='arc'&&!S.ds.met&&S.ds.phase==='s'") and 'Centro' in E("NC.arc.prompt(S.ds)"))
    for t in ['10,0','C','0,0','0,10']: E("cmdSubmit("+repr(t)+")")
    ok('…e as opções digitadas seguem funcionando',E("S.ents.filter(e=>e.tp==='arc').length")==1)
    hs=E("document.getElementById('ribbon').getBoundingClientRect().height")
    ok('A seta não aumenta a faixa de opções',hs<=160,hs)
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
