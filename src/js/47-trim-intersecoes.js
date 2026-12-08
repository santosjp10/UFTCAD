/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.22 — TRIM/EXTEND COM INTERSEÇÕES REAIS EM CÍRCULOS E ARCOS
   Diagnóstico: círculos e arcos já eram entidades verdadeiras (circ:
   centro e raio; arc: centro, raio e ângulos). O problema estava no
   cálculo das interseções usado pelo TRIM/EXTEND:
   • com o círculo/arco como alvo e uma reta como limite, a reta era
     tratada como INFINITA — surgiam pontos de corte nos prolongamentos
     das linhas e o trecho era removido em vários pedaços;
   • polilinhas (inclusive retângulos) e elipses/splines eram ignoradas
     como limite de círculos e arcos;
   • um arco com um único corte não podia ser aparado entre a ponta e o
     corte (no modo Rápido o arco inteiro era apagado).
   Correção (como no AutoCAD): o objeto de corte vale só onde existe;
   apenas o objeto que está sendo aparado/estendido é prolongado. O arco
   é aparado entre cortes consecutivos ou entre a ponta e o corte.
   ═══════════════════════════════════════════════════════════════════ */
// objeto de corte → primitivas limitadas (segmentos, arcos, círculos)
function teCutPrims(e){
  if(!e) return [];
  switch(e.tp){
    case 'line': return [{k:'l',x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2}];
    case 'circ': return [{k:'c',cx:e.cx,cy:e.cy,r:e.r}];
    case 'arc':  return [{k:'a',cx:e.cx,cy:e.cy,r:e.r,sa:e.sa,ea:e.ea}];
    case 'pl':
      if(typeof plSegs==='function'&&Array.isArray(e.pts)&&e.pts.length>1) return plSegs(e).map(function(s){ return s.kind==='arc'?{k:'a',cx:s.cx,cy:s.cy,r:s.r,sa:s.sa,ea:s.ea}:{k:'l',x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2}; });
      break;
  }
  if(typeof entSegs==='function') return entSegs(e).map(function(s){ return {k:'l',x1:s[0],y1:s[1],x2:s[2],y2:s[3]}; });
  return [];
}
var TE_EPS=1e-9;
// interseções do alvo (reta prolongável, ou circunferência do círculo/arco) com uma primitiva de corte limitada
function teIntPrim(tg,c){
  var out=[],i,ips;
  if(tg.tp==='line'){
    if(c.k==='l'){ var r=lineLineInt(tg.x1,tg.y1,tg.x2,tg.y2,c.x1,c.y1,c.x2,c.y2); if(r&&r.u>=-TE_EPS&&r.u<=1+TE_EPS) out.push({t:r.t,x:r.x,y:r.y}); }
    else { ips=lineCircInt(tg.x1,tg.y1,tg.x2,tg.y2,c.cx,c.cy,c.r);
      for(i=0;i<ips.length;i++){ if(c.k==='a'&&!arcHas(Math.atan2(ips[i].y-c.cy,ips[i].x-c.cx),c.sa,c.ea)) continue; out.push({t:ips[i].t,x:ips[i].x,y:ips[i].y}); } }
    return out;
  }
  // alvo circular: a circunferência inteira (o doTrim/doExtend decide o que está no arco)
  if(c.k==='l'){
    ips=lineCircInt(c.x1,c.y1,c.x2,c.y2,tg.cx,tg.cy,tg.r);
    for(i=0;i<ips.length;i++){ if(ips[i].t<-TE_EPS||ips[i].t>1+TE_EPS) continue; out.push({t:Math.atan2(ips[i].y-tg.cy,ips[i].x-tg.cx),x:ips[i].x,y:ips[i].y,isAng:true}); }
    return out;
  }
  var dx=c.cx-tg.cx,dy=c.cy-tg.cy,d=Math.hypot(dx,dy),sc=Math.max(tg.r,c.r,1)*1e-9;
  if(d<sc||d>tg.r+c.r+sc||d<Math.abs(tg.r-c.r)-sc) return out;
  var aa=(tg.r*tg.r-c.r*c.r+d*d)/(2*d),h2=tg.r*tg.r-aa*aa,h=h2>0?Math.sqrt(h2):0,mx=tg.cx+aa*dx/d,my=tg.cy+aa*dy/d;
  var cand=h>sc?[{x:mx+h*dy/d,y:my-h*dx/d},{x:mx-h*dy/d,y:my+h*dx/d}]:[{x:mx,y:my}];
  cand.forEach(function(p){ if(c.k==='a'&&!arcHas(Math.atan2(p.y-c.cy,p.x-c.cx),c.sa,c.ea)) return; out.push({t:Math.atan2(p.y-tg.cy,p.x-tg.cx),x:p.x,y:p.y,isAng:true}); });
  return out;
}
(function(){
  var _ei=entIntersect;
  entIntersect=function(a,b){
    if(!a||!b) return [];
    if(a.tp!=='line'&&a.tp!=='circ'&&a.tp!=='arc') return _ei(a,b);
    var P=teCutPrims(b),out=[];
    P.forEach(function(c){ teIntPrim(a,c).forEach(function(p){ if(!out.some(function(q){ return Math.abs(q.x-p.x)<1e-9&&Math.abs(q.y-p.y)<1e-9; })) out.push(p); }); });
    return out;
  };
  // arco: apara entre cortes consecutivos ou entre a ponta e o corte (basta um corte)
  var _dt=doTrim;
  doTrim=function(tgt,pick,cutters){
    if(!tgt||tgt.tp!=='arc') return _dt.apply(this,arguments);
    var TW=Math.PI*2,nrm=function(v){ return ((v%TW)+TW)%TW; },span=nrm(tgt.ea-tgt.sa); if(span<1e-12) span=TW;
    var ips=getIntersections(tgt,cutters),us=[];
    ips.forEach(function(p){ var u=nrm(Math.atan2(p.y-tgt.cy,p.x-tgt.cx)-tgt.sa); if(u>1e-9&&u<span-1e-9) us.push(u); });
    us.sort(function(x,y){ return x-y; }); us=us.filter(function(v,i){ return i===0||v-us[i-1]>1e-9; });
    if(!us.length) return false;
    var uc=nrm(Math.atan2(pick.y-tgt.cy,pick.x-tgt.cx)-tgt.sa); if(uc>span) uc=(uc-span<TW-uc)?span:0;
    var prev=0,next=span; us.forEach(function(u){ if(u<uc) prev=u; else if(u>uc&&next===span) next=u; });
    if(prev===0&&next===span) return false;
    snapshot();
    var idx=S.ents.indexOf(tgt),ne=[];
    if(prev>1e-9){ var e1=clon(tgt); e1.sa=nrm(tgt.sa); e1.ea=nrm(tgt.sa+prev); ne.push(e1); }
    if(span-next>1e-9){ var e2=clon(tgt); e2.sa=nrm(tgt.sa+next); e2.ea=nrm(tgt.ea); ne.push(e2); }
    if(ne.length) S.ents.splice.apply(S.ents,[idx,1].concat(ne)); else S.ents.splice(idx,1);
    log('Trim arco.','ok'); renderAll(); return true;
  };
})();
