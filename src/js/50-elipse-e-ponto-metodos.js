/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.27 — ELIPSE E PONTO COM MÉTODOS (como no AutoCAD/ZWCAD)
   • Peça genérica "botão com seta ▾ + menu" (cadSplit), usada daqui em
     diante; abrir um menu fecha os outros (inclusive Arco e Círculo).
   • Elipse ▾: Centro (comando EL) · Eixo, Fim · Arco elíptico ·
     Isocírculo (perspectiva isométrica: planos Superior, Esquerdo e
     Direito). EL digitado aceita [Arco/Eixo/Isocírculo].
   • Ponto ▾: Múltiplos pontos · Dividir (DIVIDE/DIV) · Medir
     (MEASURE/ME) — em linhas, arcos, círculos, elipses e arcos
     elípticos, polilinhas (com arcos), retângulos e splines; opção
     [Bloco] (alinhado ou não ao objeto), como no AutoCAD.
   ═══════════════════════════════════════════════════════════════════ */
var CAD_SPLITS=[];
function cadMenusClose(except){
  CAD_SPLITS.forEach(function(m){ if(m!==except) m.close(); });
  if(except!=='arc'&&typeof arcMenuClose==='function') arcMenuClose();
  if(except!=='circ'&&typeof circMenuClose==='function') circMenuClose();
}
// botão com seta ▾ e menu de métodos
function cadSplit(cfg){
  var M={cfg:cfg,last:null};
  try{ var v=localStorage.getItem(cfg.key); M.last=v&&cfg.items.some(function(x){ return x.id===v; })?v:cfg.def; }catch(e){ M.last=cfg.def; }
  M.item=function(id){ return cfg.items.filter(function(x){ return x.id===id; })[0]||null; };
  M.close=function(){ var m=document.getElementById(cfg.menu); if(m) m.classList.remove('show'); var c=document.getElementById(cfg.btn+'-dd'); if(c) c.classList.remove('on'); };
  M.sync=function(){ var b=document.getElementById(cfg.btn); if(!b) return; var it=M.item(M.last);
    var ic=b.querySelector('svg.split-ic'); if(ic){ var t=document.createElement('div'); t.innerHTML=cfg.icon(M.last); var n=t.firstChild; n.setAttribute('class','split-ic'); ic.parentNode.replaceChild(n,ic); }
    b.title=cfg.title+' — '+it.nm+' (clique); na seta ▾, '+cfg.resumo+' — '+cfg.cmd; };
  M.run=function(id,keep){ id=id||M.last; if(!M.item(id)) return; if(!keep){ M.last=id; try{ localStorage.setItem(cfg.key,id); }catch(e){} M.sync(); } M.close(); cfg.run(id); };
  M.open=function(){ cadMenusClose(M); var m=document.getElementById(cfg.menu),b=document.getElementById(cfg.btn); if(!m||!b) return;
    Array.prototype.forEach.call(m.querySelectorAll('.am-it'),function(it){ it.classList.toggle('cur',it.dataset.met===M.last); });
    m.classList.add('show'); var r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,x=Math.max(4,Math.min(r.left,window.innerWidth-w-4)),y=r.bottom+2; if(y+h>window.innerHeight-4) y=Math.max(4,r.top-h-2);
    m.style.left=x+'px'; m.style.top=y+'px'; document.getElementById(cfg.btn+'-dd').classList.add('on');
    var cur=m.querySelector('.am-it.cur')||m.querySelector('.am-it'); if(cur) cur.focus(); };
  window.addEventListener('load',function(){
    var b=document.getElementById(cfg.btn); if(!b) return;
    var ic=b.querySelector('svg'); if(ic) ic.setAttribute('class','split-ic');
    b.removeAttribute('onclick'); b.classList.add('rb-split');
    var dd=document.createElement('span'); dd.id=cfg.btn+'-dd'; dd.className='rb-dd'; dd.title=cfg.title+': métodos'; dd.textContent='▾'; b.appendChild(dd);
    b.addEventListener('click',function(ev){ if(ev.target===dd||dd.contains(ev.target)){ ev.stopPropagation(); var m=document.getElementById(cfg.menu); if(m.classList.contains('show')) M.close(); else M.open(); return; } M.run(M.last); });
    b.addEventListener('contextmenu',function(ev){ ev.preventDefault(); M.open(); });
    var m=document.createElement('div'); m.id=cfg.menu; m.className='cad-menu'; m.setAttribute('role','menu');
    m.innerHTML='<div class="am-h">'+cfg.title+' — '+cfg.cabec+'</div>'+cfg.items.map(function(x){ return x.sep?'<div class="am-sep"></div>':'<div class="am-it" role="menuitem" tabindex="-1" data-met="'+x.id+'" title="'+x.dica+'">'+cfg.icon(x.id)+'<span>'+x.nm+'</span></div>'; }).join('');
    document.body.appendChild(m);
    m.addEventListener('click',function(ev){ var it=ev.target.closest('.am-it'); if(it) M.run(it.dataset.met); });
    m.addEventListener('keydown',function(ev){ var its=Array.prototype.slice.call(m.querySelectorAll('.am-it')),i=its.indexOf(document.activeElement);
      if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ ev.preventDefault(); its[(i+(ev.key==='ArrowDown'?1:-1)+its.length)%its.length].focus(); }
      else if(ev.key==='Enter'&&i>=0){ ev.preventDefault(); M.run(its[i].dataset.met); }
      else if(ev.key==='Escape'){ ev.preventDefault(); M.close(); }
      ev.stopPropagation(); });
    document.addEventListener('mousedown',function(ev){ if(!m.classList.contains('show')) return; if(m.contains(ev.target)||ev.target.id===cfg.btn+'-dd') return; M.close(); },true);
    window.addEventListener('resize',M.close);
    M.sync();
  });
  CAD_SPLITS.push(M); return M;
}
// os menus do Arco e do Círculo também fecham os novos
window.addEventListener('load',function(){
  if(typeof arcMenuOpen==='function'){ var ao=arcMenuOpen; arcMenuOpen=function(){ CAD_SPLITS.forEach(function(m){ m.close(); }); return ao.apply(this,arguments); }; }
  if(typeof circMenuOpen==='function'){ var co=circMenuOpen; circMenuOpen=function(){ CAD_SPLITS.forEach(function(m){ m.close(); }); return co.apply(this,arguments); }; }
});
function cadTyped(v){ return String(v||'').trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }

// ══ ELIPSE ═════════════════════════════════════════════════════════════════
var ISO_PLANOS={sup:{nm:'Superior',rot:0},esq:{nm:'Esquerdo',rot:2*Math.PI/3},dir:{nm:'Direito',rot:Math.PI/3}};
var ISO_ORD=['sup','esq','dir'];
S.isoPlano=S.isoPlano||'sup';
// isocírculo de raio r (verdadeira grandeza nos eixos isométricos): semieixos r·√(3/2) e r·√(1/2)
function isoCirc(C,r,plano){ var P=ISO_PLANOS[plano]||ISO_PLANOS.sup; return {tp:'ell',cx:C.x,cy:C.y,rx:r*Math.sqrt(1.5),ry:r*Math.sqrt(0.5),rot:P.rot}; }
function ellAngToParam(e,deg){ var th=deg*Math.PI/180; return Math.atan2(e.rx*Math.sin(th),e.ry*Math.cos(th)); }
function ellPtToParam(e,p){ var lp=ellLocal(e,p.x,p.y); return Math.atan2(lp.y/e.ry,lp.x/e.rx); }
function ellAngOf(e,p){ var lp=ellLocal(e,p.x,p.y); return Math.atan2(lp.y,lp.x)*180/Math.PI; }
NC.ellm={
  init:function(ds){ var id=S._ellMet||'eixo'; ds.met=id; ds.pts=[];
    ds.phase={eixo:'a1',arco:'a1',iso:'c'}[id]||'a1';
    log('Elipse — '+ELL_SPLIT.item(id).nm+': '+ELL_SPLIT.item(id).dica,'inf'); },
  prompt:function(ds){ var pl=ISO_PLANOS[S.isoPlano].nm,m=ELL_SPLIT.item(ds.met).nm; return {
    a1:'ELIPSE ('+m+') Especifique a primeira ponta do eixo'+(ds.met==='arco'?' ou [Centro]:':':'),a2:'Especifique a outra ponta do eixo:',
    c0:'Especifique o centro do arco elíptico:',a2c:'Especifique a ponta do eixo:',
    d:'Especifique a distância até o outro eixo (semieixo):',
    sa:'Especifique o ângulo inicial (a partir da primeira ponta do eixo):',ea:'Especifique o ângulo final ou [Incluído]:',inc:'Especifique o ângulo incluído (+ anti-horário):',
    c:'ISOCÍRCULO (plano '+pl+') Especifique o centro ou [Plano]:',r:'Especifique o raio do isocírculo ou [Diâmetro/Plano] (plano '+pl+'):',dd:'Especifique o diâmetro do isocírculo:'}[ds.phase]; },
  base:function(ds,p){ var u=ds.U,rx=ds.rx,rot=Math.atan2(u.y,u.x),vx=-u.y,vy=u.x; return {tp:'ell',cx:ds.C.x,cy:ds.C.y,rx:rx,ry:p===undefined?ds.ry:Math.abs((p.x-ds.C.x)*vx+(p.y-ds.C.y)*vy),rot:rot}; },
  make:function(ds,e){ if(!e||!(e.rx>1e-9)||!(e.ry>1e-9)){ log('Elipse inválida.','er'); return false; }
    snapshot(); addE(e,true);
    var desc=ellIsArc(e)?'Arco elíptico':ds.met==='iso'?'Isocírculo (plano '+ISO_PLANOS[S.isoPlano].nm+')':'Elipse';
    log(desc+': semieixos '+e.rx.toFixed(3)+' × '+e.ry.toFixed(3)+'.','ok'); ncEnd(); renderAll(); return true; },
  axisSet:function(ds,A,B,center){ var C=center?A:{x:(A.x+B.x)/2,y:(A.y+B.y)/2},u={x:B.x-C.x,y:B.y-C.y},L;
    if(!center){ u={x:A.x-C.x,y:A.y-C.y}; } L=Math.hypot(u.x,u.y); if(L<1e-9) return false; ds.C=C; ds.rx=L; ds.U={x:u.x/L,y:u.y/L}; return true; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    switch(ds.phase){
      case 'a1': ds.A=p; ds.pts=[p]; ds.phase='a2'; return;
      case 'a2': if(!this.axisSet(ds,ds.A,p)){ log('As pontas do eixo coincidem.','er'); return; } ds.pts=[ds.C]; ds.phase='d'; return;
      case 'c0': ds.A=p; ds.pts=[p]; ds.phase='a2c'; return;
      case 'a2c': if(!this.axisSet(ds,ds.A,p,true)){ log('A ponta do eixo coincide com o centro.','er'); return; } ds.pts=[ds.C]; ds.phase='d'; return;
      case 'd': var e=this.base(ds,p); if(!(e.ry>1e-9)){ log('O outro semieixo não pode ser zero.','er'); return; }
        if(ds.met==='arco'){ ds.ry=e.ry; ds.pts=[ds.C]; ds.phase='sa'; return; } this.make(ds,e); return;
      case 'sa': ds.saDeg=ellAngOf(this.base(ds),p); ds.phase='ea'; return;
      case 'ea': this.finishArc(ds,ellAngOf(this.base(ds),p)); return;
      case 'c': ds.C=p; ds.pts=[p]; ds.phase='r'; return;
      case 'r': this.make(ds,isoCirc(ds.C,Math.hypot(p.x-ds.C.x,p.y-ds.C.y),S.isoPlano)); return;
      case 'dd': this.make(ds,isoCirc(ds.C,Math.hypot(p.x-ds.C.x,p.y-ds.C.y)/2,S.isoPlano)); return;
    }
  },
  finishArc:function(ds,endDeg){ var e=this.base(ds); e.sp=ellAngToParam(e,ds.saDeg); e.ep=ellAngToParam(e,endDeg);
    if(Math.abs(((endDeg-ds.saDeg)%360+360)%360)<1e-9){ delete e.sp; delete e.ep; } this.make(ds,e); },
  input:function(ds,u,raw){
    var U=cadTyped(raw),ph=ds.phase,t=String(raw).trim(),num=/^-?\d+([.,]\d+)?$/.test(t)?parseFloat(t.replace(',','.')):null;
    if(ph==='a1'&&ds.met==='arco'&&(U==='C'||U==='CENTRO')){ ds.phase='c0'; return true; }
    if((ph==='c'||ph==='r')&&(U==='P'||U==='PLANO')){ S.isoPlano=ISO_ORD[(ISO_ORD.indexOf(S.isoPlano)+1)%3]; log('Plano isométrico: '+ISO_PLANOS[S.isoPlano].nm+'.','inf'); return true; }
    if(ph==='r'&&(U==='D'||U==='DIAMETRO')){ ds.phase='dd'; return true; }
    if(ph==='ea'&&(U==='I'||U==='INCLUIDO')){ ds.phase='inc'; return true; }
    if(num!==null){
      if(ph==='d'&&num>0){ ds.ry=num; if(ds.met==='arco'){ ds.phase='sa'; return true; } this.make(ds,this.base(ds)); return true; }
      if(ph==='sa'){ ds.saDeg=num; ds.phase='ea'; return true; }
      if(ph==='ea'){ this.finishArc(ds,num); return true; }
      if(ph==='inc'){ this.finishArc(ds,ds.saDeg+num); return true; }
      if(ph==='r'&&num>0){ this.make(ds,isoCirc(ds.C,num,S.isoPlano)); return true; }
      if(ph==='dd'&&num>0){ this.make(ds,isoCirc(ds.C,num/2,S.isoPlano)); return true; }
    }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true;
  },
  preview:function(ctx,ds,hp){
    if(!hp) return; var g=null;
    if(ph('a2')||ph('a2c')||ph('r')||ph('dd')) ncRubber(ctx,ds.pts[ds.pts.length-1],hp);
    function ph(x){ return ds.phase===x; }
    if(ph('d')){ ncRubber(ctx,ds.C,hp); g=this.base(ds,hp); }
    else if(ph('sa')){ g=this.base(ds); ncRubber(ctx,ds.C,hp); }
    else if(ph('ea')||ph('inc')){ g=this.base(ds); g.sp=ellAngToParam(g,ds.saDeg); if(ph('ea')) g.ep=ellPtToParam(g,hp); else g.ep=g.sp+Math.PI; ncRubber(ctx,ds.C,hp); }
    else if(ph('r')) g=isoCirc(ds.C,Math.hypot(hp.x-ds.C.x,hp.y-ds.C.y),S.isoPlano);
    else if(ph('dd')) g=isoCirc(ds.C,Math.hypot(hp.x-ds.C.x,hp.y-ds.C.y)/2,S.isoPlano);
    if(g&&g.rx>0&&g.ry>0){ ctx.save(); ctx.globalAlpha=.85; g.id='ellghost'; g.ly=S.curLy; g.col=S.style.col; drawE(ctx,g,true); ctx.restore(); }
  }
};
function ellIcon(id){
  var e='<ellipse cx="12" cy="12" rx="9" ry="5.5"/>',dot=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="1.9" fill="#ffb020" stroke="none"/>'; },cen='<path d="M10.2 12h3.6M12 10.2v3.6" stroke="#ffb020" stroke-width="1.5"/>';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+({
    centro:e+cen+dot(21,12)+dot(12,6.5),
    eixo:e+dot(3,12)+dot(21,12)+dot(12,6.5)+'<path d="M3 12 H21" stroke-width=".8" stroke-dasharray="1.5 1.5"/>',
    arco:'<path d="M21 12 A9 5.5 0 1 1 12 6.5" />'+dot(21,12)+dot(12,6.5)+cen,
    iso:'<path d="M12 3 L21 8 L12 13 L3 8 Z" stroke-width="1" stroke-dasharray="1.6 1.4"/><ellipse cx="12" cy="8" rx="6.4" ry="3.7"/><path d="M3 8 V16 L12 21 V13 M21 8 V16 L12 21" stroke-width="1"/>'
  }[id]||e)+'</svg>';
}
var ELL_SPLIT=cadSplit({btn:'rb-ellipse',menu:'ell-menu',key:'educad-elipse-metodo',def:'centro',title:'Elipse',cmd:'EL',cabec:'método de construção',
  resumo:'centro, eixo e fim, arco elíptico e isocírculo',icon:ellIcon,
  items:[{id:'centro',nm:'Centro',dica:'Clique o centro, a ponta de um eixo e a distância até o outro eixo.'},
         {id:'eixo',nm:'Eixo, Fim',dica:'Clique as duas pontas de um eixo e a distância até o outro eixo.'},
         {id:'arco',nm:'Arco elíptico',dica:'Defina a elipse pelas pontas de um eixo (ou [Centro]) e depois os ângulos inicial e final.'},
         {sep:1},
         {id:'iso',nm:'Isocírculo',dica:'Círculo em perspectiva isométrica: clique o centro e o raio; [Plano] alterna Superior, Esquerdo e Direito.'}],
  run:function(id){ if(id==='centro'){ setTool('ellipse'); log('Elipse — Centro: clique o centro, a ponta de um eixo e a distância até o outro eixo. Opções: A (arco), E (eixo, fim), I (isocírculo).','inf'); return; }
    if(S.ds&&S.tool!=='select') setTool('select'); S._ellMet=id; setTool('ellm'); S._ellMet=null; }});

// ══ PONTO: DIVIDIR E MEDIR ═════════════════════════════════════════════════
// caminho de um objeto: peças retas e arcos, com comprimento acumulado
function crvPath(e){
  var P=[],closed=false,TW=Math.PI*2;
  function L(a,b){ var l=Math.hypot(b.x-a.x,b.y-a.y); if(l>1e-12) P.push({k:'l',x1:a.x,y1:a.y,x2:b.x,y2:b.y,len:l}); }
  function A(cx,cy,r,a0,da){ if(Math.abs(da)>1e-12&&r>1e-12) P.push({k:'a',cx:cx,cy:cy,r:r,a0:a0,da:da,len:Math.abs(da)*r}); }
  function poly(Q){ for(var i=1;i<Q.length;i++) L(Q[i-1],Q[i]); }
  switch(e.tp){
    case 'line': L({x:e.x1,y:e.y1},{x:e.x2,y:e.y2}); break;
    case 'arc': A(e.cx,e.cy,e.r,e.sa,((e.ea-e.sa)%TW+TW)%TW||TW); break;
    case 'circ': A(e.cx,e.cy,e.r,0,TW); closed=true; break;
    case 'rect': poly([{x:e.x,y:e.y},{x:e.x+e.w,y:e.y},{x:e.x+e.w,y:e.y+e.h},{x:e.x,y:e.y+e.h},{x:e.x,y:e.y}]); closed=true; break;
    case 'ell': poly(ellPoints(e,Math.max(90,Math.round(1440*ellSpan(e)/TW)))); closed=!ellIsArc(e); break;
    case 'spline': poly(splinePoints(e,24)); break;
    case 'pl': closed=!!e.closed;
      if(typeof plSegs==='function') plSegs(e).forEach(function(s){ if(s.kind==='arc') A(s.cx,s.cy,s.r,s.a1,s.th); else L({x:s.x1,y:s.y1},{x:s.x2,y:s.y2}); });
      else { poly(e.pts); if(e.closed) L(e.pts[e.pts.length-1],e.pts[0]); } break;
    default: return null;
  }
  if(!P.length) return null;
  var tot=P.reduce(function(s,p){ return s+p.len; },0);
  return {pieces:P,L:tot,closed:closed};
}
function crvReverse(C){ return {L:C.L,closed:C.closed,pieces:C.pieces.slice().reverse().map(function(p){ return p.k==='l'?{k:'l',x1:p.x2,y1:p.y2,x2:p.x1,y2:p.y1,len:p.len}:{k:'a',cx:p.cx,cy:p.cy,r:p.r,a0:p.a0+p.da,da:-p.da,len:p.len}; })}; }
function crvAt(C,s){
  for(var i=0;i<C.pieces.length;i++){ var p=C.pieces[i]; if(s<=p.len+1e-9||i===C.pieces.length-1){ var f=Math.max(0,Math.min(1,s/p.len));
      if(p.k==='l') return {x:p.x1+(p.x2-p.x1)*f,y:p.y1+(p.y2-p.y1)*f,a:Math.atan2(p.y2-p.y1,p.x2-p.x1)};
      var a=p.a0+p.da*f; return {x:p.cx+p.r*Math.cos(a),y:p.cy+p.r*Math.sin(a),a:a+(p.da>0?Math.PI/2:-Math.PI/2)}; }
    s-=p.len; }
  return null;
}
var DM_TYPES=['line','arc','circ','ell','pl','rect','spline'];
function dmPick(pt){ for(var i=S.ents.length-1;i>=0;i--){ var e=S.ents[i]; if(DM_TYPES.indexOf(e.tp)>=0&&hitEnt(e,pt.x,pt.y)) return e; } return null; }
// coloca marcadores (pontos ou blocos) nas posições s
function dmPlace(e,C,ss,ds,what){
  if(!ss.length){ log('Nenhuma posição: o objeto é curto demais para esse valor.','er'); return false; }
  snapshot(); var n=0;
  ss.forEach(function(s){ var q=crvAt(C,s); if(!q) return; n++;
    if(ds.blk) addE({tp:'insert',name:ds.blk,x:q.x,y:q.y,s:1,rot:ds.alinhar?q.a:0,m:false,ly:S.curLy},true);
    else addE({tp:'point',x:q.x,y:q.y,ly:S.curLy},true); });
  log(what+': '+n+' '+(ds.blk?'blocos "'+ds.blk+'"':'pontos')+' colocados (comprimento do objeto '+C.L.toFixed(3)+').','ok'); ncEnd(); renderAll(); return true;
}
function dmBlockPhases(ds,U,raw){
  if(ds.phase==='bname'){ var nm=String(raw).trim(); if(!nm) return false; if(!S.blocks||!S.blocks[nm]){ log('Bloco "'+nm+'" não existe. Blocos: '+Object.keys(S.blocks||{}).join(', '),'er'); return true; } ds.blk=nm; ds.phase='balign'; return true; }
  if(ds.phase==='balign'){ ds.alinhar=!(U==='N'||U==='NAO'); ds.phase=ds.after; return true; }
  return false;
}
NC.divide={
  init:function(ds){ ds.phase='obj'; ds.pts=[]; var pre=selEnts().filter(function(e){ return DM_TYPES.indexOf(e.tp)>=0; }); if(pre.length===1){ ds.e=pre[0]; ds.phase='n'; } },
  prompt:function(ds){ return {obj:'DIVIDE Selecione o objeto a dividir:',n:'Informe o número de segmentos ou [Bloco]:',bname:'Nome do bloco a inserir:',balign:'Alinhar o bloco com o objeto? [Sim/Não] <Sim>:'}[ds.phase]; },
  click:function(ds,pt){ if(ds.phase!=='obj') return; var e=dmPick(pt); if(!e){ log('Clique sobre uma linha, arco, círculo, elipse, polilinha, retângulo ou spline.','er'); return; } ds.e=e; S.sel=[e.id]; ds.phase='n'; renderAll(); },
  input:function(ds,u,raw){ var U=cadTyped(raw);
    if(ds.phase==='n'&&(U==='B'||U==='BLOCO'||U==='BLOCK')){ ds.after='n'; ds.phase='bname'; return true; }
    if(dmBlockPhases(ds,U,raw)) return true;
    if(ds.phase==='n'){ var t=String(raw).trim(); if(!/^\d+$/.test(t)){ log('Digite um número inteiro de segmentos (2 a 32767).','er'); return true; } var n=parseInt(t,10); if(n<2||n>32767){ log('O número de segmentos vai de 2 a 32767.','er'); return true; }
      var C=crvPath(ds.e); if(!C){ log('Objeto não suportado.','er'); return true; } var ss=[]; for(var k=C.closed?0:1;k<n;k++) ss.push(C.L*k/n); dmPlace(ds.e,C,ss,ds,'DIVIDE em '+n+' partes iguais'); return true; }
    if(ds.phase==='obj'&&u!==''){ var p=ncPointFrom(raw,null); if(p){ this.click(ds,p); return true; } }
    return false; },
  preview:function(ctx,ds,hp){ if(ds.e&&ds.phase==='n'){ var C=crvPath(ds.e),t=String((document.getElementById('cmdinput')||{}).value||'').trim(); if(C&&/^\d+$/.test(t)){ var n=parseInt(t,10); if(n>=2&&n<=500){ ctx.save(); ctx.fillStyle='#ffb020'; for(var k=C.closed?0:1;k<n;k++){ var q=crvAt(C,C.L*k/n),s=w2s(q.x,q.y); ctx.beginPath(); ctx.arc(s.x,s.y,3,0,Math.PI*2); ctx.fill(); } ctx.restore(); } } } }
};
NC.measure={
  init:function(ds){ ds.phase='obj'; ds.pts=[]; },
  prompt:function(ds){ return {obj:'MEASURE Selecione o objeto a medir (clique perto da ponta de onde começa a contagem):',len:'Especifique o comprimento do segmento ou [Bloco] (digite, ou clique dois pontos):',len2:'Especifique o segundo ponto da distância:',bname:'Nome do bloco a inserir:',balign:'Alinhar o bloco com o objeto? [Sim/Não] <Sim>:'}[ds.phase]; },
  path:function(ds){ var C=crvPath(ds.e); if(!C) return null; if(!C.closed&&ds.pick){ var a=crvAt(C,0),b=crvAt(C,C.L); if(Math.hypot(b.x-ds.pick.x,b.y-ds.pick.y)<Math.hypot(a.x-ds.pick.x,a.y-ds.pick.y)) C=crvReverse(C); } return C; },
  go:function(ds,d){ if(!(d>1e-9)){ log('O comprimento deve ser maior que zero.','er'); return; } var C=this.path(ds); if(!C) return; var ss=[];
    if(C.L/d>500){ log('Isso marcaria '+Math.floor(C.L/d)+' pontos no objeto de comprimento '+C.L.toFixed(3)+'. Confira o intervalo digitado (lembre: 0,10 = 0.1) e digite de novo.','er'); return; } for(var k=1;k*d<=C.L*(1+1e-12)-(C.closed?1e-9:0);k++){ if(C.closed&&Math.abs(k*d-C.L)<1e-9) break; ss.push(Math.min(k*d,C.L)); if(ss.length>32767) break; }
    dmPlace(ds.e,C,ss,ds,'MEASURE a cada '+(+d.toFixed(6))); },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    if(ds.phase==='obj'){ var e=dmPick(p); if(!e){ log('Clique sobre uma linha, arco, círculo, elipse, polilinha, retângulo ou spline.','er'); return; } ds.e=e; ds.pick=p; S.sel=[e.id]; ds.phase='len'; renderAll(); return; }
    if(ds.phase==='len'){ ds.R1=p; ds.pts=[p]; ds.phase='len2'; return; }
    if(ds.phase==='len2'){ this.go(ds,Math.hypot(p.x-ds.R1.x,p.y-ds.R1.y)); } },
  input:function(ds,u,raw){ var U=cadTyped(raw),t=String(raw).trim();
    if(ds.phase==='len'&&(U==='B'||U==='BLOCO'||U==='BLOCK')){ ds.after='len'; ds.phase='bname'; return true; }
    if(dmBlockPhases(ds,U,raw)) return true;
    if(ds.phase==='len'&&/^\d+([.,]\d+)?$/.test(t)){ this.go(ds,parseFloat(t.replace(',','.'))); return true; }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(ds.phase==='len2'&&hp) ncRubber(ctx,ds.R1,hp);
    if(ds.e&&ds.phase==='len'){ var C=this.path(ds),t=String((document.getElementById('cmdinput')||{}).value||'').trim(); if(C){ var a=crvAt(C,0),s=w2s(a.x,a.y); ctx.save(); ctx.strokeStyle='#ffb020'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(s.x,s.y,6,0,Math.PI*2); ctx.stroke();
      if(/^\d+([.,]\d+)?$/.test(t)){ var d=parseFloat(t.replace(',','.')); if(d>0&&C.L/d<=500){ ctx.fillStyle='#ffb020'; for(var k=1;k*d<=C.L;k++){ var q=crvAt(C,k*d),w=w2s(q.x,q.y); ctx.beginPath(); ctx.arc(w.x,w.y,3,0,Math.PI*2); ctx.fill(); } } } ctx.restore(); } } }
};
function ptIcon(id){
  var x=function(a,b){ return '<path d="M'+(a-2)+' '+(b-2)+' l4 4 M'+(a+2)+' '+(b-2)+' l-4 4" stroke="#ffb020" stroke-width="1.5"/>'; };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+({
    multi:x(6,8)+x(17,6)+x(9,17)+x(18,17),
    div:'<path d="M3 16 H21"/><path d="M3 13 V19 M21 13 V19" stroke-width="1"/>'+x(9,16)+x(15,16)+'<text x="12" y="9" font-size="6" text-anchor="middle" fill="currentColor" stroke="none">n</text>',
    med:'<path d="M3 16 H21"/><path d="M3 13 V19" stroke-width="1"/>'+x(8,16)+x(13,16)+x(18,16)+'<path d="M3 9 H8 M3 7.5 V10.5 M8 7.5 V10.5" stroke-width="1"/>'
  }[id]||'')+'</svg>';
}
var PT_SPLIT=cadSplit({btn:'rb-point',menu:'pt-menu',key:'educad-ponto-metodo',def:'multi',title:'Ponto',cmd:'PO',cabec:'tipo',
  resumo:'múltiplos pontos, dividir e medir',icon:ptIcon,
  items:[{id:'multi',nm:'Múltiplos pontos',dica:'Clique ou digite as coordenadas de cada ponto; Enter encerra.'},
         {sep:1},
         {id:'div',nm:'Dividir',dica:'DIVIDE: selecione um objeto e informe em quantas partes iguais dividi-lo; marca os pontos de divisão (ou insere um bloco).'},
         {id:'med',nm:'Medir',dica:'MEASURE: selecione um objeto perto da ponta inicial e informe o intervalo; marca um ponto a cada intervalo — ex.: estacas a cada 20 m.'}],
  run:function(id){ if(S.ds&&S.tool!=='select') setTool('select'); setTool({multi:'point',div:'divide',med:'measure'}[id]); }});

// ── comandos digitados e opções do EL clássico ────────────────────────────
(function(){
  var ok=onCmdKey; onCmdKey=function(e){
    if(e&&e.key==='Enter'){ var ci=document.getElementById('cmdinput'),v=ci?ci.value.trim():'',U=cadTyped(v);
      if(S.tool==='ellipse'&&!(S.ds&&S.ds.pts&&S.ds.pts.length)){
        if(U==='A'||U==='ARCO'||U==='ARC'){ ci.value=''; ELL_SPLIT.run('arco',true); return; }
        if(U==='E'||U==='EIXO'||U==='AXIS'){ ci.value=''; ELL_SPLIT.run('eixo',true); return; }
        if(U==='I'||U==='ISOCIRCULO'||U==='ISOCIRCLE'){ ci.value=''; ELL_SPLIT.run('iso',true); return; }
      }
    }
    return ok.apply(this,arguments);
  };
})();
