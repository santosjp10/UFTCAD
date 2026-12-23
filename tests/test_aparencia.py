# v8.34 e v8.35: aparência — tema claro, tamanho das letras (mínimo 11 px), contraste e faixa de botões compacta.
import sys, os, json
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
# mede cada texto visível: tamanho da letra e contraste com o fundo (WCAG: 4,5:1)
AUDIT=r"""()=>{function P(c){var m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return[0,0,0,0];var v=m[1].split(/[, /]+/).filter(Boolean).map(Number);return[v[0],v[1],v[2],v[3]===undefined?1:v[3]]}
function over(a,b){var k=a[3];return[0,1,2].map(i=>a[i]*k+b[i]*(1-k)).concat(1)}
function bg(e){var st=[];while(e){var cs=getComputedStyle(e),c=P(cs.backgroundColor);if(cs.backgroundImage.indexOf('gradient')>=0){var g=cs.backgroundImage.match(/rgba?\([^)]+\)/g);if(g)c=P(g[g.length-1]);}if(c[3]>0)st.push(c);if(c[3]>=1)break;e=e.parentElement}var r=document.body.classList.contains('light')?[255,255,255,1]:[10,10,26,1];st.reverse().forEach(c=>{r=over(c,r)});return r}
function L(c){var f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}
var out={},small=0,n=0;document.querySelectorAll('body *').forEach(e=>{if(['SCRIPT','STYLE','OPTION'].includes(e.tagName))return;var r=e.getBoundingClientRect();if(!r.width||!r.height)return;var cs=getComputedStyle(e);if(cs.visibility=='hidden')return;var t=[...e.childNodes].filter(x=>x.nodeType==3).map(x=>x.textContent.trim()).join('');if(e.tagName=='INPUT'&&!['checkbox','radio','color','range'].includes(e.type)||e.tagName=='SELECT')t=e.value;if(!t||!/[A-Za-z0-9À-ú]/.test(t))return;var fs=parseFloat(cs.fontSize);if(!fs)return;var op=1,q=e;while(q){op*=+getComputedStyle(q).opacity;q=q.parentElement}if(op<.9||e.closest('svg'))return;n++;if(fs<11)small++;
var b=bg(e),c=over(P(cs.color),b),a=L(c),d=L(b),k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);if(k<4.5||fs<11)out[(e.id?'#'+e.id:e.tagName+'.'+e.className)+' "'+t.slice(0,28)+'" '+fs]=+k.toFixed(2)});return{n:n,small:small,ruins:out}}"""
JANELAS={'aula guiada':"aulaOpen()",'exportar':"showExport()",'estilos de cota':"showDimStyle()",'unidades':"showUnits()",'tipos de linha':"showLineType()",'hachura':"showHatchDlg()",'modelos':"tplOpen()",'sobre':"showAbout()",'pontos':"ptOpen()",'poligonal':"poOpen()",
 'script':"scrOpen()",'planta':"plOpen()",'memorial':"mdOpen()",'gradiente':"showGradDlg()",'array':"showArrayDlg()",'fontes':"styleOpen()",'recuperar':"asShowAll()",'aparência':"apOpen()",'biblioteca':"bibOpen()",'mapa':"geoOpen()",'abertura':"showStartScreen(true)",
 'seleção':"S.sel=[S.ents[0].id];updSelInfo();updPropsPanel()",'layout':"switchSpace('layout');titleBlockInsert()",'página':"pageSetupOpen()",'carimbo':"cbeOpen();CBE.sel=[CBE.d.cells[0].id];cbeDraw()"}
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def nova(ap,w=1366,h=768,ctx=None):
        cx=ctx or b.new_context(viewport={'width':w,'height':h}); pg=cx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.dismiss())
        if ap is not None: pg.add_init_script("localStorage.setItem('educad.aparencia',"+json.dumps(json.dumps(ap))+")")
        pg.goto('file://'+path); pg.wait_for_timeout(500)
        if pg.evaluate("document.getElementById('ov-recover').classList.contains('show')"): pg.evaluate("closeOv('ov-recover')")
        return pg
    def area(pg): r=pg.locator('#cw').bounding_box(); v=pg.viewport_size; return r['width']*r['height']/(v['width']*v['height'])
    # ── padrão
    pg=nova({}); E=pg.evaluate
    ok('Padrão: tema escuro, como antes',not E("document.body.classList.contains('light')"))
    ok('1366 × 768: ao menos 60% da tela para o desenho',area(pg)>=.60,'%.1f%%'%(area(pg)*100))
    ok('A área de desenho ocupa todo o espaço livre',E("S.W===S.wrap.clientWidth&&S.H===S.wrap.clientHeight"))
    ok('Todos os botões da faixa cabem na janela',E("[...document.querySelectorAll('#tab0 .rb')].filter(x=>x.offsetParent).every(x=>{var r=x.getBoundingClientRect();return r.right<=innerWidth&&r.left>=0;})"))
    ok('Desenhar, Modificar, Cotar e Anotar mantêm o nome no botão',E("['rb-line','rb-circle','rb-trim','rb-fillet','rb-dim'].every(i=>parseFloat(getComputedStyle(document.getElementById(i)).fontSize)>=11)"))
    ok('Botões só com ícone têm dica com nome e comando',E("[...document.querySelectorAll('.rg-ic .rb')].filter(x=>x.offsetParent).every(x=>x.title.length>5)"))
    pg.click('#rtab1'); pg.wait_for_timeout(60); ok('Aba Educacional abre na faixa compacta',pg.locator('#rb-aula').is_visible()); pg.click('#rtab0')
    ok('Créditos do autor continuam na barra de status','J. P. Santos (UFT)' in pg.locator('#sbar').text_content())
    # ── opções
    pg.click('#btn-aparencia'); ok('Botão Aparência abre a janela',pg.locator('#ov-aparencia').is_visible())
    pg.click('#ov-aparencia button[value=claro]'); ok('Tema claro',E("document.body.classList.contains('light')"))
    pg.click('#ov-aparencia button[value="1.4"]'); pg.wait_for_timeout(300); ok('Letras muito grandes: 11 px passam a 15,4 px',abs(E("parseFloat(getComputedStyle(document.getElementById('rb-line')).fontSize)")-15.4)<.05)
    ok('…e a área de desenho continua utilizável (45% ou mais)',area(pg)>=.45,'%.1f%%'%(area(pg)*100)); pg.click('#ov-aparencia button[value="1"]')
    pg.click('#ov-aparencia button[value=completa]'); pg.wait_for_timeout(300); ok('Faixa completa mostra os nomes dos grupos',pg.locator('#tab0 .rglbl').first.is_visible() and E("S.H===S.wrap.clientHeight")); pg.click('#ov-aparencia button[value=auto]'); pg.wait_for_timeout(50)
    pg.click('#ov-aparencia .btn.p')
    ok('A área de desenho começa num pixel inteiro em todas as combinações',E("['1','1.2','1.4'].every(l=>['completa','compacta'].every(f=>{apSet('letras',l);apSet('faixa',f);var y=S.wrap.getBoundingClientRect().top;return Math.abs(y-Math.round(y))<.02;}))")); E("apSet('letras','1');apSet('faixa','auto')")
    def cmd(t): E("t=>{document.getElementById('cmdinput').value=t}",t); pg.press('#cmdinput','Enter'); pg.wait_for_timeout(40)
    cmd('TEMA'); a=E("AP.tema"); cmd('TEMA'); ok('Comando TEMA alterna',a=='escuro' and E("AP.tema")=='claro')
    cmd('APARENCIA'); ok('Comando APARENCIA abre a janela',pg.locator('#ov-aparencia').is_visible())
    cx=b.new_context(viewport={'width':1366,'height':768}); q=nova(None,ctx=cx); q.evaluate("apSet('tema','claro')"); q.close(); q=nova(None,ctx=cx); ok('A escolha é lembrada ao reabrir',q.evaluate("document.body.classList.contains('light')")); cx.close()
    q=nova({'tema':'<x>','letras':'9'}); ok('Valor inválido guardado é ignorado',q.evaluate("AP.tema+AP.letras")=='escuro1'); q.close()
    # ── o tema não altera o desenho nem os arquivos
    saida="""()=>{S.dirty=false;loadDemo();var g=[],d=downloadBlob;downloadBlob=function(c,t,n){g.push(n+':'+(typeof c==='string'?c:Array.from(new Uint8Array(c.buffer||c)).join()));};try{expPNG();}finally{downloadBlob=d;}
      var h=s=>{var x=5381;for(var i=0;i<s.length;i++)x=(x*33^s.charCodeAt(i))>>>0;return x;};return [h(JSON.stringify(S.ents)),h(JSON.stringify(S.layers)),h(buildDXF()),h(buildSVG()),h(g.join())];}"""
    a=nova({'tema':'escuro'}); c=nova({'tema':'claro'}); x=a.evaluate(saida); y=c.evaluate(saida); ok('Desenho, DXF, SVG e PNG idênticos nos dois temas',x==y,(x,y))
    PIX="(()=>{var d=S.gD.getImageData(0,0,S.cD.width,S.cD.height).data,m=0;for(var i=0;i<d.length;i+=4)if(d[i+3]>200)m=Math.max(m,Math.min(d[i],d[i+1],d[i+2]));return m;})()"
    c.evaluate("()=>{S.ents=[];S.modes.didactic=false;addE({tp:'line',x1:-50,y1:0,x2:50,y2:0,lw:2});addE({tp:'line',x1:-50,y1:20,x2:50,y2:20,lw:2,col:'#ffff00'});S.sel=[];renderAll();}")
    ok('Fundo branco e linhas claras escurecidas na tela',c.evaluate("S.gG.getImageData(3,3,1,1).data[0]")>=230 and c.evaluate(PIX)<150,c.evaluate(PIX))
    ok('A cor guardada no objeto não muda',c.evaluate("S.ents[1].col")=='#ffff00')
    ok('apInk: contraste mínimo de 4,5 com o branco',c.evaluate("['#ffffff','#ffff00','#00ffff','#dce4f5','#f0c040','#00e676','#ff3d3d'].every(k=>{var h=apInk(k),v=[1,3,5].map(i=>parseInt(h.substr(i,2),16));return 1.05/(apLum(v[0],v[1],v[2])+.05)>=4.5;})"))
    a.close(); c.close()
    pg=nova({}); pg.evaluate("showLineType()"); pg.wait_for_timeout(100)
    ok('Tipos de linha: amostras dentro da janela',pg.evaluate("(()=>{var m=document.querySelector('.ov.show').firstElementChild.getBoundingClientRect(),c=[...document.querySelectorAll('.ov.show canvas')];return c.length>=7&&c.slice(0,6).every(x=>{var r=x.getBoundingClientRect();return r.left>=m.left&&r.right<=m.right&&r.top>=m.top;});})()")); pg.close()
    # ── v8.35: grade mais fraca que o desenho, com intensidade ajustável
    def tinta(q): return q.evaluate("""()=>{S.ents=[];S.modes.didactic=false;S.modes.grid=true;S.vp={x:400.5,y:300.5,sc:3};addE({tp:'line',x1:-52,y1:33.3,x2:52,y2:33.3});S.sel=[];S.hoverId=null;S.tool='select';renderAll();
      var f=S.gG.getImageData(410,310,1,1).data,L=c=>.299*c[0]+.587*c[1]+.114*c[2],b=L(f);function mx(d){var m=0;for(var i=0;i<d.length;i+=4){var a=d[i+3]/255;m=Math.max(m,Math.abs(L([d[i],d[i+1],d[i+2]])-b)*a);}return m;}
      return {linha:mx(S.gD.getImageData(380,190,1,20).data),fina:mx(S.gG.getImageData(425,310,12,1).data),forte:mx(S.gG.getImageData(690,310,20,1).data)};}""")
    for tema in ('escuro','claro'):
        q=nova({'tema':tema}); t=tinta(q)
        ok('Tema '+tema+': a linha do desenho se destaca (5 vezes a grade principal, 10 vezes a fina)',t['linha']>5*t['forte'] and t['linha']>10*t['fina'] and t['fina']>0,{k:round(v,1) for k,v in t.items()})
        q.evaluate("apSet('grade',100)"); u=tinta(q); ok('Tema '+tema+': intensidade 100% deixa a grade mais forte',u['forte']>2*t['forte'] and u['linha']>u['forte'])
        q.evaluate("apSet('grade',0)"); u=tinta(q); ok('Tema '+tema+': intensidade 0% apaga a grade',u['fina']<1 and u['forte']<1); q.close()
    q=nova({}); E=q.evaluate
    q.locator('#rp input.ap-grade').evaluate("r=>{r.focus();r.value=65;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'));}")
    ok('Controle no painel Grade: aplica, mostra o valor e devolve o teclado ao desenho',E("AP.grade")==65 and '65%' in q.locator('#rp .ap-gv').text_content() and E("document.activeElement.tagName")=='BODY')
    ok('A janela Aparência acompanha o painel',E("document.querySelector('#ov-aparencia input.ap-grade').value")=='65' and E("JSON.parse(localStorage.getItem('educad.aparencia')).grade")==65)
    ok('Espessuras na tela: mínimo de 1 px e hierarquia mantida',E("[.18,.35,.5,.7].map(m=>screenLw(S.gD,m))")==[1,1.2999999999999998,1.6,2] or E("(()=>{var v=[.18,.35,.5,.7].map(m=>screenLw(S.gD,m));return v[0]>=1&&v[0]<v[1]&&v[1]<v[2]&&v[2]<v[3];})()"))
    E("apSet('linhas','finas')"); ok('Linhas finas: como nas versões anteriores',E("screenLw(S.gD,.35)")==.35); E("apSet('linhas','fortes')"); ok('Linhas fortes',E("screenLw(S.gD,.35)")>2)
    ok('Exportação e folha não usam a espessura da tela',E("(()=>{var c=document.createElement('canvas').getContext('2d');return screenLw(c,.35)===.35;})()")); q.close()
    # ── tamanho e contraste em todas as janelas, nos dois temas
    for tema in ('escuro','claro'):
        pg=nova({'tema':tema}); E=pg.evaluate; E("()=>{S.dirty=false;loadDemo();updLayerUI();}"); ruins={}; n=0; peq=0
        def med(nome):
            global_n=E(AUDIT)
            for k,v in global_n['ruins'].items(): ruins[nome+': '+k]=v
            return global_n['n'],global_n['small']
        for nome,js in [('início','0'),('educacional','switchTab(1)')]+list(JANELAS.items()):
            E("()=>{"+js+"}"); pg.wait_for_timeout(90); a1,a2=med(nome); n+=a1; peq+=a2
            E("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));document.getElementById('startscr').style.display='none';if(EXA.open)aulaClose();}")
        ok('Tema '+tema+': nenhum texto abaixo de 11 px',peq==0,'%d textos medidos'%n); ok('Tema '+tema+': contraste de 4,5:1 ou mais em todas as janelas',not ruins,ruins or ''); pg.close()
    # ── outras telas
    for w,h,m in ((1280,720,.55),(1024,768,.48),(1920,1080,.58)):
        pg=nova({},w,h); ok('%d × %d: área de desenho'%(w,h),area(pg)>=m and pg.evaluate("document.documentElement.scrollWidth<=innerWidth"),'%.1f%%'%(area(pg)*100)); pg.close()
    ok('Sem erros JavaScript',not errs,errs)
    b.close()
fails=[n for n,c in R if not c]; print(f'\n{len(R)-len(fails)}/{len(R)} testes OK'); sys.exit(1 if fails else 0)
