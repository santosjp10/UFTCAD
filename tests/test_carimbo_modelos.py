# v8.36: modelos de carimbo e editor de células (linhas, colunas, mesclar, dividir, excluir, redimensionar, textos),
# modelos do usuário, desfazer, salvar/abrir, folhas diferentes, PDF e DXF.
import sys, os, json
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1366,'height':768}); pg=cx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(500); E=pg.evaluate
    E("()=>{addE({tp:'rect',x:0,y:0,w:100,h:60});switchSpace('layout');}"); pg.wait_for_timeout(80)
    # ── motor
    T=E("""()=>CBD_TPL.map(t=>{var d=cbdTpl(t.id),c=cbdClean(d);return [t.id,!!c,Math.abs(cbdSum(d.cols)-178)<.02,d.cells.filter(x=>cbdOver(cbdRects(d).filter(r=>r.id===x.id)[0],cbdSum(d.rows),cbdResolve(x.txt,d))).map(x=>x.lab)];})""")
    ok('7 modelos prontos, sem falhas nem sobreposições, com 178 mm',len(T)==7 and all(t[1] and t[2] for t in T),[t[0] for t in T]); ok('Os textos padrão cabem em todas as células',all(not t[3] for t in T),[t for t in T if t[3]] or '')
    F=E("""()=>{var s=7;function rnd(n){s=(s*1103515245+12345)&0x7fffffff;return s%n;}var bad=0,n=0,done={};
      for(var q=0;q<60;q++){var d=cbdTpl(CBD_TPL[q%7].id);if(q%3===0)d.larg='fixa';for(var i=0;i<25;i++){var id=d.cells[rnd(d.cells.length)].id,id2=d.cells[rnd(d.cells.length)].id,k=rnd(9),r;
        var A0=cbdSum(d.cols)*cbdSum(d.rows);
        r=k==0?cbdAdd(d,'y',id,rnd(2)):k==1?cbdAdd(d,'x',id,rnd(2)):k==2?cbdDel(d,'y',rnd(d.rows.length),0):k==3?cbdMerge(d,[id,id2]):k==4?cbdSplit(d,id,1+rnd(3),1+rnd(2)):k==5?cbdDelCell(d,id):k==6?cbdEdge(d,rnd(2)?'x':'y',id,rnd(2)==1,rnd(170)):k==7?cbdCellSize(d,rnd(2)?'x':'y',id,3+rnd(60)):cbdLine(d,rnd(2)?'x':'y',0,4+rnd(20));
        if(k==2){var z=rnd(d.rows.length);r=cbdDel(d,'y',z,z);}
        if(r.err)continue;n++;done[k]=1;d=r.d;var c=cbdClean(d),W=cbdSum(d.cols),H=cbdSum(d.rows),area=cbdRects(d).reduce((a,x)=>a+(x.x1-x.x0)*(x.y1-x.y0),0);
        if(!c||Math.abs(area-W*H)>1||(k>=3&&k<=7&&d.larg==='fixa'&&k!==7&&Math.abs(W*H-A0)>1.5)){bad++;}}}return [n,bad,Object.keys(done).length];}""")
    ok('Operações aleatórias: as células sempre cobrem o carimbo sem buracos nem sobreposição',F[0]>500 and F[1]==0 and F[2]==9,F)
    # ── janela
    pg.click('#lc-carimbo'); ok('Botão Modelos abre a janela',pg.locator('#ov-carimbo').is_visible()); D=lambda js:E("(d=>"+js+")(CBE.d)")
    ok('Sem carimbo na folha: começa pelo ABNT padrão (4 linhas)',D("d.rows.join()")=='8,8,12,12')
    def set_(i,v): pg.fill('#'+i,str(v)); pg.dispatch_event('#'+i,'change'); pg.wait_for_timeout(60)
    pg.click('.cbe-it[data-m=branco]'); ok('Modelo em branco: 4 × 4',D("[d.rows.length,d.cols.length,d.cells.length]")==[4,4,16])
    set_('cbe-nr',6); set_('cbe-nc',5); ok('Definir quantidade: 6 linhas × 5 colunas, mantendo 178 mm',D("[d.rows.length,d.cols.length,d.cells.length,cbdR(cbdSum(d.cols))]")==[6,5,30,178])
    set_('cbe-nr',3); set_('cbe-nc',4); ok('Diminuir para 3 × 4',D("[d.rows.length,d.cols.length,d.cells.length]")==[3,4,12],D("[d.rows,d.cols,d.cells.length]"))
    a=D("d.cols.slice()"); pg.fill('.cbe-top input >> nth=0','60'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40); c=D("d.cols.slice()")
    ok('Largura de uma coluna: só ela e a vizinha mudam; o total fica',abs(c[0]-60)<.01 and abs(c[1]-(a[0]+a[1]-60))<.02 and c[2:]==a[2:],c)
    pg.fill('.cbe-left input >> nth=1','14,5'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40); ok('Altura de uma linha, com vírgula',D("d.rows[1]")==14.5 and D("d.rows[0]")==10)
    pg.click('.cbe-left input >> nth=0'); pg.keyboard.press('Control+a'); pg.keyboard.type('12'); pg.click('.cbe-left input >> nth=2'); pg.wait_for_timeout(40); pg.keyboard.press('Control+a'); pg.keyboard.type('9'); pg.keyboard.press('Enter'); pg.wait_for_timeout(40)
    ok('Passar de um campo de altura para outro com o mouse não perde a digitação',D("[d.rows[0],d.rows[2]]")==[12,9],D("d.rows.slice()"))
    # mouse: seleção e mescla
    def ctr(r,c): q=E(f"(()=>{{var x=cbdRects(CBE.d).filter(q=>q.r<={r}&&q.r+q.rs>{r}&&q.c<={c}&&q.c+q.cs>{c})[0],b=document.querySelector('.cbe-box').getBoundingClientRect();return [b.left+(x.x0+x.x1)/2*CBE.k,b.top+(x.y0+x.y1)/2*CBE.k];}})()"); return q
    x,y=ctr(0,0); pg.mouse.move(x,y); pg.mouse.down(); x,y=ctr(1,1); pg.mouse.move(x,y,steps=4); pg.mouse.up(); ok('Arrastar seleciona 2 × 2 células',E("CBE.sel.length")==4)
    pg.click('#cbe-merge'); ok('Mesclar: uma célula de 2 × 2',D("d.cells.length")==9 and D("d.cells.filter(c=>c.rs===2&&c.cs===2).length")==1)
    pg.click('#cbe-un'); ok('Desfazer dentro da janela',D("d.cells.length")==12); pg.click('#cbe-re'); ok('Refazer dentro da janela',D("d.cells.length")==9)
    set_('cbe-sc',3); set_('cbe-sr',2); pg.click('#cbe-split'); ok('Dividir a célula em 3 × 2',D("d.cells.length")==14)
    # redimensionar uma célula sozinha
    x,y=ctr(2,1); 
    E("()=>{CBE.d=cbdTpl('branco');CBE.sel=[CBE.d.cells[5].id];cbeDraw();}"); set_('cbe-cw',60); g=D("cbdRects(d).filter(q=>q.id===CBE.sel[0])[0]"); o=D("cbdRects(d).filter(q=>Math.abs(q.y0-20)<.01).map(q=>cbdR(q.x1-q.x0))")
    ok('Largura de uma célula sozinha: 60 mm, sem mexer nas outras linhas',abs(g['x1']-g['x0']-60)<.01 and o==[44.5]*4,o)
    set_('cbe-ch',15); g=D("cbdRects(d).filter(q=>q.id===CBE.sel[0])[0]"); ok('Altura de uma célula sozinha: 15 mm',abs(g['y1']-g['y0']-15)<.01 and D("cbdSum(d.rows)")==40)
    e=pg.locator('.cbe-edge.x').first; q=e.bounding_box(); w0=D("cbdRects(d)[0].x1"); pg.mouse.move(q['x']+3,q['y']+10); pg.mouse.down(); pg.mouse.move(q['x']-50,q['y']+10,steps=5); pg.mouse.up()
    ok('Arrastar a borda com o mouse muda só aquele trecho',D("cbdRects(d)[0].x1")<w0-5 and D("!!cbdClean(d)"),(w0,D("cbdRects(d)[0].x1")))
    n=D("d.cells.length"); E("()=>{CBE.d=cbdTpl('branco');CBE.sel=[CBE.d.cells[5].id];cbeDraw();}"); pg.click('#cbe-delc'); ok('Excluir célula: a vizinha ocupa o espaço',D("d.cells.length")==15 and D("cbdRects(d).some(q=>cbdR(q.x1-q.x0)===89)"))
    E("()=>{CBE.d=cbdTpl('branco');CBE.sel=[CBE.d.cells[5].id];cbeDraw();}"); pg.click('#cbe-rb'); ok('Nova linha abaixo',D("[d.rows.length,d.cells.length]")==[5,20]); pg.click('#cbe-rd'); E("()=>{CBE.sel=[CBE.d.cells[5].id];cbeDraw();}"); pg.click('#cbe-ca'); ok('Excluir linha e nova coluna à esquerda',D("[d.rows.length,d.cols.length,cbdR(cbdSum(d.cols))]")==[4,5,178]); E("()=>{CBE.sel=[CBE.d.cells[1].id];cbeDraw();}"); pg.click('#cbe-cd'); ok('Excluir coluna',D("d.cols.length")==4)
    # teclado
    E("()=>{CBE.d=cbdTpl('branco');CBE.sel=[CBE.d.cells[0].id];cbeDraw();document.getElementById('cbe-stage').focus();}"); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowDown'); ok('Setas mudam a célula',E("(()=>{var c=cbeCur();return [c.r,c.c];})()")==[1,1])
    pg.keyboard.press('Enter'); pg.keyboard.type('Horta <b>&</b> {escala}'); pg.fill('#cbe-lab','PROJETO'); ok('Texto e rótulo digitados vão para a célula, sem virar HTML',E("cbeCur().txt")=='Horta <b>&</b> {escala}' and E("cbeCur().lab")=='PROJETO' and E("document.querySelectorAll('#cbe-stage b').length")==0)
    ok('Aviso de texto maior que a célula',E("()=>{var c=cbeCur();c.txt='palavra '.repeat(40);cbeRedraw();var t=document.getElementById('cbe-over').textContent;c.txt='Horta';cbeRedraw();return /maior que o espaço/.test(t)&&document.getElementById('cbe-over').textContent==='';}"))
    set_('cbe-h','3,5'); pg.select_option('#cbe-al','c'); pg.wait_for_timeout(60); ok('Altura do texto e alinhamento',E("[cbeCur().h,cbeCur().al]")==[3.5,'c'])
    # ── aplicar
    pg.click('.cbe-it[data-m=academico]'); E("()=>{var c=CBE.d.cells.filter(c=>c.k==='matricula')[0];c.txt='2026001';c=CBE.d.cells.filter(c=>c.k==='desenhista')[0];c.txt='Maria {Silva}';cbeDraw();}"); pg.click('#cbe-apply'); pg.wait_for_timeout(80)
    I="""(()=>{var C=cbFind(),r=printableRect(curLayout()),b=bbox(C.ins),f={};Object.keys(C.fields).forEach(k=>f[k]=rtPlain(C.fields[k].txt));return {n:S.ents.filter(e=>e.tp==='insert').length,fr:S.ents.filter(e=>e.cbf==='frame').length,W:cbdR(b.w),H:cbdR(b.h),dx:cbdR(r.x+r.w-b.x-b.w),y:cbdR(b.y-r.y),f:f,nome:C.ins.cbd&&C.ins.cbd.nome,vy:S.ents.filter(e=>e.tp==='viewport')[0].y};})()"""
    i=E(I); ok('Acadêmico inserido no canto, 178 × 48 mm, com a viewport acima',i['n']==1 and i['fr']==1 and i['W']==178 and i['H']==48 and i['dx']==0 and i['y']==0 and i['vy']>=58,i)
    ok('Campos preenchidos (chaves no texto não se perdem)',i['f']['matricula']=='2026001' and i['f']['desenhista']=='Maria {Silva}' and i['f']['formato']=='A4' and i['f']['folha']=='01/01' and ':' in i['f']['escala'],i['f'])
    ok('Textos dentro das células',E("""(()=>{var C=cbFind(),d=C.ins.cbd,H=cbdSum(d.rows);return cbdRects(d).every(r=>{var e=C.fields[r.k||r.id];if(!e)return true;var b=bbox(e),x=C.ins.x,y=C.ins.y;return b.x>=x+r.x0-.1&&b.x+b.w<=x+r.x1+.1&&b.y>=y+H-r.y1-.1&&b.y+b.h<=y+H-r.y0+.1;});})()"""))
    # edição no papel volta para a janela; escala automática
    E("()=>{cbFind().fields.titulo.txt='PLANTA DA HORTA';}"); E("layoutScaleChange('0.02')"); i=E(I); ok('Escala do carimbo acompanha a viewport (1:50)',i['f']['escala']=='1:50',i['f']['escala'])
    k0=E("curViewport().k"); pg.click('#lc-carimbo'); ok('O texto escrito no papel aparece na janela e a escala continua automática',D("d.cells.filter(c=>c.k==='titulo')[0].txt")=='PLANTA DA HORTA' and D("d.cells.filter(c=>c.k==='escala')[0].txt")=='{escala}')
    pg.click('.cbe-it[data-m=topografico]'); pg.click('#cbe-apply'); pg.wait_for_timeout(60); i=E(I); ok('Trocar de modelo mantém o título e a escala da viewport',i['f']['titulo']=='PLANTA DA HORTA' and i['nome']=='Topográfico' and E("curViewport().k")==k0 and i['n']==1 and i['fr']==1,i['nome'])
    E("undo()"); i=E(I); ok('Desfazer volta ao carimbo anterior, com as linhas',i['nome']=='Acadêmico' and i['H']==48,i['nome']); E("redo()"); i=E(I); ok('Refazer',i['nome']=='Topográfico' and i['H']==66)
    ok('Blocos sem uso não se acumulam',E("Object.keys(S.blocks).filter(k=>/^CARIMBO_T_/.test(k)).length")<=2)
    E("cbFind().fields.escala.txt='s/ escala'"); E("layoutScaleChange('0.01')"); ok('Texto escrito à mão no lugar da escala é respeitado',E("cbFind().fields.escala.txt")=='s/ escala')
    # folha e largura
    E("()=>{document.getElementById('lc-paper').value='A4';document.getElementById('lc-orient').value='port';layoutApply();}"); i=E(I); ok('A4 retrato: ocupa os 180 mm úteis e mantém os textos',i['W']==180 and i['dx']==0 and i['f']['titulo']=='PLANTA DA HORTA' and i['n']==1,i)
    E("()=>{document.getElementById('lc-paper').value='A3';document.getElementById('lc-orient').value='land';layoutApply();}"); i=E(I); ok('A3 paisagem: 178 mm, formato atualizado',i['W']==178 and i['f']['formato']=='A3',i)
    pg.click('#lc-carimbo'); pg.select_option('#cbe-larg','fixa'); pg.wait_for_timeout(60); set_('cbe-w','120'); pg.select_option('#cbe-pos','esq'); pg.wait_for_timeout(60); pg.click('#cbe-apply'); i=E(I); ok('Largura fixa de 120 mm no canto esquerdo',i['W']==120 and E("cbFind().ins.x===printableRect(curLayout()).x"),i['W'])
    pg.click('#lc-carimbo'); set_('cbe-w','900'); ok('Largura maior que a folha é recusada com aviso','largura útil' in pg.locator('#cbe-msg').text_content() and D("cbdR(cbdSum(d.cols))")==120); pg.select_option('#cbe-larg','total'); pg.wait_for_timeout(60); pg.click('#cbe-apply'); i=E(I); ok('Toda a largura útil da A3 (390 mm)',i['W']==390)
    # salvar e abrir; duplo clique
    E("switchSpace('model')"); doc=E("JSON.stringify(buildDoc())"); f=os.path.join(HERE,'_cm.json'); open(f,'w',encoding='utf8').write(doc); pg.set_input_files('#fileInput',f); pg.wait_for_timeout(300); os.remove(f); E("switchSpace('layout')"); pg.wait_for_timeout(80); i=E(I); ok('Salvar e abrir (.json): carimbo e definição mantidos',i['nome']=='Topográfico' and i['W']==390 and i['f']['titulo']=='PLANTA DA HORTA',i['nome'])
    E("()=>{if(S.mspace)S.mspace=null;paperFit();renderAll();}"); q=E("(()=>{var C=cbFind(),d=C.ins.cbd,r=cbdRects(d).filter(r=>r.k==='imovel')[0],w=S.wrap.getBoundingClientRect(),s=w2s(C.ins.x+(r.x0+r.x1)/2,C.ins.y+cbdSum(d.rows)-(r.y0+r.y1)/2);return [w.left+s.x,w.top+s.y];})()"); pg.mouse.dblclick(q[0],q[1]); pg.wait_for_timeout(100)
    ok('Duplo clique numa célula vazia abre o editor nela',pg.locator('#ov-carimbo').is_visible() and E("cbeCur()&&cbeCur().k")=='imovel' and E("document.activeElement.id")=='cbe-txt')
    # modelos do usuário
    pg.fill('#cbe-name','Meu carimbo UFT'); pg.click('#cbe-save'); ok('Salvar em Meus modelos',E("cbdUser().map(d=>d.nome)")==['Meu carimbo UFT'] and pg.locator('.cbe-it[data-m="u:Meu carimbo UFT"]').count()==1)
    with pg.expect_download() as dl: pg.click('#cbe-exp')
    f=os.path.join(HERE,'_cm2.json'); dl.value.save_as(f); ok('Exportar gera arquivo de modelo',dl.value.suggested_filename=='carimbo-meu-carimbo-uft.json' and json.load(open(f,encoding='utf8'))['tipo']=='educad-carimbos',dl.value.suggested_filename)
    pg.set_input_files('#cbe-file',f); pg.wait_for_timeout(150); os.remove(f); ok('Importar em outro computador (nome repetido ganha número)',E("cbdUser().map(d=>d.nome)")==['Meu carimbo UFT','Meu carimbo UFT (2)'])
    bad=E("""()=>['x','{}','{"modelos":[{"cols":[10],"rows":[10],"cells":[]}]}','{"modelos":[{"cols":[10,10],"rows":[10],"cells":[{"r":0,"c":0,"cs":2},{"r":0,"c":1}]}]}','{"modelos":[{"cols":["a"],"rows":[1],"cells":[{}]}]}'].map(cbeImportText)"""); ok('Arquivos inválidos são recusados',bad==[0]*5 and E("cbdUser().length")==2,bad)
    pg.keyboard.press('Escape') ; E("cbeClose(true)")
    # dois layouts e DXF/PDF
    E("()=>{S.layouts.push(Object.assign(JSON.parse(JSON.stringify(layoutsForSave()[0])),{id:'LX',name:'Layout2',undos:[],redos:[],view:null,_init:true}));switchSpace('LX');}"); pg.wait_for_timeout(60); ok('Segundo layout: folha 02/02',E("cbFind().fields.folha.txt")=='02/02'); E("switchSpace('model')")
    import ezdxf
    f=os.path.join(HERE,'_cm.dxf'); open(f,'wb').write(bytes(E("Array.from(cp1252Encode(buildDXF2000({})))"))); d=ezdxf.readfile(f); os.remove(f); au=d.audit(); ps=[d.layouts.get(n) for n in d.layouts.names() if n!='Model']
    ok('DXF válido, com o carimbo e os textos nos dois layouts',not au.errors and len(ps)==2 and all(any(e.dxf.name.startswith('CARIMBO_T_') for e in l.query('INSERT')) and any('PLANTA DA HORTA' in e.text for e in l.query('MTEXT')) for l in ps),[l.name for l in ps]); ok('DXF: folha 01/02 no primeiro layout',any(e.text=='01/02' for l in ps for e in l.query('MTEXT')))
    E("switchSpace('layout')"); ok('PDF da folha com o carimbo',E("""()=>{var g=null,d=downloadBlob;downloadBlob=function(c){g=c;};try{expPDF(false);}catch(e){return String(e);}finally{downloadBlob=d;}return !!g;}""") is True)
    # comando CARIMBO: padrão intacto
    q=b.new_context(viewport={'width':1366,'height':768}).new_page(); q.on('pageerror',lambda e:errs.append(str(e))); q.on('dialog',lambda d:d.accept()); q.goto('file://'+path); q.wait_for_timeout(400); q.evaluate("()=>{document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'));addE({tp:'rect',x:0,y:0,w:100,h:60});switchSpace('layout');titleBlockInsert();}")
    ok('Comando CARIMBO continua inserindo o ABNT padrão',q.evaluate("[cbFind().ins.name,!!cbFind().ins.cbd,Object.keys(cbFind().fields).length]")==['CARIMBO_ABNT_178',False,8])
    q.evaluate("()=>{cbFind().fields.titulo.txt='CORTE AA';cbeOpen();}"); q.click('#cbe-apply'); q.wait_for_timeout(60); ok('Carimbo antigo aberto no editor vira editável, com os textos',q.evaluate("[!!cbFind().ins.cbd,cbFind().fields.titulo.txt,S.ents.filter(e=>e.tp==='insert').length]")==[True,'CORTE AA',1])
    ok('Sem erros JavaScript',not errs,errs)
    b.close()
fails=[n for n,c in R if not c]; print(f'\n{len(R)-len(fails)}/{len(R)} testes OK'); sys.exit(1 if fails else 0)
