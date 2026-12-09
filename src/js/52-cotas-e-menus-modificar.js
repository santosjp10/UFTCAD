/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.29 — COTAS NOVAS E MENUS AGRUPADOS (Lote 3, como no AutoCAD/ZWCAD)
   • Cota de comprimento de arco (DIMARC/DAR): mede o comprimento r·θ de um
     arco ou de um trecho em arco de polilinha; texto com o símbolo ⌒ sobre
     o número. É uma cota angular com o marcador arcLen (acompanha o arco
     ao mover, girar, espelhar e escalar).
   • Cota de coordenada (DIMORDINATE/DOR): nova entidade 'dimo' — mostra a
     coordenada X ou Y de um ponto em relação à origem (0,0 ou a origem
     escolhida com a opção Origem). Linha de chamada com dobra; DXF 2000
     como DIMENSION de coordenada (tipo 6).
   • Botões com seta ▾: Cotas (Linear, Alinhada, Angular, Comprimento de
     arco, Raio, Diâmetro, Coordenada), Trim/Extend, Fillet/Chamfer, Texto
     (múltiplo e de uma linha), Array (Retangular, Polar, Caminho) e Zoom
     (Extensão, Janela, Anterior, Tudo, Objeto, Centro, Escala). Os botões
     absorvidos continuam na página, ocultos, para os atalhos antigos.
   ═══════════════════════════════════════════════════════════════════ */
if(DIM_TYPES.indexOf('dimo')<0) DIM_TYPES.push('dimo');
if(ENT_TYPES.indexOf('dimo')<0) ENT_TYPES.push('dimo');
if(BOUNDARY_SKIP.indexOf('dimo')<0) BOUNDARY_SKIP.push('dimo');
TP_NAMES.dimo='Cota de coordenada';

// ── COMPRIMENTO DE ARCO ─────────────────────────────────────────────────
function dimArcR(e){ return Math.hypot(e.x1-e.vx,e.y1-e.vy); }
function dimArcLenVal(e){ return dimArcR(e)*dimAngGeom(e).sweep; }
function dimArcLenTxt(e,st){ return dimLinearText(dimArcLenVal(e),st); }
// símbolo ⌒ desenhado (arco) sobre o texto: não depende da fonte (tela, PDF, DXF)
function dimArcSymbol(o,st){
  for(var i=0;i<o.length;i++){ var t=o[i]; if(t.k!=='text'||!t.txt) continue;
    var h=t.h,r=t.rot||0,c=Math.cos(r),s=Math.sin(r),nx=-s,ny=c,wm=dimTextW(t.txt,h,st);
    var ch=Math.max(0.9*h,0.85*wm),sag=0.22*h,R=(ch*ch/4+sag*sag)/(2*sag),hb=1.2*h;
    var cx=t.x+nx*(hb+sag-R),cy=t.y+ny*(hb+sag-R),half=Math.asin(Math.min(1,ch/2/R));
    o.push({k:'arc',role:'dim',cx:cx,cy:cy,r:R,sa:r+Math.PI/2-half,ea:r+Math.PI/2+half,sym:1});
    return; }
}

// ── COORDENADA ──────────────────────────────────────────────────────────
// e: {tp:'dimo', fx,fy (ponto do elemento), qx,qy (fim da chamada), ax:'x'|'y', ox,oy (origem)}
function dimoVal(e){ return e.ax==='y'?e.fy-(e.oy||0):e.fx-(e.ox||0); }
function dimoPrims(e,st){
  var ds=st.annot?1/annoK():(st.dimscale||1),o=[],asz=st.arrowSize*ds,gap=st.txtGap*ds,H=st.txtH*ds,exo=st.extOrigin*ds;
  var X=e.ax!=='y',along=X?e.qy-e.fy:e.qx-e.fx,off=X?e.qx-e.fx:e.qy-e.fy,d=along>=0?1:-1,Lg=Math.abs(along);
  function P(a,b){ return X?{x:e.fx+b,y:e.fy+a}:{x:e.fx+a,y:e.fy+b}; }
  var a0=d*Math.min(exo,Lg),pts;
  if(Math.abs(off)<1e-9) pts=[P(a0,0),P(along,0)];
  else { var j=Math.min(asz>0?asz:H,Lg/3),k1=along-d*2*j,k2=along-d*j; if(d*(k1-a0)<0) k1=a0; pts=[P(a0,0),P(k1,0),P(k2,off),P(along,off)]; }
  for(var i=1;i<pts.length;i++) if(Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y)>1e-9) o.push({k:'line',role:'ext',x1:pts[i-1].x,y1:pts[i-1].y,x2:pts[i].x,y2:pts[i].y});
  var T=dimLinearText(dimoVal(e),st),W=dimTextW(T.main,H,st),end=pts[pts.length-1],hor=st.txtAlign==='horizontal';
  if(X&&!hor) dimTextBlock(o,end.x,end.y+d*(gap+W/2),Math.PI/2,T,st,ds,'mid');
  else if(X) dimTextBlock(o,end.x,end.y+d*(gap+H/2),0,T,st,ds,'mid');
  else dimTextBlock(o,end.x+d*(gap+W/2),end.y,0,T,st,ds,'mid');
  return o;
}
(function(){
  var dp=dimPrims; dimPrims=function(e,stO){
    if(e&&e.tp==='dimo') return dimoPrims(e,stO||dimStyleOf(e));
    var o=dp.apply(this,arguments);
    if(e&&e.tp==='dima'&&e.arcLen) dimArcSymbol(o,stO||dimStyleOf(e));
    return o; };
  var dm=dimMeasure; dimMeasure=function(e){
    if(e&&e.tp==='dimo') return dimoVal(e);
    if(e&&e.tp==='dima'&&e.arcLen) return dimArcLenVal(e);
    return dm.apply(this,arguments); };
  var gg=getGrips; getGrips=function(e){
    if(e&&e.tp==='dimo') return [{x:e.fx,y:e.fy,key:'f'},{x:e.qx,y:e.qy,key:'q'}];
    return gg.apply(this,arguments); };
  var sg=stretchGrip; stretchGrip=function(e,key,base,pt){
    if(e&&e.tp==='dimo'){ var dx=pt.x-base.x,dy=pt.y-base.y; if(key==='f'){ e.fx+=dx; e.fy+=dy; } else if(key==='q'){ e.qx+=dx; e.qy+=dy; } return; }
    return sg.apply(this,arguments); };
})();
function dimoMake(f,l,ax,o){
  var st=curDimStyle(),A=ax||(Math.abs(l.y-f.y)>=Math.abs(l.x-f.x)?'x':'y');
  return {tp:'dimo',fx:f.x,fy:f.y,qx:l.x,qy:l.y,ax:A,ox:o?o.x:0,oy:o?o.y:0,col:st.col,dimStyle:S.dimCurrent,ly:2};
}

// ── DIMARC: escolher o arco ─────────────────────────────────────────────
function dimArcPick(pt){
  var t=8/S.vp.sc;
  for(var i=S.ents.length-1;i>=0;i--){ var e=S.ents[i]; if(!ncEditable(e)) continue;
    if(e.tp==='arc'&&Math.abs(Math.hypot(pt.x-e.cx,pt.y-e.cy)-e.r)<t&&arcHas(Math.atan2(pt.y-e.cy,pt.x-e.cx),e.sa,e.ea)) return {cx:e.cx,cy:e.cy,r:e.r,sa:e.sa,ea:e.ea,id:e.id};
    if(e.tp==='pl'&&e.pts&&e.pts.length>1){ var sg=plSegs(e);
      for(var k=0;k<sg.length;k++){ var s=sg[k]; if(s.kind==='arc'&&Math.abs(Math.hypot(pt.x-s.cx,pt.y-s.cy)-s.r)<t&&arcHas(Math.atan2(pt.y-s.cy,pt.x-s.cx),s.sa,s.ea)) return {cx:s.cx,cy:s.cy,r:s.r,sa:s.sa,ea:s.ea,id:e.id}; } } }
  return null;
}
function dimArcEnt(A,pt){
  var TWO=Math.PI*2,sw=((A.ea-A.sa)%TWO+TWO)%TWO; if(sw<1e-9) sw=TWO;
  var R=Math.max(1e-6,Math.hypot(pt.x-A.cx,pt.y-A.cy)),ma=A.sa+sw/2,st=curDimStyle();
  return {tp:'dima',arcLen:true,vx:A.cx,vy:A.cy,x1:A.cx+A.r*Math.cos(A.sa),y1:A.cy+A.r*Math.sin(A.sa),x2:A.cx+A.r*Math.cos(A.ea),y2:A.cy+A.r*Math.sin(A.ea),
    px:A.cx+R*Math.cos(ma),py:A.cy+R*Math.sin(ma),unit:'',col:st.col,dimStyle:S.dimCurrent,ly:2};
}
NC.dimarc={
  init:function(ds){ ds.phase='obj'; ds.pts=[]; },
  prompt:function(ds){ return ds.phase==='obj'?'DIMARC Selecione um arco ou um trecho em arco de polilinha:':'DIMARC Posição da linha de cota (clique):'; },
  click:function(ds,pt){
    if(ds.phase==='obj'){ var A=dimArcPick(pt); if(!A){ log('Clique sobre um arco (ou sobre um trecho em arco de uma polilinha).','er'); return; }
      if(Math.abs(((A.ea-A.sa)%(2*Math.PI)+2*Math.PI)%(2*Math.PI))>Math.PI*2-1e-6){ log('Arco fechado: use a cota de raio ou de diâmetro.','er'); return; }
      ds.A=A; ds.phase='pos'; ncPrompt(); renderAll(); return; }
    if(ds.phase==='pos'){ var e=dimArcEnt(ds.A,pt); e.val=dimArcLenVal(e).toFixed(4); addE(e);
      log('DIMARC: comprimento do arco = '+dimArcLenTxt(e,curDimStyle()).main+' (raio '+(+dimArcR(e).toFixed(4))+')','ok');
      ds.A=null; ds.phase='obj'; ncPrompt(); renderAll(); } },
  input:function(ds,u,raw){ if(u==='') return false; var p=ncPointFrom(raw,ds.A?{x:ds.A.cx,y:ds.A.cy}:null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(ds.phase==='pos'&&ds.A&&hp) drawDimTemp(ctx,dimArcEnt(ds.A,hp)); }
};

// ── DIMORDINATE ─────────────────────────────────────────────────────────
if(!S.dimoOrig) S.dimoOrig={x:0,y:0};
NC.dimord={
  init:function(ds){ ds.phase='f'; ds.pts=[]; ds.ax=null; },
  prompt:function(ds){
    var o=S.dimoOrig,os='('+(+o.x.toFixed(3))+'; '+(+o.y.toFixed(3))+')';
    return {f:'DIMORDINATE Especifique o ponto do elemento ou [Origem] — origem atual '+os+':',
      orig:'Novo ponto de origem das coordenadas (clique ou digite x,y; Enter volta a 0,0):',
      q:'Ponto final da linha de chamada ou [Xdatum/Ydatum]'+(ds.ax?' — fixado: '+(ds.ax==='x'?'X':'Y'):'')+':'}[ds.phase]; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    if(ds.phase==='orig'){ S.dimoOrig=p; log('DIMORDINATE: nova origem ('+(+p.x.toFixed(3))+'; '+(+p.y.toFixed(3))+').','ok'); ds.phase='f'; ncPrompt(); return; }
    if(ds.phase==='f'){ ds.F=p; ds.pts=[p]; ds.phase='q'; ncPrompt(); renderAll(); return; }
    if(ds.phase==='q'){ var e=dimoMake(ds.F,p,ds.ax,S.dimoOrig); e.val=dimoVal(e).toFixed(4); addE(e);
      log('DIMORDINATE: '+(e.ax==='x'?'X':'Y')+' = '+dimLinearText(dimoVal(e),curDimStyle()).main,'ok');
      ds.F=null; ds.ax=null; ds.pts=[]; ds.phase='f'; ncPrompt(); renderAll(); } },
  input:function(ds,u,raw){ var U=cadTyped(raw);
    if(ds.phase==='f'&&(U==='O'||U==='ORIGEM'||U==='ORIGIN')){ ds.phase='orig'; return true; }
    if(ds.phase==='orig'&&u===''){ S.dimoOrig={x:0,y:0}; log('DIMORDINATE: origem em 0,0.','ok'); ds.phase='f'; return true; }
    if(ds.phase==='q'&&(U==='X'||U==='XDATUM')){ ds.ax='x'; return true; }
    if(ds.phase==='q'&&(U==='Y'||U==='YDATUM')){ ds.ax='y'; return true; }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.F||null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(ds.phase==='q'&&ds.F&&hp) drawDimTemp(ctx,dimoMake(ds.F,hp,ds.ax,S.dimoOrig)); }
};

// ══ BOTÕES COM SETA ▾ ═══════════════════════════════════════════════════
// ícones copiados dos botões absorvidos (antes que a seta troque o ícone do botão principal)
var L3_ICON={};
['rb-dim','rb-dimali','rb-dima','rb-dimr','rb-dimd','rb-trim','rb-extend','rb-fillet','rb-chamfer','rb-mtext','rb-text','rb-array','rb-zoom','rb-zoomwin','rb-zoomprev'].forEach(function(id){
  var el=document.getElementById(id),sv=el&&el.querySelector('svg'); L3_ICON[id]=sv?sv.outerHTML:''; });
function l3Svg(body){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">'+body+'</svg>'; }
var L3_DRAW={
  dimarc:l3Svg('<path d="M4 19 A10 10 0 0 1 20 19"/><path d="M7 13.5 A7.2 7.2 0 0 1 17 13.5" stroke="#ffb020" stroke-width="1.2"/><path d="M9 7.5 A4 4 0 0 1 15 7.5" stroke-width="1.1"/>'),
  dimord:l3Svg('<path d="M4 20 H20 M4 20 V4" stroke-width="1"/><circle cx="9" cy="14" r="1.6" fill="#ffb020" stroke="none"/><path d="M9 12 V7 L11 5 V3" stroke="#ffb020" stroke-width="1.2"/><text x="17" y="9" font-size="7" text-anchor="middle" fill="currentColor" stroke="none">X</text>'),
  ztudo:l3Svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 L20 20"/><text x="10.5" y="13.2" font-size="7.5" text-anchor="middle" fill="currentColor" stroke="none">T</text>'),
  zobj:l3Svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 L20 20"/><rect x="7.5" y="8" width="6" height="5" stroke="#ffb020" stroke-width="1.1"/>'),
  zcen:l3Svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 L20 20"/><path d="M8 10.5 H13 M10.5 8 V13" stroke="#ffb020" stroke-width="1.2"/>'),
  zesc:l3Svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 L20 20"/><text x="10.5" y="13.2" font-size="7" text-anchor="middle" fill="currentColor" stroke="none">2x</text>'),
  arpolar:l3Svg('<circle cx="12" cy="12" r="8" stroke-dasharray="2 2" stroke-width="1"/><rect x="10.5" y="2.5" width="3" height="3"/><rect x="18.5" y="10.5" width="3" height="3"/><rect x="10.5" y="18.5" width="3" height="3"/><rect x="2.5" y="10.5" width="3" height="3"/>'),
  arpath:l3Svg('<path d="M3 18 C8 4 16 22 21 6" stroke-dasharray="2 2" stroke-width="1"/><rect x="2" y="15.5" width="3" height="3"/><rect x="9.5" y="10.5" width="3" height="3"/><rect x="18.5" y="5" width="3" height="3"/>')
};
function l3Icon(src){ return function(id){ var s=src[id]; return s.charAt(0)==='<'?s:(L3_DRAW[s]||L3_ICON[s]||''); }; }
// a seta pode trocar o comando que o clique executa: o data-cmd e a dica acompanham
function l3Cmds(M,cmds,lbls){ var s0=M.sync; M.sync=function(){ var c=cmds[M.last],b=document.getElementById(M.cfg.btn); if(c){ M.cfg.cmd=c; if(b) b.setAttribute('data-cmd',c); }
    if(b&&lbls&&lbls[M.last]){ var tn=Array.prototype.filter.call(b.childNodes,function(n){ return n.nodeType===3&&n.data.trim(); }); if(tn.length) tn[tn.length-1].data=lbls[M.last]; }
    return s0.apply(this,arguments); }; return M; }
function l3Go(t){ if(S.ds&&S.tool!=='select') setTool('select'); setTool(t); }

var DIM_SPLIT=l3Cmds(cadSplit({btn:'rb-dim',menu:'dim-menu',key:'educad-cota-tipo',def:'lin',title:'Cotas',cmd:'DLI',cabec:'tipo de cota',
  resumo:'linear, alinhada, angular, comprimento de arco, raio, diâmetro e coordenada',
  icon:l3Icon({lin:'rb-dim',ali:'rb-dimali',ang:'rb-dima',arc:'dimarc',rad:'rb-dimr',dia:'rb-dimd',ord:'dimord'}),
  items:[{id:'lin',nm:'Linear',dica:'Distância horizontal ou vertical entre dois pontos.'},
         {id:'ali',nm:'Alinhada',dica:'Distância real entre dois pontos, paralela a eles.'},
         {id:'ang',nm:'Angular',dica:'Ângulo entre duas linhas (vértice e dois pontos).'},
         {id:'arc',nm:'Comprimento de arco',dica:'Comprimento medido ao longo de um arco (símbolo ⌒).'},
         {sep:1},
         {id:'rad',nm:'Raio',dica:'Raio de um círculo ou arco (R).'},
         {id:'dia',nm:'Diâmetro',dica:'Diâmetro de um círculo ou arco (⌀).'},
         {sep:1},
         {id:'ord',nm:'Coordenada',dica:'Coordenada X ou Y de um ponto em relação à origem (cota por coordenadas).'}],
  run:function(id){ l3Go({lin:'dim',ali:'dimali',ang:'dima',arc:'dimarc',rad:'dimr',dia:'dimd',ord:'dimord'}[id]); }}),
  {lin:'DLI',ali:'DAL',ang:'DAN',arc:'DAR',rad:'DRA',dia:'DDI',ord:'DOR'},
  {lin:'Linear',ali:'Alinhada',ang:'Angular',arc:'Arco',rad:'Raio',dia:'Diâmetro',ord:'Coordenada'});

var TRIM_SPLIT=l3Cmds(cadSplit({btn:'rb-trim',menu:'trim-menu',key:'educad-trim-tipo',def:'tr',title:'Aparar',cmd:'TR',cabec:'aparar ou estender',
  resumo:'aparar ou estender até as arestas de corte (Shift+clique inverte)',icon:l3Icon({tr:'rb-trim',ex:'rb-extend'}),
  items:[{id:'tr',nm:'Trim — aparar',dica:'Corta o trecho clicado até as arestas de corte. Shift+clique estende.'},
         {id:'ex',nm:'Extend — estender',dica:'Prolonga o objeto até a próxima aresta. Shift+clique apara.'}],
  run:function(id){ l3Go(id==='ex'?'extend':'trim'); }}),{tr:'TR',ex:'EX'},{tr:'Trim',ex:'Extend'});

var FIL_SPLIT=l3Cmds(cadSplit({btn:'rb-fillet',menu:'fillet-menu',key:'educad-fillet-tipo',def:'f',title:'Concordância',cmd:'F',cabec:'canto arredondado ou chanfrado',
  resumo:'fillet (arco de concordância) ou chamfer (chanfro)',icon:l3Icon({f:'rb-fillet',cha:'rb-chamfer'}),
  items:[{id:'f',nm:'Fillet — concordância',dica:'Une duas linhas com um arco de raio dado (raio 0 = canto vivo).'},
         {id:'cha',nm:'Chamfer — chanfro',dica:'Corta o canto com um segmento reto, por duas distâncias ou distância e ângulo.'}],
  run:function(id){ l3Go(id==='cha'?'chamfer':'fillet'); }}),{f:'F',cha:'CHA'},{f:'Fillet',cha:'Chamfer'});

var TXT_SPLIT=l3Cmds(cadSplit({btn:'rb-mtext',menu:'text-menu',key:'educad-texto-tipo',def:'mt',title:'Texto',cmd:'T',cabec:'tipo de texto',
  resumo:'texto de várias linhas ou de uma linha',icon:l3Icon({mt:'rb-mtext',dt:'rb-text'}),
  items:[{id:'mt',nm:'Texto múltiplo',dica:'Parágrafo com largura definida por dois cantos; abre o editor com formatação.'},
         {id:'dt',nm:'Texto de uma linha',dica:'Clique o ponto, dê a altura e o ângulo e digite; cada linha é um objeto.'}],
  run:function(id){ l3Go(id==='dt'?'text':'mtext'); }}),{mt:'T',dt:'DT'},{mt:'Texto M',dt:'Texto'});

var ARR_SPLIT=cadSplit({btn:'rb-array',menu:'array-menu',key:'educad-array-tipo',def:'rect',title:'Array',cmd:'AR',cabec:'tipo de matriz (selecione os objetos antes)',
  resumo:'retangular, polar ou ao longo de um caminho',icon:l3Icon({rect:'rb-array',polar:'arpolar',path:'arpath'}),
  items:[{id:'rect',nm:'Retangular',dica:'Cópias em linhas e colunas.'},
         {id:'polar',nm:'Polar',dica:'Cópias em volta de um centro (ângulo total e número de itens).'},
         {id:'path',nm:'Caminho',dica:'Cópias distribuídas ao longo de uma linha, arco ou polilinha.'}],
  run:function(id){ var r=document.querySelector('input[name="artype"][value="'+id+'"]'); if(r){ r.checked=true; arTypeChange(); } showArrayDlg(); }});

var ZOOM_SPLIT=l3Cmds(cadSplit({btn:'rb-zoom',menu:'zoom-menu',key:'educad-zoom-tipo',def:'ext',title:'Zoom',cmd:'ZE',cabec:'opções de zoom',
  resumo:'extensão, janela, anterior, tudo, objeto, centro e escala',
  icon:l3Icon({ext:'rb-zoom',win:'rb-zoomwin',prev:'rb-zoomprev',all:'ztudo',obj:'zobj',cen:'zcen',esc:'zesc'}),
  items:[{id:'ext',nm:'Extensão',dica:'Mostra todo o desenho, o maior possível.'},
         {id:'win',nm:'Janela',dica:'Clique dois cantos da área a ampliar.'},
         {id:'prev',nm:'Anterior',dica:'Volta à vista anterior.'},
         {sep:1},
         {id:'all',nm:'Tudo',dica:'Mostra o desenho e os limites da folha.'},
         {id:'obj',nm:'Objeto',dica:'Selecione objetos: a vista se ajusta a eles.'},
         {id:'cen',nm:'Centro',dica:'Clique o novo centro e dê a altura da vista.'},
         {id:'esc',nm:'Escala',dica:'Fator de ampliação (ex.: 2x = o dobro; 0.5x = a metade).'}],
  run:function(id){ if(id==='ext'){ zoomFit(); return; } zoomCmd({win:'J',prev:'P',all:'T',obj:'O',cen:'C',esc:'S'}[id]); }}),
  {ext:'ZE',win:'ZJ',prev:'ZP',all:'ZA',obj:'ZO',cen:'ZC',esc:'ZS'},
  {ext:'Zoom Fit',win:'Zoom Jan.',prev:'Zoom Ant.',all:'Zoom Tudo',obj:'Zoom Obj.',cen:'Zoom Centro',esc:'Zoom Esc.'});
