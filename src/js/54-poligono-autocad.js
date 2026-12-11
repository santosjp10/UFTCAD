/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.31 — POLÍGONO NA SEQUÊNCIA DO AUTOCAD (sem janela)
     POLYGON Insira o número de lados <4>:
     Especifique o centro do polígono ou [Aresta]:
     Insira uma opção [Inscrito no círculo/Circunscrito ao círculo] <I>:
     Especifique o raio do círculo:
   • Pelo mouse, o raio define tamanho E rotação: no Inscrito o cursor fica
     num vértice; no Circunscrito, no meio de um lado.
   • Raio digitado: lado de baixo horizontal (como no AutoCAD).
   • [Aresta]: primeiro e segundo ponto da aresta; o polígono fica à
     esquerda do sentido 1º → 2º ponto (anti-horário).
   • Pré-visualização em todas as etapas; número de lados e opção I/C
     lembrados para o próximo uso (padrão 4 e I).
   • Opções entre colchetes clicáveis na linha de comando (como no
     AutoCAD), para qualquer comando que declare opts().
   ═══════════════════════════════════════════════════════════════════ */
function polVerts(c,r,n,m,a){ // a = ângulo do cursor (vértice no I, meio do lado no C)
  var R=m==='cc'?r/Math.cos(Math.PI/n):r,a0=m==='cc'?a+Math.PI/n:a,P=[];
  for(var i=0;i<n;i++){ var t=a0+i*2*Math.PI/n; P.push({x:c.x+R*Math.cos(t),y:c.y+R*Math.sin(t)}); }
  return P; }
function polEdgeVerts(p1,p2,n){ var ex=p2.x-p1.x,ey=p2.y-p1.y,L=Math.hypot(ex,ey); if(L<1e-12) return null;
  var ang=Math.atan2(ey,ex),ap=L/(2*Math.tan(Math.PI/n)),R=L/(2*Math.sin(Math.PI/n)),c={x:(p1.x+p2.x)/2-ap*Math.sin(ang),y:(p1.y+p2.y)/2+ap*Math.cos(ang)},a0=Math.atan2(p1.y-c.y,p1.x-c.x),P=[];
  for(var i=0;i<n;i++){ var t=a0+i*2*Math.PI/n; P.push({x:c.x+R*Math.cos(t),y:c.y+R*Math.sin(t)}); }
  P[0]={x:p1.x,y:p1.y}; P[1]={x:p2.x,y:p2.y}; return {P:P,c:c,L:L}; }
function polAdd(P,msg){ P=P.slice(); P.push({x:P[0].x,y:P[0].y}); snapshot(); addE({tp:'pl',pts:P,closed:true},true); log(msg,'ok'); }
function polDraw(ctx,P,circ){
  ctx.save(); ctx.strokeStyle='#00d4ff'; ctx.lineWidth=1.2; ctx.setLineDash([]); ctx.globalAlpha=.85; ctx.beginPath();
  P.forEach(function(p,i){ var s=w2s(p.x,p.y); if(i) ctx.lineTo(s.x,s.y); else ctx.moveTo(s.x,s.y); }); ctx.closePath(); ctx.stroke();
  if(circ){ var c=w2s(circ.x,circ.y); ctx.globalAlpha=.45; ctx.setLineDash([4,4]); ctx.lineWidth=1; ctx.strokeStyle='#8fa6c8'; ctx.beginPath(); ctx.arc(c.x,c.y,circ.r*S.vp.sc,0,2*Math.PI); ctx.stroke(); }
  ctx.restore(); }
NC.polygon={
  init:function(ds){ ds.phase='n'; ds.pts=[]; },
  opts:function(ds){ return ds.phase==='c'?[['Aresta','A']]:ds.phase==='m'?[['Inscrito no círculo','I'],['Circunscrito ao círculo','C']]:[]; },
  prompt:function(ds){ return {
    n:'POLYGON Insira o número de lados <'+(S.polN||4)+'>:',
    c:'Especifique o centro do polígono ou [Aresta]:',
    m:'Insira uma opção [Inscrito no círculo/Circunscrito ao círculo] <'+(S.polM==='cc'?'C':'I')+'>:',
    r:'Especifique o raio do círculo:',
    e1:'Especifique o primeiro ponto da aresta:',
    e2:'Especifique o segundo ponto da aresta:'}[ds.phase]; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y},n=ds.n;
    if(ds.phase==='n'){ log('Digite o número de lados (3 a 1024) e Enter — Enter sozinho usa '+(S.polN||4)+'.','er'); return; }
    if(ds.phase==='c'){ ds.c=p; ds.pts=[p]; ds.phase='m'; return; }
    if(ds.phase==='m'){ log('Escolha I (inscrito) ou C (circunscrito) — Enter usa '+(S.polM==='cc'?'C':'I')+'.','er'); return; }
    if(ds.phase==='r'){ var r=Math.hypot(p.x-ds.c.x,p.y-ds.c.y); if(r<1e-9) return;
      polAdd(polVerts(ds.c,r,n,ds.m,Math.atan2(p.y-ds.c.y,p.x-ds.c.x)),'Polígono de '+n+' lados ('+(ds.m==='cc'?'circunscrito':'inscrito')+', raio '+gNum(r)+').'); ncEnd(); return; }
    if(ds.phase==='e1'){ ds.p1=p; ds.pts=[p]; ds.phase='e2'; return; }
    if(ds.phase==='e2'){ var G=polEdgeVerts(ds.p1,p,n); if(!G){ log('O segundo ponto deve ser diferente do primeiro.','er'); return; }
      polAdd(G.P,'Polígono de '+n+' lados (aresta '+gNum(G.L)+').'); ncEnd(); } },
  input:function(ds,u,raw){ var U=cadTyped(raw);
    if(ds.phase==='n'){ var n=u===''?(S.polN||4):Number(String(raw).replace(',','.'));
      if(!(n>=3&&n<=1024&&Math.floor(n)===n)){ log('O número de lados deve ser inteiro, de 3 a 1024.','er'); return true; }
      ds.n=S.polN=n; ds.phase='c'; return true; }
    if(ds.phase==='c'&&(U==='A'||U==='E'||U==='ARESTA'||U==='EDGE')){ ds.phase='e1'; return true; }
    if(ds.phase==='m'){ if(u===''){ ds.m=S.polM==='cc'?'cc':'ic'; }
      else if(U==='I'||U==='INSCRITO'||U==='INSCRIBED') ds.m='ic'; else if(U==='C'||U==='CIRCUNSCRITO'||U==='CIRCUMSCRIBED') ds.m='cc';
      else { log('Opção inválida: digite I ou C.','er'); return true; }
      S.polM=ds.m; ds.phase='r'; return true; }
    if(ds.phase==='r'){ var pp=/[<@]/.test(raw)?ncPointFrom(raw,ds.c):null; /* número = raio (12,5 é decimal); @ ou < = ponto */
      if(pp){ this.click(ds,pp); return true; }
      var r=ncNum(raw); if(r===null||!(r>0)){ log('Digite o raio (número maior que zero) ou clique.','er'); return true; }
      polAdd(polVerts(ds.c,r,ds.n,ds.m,ds.m==='cc'?-Math.PI/2:-Math.PI/2+Math.PI/ds.n),'Polígono de '+ds.n+' lados ('+(ds.m==='cc'?'circunscrito':'inscrito')+', raio '+gNum(r)+').'); ncEnd(); return true; }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.phase==='e2'?ds.p1:null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(!hp) return;
    if(ds.phase==='r'&&ds.c){ var r=Math.hypot(hp.x-ds.c.x,hp.y-ds.c.y); if(r<1e-9) return;
      polDraw(ctx,polVerts(ds.c,r,ds.n,ds.m,Math.atan2(hp.y-ds.c.y,hp.x-ds.c.x)),{x:ds.c.x,y:ds.c.y,r:r}); ncRubber(ctx,ds.c,hp); ncLabel(ctx,hp,'R '+gNum(r)); }
    if(ds.phase==='e2'&&ds.p1){ var G=polEdgeVerts(ds.p1,hp,ds.n); if(G){ polDraw(ctx,G.P,null); ncLabel(ctx,hp,gNum(G.L)); } } }
};
NC['-polygon']=NC.polygon;   // scripts (POLYGON/-POLYGON) usam a mesma sequência
function startPolygon(){ setTool('polygon'); }

// ── opções clicáveis na linha de comando (como no AutoCAD) ─────────────
(function(){
  var lp=logp; logp=function(msg){ var r=lp.apply(this,arguments);
    var ds=S.ds,def=ds&&NC[ds.cmd],el=document.getElementById('cmdlbl');
    if(!el||!def||!def.opts) return r; var O=def.opts(ds); if(!O||!O.length) return r;
    var s=String(msg),i0=s.indexOf('['),i1=s.indexOf(']',i0); if(i0<0||i1<0) return r;
    el.textContent=''; el.appendChild(document.createTextNode(s.slice(0,i0+1)));
    var body=s.slice(i0+1,i1),pos=0;
    O.forEach(function(o,k){ var j=body.indexOf(o[0],pos); if(j<0) return;
      if(j>pos) el.appendChild(document.createTextNode(body.slice(pos,j)));
      var sp=document.createElement('span'); sp.className='cmd-opt'; sp.textContent=o[0]; sp.setAttribute('data-k',o[1]); sp.title='Clique ou digite '+o[1];
      sp.addEventListener('mousedown',function(ev){ ev.preventDefault(); ev.stopPropagation(); cmdSubmit(o[1]); var ci=document.getElementById('cmdinput'); if(ci) ci.focus(); });
      el.appendChild(sp); pos=j+o[0].length; });
    el.appendChild(document.createTextNode(body.slice(pos)+s.slice(i1)));
    return r; };
})();
