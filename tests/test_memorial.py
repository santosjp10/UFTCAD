# Memorial descritivo v8.20: texto do perímetro a partir dos vértices da planta topográfica
# (sentido, vértice inicial, confrontantes, RTF/TXT, folhas A4 no layout, gravação no desenho).
# Uso: pip install playwright && playwright install chromium && python tests/test_memorial.py
import sys, os, json, re
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
path=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(ROOT,'index.html')); R=[]
def ok(n,c,i=''):
    R.append((n,bool(c))); print(('PASS ' if c else 'FAIL ')+n+('  '+str(i) if i!='' else ''))
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+path); pg.wait_for_timeout(600); E=pg.evaluate
    E("()=>{var o=document.getElementById('ov-recover'); if(o) o.classList.remove('show');}")
    E("tplCreate('topografico')")
    ok('Botão Memorial na aba Educacional › Topografia',E("!!document.getElementById('rb-memorial')&&document.getElementById('rb-memorial').closest('.rg').textContent.indexOf('Topografia')>=0"))
    E("cmdSubmit('MEMORIAL')")
    ok('Sem planta: MEMORIAL avisa e abre a janela PLANTA',E("document.getElementById('ov-planta').classList.contains('show')") and not E("document.getElementById('ov-memorial').classList.contains('show')"))
    E("()=>{document.getElementById('pl-txt').value=PL_EX[0][1];plRefresh();}")
    ok('Botão 📝 Memorial na janela PLANTA',E("!!document.getElementById('pl-memo')"))
    E("document.getElementById('pl-memo').click()")
    ok('Abre a janela do memorial',E("document.getElementById('ov-memorial').classList.contains('show')"))
    T=E("document.getElementById('md-txt').value")
    ok('Título, área, perímetro e sistema',T.startswith('MEMORIAL DESCRITIVO') and 'Área: 57.650,42 m² (5,7650 ha)' in T and 'Perímetro: 1.290,07 m' in T and 'fuso 22 Sul, Meridiano Central 51° WGr, datum SIRGAS 2000' in T)
    ok('Começa no vértice P1 com coordenadas N e E',"Inicia-se a descrição deste perímetro no vértice P1, de coordenadas N 8.700.665,049 m e E 712.531,139 m;" in T)
    ok('Sentido horário por padrão (P1 → P30 → P29 …)',"até o vértice P30," in T and T.index('P30,')<T.index('P29,'))
    ok('Azimute e distância de cada lado',"com azimute de 81°01'39\" e distância de 0,90 m, até o vértice P30" in T)
    ok('Fecha no vértice inicial',"até o vértice P1, ponto inicial da descrição deste perímetro." in T)
    ok('Os 30 lados descritos',T.count('com azimute de')==30)
    ok('Fecho com SGB, UTM e método GNSS',"georreferenciadas ao Sistema Geodésico Brasileiro" in T and "calculados no plano de projeção UTM" in T and 'método RTK' in T)
    ok('Aviso do vértice duplicado na janela',E("document.getElementById('md-warn').textContent.indexOf('P30–P1')>=0"))
    # sentido do levantamento e vértice inicial
    E("()=>{document.getElementById('md-sent').value='lev';document.getElementById('md-sent').dispatchEvent(new Event('change'));}")
    T2=E("document.getElementById('md-txt').value")
    ok('Sentido do levantamento: P1 → P2 com o azimute do quadro',"com azimute de 170°18'28\" e distância de 85,83 m, até o vértice P2" in T2)
    E("()=>{var s=document.getElementById('md-ini');s.value='P4';s.dispatchEvent(new Event('change'));}")
    T3=E("document.getElementById('md-txt').value")
    ok('Vértice inicial escolhido (P4)',"no vértice P4, de coordenadas" in T3 and "até o vértice P4, ponto inicial" in T3)
    ok('Tabela de confrontantes acompanha a ordem',E("document.querySelector('#md-conf .md-row span').textContent")=='P4 → P5')
    # confrontantes
    E("()=>{var i=document.querySelectorAll('#md-conf input');i[0].value='Rodovia BR-242';i[1].value='Rodovia BR-242';i[2].value='João da Silva';mdRefresh(false);}")
    T4=E("document.getElementById('md-txt').value")
    ok('Confrontante no texto',"segue confrontando com Rodovia BR-242, com azimute" in T4 and "segue confrontando com João da Silva" in T4)
    ok('Lados seguidos com o mesmo confrontante são agrupados',"segue confrontando com o mesmo confrontante" in T4)
    # identificação e assinatura
    E("()=>{['imovel','prop','mun','matr','local','resp','reg'].forEach((k,i)=>document.getElementById('md-'+k).value=['Talhão A','UFT','Gurupi/TO','Mat. 1234 – CRI de Gurupi','Gurupi/TO','Eng. Agr. Fulano','CREA-TO 0000/D'][i]);mdRefresh(false);}")
    T5=E("document.getElementById('md-txt').value")
    ok('Identificação do imóvel',all(x in T5 for x in ['Imóvel: Talhão A','Proprietário(a): UFT','Município/UF: Gurupi/TO','Matrícula / Cartório: Mat. 1234']))
    ok('Local, data e assinatura',"Gurupi/TO, " in T5 and T5.rstrip().endswith('Eng. Agr. Fulano\nCREA-TO 0000/D'))
    # RTF e TXT
    rtf=E("mdRTF(document.getElementById('md-txt').value)")
    ok('RTF válido com acentos em \\u e título em negrito',rtf.startswith('{\\rtf1') and rtf.rstrip().endswith('}') and '\\u205?' in rtf and '\\qc\\b\\fs28 MEMORIAL DESCRITIVO' in rtf and '\\qj' in rtf)
    with pg.expect_download() as dl: E("document.getElementById('md-rtf').click()")
    ok('Baixa memorial-descritivo-talhao-a.rtf',dl.value.suggested_filename=='memorial-descritivo-talhao-a.rtf')
    with pg.expect_download() as dl2: E("document.getElementById('md-txtb').click()")
    t=open(dl2.value.path(),encoding='utf-8-sig').read()
    ok('TXT UTF-8 com o texto editado',dl2.value.suggested_filename.endswith('.txt') and 'Talhão A' in t)
    # edição manual
    E("()=>{var a=document.getElementById('md-txt');a.value=a.value.replace('MEMORIAL DESCRITIVO','MEMORIAL DESCRITIVO – REVISÃO 1');}")
    # folha no layout
    E("document.getElementById('md-lay').click()")
    L=E("plLayouts().filter(l=>l.memorial).map(l=>[l.name,l.fmt,l.paper.w,l.paper.h])")
    ok('Folhas A4 retrato "Memorial descritivo" no layout',len(L)>=1 and L[0][0]=='Memorial descritivo' and L[0][1]=='A4' and L[0][2]==210,L)
    ok('A folha usa o texto editado',E("curLayout().ents.some(e=>e.tp==='mtext'&&e.txt.indexOf('REVISÃO 1')>=0)"))
    ok('Numeração das páginas',E(f"curLayout().ents.some(e=>e.txt==='Página 1 de {len(L)}')"))
    ok('Nenhuma linha sai da área útil',E("(()=>{var bad=0;plLayouts().filter(l=>l.memorial).forEach(l=>{var R=printableRect(l);l.ents.forEach(e=>{if(e.tp==='mtext'&&e.att===7&&e.x+plTW(e.txt,e.h)>R.x+R.w+0.5)bad++;if(e.tp==='mtext'&&e.y<R.y)bad++;});});return bad})()")==0)
    pdf=E("(()=>{var b=buildPDF(plLayouts());var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return (s.match(/\\/Type \\/Page /g)||[]).length})()")
    ok('PDF das folhas da planta inclui o memorial',pdf==len(L),pdf)
    # gravação
    d=E("JSON.stringify(buildDoc())"); E(f"applyDoc(JSON.parse({json.dumps(d)}),'t')")
    ok('Salvar/abrir preserva campos, confrontantes e folhas do memorial',E("S.planta.memo.imovel")=='Talhão A' and E("Object.keys(S.planta.memo.conf).length")==3 and E("plLayouts().filter(l=>l.memorial).length")==len(L))
    PLD=E("PL.D=null")
    E("mdOpen()")
    ok('Reabre o memorial a partir do desenho gravado (sem a janela PLANTA)',E("document.getElementById('md-imovel').value")=='Talhão A' and E("document.getElementById('md-ini').value")=='P4' and 'João da Silva' in E("document.getElementById('md-txt').value"))
    E("closeOv('ov-memorial')")
    E("()=>{plOpen();plGenerate();}")
    ok('Gerar a planta mantém o memorial',E("plLayouts().filter(l=>l.memorial).length")==len(L) and E("S.planta.memo&&S.planta.memo.imovel")=='Talhão A')
    pdf2=E("(()=>{var b=buildPDF(plLayouts());var s='';for(var i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return (s.match(/\\/Type \\/Page /g)||[]).length})()")
    ok('PDF reúne planta + memorial',pdf2==1+len(L),pdf2)
    # altitude
    E("()=>{plOpen();document.getElementById('pl-txt').value=PL_EX[1][1];plRefresh();document.getElementById('pl-memo').click();}")
    T6=E("document.getElementById('md-txt').value")
    ok('Com altitude: "e altitude de … m"',"e altitude de 287,40 m" in T6)
    E("()=>{var c=document.getElementById('md-alt');c.checked=false;c.dispatchEvent(new Event('change'));}")
    ok('Altitudes podem ser omitidas',"altitude de" not in E("document.getElementById('md-txt').value"))
    ok('Formato GMS ao segundo',E("[mdGMS(170.30786),mdGMS(359.99999),mdGMS(7.5)]")==["170°18'28\"","0°00'00\"","7°30'00\""],E("[mdGMS(170.30786),mdGMS(359.99999),mdGMS(7.5)]"))
    ok('Sem erros de JavaScript',not errs,errs)
    b.close()
n=sum(1 for _,c in R if c); print(f'\n{n}/{len(R)} testes OK'); sys.exit(0 if n==len(R) else 1)
