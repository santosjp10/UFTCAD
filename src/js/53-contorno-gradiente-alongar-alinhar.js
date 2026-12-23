/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.30 — CONTORNO, GRADIENTE, ALONGAR E ALINHAR (Lote 4, como no AutoCAD/ZWCAD)
   • BOUNDARY/BO: clique dentro de uma área fechada e o contorno vira uma
     polilinha fechada (arcos preservados como arcos), com as ilhas
     [Ilhas Sim/Não]. Informa área e perímetro — útil para talhões.
   • GRADIENT/GD: preenchimento em degradê (hachura do tipo 'grad'):
     Linear, Cilíndrico, Cilíndrico invertido, Esférico, Esférico
     invertido; duas cores, ângulo, centralizado. Tela, Layout, PDF, PNG,
     SVG (linearGradient/radialGradient) e DXF 2000 (HATCH com gradiente).
   • LENGTHEN/LEN: altera o comprimento de linhas, arcos e polilinhas
     abertas na ponta clicada — [DElta/Percentual/Total/DInâmico], e
     ângulo para arcos.
   • ALIGN/AL: move, gira e (opcionalmente) escala objetos por pares de
     pontos de origem e destino.
   • Botões com seta ▾: Hachura (Hachura, Gradiente, Contorno), Mover
     (Mover, Alinhar) e Esticar (Esticar, Alongar).
   ═══════════════════════════════════════════════════════════════════ */

// ══ BOUNDARY ════════════════════════════════════════════════════════════
function boCircles(){ var C=[];
  S.ents.forEach(function(e){ var ly=getLy(e.ly); if(ly&&!ly.vis) return;
    if(e.tp==='circ'||e.tp==='arc') C.push({cx:e.cx,cy:e.cy,r:e.r});
    else if(e.tp==='pl'&&e.pts&&e.pts.length>1) plSegs(e).forEach(function(s){ if(s.kind==='arc') C.push({cx:s.cx,cy:s.cy,r:s.r}); }); });
  return C; }
function boOn(p,c){ return Math.abs(Math.hypot(p.x-c.cx,p.y-c.cy)-c.r)<=Math.max(1e-7,c.r*3e-3); }
function boNorm(a){ while(a>Math.PI) a-=2*Math.PI; while(a<=-Math.PI) a+=2*Math.PI; return a; }
// interseção de reta (por a,b) com círculo: raiz mais próxima de p
function boLineCirc(a,b,c,p){ var dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy; if(L2<1e-18) return null;
  var fx=a.x-c.cx,fy=a.y-c.cy,B=2*(fx*dx+fy*dy),Cc=fx*fx+fy*fy-c.r*c.r,D=B*B-4*L2*Cc; if(D<0) D=0;
  var s=Math.sqrt(D),best=null,bd=Infinity; [(-B-s)/(2*L2),(-B+s)/(2*L2)].forEach(function(t){ var q={x:a.x+dx*t,y:a.y+dy*t},d=Math.hypot(q.x-p.x,q.y-p.y); if(d<bd){bd=d;best=q;} }); return best; }
function boCircCirc(c1,c2,p){ var dx=c2.cx-c1.cx,dy=c2.cy-c1.cy,d=Math.hypot(dx,dy); if(d<1e-12||d>c1.r+c2.r+1e-9||d<Math.abs(c1.r-c2.r)-1e-9) return null;
  var a=(c1.r*c1.r-c2.r*c2.r+d*d)/(2*d),h=Math.sqrt(Math.max(0,c1.r*c1.r-a*a)),mx=c1.cx+a*dx/d,my=c1.cy+a*dy/d;
  var q1={x:mx-h*dy/d,y:my+h*dx/d},q2={x:mx+h*dy/d,y:my-h*dx/d}; return Math.hypot(q1.x-p.x,q1.y-p.y)<Math.hypot(q2.x-p.x,q2.y-p.y)?q1:q2; }
// laço (polígono amostrado) → vértices de polilinha com bulge, arcos reconstruídos
function boToPl(poly,C){
  var n=poly.length,P=poly.map(function(p){return {x:p.x,y:p.y};}),ec=[];
  for(var i=0;i<n;i++){ var a=P[i],b=P[(i+1)%n],k=-1,ch=Math.hypot(b.x-a.x,b.y-a.y);
    for(var j=0;j<C.length&&k<0;j++) if(ch<C[j].r*0.3&&boOn(a,C[j])&&boOn(b,C[j])) k=j; ec.push(k); }
  if(ec.every(function(k){return k<0;})) return boSimplify(P.map(function(p){return {x:p.x,y:p.y,b:0};}));
  // círculo completo
  if(ec.every(function(k){return k===ec[0];})){ var c=C[ec[0]],s=0; for(var q=0;q<n;q++) s+=boNorm(Math.atan2(P[(q+1)%n].y-c.cy,P[(q+1)%n].x-c.cx)-Math.atan2(P[q].y-c.cy,P[q].x-c.cx));
    var a0=Math.atan2(P[0].y-c.cy,P[0].x-c.cx),sg=s>=0?1:-1; return [{x:c.cx+c.r*Math.cos(a0),y:c.cy+c.r*Math.sin(a0),b:sg},{x:c.cx-c.r*Math.cos(a0),y:c.cy-c.r*Math.sin(a0),b:sg}]; }
  // refina os vértices de junção (reta-arco, arco-arco) para a interseção exata
  for(var v=0;v<n;v++){ var ein=ec[(v-1+n)%n],eout=ec[v]; if(ein===eout) continue;
    var q2=null;
    if(ein>=0&&eout>=0) q2=boCircCirc(C[ein],C[eout],P[v]);
    else if(eout>=0) q2=boLineCirc(P[(v-1+n)%n],P[v],C[eout],P[v]);
    else q2=boLineCirc(P[(v+1)%n],P[v],C[ein],P[v]);
    if(q2&&Math.hypot(q2.x-P[v].x,q2.y-P[v].y)<(C[ein>=0?ein:eout].r*0.05+1e-9)) P[v]=q2; }
  // começa num vértice em que a aresta anterior é diferente
  var st=0; for(var w=0;w<n;w++) if(ec[(w-1+n)%n]!==ec[w]){ st=w; break; }
  var out=[],m=0;
  while(m<n){ var i0=(st+m)%n,k0=ec[i0];
    if(k0<0){ out.push({x:P[i0].x,y:P[i0].y,b:0}); m++; continue; }
    var c2=C[k0],th=0,m2=m; while(m2<n&&ec[(st+m2)%n]===k0){ var ia=(st+m2)%n,ib=(ia+1)%n; th+=boNorm(Math.atan2(P[ib].y-c2.cy,P[ib].x-c2.cx)-Math.atan2(P[ia].y-c2.cy,P[ia].x-c2.cx)); m2++; }
    out.push({x:P[i0].x,y:P[i0].y,b:Math.tan(th/4)}); m=m2; }
  return boSimplify(out);
}
function boSimplify(V){ // tira vértices colineares entre dois trechos retos
  var ch=true; while(ch&&V.length>3){ ch=false;
    for(var i=0;i<V.length;i++){ var a=V[(i-1+V.length)%V.length],b=V[i],c=V[(i+1)%V.length]; if(a.b||b.b) continue;
      var L=Math.hypot(c.x-a.x,c.y-a.y),cr=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),dot=(b.x-a.x)*(c.x-a.x)+(b.y-a.y)*(c.y-a.y);
      if(L>1e-12&&Math.abs(cr)/L<1e-9*Math.max(1,L)&&dot>0&&dot<L*L){ V.splice(i,1); ch=true; break; } } }
  return V; }
// área (com sinal) e perímetro de uma polilinha fechada com bulges
function boAreaPer(V){ var A=0,P=0,n=V.length;
  for(var i=0;i<n;i++){ var a=V[i],b=V[(i+1)%n],c=Math.hypot(b.x-a.x,b.y-a.y); A+=(a.x*b.y-b.x*a.y)/2;
    if(a.b){ var th=4*Math.atan(a.b),r=c/(2*Math.sin(Math.abs(th)/2)); A+=(th>0?1:-1)*r*r/2*(Math.abs(th)-Math.sin(Math.abs(th))); P+=r*Math.abs(th); } else P+=c; }
  return {a:A,p:P}; }
function boundaryPolys(pt,ilhas){
  var r=boundaryFind(pt); if(r.err) return r; var C=boCircles();
  var loops=ilhas?r.loops:[r.loops[0]];
  return {pls:loops.map(function(L){ return boToPl(L,C); })};
}
NC.boundary={
  init:function(ds){ ds.phase='pick'; ds.n=0; if(S.boIlhas===undefined) S.boIlhas=true; },
  prompt:function(){ return 'BOUNDARY Clique um ponto interno ou [Ilhas: '+(S.boIlhas?'Sim':'Não')+' — digite I para trocar] <Enter conclui>:'; },
  click:function(ds,pt){
    var R=boundaryPolys(pt,S.boIlhas); if(R.err){ log('BOUNDARY: '+R.err,'er'); return; }
    snapshot(); var tot=0,per=0;
    R.pls.forEach(function(V,i){ var e={tp:'pl',pts:V,closed:true}; addE(e,true); var ap=boAreaPer(V); tot+=(i?-1:1)*Math.abs(ap.a); if(!i) per=ap.p; });
    ds.n+=R.pls.length;
    log('BOUNDARY: '+R.pls.length+' polilinha(s) criada(s)'+(R.pls.length>1?' (contorno + '+(R.pls.length-1)+' ilha(s))':'')+' — área '+gNum(tot)+' · perímetro externo '+gNum(per)+'.','ok'); renderAll(); },
  input:function(ds,u,raw){ var U=cadTyped(raw);
    if(U==='I'||U==='ILHAS'||U==='ISLANDS'){ S.boIlhas=!S.boIlhas; log('Ilhas: '+(S.boIlhas?'Sim (contornos internos também viram polilinhas)':'Não (só o contorno externo)'),'inf'); return true; }
    if(u===''){ if(!ds.n) log('BOUNDARY: nenhum contorno criado.','inf'); ncEnd(); return true; }
    var p=ncPointFrom(raw,null); if(p){ this.click(ds,p); return true; } return false; },
  preview:function(){}
};

// ══ GRADIENTE ═══════════════════════════════════════════════════════════
var GRAD_TIPOS=[['LINEAR','Linear'],['CYLINDER','Cilíndrico'],['INVCYLINDER','Cilíndrico invertido'],['SPHERICAL','Esférico'],['INVSPHERICAL','Esférico invertido']];
function gradNome(t){ for(var i=0;i<GRAD_TIPOS.length;i++) if(GRAD_TIPOS[i][0]===t) return GRAD_TIPOS[i][1]; return 'Linear'; }
function gradGeom(e){
  var b=hatchLoopsBox(e.loops),a=(e.gang||0)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),cx=b.x+b.w/2,cy=b.y+b.h/2;
  var h=Math.abs(ux)*b.w/2+Math.abs(uy)*b.h/2||1,sh=e.gcen===false?0.3:0,c1=safeCol(e.gc1||'#2e7d32'),c2=safeCol(e.gc2||'#e8f5e9'),t=e.gt||'LINEAR';
  if(t==='SPHERICAL'||t==='INVSPHERICAL'){ var R=Math.hypot(b.w,b.h)/2||1;
    return {kind:'rad',cx:cx-ux*R*sh,cy:cy-uy*R*sh,r:R*(1+sh),stops:t==='SPHERICAL'?[[0,c2],[1,c1]]:[[0,c1],[1,c2]]}; }
  var g={kind:'lin',x1:cx-ux*h,y1:cy-uy*h,x2:cx+ux*h,y2:cy+uy*h};
  if(t==='LINEAR') g.stops=[[0,c1],[Math.max(0.01,1-2*sh),c2],[1,c2]];
  else { var m=0.5-sh,A=t==='CYLINDER'?c1:c2,B=t==='CYLINDER'?c2:c1; g.stops=[[0,A],[m,B],[1,A]]; }
  return g;
}
function gradPaint(ctx,G,map){ var g;
  if(G.kind==='lin'){ var a=map(G.x1,G.y1),b=map(G.x2,G.y2); g=ctx.createLinearGradient(a.x,a.y,b.x,b.y); }
  else { var c=map(G.cx,G.cy),q=map(G.cx+G.r,G.cy),rr=Math.max(1e-6,Math.hypot(q.x-c.x,q.y-c.y)); g=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,rr); }
  G.stops.forEach(function(s){ g.addColorStop(Math.max(0,Math.min(1,s[0])),s[1]); }); return g; }
var GRAD_SEQ=0;
function gradSvgDef(G,f){ var id='edgrad'+(++GRAD_SEQ),st=G.stops.map(function(s){ return '<stop offset="'+(+s[0].toFixed(4))+'" stop-color="'+escHTML(safeCol(s[1]))+'"/>'; }).join('');
  var d=G.kind==='lin'?'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+f(G.x1)+'" y1="'+f(-G.y1)+'" x2="'+f(G.x2)+'" y2="'+f(-G.y2)+'">'+st+'</linearGradient>'
    :'<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="'+f(G.cx)+'" cy="'+f(-G.cy)+'" r="'+f(G.r)+'">'+st+'</radialGradient>';
  return {id:id,def:'<defs>'+d+'</defs>'}; }
function gradRGB(h){ var m=/^#?([0-9a-f]{6})$/i.exec(String(h||'')); return m?parseInt(m[1],16):0; }
function gradACI(h){ var v=gradRGB(h),r=v>>16,g=(v>>8)&255,b=v&255,best=7,bd=Infinity;
  Object.keys(ACI_BASE).forEach(function(k){ var w=parseInt(ACI_BASE[k].slice(1),16),d=Math.pow(r-(w>>16),2)+Math.pow(g-((w>>8)&255),2)+Math.pow(b-(w&255),2); if(d<bd){bd=d;best=+k;} }); return best; }
// DXF 2000: HATCH SOLID com os dados do gradiente (grupos 450–470)
function gradDxf(e,g,n){
  g(10,'0.0');g(20,'0.0');g(30,'0.0');g(210,'0.0');g(220,'0.0');g(230,'1.0');
  g(2,'SOLID');g(70,1);g(71,0);g(91,e.loops.length);
  e.loops.forEach(function(Lp,li){ g(92,li===0?3:2);g(72,0);g(73,1);g(93,Lp.length); Lp.forEach(function(v){g(10,n(v.x));g(20,n(v.y));}); g(97,0); });
  g(75,1);g(76,1);g(98,0);
  g(450,1);g(451,0);g(452,0);g(453,2);g(460,n((e.gang||0)*Math.PI/180));g(461,e.gcen===false?'1.0':'0.0');g(462,'1.0');
  [e.gc1||'#2e7d32',e.gc2||'#e8f5e9'].forEach(function(c){ g(463,'0.0');g(63,gradACI(c));g(421,gradRGB(c)); });
  g(470,e.gt||'LINEAR');
}
(function(){
  var d0=drawHatchLoops; drawHatchLoops=function(ctx,e,map,sc,col){
    if(e.htype!=='grad') return d0.apply(this,arguments);
    ctx.save(); ctx.beginPath();
    e.loops.forEach(function(L){ L.forEach(function(p,i){ var q=map(p.x,p.y); if(i) ctx.lineTo(q.x,q.y); else ctx.moveTo(q.x,q.y); }); ctx.closePath(); });
    ctx.setLineDash([]); ctx.fillStyle=gradPaint(ctx,gradGeom(e),map); ctx.fill('evenodd');
    if(col==='#60b8ff'){ ctx.globalAlpha=0.35; ctx.fillStyle=col; ctx.fill('evenodd'); ctx.globalAlpha=1; ctx.strokeStyle=col; ctx.lineWidth=1.2; ctx.setLineDash([5,3]); ctx.stroke(); }
    ctx.restore(); };
  var p0=entPrims; entPrims=function(e){
    if(e&&e.tp==='hatch'&&e.loops&&e.htype==='grad') return [{k:'fillpath',loops:e.loops,grad:gradGeom(e)}];
    return p0.apply(this,arguments); };
  var x0=xformE; xformE=function(e,fn,info){
    if(!(e&&e.tp==='hatch'&&e.htype==='grad')) return x0.apply(this,arguments);
    var a=e.gang||0; x0.apply(this,arguments);
    if(info.kind==='rot') e.gang=((a+info.rad*180/Math.PI)%360+360)%360;
    else if(info.kind==='mir') e.gang=((2*info.axisAng*180/Math.PI-a)%360+360)%360;
    else e.gang=a; };
  var g0=geomFields; geomFields=function(e){
    if(!(e&&e.tp==='hatch'&&e.loops&&e.htype==='grad')) return g0.apply(this,arguments);
    var F=[],a=Math.abs(polyArea(e.loops[0]))-e.loops.slice(1).reduce(function(s,L){return s+Math.abs(polyArea(L));},0);
    F.push({l:'Gradiente',sel:GRAD_TIPOS.map(function(t){return t[1];}),v:gradNome(e.gt),set:function(e,v){ var t=GRAD_TIPOS.filter(function(q){return q[1]===v;})[0]; if(!t) return false; e.gt=t[0]; }});
    F.push({l:'Cor 1',v:e.gc1||'#2e7d32',str:1,set:function(e,v){ v=String(v).trim(); if(!/^#[0-9a-f]{6}$/i.test(v)) return false; e.gc1=v; }});
    F.push({l:'Cor 2',v:e.gc2||'#e8f5e9',str:1,set:function(e,v){ v=String(v).trim(); if(!/^#[0-9a-f]{6}$/i.test(v)) return false; e.gc2=v; }});
    F.push({l:'Ângulo (°)',k:'gang'});
    F.push({l:'Centralizado',sel:['Sim','Não'],v:e.gcen===false?'Não':'Sim',set:function(e,v){ e.gcen=v!=='Não'; }});
    F.push({l:'Área',v:a,ro:true},{l:'Ilhas',v:e.loops.length-1,ro:true});
    return F; };
  var h0=hatchFromDxf; hatchFromDxf=function(E){
    var e=h0.apply(this,arguments); if(!e) return e;
    var c=E.c,isG=c.some(function(q){ return q[0]===450&&+q[1]===1; }); if(!isG) return e;
    var cols=c.filter(function(q){ return q[0]===421; }).map(function(q){ var v=(+q[1])&0xffffff; return '#'+('000000'+v.toString(16)).slice(-6); });
    var nm=(c.filter(function(q){ return q[0]===470; })[0]||[0,'LINEAR'])[1],an=(c.filter(function(q){ return q[0]===460; })[0]||[0,0])[1],shf=(c.filter(function(q){ return q[0]===461; })[0]||[0,0])[1];
    e.htype='grad'; delete e.pname; e.gt=GRAD_TIPOS.some(function(t){return t[0]===String(nm).trim().toUpperCase();})?String(nm).trim().toUpperCase():'LINEAR';
    e.gang=(parseFloat(an)||0)*180/Math.PI; e.gcen=!(parseFloat(shf)>0.5); e.gc1=cols[0]||'#2e7d32'; e.gc2=cols[1]||cols[0]||'#e8f5e9'; e.ang=0; e.sp=1;
    return e; };
})();
// janela do gradiente
function gradDlgBuild(){
  if(document.getElementById('ov-grad')) return;
  var ov=document.createElement('div'); ov.className='ov'; ov.id='ov-grad';
  var g=S.gradPat||{gt:'LINEAR',gc1:'#2e7d32',gc2:'#e8f5e9',gang:0,gcen:true};
  ov.innerHTML='<div class="modal" style="min-width:min(470px,94vw)"><h3>Gradiente (degradê)</h3>'+
    '<div style="padding:10px 14px;display:grid;gap:8px;font-size:calc(11px*var(--fs))">'+
    '<div style="font-size:calc(11px*var(--fs));color:var(--t2)">Tipo (duplo clique escolhe e fecha):</div><div id="grad-tipos" style="display:flex;gap:6px;flex-wrap:wrap"></div>'+
    '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">'+
    '<label>Cor 1 <input type="color" id="grad-c1" value="'+g.gc1+'"></label>'+
    '<label>Cor 2 <input type="color" id="grad-c2" value="'+g.gc2+'"></label>'+
    '<label>Ângulo (°) <input type="number" id="grad-ang" value="'+g.gang+'" step="any" style="width:64px;background:var(--bg3);border:1px solid var(--bdr);color:var(--t0);padding:3px 6px;border-radius:2px"></label>'+
    '<label><input type="checkbox" id="grad-cen"'+(g.gcen!==false?' checked':'')+'> Centralizado</label></div>'+
    '<div style="font-size:calc(11px*var(--fs));color:var(--t2)">Depois do OK, clique dentro das áreas fechadas (como na hachura) e confirme com Enter.</div></div>'+
    '<div class="mbtns" style="display:flex;justify-content:flex-end;gap:8px;padding:0 14px 12px"><button class="btn" onclick="closeOv(\'ov-grad\')">Cancelar</button><button class="btn p" onclick="confirmGrad()">OK</button></div></div>';
  document.body.appendChild(ov);
  var box=document.getElementById('grad-tipos');
  GRAD_TIPOS.forEach(function(t){ var it=document.createElement('div'); it.className='hpat-it'; it.setAttribute('data-gt',t[0]); it.title=t[1];
    var cv=document.createElement('canvas'); cv.width=64; cv.height=44; it.appendChild(cv); var sp=document.createElement('span'); sp.textContent=t[1]; it.appendChild(sp);
    it.addEventListener('click',function(){ S._gradSel=t[0]; gradMark(); }); it.addEventListener('dblclick',function(){ S._gradSel=t[0]; confirmGrad(); });
    box.appendChild(it); });
  ['grad-c1','grad-c2','grad-ang','grad-cen'].forEach(function(id){ document.getElementById(id).addEventListener('input',gradMark); document.getElementById(id).addEventListener('change',gradMark); });
}
function gradRead(){ var a=parseFloat(String(document.getElementById('grad-ang').value).replace(',','.'));
  return {gt:S._gradSel||'LINEAR',gc1:document.getElementById('grad-c1').value,gc2:document.getElementById('grad-c2').value,gang:isFinite(a)?a:0,gcen:document.getElementById('grad-cen').checked}; }
function gradMark(){ var R=gradRead();
  Array.prototype.forEach.call(document.querySelectorAll('#grad-tipos .hpat-it'),function(it){ var t=it.getAttribute('data-gt'); it.classList.toggle('on',t===R.gt);
    var cv=it.querySelector('canvas'),ctx=cv.getContext('2d'),W=cv.width,H=cv.height; ctx.clearRect(0,0,W,H);
    var e={tp:'hatch',htype:'grad',loops:[[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}]],gt:t,gc1:R.gc1,gc2:R.gc2,gang:R.gang,gcen:R.gcen};
    try{ drawHatchLoops(ctx,e,function(x,y){return {x:x,y:H-y};},1,'#c8d4ec'); }catch(err){} }); }
function showGradDlg(){ gradDlgBuild(); S._gradSel=(S.gradPat||{}).gt||'LINEAR'; gradMark(); document.getElementById('ov-grad').classList.add('show'); }
function confirmGrad(){ var R=gradRead(); S.gradPat=R;
  S.hatchPat={name:'Gradiente '+gradNome(R.gt),type:'grad',gt:R.gt,gc1:R.gc1,gc2:R.gc2,gang:R.gang,gcen:R.gcen,ang:0,sp:1};
  closeOv('ov-grad'); setTool('hatch'); }

// ══ LENGTHEN ════════════════════════════════════════════════════════════
if(!S.lenMode){ S.lenMode='DE'; S.lenVal=0; S.lenAng=false; S.lenPct=100; S.lenTot=1; S.lenTotAng=false; }
var TWO_PI=2*Math.PI;
function lenSweep(e){ var s=((e.ea-e.sa)%TWO_PI+TWO_PI)%TWO_PI; return s<1e-12?TWO_PI:s; }
function lenOf(e){ if(e.tp==='line') return Math.hypot(e.x2-e.x1,e.y2-e.y1); if(e.tp==='arc') return e.r*lenSweep(e); if(e.tp==='pl') return plSegs(e).reduce(function(s,g){ return s+segLen(g); },0); return 0; }
function lenSegDist(p,s){ if(s.kind==='arc'){ var a=Math.atan2(p.y-s.cy,p.x-s.cx); if(arcHas(a,s.sa,s.ea)) return Math.abs(Math.hypot(p.x-s.cx,p.y-s.cy)-s.r);
    return Math.min(Math.hypot(p.x-s.x1,p.y-s.y1),Math.hypot(p.x-s.x2,p.y-s.y2)); }
  var dx=s.x2-s.x1,dy=s.y2-s.y1,L2=dx*dx+dy*dy,t=L2>0?Math.max(0,Math.min(1,((p.x-s.x1)*dx+(p.y-s.y1)*dy)/L2)):0; return Math.hypot(p.x-s.x1-dx*t,p.y-s.y1-dy*t); }
function lenDist(e,p){ if(e.tp==='line') return lenSegDist(p,{kind:'line',x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2});
  if(e.tp==='arc') return lenSegDist(p,{kind:'arc',cx:e.cx,cy:e.cy,r:e.r,sa:e.sa,ea:e.ea,x1:e.cx+e.r*Math.cos(e.sa),y1:e.cy+e.r*Math.sin(e.sa),x2:e.cx+e.r*Math.cos(e.ea),y2:e.cy+e.r*Math.sin(e.ea)});
  if(e.tp==='pl') return Math.min.apply(null,plSegs(e).map(function(s){ return lenSegDist(p,s); }));
  return Infinity; }
function lenPick(pt,quiet){
  var hits=S.ents.filter(function(e){ return hitEnt(e,pt.x,pt.y); }).reverse();
  hits.sort(function(a,b){ return lenDist(a,pt)-lenDist(b,pt); }); /* o mais próximo do clique primeiro */
  for(var i=0;i<hits.length;i++){ var e=hits[i];
    if(e.tp==='circ'||e.tp==='ell'||e.tp==='rect'||(e.tp==='pl'&&e.closed)){ if(!quiet) log('LENGTHEN: objeto fechado não tem ponta para alongar.','er'); return null; }
    if(e.tp!=='line'&&e.tp!=='arc'&&!(e.tp==='pl'&&e.pts&&e.pts.length>1)){ continue; }
    if(!ncEditable(e)){ if(!quiet) log('LENGTHEN: objeto em camada bloqueada.','er'); return null; }
    var A,B; if(e.tp==='line'){ A={x:e.x1,y:e.y1}; B={x:e.x2,y:e.y2}; }
    else if(e.tp==='arc'){ A={x:e.cx+e.r*Math.cos(e.sa),y:e.cy+e.r*Math.sin(e.sa)}; B={x:e.cx+e.r*Math.cos(e.ea),y:e.cy+e.r*Math.sin(e.ea)}; }
    else { A=e.pts[0]; B=e.pts[e.pts.length-1]; }
    return {e:e,end:Math.hypot(pt.x-B.x,pt.y-B.y)<Math.hypot(pt.x-A.x,pt.y-A.y)?'b':'a'}; }
  return null; }
// altera o comprimento em dL (pode ser negativo) na ponta 'a' (início) ou 'b' (fim). Devolve mensagem de erro ou null.
function lenChange(e,end,dL){
  if(!isFinite(dL)) return 'valor inválido';
  if(e.tp==='line'){ var L=Math.hypot(e.x2-e.x1,e.y2-e.y1),L2=L+dL; if(!(L2>1e-9)) return 'o comprimento resultante seria nulo ou negativo';
    var ux=(e.x2-e.x1)/L,uy=(e.y2-e.y1)/L; if(end==='b'){ e.x2=e.x1+ux*L2; e.y2=e.y1+uy*L2; } else { e.x1=e.x2-ux*L2; e.y1=e.y2-uy*L2; } return null; }
  if(e.tp==='arc'){ var th=lenSweep(e),t2=th+dL/e.r; if(!(t2>1e-9)) return 'o arco resultante seria nulo ou negativo'; if(t2>=TWO_PI-1e-9) return 'o arco resultante fecharia o círculo';
    if(end==='b') e.ea=e.sa+t2; else e.sa=e.ea-t2; return null; }
  if(e.tp==='pl'){ var sg=plSegs(e),s=end==='b'?sg[sg.length-1]:sg[0],Ls=segLen(s),L3=Ls+dL; if(!(L3>1e-9)) return 'o trecho da ponta ficaria nulo ou negativo (LENGTHEN altera só o último trecho)';
    var P=e.pts,i=s.i,j=(i+1)%P.length;
    if(s.kind!=='arc'){ var vx=(s.x2-s.x1)/Ls,vy=(s.y2-s.y1)/Ls; if(end==='b'){ P[j].x=s.x1+vx*L3; P[j].y=s.y1+vy*L3; } else { P[i].x=s.x2-vx*L3; P[i].y=s.y2-vy*L3; } return null; }
    var t3=s.th*L3/Ls; if(Math.abs(t3)>=TWO_PI-1e-9) return 'o arco da ponta fecharia o círculo';
    if(end==='b'){ var ae=s.a1+t3; P[j].x=s.cx+s.r*Math.cos(ae); P[j].y=s.cy+s.r*Math.sin(ae); }
    else { var a2=s.a1+s.th,a1=a2-t3; P[i].x=s.cx+s.r*Math.cos(a1); P[i].y=s.cy+s.r*Math.sin(a1); }
    P[i].b=Math.tan(t3/4); return null; }
  return 'objeto não suportado';
}
function lenArcR(e,end){ if(e.tp==='arc') return e.r; if(e.tp==='pl'){ var sg=plSegs(e),s=end==='b'?sg[sg.length-1]:sg[0]; return s.kind==='arc'?s.r:null; } return null; }
function lenTargetD(e,end){ // dL pelo modo atual (não dinâmico)
  var L=lenOf(e),m=S.lenMode;
  if(m==='P') return L*(S.lenPct/100-1);
  if((m==='DE'&&S.lenAng)||(m==='T'&&S.lenTotAng)){ var r=lenArcR(e,end); if(!r) return {err:'o modo ângulo vale só para arcos'};
    if(m==='DE') return r*S.lenVal*Math.PI/180;
    var th=e.tp==='arc'?lenSweep(e):Math.abs(plSegs(e)[end==='b'?plSegs(e).length-1:0].th); return r*(S.lenTot*Math.PI/180-th); }
  if(m==='DE') return S.lenVal;
  return S.lenTot-L; }
function lenDynD(e,end,pt){
  if(e.tp==='line'){ var fx=end==='b'?e.x1:e.x2,fy=end==='b'?e.y1:e.y2,mx=end==='b'?e.x2:e.x1,my=end==='b'?e.y2:e.y1,L=Math.hypot(mx-fx,my-fy);
    return ((pt.x-fx)*(mx-fx)+(pt.y-fy)*(my-fy))/L-L; }
  if(e.tp==='arc'){ var a=Math.atan2(pt.y-e.cy,pt.x-e.cx),t=end==='b'?((a-e.sa)%TWO_PI+TWO_PI)%TWO_PI:((e.ea-a)%TWO_PI+TWO_PI)%TWO_PI; return e.r*(t-lenSweep(e)); }
  var sg=plSegs(e),s=end==='b'?sg[sg.length-1]:sg[0],Ls=segLen(s);
  if(s.kind!=='arc'){ var ox=end==='b'?s.x1:s.x2,oy=end==='b'?s.y1:s.y2,ex=end==='b'?s.x2:s.x1,ey=end==='b'?s.y2:s.y1; return ((pt.x-ox)*(ex-ox)+(pt.y-oy)*(ey-oy))/Ls-Ls; }
  var ap=Math.atan2(pt.y-s.cy,pt.x-s.cx),sg1=s.th>0?1:-1,t2;
  if(end==='b') t2=((sg1*(ap-s.a1))%TWO_PI+TWO_PI)%TWO_PI; else t2=((sg1*(s.a1+s.th-ap))%TWO_PI+TWO_PI)%TWO_PI;
  return s.r*t2-Ls; }
function lenModeTxt(){ var m=S.lenMode;
  return m==='P'?'Percentual '+gNum(S.lenPct)+'%':m==='T'?'Total '+(S.lenTotAng?gNum(S.lenTot)+'°':gNum(S.lenTot)):m==='DY'?'Dinâmico':'Delta '+(S.lenAng?gNum(S.lenVal)+'°':gNum(S.lenVal)); }
NC.lengthen={
  init:function(ds){ ds.phase='obj'; ds.pts=[]; },
  prompt:function(ds){ return {obj:'LENGTHEN Selecione um objeto para medir ou [DElta/Percentual/Total/DInâmico] <'+lenModeTxt()+'>:',
    de:'Incremento de comprimento (negativo encurta) ou [Ângulo] <'+gNum(S.lenAng?0:S.lenVal)+'>:',dea:'Incremento do ângulo (°) <'+gNum(S.lenAng?S.lenVal:0)+'>:',
    p:'Percentual do comprimento (ex.: 150 = +50%) <'+gNum(S.lenPct)+'>:',t:'Comprimento total ou [Ângulo] <'+gNum(S.lenTotAng?1:S.lenTot)+'>:',ta:'Ângulo total (°):',
    mod:'Selecione o objeto a alterar (clique perto da ponta) ou [Desfazer] — '+lenModeTxt()+' <Enter encerra>:',dyn:'Especifique o novo ponto final:'}[ds.phase]; },
  apply:function(ds,e,end,dL){ var msg=null; ncSnapshotApply(function(){ msg=lenChange(e,end,dL); });
    if(msg){ S.undos.pop(); ds.done--; renderAll(); log('LENGTHEN: '+msg+'.','er'); return; }
    log('LENGTHEN: novo comprimento '+gNum(lenOf(e))+(e.tp==='arc'?' (ângulo incluído '+gNum(lenSweep(e)*180/Math.PI)+'°)':'')+'.','ok'); },
  click:function(ds,pt){
    if(ds.phase==='obj'){ var k=lenPick(pt); if(!k){ log('Clique numa linha, arco ou polilinha aberta.','er'); return; }
      log('Comprimento atual: '+gNum(lenOf(k.e))+(k.e.tp==='arc'?' · ângulo incluído: '+gNum(lenSweep(k.e)*180/Math.PI)+'°':''),'inf'); return; }
    if(ds.phase==='mod'){ var q=lenPick(pt); if(!q){ log('Clique numa linha, arco ou polilinha aberta, perto da ponta a alterar.','er'); return; }
      if(S.lenMode==='DY'){ ds.tg={id:q.e.id,end:q.end}; ds.phase='dyn'; return; }
      var d=lenTargetD(q.e,q.end); if(d&&d.err){ log('LENGTHEN: '+d.err+'.','er'); return; } this.apply(ds,q.e,q.end,d); return; }
    if(ds.phase==='dyn'){ var e=findE(ds.tg.id); if(e) this.apply(ds,e,ds.tg.end,lenDynD(e,ds.tg.end,pt)); ds.tg=null; ds.phase='mod'; } },
  input:function(ds,u,raw){ var U=cadTyped(raw),n=ncNum(raw);
    if(ds.phase==='obj'||ds.phase==='mod'){
      if(U==='DE'||U==='DELTA'){ ds.phase='de'; return true; }
      if(U==='P'||U==='PERCENTUAL'||U==='PERCENT'){ ds.phase='p'; return true; }
      if(U==='T'||U==='TOTAL'){ ds.phase='t'; return true; }
      if(U==='DI'||U==='DY'||U==='DINAMICO'||U==='DYNAMIC'){ S.lenMode='DY'; ds.phase='mod'; return true; }
      if(ds.phase==='mod'&&(U==='U'||U==='D'||U==='DESFAZER'||U==='UNDO')){ if(ds.done>0){ undo(); ds.done--; } else log('Nada a desfazer neste comando.','inf'); return true; }
      if(u===''){ ncEnd(); return true; } }
    if(ds.phase==='de'){ if(U==='A'||U==='ANGULO'||U==='ANGLE'){ ds.phase='dea'; return true; }
      if(u===''){ S.lenMode='DE'; ds.phase='mod'; return true; } if(n===null){ log('Digite um número (ex.: 2,5 ou -1).','er'); return true; } S.lenMode='DE'; S.lenAng=false; S.lenVal=n; ds.phase='mod'; return true; }
    if(ds.phase==='dea'){ if(n===null){ log('Digite o ângulo em graus.','er'); return true; } S.lenMode='DE'; S.lenAng=true; S.lenVal=n; ds.phase='mod'; return true; }
    if(ds.phase==='p'){ if(u===''){ S.lenMode='P'; ds.phase='mod'; return true; } if(n===null||!(n>0)){ log('O percentual deve ser maior que zero.','er'); return true; } S.lenMode='P'; S.lenPct=n; ds.phase='mod'; return true; }
    if(ds.phase==='t'){ if(U==='A'||U==='ANGULO'||U==='ANGLE'){ ds.phase='ta'; return true; }
      if(u===''){ S.lenMode='T'; ds.phase='mod'; return true; } if(n===null||!(n>0)){ log('O comprimento total deve ser maior que zero.','er'); return true; } S.lenMode='T'; S.lenTotAng=false; S.lenTot=n; ds.phase='mod'; return true; }
    if(ds.phase==='ta'){ if(n===null||!(n>0&&n<360)){ log('O ângulo total deve ficar entre 0 e 360°.','er'); return true; } S.lenMode='T'; S.lenTotAng=true; S.lenTot=n; ds.phase='mod'; return true; }
    if(u==='') return false;
    var p=ncPointFrom(raw,null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){
    if(ds.phase==='dyn'&&ds.tg&&hp){ var e=findE(ds.tg.id); if(!e) return; var c=JSON.parse(JSON.stringify(e)); if(!lenChange(c,ds.tg.end,lenDynD(c,ds.tg.end,hp))){ ctx.save(); ctx.globalAlpha=.8; drawE(ctx,c,true); ctx.restore(); ncLabel(ctx,hp,gNum(lenOf(c))); } } }
};

// ══ ALIGN ═══════════════════════════════════════════════════════════════
function alignXf(ds,d2,scale){
  var s1=ds.s1,d1=ds.d1,dx=d1.x-s1.x,dy=d1.y-s1.y,rot=0,f=1;
  if(ds.s2&&d2){ var ls=Math.hypot(ds.s2.x-s1.x,ds.s2.y-s1.y),ld=Math.hypot(d2.x-d1.x,d2.y-d1.y);
    rot=Math.atan2(d2.y-d1.y,d2.x-d1.x)-Math.atan2(ds.s2.y-s1.y,ds.s2.x-s1.x); if(scale&&ls>1e-12&&ld>1e-12) f=ld/ls; }
  return function(e){ transl(e,dx,dy); if(Math.abs(rot)>1e-15) rotat(e,d1,rot); if(Math.abs(f-1)>1e-15) scalE(e,d1,f); }; }
NC.align={needSel:true,afterSel:function(ds){ ds.phase='s1'; ds.pts=[]; },
  prompt:function(ds){ return {s1:'ALIGN Especifique o primeiro ponto de origem:',d1:'Especifique o primeiro ponto de destino:',
    s2:'Especifique o segundo ponto de origem <Enter = só mover>:',d2:'Especifique o segundo ponto de destino:',
    s3:'Especifique o terceiro ponto de origem <Enter continua>:',sc:'Escalar os objetos com base nos pontos de alinhamento? [Sim/Não] <Não>:'}[ds.phase]; },
  go:function(ds,scale){ var fn=alignXf(ds,ds.d2,scale);
    ncSnapshotApply(function(){ ds.ids.map(findE).forEach(function(e){ if(e) fn(e); }); });
    var msg='ALIGN: '+ds.ids.length+' objeto(s) alinhado(s)';
    if(ds.s2){ var rot=(Math.atan2(ds.d2.y-ds.d1.y,ds.d2.x-ds.d1.x)-Math.atan2(ds.s2.y-ds.s1.y,ds.s2.x-ds.s1.x))*180/Math.PI; msg+=' — giro '+gNum(((rot%360)+540)%360-180)+'°'; if(scale) msg+=', escala '+gNum(Math.hypot(ds.d2.x-ds.d1.x,ds.d2.y-ds.d1.y)/Math.hypot(ds.s2.x-ds.s1.x,ds.s2.y-ds.s1.y)); }
    log(msg+'.','ok'); ncEnd(); },
  click:function(ds,pt){ var p={x:pt.x,y:pt.y};
    if(ds.phase==='s1'){ ds.s1=p; ds.pts=[p]; ds.phase='d1'; return; }
    if(ds.phase==='d1'){ ds.d1=p; ds.pts=[]; ds.phase='s2'; return; }
    if(ds.phase==='s2'){ if(Math.hypot(p.x-ds.s1.x,p.y-ds.s1.y)<1e-9){ log('O segundo ponto de origem deve ser diferente do primeiro.','er'); return; } ds.s2=p; ds.pts=[p]; ds.phase='d2'; return; }
    if(ds.phase==='d2'){ if(Math.hypot(p.x-ds.d1.x,p.y-ds.d1.y)<1e-9){ log('O segundo ponto de destino deve ser diferente do primeiro.','er'); return; } ds.d2=p; ds.pts=[]; ds.phase='s3'; return; }
    if(ds.phase==='s3'){ log('ALIGN 2D: o terceiro par de pontos não é usado.','inf'); ds.phase='sc'; } },
  input:function(ds,u,raw){ var U=cadTyped(raw);
    if(ds.phase==='s2'&&u===''){ this.go(ds,false); return true; }
    if(ds.phase==='s3'&&u===''){ ds.phase='sc'; return true; }
    if(ds.phase==='sc'){ if(u===''||U==='N'||U==='NAO'||U==='NO'){ this.go(ds,false); return true; } if(U==='S'||U==='SIM'||U==='Y'||U==='YES'){ this.go(ds,true); return true; } log('Responda S (sim) ou N (não).','er'); return true; }
    if(u==='') return false;
    var base=ds.phase==='d1'?ds.s1:ds.phase==='d2'?ds.s2:null,p=ncPointFrom(raw,base); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){
    if(ds.phase==='d1'&&hp){ ncRubber(ctx,ds.s1,hp); var t={s1:ds.s1,d1:hp}; ncGhost(ctx,ds.ids,alignXf(t,null,false)); }
    if((ds.phase==='s2'||ds.phase==='d2'||ds.phase==='s3'||ds.phase==='sc')&&ds.s1) ncRubber(ctx,ds.s1,ds.d1);
    if(ds.phase==='d2'&&hp){ ncRubber(ctx,ds.s2,hp); ncGhost(ctx,ds.ids,alignXf({s1:ds.s1,d1:ds.d1,s2:ds.s2},hp,false)); }
    if((ds.phase==='s3'||ds.phase==='sc')&&ds.d2){ ncRubber(ctx,ds.s2,ds.d2); ncGhost(ctx,ds.ids,alignXf(ds,ds.d2,false)); } }
};

// ══ BOTÕES COM SETA ▾ ═══════════════════════════════════════════════════
['rb-hatch','rb-move','rb-stretch'].forEach(function(id){ var el=document.getElementById(id),sv=el&&el.querySelector('svg'); L3_ICON[id]=sv?sv.outerHTML:''; });
L3_DRAW.grad=l3Svg('<defs><linearGradient id="ic-grad" x1="0" x2="1"><stop offset="0" stop-color="#2e7d32"/><stop offset="1" stop-color="#e8f5e9"/></linearGradient></defs><rect x="3" y="5" width="18" height="14" rx="1" fill="url(#ic-grad)"/>');
L3_DRAW.bound=l3Svg('<path d="M4 6 H14 A6 6 0 0 1 20 12 V19 H4 Z" stroke="#ffb020" stroke-width="1.6"/><path d="M4 6 L20 19 M9 6 L4 10" stroke-width=".8" stroke-dasharray="1.5 1.5"/><circle cx="11" cy="13" r="1.4" fill="currentColor" stroke="none"/>');
L3_DRAW.align=l3Svg('<rect x="3" y="12" width="8" height="5" transform="rotate(-25 7 14.5)" stroke-dasharray="1.6 1.4" stroke-width="1"/><rect x="12" y="5" width="9" height="5"/><path d="M5 13 Q9 4 12 7.5" stroke="#ffb020" stroke-width="1.1"/><circle cx="12" cy="10" r="1.4" fill="#ffb020" stroke="none"/>');
L3_DRAW.len=l3Svg('<path d="M3 16 H13"/><path d="M13 16 H21" stroke="#ffb020" stroke-dasharray="2 1.5"/><path d="M18 13 L21 16 L18 19" stroke="#ffb020"/><circle cx="3" cy="16" r="1.3" fill="currentColor" stroke="none"/>');
var HCH_SPLIT=l3Cmds(cadSplit({btn:'rb-hatch',menu:'hatch-menu',key:'educad-hachura-tipo',def:'h',title:'Hachura',cmd:'H',cabec:'preencher ou contornar áreas',
  resumo:'hachura, gradiente ou contorno (polilinha da área)',icon:l3Icon({h:'rb-hatch',gd:'grad',bo:'bound'}),
  items:[{id:'h',nm:'Hachura',dica:'Padrão de linhas (ABNT, ANSI, materiais): escolha e clique dentro das áreas.'},
         {id:'gd',nm:'Gradiente',dica:'Preenchimento em degradê de duas cores (linear, cilíndrico, esférico).'},
         {sep:1},
         {id:'bo',nm:'Contorno (polilinha)',dica:'Clique dentro de uma área fechada: o contorno vira polilinha fechada, com área e perímetro.'}],
  run:function(id){ if(id==='h'){ showHatchDlg(); return; } if(id==='gd'){ showGradDlg(); return; } l3Go('boundary'); }}),
  {h:'H',gd:'GD',bo:'BO'},{h:'Hachura',gd:'Gradiente',bo:'Contorno'});
var MOV_SPLIT=l3Cmds(cadSplit({btn:'rb-move',menu:'move-menu',key:'educad-mover-tipo',def:'m',title:'Mover',cmd:'M',cabec:'mover ou alinhar',
  resumo:'mover por um vetor ou alinhar por pares de pontos',icon:l3Icon({m:'rb-move',al:'align'}),
  items:[{id:'m',nm:'Mover',dica:'Ponto base e segundo ponto (ou deslocamento).'},
         {id:'al',nm:'Alinhar',dica:'Pares de pontos origem → destino: move, gira e, se quiser, escala.'}],
  run:function(id){ l3Go(id==='al'?'align':'move'); }}),{m:'M',al:'AL'},{m:'Mover',al:'Alinhar'});
var STR_SPLIT=l3Cmds(cadSplit({btn:'rb-stretch',menu:'stretch-menu',key:'educad-esticar-tipo',def:'s',title:'Esticar',cmd:'S',cabec:'esticar ou alongar',
  resumo:'esticar com janela cruzando ou alongar a ponta de linhas e arcos',icon:l3Icon({s:'rb-stretch',len:'len'}),
  items:[{id:'s',nm:'Esticar',dica:'Janela cruzando: só os vértices dentro dela se movem.'},
         {id:'len',nm:'Alongar',dica:'Muda o comprimento de linha, arco ou polilinha aberta: delta, percentual, total ou dinâmico.'}],
  run:function(id){ l3Go(id==='len'?'lengthen':'stretch'); }}),{s:'S',len:'LEN'},{s:'Esticar',len:'Alongar'});
