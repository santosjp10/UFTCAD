/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.26 — CÍRCULO: MÉTODOS DE CONSTRUÇÃO (como no AutoCAD/ZWCAD)
   • Botão Círculo com seta ▾: Centro, Raio · Centro, Diâmetro ·
     2 Pontos · 3 Pontos · Tangente, Tangente, Raio (TTR) ·
     Tangente, Tangente, Tangente (TTT).
   • Centro, Raio continua no comando clássico (C); os demais usam o
     comando novo "circm". Pela linha de comando, C aceita as opções do
     AutoCAD: [3P/2P/TTR] no centro e D (diâmetro) depois do centro.
   • TTR/TTT: tangência a linhas (como retas), círculos, arcos (como
     círculos) e lados de polilinhas/retângulos; das soluções possíveis,
     vale a de pontos de tangência mais próximos dos cliques.
   ═══════════════════════════════════════════════════════════════════ */
var CIRC_MET=[
  {id:'cr', nm:'Centro, Raio'},
  {id:'cd', nm:'Centro, Diâmetro'},
  {sep:1},
  {id:'2p', nm:'2 Pontos'},
  {id:'3p', nm:'3 Pontos'},
  {sep:1},
  {id:'ttr',nm:'Tangente, Tangente, Raio'},
  {id:'ttt',nm:'Tangente, Tangente, Tangente'}
];
var CIRC_DICA={cr:'Clique o centro e um ponto do contorno, ou digite o raio.',cd:'Clique o centro e digite o diâmetro (ou clique a distância do diâmetro).',
  '2p':'Clique as duas pontas de um diâmetro.','3p':'Clique três pontos por onde o círculo passa.',
  ttr:'Clique dois objetos (linha, círculo, arco ou lado de polilinha) perto de onde o círculo deve tocá-los e digite o raio.',
  ttt:'Clique três objetos perto de onde o círculo deve tocá-los.'};
var CIRC_LAST=(function(){ try{ var v=localStorage.getItem('educad-circulo-metodo'); return v&&CIRC_MET.some(function(m){ return m.id===v; })?v:'cr'; }catch(e){ return 'cr'; } })();
var CIRC_LASTR=null;
function circMetodo(id){ return CIRC_MET.filter(function(m){ return m.id===id; })[0]||null; }

// ── GEOMETRIA ───────────────────────────────────────────────────────────────
function circ3P(a,b,c){ var D=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y)); if(Math.abs(D)<1e-12*Math.max(1,Math.abs(a.x)+Math.abs(b.x)+Math.abs(c.x)+Math.abs(a.y)+Math.abs(b.y)+Math.abs(c.y))) return null;
  var a2=a.x*a.x+a.y*a.y,b2=b.x*b.x+b.y*b.y,c2=c.x*c.x+c.y*c.y,cx=(a2*(b.y-c.y)+b2*(c.y-a.y)+c2*(a.y-b.y))/D,cy=(a2*(c.x-b.x)+b2*(a.x-c.x)+c2*(b.x-a.x))/D;
  return {cx:cx,cy:cy,r:Math.hypot(a.x-cx,a.y-cy)}; }
function circ2P(a,b){ var r=Math.hypot(b.x-a.x,b.y-a.y)/2; return r>1e-12?{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,r:r}:null; }
// objeto clicado → primitiva de tangência (reta infinita ou circunferência), com o ponto do clique
function circTanObj(pt){
  var best=null,bd=1e18;
  for(var i=S.ents.length-1;i>=0;i--){ var e=S.ents[i]; if(['line','circ','arc','pl','rect'].indexOf(e.tp)<0||!hitEnt(e,pt.x,pt.y)) continue;
    var P=(typeof teCutPrims==='function')?teCutPrims(e):[];
    P.forEach(function(c){ var d;
      if(c.k==='l'){ var dx=c.x2-c.x1,dy=c.y2-c.y1,L2=dx*dx+dy*dy; if(L2<1e-18) return; var t=Math.max(0,Math.min(1,((pt.x-c.x1)*dx+(pt.y-c.y1)*dy)/L2)); d=Math.hypot(c.x1+t*dx-pt.x,c.y1+t*dy-pt.y); }
      else d=Math.abs(Math.hypot(pt.x-c.cx,pt.y-c.cy)-c.r);
      if(d<bd){ bd=d; best={id:e.id,p:{x:pt.x,y:pt.y},k:c.k==='l'?'l':'c',x1:c.x1,y1:c.y1,x2:c.x2,y2:c.y2,cx:c.cx,cy:c.cy,r:c.r}; } }); }
  if(best&&best.k==='l'){ var L=Math.hypot(best.x2-best.x1,best.y2-best.y1); best.nx=-(best.y2-best.y1)/L; best.ny=(best.x2-best.x1)/L; best.d=-(best.nx*best.x1+best.ny*best.y1); }
  return best;
}
// ponto de tangência de um círculo (cx,cy,r) com o objeto
function circTanPt(o,C){
  if(o.k==='l'){ var s=o.nx*C.cx+o.ny*C.cy+o.d; return {x:C.cx-s*o.nx,y:C.cy-s*o.ny}; }
  var dx=C.cx-o.cx,dy=C.cy-o.cy,d=Math.hypot(dx,dy); if(d<1e-12) return {x:o.cx+o.r,y:o.cy};
  return {x:o.cx+o.r*dx/d,y:o.cy+o.r*dy/d};
}
// resíduos de tangência para (cx,cy,r) com sinais escolhidos
function circRes(o,x,y,r,s){ if(o.k==='l') return o.nx*x+o.ny*y+o.d-s*r; var dx=x-o.cx,dy=y-o.cy,q=o.r+s*r; return (dx*dx+dy*dy-q*q)/(2*Math.max(o.r,1e-9)); }
// Newton para n incógnitas (2: centro com r fixo; 3: centro e raio)
function circNewton(objs,sg,x0,rFix){
  var n=rFix===undefined?3:2,v=[x0.cx,x0.cy,x0.r];
  for(var it=0;it<60;it++){
    var r=rFix===undefined?v[2]:rFix,F=objs.map(function(o,i){ return circRes(o,v[0],v[1],r,sg[i]); }),J=[],h=1e-7*Math.max(1,Math.abs(v[0])+Math.abs(v[1])+Math.abs(r));
    for(var i=0;i<n;i++){ var w=v.slice(); w[i]+=h; var rr=rFix===undefined?w[2]:rFix; J.push(objs.map(function(o,k){ return (circRes(o,w[0],w[1],rr,sg[k])-F[k])/h; })); }
    var M=objs.map(function(o,k){ var row=[]; for(var i=0;i<n;i++) row.push(J[i][k]); row.push(-F[k]); return row; });
    for(var c=0;c<n;c++){ var piv=c; for(var r2=c+1;r2<n;r2++) if(Math.abs(M[r2][c])>Math.abs(M[piv][c])) piv=r2; var tmp=M[c]; M[c]=M[piv]; M[piv]=tmp; if(Math.abs(M[c][c])<1e-14) return null;
      for(var r3=0;r3<n;r3++) if(r3!==c){ var f=M[r3][c]/M[c][c]; for(var k2=c;k2<=n;k2++) M[r3][k2]-=f*M[c][k2]; } }
    var step=0; for(var j=0;j<n;j++){ var dv=M[j][n]/M[j][j]; v[j]+=dv; step=Math.max(step,Math.abs(dv)); }
    if(!v.every(isFinite)) return null;
    if(step<1e-11*Math.max(1,Math.abs(v[0])+Math.abs(v[1]))) break;
  }
  var R=rFix===undefined?v[2]:rFix; if(!(R>1e-9)) return null;
  if(objs.some(function(o,i){ return Math.abs(circRes(o,v[0],v[1],R,sg[i]))>1e-6*Math.max(1,R); })) return null;
  return {cx:v[0],cy:v[1],r:R};
}
// resolve TTR (rFix) ou TTT: todas as combinações de lado, vários pontos de partida; escolhe pelos cliques
function circTangente(objs,rFix){
  var n=objs.length,sols=[],combos=[],k;
  for(k=0;k<(1<<n);k++){ var s=[]; for(var i=0;i<n;i++) s.push((k>>i)&1?1:-1); combos.push(s); }
  var P=objs.map(function(o){ return o.p; }),cx=P.reduce(function(a,p){ return a+p.x; },0)/n,cy=P.reduce(function(a,p){ return a+p.y; },0)/n;
  var sc=Math.max(1e-6,P.reduce(function(a,p){ return Math.max(a,Math.hypot(p.x-cx,p.y-cy)); },0)),seeds=[{cx:cx,cy:cy,r:rFix||sc}];
  for(k=0;k<8;k++){ var a=k*Math.PI/4; seeds.push({cx:cx+sc*Math.cos(a),cy:cy+sc*Math.sin(a),r:rFix||sc*0.6}); seeds.push({cx:cx+2*sc*Math.cos(a),cy:cy+2*sc*Math.sin(a),r:rFix||sc*1.5}); }
  objs.forEach(function(o){ if(o.k==='c'){ seeds.push({cx:o.cx,cy:o.cy,r:rFix||o.r*0.5}); seeds.push({cx:o.cx,cy:o.cy,r:rFix||o.r*1.5}); } });
  combos.forEach(function(sg){ seeds.forEach(function(s0){ var C=circNewton(objs,sg,s0,rFix);
    if(C&&!sols.some(function(q){ return Math.hypot(q.cx-C.cx,q.cy-C.cy)<1e-6*Math.max(1,C.r)&&Math.abs(q.r-C.r)<1e-6*Math.max(1,C.r); })) sols.push(C); }); });
  // descarta "soluções" que coincidem com um círculo dado (tangente a si mesmo)
  sols=sols.filter(function(C){ return !objs.some(function(o){ return o.k==='c'&&Math.hypot(o.cx-C.cx,o.cy-C.cy)<1e-6*Math.max(1,C.r)&&Math.abs(o.r-C.r)<1e-6*Math.max(1,C.r); }); });
  // TTR entre duas retas paralelas com raio = metade da distância: infinitas soluções — vale a dos cliques
  if(!sols.length&&rFix!==undefined&&n===2&&objs[0].k==='l'&&objs[1].k==='l'&&Math.abs(objs[0].nx*objs[1].ny-objs[0].ny*objs[1].nx)<1e-9){
    var o0=objs[0],o1=objs[1],sgn=(o0.nx*o1.nx+o0.ny*o1.ny)>0?1:-1,d1=o1.d*sgn,gap=Math.abs(o0.d-d1);
    if(Math.abs(gap/2-rFix)<1e-7*Math.max(1,rFix)){ var mx=(o0.p.x+o1.p.x)/2,my=(o0.p.y+o1.p.y)/2,dm=(o0.nx*mx+o0.ny*my+(o0.d+d1)/2); return {cx:mx-dm*o0.nx,cy:my-dm*o0.ny,r:rFix,score:0}; } }
  if(!sols.length) return null;
  sols.forEach(function(C){ C.score=objs.reduce(function(a,o){ var t=circTanPt(o,C); return a+Math.hypot(t.x-o.p.x,t.y-o.p.y); },0); });
  sols.sort(function(a,b){ return a.score-b.score; });
  return sols[0];
}

// ── COMANDO circm ───────────────────────────────────────────────────────────
NC.circm={
  init:function(ds){ var id=S._circMet&&S._circMet!=='cr'?S._circMet:'cd'; ds.met=id; ds.pts=[]; ds.objs=[];
    ds.phase={cd:'c',cdD:'dia','2p':'p1','3p':'p1',ttr:'t1',ttt:'t1'}[id]||'c';
    if(S._circC){ ds.C=S._circC; ds.pts=[ds.C]; ds.phase='dia'; }
    log('Círculo — '+circMetodo(id).nm+': '+CIRC_DICA[id],'inf'); },
  prompt:function(ds){ var m=circMetodo(ds.met).nm; return {
    c:'CÍRCULO ('+m+') Especifique o centro:',dia:'Especifique o diâmetro do círculo (digite ou clique):',
    p1:'CÍRCULO ('+m+') Especifique o primeiro ponto'+(ds.met==='2p'?' do diâmetro:':' do círculo:'),p2:'Especifique o segundo ponto'+(ds.met==='2p'?' do diâmetro:':' do círculo:'),p3:'Especifique o terceiro ponto do círculo:',
    t1:'CÍRCULO ('+m+') Selecione o primeiro objeto (clique perto do ponto de tangência):',t2:'Selecione o segundo objeto tangente:',t3:'Selecione o terceiro objeto tangente:',
    rad:'Especifique o raio do círculo'+(CIRC_LASTR?' <'+gNum(+CIRC_LASTR.toFixed(4))+'>':'')+' (digite, ou clique dois pontos):',rad2:'Especifique o segundo ponto da distância do raio:'}[ds.phase]; },
  make:function(ds,C){
    if(!C||!(C.r>1e-9)){ log(ds.met==='3p'?'Os três pontos estão alinhados: não há círculo que passe por eles.':ds.met==='ttr'?'Não existe círculo com esse raio tangente aos dois objetos. Tente outro raio.':ds.met==='ttt'?'Não foi possível achar um círculo tangente aos três objetos.':'Círculo inválido.','er'); return false; }
    snapshot(); addE({tp:'circ',cx:C.cx,cy:C.cy,r:C.r},true); CIRC_LASTR=C.r;
    log('Círculo ('+circMetodo(ds.met).nm+'): centro ('+gNum(+C.cx.toFixed(4))+'; '+gNum(+C.cy.toFixed(4))+'), r='+C.r.toFixed(3)+'  ⌀='+(2*C.r).toFixed(3)+'.','ok');
    ncEnd(); renderAll(); return true; },
  pickObj:function(ds,pt){ var o=circTanObj(pt); if(!o){ log('Clique sobre uma linha, círculo, arco ou lado de polilinha.','er'); return false; }
    ds.objs.push(o); ds.pts=[pt]; if(S.sel.indexOf(o.id)<0) S.sel.push(o.id); return true; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    switch(ds.phase){
      case 'c': ds.C=p; ds.pts=[p]; ds.phase='dia'; return;
      case 'dia': this.make(ds,{cx:ds.C.x,cy:ds.C.y,r:Math.hypot(p.x-ds.C.x,p.y-ds.C.y)/2}); return;
      case 'p1': ds.A=p; ds.pts=[p]; ds.phase='p2'; return;
      case 'p2': if(ds.met==='2p'){ this.make(ds,circ2P(ds.A,p)); return; } ds.B=p; ds.pts=[p]; ds.phase='p3'; return;
      case 'p3': if(!this.make(ds,circ3P(ds.A,ds.B,p))) return; return;
      case 't1': if(this.pickObj(ds,p)) ds.phase='t2'; renderAll(); return;
      case 't2': if(this.pickObj(ds,p)){ if(ds.objs[0].id===ds.objs[1].id&&ds.objs[0].k==='l'&&ds.objs[1].k==='l'&&Math.abs(ds.objs[0].nx*ds.objs[1].ny-ds.objs[0].ny*ds.objs[1].nx)<1e-12&&Math.abs(ds.objs[0].d-ds.objs[1].d)<1e-9){ ds.objs.pop(); log('Escolha um segundo objeto diferente.','er'); return; } ds.phase=ds.met==='ttr'?'rad':'t3'; } renderAll(); return;
      case 't3': if(this.pickObj(ds,p)){ if(!this.make(ds,circTangente(ds.objs))){ ds.objs.pop(); } } return;
      case 'rad': ds.R1=p; ds.pts=[p]; ds.phase='rad2'; return;
      case 'rad2': var r=Math.hypot(p.x-ds.R1.x,p.y-ds.R1.y); if(!this.make(ds,circTangente(ds.objs,r))){ ds.phase='rad'; ds.pts=[]; } return;
    }
  },
  input:function(ds,u,raw){
    var ph=ds.phase;
    if(ph==='dia'||ph==='rad'){
      if(u===''&&ph==='rad'&&CIRC_LASTR){ this.make(ds,circTangente(ds.objs,CIRC_LASTR)); return true; }
      if(u==='') return false;
      var t=String(raw).trim();
      if(/^\d+([.,]\d+)?$/.test(t)){ var n=parseFloat(t.replace(',','.')); if(n>0){ if(ph==='dia') this.make(ds,{cx:ds.C.x,cy:ds.C.y,r:n/2}); else this.make(ds,circTangente(ds.objs,n)); return true; } }
    }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true;
  },
  preview:function(ctx,ds,hp){
    if(!hp) return; var C=null;
    if(ds.phase==='dia'){ ncRubber(ctx,ds.C,hp); C={cx:ds.C.x,cy:ds.C.y,r:Math.hypot(hp.x-ds.C.x,hp.y-ds.C.y)/2}; }
    else if(ds.phase==='p2'){ ncRubber(ctx,ds.A,hp); C=ds.met==='2p'?circ2P(ds.A,hp):null; }
    else if(ds.phase==='p3'){ C=circ3P(ds.A,ds.B,hp); }
    else if(ds.phase==='rad2'){ ncRubber(ctx,ds.R1,hp); }
    if(C&&C.r>0){ ctx.save(); ctx.globalAlpha=.85; drawE(ctx,{id:'circghost',tp:'circ',cx:C.cx,cy:C.cy,r:C.r,ly:S.curLy,col:S.style.col},true); ctx.restore(); ncLabel(ctx,hp,'R '+gNum(+C.r.toFixed(3))); }
    if(ds.objs&&ds.objs.length){ ctx.save(); ctx.fillStyle='#ffb020'; ds.objs.forEach(function(o){ var s=w2s(o.p.x,o.p.y); ctx.beginPath(); ctx.arc(s.x,s.y,4,0,Math.PI*2); ctx.fill(); }); ctx.restore(); }
  }
};

// opções digitadas no comando C clássico (como no AutoCAD): [3P/2P/TTR] no centro; D depois do centro
function circOption(v){
  var u=String(v||'').trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  if(!u) return false;
  var noCenter=!(S.ds&&S.ds.pts&&S.ds.pts.length);
  if(noCenter&&(u==='3P'||u==='2P'||u==='TTR'||u==='TTT'||u==='T')){ circRun(u==='T'?'ttr':u.toLowerCase(),true); return true; }
  if(!noCenter&&(u==='D'||u==='DIAMETRO'||u==='DIAMETER')){ var c=S.ds.pts[0]; S._circC={x:c.x,y:c.y}; S._circMet='cd'; S.ds=null; setTool('circm'); S._circMet=null; S._circC=null; return true; }
  return false;
}
function circRun(id,keepLast){
  id=id||CIRC_LAST; if(!circMetodo(id)) return;
  if(!keepLast){ CIRC_LAST=id; try{ localStorage.setItem('educad-circulo-metodo',id); }catch(e){} circBtnSync(); }
  circMenuClose();
  if(id==='cr'){ setTool('circle'); log('Círculo — Centro, Raio: '+CIRC_DICA.cr+' Opções: 3P, 2P, TTR; depois do centro, D = diâmetro.','inf'); return; }
  if(S.ds&&S.tool!=='select') setTool('select');
  S._circMet=id; setTool('circm'); S._circMet=null;
}
(function(){
  // a ferramenta circm é do motor novo; liga a opção digitada no comando C clássico
  var ok=onCmdKey; onCmdKey=function(e){
    if(e&&e.key==='Enter'&&S.tool==='circle'){ var ci=document.getElementById('cmdinput'),v=ci?ci.value.trim():''; if(v&&circOption(v)){ ci.value=''; return; } }
    return ok.apply(this,arguments);
  };
})();

// ── ÍCONES, BOTÃO COM SETA E MENU ───────────────────────────────────────────
function circMetIcon(id){
  var C='<circle cx="12" cy="12" r="7.5"/>',dot=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="2" fill="#ffb020" stroke="none"/>'; },cen='<path d="M10 12h4M12 10v4" stroke="#ffb020" stroke-width="1.6"/>';
  var k={cr:C+cen+'<path d="M12 12 L17.3 6.7" stroke="#ffb020" stroke-width="1.4"/>',
    cd:C+cen+'<path d="M6.7 17.3 L17.3 6.7" stroke="#ffb020" stroke-width="1.4"/>',
    '2p':C+dot(4.5,12)+dot(19.5,12)+'<path d="M4.5 12 H19.5" stroke-width=".8" stroke-dasharray="1.5 1.5"/>',
    '3p':C+dot(12,4.5)+dot(5.5,15.8)+dot(18.5,15.8),
    ttr:'<circle cx="12" cy="10" r="5.5"/><path d="M2 21 L22 21 M3 2 L3 21" stroke-width="1.2"/>'+dot(3,10)+dot(12,15.5)+'<path d="M12 10 L15.9 6.1" stroke="#ffb020" stroke-width="1.3"/>',
    ttt:'<circle cx="12" cy="13.2" r="4.6"/><path d="M2 21.5 L22 21.5 M3.5 21.5 L12 4 L20.5 21.5" stroke-width="1.2"/>'+dot(12,17.8)+dot(7.9,11.2)+dot(16.1,11.2)}[id]||C;
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+k+'</svg>';
}
function circBtnSync(){
  var b=document.getElementById('rb-circle'); if(!b) return; var m=circMetodo(CIRC_LAST);
  var ic=b.querySelector('svg.circ-ic'); if(ic){ var t=document.createElement('div'); t.innerHTML=circMetIcon(CIRC_LAST); var n=t.firstChild; n.setAttribute('class','circ-ic'); ic.parentNode.replaceChild(n,ic); }
  b.title='Círculo — '+m.nm+' (clique); na seta ▾, os métodos: centro e raio, centro e diâmetro, 2 pontos, 3 pontos, TTR e TTT — C';
}
function circMenuClose(){ var m=document.getElementById('circ-menu'); if(m) m.classList.remove('show'); var c=document.getElementById('rb-circle-dd'); if(c) c.classList.remove('on'); }
function circMenuOpen(){
  if(typeof arcMenuClose==='function') arcMenuClose();
  var m=document.getElementById('circ-menu'),b=document.getElementById('rb-circle'); if(!m||!b) return;
  Array.prototype.forEach.call(m.querySelectorAll('.am-it'),function(it){ it.classList.toggle('cur',it.dataset.met===CIRC_LAST); });
  m.classList.add('show'); var r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
  var x=Math.max(4,Math.min(r.left,window.innerWidth-w-4)),y=r.bottom+2; if(y+h>window.innerHeight-4) y=Math.max(4,r.top-h-2);
  m.style.left=x+'px'; m.style.top=y+'px'; document.getElementById('rb-circle-dd').classList.add('on');
  var cur=m.querySelector('.am-it.cur')||m.querySelector('.am-it'); if(cur) cur.focus();
}
window.addEventListener('load',function(){
  var b=document.getElementById('rb-circle'); if(!b) return;
  var ic=b.querySelector('svg'); if(ic) ic.setAttribute('class','circ-ic');
  b.removeAttribute('onclick'); b.classList.add('rb-split');
  var dd=document.createElement('span'); dd.id='rb-circle-dd'; dd.className='rb-dd'; dd.title='Métodos de construção do círculo'; dd.textContent='▾'; b.appendChild(dd);
  b.addEventListener('click',function(ev){ if(ev.target===dd||dd.contains(ev.target)){ ev.stopPropagation(); var m=document.getElementById('circ-menu'); if(m.classList.contains('show')) circMenuClose(); else circMenuOpen(); return; } circRun(CIRC_LAST); });
  b.addEventListener('contextmenu',function(ev){ ev.preventDefault(); circMenuOpen(); });
  var m=document.createElement('div'); m.id='circ-menu'; m.className='cad-menu'; m.setAttribute('role','menu');
  m.innerHTML='<div class="am-h">Círculo — método de construção</div>'+CIRC_MET.map(function(x){ return x.sep?'<div class="am-sep"></div>':'<div class="am-it" role="menuitem" tabindex="-1" data-met="'+x.id+'" title="'+CIRC_DICA[x.id]+'">'+circMetIcon(x.id)+'<span>'+x.nm+'</span></div>'; }).join('');
  document.body.appendChild(m);
  m.addEventListener('click',function(ev){ var it=ev.target.closest('.am-it'); if(it) circRun(it.dataset.met); });
  m.addEventListener('keydown',function(ev){ var its=Array.prototype.slice.call(m.querySelectorAll('.am-it')),i=its.indexOf(document.activeElement);
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ ev.preventDefault(); its[(i+(ev.key==='ArrowDown'?1:-1)+its.length)%its.length].focus(); }
    else if(ev.key==='Enter'&&i>=0){ ev.preventDefault(); circRun(its[i].dataset.met); }
    else if(ev.key==='Escape'){ ev.preventDefault(); circMenuClose(); }
    ev.stopPropagation(); });
  document.addEventListener('mousedown',function(ev){ if(!m.classList.contains('show')) return; if(m.contains(ev.target)||ev.target.id==='rb-circle-dd') return; circMenuClose(); },true);
  window.addEventListener('resize',circMenuClose);
  // abrir o menu do arco fecha o do círculo
  if(typeof arcMenuOpen==='function'){ var ao=arcMenuOpen; arcMenuOpen=function(){ circMenuClose(); return ao.apply(this,arguments); }; }
  circBtnSync();
});
