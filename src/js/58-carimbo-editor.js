
/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.36 — JANELA "MODELOS DE CARIMBO" (comando CARIMBOEDIT)
   Galeria à esquerda, carimbo em escala no centro (SVG) e propriedades da
   célula embaixo. O motor (células, modelos, inserção) está no módulo 57.
   ═══════════════════════════════════════════════════════════════════ */
var CBE={d:null,sel:[],un:[],re:[],k:4,drag:null,mark:null};
function cbeEl(id){ return document.getElementById(id); }
function cbeMsg(t,err){ var m=cbeEl('cbe-msg'); m.textContent=t||''; m.className=err?'er':''; }
function cbePush(){ CBE.un.push(JSON.stringify(CBE.d)); if(CBE.un.length>80) CBE.un.shift(); CBE.re=[]; }
function cbeWidth(){ return cbdWidth(CBE.d,printableRect(curLayout())); }
function cbeDo(r){ // aplica o resultado de uma operação
  if(!r||r.err){ if(r&&r.err!=='borda') cbeMsg(r.err,true); return false; }
  if(CBE.d.larg!=='fixa'||r.d.larg!=='fixa') cbdScaleTo(r.d,cbdWidth(r.d,printableRect(curLayout())));
  var same=JSON.stringify(r.d)===JSON.stringify(CBE.d); if(same&&!r.sel) return true; // nada mudou: não redesenha
  if(!same) cbePush(); CBE.d=r.d; if(r.sel) CBE.sel=r.sel; CBE.sel=CBE.sel.filter(function(i){return cbdCell(CBE.d,i);}); cbeMsg(''); cbeDraw(); return true; }
function cbeHist(a,b){ if(!a.length) return; b.push(JSON.stringify(CBE.d)); CBE.d=JSON.parse(a.pop()); CBE.sel=CBE.sel.filter(function(i){return cbdCell(CBE.d,i);}); cbeMsg(''); cbeDraw(); }
function cbeCur(){ return CBE.sel.length?cbdCell(CBE.d,CBE.sel[0]):null; }

// ── desenho em SVG (editor e miniaturas) ────────────────────────────────────
function cbeSvg(d,k,opt){
  opt=opt||{}; var W=cbdSum(d.cols),H=cbdSum(d.rows),NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg'); s.setAttribute('width',W*k); s.setAttribute('height',H*k); s.setAttribute('viewBox','0 0 '+W+' '+H);
  function el(n,a,t){ var e=document.createElementNS(NS,n); Object.keys(a).forEach(function(q){ e.setAttribute(q,a[q]); }); if(t!==undefined) e.textContent=t; s.appendChild(e); return e; }
  el('rect',{x:0,y:0,width:W,height:H,fill:'#ffffff'}); var over=0;
  cbdRects(d).forEach(function(r){
    var src=r.raw?rtPlain(r.raw):cbdResolve(r.txt,d),bad=!opt.mini&&cbdOver(r,H,r.raw||rtEsc(src)),on=(opt.sel||[]).indexOf(r.id)>=0; if(bad) over++;
    if(on||bad) el('rect',{x:r.x0,y:r.y0,width:r.x1-r.x0,height:r.y1-r.y0,fill:on?'#cfe6fb':'#fdeccb'});
    if(r.lab&&!opt.mini) el('text',{x:r.x0+1,y:r.y0+1+CBD_LAB,'font-size':CBD_LAB*1.38,fill:'#5b6b85','font-family':'Arial, sans-serif'},r.lab);
    if(src.trim()){ var e=cbdText(r,H,r.raw||rtEsc(src)); if(r.font) e.font=r.font; var Lo=mtLayout(e); Lo.lines.forEach(function(l){ el('text',{x:e.x,y:H-(e.y+l.ly),'font-size':r.h*1.38,fill:'#14202e','font-family':'Arial, sans-serif','text-anchor':({left:'start',center:'middle',right:'end'})[l.align]},l.txt); }); } });
  cbdLines(d).forEach(function(l){ el('line',{x1:l[0],y1:l[1],x2:l[2],y2:l[3],stroke:'#14202e','stroke-width':opt.mini?.6:.25}); });
  el('rect',{x:0,y:0,width:W,height:H,fill:'none',stroke:'#14202e','stroke-width':opt.mini?1.2:.6});
  s._over=over; return s; }

function cbeDraw(){
  var d=CBE.d,W=cbdSum(d.cols),H=cbdSum(d.rows),st=cbeEl('cbe-stage'),av=Math.max(260,st.clientWidth-74),k=CBE.k=Math.min(6,av/W); 
  var ae=document.activeElement,fi=ae&&ae.dataset&&ae.dataset.rl; st.textContent='';
  var top=document.createElement('div'); top.className='cbe-top'; var left=document.createElement('div'); left.className='cbe-left'; var box=document.createElement('div'); box.className='cbe-box';
  function ruler(host,ax,a){ a.forEach(function(v,i){ var q=document.createElement('div'); q.style[ax==='x'?'width':'height']=v*k+'px'; if(v*k>=(ax==='x'?30:15)){ var n=document.createElement('input'); n.type='text'; n.inputMode='decimal'; n.dataset.rl=ax+i; n.value=String(cbdR(v)).replace('.',','); n.title=(ax==='x'?'Largura da coluna ':'Altura da linha ')+(i+1)+' (mm)'; n.setAttribute('aria-label',n.title);
      n.addEventListener('change',function(){ var x=parseFloat(n.value.replace(',','.')); setTimeout(function(){ if(!cbeDo(cbdLine(CBE.d,ax,i,x))) n.value=String(cbdR(v)).replace('.',','); },0); }); /* depois da troca de foco: o redesenho recria os campos */ q.appendChild(n); } else q.title=(ax==='x'?'Coluna ':'Linha ')+(i+1)+': '+gNum(cbdR(v))+' mm'; host.appendChild(q); }); }
  ruler(top,'x',d.cols); ruler(left,'y',d.rows);
  var svg=cbeSvg(d,k,{sel:CBE.sel}); box.appendChild(svg);
  // bordas arrastáveis: cada trecho muda só as células que o dividem
  cbdRects(d).forEach(function(r){ function h(ax){ var b=document.createElement('div'); b.className='cbe-edge '+ax; b.dataset.id=r.id; b.dataset.ax=ax; b.title='Arraste para redimensionar só estas células'; b.style.cssText=ax==='x'?'left:'+(r.x1*k-3)+'px;top:'+(r.y0*k+3)+'px;height:'+Math.max(2,(r.y1-r.y0)*k-6)+'px':'top:'+(r.y1*k-3)+'px;left:'+(r.x0*k+3)+'px;width:'+Math.max(2,(r.x1-r.x0)*k-6)+'px'; box.appendChild(b); }
    if(r.x1<W-0.03) h('x'); if(r.y1<H-0.03) h('y'); });
  st.appendChild(top); st.appendChild(left); st.appendChild(box);
  if(fi){ var nf=st.querySelector('input[data-rl="'+fi+'"]'); if(nf){ nf.focus(); nf.select(); } }
  cbeEl('cbe-nr').value=d.rows.length; cbeEl('cbe-nc').value=d.cols.length; cbeEl('cbe-larg').value=d.larg; cbeEl('cbe-pos').value=d.pos; var wf=cbeEl('cbe-w'); wf.value=String(cbdR(W)).replace('.',','); wf.disabled=d.larg!=='fixa';
  cbeEl('cbe-size').textContent=gNum(cbdR(W))+' × '+gNum(cbdR(H))+' mm · '+d.cells.length+' células';
  cbeEl('cbe-un').disabled=!CBE.un.length; cbeEl('cbe-re').disabled=!CBE.re.length;
  cbeWarn(svg._over); cbeProps(); }
function cbeWarn(n){ var w=cbeEl('cbe-over'); w.textContent=n?'⚠ '+n+(n>1?' células têm':' célula tem')+' texto maior que o espaço (em laranja).':''; }
function cbeRedraw(){ var b=document.querySelector('#cbe-stage .cbe-box'),o=b.querySelector('svg'),n=cbeSvg(CBE.d,CBE.k,{sel:CBE.sel}); b.replaceChild(n,o); cbeWarn(n._over); }
function cbeProps(){
  var c=cbeCur(),n=CBE.sel.length,p=cbeEl('cbe-props'); p.querySelectorAll('input,select,textarea,button').forEach(function(x){ x.disabled=!c; }); ['cbe-lab','cbe-txt','cbe-tok','cbe-cw','cbe-ch'].forEach(function(i){ cbeEl(i).disabled=n!==1; });
  ['cbe-merge'].forEach(function(i){ cbeEl(i).disabled=n<2; }); ['cbe-split','cbe-delc','cbe-ra','cbe-rb','cbe-ca','cbe-cb'].forEach(function(i){ cbeEl(i).disabled=n!==1; }); ['cbe-rd','cbe-cd','cbe-clear'].forEach(function(i){ cbeEl(i).disabled=!n; });
  cbeEl('cbe-which').textContent=!c?'Clique numa célula do carimbo para editá-la.':n>1?n+' células selecionadas: altura do texto e alinhamento valem para todas.':'Célula: linha '+(c.r+1)+(c.rs>1?'–'+(c.r+c.rs):'')+', coluna '+(c.c+1)+(c.cs>1?'–'+(c.c+c.cs):'');
  var one=n===1; cbeEl('cbe-lab').value=one?c.lab:''; cbeEl('cbe-txt').value=one?c.txt:''; cbeEl('cbe-h').value=c?String(c.h).replace('.',','):''; cbeEl('cbe-al').value=c?c.al:'l'; cbeEl('cbe-va').value=c?c.va:'m';
  var r=one?cbdRects(CBE.d).filter(function(q){return q.id===c.id;})[0]:null; cbeEl('cbe-cw').value=r?String(cbdR(r.x1-r.x0)).replace('.',','):''; cbeEl('cbe-ch').value=r?String(cbdR(r.y1-r.y0)).replace('.',','):''; }

// ── galeria ─────────────────────────────────────────────────────────────────
function cbeGallery(){
  var g=cbeEl('cbe-gal'); g.textContent=''; function head(t){ var h=document.createElement('div'); h.className='cbe-gh'; h.textContent=t; g.appendChild(h); }
  function item(d,nome,uso,id,del){ var b=document.createElement('button'); b.type='button'; b.className='cbe-it'; b.dataset.m=id; b.title=uso||nome; b.setAttribute('aria-pressed',String(CBE.mark===id)); var s=cbeSvg(d,150/cbdSum(d.cols),{mini:true}),t=document.createElement('span'); t.textContent=nome; b.appendChild(s); b.appendChild(t);
    b.addEventListener('click',function(){ cbeUse(d,id); }); var w=document.createElement('div'); w.className='cbe-iw'; w.appendChild(b); if(del){ var x=document.createElement('button'); x.type='button'; x.className='cbe-x'; x.textContent='×'; x.title='Excluir o modelo "'+nome+'"'; x.addEventListener('click',del); w.appendChild(x); } g.appendChild(w); }
  head('Modelos prontos'); CBD_TPL.forEach(function(T){ item(cbdTpl(T.id),T.nome,T.uso,T.id); });
  var U=cbdUser(); head('Meus modelos'); if(!U.length){ var n=document.createElement('div'); n.className='cbe-none'; n.textContent='Nenhum ainda. Monte um carimbo e use Salvar modelo.'; g.appendChild(n); }
  U.forEach(function(d,i){ item(d,d.nome,'Modelo salvo neste navegador','u:'+d.nome,function(){ if(!confirm('Excluir o modelo "'+d.nome+'" deste navegador?')) return; var a=cbdUser(); a.splice(i,1); cbdUserSet(a); cbeGallery(); }); }); }
function cbeUse(d,id){ var n=cbdCarry(CBE.d,cbdCopy(d)); if(CBE.d) cbePush(); CBE.d=n; CBE.sel=[]; CBE.mark=id; cbeEl('cbe-name').value=n.nome; cbdScaleTo(n,cbeWidth()); cbeMsg(''); cbeDraw(); document.querySelectorAll('#cbe-gal .cbe-it').forEach(function(b){ b.setAttribute('aria-pressed',String(b.dataset.m===id)); }); }

// ── abrir, aplicar, modelos ─────────────────────────────────────────────────
function cbeOpen(cellKey){
  if(S.space==='model'){ switchSpace('layout'); } if(S.tool!=='select') setTool('select'); if(S.mspace) S.mspace=null;
  var C=cbFind(S.ents),d=null; CBE.un=[]; CBE.re=[]; CBE.sel=[]; CBE.mark=null;
  if(C&&C.ins.cbd) d=cbdSync(C);
  if(!d){ d=cbdTpl('abnt'); CBE.mark='abnt'; if(C) d.cells.forEach(function(c){ var e=C.fields[c.k]; if(!e) return; var t=rtPlain(e.txt); if(t!==(CBD_DEF[c.k]||'')&&!(c.k==='escala'&&t===cbdResolve('{escala}',d))&&!(c.k==='folha'&&t==='01/01')) c.txt=t; if(e.font) c.font=e.font; }); }
  CBE.d=d; cbdScaleTo(d,cbeWidth()); cbeEl('cbe-apply').textContent=C?'Aplicar ao layout':'Inserir no layout'; cbeEl('cbe-name').value=d.nome||'';
  cbeEl('ov-carimbo').classList.add('show'); cbeMsg(''); cbeGallery();
  if(cellKey){ var q=d.cells.filter(function(c){ return c.id===cellKey||c.k===cellKey; })[0]; if(q) CBE.sel=[q.id]; }
  cbeDraw(); if(cellKey) cbeEl('cbe-txt').focus(); }
function cbeClose(force){ if(!force&&CBE.un.length&&!confirm('Fechar sem aplicar as mudanças feitas no carimbo?')) return; closeOv('ov-carimbo'); }
function cbeApply(){ CBE.d.nome=(cbeEl('cbe-name').value||'').trim().slice(0,40)||'Carimbo'; var had=!!cbFind(S.ents),r=printableRect(curLayout()); if(cbdSum(CBE.d.rows)>r.h-20){ cbeMsg('O carimbo está alto demais para esta folha: no máximo '+gNum(cbdR(r.h-20))+' mm.',true); return; }
  if(cbdInsert(CBE.d,{keepVp:had})) cbeClose(true); }
function cbeSave(){ var nm=(cbeEl('cbe-name').value||'').trim().slice(0,40); if(!nm){ cbeMsg('Dê um nome ao modelo.',true); cbeEl('cbe-name').focus(); return; } var d=cbdCopy(CBE.d); d.nome=nm; delete d.data; var U=cbdUser(),i=-1; U.forEach(function(u,n){ if(u.nome.toLowerCase()===nm.toLowerCase()) i=n; });
  if(i>=0){ if(!confirm('Já existe um modelo "'+nm+'". Substituir?')) return; U[i]=d; } else U.push(d); if(!cbdUserSet(U)){ cbeMsg('Não foi possível guardar neste navegador (espaço cheio ou bloqueado).',true); return; } CBE.d.nome=nm; CBE.mark='u:'+nm; cbeGallery(); cbeMsg('Modelo "'+nm+'" salvo neste navegador. Use Exportar para levá-lo a outros computadores.'); }
function cbeExport(){ var d=cbdCopy(CBE.d); d.nome=(cbeEl('cbe-name').value||'').trim().slice(0,40)||'Carimbo'; delete d.data; downloadBlob(JSON.stringify({tipo:'educad-carimbos',v:1,modelos:[d]},null,1),'application/json','carimbo-'+(d.nome.normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'modelo')+'.json'); }
function cbeImportText(t){ var o; try{ o=JSON.parse(t); }catch(e){ cbeMsg('O arquivo não é um modelo de carimbo.',true); return 0; } var a=(o&&Array.isArray(o.modelos)?o.modelos:[o]).slice(0,50).map(cbdClean).filter(Boolean); if(!a.length){ cbeMsg('O arquivo não contém um modelo de carimbo válido.',true); return 0; }
  var U=cbdUser(); a.forEach(function(d){ delete d.data; var b=d.nome,n=2; while(U.some(function(u){return u.nome.toLowerCase()===d.nome.toLowerCase();})) d.nome=b.slice(0,34)+' ('+(n++)+')'; U.push(d); }); if(!cbdUserSet(U)){ cbeMsg('Não foi possível guardar neste navegador.',true); return 0; }
  cbeGallery(); cbeUse(a[0],'u:'+a[0].nome); cbeEl('cbe-name').value=a[0].nome; cbeMsg(a.length+(a.length>1?' modelos importados.':' modelo importado.')); return a.length; }

window.addEventListener('load',function(){
  var ov=document.createElement('div'); ov.className='ov'; ov.id='ov-carimbo';
  function b(id,t,tip,p){ return '<button type="button" class="btn '+(p?'p':'s')+'" id="'+id+'" title="'+tip+'">'+t+'</button>'; }
  ov.innerHTML='<div class="modal cbe" role="dialog" aria-labelledby="cbe-tt"><h3 id="cbe-tt">Modelos e edição do carimbo</h3><div class="cbe-main"><div id="cbe-gal" aria-label="Modelos de carimbo"></div><div class="cbe-ed">'+
   '<div class="cbe-bar"><label>Linhas <input type="number" id="cbe-nr" min="1" max="60"></label><label>Colunas <input type="number" id="cbe-nc" min="1" max="60"></label>'+
   '<label>Largura <select id="cbe-larg"><option value="abnt">Automática (178 mm ou folha)</option><option value="total">Toda a largura útil</option><option value="fixa">Fixa</option></select></label><label><input type="text" inputmode="decimal" id="cbe-w" aria-label="Largura total em mm"> mm</label>'+
   '<label>Posição <select id="cbe-pos"><option value="dir">Inferior direita</option><option value="esq">Inferior esquerda</option></select></label><span id="cbe-size"></span></div>'+
   '<div class="cbe-bar cbe-ops">'+b('cbe-un','↶','Desfazer (Ctrl+Z)')+b('cbe-re','↷','Refazer (Ctrl+Y)')+'<i></i>'+b('cbe-ra','+ Linha acima','Nova linha acima da célula')+b('cbe-rb','+ Linha abaixo','Nova linha abaixo da célula')+b('cbe-rd','− Linha','Excluir a linha da célula selecionada')+'<i></i>'+b('cbe-ca','+ Coluna à esq.','Nova coluna à esquerda da célula')+b('cbe-cb','+ Coluna à dir.','Nova coluna à direita da célula')+b('cbe-cd','− Coluna','Excluir a coluna da célula selecionada')+
   '<i></i>'+b('cbe-merge','Mesclar','Juntar as células selecionadas (arraste ou Shift+clique)')+b('cbe-split','Dividir','Dividir a célula no número de colunas e linhas ao lado')+'<input type="number" id="cbe-sc" min="1" max="12" value="2" title="Colunas da divisão" aria-label="Colunas da divisão"><span>×</span><input type="number" id="cbe-sr" min="1" max="12" value="1" title="Linhas da divisão" aria-label="Linhas da divisão">'+b('cbe-delc','Excluir célula','As células vizinhas ocupam o espaço')+b('cbe-clear','Limpar','Apagar o rótulo e o texto das células (Delete apaga só o texto)')+'</div>'+
   '<div id="cbe-stage" tabindex="0" aria-label="Carimbo: clique numa célula; setas mudam a célula"></div><div id="cbe-over"></div>'+
   '<div id="cbe-props"><div id="cbe-which"></div><div class="cbe-row"><label class="g2">Rótulo<input type="text" id="cbe-lab" maxlength="80"></label><label class="g3">Texto<textarea id="cbe-txt" rows="2" maxlength="600"></textarea></label><label class="g2">Inserir campo automático<select id="cbe-tok"><option value="">escolha…</option></select></label></div>'+
   '<div class="cbe-row"><label>Altura do texto (mm)<input type="text" inputmode="decimal" id="cbe-h"></label><label>Horizontal<select id="cbe-al"><option value="l">Esquerda</option><option value="c">Centro</option><option value="r">Direita</option></select></label><label>Vertical<select id="cbe-va"><option value="t">Em cima</option><option value="m">No meio</option><option value="b">Embaixo</option></select></label><label>Largura da célula (mm)<input type="text" inputmode="decimal" id="cbe-cw"></label><label>Altura da célula (mm)<input type="text" inputmode="decimal" id="cbe-ch"></label></div></div>'+
   '</div></div><div id="cbe-msg" role="status"></div><div class="mact cbe-act"><label>Nome <input type="text" id="cbe-name" maxlength="40"></label>'+b('cbe-save','Salvar modelo','Guardar em Meus modelos, neste navegador')+b('cbe-exp','Exportar','Baixar este modelo em arquivo, para a turma ou outro computador')+b('cbe-imp','Importar','Abrir um arquivo de modelo de carimbo')+'<input type="file" id="cbe-file" accept=".json,application/json" style="display:none"><span style="flex:1"></span>'+b('cbe-cancel','Cancelar','Fechar sem aplicar')+b('cbe-apply','Aplicar ao layout','Desenhar o carimbo na folha',true)+'</div></div>';
  document.body.appendChild(ov);
  Object.keys(CBD_TOK).forEach(function(k){ var o=document.createElement('option'); o.value=k; o.textContent=CBD_TOK[k]; cbeEl('cbe-tok').appendChild(o); });
  function on(id,ev,f){ cbeEl(id).addEventListener(ev,ev==='change'&&cbeEl(id).type!=='file'?function(){ setTimeout(f,0); }:f); } function num(id){ return parseFloat(String(cbeEl(id).value).replace(',','.')); }
  on('cbe-un','click',function(){ cbeHist(CBE.un,CBE.re); }); on('cbe-re','click',function(){ cbeHist(CBE.re,CBE.un); });
  [['cbe-ra','y',false],['cbe-rb','y',true],['cbe-ca','x',false],['cbe-cb','x',true]].forEach(function(q){ on(q[0],'click',function(){ cbeDo(cbdAdd(CBE.d,q[1],CBE.sel[0],q[2])); }); });
  function range(ax){ var a=1e9,z=-1; CBE.sel.forEach(function(i){ var c=cbdCell(CBE.d,i); a=Math.min(a,ax==='x'?c.c:c.r); z=Math.max(z,ax==='x'?c.c+c.cs-1:c.r+c.rs-1); }); return [a,z]; }
  on('cbe-rd','click',function(){ var q=range('y'); cbeDo(cbdDel(CBE.d,'y',q[0],q[1])); }); on('cbe-cd','click',function(){ var q=range('x'); cbeDo(cbdDel(CBE.d,'x',q[0],q[1])); });
  on('cbe-merge','click',function(){ cbeDo(cbdMerge(CBE.d,CBE.sel)); }); on('cbe-split','click',function(){ cbeDo(cbdSplit(CBE.d,CBE.sel[0],num('cbe-sc'),num('cbe-sr'))); }); on('cbe-delc','click',function(){ cbeDo(cbdDelCell(CBE.d,CBE.sel[0])); });
  function clear(all){ var n=cbdCopy(CBE.d); CBE.sel.forEach(function(i){ var c=cbdCell(n,i); c.txt=''; delete c.raw; if(all) c.lab=''; }); cbeDo({d:n}); } on('cbe-clear','click',function(){ clear(true); });
  on('cbe-nr','change',function(){ if(!cbeDo(cbdCount(CBE.d,'y',num('cbe-nr')))) cbeDraw(); }); on('cbe-nc','change',function(){ if(!cbeDo(cbdCount(CBE.d,'x',num('cbe-nc')))) cbeDraw(); });
  on('cbe-larg','change',function(){ var n=cbdCopy(CBE.d); n.larg=cbeEl('cbe-larg').value; cbdScaleTo(n,cbdWidth(n,printableRect(curLayout()))); cbeDo({d:n}); }); on('cbe-pos','change',function(){ var n=cbdCopy(CBE.d); n.pos=cbeEl('cbe-pos').value; cbeDo({d:n}); });
  on('cbe-w','change',function(){ var v=num('cbe-w'),mx=printableRect(curLayout()).w; if(!(v>=20&&v<=mx+0.001)){ cbeMsg('A largura deve ficar entre 20 e '+gNum(cbdR(mx))+' mm (largura útil da folha).',true); cbeEl('cbe-w').value=String(cbdR(cbdSum(CBE.d.cols))).replace('.',','); return; } cbeDo({d:cbdScaleTo(cbdCopy(CBE.d),v)}); });
  on('cbe-cw','change',function(){ if(!cbeDo(cbdCellSize(CBE.d,'x',CBE.sel[0],num('cbe-cw')))) cbeProps(); }); on('cbe-ch','change',function(){ if(!cbeDo(cbdCellSize(CBE.d,'y',CBE.sel[0],num('cbe-ch')))) cbeProps(); });
  // texto e rótulo: um passo de desfazer por edição
  [['cbe-lab','lab'],['cbe-txt','txt']].forEach(function(q){ var fresh=true; on(q[0],'focus',function(){ fresh=true; }); on(q[0],'input',function(){ var c=cbeCur(); if(!c) return; if(fresh){ cbePush(); fresh=false; cbeEl('cbe-un').disabled=false; cbeEl('cbe-re').disabled=true; } c[q[1]]=cbeEl(q[0]).value; if(q[1]==='txt') delete c.raw; cbeRedraw(); }); });
  on('cbe-tok','change',function(){ var k=cbeEl('cbe-tok').value,t=cbeEl('cbe-txt'),c=cbeCur(); cbeEl('cbe-tok').value=''; if(!k||!c) return; cbePush(); var s=t.selectionStart||0; c.txt=(c.txt||'').slice(0,s)+'{'+k+'}'+(c.txt||'').slice(t.selectionEnd||s); delete c.raw; cbeDraw(); });
  on('cbe-h','change',function(){ var v=num('cbe-h'); if(!(v>=1&&v<=30)){ cbeMsg('A altura do texto deve ficar entre 1 e 30 mm.',true); cbeProps(); return; } var n=cbdCopy(CBE.d); CBE.sel.forEach(function(i){ cbdCell(n,i).h=v; }); cbeDo({d:n}); });
  [['cbe-al','al'],['cbe-va','va']].forEach(function(q){ on(q[0],'change',function(){ var n=cbdCopy(CBE.d); CBE.sel.forEach(function(i){ cbdCell(n,i)[q[1]]=cbeEl(q[0]).value; }); cbeDo({d:n}); }); });
  on('cbe-save','click',cbeSave); on('cbe-exp','click',cbeExport); on('cbe-imp','click',function(){ cbeEl('cbe-file').click(); }); on('cbe-file','change',function(ev){ var f=ev.target.files[0]; ev.target.value=''; if(!f) return; if(f.size>2e6){ cbeMsg('Arquivo grande demais para um modelo de carimbo.',true); return; } var r=new FileReader(); r.onload=function(){ cbeImportText(String(r.result)); }; r.readAsText(f); });
  on('cbe-cancel','click',function(){ cbeClose(); }); on('cbe-apply','click',cbeApply);
  // seleção e arraste
  var st=cbeEl('cbe-stage');
  function pos(e){ var r=st.querySelector('.cbe-box').getBoundingClientRect(); return {x:(e.clientX-r.left)/CBE.k,y:(e.clientY-r.top)/CBE.k}; }
  function at(p){ return cbdRects(CBE.d).filter(function(r){ return p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1; })[0]; }
  function span(a,b){ var A=cbdCell(CBE.d,a),B=cbdCell(CBE.d,b); if(!A||!B) return []; var r0=Math.min(A.r,B.r),r1=Math.max(A.r+A.rs,B.r+B.rs),c0=Math.min(A.c,B.c),c1=Math.max(A.c+A.cs,B.c+B.cs); var L=CBE.d.cells.filter(function(c){ return c.r<r1&&c.r+c.rs>r0&&c.c<c1&&c.c+c.cs>c0; }).map(function(c){return c.id;}); return [a].concat(cbdClosure(CBE.d,L).filter(function(i){return i!==a;})); }
  st.addEventListener('pointerdown',function(e){ if(e.button||e.target.tagName==='INPUT'||!e.target.closest('.cbe-box')) return; e.preventDefault(); st.focus({preventScroll:true}); if(document.activeElement!==st&&document.activeElement) document.activeElement.blur(); var q=e.target.closest('.cbe-edge');
    if(q){ CBE.drag={edge:q.dataset.id,ax:q.dataset.ax,base:CBE.d}; } else { var c=at(pos(e)); if(!c) return; CBE.sel=e.shiftKey&&CBE.sel.length?span(CBE.sel[0],c.id):[c.id]; CBE.drag={from:CBE.sel[0]}; cbeRedraw(); cbeProps(); }
    try{ st.setPointerCapture(e.pointerId); }catch(x){} });
  st.addEventListener('pointermove',function(e){ var D=CBE.drag; if(!D) return; var p=pos(e);
    if(D.edge){ var r=cbdEdge(D.base,D.ax,D.edge,true,Math.round((D.ax==='x'?p.x:p.y)*2)/2); if(!r.err){ D.res=r; CBE.d=r.d; cbeRedraw(); cbeMsg((D.ax==='x'?'Largura: ':'Altura: ')+gNum(cbdR((function(q){ return D.ax==='x'?q.x1-q.x0:q.y1-q.y0; })(cbdRects(r.d).filter(function(q){return q.id===D.edge;})[0])))+' mm'); } }
    else { var c=at(p); if(c&&c.id!==D.last){ D.last=c.id; CBE.sel=span(D.from,c.id); cbeRedraw(); cbeProps(); } } });
  function up(){ var D=CBE.drag; CBE.drag=null; if(D&&D.edge){ CBE.d=D.base; if(D.res) cbeDo(D.res); else cbeDraw(); } } st.addEventListener('pointerup',up); st.addEventListener('pointercancel',function(){ var D=CBE.drag; CBE.drag=null; if(D&&D.edge){ CBE.d=D.base; cbeDraw(); } });
  st.addEventListener('dblclick',function(e){ if(e.target.tagName!=='INPUT'&&CBE.sel.length===1){ cbeEl('cbe-txt').focus(); cbeEl('cbe-txt').select(); } });
  ov.addEventListener('keydown',function(e){ e.stopPropagation(); var k=e.key,tx=/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='button';
    if(k==='Escape'){ e.preventDefault(); cbeClose(); return; } if((e.ctrlKey||e.metaKey)&&!tx&&/^[zy]$/i.test(k)){ e.preventDefault(); if(k.toLowerCase()==='y'||e.shiftKey) cbeHist(CBE.re,CBE.un); else cbeHist(CBE.un,CBE.re); return; }
    if(tx){ if(k==='Enter'&&e.target.tagName==='INPUT') e.target.blur(); return; } if(e.target!==st||!CBE.sel.length) return;
    if(k==='Delete'||k==='Backspace'){ e.preventDefault(); clear(false); return; }
    var c=cbeCur(),r=cbdRects(CBE.d).filter(function(q){return q.id===c.id;})[0],m={ArrowLeft:[r.x0-.5,(r.y0+r.y1)/2],ArrowRight:[r.x1+.5,(r.y0+r.y1)/2],ArrowUp:[(r.x0+r.x1)/2,r.y0-.5],ArrowDown:[(r.x0+r.x1)/2,r.y1+.5]}[k];
    if(m){ e.preventDefault(); var n=at({x:m[0],y:m[1]}); if(n){ CBE.sel=[n.id]; cbeRedraw(); cbeProps(); } } else if(k==='Enter'||k==='F2'){ e.preventDefault(); cbeEl('cbe-txt').focus(); } });
  window.addEventListener('resize',function(){ if(ov.classList.contains('show')) cbeDraw(); });
  // botão na barra do layout e duplo clique no carimbo
  var cb=Array.prototype.filter.call(document.querySelectorAll('#layoutControls .lc-btn'),function(q){return q.getAttribute('data-cmd')==='CARIMBO';})[0];
  if(cb){ var m=document.createElement('button'); m.className='lc-btn'; m.id='lc-carimbo'; m.textContent='▦ Modelos'; m.title='Escolher um modelo ou editar linhas, colunas e células do carimbo — CARIMBOEDIT'; m.setAttribute('data-cmd','CARIMBOEDIT'); m.onclick=function(){ cbeOpen(); }; cb.parentNode.insertBefore(m,cb.nextSibling); }
  S.wrap.addEventListener('dblclick',function(ev){ if(S.space==='model'||S.tool!=='select'||S.mspace) return; var C=cbFind(S.ents); if(!C) return; var w=S.wrap.getBoundingClientRect(),p=s2w(ev.clientX-w.left,ev.clientY-w.top),B=bbox(C.ins); if(!B||p.x<B.x||p.x>B.x+B.w||p.y<B.y||p.y>B.y+B.h) return;
    if(S.ents.some(function(e){ return ['txt','mtext','leader'].indexOf(e.tp)>=0&&hitEnt(e,p.x,p.y); })) return; var key=null,d=C.ins.cbd?cbdClean(C.ins.cbd):cbdScaleTo(cbdTpl('abnt'),C.W),H=cbdSum(d.rows),x=p.x-C.ins.x,y=H-(p.y-C.ins.y); cbdRects(d).forEach(function(r){ if(x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1) key=r.k||r.id; }); cbeOpen(key); });
});
