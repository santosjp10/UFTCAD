
/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.36 — MODELOS DE CARIMBO E EDITOR DE CÉLULAS
   • Modelos prontos e modelos do usuário (guardados no navegador; podem ser
     exportados e importados em arquivo .json para toda a turma).
   • Editor: linhas e colunas, larguras e alturas, mesclar, dividir, excluir e
     redimensionar células, rótulo, texto, altura e alinhamento.
   • A definição (cbd) fica gravada na referência do bloco do carimbo: segue no
     arquivo, no desfazer e na cópia do layout. As linhas e os rótulos formam o
     bloco CARIMBO_T_…; os textos continuam sendo MTEXT editáveis no papel.
   • O comando CARIMBO continua inserindo o ABNT padrão (módulo 38).
   Definição: {v,nome,larg:'abnt'|'total'|'fixa',pos:'dir'|'esq',data,cols:[mm],rows:[mm, de cima para baixo],
     cells:[{id,r,c,rs,cs,k,lab,txt,raw,h,al:'l|c|r',va:'t|m|b',font}]}
   ═══════════════════════════════════════════════════════════════════ */
var CBD_MIN=3,CBD_MAX=60,CBD_PAD=1.5,CBD_LAB=1.6;
var CBD_TOK={escala:'Escala da viewport',folha:'Folha (nº/total de layouts)',formato:'Formato da folha',data:'Data da inserção',arquivo:'Nome do arquivo',unidade:'Unidade do desenho'};
function cbdR(v){ return Math.round(v*100)/100; }
function cbdSum(a){ return a.reduce(function(s,v){ return s+v; },0); }
function cbdCum(a){ var o=[0]; a.forEach(function(v){ o.push(cbdR(o[o.length-1]+v)); }); return o; }
function cbdId(){ return 'c'+Math.random().toString(36).slice(2,9); }
function cbdCopy(d){ return JSON.parse(JSON.stringify(d)); }

// ── células como retângulos (mm, y para baixo): todas as operações são feitas assim ──
function cbdRects(d){ var X=cbdCum(d.cols),Y=cbdCum(d.rows); return d.cells.map(function(c){ var o=Object.assign({},c); o.x0=X[c.c]; o.x1=X[c.c+c.cs]; o.y0=Y[c.r]; o.y1=Y[c.r+c.rs]; return o; }); }
function cbdFrom(d,R){
  function uniq(a){ a.sort(function(p,q){return p-q;}); var o=[]; a.forEach(function(v){ if(!o.length||v-o[o.length-1]>0.05) o.push(cbdR(v)); }); return o; }
  function ix(a,v){ var b=0; a.forEach(function(q,i){ if(Math.abs(q-v)<Math.abs(a[b]-v)) b=i; }); return b; }
  var xs=[],ys=[]; R.forEach(function(r){ xs.push(r.x0,r.x1); ys.push(r.y0,r.y1); }); xs=uniq(xs); ys=uniq(ys);
  var n=cbdCopy(d); n.cols=xs.slice(1).map(function(v,i){return cbdR(v-xs[i]);}); n.rows=ys.slice(1).map(function(v,i){return cbdR(v-ys[i]);});
  n.cells=R.map(function(r){ var o=Object.assign({},r); o.c=ix(xs,r.x0); o.cs=ix(xs,r.x1)-o.c; o.r=ix(ys,r.y0); o.rs=ix(ys,r.y1)-o.r; delete o.x0; delete o.x1; delete o.y0; delete o.y1; return o; })
    .sort(function(a,b){ return a.r-b.r||a.c-b.c; });
  return n;
}
// confere e limpa uma definição vinda de arquivo; null se for inválida
function cbdClean(o){
  if(!o||typeof o!=='object'||!Array.isArray(o.cols)||!Array.isArray(o.rows)||!Array.isArray(o.cells)) return null;
  function sizes(a){ if(!a.length||a.length>CBD_MAX) return null; var r=a.map(Number); return r.every(function(v){ return isFinite(v)&&v>0.04&&v<=1200; })?r.map(cbdR):null; }
  function str(v,n){ return v===undefined||v===null?'':String(v).slice(0,n); }
  var cols=sizes(o.cols),rows=sizes(o.rows); if(!cols||!rows) return null;
  var occ={},ids={},good=true,cells=o.cells.slice(0,CBD_MAX*CBD_MAX).map(function(c){
    var q={r:c&&c.r|0,c:c&&c.c|0,rs:Math.max(1,c&&c.rs|0),cs:Math.max(1,c&&c.cs|0)}; if(!c||q.r<0||q.c<0||q.r+q.rs>rows.length||q.c+q.cs>cols.length){ good=false; return null; }
    for(var i=q.r;i<q.r+q.rs;i++) for(var j=q.c;j<q.c+q.cs;j++){ if(occ[i+','+j]) good=false; occ[i+','+j]=1; }
    q.id=/^[\w-]{1,24}$/.test(c.id)&&!ids[c.id]?c.id:cbdId(); ids[q.id]=1; if(/^[a-z]{2,16}$/.test(c.k||'')&&c.k!=='frame') q.k=c.k;
    q.lab=str(c.lab,80); q.txt=str(c.txt,600); if(c.raw) q.raw=str(c.raw,1200);
    var h=+c.h; q.h=isFinite(h)&&h>=1&&h<=30?h:2.5; q.al=/^[lcr]$/.test(c.al)?c.al:'l'; q.va=/^[tmb]$/.test(c.va)?c.va:'m'; if(c.font) q.font=str(c.font,60); return q; });
  if(!good||Object.keys(occ).length!==rows.length*cols.length) return null;
  return {v:1,nome:str(o.nome,40)||'Carimbo',larg:/^(abnt|total|fixa)$/.test(o.larg)?o.larg:'abnt',pos:o.pos==='esq'?'esq':'dir',data:/^\d\d\/\d\d\/\d{4}$/.test(o.data)?o.data:undefined,cols:cols,rows:rows,cells:cells};
}

// ── largura na folha ────────────────────────────────────────────────────────
function cbdWidth(d,r){ return d.larg==='total'?r.w:d.larg==='fixa'?Math.min(cbdSum(d.cols),r.w):cbWidth(r); }
function cbdScaleTo(d,W){ var s=cbdSum(d.cols); if(Math.abs(s-W)<0.005) return d; d.cols=d.cols.map(function(v){ return cbdR(v*W/s); }); d.cols[d.cols.length-1]=cbdR(d.cols[d.cols.length-1]+W-cbdSum(d.cols)); return d; }

// ── operações ───────────────────────────────────────────────────────────────
function cbdCell(d,id){ return d.cells.filter(function(c){ return c.id===id; })[0]||null; }
function cbdBlank(x0,y0,x1,y1){ return {id:cbdId(),lab:'',txt:'',h:2.5,al:'l',va:'m',x0:x0,y0:y0,x1:x1,y1:y1}; }
function cbdEq(a,b){ return Math.abs(a-b)<0.03; }
// eixo genérico: 'x' trata colunas, 'y' trata linhas
function cbdAx(a){ return a==='x'?{a0:'x0',a1:'x1',b0:'y0',b1:'y1',L:'cols'}:{a0:'y0',a1:'y1',b0:'x0',b1:'x1',L:'rows'}; }
function cbdAdd(d,ax,id,after,size){ // nova linha/coluna junto da célula
  if(d[cbdAx(ax).L].length>=CBD_MAX) return {err:'O carimbo já tem o máximo de '+CBD_MAX+'.'};
  var A=cbdAx(ax),R=cbdRects(d),s=R.filter(function(r){return r.id===id;})[0]; if(!s) return {err:'Selecione uma célula.'};
  var p=after?s[A.a1]:s[A.a0],w=size||Math.min(s[A.a1]-s[A.a0],ax==='y'?12:40),nw=[];
  R.forEach(function(r){ if(after?cbdEq(r[A.a1],p):cbdEq(r[A.a0],p)){ var n=cbdBlank(0,0,0,0); n[A.a0]=p; n[A.a1]=p+w; n[A.b0]=r[A.b0]; n[A.b1]=r[A.b1]; n.h=r.h; n.al=r.al; n.va=r.va; nw.push(n); } });
  R.forEach(function(r){ if(r[A.a0]>p-0.03){ r[A.a0]+=w; r[A.a1]+=w; } else if(r[A.a1]>p+0.03) r[A.a1]+=w; });
  return {d:cbdFrom(d,R.concat(nw)),sel:nw.map(function(n){return n.id;})};
}
function cbdDel(d,ax,i0,i1){ // exclui as linhas/colunas i0..i1 da grade
  var A=cbdAx(ax); if(i1-i0+1>=d[A.L].length) return {err:'O carimbo precisa de pelo menos uma '+(ax==='x'?'coluna':'linha')+'.'};
  var C=cbdCum(d[A.L]),a=C[i0],b=C[i1+1],R=cbdRects(d); function m(v){ return v>=b-0.001?v-(b-a):v>a?a:v; }
  R.forEach(function(r){ r[A.a0]=m(r[A.a0]); r[A.a1]=m(r[A.a1]); });
  return {d:cbdFrom(d,R.filter(function(r){ return r[A.a1]-r[A.a0]>0.03; }))};
}
function cbdClosure(d,ids){ // retângulo da seleção, aumentado até não cortar nenhuma célula
  var S0=d.cells.filter(function(c){return ids.indexOf(c.id)>=0;}); if(!S0.length) return [];
  var b={r0:1e9,c0:1e9,r1:-1,c1:-1},ch=true; function add(c){ b.r0=Math.min(b.r0,c.r); b.c0=Math.min(b.c0,c.c); b.r1=Math.max(b.r1,c.r+c.rs); b.c1=Math.max(b.c1,c.c+c.cs); } S0.forEach(add);
  while(ch){ ch=false; var k=JSON.stringify(b); d.cells.forEach(function(c){ if(c.r<b.r1&&c.r+c.rs>b.r0&&c.c<b.c1&&c.c+c.cs>b.c0) add(c); }); if(JSON.stringify(b)!==k) ch=true; }
  return d.cells.filter(function(c){ return c.r<b.r1&&c.r+c.rs>b.r0&&c.c<b.c1&&c.c+c.cs>b.c0; }).map(function(c){return c.id;});
}
function cbdMerge(d,ids){
  ids=cbdClosure(d,ids); if(ids.length<2) return {err:'Selecione duas ou mais células para mesclar (arraste sobre elas ou use Shift+clique).'};
  var R=cbdRects(d),M=R.filter(function(r){return ids.indexOf(r.id)>=0;}).sort(function(a,b){return a.y0-b.y0||a.x0-b.x0;}),f=M.filter(function(r){return r.k||r.txt||r.lab;})[0]||M[0];
  var o=Object.assign({},f); o.x0=Math.min.apply(null,M.map(function(r){return r.x0;})); o.x1=Math.max.apply(null,M.map(function(r){return r.x1;})); o.y0=Math.min.apply(null,M.map(function(r){return r.y0;})); o.y1=Math.max.apply(null,M.map(function(r){return r.y1;}));
  var t=M.map(function(r){return r.txt;}).filter(Boolean); if(t.length>1){ o.txt=t.join('\n').slice(0,600); delete o.raw; }
  if(!o.lab){ var l=M.filter(function(r){return r.lab;})[0]; if(l) o.lab=l.lab; }
  return {d:cbdFrom(d,R.filter(function(r){return ids.indexOf(r.id)<0;}).concat([o])),sel:[o.id]};
}
function cbdSplit(d,id,nc,nr){
  nc=Math.max(1,Math.min(12,nc|0)); nr=Math.max(1,Math.min(12,nr|0)); if(nc*nr<2) return {err:'Informe em quantas colunas e linhas dividir a célula.'};
  var R=cbdRects(d),s=R.filter(function(r){return r.id===id;})[0]; if(!s) return {err:'Selecione uma célula.'};
  var w=(s.x1-s.x0)/nc,h=(s.y1-s.y0)/nr; if(w<CBD_MIN||h<CBD_MIN) return {err:'As células ficariam com menos de '+CBD_MIN+' mm.'};
  var out=[],x=s.x0,y=s.y0; for(var i=0;i<nr;i++) for(var j=0;j<nc;j++){ var q=(i||j)?cbdBlank(0,0,0,0):s; if(i||j){ q.h=s.h; q.al=s.al; q.va=s.va; }
    q.x0=cbdR(x+j*w); q.x1=cbdR(x+(j+1)*w); q.y0=cbdR(y+i*h); q.y1=cbdR(y+(i+1)*h); out.push(q); }
  var n=cbdFrom(d,R.filter(function(r){return r.id!==id;}).concat(out)); if(n.cols.length>CBD_MAX||n.rows.length>CBD_MAX) return {err:'Divisões demais para o carimbo.'};
  return {d:n,sel:[s.id]};
}
function cbdDelCell(d,id){ // as vizinhas de um dos lados ocupam o espaço
  var R=cbdRects(d),s=R.filter(function(r){return r.id===id;})[0]; if(!s) return {err:'Selecione uma célula.'}; if(R.length<2) return {err:'O carimbo precisa de pelo menos uma célula.'};
  var T=[['x','a1','a0'],['x','a0','a1'],['y','a1','a0'],['y','a0','a1']];
  for(var i=0;i<4;i++){ var A=cbdAx(T[i][0]),mine=A[T[i][2]],its=A[T[i][1]],N=R.filter(function(r){ return r!==s&&cbdEq(r[its],s[mine])&&r[A.b0]<s[A.b1]-0.03&&r[A.b1]>s[A.b0]+0.03; });
    if(N.length&&N.every(function(r){ return r[A.b0]>s[A.b0]-0.03&&r[A.b1]<s[A.b1]+0.03; })){ N.forEach(function(r){ r[its]=s[its]; }); return {d:cbdFrom(d,R.filter(function(r){return r!==s;})),sel:[N[0].id]}; } }
  return {err:'Nenhuma célula vizinha se encaixa neste espaço. Use Mesclar para juntá-la a outra.'};
}
// move só o trecho de borda da célula (e das que dividem o mesmo trecho), sem mexer no resto da linha/coluna
function cbdEdge(d,ax,id,end,to){
  var A=cbdAx(ax),R=cbdRects(d),s=R.filter(function(r){return r.id===id;})[0]; if(!s) return {err:'Selecione uma célula.'};
  var p=s[end?A.a1:A.a0],T=cbdSum(d[A.L]); if(p<0.03||p>T-0.03) return {err:'borda'};
  var lo=s[A.b0],hi=s[A.b1],n=-1,G=[]; while(G.length!==n){ n=G.length; G=R.filter(function(r){ return (cbdEq(r[A.a1],p)||cbdEq(r[A.a0],p))&&r[A.b0]<hi-0.03&&r[A.b1]>lo+0.03; }); G.forEach(function(r){ lo=Math.min(lo,r[A.b0]); hi=Math.max(hi,r[A.b1]); }); }
  var mn=-1e9,mx=1e9; G.forEach(function(r){ if(cbdEq(r[A.a1],p)) mn=Math.max(mn,r[A.a0]+CBD_MIN); else mx=Math.min(mx,r[A.a1]-CBD_MIN); });
  to=cbdR(Math.max(mn,Math.min(mx,to))); if(mn>mx) return {err:'As células vizinhas já estão no tamanho mínimo.'};
  // encosta numa linha da grade que já existe
  cbdCum(d[A.L]).forEach(function(q){ if(Math.abs(q-to)<0.26&&q>=mn&&q<=mx) to=q; });
  G.forEach(function(r){ if(cbdEq(r[A.a1],p)) r[A.a1]=to; else r[A.a0]=to; });
  return {d:cbdFrom(d,R),sel:[id]};
}
function cbdCellSize(d,ax,id,v){
  var A=cbdAx(ax),s=cbdRects(d).filter(function(r){return r.id===id;})[0],T=cbdSum(d[A.L]); if(!s||!(v>=CBD_MIN)) return {err:'O tamanho mínimo é '+CBD_MIN+' mm.'};
  if(s[A.a1]<T-0.03) return cbdEdge(d,ax,id,true,s[A.a0]+v);
  if(s[A.a0]>0.03) return cbdEdge(d,ax,id,false,s[A.a1]-v);
  if(ax==='y'){ var n=cbdCopy(d),k=v/T; n.rows=n.rows.map(function(h){return cbdR(h*k);}); return {d:n,sel:[id]}; }
  return {err:'Esta célula ocupa toda a largura. Mude a largura total do carimbo.'};
}
// largura de uma coluna / altura de uma linha inteira; com largura automática a coluna vizinha compensa
function cbdLine(d,ax,i,v){
  var n=cbdCopy(d),a=n[cbdAx(ax).L]; if(!(v>=0.5)) return {err:'Tamanho inválido.'};
  if(ax==='x'&&d.larg!=='fixa'){ if(a.length<2) return {err:'Com uma só coluna, mude a largura total do carimbo.'}; var j=i<a.length-1?i+1:i-1,dv=v-a[i]; if(a[j]-dv<0.5) return {err:'A coluna vizinha não tem espaço: no máximo '+gNum(cbdR(a[i]+a[j]-0.5))+' mm.'}; a[j]=cbdR(a[j]-dv); }
  a[i]=cbdR(v); return {d:n};
}
function cbdCount(d,ax,n){ // define a quantidade de linhas/colunas acrescentando ou tirando no fim
  n=Math.max(1,Math.min(CBD_MAX,n|0)); var L=cbdAx(ax).L,g=0,r;
  while(d[L].length<n&&g++<99){ var last=d.cells.filter(function(c){ return ax==='x'?c.c+c.cs===d.cols.length:c.r+c.rs===d.rows.length; })[0]; r=cbdAdd(d,ax,last.id,true,ax==='x'?cbdSum(d.cols)/d.cols.length:d.rows[d.rows.length-1]); if(r.err) return r; d=r.d; }
  if(d[L].length>n){ r=cbdDel(d,ax,n,d[L].length-1); if(r.err) return r; d=r.d; } return {d:d};
}

// ── modelos prontos ─────────────────────────────────────────────────────────
// célula: [x, y, largura, altura, campo, rótulo, texto, altura do texto, alinhamento]
var CBD_DEF={inst:'UNIVERSIDADE FEDERAL DO TOCANTINS – Câmpus de Gurupi',curso:'Agronomia',disc:'Desenho Técnico',titulo:'TÍTULO DO DESENHO',desenhista:'Nome do aluno',data:'{data}',escala:'{escala}',folha:'{folha}',formato:'{formato}',datum:'SIRGAS 2000 / UTM',projecao:'1º diedro'};
var CBD_TPL=[
 {id:'abnt',nome:'ABNT padrão',uso:'O mesmo do botão Carimbo ABNT, com células editáveis',R:[[0,0,178,8,'inst','INSTITUIÇÃO'],[0,8,89,8,'curso','CURSO'],[89,8,89,8,'disc','DISCIPLINA'],[0,16,178,12,'titulo','TÍTULO DO DESENHO',,3.5],[0,28,80,12,'desenhista','DESENHISTA'],[80,28,36,12,'data','DATA'],[116,28,30,12,'escala','ESCALA'],[146,28,32,12,'folha','FOLHA']]},
 {id:'compacto',nome:'Compacto',uso:'Duas linhas, para A4 e exercícios rápidos',R:[[0,0,100,10,'titulo','TÍTULO',,3],[100,0,78,10,'disc','DISCIPLINA'],[0,10,70,10,'desenhista','DESENHISTA'],[70,10,30,10,'data','DATA'],[100,10,26,10,'escala','ESCALA'],[126,10,26,10,'formato','FORMATO'],[152,10,26,10,'folha','FOLHA']]},
 {id:'academico',nome:'Acadêmico',uso:'Aluno, matrícula, turma, professor e nota',R:[[0,0,178,9,'inst','INSTITUIÇÃO'],[0,9,89,9,'curso','CURSO'],[89,9,89,9,'disc','DISCIPLINA'],[0,18,130,12,'titulo','TÍTULO DO DESENHO',,3.5],[130,18,24,12,'escala','ESCALA'],[154,18,24,12,'folha','FOLHA'],[0,30,90,9,'desenhista','ALUNO(A)'],[90,30,40,9,'matricula','MATRÍCULA'],[130,30,48,9,'turma','TURMA'],[0,39,90,9,'prof','PROFESSOR(A)'],[90,39,40,9,'data','DATA'],[130,39,24,9,'formato','FORMATO'],[154,39,24,9,'nota','NOTA']]},
 {id:'topografico',nome:'Topográfico',uso:'Imóvel rural, área, sistema de referência e responsável técnico',R:[[0,0,178,12,'titulo','TÍTULO',,3.5],[0,12,110,9,'imovel','IMÓVEL'],[110,12,68,9,'matimovel','MATRÍCULA DO IMÓVEL'],[0,21,110,9,'propriet','PROPRIETÁRIO(A)'],[110,21,68,9,'munic','MUNICÍPIO – UF'],[0,30,45,9,'area','ÁREA'],[45,30,45,9,'perim','PERÍMETRO'],[90,30,88,9,'datum','SISTEMA DE REFERÊNCIA'],[0,39,90,18,'resptec','RESPONSÁVEL TÉCNICO (NOME E ASSINATURA)',,,'l','b'],[90,39,50,9,'registro','REGISTRO PROFISSIONAL'],[140,39,38,9,'data','DATA'],[90,48,50,9,'art','ART / TRT'],[140,48,38,9,'escala','ESCALA'],[0,57,110,9,'inst','INSTITUIÇÃO / EMPRESA'],[110,57,34,9,'formato','FORMATO'],[144,57,34,9,'folha','FOLHA']]},
 {id:'rural',nome:'Construção rural',uso:'Projeto de instalações: obra, autor, execução e aprovações',R:[[0,0,118,12,'titulo','TÍTULO DO PROJETO',,3.5],[118,0,60,12,'conteudo','CONTEÚDO DA PRANCHA'],[0,12,118,9,'obra','OBRA'],[118,12,60,9,'munic','MUNICÍPIO – UF'],[0,21,118,9,'propriet','PROPRIETÁRIO(A)'],[118,21,60,9,'area','ÁREA CONSTRUÍDA'],[0,30,59,15,'resptec','AUTOR DO PROJETO',,,'l','b'],[59,30,59,15,'execucao','RESPONSÁVEL PELA EXECUÇÃO',,,'l','b'],[118,30,60,15,'aprov','APROVAÇÕES',,,'l','b'],[0,45,59,9,'desenhista','DESENHISTA'],[59,45,30,9,'data','DATA'],[89,45,29,9,'escala','ESCALA'],[118,45,30,9,'formato','FORMATO'],[148,45,30,9,'folha','FOLHA']]},
 {id:'mecanico',nome:'Peças e máquinas',uso:'Lista de peças, tolerância e projeção',R:[[0,0,14,6,'','','Nº',2.5,'c'],[14,0,70,6,'','','DENOMINAÇÃO',2.5,'c'],[84,0,20,6,'','','QUANT.',2.5,'c'],[104,0,44,6,'','','MATERIAL',2.5,'c'],[148,0,30,6,'','','OBS.',2.5,'c'],[0,6,14,6,'','','1',2.5,'c'],[14,6,70,6],[84,6,20,6,'','','',2.5,'c'],[104,6,44,6],[148,6,30,6],[0,12,14,6,'','','2',2.5,'c'],[14,12,70,6],[84,12,20,6,'','','',2.5,'c'],[104,12,44,6],[148,12,30,6],[0,18,104,12,'titulo','TÍTULO DO DESENHO',,3.5],[104,18,44,12,'toler','TOLERÂNCIA GERAL'],[148,18,30,12,'projecao','PROJEÇÃO'],[0,30,84,9,'desenhista','DESENHISTA'],[84,30,30,9,'data','DATA'],[114,30,21,9,'escala','ESCALA'],[135,30,21,9,'formato','FORMATO'],[156,30,22,9,'folha','FOLHA'],[0,39,178,8,'inst','INSTITUIÇÃO']]},
 {id:'branco',nome:'Em branco',uso:'Grade de 4 linhas × 4 colunas para montar do zero',R:null}];
function cbdBase(nome){ return {v:1,nome:nome,larg:'abnt',pos:'dir',cols:[],rows:[],cells:[]}; }
function cbdGridNew(nr,nc,W,h){ var R=[]; for(var i=0;i<nr;i++) for(var j=0;j<nc;j++) R.push(cbdBlank(cbdR(j*W/nc),i*h,cbdR((j+1)*W/nc),(i+1)*h)); return cbdFrom(cbdBase('Carimbo'),R); }
function cbdTpl(id){ var T=CBD_TPL.filter(function(t){return t.id===id;})[0]; if(!T) return null; var d;
  if(!T.R) d=cbdGridNew(4,4,178,10);
  else d=cbdFrom(cbdBase(T.nome),T.R.map(function(a){ var q=cbdBlank(a[0],a[1],a[0]+a[2],a[1]+a[3]); if(a[4]) q.k=a[4]; q.lab=a[5]||''; q.txt=a[6]!==undefined?a[6]:(CBD_DEF[a[4]]||''); q.h=a[7]||2.5; q.al=a[8]||'l'; q.va=a[9]||'m'; return q; }));
  d.nome=T.nome; return d; }
// textos já escritos passam para as células do novo modelo que têm o mesmo campo
function cbdCarry(from,to){ var V={}; if(from) from.cells.forEach(function(c){ if(c.k&&(c.txt||'')!==(CBD_DEF[c.k]||'')) V[c.k]=c; }); to.cells.forEach(function(c){ var o=c.k&&V[c.k]; if(o){ c.txt=o.txt; if(o.raw) c.raw=o.raw; if(o.font) c.font=o.font; } }); if(from&&from.data) to.data=from.data; return to; }
// modelos do usuário
function cbdUser(){ try{ var a=JSON.parse(localStorage.getItem('educad.carimbos')||'[]'); return Array.isArray(a)?a.map(cbdClean).filter(Boolean):[]; }catch(e){ return []; } }
function cbdUserSet(a){ try{ localStorage.setItem('educad.carimbos',JSON.stringify(a)); return true; }catch(e){ return false; } }

// ── textos automáticos ──────────────────────────────────────────────────────
function cbdToday(){ var d=new Date(); return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }
function cbdHasTok(t){ return /\{(escala|folha|formato|data|arquivo|unidade)\}/.test(t||''); }
function cbdResolve(t,d){ return String(t||'').replace(/\{(escala|folha|formato|data|arquivo|unidade)\}/g,function(m,k){ var L=curLayout();
  if(k==='escala'){ var v=S.ents.filter(function(e){return e.tp==='viewport';})[0]; return v?ratioLabel(vpRatio(v)):'1:1'; }
  if(k==='folha'){ var n=S.layouts.length,i=Math.max(0,S.layouts.indexOf(L)); function z(q){ return ('0'+q).slice(q>99?-3:-2); } return z(i+1)+'/'+z(n||1); }
  if(k==='formato') return L?L.fmt:''; if(k==='data') return (d&&d.data)||cbdToday();
  if(k==='arquivo') return (document.getElementById('ftitle').textContent||'').trim(); return ({mm:'mm',cm:'cm',m:'m'})[(S.units&&S.units.insertScale)||'mm']||S.units.insertScale; }); }
function cbdRefresh(){ // no layout atual: escala, folha, formato… (o que foi escrito à mão não muda)
  var C=S.space!=='model'&&cbFind(S.ents); if(!C||!C.ins.cbd) return false; var ch=false;
  S.ents.forEach(function(e){ if(!e.cbs) return; if(e.txt!==e.cbr){ delete e.cbs; delete e.cbr; return; } var t=rtEsc(cbdResolve(e.cbs,C.ins.cbd)); if(t!==e.txt){ e.txt=e.cbr=t; ch=true; } });
  return ch; }
function cbdRefreshAll(){ S.layouts.forEach(function(L){ withLayout(L,cbdRefresh); }); }

// ── bloco e inserção ────────────────────────────────────────────────────────
function cbdName(d){ var s=JSON.stringify([d.cols,d.rows,d.cells.map(function(c){return [c.r,c.c,c.rs,c.cs,c.lab];})]),a=5381,b=52711; for(var i=0;i<s.length;i++){ var q=s.charCodeAt(i); a=(a*33^q)>>>0; b=(b*31+q)>>>0; } return 'CARIMBO_T_'+(a.toString(36)+b.toString(36)).toUpperCase(); }
function cbdLines(d){ // trechos internos da grade, sem os lados das células mescladas
  var X=cbdCum(d.cols),Y=cbdCum(d.rows),own=[],o=[],i,j,a; d.rows.forEach(function(){ own.push([]); }); d.cells.forEach(function(c,n){ for(var p=c.r;p<c.r+c.rs;p++) for(var q=c.c;q<c.c+c.cs;q++) own[p][q]=n; });
  for(j=1;j<d.cols.length;j++) for(i=0,a=-1;i<=d.rows.length;i++){ var b=i<d.rows.length&&own[i][j-1]!==own[i][j]; if(b&&a<0) a=i; if(!b&&a>=0){ o.push([X[j],Y[a],X[j],Y[i]]); a=-1; } }
  for(i=1;i<d.rows.length;i++) for(j=0,a=-1;j<=d.cols.length;j++){ var e=j<d.cols.length&&own[i-1][j]!==own[i][j]; if(e&&a<0) a=j; if(!e&&a>=0){ o.push([X[a],Y[i],X[j],Y[i]]); a=-1; } }
  return o; }
function cbdBlock(d){
  var name=cbdName(d); if(S.blocks[name]) return name; var W=cbdR(cbdSum(d.cols)),H=cbdR(cbdSum(d.rows)),E=[];
  E.push({tp:'pl',closed:true,pts:[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H},{x:0,y:0}],ly:0,lw:.5});
  cbdLines(d).forEach(function(l){ E.push({tp:'line',x1:l[0],y1:cbdR(H-l[1]),x2:l[2],y2:cbdR(H-l[3]),ly:0,lw:.25}); });
  cbdRects(d).forEach(function(r){ if(r.lab) E.push({tp:'mtext',x:r.x0+1,y:H-r.y0-1-CBD_LAB,w:0,h:CBD_LAB,txt:rtEsc(r.lab),att:7,rot:0,ly:0}); });
  S.blocks[name]={base:{x:0,y:0},ents:E.map(function(e){ e.id=cbdId(); return e; })}; return name; }
// posição do texto na célula (canto inferior esquerdo do carimbo = 0,0)
function cbdText(r,H,txt){ var top=r.y0+(r.lab?1+CBD_LAB+.7:.8),bot=r.y1-1,col={l:0,c:1,r:2}[r.al]||0,row={t:0,m:1,b:2}[r.va];
  return {tp:'mtext',x:cbdR(col===0?r.x0+CBD_PAD:col===1?(r.x0+r.x1)/2:r.x1-CBD_PAD),y:cbdR(H-(row===0?top:row===2?bot:(top+bot)/2)),w:cbdR(Math.max(1,r.x1-r.x0-2*CBD_PAD)),h:r.h,txt:txt,att:row*3+col+1,rot:0,ly:0}; }
function cbdOver(r,H,txt){ if(!txt) return false; var e=cbdText(r,H,txt),q=Object.assign({},e); if(r.font) q.font=r.font; var L=rtLines(q),av=r.y1-r.y0-(r.lab?1+CBD_LAB+.7:.8)-.6; return mtLayout(q).H>av+0.05||/\S/.test(txt)&&L.some(function(l){return l.w>e.w+0.05;}); }
// traz de volta para a definição o que foi editado direto no papel
function cbdSync(C){ var d=cbdClean(C.ins.cbd); if(!d) return null; d.cells.forEach(function(c){ var e=C.fields[c.k||c.id]; if(!e){ c.txt=''; delete c.raw; return; }
    if(e.cbs&&e.txt===e.cbr) c.txt=e.cbs; else { c.txt=rtPlain(e.txt); var rich=rtParse(e.txt,1).some(function(p){return p.some(function(r){return Math.abs(r.k-1)>1e-6;});}); if(rich) c.raw=e.txt; else delete c.raw; }
    if(e.font) c.font=e.font; }); return d; }
function cbdFrameEnt(r){ return {id:uid(),tp:'pl',closed:true,pts:[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h},{x:r.x,y:r.y}],ly:0,lw:.7,cbf:'frame'}; }
function cbdInsert(def,opt){
  opt=opt||{}; var L=curLayout(),r=printableRect(L),old=cbFind(S.ents),d=cbdClean(def); if(!d){ log('Carimbo: estrutura inválida.','er'); return false; }
  cbdScaleTo(d,cbdWidth(d,r)); if(!d.data) d.data=cbdToday(); var W=cbdSum(d.cols),H=cbdSum(d.rows);
  if(H>r.h-20){ log('O carimbo tem '+gNum(cbdR(H))+' mm de altura e não cabe nesta folha.','er'); return false; }
  if(!opt.noSnap) snapshot();
  if(old){ var rm=[old.ins,old.frame].concat(Object.keys(old.fields).map(function(k){return old.fields[k];})).filter(Boolean); S.ents=S.ents.filter(function(e){ return rm.indexOf(e)<0; }); }
  var x0=d.pos==='esq'?r.x:cbdR(r.x+r.w-W),y0=r.y,name=cbdBlock(d);
  S.ents.forEach(function(e){ if(e.tp==='viewport'&&e.auto){ var top=y0+H+3; e.h=r.y+r.h-top-2; e.y=top; e.x=r.x+2; e.w=r.w-4; if(!opt.keepVp) vpFit(e); } });
  S.ents.push(cbdFrameEnt(r)); S.ents.push({id:uid(),tp:'insert',name:name,x:x0,y:y0,s:1,rot:0,m:false,ly:0,cbd:d});
  cbdRects(d).forEach(function(q){ var t=q.raw||rtEsc(cbdResolve(q.txt,d)); if(!t.trim()) return; var e=cbdText(q,H,t); e.x=cbdR(e.x+x0); e.y=cbdR(e.y+y0); e.id=uid(); e.cbf=q.k||q.id; if(q.font) e.font=q.font; if(!q.raw&&cbdHasTok(q.txt)){ e.cbs=q.txt; e.cbr=t; } S.ents.push(e); });
  cbdPurge(); S.sel=[]; S.dirty=true; renderAll(); syncLayoutPanel();
  var ov=S.ents.some(function(e){ return e.tp==='viewport'&&!e.auto&&e.x<x0+W&&e.x+e.w>x0&&e.y<y0+H-0.01&&e.y+e.h>y0; });
  if(!opt.quiet) log('Carimbo "'+d.nome+'" '+(old?'atualizado':'inserido')+': '+gNum(cbdR(W))+' × '+gNum(cbdR(H))+' mm. Duplo clique num texto para editar; duplo clique numa célula vazia abre o editor.','ok');
  if(ov&&!opt.quiet) log('A viewport está sobre o carimbo: mova-a ou diminua-a pelos grips.','inf');
  return true; }
// blocos de carimbo que nenhum layout usa saem do desenho (o desfazer os recria)
function cbdPurge(){ var u={}; [S.ents,S.modelEnts||[]].concat(S.layouts.map(function(L){return L.id===S.space?[]:L.ents;})).concat(Object.keys(S.blocks).map(function(k){return S.blocks[k].ents;})).forEach(function(a){ a.forEach(function(e){ if(e.tp==='insert') u[e.name]=1; }); }); Object.keys(S.blocks).forEach(function(k){ if(/^CARIMBO_T_/.test(k)&&!u[k]) delete S.blocks[k]; }); }
function cbdEnsure(){ var n=0; S.ents.forEach(function(e){ if(e.tp==='insert'&&e.cbd&&!S.blocks[e.name]){ var d=cbdClean(e.cbd); if(d){ e.name=cbdBlock(d); n++; } } }); return n; }

// ── integração com o carimbo padrão ─────────────────────────────────────────
(function(){
  var ft=cbFits,ti=titleBlockInsert,un=undo,re=redo,la=layoutApply,sw=switchSpace,sc=layoutScaleChange;
  cbFits=function(L,C){ if(!C||!C.ins.cbd) return ft(L,C); var d=cbdClean(C.ins.cbd); if(!d) return true; var r=printableRect(L),W=cbdWidth(d,r),fb=C.frame?ptsBox(C.frame.pts):null,e=0.02,x=d.pos==='esq'?r.x:r.x+r.w-W;
    return Math.abs(C.W-W)<e&&Math.abs(C.ins.x-x)<e&&Math.abs(C.ins.y-r.y)<e&&(!fb||(Math.abs(fb.x-r.x)<e&&Math.abs(fb.y-r.y)<e&&Math.abs(fb.w-r.w)<e&&Math.abs(fb.h-r.h)<e)); };
  titleBlockInsert=function(opt){ var C=S.space!=='model'&&cbFind(S.ents); if(C&&C.ins.cbd){ var d=cbdSync(C); if(d) return cbdInsert(d,opt); } return ti.apply(this,arguments); };
  undo=function(){ var r=un.apply(this,arguments); if(cbdEnsure()) renderAll(); return r; };
  redo=function(){ var r=re.apply(this,arguments); if(cbdEnsure()) renderAll(); return r; };
  layoutApply=function(){ var r=la.apply(this,arguments); if(cbdRefresh()) renderAll(); return r; };
  layoutScaleChange=function(){ var r=sc.apply(this,arguments); if(cbdRefresh()) renderAll(); return r; };
  switchSpace=function(){ var r=sw.apply(this,arguments); if(S.space!=='model'){ if(cbdEnsure()|cbdRefresh()) renderAll(); } return r; };
  ['expPDF','layoutPrint','buildDXF2000'].forEach(function(n){ var f=window[n]; if(typeof f==='function') window[n]=function(){ cbdRefreshAll(); return f.apply(this,arguments); }; });
})();
