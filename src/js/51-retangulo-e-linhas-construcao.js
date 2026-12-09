/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.28 — RETÂNGULO E LINHAS DE CONSTRUÇÃO (Lote 2, como no AutoCAD/ZWCAD)
   • Entidades infinitas: 'xline' (linha de construção) e 'ray'
     (semirreta), guardadas como a linha (x1,y1 = base; x2,y2 = direção).
     Mover, girar, espelhar, escalar, OFFSET, grips e propriedades usam a
     lógica da linha; desenho recortado na tela; fora da extensão do
     desenho (ZOOM Extensão as ignora); TRIM converte em semirreta/linha;
     DXF 2000 XLINE/RAY (R12: linhas na extensão do desenho).
   • Linha ▾: Linha · Linha de construção (ponto e passagem, Horizontal,
     Vertical, Ângulo [Referência], Bissetriz, Paralela [Através]) ·
     Semirreta. Comandos XLINE/XL e RAY.
   • Retângulo ▾: 2 Cantos · Dimensões · Área · Rotacionado · Cantos
     chanfrados · Cantos arredondados. REC aceita [Chanfro/conCordância]
     e, depois do 1º canto, [Área/Dimensões/Rotação].
   ═══════════════════════════════════════════════════════════════════ */
function isInf(e){ return !!e&&(e.tp==='xline'||e.tp==='ray'); }
if(ENT_TYPES.indexOf('xline')<0) ENT_TYPES.push('xline','ray');
TP_NAMES.xline='Linha de construção'; TP_NAMES.ray='Semirreta';
// extensão do desenho sem as linhas infinitas (para recortá-las em PDF, DXF R12, interseções)
var INF_EXT={k:null,v:null};
function infExtents(){
  var k=S.ents.length+':'+(S._infStamp||0)+':'+Math.floor(Date.now()/250); if(INF_EXT.k===k&&INF_EXT.ents===S.ents) return INF_EXT.v;
  var x0=1e300,y0=1e300,x1=-1e300,y1=-1e300;
  S.ents.forEach(function(e){ if(isInf(e)){ x0=Math.min(x0,e.x1); y0=Math.min(y0,e.y1); x1=Math.max(x1,e.x1); y1=Math.max(y1,e.y1); return; } var b; try{ b=bbox(e); }catch(er){ b=null; } if(!b||!isFinite(b.x)) return; x0=Math.min(x0,b.x); y0=Math.min(y0,b.y); x1=Math.max(x1,b.x+b.w); y1=Math.max(y1,b.y+b.h); });
  if(!(x1>=x0)){ x0=-100; y0=-100; x1=100; y1=100; }
  var m=Math.max(x1-x0,y1-y0,100)*0.6; var v={x0:x0-m,y0:y0-m,x1:x1+m,y1:y1+m};
  INF_EXT={k:k,v:v,ents:S.ents}; return v;
}
// recorta a linha infinita (ou semirreta) num retângulo → segmento [a,b] ou null
function infClip(e,R){
  var dx=e.x2-e.x1,dy=e.y2-e.y1; if(Math.hypot(dx,dy)<1e-15) return null;
  var t0=e.tp==='ray'?0:-1e300,t1=1e300,P=[-dx,dx,-dy,dy],Q=[e.x1-R.x0,R.x1-e.x1,e.y1-R.y0,R.y1-e.y1];
  for(var i=0;i<4;i++){ if(Math.abs(P[i])<1e-15){ if(Q[i]<0) return null; } else { var t=Q[i]/P[i]; if(P[i]<0){ if(t>t1) return null; if(t>t0) t0=t; } else { if(t<t0) return null; if(t<t1) t1=t; } } }
  return {x1:e.x1+dx*t0,y1:e.y1+dy*t0,x2:e.x1+dx*t1,y2:e.y1+dy*t1};
}
function infSeg(e){ return infClip(e,infExtents())||{x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2}; }
// as funções genéricas tratam a linha infinita como a linha comum (mesmos campos)
function asLine(fn){ return function(e){ if(!isInf(e)) return fn.apply(this,arguments); var t=e.tp; e.tp='line'; try{ return fn.apply(this,arguments); } finally { e.tp=t; } }; }
(function(){
  transl=asLine(transl); xformE=asLine(xformE); offsE=asLine(offsE); offsetSide=asLine(offsetSide);
  getGrips=asLine(getGrips); if(typeof stretchGrip==='function') stretchGrip=asLine(stretchGrip); if(typeof geomFields==='function') geomFields=asLine(geomFields);
  OFFSET_TYPES.push('xline','ray');
  var dE=drawE; drawE=function(ctx,e,sel){
    if(!isInf(e)) return dE(ctx,e,sel);
    var a=w2s(e.x1,e.y1),b=w2s(e.x2,e.y2),dx=b.x-a.x,dy=b.y-a.y; if(Math.hypot(dx,dy)<1e-12) return;
    var cw=(ctx.canvas&&ctx.canvas.width)||4000,ch=(ctx.canvas&&ctx.canvas.height)||4000,R={x0:-cw-50,y0:-ch-50,x1:2*cw+50,y1:2*ch+50};
    var s=infClip({tp:e.tp,x1:a.x,y1:a.y,x2:b.x,y2:b.y},R); if(!s) return;
    ctx.save(); applyStyle(ctx,e,sel); ctx.beginPath(); ctx.moveTo(s.x1,s.y1); ctx.lineTo(s.x2,s.y2); ctx.stroke();
    if(sel&&typeof drawH==='function') drawH(ctx,a.x,a.y); ctx.restore();
  };
  var hE=hitEnt; hitEnt=function(e,wx,wy){
    if(!isInf(e)) return hE(e,wx,wy); var ly=getLy(e.ly); if(ly&&(!ly.vis||ly.lock)) return false;
    var dx=e.x2-e.x1,dy=e.y2-e.y1,L=Math.hypot(dx,dy); if(L<1e-12) return false; var t=((wx-e.x1)*dx+(wy-e.y1)*dy)/(L*L); if(e.tp==='ray'&&t<0) t=0;
    return Math.hypot(e.x1+t*dx-wx,e.y1+t*dy-wy)<8/S.vp.sc; };
  var bb=bbox; bbox=function(e){ return isInf(e)?{x:e.x1,y:e.y1,w:0,h:0,inf:true}:bb(e); };
  var sp=snapPts; snapPts=function(e){ if(!isInf(e)) return sp(e); return [{x:e.x1,y:e.y1,st:e.tp==='ray'?'end':'mid'}]; };
  var es=entSegs; entSegs=function(e){ if(!isInf(e)) return es(e); var s=infSeg(e); return [[s.x1,s.y1,s.x2,s.y2]]; };
  var ep=entPrims; entPrims=function(e){ if(!isInf(e)) return ep(e); var s=infSeg(e); return [{k:'line',x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2}]; };
  var eis=entIntersectSnap; entIntersectSnap=function(a,b){ function L(e){ if(!isInf(e)) return e; var s=infSeg(e); return {tp:'line',x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2,ly:e.ly}; } return eis(L(a),L(b)); };
  // limite infinito para TRIM/EXTEND de outros objetos
  if(typeof teCutPrims==='function'){ var tcp=teCutPrims; teCutPrims=function(e){ if(!isInf(e)) return tcp(e); var s=infSeg(e); return [{k:'l',x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2}]; }; }
  // TRIM de uma linha infinita: vira semirreta(s) ou linha, como no AutoCAD
  var dt=doTrim; doTrim=function(tgt,pick,cutters){
    if(!isInf(tgt)) return dt.apply(this,arguments);
    var dx=tgt.x2-tgt.x1,dy=tgt.y2-tgt.y1,L2=dx*dx+dy*dy,ts=[];
    getIntersections({tp:'line',x1:tgt.x1,y1:tgt.y1,x2:tgt.x2,y2:tgt.y2},cutters).forEach(function(p){ var t=((p.x-tgt.x1)*dx+(p.y-tgt.y1)*dy)/L2; if(tgt.tp==='ray'&&t<1e-9) return; ts.push(t); });
    ts.sort(function(a,b){ return a-b; }); ts=ts.filter(function(v,i){ return i===0||v-ts[i-1]>1e-9; }); if(!ts.length) return false;
    var tc=((pick.x-tgt.x1)*dx+(pick.y-tgt.y1)*dy)/L2,prev=null,next=null; ts.forEach(function(t){ if(t<tc) prev=t; else if(t>tc&&next===null) next=t; });
    function pt(t){ return {x:tgt.x1+dx*t,y:tgt.y1+dy*t}; }
    var out=[],base=clon(tgt);
    if(prev!==null){ var a=pt(prev); if(tgt.tp==='xline'){ var r=clon(base); r.tp='ray'; r.x1=a.x; r.y1=a.y; r.x2=a.x-dx; r.y2=a.y-dy; out.push(r); } else { var l=clon(base); l.tp='line'; l.x2=a.x; l.y2=a.y; out.push(l); } }
    if(next!==null){ var b=pt(next),r2=clon(base); r2.tp='ray'; r2.x1=b.x; r2.y1=b.y; r2.x2=b.x+dx; r2.y2=b.y+dy; out.push(r2); }
    snapshot(); var idx=S.ents.indexOf(tgt); out.forEach(function(o){ delete o.id; o.id=uid(); }); S.ents.splice.apply(S.ents,[idx,1].concat(out));
    log('Trim: '+(tgt.tp==='xline'?'linha de construção':'semirreta')+' convertida em '+out.map(function(o){ return o.tp==='ray'?'semirreta':'linha'; }).join(' + ')+'.','ok'); renderAll(); return true;
  };
  // ZOOM Extensão ignora as linhas infinitas (como o AutoCAD)
  var zf=zoomFit; zoomFit=function(){ var all=S.ents; if(S.space!=='model'||!all.some(isInf)||all.every(isInf)) return zf.apply(this,arguments); S.ents=all.filter(function(e){ return !isInf(e); }); try{ return zf.apply(this,arguments); } finally { S.ents=all; } };
})();

// ── XLINE e RAY ─────────────────────────────────────────────────────────────
function xlAdd(tp,p,d){ var L=Math.hypot(d.x,d.y); if(L<1e-12) return false; var e={tp:tp,x1:p.x,y1:p.y,x2:p.x+d.x/L,y2:p.y+d.y/L}; S._infStamp=(S._infStamp||0)+1; addE(e,true); return e; }
function xlLinePick(pt){ for(var i=S.ents.length-1;i>=0;i--){ var e=S.ents[i]; if(['line','xline','ray','pl','rect'].indexOf(e.tp)>=0&&hitEnt(e,pt.x,pt.y)){
    if(e.tp==='line'||isInf(e)) return {x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2};
    var P=(typeof teCutPrims==='function')?teCutPrims(e):[],best=null,bd=1e18; P.forEach(function(c){ if(c.k!=='l') return; var d=segD(pt.x,pt.y,c.x1,c.y1,c.x2,c.y2); if(d<bd){ bd=d; best=c; } }); if(best) return best; } } return null; }
var XL_LASTOFF=null;
NC.xline={
  init:function(ds){ ds.pts=[]; ds.n=0; var m=S._xlMode||''; ds.phase='p';
    if(m==='hor'){ ds.dir={x:1,y:0}; ds.phase='hv'; } else if(m==='ver'){ ds.dir={x:0,y:1}; ds.phase='hv'; } else if(m==='ang') ds.phase='ang'; else if(m==='bis') ds.phase='bv'; else if(m==='par') ds.phase='od'; },
  prompt:function(ds){ return {
    p:'XLINE Especifique um ponto ou [Hor/Ver/Ângulo/Bissetriz/Paralela]:',thru:'Especifique o ponto de passagem (Enter encerra):',
    hv:'Especifique o ponto de passagem'+(ds.dir?' ('+(ds.dir.y===0&&ds.dir.x===1?'horizontal':ds.dir.x===0?'vertical':gNum(+(Math.atan2(ds.dir.y,ds.dir.x)*180/Math.PI).toFixed(4))+'°')+')':'')+' (Enter encerra):',
    ang:'Informe o ângulo da linha de construção ou [Referência]:',refl:'Selecione a linha de referência:',refa:'Informe o ângulo em relação à referência:',
    bv:'Especifique o vértice do ângulo:',bs:'Especifique um ponto no primeiro lado do ângulo:',be:'Especifique um ponto no segundo lado (Enter encerra):',
    od:'Especifique a distância de deslocamento ou [Através]'+(XL_LASTOFF?' <'+gNum(+XL_LASTOFF.toFixed(4))+'>':'')+':',osel:'Selecione a linha a deslocar (Enter encerra):',oside:'Especifique o lado do deslocamento:',othru:'Especifique o ponto de passagem:'}[ds.phase]; },
  mk:function(ds,p,d){ if(!ds.snap){ snapshot(); ds.snap=true; } if(xlAdd('xline',p,d)){ ds.n++; renderAll(); } }, /* um Ctrl+Z desfaz todas as linhas desta execução */
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    switch(ds.phase){
      case 'p': ds.B=p; ds.pts=[p]; ds.phase='thru'; return;
      case 'thru': this.mk(ds,ds.B,{x:p.x-ds.B.x,y:p.y-ds.B.y}); return;
      case 'hv': this.mk(ds,p,ds.dir); return;
      case 'refl': var L=xlLinePick(p); if(!L){ log('Clique sobre uma linha.','er'); return; } ds.refAng=Math.atan2(L.y2-L.y1,L.x2-L.x1); ds.phase='refa'; return;
      case 'bv': ds.V=p; ds.pts=[p]; ds.phase='bs'; return;
      case 'bs': ds.A=p; ds.pts=[ds.V]; ds.phase='be'; return;
      case 'be': var u1={x:ds.A.x-ds.V.x,y:ds.A.y-ds.V.y},u2={x:p.x-ds.V.x,y:p.y-ds.V.y},l1=Math.hypot(u1.x,u1.y),l2=Math.hypot(u2.x,u2.y); if(l1<1e-12||l2<1e-12) return;
        var d={x:u1.x/l1+u2.x/l2,y:u1.y/l1+u2.y/l2}; if(Math.hypot(d.x,d.y)<1e-9) d={x:-u1.y,y:u1.x}; this.mk(ds,ds.V,d); return;
      case 'osel': var L2=xlLinePick(p); if(!L2){ log('Clique sobre uma linha, linha de construção, semirreta ou lado de polilinha.','er'); return; } ds.L=L2; ds.phase=ds.thruMode?'othru':'oside'; return;
      case 'oside': case 'othru': var Lx=ds.L,dx=Lx.x2-Lx.x1,dy=Lx.y2-Lx.y1,ll=Math.hypot(dx,dy),nx=-dy/ll,ny=dx/ll,side=(p.x-Lx.x1)*nx+(p.y-Lx.y1)*ny;
        var off=ds.phase==='othru'?side:(side>=0?1:-1)*ds.off; this.mk(ds,{x:Lx.x1+nx*off,y:Lx.y1+ny*off},{x:dx,y:dy}); ds.phase='osel'; return;
    }
  },
  input:function(ds,u,raw){
    var U=cadTyped(raw),t=String(raw).trim(),num=/^-?\d+([.,]\d+)?$/.test(t)?parseFloat(t.replace(',','.')):null,ph=ds.phase;
    if(u===''){ if(ph==='od'&&XL_LASTOFF){ ds.off=XL_LASTOFF; ds.phase='osel'; return true; } return false; }
    if(ph==='p'){ if(U==='H'||U==='HOR'){ ds.dir={x:1,y:0}; ds.phase='hv'; return true; } if(U==='V'||U==='VER'){ ds.dir={x:0,y:1}; ds.phase='hv'; return true; }
      if(U==='A'||U==='ANG'||U==='ANGULO'){ ds.phase='ang'; return true; } if(U==='B'||U==='BIS'||U==='BISSETRIZ'||U==='BISECT'){ ds.phase='bv'; return true; }
      if(U==='P'||U==='PARALELA'||U==='O'||U==='OFFSET'){ ds.phase='od'; return true; } }
    if(ph==='ang'){ if(U==='R'||U==='REFERENCIA'){ ds.phase='refl'; return true; } var a=(typeof poAngParse==='function')?poAngParse(raw):num; if(a!==null&&!isNaN(a)){ ds.dir={x:Math.cos(a*Math.PI/180),y:Math.sin(a*Math.PI/180)}; ds.phase='hv'; return true; } }
    if(ph==='refa'){ var b=(typeof poAngParse==='function')?poAngParse(raw):num; if(b!==null&&!isNaN(b)){ var r=ds.refAng+b*Math.PI/180; ds.dir={x:Math.cos(r),y:Math.sin(r)}; ds.phase='hv'; return true; } }
    if(ph==='od'){ if(U==='T'||U==='A'||U==='ATRAVES'||U==='THROUGH'){ ds.thruMode=true; ds.phase='osel'; return true; } if(num!==null&&num>0){ ds.off=num; XL_LASTOFF=num; ds.phase='osel'; return true; } }
    var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true;
  },
  preview:function(ctx,ds,hp){ if(!hp) return; var g=null;
    if(ds.phase==='thru') g={tp:'xline',x1:ds.B.x,y1:ds.B.y,x2:hp.x,y2:hp.y};
    else if(ds.phase==='hv') g={tp:'xline',x1:hp.x,y1:hp.y,x2:hp.x+ds.dir.x,y2:hp.y+ds.dir.y};
    else if(ds.phase==='be'){ var u1={x:ds.A.x-ds.V.x,y:ds.A.y-ds.V.y},u2={x:hp.x-ds.V.x,y:hp.y-ds.V.y},l1=Math.hypot(u1.x,u1.y),l2=Math.hypot(u2.x,u2.y); if(l1>0&&l2>0) g={tp:'xline',x1:ds.V.x,y1:ds.V.y,x2:ds.V.x+u1.x/l1+u2.x/l2,y2:ds.V.y+u1.y/l1+u2.y/l2}; ncRubber(ctx,ds.V,hp); }
    else if(ds.phase==='bs') ncRubber(ctx,ds.V,hp);
    if(g&&Math.hypot(g.x2-g.x1,g.y2-g.y1)>1e-12){ ctx.save(); ctx.globalAlpha=.7; g.id='xlghost'; g.ly=S.curLy; g.col=S.style.col; drawE(ctx,g,true); ctx.restore(); } }
};
NC.ray={
  init:function(ds){ ds.phase='s'; ds.pts=[]; },
  prompt:function(ds){ return {s:'RAY Especifique o ponto inicial:',thru:'Especifique o ponto de passagem (Enter encerra):'}[ds.phase]; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y}; if(ds.phase==='s'){ ds.B=p; ds.pts=[p]; ds.phase='thru'; return; }
    if(!ds.snap){ snapshot(); ds.snap=true; } xlAdd('ray',ds.B,{x:p.x-ds.B.x,y:p.y-ds.B.y}); renderAll(); },
  input:function(ds,u,raw){ if(u==='') return false; var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(!hp||ds.phase!=='thru') return; var g={id:'rayghost',tp:'ray',x1:ds.B.x,y1:ds.B.y,x2:hp.x,y2:hp.y,ly:S.curLy,col:S.style.col}; if(Math.hypot(g.x2-g.x1,g.y2-g.y1)>1e-12){ ctx.save(); ctx.globalAlpha=.7; drawE(ctx,g,true); ctx.restore(); } }
};

// ── RETÂNGULO COM MÉTODOS ───────────────────────────────────────────────────
// vértices do retângulo (canto c1, largura w e altura h no sistema girado de rot), com chanfro ou concordância
function rectBuild(c1,w,h,rot,ch,fr){
  var x0=Math.min(0,w),y0=Math.min(0,h),W=Math.abs(w),H=Math.abs(h),cs=Math.cos(rot||0),sn=Math.sin(rot||0);
  if(W<1e-9||H<1e-9) return {err:'O retângulo não pode ter largura ou altura zero.'};
  function T(x,y){ var X=x0+x,Y=y0+y; return {x:c1.x+X*cs-Y*sn,y:c1.y+X*sn+Y*cs}; }
  if(!rot&&!ch&&!fr) return {e:{tp:'rect',x:c1.x+x0,y:c1.y+y0,w:W,h:H}};
  var L=[];
  if(fr){ var r=fr; if(2*r>W+1e-9||2*r>H+1e-9) return {err:'Raio de concordância grande demais para '+gNum(+W.toFixed(4))+' × '+gNum(+H.toFixed(4))+' (máximo '+gNum(+(Math.min(W,H)/2).toFixed(4))+').'};
    var b=Math.tan(Math.PI/8); L=[[r,0,0],[W-r,0,b],[W,r,0],[W,H-r,b],[W-r,H,0],[r,H,b],[0,H-r,0],[0,r,b]]; }
  else if(ch){ var d1=ch[0],d2=ch[1]; if(d1+d2>W+1e-9||d1+d2>H+1e-9) return {err:'Distâncias de chanfro grandes demais para '+gNum(+W.toFixed(4))+' × '+gNum(+H.toFixed(4))+'.'};
    L=[[d2,0,0],[W-d1,0,0],[W,d2,0],[W,H-d1,0],[W-d2,H,0],[d1,H,0],[0,H-d2,0],[0,d1,0]]; }
  else L=[[0,0,0],[W,0,0],[W,H,0],[0,H,0]];
  var pts=[]; L.forEach(function(q){ var p=T(q[0],q[1]); p.b=q[2]; var last=pts[pts.length-1]; if(last&&Math.hypot(last.x-p.x,last.y-p.y)<1e-9){ last.b=p.b||last.b; return; } pts.push(p); });
  if(pts.length>1&&Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].y-pts[pts.length-1].y)<1e-9){ var lb=pts.pop().b; if(lb) pts[pts.length-1].b=lb; }
  pts.forEach(function(p){ if(!p.b) delete p.b; });
  return {e:{tp:'pl',closed:true,pts:pts}};
}
NC.rectm={
  init:function(ds){ var m=S._recMet||'dim'; ds.met=m; ds.pts=[]; ds.rot=0; ds.ch=null; ds.fr=null; ds.phase='c1';
    if(m==='rot') ds.after1='rot'; else if(m==='dim') ds.after1='dimL'; else if(m==='area') ds.after1='area';
    if(m==='cham') ds.phase='ch1'; else if(m==='fill') ds.phase='fr';
    if(S._recC1){ ds.C1=S._recC1; ds.pts=[ds.C1]; ds.phase=S._recPh||'c2'; } },
  prompt:function(ds){ var nm=REC_SPLIT.item(ds.met)?REC_SPLIT.item(ds.met).nm:'Retângulo'; return {
    c1:'RETÂNGULO ('+nm+') Especifique o primeiro canto ou [CHanfro/COncordância]:',
    c2:'Especifique o canto oposto ou [Área/Dimensões/Rotação]'+(ds.rot?' (rotação '+gNum(+(ds.rot*180/Math.PI).toFixed(4))+'°)':'')+':',
    ch1:'Especifique a primeira distância de chanfro:',ch2:'Especifique a segunda distância de chanfro <'+(ds.ch?gNum(ds.ch[0]):'')+'>:',fr:'Especifique o raio de concordância dos cantos:',
    rot:'Especifique o ângulo de rotação (digite, ou clique um ponto a partir do 1º canto):',
    dimL:'Especifique o comprimento do retângulo:',dimW:'Especifique a largura do retângulo:',dimQ:'Clique para indicar o lado (quadrante) do retângulo:',
    area:'Informe a área do retângulo:',areaK:'Calcular as dimensões a partir do [Comprimento/Largura] <Comprimento>:',areaV:'Informe o '+(ds.areaK==='L'?'largura':'comprimento')+' do retângulo:'}[ds.phase]; },
  make:function(ds,w,h){ var R=rectBuild(ds.C1,w,h,ds.rot,ds.ch,ds.fr); if(R.err){ log(R.err,'er'); return false; }
    snapshot(); addE(R.e,true); var W=Math.abs(w),H=Math.abs(h);
    log('Retângulo '+gNum(+W.toFixed(4))+' × '+gNum(+H.toFixed(4))+' (área '+gNum(+(W*H).toFixed(4))+')'+(ds.rot?', girado '+gNum(+(ds.rot*180/Math.PI).toFixed(4))+'°':'')+(ds.ch?', cantos chanfrados '+ds.ch.map(function(v){ return gNum(v); }).join(' × '):'')+(ds.fr?', cantos arredondados r='+gNum(ds.fr):'')+'.','ok');
    ncEnd(); renderAll(); return true; },
  local:function(ds,p){ var dx=p.x-ds.C1.x,dy=p.y-ds.C1.y,c=Math.cos(-ds.rot),s=Math.sin(-ds.rot); return {x:dx*c-dy*s,y:dx*s+dy*c}; },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    switch(ds.phase){
      case 'c1': ds.C1=p; ds.pts=[p]; ds.phase=ds.after1||'c2'; ds.after1=null; return;
      case 'c2': var q=this.local(ds,p); this.make(ds,q.x,q.y); return;
      case 'rot': ds.rot=Math.atan2(p.y-ds.C1.y,p.x-ds.C1.x); ds.phase='c2'; return;
      case 'dimQ': var q2=this.local(ds,p); this.make(ds,(q2.x<0?-1:1)*ds.dL,(q2.y<0?-1:1)*ds.dW); return;
    }
  },
  input:function(ds,u,raw){
    var U=cadTyped(raw),t=String(raw).trim(),num=/^-?\d+([.,]\d+)?$/.test(t)?parseFloat(t.replace(',','.')):null,ph=ds.phase;
    if(ph==='rot'&&/^-?[\d.]+,-?[\d.]+$/.test(t)) num=null; /* no ângulo, "a,b" é ponto (regra do ARC, v8.17); nas distâncias, vírgula decimal */
    if(ph==='c1'){ if(U==='C'||U==='CH'||U==='CHANFRO'||U==='CHAMFER'){ ds.back='c1'; ds.phase='ch1'; return true; } if(U==='CO'||U==='F'||U==='CONCORDANCIA'||U==='FILLET'){ ds.phase='fr'; return true; } }
    if(ph==='c2'){ if(U==='A'||U==='AREA'){ ds.phase='area'; return true; } if(U==='D'||U==='DIMENSOES'||U==='DIMENSIONS'){ ds.phase='dimL'; return true; } if(U==='R'||U==='ROTACAO'||U==='ROTATION'){ ds.phase='rot'; return true; } }
    if(ph==='ch2'&&u===''){ ds.ch=[ds.ch[0],ds.ch[0]]; ds.phase='c1'; return true; }
    if(ph==='areaK'){ ds.areaK=(U==='L'||U==='LARGURA'||U==='W')?'L':'C'; ds.phase='areaV'; return true; }
    if(num!==null){
      if(ph==='ch1'&&num>=0){ ds.ch=[num,num]; ds.phase='ch2'; return true; }
      if(ph==='ch2'&&num>=0){ ds.ch=[ds.ch[0],num]; ds.phase='c1'; return true; }
      if(ph==='fr'&&num>=0){ ds.fr=num>0?num:null; ds.phase='c1'; return true; }
      if(ph==='rot'){ ds.rot=num*Math.PI/180; ds.phase='c2'; return true; }
      if(ph==='dimL'&&num>0){ ds.dL=num; ds.phase='dimW'; return true; }
      if(ph==='dimW'&&num>0){ ds.dW=num; ds.phase='dimQ'; return true; }
      if(ph==='area'&&num>0){ ds.area=num; ds.phase='areaK'; return true; }
      if(ph==='areaV'&&num>0){ var o=ds.area/num; if(ds.areaK==='L') this.make(ds,o,num); else this.make(ds,num,o); return true; }
    }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.pts.length?ds.pts[ds.pts.length-1]:null); if(!p) return false; this.click(ds,p); return true;
  },
  preview:function(ctx,ds,hp){ if(!hp) return; var R=null;
    if(ds.phase==='c2'){ var q=this.local(ds,hp); R=rectBuild(ds.C1,q.x,q.y,ds.rot,ds.ch,ds.fr); }
    else if(ds.phase==='dimQ'){ var q2=this.local(ds,hp); R=rectBuild(ds.C1,(q2.x<0?-1:1)*ds.dL,(q2.y<0?-1:1)*ds.dW,ds.rot,ds.ch,ds.fr); }
    else if(ds.phase==='rot') ncRubber(ctx,ds.C1,hp);
    if(R&&R.e){ ctx.save(); ctx.globalAlpha=.8; R.e.id='recghost'; R.e.ly=S.curLy; R.e.col=S.style.col; drawE(ctx,R.e,true); ctx.restore(); } }
};

// ── MENUS ───────────────────────────────────────────────────────────────────
function lnIcon(id){
  var dot=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="1.9" fill="#ffb020" stroke="none"/>'; },xl=function(d){ return '<path d="'+d+'" stroke-dasharray="3 1.6"/>'; };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'+({
    line:'<path d="M4 19 L20 5"/>'+dot(4,19)+dot(20,5),
    xl:xl('M1 21 L23 3')+dot(9,14.5)+dot(15,9.5),
    hor:xl('M1 12 H23')+dot(12,12)+'<path d="M17 9 l3 3 -3 3" stroke-width="1.2"/>',
    ver:xl('M12 1 V23')+dot(12,12),
    ang:xl('M2 20 L22 6')+'<path d="M2 20 H12" stroke-width="1"/><path d="M8 20 A6 6 0 0 0 7.2 16.4" stroke="#ffb020" stroke-width="1.3"/>',
    bis:'<path d="M3 20 L21 20 M3 20 L13 4" stroke-width="1.2"/>'+xl('M3 20 L22 9')+dot(3,20),
    par:'<path d="M2 17 L18 3" stroke-width="1.3"/>'+xl('M6 22 L23 7')+'<path d="M9 11.5 L12.5 15.5" stroke="#ffb020" stroke-width="1.2"/>',
    ray:'<path d="M4 19 L23 2.5" stroke-dasharray="3 1.6"/>'+dot(4,19)
  }[id]||'')+'</svg>';
}
var LN_SPLIT=cadSplit({btn:'rb-line',menu:'ln-menu',key:'educad-linha-metodo',def:'line',title:'Linha',cmd:'L',cabec:'tipo',
  resumo:'linha, linhas de construção (horizontal, vertical, ângulo, bissetriz, paralela) e semirreta',icon:lnIcon,
  items:[{id:'line',nm:'Linha',dica:'Segmentos de reta ponto a ponto; Enter encerra.'},
         {sep:1},
         {id:'xl',nm:'Linha de construção',dica:'XLINE: linha infinita por um ponto e um ponto de passagem (várias pelo mesmo ponto); serve de guia para projeções e alinhamentos.'},
         {id:'hor',nm:'Construção horizontal',dica:'Linhas de construção horizontais pelos pontos clicados.'},
         {id:'ver',nm:'Construção vertical',dica:'Linhas de construção verticais pelos pontos clicados (ex.: projeções entre vistas).'},
         {id:'ang',nm:'Construção com ângulo',dica:'Digite o ângulo (ou [Referência] a uma linha existente) e clique os pontos de passagem.'},
         {id:'bis',nm:'Bissetriz',dica:'Clique o vértice e um ponto em cada lado: a linha de construção divide o ângulo ao meio.'},
         {id:'par',nm:'Paralela (deslocamento)',dica:'Digite a distância (ou [Através] de um ponto), selecione a linha e clique o lado.'},
         {sep:1},
         {id:'ray',nm:'Semirreta',dica:'RAY: linha infinita só para um lado, a partir do ponto inicial.'}],
  run:function(id){ if(id==='line'){ setTool('line'); return; } if(S.ds&&S.tool!=='select') setTool('select');
    if(id==='ray'){ setTool('ray'); return; } S._xlMode={xl:'',hor:'hor',ver:'ver',ang:'ang',bis:'bis',par:'par'}[id]; setTool('xline'); S._xlMode=null; }});
function recIcon(id){
  var dot=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="1.9" fill="#ffb020" stroke="none"/>'; };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">'+({
    c2:'<rect x="3.5" y="6" width="17" height="12"/>'+dot(3.5,18)+dot(20.5,6),
    dim:'<rect x="3.5" y="8" width="17" height="11"/><path d="M3.5 4.5 H20.5 M3.5 3 V6 M20.5 3 V6" stroke="#ffb020" stroke-width="1.2"/>',
    area:'<rect x="3.5" y="6" width="17" height="12" fill="#ffb020" fill-opacity=".25"/><text x="12" y="15" font-size="6" text-anchor="middle" fill="currentColor" stroke="none">m²</text>',
    rot:'<path d="M5 15 L15 4 L21 9.5 L11 20.5 Z"/><path d="M5 15 H12" stroke-width="1"/><path d="M9.5 15 A4.5 4.5 0 0 0 8.2 11.6" stroke="#ffb020" stroke-width="1.2"/>',
    cham:'<path d="M7 6 H17 L20.5 9.5 V14.5 L17 18 H7 L3.5 14.5 V9.5 Z"/><path d="M17 6 L20.5 9.5" stroke="#ffb020" stroke-width="1.8"/>',
    fill:'<rect x="3.5" y="6" width="17" height="12" rx="3.5"/><path d="M17 6 A3.5 3.5 0 0 1 20.5 9.5" stroke="#ffb020" stroke-width="1.8"/>'
  }[id]||'')+'</svg>';
}
var REC_SPLIT=cadSplit({btn:'rb-rectangle',menu:'rec-menu',key:'educad-retangulo-metodo',def:'c2',title:'Retângulo',cmd:'REC',cabec:'método de construção',
  resumo:'2 cantos, dimensões, área, rotacionado e cantos chanfrados ou arredondados',icon:recIcon,
  items:[{id:'c2',nm:'2 Cantos',dica:'Clique dois cantos opostos.'},
         {id:'dim',nm:'Dimensões',dica:'Clique o primeiro canto, digite comprimento e largura e clique o lado para onde o retângulo vai.'},
         {id:'area',nm:'Área',dica:'Clique o primeiro canto, digite a área e o comprimento (ou a largura): a outra medida é calculada.'},
         {id:'rot',nm:'Rotacionado',dica:'Clique o primeiro canto, dê o ângulo (digite ou clique) e o canto oposto.'},
         {sep:1},
         {id:'cham',nm:'Cantos chanfrados',dica:'Digite as duas distâncias de chanfro e clique os cantos.'},
         {id:'fill',nm:'Cantos arredondados',dica:'Digite o raio de concordância e clique os cantos.'}],
  run:function(id){ if(id==='c2'){ setTool('rectangle'); return; } if(S.ds&&S.tool!=='select') setTool('select'); S._recMet=id; setTool('rectm'); S._recMet=null; }});

// ── comandos digitados: XLINE/XL, RAY; opções do REC clássico ───────────────
(function(){
  var st=setTool; setTool=function(t){ var r=st.apply(this,arguments); if(t==='rectangle') S._recN0=S.ents.length; return r; };
  var ok=onCmdKey; onCmdKey=function(e){
    if(e&&e.key==='Enter'&&S.tool==='rectangle'){ var ci=document.getElementById('cmdinput'),v=ci?ci.value.trim():'',U=cadTyped(v),has=S.ds&&S.ds.pts&&S.ds.pts.length;
      /* no REC clássico (que repete), C e F continuam sendo os comandos CIRCLE e FILLET: as opções são CH e CO */
      var fresh=S._recN0!==undefined&&S.ents.length===S._recN0; /* só antes do 1º retângulo desta execução */
      if(!has&&fresh){ var m=(U==='CH'||U==='CHANFRO'||U==='CHAMFER')?'cham':(U==='CO'||U==='CONCORDANCIA'||U==='FILLET')?'fill':null; if(m){ ci.value=''; REC_SPLIT.run(m,true); return; } }
      else { var ph=(U==='A'||U==='AREA')?'area':(U==='D'||U==='DIMENSOES'||U==='DIMENSIONS')?'dimL':(U==='R'||U==='ROTACAO'||U==='ROTATION')?'rot':null;
        if(ph){ ci.value=''; var c=S.ds.pts[0]; S.ds=null; S._recC1={x:c.x,y:c.y}; S._recPh=ph; S._recMet='c2x'; setTool('rectm'); S._recC1=null; S._recPh=null; S._recMet=null; return; } } }
    return ok.apply(this,arguments);
  };
})();
