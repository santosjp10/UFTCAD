/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.19 — PLANTA TOPOGRÁFICA AUTOMÁTICA (levantamento GNSS) NO LAYOUT
   • Comando PLANTA (Educacional › Topografia › Planta): lê os vértices de
     uma tabela (ID, E/N ou latitude/longitude, altitude, código, precisão)
     ou de uma polilinha fechada do desenho e monta, num layout, a planta
     no padrão profissional: moldura com quadrícula UTM (cruzetas e
     coordenadas nas quatro bordas), polígono preenchido, vértices,
     rótulos sem sobreposição (com chamadas), cotas dos lados, NQ, escala
     gráfica e numérica, quadro de coordenadas/distâncias/azimutes,
     totais, convenções, notas e carimbo ABNT NBR 10582.
   • Sistema: UTM / SIRGAS 2000; fuso e hemisfério pela longitude média
     (dois fusos → fuso do centroide e nota).
   • Escala e folha automáticas (NBR 10068), escala exata, sem "ajustar à
     página": folha fixa → maior escala que cabe; escala fixa → menor folha
     que cabe; nada fixo → menor folha com escala ≥ 1:5.000 em que o quadro
     também cabe. Se nada couber: várias folhas + folha de articulação.
   • Cálculos no plano UTM (área, perímetro, azimutes NQ) e, para áreas
     grandes, área no plano topográfico local (NBR 14166). Alertas:
     vértices a menos de 1 m, precisão pior que o limite, lados que se
     cruzam e polígono não fechado.
   • Saída: PDF vetorial e PNG 200 dpi; relatório com escala, folha,
     quadrícula e alertas.
   ═══════════════════════════════════════════════════════════════════ */
var PL_SCALES=[250,500,1000,2000,2500,5000,10000,25000];
var PL_SCALES_ART=PL_SCALES.concat([50000,100000,250000,500000,1000000]);
var PL_GRID=[10,20,25,50,100,200,250,500,1000,2000,2500,5000];
var PL_SHEETS=['A4','A3','A2','A1','A0'];
var PL_PW=180, PL_CB=50, PL_QT=6, PL_QH=6.5, PL_QR=4.6, PL_TOT=8;
var PL={D:null,last:null};
var PL_EX=[['Exemplo: talhão GNSS — 30 vértices (UTM 22S)',
'ID;E;N\nP1;712531,139;8700665,049\nP2;712545,588;8700580,449\nP3;712627,214;8700627,047\nP4;712683,044;8701058,936\nP5;712644,492;8701056,589\nP6;712439,516;8701037,577\nP7;712500,560;8700929,690\nP8;712512,100;8700909,853\nP9;712516,283;8700903,840\nP10;712519,123;8700892,489\nP11;712522,268;8700882,879\nP12;712527,136;8700869,189\nP13;712530,559;8700857,544\nP14;712538,503;8700838,312\nP15;712543,075;8700824,044\nP16;712547,746;8700810,065\nP17;712550,305;8700800,169\nP18;712553,694;8700783,584\nP19;712559,857;8700760,201\nP20;712562,406;8700748,852\nP21;712566,975;8700734,099\nP22;712570,059;8700715,773\nP23;712574,090;8700707,610\nP24;712574,583;8700694,532\nP25;712572,767;8700685,247\nP26;712565,697;8700675,998\nP27;712559,830;8700671,972\nP28;712552,232;8700670,862\nP29;712540,831;8700668,617\nP30;712532,032;8700665,190'],
['Exemplo: lat/lon com altitude, código e precisão',
'Ponto;Latitude;Longitude;Altitude;Código;Precisão\nM1;-11,72710;-49,06900;287,4;MARCO;0,012\nM2;-11,72735;-49,06705;286,9;MARCO;0,015\nM3;-11,72890;-49,06690;284,2;MARCO;0,018\nM4;-11,72925;-49,06880;283,7;MARCO;0,011\nM5;-11,72820;-49,06955;285,0;MARCO;0,140']];

// ── 1. FORMATOS ─────────────────────────────────────────────────────────────
function plFmt(v,d){ return (v<0?'-':'')+Math.abs(v).toFixed(d).replace('.',','); }
function plDen(den){ return '1:'+fmtMil(den,0); }
function plAz(dE,dN){ var a=Math.atan2(dE,dN)*180/Math.PI; if(a<0) a+=360; return a; }
function plGMS(a){ var t=Math.round(a*36000),d=Math.floor(t/36000),m=Math.floor((t-d*36000)/600),s=(t-d*36000-m*600)/10; d=d%360;
  return ('00'+d).slice(-3)+'°'+('0'+m).slice(-2)+"'"+(s<10?'0':'')+s.toFixed(1).replace('.',',')+'"'; }
function plTW(t,h){ try{ if(typeof fontMeasure==='function'){ var w=fontMeasure(t,'Arial',h); if(w>0) return w; } }catch(e){} return 0.55*h*String(t).length; }
function plNorm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\(.*?\)/g,'').replace(/[^a-z0-9σφλ ]/g,' ').replace(/\s+/g,' ').trim(); }

// ── 2. LEITURA DOS PONTOS ───────────────────────────────────────────────────
function plDMSParse(s){ s=String(s||'').trim(); if(!/[°º'"]|\d\s+\d/.test(s)) return NaN;
  var m=s.match(/\d+(?:[.,]\d+)?/g); if(!m) return NaN; var v=parseFloat(m[0].replace(',','.'))+(m[1]?parseFloat(m[1].replace(',','.'))/60:0)+(m[2]?parseFloat(m[2].replace(',','.'))/3600:0);
  if(/^-|[SsWwOo]\s*$/.test(s)) v=-v; return v; }
function plCell(c,dec){ var v=ptNum(c,dec); return isNaN(v)?plDMSParse(c):v; }
function plParse(text){
  var lines=String(text||'').replace(/\r/g,'').split('\n').map(function(l){ return l.replace(/\s+$/,''); }).filter(function(l){ return l.trim()!==''&&!/^\s*#/.test(l); });
  var out={pts:[],bad:[],kind:'utm',hasH:false,hasPrec:false,hasCod:false,header:false};
  if(!lines.length) return out;
  var f=ptDetect(lines),rows=lines.map(function(l){ return ptSplit(l,f.sep); }),header=null;
  if(rows[0].filter(function(c){ return isNaN(plCell(c,f.dec)); }).length>=Math.max(1,rows[0].length-1)&&rows.length>1) header=rows.shift();
  var ncol=rows.reduce(function(m,r){ return Math.max(m,r.length); },0),C={id:-1,E:-1,N:-1,lat:-1,lon:-1,h:-1,cod:-1,prec:-1};
  if(header){ out.header=true;
    header.forEach(function(hd,i){ var t=plNorm(hd);
      if(C.id<0&&/^(id|pt|ponto|nome|vertice|marco|estacao|name|point|no|n o|v)$/.test(t)) C.id=i;
      else if(C.E<0&&/^(e|x|este|leste|easting|coord e|e utm|utm e)$/.test(t)) C.E=i;
      else if(C.N<0&&/^(n|y|norte|northing|coord n|n utm|utm n)$/.test(t)) C.N=i;
      else if(C.lat<0&&/^(lat|latitude|φ|phi)$/.test(t)) C.lat=i;
      else if(C.lon<0&&/^(lon|long|longitude|lng|λ|lambda)$/.test(t)) C.lon=i;
      else if(C.h<0&&/^(z|h|alt|altitude|cota|elev|elevacao|altura|h elip|alt elip|altitude elipsoidal|altitude ortometrica|h ort)$/.test(t)) C.h=i;
      else if(C.cod<0&&/^(cod|codigo|desc|descricao|tipo|feicao|code|obs|observacao)$/.test(t)) C.cod=i;
      else if(C.prec<0&&/^(prec|precisao|precisao h|precisao horizontal|sigma|sigma h|σ|σh|sh|desvio|rms|qh|ph)$/.test(t)) C.prec=i; });
  }
  if(!header||((C.E<0||C.N<0)&&(C.lat<0||C.lon<0))){
    var num=[]; for(var c=0;c<ncol;c++){ var ok=rows.filter(function(r){ return !isNaN(plCell(r[c],f.dec)); }).length; num.push(rows.length&&ok>=0.8*rows.length); }
    var nc=[]; for(var k=0;k<ncol;k++) if(num[k]&&[C.h,C.prec].indexOf(k)<0) nc.push(k);
    if(C.id<0){ for(var j=0;j<ncol;j++) if(!num[j]){ C.id=j; break; } }
    if(C.id<0&&nc.length>=3&&rows.every(function(r){ return /^\d+$/.test(String(r[nc[0]]).trim()); })){ C.id=nc[0]; }
    nc=nc.filter(function(k){ return k!==C.id; });
    if(nc.length>=2){ var a=nc[0],b=nc[1],va=rows.map(function(r){ return plCell(r[a],f.dec); }),vb=rows.map(function(r){ return plCell(r[b],f.dec); });
      var geo=va.every(function(v){ return Math.abs(v)<=180; })&&vb.every(function(v){ return Math.abs(v)<=180; });
      if(geo){ if(va.every(function(v){ return Math.abs(v)<=90; })){ C.lat=a; C.lon=b; } else { C.lon=a; C.lat=b; } }
      else if(va.every(function(v){ return Math.abs(v)>=1e6; })&&vb.every(function(v){ return Math.abs(v)<1e6; })){ C.N=a; C.E=b; }
      else { C.E=a; C.N=b; }
      if(C.h<0&&nc[2]!==undefined) C.h=nc[2]; if(C.prec<0&&nc[3]!==undefined) C.prec=nc[3]; }
    if(C.cod<0){ for(var q=0;q<ncol;q++) if(!num[q]&&q!==C.id){ C.cod=q; break; } }
  }
  out.kind=(C.E>=0&&C.N>=0)?'utm':(C.lat>=0&&C.lon>=0)?'geo':'none'; out.cols=C;
  if(out.kind==='none'){ out.bad.push({n:0,msg:'não encontrei as colunas de coordenadas (E e N, ou latitude e longitude)'}); return out; }
  rows.forEach(function(r,i){ var n=i+1+(header?1:0),p={id:C.id>=0&&r[C.id]!==undefined&&String(r[C.id]).trim()!==''?String(r[C.id]).trim():'P'+(out.pts.length+1),line:n};
    if(out.kind==='utm'){ p.E=plCell(r[C.E],f.dec); p.N=plCell(r[C.N],f.dec); if(isNaN(p.E)||isNaN(p.N)) return out.bad.push({n:n,msg:'E/N inválidos'}); }
    else { p.lat=plCell(r[C.lat],f.dec); p.lon=plCell(r[C.lon],f.dec); if(isNaN(p.lat)||isNaN(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180) return out.bad.push({n:n,msg:'latitude/longitude inválidas'}); }
    if(C.h>=0){ var h=plCell(r[C.h],f.dec); if(!isNaN(h)){ p.h=h; out.hasH=true; } }
    if(C.prec>=0){ var pr=plCell(r[C.prec],f.dec); if(!isNaN(pr)){ p.prec=pr; out.hasPrec=true; } }
    if(C.cod>=0&&r[C.cod]!==undefined&&String(r[C.cod]).trim()!==''){ p.cod=String(r[C.cod]).trim(); out.hasCod=true; }
    out.pts.push(p); });
  return out;
}
// polilinha do desenho → vértices E/N
function plFromPolyline(e){
  var P=(e.pts||[]).slice(),closed=!!e.closed;
  if(P.length>1&&Math.hypot(P[0].x-P[P.length-1].x,P[0].y-P[P.length-1].y)<1e-9){ P.pop(); closed=true; }
  var f=unitMm()/1000;
  return {kind:'utm',closed:closed,pts:P.map(function(p,i){ var u=S.geo?d2utm(p.x,p.y):{E:p.x*f,N:p.y*f}; return {id:'P'+(i+1),E:u.E,N:u.N}; }),bad:[],hasH:false,hasPrec:false,hasCod:false};
}
function plModelPolys(){ var M=S.space==='model'?S.ents:(S.modelEnts||[]); return M.filter(function(e){ return e.tp==='pl'&&e.pts&&e.pts.length>=3&&e.pt!=='planta'; }); }
function plPickPolyline(){
  var M=S.space==='model'?S.ents:(S.modelEnts||[]),sel=S.space==='model'?S.sel.map(findE).filter(function(e){ return e&&e.tp==='pl'&&e.pts&&e.pts.length>=3; })[0]:null;
  if(sel) return sel;
  var best=null,ba=-1; plModelPolys().forEach(function(e){ var a=Math.abs(plAreaEN(e.pts.map(function(p){return {E:p.x,N:p.y};}))); if((e.closed||Math.hypot(e.pts[0].x-e.pts[e.pts.length-1].x,e.pts[0].y-e.pts[e.pts.length-1].y)<1e-9)&&a>ba){ ba=a; best=e; } });
  return best;
}

// ── 3. SISTEMA E CÁLCULOS ───────────────────────────────────────────────────
function plAreaEN(V){ var a=0; for(var i=0;i<V.length;i++){ var q=V[(i+1)%V.length]; a+=V[i].E*q.N-q.E*V[i].N; } return a/2; }
function plSystem(Pr,opt){
  opt=opt||{}; var V=Pr.pts.map(function(p){ return JSON.parse(JSON.stringify(p)); }),notes=[],zone,south;
  if(Pr.kind==='geo'){
    var lon=V.reduce(function(s,p){ return s+p.lon; },0)/V.length,lat=V.reduce(function(s,p){ return s+p.lat; },0)/V.length;
    zone=Math.min(60,Math.max(1,Math.floor((lon+180)/6)+1)); south=lat<0;
    var zs={}; V.forEach(function(p){ zs[Math.min(60,Math.max(1,Math.floor((p.lon+180)/6)+1))]=1; }); var zl=Object.keys(zs);
    if(zl.length>1) notes.push({k:'fuso',msg:'Pontos em '+zl.length+' fusos ('+zl.join(' e ')+'): usado o fuso do centroide ('+zone+').'});
    V.forEach(function(p){ var u=utmFwd(p.lat,p.lon,zone,south); p.E=u.E; p.N=u.N; });
  } else {
    zone=+opt.zone||(S.geo&&S.geo.zone)||22; south=opt.south!==undefined?!!opt.south:(S.geo?!!S.geo.south:true);
    if(V.some(function(p){ return p.E<100000||p.E>900000||p.N<0||p.N>10000000; })) notes.push({k:'utm',msg:'As coordenadas não parecem UTM (E entre 100.000 e 900.000 m): confira o sistema.'});
  }
  return {V:V,zone:zone,south:south,mc:zone*6-183,notes:notes};
}
function plCalc(V,closed){
  var n=V.length,sides=[],P=0,m=closed?n:n-1;
  for(var i=0;i<m;i++){ var a=V[i],b=V[(i+1)%n],d=Math.hypot(b.E-a.E,b.N-a.N); P+=d; sides.push({i:i,j:(i+1)%n,d:d,az:plAz(b.E-a.E,b.N-a.N)}); }
  var A=closed?plAreaEN(V):0,cx=0,cy=0; V.forEach(function(p){ cx+=p.E; cy+=p.N; }); cx/=n; cy/=n;
  var hs=V.filter(function(p){ return p.h!==undefined; }),hm=hs.length?hs.reduce(function(s,p){ return s+p.h; },0)/hs.length:0;
  // fator de escala UTM no centroide e fator de elevação (plano topográfico local, NBR 14166)
  var Rm=6371000,x=(cx-500000)/0.9996,k=0.9996*(1+x*x/(2*Rm*Rm)+x*x*x*x/(24*Rm*Rm*Rm*Rm)),fe=(Rm+hm)/Rm;
  var ex=V.reduce(function(r,p){ return {e0:Math.min(r.e0,p.E),e1:Math.max(r.e1,p.E),n0:Math.min(r.n0,p.N),n1:Math.max(r.n1,p.N)}; },{e0:1e18,e1:-1e18,n0:1e18,n1:-1e18});
  return {n:n,sides:sides,P:P,A:Math.abs(A),ccw:A>0,cE:cx,cN:cy,k:k,hm:hm,Altp:Math.abs(A)/(k*k)*fe*fe,ext:ex};
}
function plSegX(a,b,c,d){ function o(p,q,r){ var v=(q.E-p.E)*(r.N-p.N)-(q.N-p.N)*(r.E-p.E); return Math.abs(v)<1e-12?0:v>0?1:-1; }
  return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0; }
function plAlerts(V,R,opt){
  opt=opt||{}; var al=[],n=V.length,lim=opt.lim>0?opt.lim:0.10,cnt=0;
  if(n<3) al.push({k:'n',msg:'São necessários pelo menos 3 vértices.'});
  for(var i=0;i<n&&cnt<20;i++) for(var j=i+1;j<n&&cnt<20;j++){ var d=Math.hypot(V[i].E-V[j].E,V[i].N-V[j].N); if(d<1){ cnt++; al.push({k:'dup',i:i,j:j,d:d,msg:(j===n-1&&i===0?V[j].id+'–'+V[i].id:V[i].id+'–'+V[j].id)+' = '+plFmt(d,2)+' m: verificar possível vértice duplicado.'}); } }
  var bad=V.filter(function(p){ return p.prec!==undefined&&p.prec>lim; });
  if(bad.length) al.push({k:'prec',msg:'Precisão horizontal pior que '+plFmt(lim,2)+' m em '+bad.slice(0,8).map(function(p){ return p.id+' ('+plFmt(p.prec,3)+' m)'; }).join(', ')+(bad.length>8?' e mais '+(bad.length-8):'')+'.'});
  var S2=R.sides,cx=0; for(var a=0;a<S2.length&&cx<10;a++) for(var b=a+2;b<S2.length&&cx<10;b++){ if(opt.closed!==false&&a===0&&b===S2.length-1) continue;
    if(plSegX(V[S2[a].i],V[S2[a].j],V[S2[b].i],V[S2[b].j])){ cx++; al.push({k:'cruz',msg:'Os lados '+V[S2[a].i].id+'–'+V[S2[a].j].id+' e '+V[S2[b].i].id+'–'+V[S2[b].j].id+' se cruzam: confira a ordem dos vértices.'}); } }
  if(opt.open) al.push({k:'aberto',msg:'O polígono não estava fechado: o último vértice ('+V[n-1].id+') foi ligado ao primeiro ('+V[0].id+') para o cálculo da área.'});
  return al;
}

// ── 4. FOLHA, ESCALA E QUADRÍCULA ───────────────────────────────────────────
function plPaper(fmt,land){ var f=NBR_FMT[fmt]; return {w:land?Math.max(f[0],f[1]):Math.min(f[0],f[1]),h:land?Math.min(f[0],f[1]):Math.max(f[0],f[1])}; }
function plWrap(t,w,h){ var maxc=Math.max(10,Math.floor(w/(0.53*h))),out=[],cur=''; String(t).split(' ').forEach(function(wd){ if(!cur) cur=wd; else if((cur+' '+wd).length<=maxc) cur+=' '+wd; else { out.push(cur); cur=wd; } }); if(cur) out.push(cur); return out; }
function plCNH(conv,notes,w){ var nl=0; notes.forEach(function(t){ nl+=plWrap(t,w*0.62-6,1.8).length; }); return Math.max(conv*5.2,nl*3.3)+9; }
// geometria de uma folha: moldura da planta, painel (quadro, totais, convenções/notas) e carimbo
function plSheetGeom(fmt,land,o){
  o=o||{}; var pp=plPaper(fmt,land),m=nbrMargins(fmt),R={x:m.l,y:m.b,w:pp.w-m.l-m.r,h:pp.h-m.t-m.b},G={fmt:fmt,land:land,paper:pp,R:R};
  var cn=plCNH(o.conv||4,o.notes||[],PL_PW);
  G.arr=R.w>=380?'lat':'inf';
  if(G.arr==='lat'){
    var P={x:R.x+R.w-PL_PW,y:R.y,w:PL_PW,h:R.h}; G.panel=P;
    G.cb={x:P.x,y:R.y,w:PL_PW,h:PL_CB};
    G.cn={x:P.x+3,y:G.cb.y+G.cb.h+4,w:PL_PW-6,h:cn};
    G.tot={x:P.x+3,y:G.cn.y+cn+2,w:PL_PW-6};
    G.q={x:P.x+3,top:R.y+R.h-3,w:PL_PW-6};
    G.rows=Math.max(0,Math.floor((G.q.top-PL_QT-PL_QH-(G.tot.y+PL_TOT))/PL_QR));
    G.pr={x:R.x,y:R.y,w:P.x-4-R.x,h:R.h};
  } else {
    var wc=Math.min(PL_PW,R.w); G.cb={x:R.x+R.w-wc,y:R.y,w:wc,h:PL_CB};
    G.cn={x:R.x+3,y:R.y+PL_CB+3,w:Math.min(R.w-6,PL_PW+60),h:cn};
    G.tot={x:R.x+3,y:G.cn.y+cn+1,w:R.w-6};
    G.q=null; G.rows=0;
    var y0=G.tot.y+PL_TOT; G.pr={x:R.x,y:y0,w:R.w,h:R.y+R.h-y0};
  }
  G.frame={x:G.pr.x+11,y:G.pr.y+22,w:G.pr.w-22,h:G.pr.h-22-15};
  return G;
}
function plBestDen(G,W,H,list){ var best=null; (list||PL_SCALES).forEach(function(den){ if(best===null&&W*1.1*1000/den<=G.frame.w&&H*1.1*1000/den<=G.frame.h) best=den; }); return best; }
function plGridI(den){ var best=null,bd=1e9; PL_GRID.forEach(function(I){ var mm=I*1000/den,d=mm>=30&&mm<=60?Math.abs(mm-40):100+Math.min(Math.abs(mm-30),Math.abs(mm-60)); if(d<bd){ bd=d; best=I; } }); return best; }
function plNice(v){ var e=Math.pow(10,Math.floor(Math.log10(v))),best=e,bd=1e9; [1,2,2.5,5,10].forEach(function(k){ var d=Math.abs(Math.log(k*e/v)); if(d<bd){ bd=d; best=k*e; } }); return best; }
function plChoose(R,nRows,opt){
  opt=opt||{}; var W=R.ext.e1-R.ext.e0,H=R.ext.n1-R.ext.n0,fmts=opt.fmt?[opt.fmt]:PL_SHEETS,ors=opt.orient==='p'?[true]:opt.orient==='r'?[false]:[true,false],dl=opt.den?[+opt.den]:PL_SCALES,C=[];
  fmts.forEach(function(f){ ors.forEach(function(l){ var G=plSheetGeom(f,l,opt.geomOpt),den=plBestDen(G,W,H,dl); C.push({G:G,den:den,qfit:G.rows>=nRows}); }); });
  function pick(list){ var b=null; list.forEach(function(c){ if(!b||c.den<b.den||(c.den===b.den&&c.G.land&&!b.G.land)) b=c; }); return b; }
  var ch=null,why='';
  if(opt.fmt&&opt.den){ ch=pick(C.filter(function(c){ return c.den; })); why='folha e escala fixadas'; }
  else if(opt.fmt){ ch=pick(C.filter(function(c){ return c.den; })); why='folha fixada → maior escala que cabe'; }
  else if(opt.den){ for(var i=0;i<PL_SHEETS.length&&!ch;i++){ var f=PL_SHEETS[i]; ch=pick(C.filter(function(c){ return c.G.fmt===f&&c.den; })); } why='escala fixada → menor folha que cabe'; }
  else {
    for(var a=0;a<PL_SHEETS.length&&!ch;a++){ var fa=PL_SHEETS[a]; ch=pick(C.filter(function(c){ return c.G.fmt===fa&&c.den&&c.den<=5000&&c.qfit; })); }
    if(ch) why='menor folha com escala ≥ 1:5.000 em que o quadro de coordenadas também cabe';
    for(var b2=0;b2<PL_SHEETS.length&&!ch;b2++){ var fb=PL_SHEETS[b2]; ch=pick(C.filter(function(c){ return c.G.fmt===fb&&c.den&&c.den<=5000; })); if(ch) why='menor folha com escala ≥ 1:5.000 (o quadro continua em folha anexa)'; }
    if(!ch){ ch=pick(C.filter(function(c){ return c.G.fmt==='A0'&&c.den; })); if(ch) why='a área não cabe em escala ≥ 1:5.000: folha A0 com a maior escala que cabe'; }
  }
  if(ch) return {split:false,G:ch.G,den:ch.den,why:why};
  // nada cabe: várias folhas + articulação
  var fs=opt.fmt||'A1',ls=opt.orient==='r'?false:true,Gs=plSheetGeom(fs,ls,opt.geomOpt),den=opt.den?+opt.den:null;
  if(!den){ PL_SCALES.forEach(function(d){ var nx=Math.ceil(W*1.05*1000/d/Gs.frame.w),ny=Math.ceil(H*1.05*1000/d/Gs.frame.h); if(!den&&nx*ny<=9) den=d; }); den=den||25000; }
  return {split:true,G:Gs,den:den,why:'a área não cabe numa folha'+(opt.fmt?' '+opt.fmt:'')+(opt.den?' na escala '+plDen(den):'')+': dividida em folhas + folha de articulação'};
}

// ── 5. GEOMETRIA NO PAPEL (rótulos sem sobreposição) ────────────────────────
function plOBB(cx,cy,a,hw,hh){ return {x:cx,y:cy,ux:Math.cos(a),uy:Math.sin(a),hw:hw,hh:hh}; }
function plOBBx(A,B){ var ax=[[A.ux,A.uy],[-A.uy,A.ux],[B.ux,B.uy],[-B.uy,B.ux]],dx=B.x-A.x,dy=B.y-A.y;
  for(var i=0;i<4;i++){ var n=ax[i],d=Math.abs(dx*n[0]+dy*n[1]),ra=A.hw*Math.abs(A.ux*n[0]+A.uy*n[1])+A.hh*Math.abs(-A.uy*n[0]+A.ux*n[1]),rb=B.hw*Math.abs(B.ux*n[0]+B.uy*n[1])+B.hh*Math.abs(-B.uy*n[0]+B.ux*n[1]); if(d>ra+rb) return false; } return true; }
function plOBBseg(A,p,q){ function loc(P){ var dx=P.x-A.x,dy=P.y-A.y; return {x:dx*A.ux+dy*A.uy,y:-dx*A.uy+dy*A.ux}; }
  var a=loc(p),b=loc(q),t0=0,t1=1,dx=b.x-a.x,dy=b.y-a.y,P=[-dx,dx,-dy,dy],Q=[a.x+A.hw,A.hw-a.x,a.y+A.hh,A.hh-a.y];
  for(var i=0;i<4;i++){ if(Math.abs(P[i])<1e-12){ if(Q[i]<0) return false; } else { var t=Q[i]/P[i]; if(P[i]<0){ if(t>t1) return false; if(t>t0) t0=t; } else { if(t<t0) return false; if(t<t1) t1=t; } } } return true; }
function plPIP(p,Q){ var c=false; for(var i=0,j=Q.length-1;i<Q.length;j=i++){ var a=Q[i],b=Q[j]; if(((a.y>p.y)!==(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)) c=!c; } return c; }
function plInFrame(A,F,ins){ ins=ins||0.8; var ex=A.hw*Math.abs(A.ux)+A.hh*Math.abs(A.uy),ey=A.hw*Math.abs(A.uy)+A.hh*Math.abs(A.ux); return A.x-ex>=F.x+ins&&A.x+ex<=F.x+F.w-ins&&A.y-ey>=F.y+ins&&A.y+ey<=F.y+F.h-ins; }
// rótulos dos vértices: fora do polígono, sem sobrepor; chamada quando o rótulo fica longe; só os notáveis se a planta estiver densa
function plLabels(Q,ids,F,closed,ccw,h,occ){
  var n=Q.length,segs=[],lab=[],skipped=0,dense=false; for(var i=0;i<(closed?n:n-1);i++) segs.push([Q[i],Q[(i+1)%n]]);
  var nn=Q.map(function(p,i){ var m=1e9; Q.forEach(function(q,j){ if(i!==j){ var d=Math.hypot(p.x-q.x,p.y-q.y); if(d<m) m=d; } }); return m; }),srt=nn.slice().sort(function(a,b){return a-b;}),med=srt[Math.floor(srt.length/2)]||1e9;
  var want=Q.map(function(){ return true; });
  if(med<3&&n>6){ dense=true; var k=Math.ceil(3/Math.max(med,0.3));
    want=Q.map(function(p,i){ var a=Q[(i-1+n)%n],b=Q[(i+1)%n],d1=Math.atan2(p.y-a.y,p.x-a.x),d2=Math.atan2(b.y-p.y,b.x-p.x),df=Math.abs(((d2-d1)*180/Math.PI+540)%360-180); return i===0||df>=25||nn[i]>=3||i%k===0; }); }
  Q.forEach(function(p,i){ if(!want[i]){ skipped++; return; } if(p.x<F.x||p.x>F.x+F.w||p.y<F.y||p.y>F.y+F.h) return;
    var a=Q[(i-1+n)%n],b=Q[(i+1)%n],d1x=p.x-a.x,d1y=p.y-a.y,l1=Math.hypot(d1x,d1y)||1,d2x=b.x-p.x,d2y=b.y-p.y,l2=Math.hypot(d2x,d2y)||1,sg=ccw?1:-1;
    if(!closed&&i===0){ d1x=d2x; d1y=d2y; l1=l2; } if(!closed&&i===n-1){ d2x=d1x; d2y=d1y; l2=l1; }
    var nx=sg*(d1y/l1+d2y/l2),ny=sg*(-d1x/l1-d2x/l2),nl=Math.hypot(nx,ny); if(nl<1e-6){ nx=sg*d1y/l1; ny=-sg*d1x/l1; nl=1; } nx/=nl; ny/=nl;
    var tw=plTW(ids[i],h),hw=tw/2+0.3,hh=h/2+0.3,base=Math.atan2(ny,nx),done=null;
    [1.4,2.8,4.4,6.4,9].some(function(r){ return [0,30,-30,60,-60,90,-90,125,-125,180].some(function(dg){ var ag=base+dg*Math.PI/180,ux=Math.cos(ag),uy=Math.sin(ag),off=r+hw*Math.abs(ux)+hh*Math.abs(uy),B=plOBB(p.x+ux*off,p.y+uy*off,0,hw,hh);
      if(!plInFrame(B,F)) return false; if(closed&&plPIP(B,Q)) return false;
      if(segs.some(function(s){ return plOBBseg(B,s[0],s[1]); })) return false;
      if(occ.some(function(o){ return o.v!==i&&plOBBx(B,o); })) return false;
      done={B:B,r:r,ux:ux,uy:uy}; return true; }); });
    if(!done){ skipped++; return; }
    done.B.v=i; occ.push(done.B); lab.push({i:i,x:done.B.x,y:done.B.y,txt:ids[i],lead:done.r>=4.4?{x1:p.x+done.ux*0.95,y1:p.y+done.uy*0.95,x2:done.B.x-done.ux*Math.min(hw/Math.max(Math.abs(done.ux),1e-6),hh/Math.max(Math.abs(done.uy),1e-6)),y2:done.B.y-done.uy*Math.min(hw/Math.max(Math.abs(done.ux),1e-6),hh/Math.max(Math.abs(done.uy),1e-6))}:null}); });
  return {lab:lab,skipped:skipped,dense:dense};
}
// cotas dos lados com 15 mm ou mais no papel
function plSideDims(Q,V,sides,F,closed,ccw,h,occ){
  var out=[],segs=sides.map(function(s){ return [Q[s.i],Q[s.j]]; });
  sides.forEach(function(s,k){ var a=Q[s.i],b=Q[s.j],L=Math.hypot(b.x-a.x,b.y-a.y); if(L<15) return;
    var txt=fmtMil(s.d,2)+' m',tw=plTW(txt,h); if(tw>0.85*L) return;
    var ang=Math.atan2(b.y-a.y,b.x-a.x),ra=ang; if(ra>Math.PI/2) ra-=Math.PI; if(ra<=-Math.PI/2) ra+=Math.PI;
    var ux=(b.x-a.x)/L,uy=(b.y-a.y)/L,sg=ccw?1:-1,nx=sg*uy,ny=-sg*ux,hw=tw/2+0.3,hh=h/2+0.25,done=null;
    [1,-1].some(function(side){ return [0.5,0.35,0.65,0.25,0.75].some(function(t){ var off=(0.9+hh)*side,B=plOBB(a.x+(b.x-a.x)*t+nx*off,a.y+(b.y-a.y)*t+ny*off,ra,hw,hh);
      if(!plInFrame(B,F)) return false; if(segs.some(function(sg2,j){ return j!==k&&plOBBseg(B,sg2[0],sg2[1]); })) return false;
      if(occ.some(function(o){ return plOBBx(B,o); })) return false; done=B; return true; }); });
    if(done){ occ.push(done); out.push({x:done.x,y:done.y,rot:ra,txt:txt}); } });
  return out;
}

// ── 6. PROJETO DA PLANTA (sem mexer no desenho) ─────────────────────────────
function plDesign(Pr,opt){
  opt=opt||{}; var D={ok:false,err:'',opt:opt};
  if(!Pr||!Pr.pts||Pr.pts.length<3){ D.err='Informe pelo menos 3 vértices.'; return D; }
  var Sy=plSystem(Pr,opt),V=Sy.V;
  if(V.length>3&&Pr.kind!=='geo'&&Math.hypot(V[0].E-V[V.length-1].E,V[0].N-V[V.length-1].N)<1e-6) V.pop();
  if(Pr.kind==='geo'&&V.length>3&&Math.hypot(V[0].E-V[V.length-1].E,V[0].N-V[V.length-1].N)<1e-6) V.pop();
  var R=plCalc(V,true),al=plAlerts(V,R,{lim:opt.lim,open:Pr.closed===false,closed:true});
  if(al.some(function(a){ return a.k==='n'; })){ D.err='São necessários pelo menos 3 vértices.'; return D; }
  if(!(R.A>0)){ D.err='Os vértices não formam uma área (pontos alinhados?).'; return D; }
  al=Sy.notes.concat(al);
  var hasH=V.some(function(p){ return p.h!==undefined; }),precs=V.filter(function(p){ return p.prec!==undefined; }).map(function(p){ return p.prec; });
  var pm=precs.length?precs.reduce(function(s,v){ return s+v; },0)/precs.length:null,hemi=Sy.south?'Sul':'Norte';
  var notes=['Sistema de coordenadas: UTM, fuso '+Sy.zone+' '+hemi+', MC '+Math.abs(Sy.mc)+'° '+(Sy.mc<0?'W':'E')+'.','Datum horizontal: SIRGAS 2000.','Coordenadas, distâncias e área em metros, no plano UTM.','Azimutes referidos ao Norte da Quadrícula (NQ).'];
  var met=[opt.metodo?'Levantamento GNSS '+opt.metodo:'',opt.equip?'equipamento '+opt.equip:'',opt.dataLev?'data '+opt.dataLev:'',opt.resp?'responsável '+opt.resp:''].filter(Boolean);
  if(met.length) notes.push(met.join(', ').replace(/^./,function(c){ return c.toUpperCase(); })+'.');
  if(pm!==null) notes.push('Precisão horizontal média: '+plFmt(pm,3)+' m (limite '+plFmt(opt.lim>0?opt.lim:0.10,2)+' m).');
  if(R.A>=100000) notes.push('Área no plano topográfico local (NBR 14166): '+fmtMil(R.Altp,2)+' m² (fator de escala UTM '+R.k.toFixed(6).replace('.',',')+').');
  al.forEach(function(a){ if(a.k!=='aberto') notes.push(a.msg); });
  var nConv=4;
  var geomOpt={conv:nConv,notes:notes.map(function(t,i){ return (i+1)+'. '+t; }).concat(['8. Rótulos só nos vértices notáveis; numeração completa no quadro.','9. Quadro de coordenadas continua na folha 02/02.'])};
  var ch=plChoose(R,V.length,{fmt:opt.fmt||'',den:opt.den||'',orient:opt.orient||'',geomOpt:geomOpt});
  D.ok=true; D.V=V; D.R=R; D.sys=Sy; D.alerts=al; D.notes=notes; D.hasH=hasH; D.pm=pm; D.kind=Pr.kind; D.closedIn=Pr.closed!==false;
  D.G=ch.G; D.den=ch.den; D.split=ch.split; D.why=ch.why; D.grid=plGridI(ch.den); D.geomOpt=geomOpt;
  // folhas
  var G=D.G,s=1000/D.den,W=R.ext.e1-R.ext.e0,H=R.ext.n1-R.ext.n0,cE=(R.ext.e0+R.ext.e1)/2,cN=(R.ext.n0+R.ext.n1)/2,tiles=[];
  if(D.split){ var tw=G.frame.w/s,th=G.frame.h/s,nx=Math.max(1,Math.ceil(W*1.02/tw)),ny=Math.max(1,Math.ceil(H*1.02/th)),e0=cE-nx*tw/2,n0=cN+ny*th/2;
    for(var r=0;r<ny;r++) for(var c=0;c<nx;c++){ var tc={E:e0+(c+0.5)*tw,N:n0-(r+0.5)*th}; if(plTileHit(V,tc,tw,th)) tiles.push({c:tc,w:tw,h:th,row:r,col:c}); } }
  else tiles.push({c:{E:cE,N:cN},w:G.frame.w/s,h:G.frame.h/s});
  D.tiles=tiles;
  var qRows=D.split||G.arr==='inf'?0:G.rows; D.qMain=Math.min(V.length,qRows);
  var rest=V.length-D.qMain,ann=[];
  if(rest>0){ var Ga=plAnnexGeom(G.fmt,G.land),k0=D.qMain; while(k0<V.length){ var k1=Math.min(V.length,k0+Ga.rows); ann.push([k0,k1]); k0=k1; } D.Ga=Ga; }
  D.annex=ann; D.nSheets=tiles.length+(D.split?1:0)+ann.length;
  if(D.nSheets>30) D.alerts.push({k:'folhas',msg:'A planta ficou com '+D.nSheets+' folhas: considere uma escala menor ou uma folha maior.'});
  D.report=['Escala: '+plDen(D.den)+' ('+D.why+').','Folha: '+G.fmt+' '+(G.land?'paisagem':'retrato')+' — '+D.nSheets+' folha(s)'+(D.split?' ('+tiles.length+' da planta + articulação)':'')+(ann.length?' (quadro continua em '+ann.length+' folha(s) anexa(s))':'')+'.',
    'Quadrícula UTM: '+fmtMil(D.grid,0)+' m ('+plFmt(D.grid*1000/D.den,0)+' mm no papel).',
    'Área: '+fmtMil(R.A,2)+' m² ('+fmtMil(R.A/1e4,4)+' ha) · Perímetro: '+fmtMil(R.P,2)+' m · '+V.length+' vértices.'];
  return D;
}
function plTileHit(V,c,w,h){ var x0=c.E-w/2,x1=c.E+w/2,y0=c.N-h/2,y1=c.N+h/2; if(V.some(function(p){ return p.E>=x0&&p.E<=x1&&p.N>=y0&&p.N<=y1; })) return true;
  for(var i=0;i<V.length;i++){ var a=V[i],b=V[(i+1)%V.length],B={x:c.E,y:c.N,ux:1,uy:0,hw:w/2,hh:h/2}; if(plOBBseg(B,{x:a.E,y:a.N},{x:b.E,y:b.N})) return true; }
  return plPIP({x:c.E,y:c.N},V.map(function(p){ return {x:p.E,y:p.N}; })); }
function plAnnexGeom(fmt,land){ var pp=plPaper(fmt,land),m=nbrMargins(fmt),R={x:m.l,y:m.b,w:pp.w-m.l-m.r,h:pp.h-m.t-m.b},w=Math.min(R.w-6,PL_PW+20),q={x:R.x+3,top:R.y+R.h-3,w:w};
  var bottom=(q.x+w>R.x+R.w-Math.min(PL_PW,R.w))?R.y+PL_CB+4:R.y+3;
  return {R:R,q:q,rows:Math.max(5,Math.floor((q.top-PL_QT-PL_QH-bottom)/PL_QR))}; }

// ── 7. MONTAGEM NO DESENHO ──────────────────────────────────────────────────
function plLayer(nm,col,lw,extra){ var l=S.layers.filter(function(x){ return x.nm===nm; })[0]; if(!l){ l={id:nextLayerId(),nm:nm,col:col,vis:true,lock:false,ld:'solid',lw:lw}; if(extra) for(var k in extra) l[k]=extra[k]; S.layers.push(l); } return l; }
function plToModel(E,N){ if(S.geo) return utm2d(E,N); var f=unitMm()/1000; return {x:E/f,y:N/f}; }
function plPE(L,e){ e.id=uid(); if(e.ly===undefined) e.ly=0; if(!e.col) e.col='#000000'; e.pt='planta'; L.ents.push(e); return e; }
function plTxt(L,x,y,t,h,att,rot,ex){ var e={tp:'mtext',x:x,y:y,w:0,h:h,txt:String(t),att:att||7,rot:rot||0,font:'Arial'}; if(ex) for(var k in ex) e[k]=ex[k]; return plPE(L,e); }
function plLn(L,x1,y1,x2,y2,lw){ return plPE(L,{tp:'line',x1:x1,y1:y1,x2:x2,y2:y2,lw:lw||0.18}); }
function plRect(L,x,y,w,h,lw){ return plPE(L,{tp:'pl',closed:true,pts:[{x:x,y:y},{x:x+w,y:y},{x:x+w,y:y+h},{x:x,y:y+h}],lw:lw||0.25}); }
function plFill(L,pts,kc){ var e={tp:'hatch',loops:[pts.map(function(p){ return {x:p.x,y:p.y}; })],htype:'pat',pname:'SOLID',ang:0,sp:1,col:kc,kc:kc,lw:0}; if(typeof hatchSync==='function') hatchSync(e); return plPE(L,e); }
function plCircPts(cx,cy,r,n){ var o=[]; for(var i=0;i<n;i++){ var a=i*2*Math.PI/n; o.push({x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)}); } return o; }
function plCarimbo(L,x,y,W,v){
  var H=PL_CB,r=[11,9,11,9,10],ys=[y+H]; r.forEach(function(h){ ys.push(ys[ys.length-1]-h); });
  plRect(L,x,y,W,H,0.5); ys.slice(1,-1).forEach(function(yy){ plLn(L,x,yy,x+W,yy,0.25); });
  plLn(L,x+W*0.6,ys[1],x+W*0.6,ys[2],0.25); plLn(L,x+W*0.72,ys[3],x+W*0.72,ys[4],0.25);
  var c5=[0,0.19,0.36,0.5,0.82,1]; c5.slice(1,-1).forEach(function(f){ plLn(L,x+W*f,ys[4],x+W*f,ys[5],0.25); });
  function lab(xx,yy,t){ plTxt(L,xx+1,yy-1,t,1.4,1); }
  function val(xx,yy,t,h,k,att){ plTxt(L,xx,yy,t,h,att||4,0,{pf:k}); }
  lab(x,ys[0],'INSTITUIÇÃO'); val(x+3,(ys[0]+ys[1])/2-1,v.inst,2.8,'inst');
  lab(x,ys[1],'CURSO / PROJETO'); val(x+3,(ys[1]+ys[2])/2-1,v.curso,2.3,'curso'); lab(x+W*0.6,ys[1],'DISCIPLINA'); val(x+W*0.6+3,(ys[1]+ys[2])/2-1,v.disc,2.3,'disc');
  lab(x,ys[2],'TÍTULO DO DESENHO'); val(x+W/2,(ys[2]+ys[3])/2-1,v.titulo,3.2,'titulo',5);
  lab(x,ys[3],'RESPONSÁVEIS'); val(x+3,(ys[3]+ys[4])/2-1,v.resp,2.3,'resp'); lab(x+W*0.72,ys[3],'UNIDADE'); val(x+W*0.86,(ys[3]+ys[4])/2-1,v.unidade,2.3,'unidade',5);
  [['DATA','data'],['ESCALA','escala'],['FORMATO','formato'],['SISTEMA / DATUM','sistema'],['FOLHA','folha']].forEach(function(f,i){ var x0=x+W*c5[i],x1=x+W*c5[i+1]; lab(x0,ys[4],f[0]); val((x0+x1)/2,(ys[4]+ys[5])/2-1,v[f[1]],f[1]==='sistema'?1.9:2.3,f[1],5); });
}
function plQuadro(L,D,q,k0,k1,title){
  var hasH=D.hasH,cols=[['VÉRTICE',16],['E (m)',27],['N (m)',29]].concat(hasH?[['ALT. (m)',17]]:[]).concat([['LADO',22],['DIST. (m)',19],['AZIMUTE',26]]),tot=cols.reduce(function(s,c){ return s+c[1]; },0),k=q.w/tot,x=q.x,xs=[x];
  cols.forEach(function(c){ x+=c[1]*k; xs.push(x); });
  plTxt(L,q.x,q.top-PL_QT+1.6,title,2.5,7);
  var yH=q.top-PL_QT,yB=yH-PL_QH,n=k1-k0,yE=yB-n*PL_QR;
  plFill(L,[{x:q.x,y:yB},{x:q.x+q.w,y:yB},{x:q.x+q.w,y:yH},{x:q.x,y:yH}],'#d9d9d9');
  plRect(L,q.x,yE,q.w,yH-yE,0.35); plLn(L,q.x,yB,q.x+q.w,yB,0.25);
  xs.slice(1,-1).forEach(function(xx){ plLn(L,xx,yE,xx,yH,0.18); });
  cols.forEach(function(c,i){ plTxt(L,(xs[i]+xs[i+1])/2,yB+PL_QH/2,c[0],1.9,5); });
  var V=D.V,sd=D.R.sides;
  for(var r=0;r<n;r++){ var i=k0+r,p=V[i],s=sd[i],yc=yB-(r+0.5)*PL_QR,c=0;
    if(r) plLn(L,q.x,yB-r*PL_QR,q.x+q.w,yB-r*PL_QR,0.1);
    var cell=function(t,al){ var xx=al===6?xs[c+1]-1.5:(xs[c]+xs[c+1])/2; plTxt(L,xx,yc,t,1.9,al); c++; };
    cell(p.id,5); cell(plFmt(p.E,3),6); cell(plFmt(p.N,3),6); if(hasH) cell(p.h!==undefined?plFmt(p.h,3):'—',6);
    cell(V[s.i].id+'–'+V[s.j].id,5); cell(plFmt(s.d,2),6); cell(plGMS(s.az),5); }
  return yE;
}
function plSheetBase(name,G,D,folha,vals){
  var L=newLayoutObj(name,G.fmt,G.land); L._init=true; L.planta=true; L.plotStyle='mono';
  var R=printableRect(L); plRect(L,R.x,R.y,R.w,R.h,0.7);
  var v={}; for(var k in vals) v[k]=vals[k]; v.escala=plDen(D.den); v.formato=G.fmt; v.sistema='UTM '+D.sys.zone+(D.sys.south?'S':'N')+' / SIRGAS 2000'; v.folha=folha;
  plCarimbo(L,G.cb.x+G.cb.w-Math.min(PL_PW,G.cb.w),R.y,Math.min(PL_PW,G.cb.w),v);
  return L;
}
function plConvNotas(L,D,box,notes,extraConv){
  var x=box.x,yt=box.y+box.h,wc=box.w*0.38,xn=x+wc;
  plTxt(L,x,yt-1,'CONVENÇÕES',2.5,1); plTxt(L,xn,yt-1,'NOTAS',2.5,1);
  var y=yt-8.5,items=[['lim','Limite da área levantada'],['area','Área levantada'],['vert','Vértice ('+D.V[0].id+' … '+D.V[D.V.length-1].id+')'],['cruz','Cruzeta da quadrícula UTM ('+fmtMil(D.grid,0)+' m)']].concat(extraConv||[]);
  items.forEach(function(it){ var xs=x+1,ym=y;
    if(it[0]==='lim') plLn(L,xs,ym,xs+10,ym,0.6);
    else if(it[0]==='area'){ plFill(L,[{x:xs,y:ym-1.6},{x:xs+10,y:ym-1.6},{x:xs+10,y:ym+1.6},{x:xs,y:ym+1.6}],'#e3efd9'); }
    else if(it[0]==='vert'){ plPE(L,{tp:'circ',cx:xs+5,cy:ym,r:0.75,lw:0.25}); }
    else if(it[0]==='cruz'){ plLn(L,xs+2.5,ym,xs+7.5,ym,0.18); plLn(L,xs+5,ym-2.5,xs+5,ym+2.5,0.18); }
    else if(it[0]==='art'){ plPE(L,{tp:'pl',closed:true,pts:[{x:xs,y:ym-1.6},{x:xs+10,y:ym-1.6},{x:xs+10,y:ym+1.6},{x:xs,y:ym+1.6}],lw:0.35,ld:'dashed'}); }
    plTxt(L,xs+13,ym,it[1],1.8,4); y-=5.2; });
  var yn=yt-7.4; notes.forEach(function(t){ plWrap(t,box.w-wc-4,1.8).forEach(function(l){ plTxt(L,xn,yn,l,1.8,1); yn-=3.3; }); });
}
function plPlant(L,D,G,tile,opt){
  var F=G.frame,s=1000/D.den,c=tile.c,V=D.V,R=D.R;
  function P(E,N){ return {x:F.x+F.w/2+(E-c.E)*s,y:F.y+F.h/2+(N-c.N)*s}; }
  // viewport em escala exata e travada; camadas de pontos/textos do modelo congeladas
  var v=newViewport({x:F.x,y:F.y,w:F.w,h:F.h}),mc=plToModel(c.E,c.N); v.cx=mc.x; v.cy=mc.y; v.k=unitMm()/D.den; v.auto=false; v.lock=true;
  v.frz=S.layers.filter(function(l){ return /^(pontos|top-pontos|top-texto|top-cota|top-coordenadas|top-malha-coord|planta-pontos)$/i.test(l.nm); }).map(function(l){ return l.id; });
  v.pt='planta'; L.ents.push(v);
  plRect(L,F.x,F.y,F.w,F.h,0.5);
  // quadrícula UTM: cruzetas internas, marcas e coordenadas nas quatro bordas
  var I=D.grid,e0=c.E-F.w/2/s,e1=c.E+F.w/2/s,n0=c.N-F.h/2/s,n1=c.N+F.h/2/s,occ=[],gx=[],gy=[];
  for(var E=Math.ceil(e0/I)*I;E<=e1+1e-9;E+=I){ var x=P(E,c.N).x; if(x-F.x>2&&F.x+F.w-x>2) gx.push([E,x]); }
  for(var N=Math.ceil(n0/I)*I;N<=n1+1e-9;N+=I){ var y=P(c.E,N).y; if(y-F.y>2&&F.y+F.h-y>2) gy.push([N,y]); }
  gx.forEach(function(g){ plLn(L,g[1],F.y,g[1],F.y+1.5,0.18); plLn(L,g[1],F.y+F.h-1.5,g[1],F.y+F.h,0.18);
    var t=fmtMil(g[0],0)+' E'; plTxt(L,g[1],F.y+F.h+1.2,t,1.8,8); plTxt(L,g[1],F.y-1.2,t,1.8,2); });
  gy.forEach(function(g){ plLn(L,F.x,g[1],F.x+1.5,g[1],0.18); plLn(L,F.x+F.w-1.5,g[1],F.x+F.w,g[1],0.18);
    var t=fmtMil(g[0],0)+' N'; plTxt(L,F.x-1.2,g[1],t,1.8,8,Math.PI/2); plTxt(L,F.x+F.w+1.2,g[1],t,1.8,2,Math.PI/2); });
  gx.forEach(function(a){ gy.forEach(function(b){ if(a[1]-F.x>4&&F.x+F.w-a[1]>4&&b[1]-F.y>4&&F.y+F.h-b[1]>4){ plLn(L,a[1]-2.5,b[1],a[1]+2.5,b[1],0.18); plLn(L,a[1],b[1]-2.5,a[1],b[1]+2.5,0.18); } }); });
  // vértices (círculo de 1,5 mm com fundo branco)
  var Q=V.map(function(p){ return P(p.E,p.N); }),inF=function(q){ return q.x>=F.x&&q.x<=F.x+F.w&&q.y>=F.y&&q.y<=F.y+F.h; };
  Q.forEach(function(q,i){ if(!inF(q)) return; plFill(L,plCircPts(q.x,q.y,0.75,14),'#ffffff'); plPE(L,{tp:'circ',cx:q.x,cy:q.y,r:0.75,lw:0.25}); occ.push(plOBB(q.x,q.y,0,0.9,0.9)); occ[occ.length-1].v=i; });
  // NQ: no canto livre da moldura
  var nq=null; [['tr',F.x+F.w-12,F.y+F.h-17],['tl',F.x+12,F.y+F.h-17],['bl',F.x+12,F.y+17],['br',F.x+F.w-12,F.y+17]].some(function(cn){ var B=plOBB(cn[1],cn[2],0,6,14);
    if(Q.some(function(q){ return Math.abs(q.x-B.x)<=B.hw&&Math.abs(q.y-B.y)<=B.hh; })) return false;
    for(var i=0;i<Q.length;i++){ if(plOBBseg(B,Q[i],Q[(i+1)%Q.length])) return false; } nq=B; return true; });
  if(!nq) nq=plOBB(F.x+12,F.y+F.h-17,0,6,14);
  occ.push(nq); var ax=nq.x,ay=nq.y-2;
  plFill(L,[{x:ax,y:ay+9},{x:ax-3,y:ay-9},{x:ax,y:ay-5}],'#000000');
  plPE(L,{tp:'pl',closed:true,pts:[{x:ax,y:ay+9},{x:ax-3,y:ay-9},{x:ax,y:ay-5},{x:ax+3,y:ay-9}],lw:0.25});
  plTxt(L,ax,ay+10.5,'NQ',3,8);
  // rótulos e cotas dos lados
  var lb=plLabels(Q,V.map(function(p){ return p.id; }),F,true,R.ccw,2.0,occ);
  lb.lab.forEach(function(l){ plTxt(L,l.x,l.y,l.txt,2.0,5,0,{pv:l.i}); if(l.lead) plLn(L,l.lead.x1,l.lead.y1,l.lead.x2,l.lead.y2,0.13); });
  var sdm=opt.noDims?[]:plSideDims(Q,V,R.sides.filter(function(sd){ return inF(Q[sd.i])&&inF(Q[sd.j]); }),F,true,R.ccw,1.8,occ);
  sdm.forEach(function(d){ plTxt(L,d.x,d.y,d.txt,1.8,5,d.rot); });
  // título da planta, escala gráfica e numérica
  var ttl=opt.planTitle||'PLANTA TOPOGRÁFICA'; plTxt(L,F.x,F.y+F.h+9,ttl,3.5,7); plTxt(L,F.x+plTW(ttl,3.5)+10,F.y+F.h+9,'ESC. '+plDen(D.den),2.5,7);
  var Lm=plNice(F.w/5/s),mm=Lm*s,x0=F.x,yb=F.y-11,bh=1.6,dv=mm/5;
  for(var i=0;i<5;i++){ var r={x:x0+i*dv,y:yb,w:dv,h:bh}; if(i%2===0) plFill(L,[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}],'#000000'); plRect(L,r.x,r.y,r.w,r.h,0.18);
    plTxt(L,r.x,yb+bh+1,fmtMil(Lm/5*i,Lm/5*i%1?1:0),1.6,8); }
  plTxt(L,x0+mm,yb+bh+1,fmtMil(Lm,Lm%1?1:0),1.6,8); plTxt(L,x0+mm+3,yb+bh/2,'m',1.6,4);
  plTxt(L,x0,yb-2.5,'ESCALA '+plDen(D.den),2.5,1);
  return {labels:lb,dims:sdm,grid:{gx:gx.length,gy:gy.length},nq:nq,scaleBar:Lm,vp:v};
}
function plTotals(L,D,box){ var R=D.R,y=box.y+PL_TOT/2,w=box.w;
  plTxt(L,box.x,y,'ÁREA: '+fmtMil(R.A,2)+' m² ('+fmtMil(R.A/1e4,4)+' ha)',2.3,4);
  plTxt(L,box.x+w*0.47,y,'PERÍMETRO: '+fmtMil(R.P,2)+' m',2.3,4);
  plTxt(L,box.x+w*0.8,y,'Nº DE VÉRTICES: '+R.n,2.3,4); }
function plBuild(D,vals){
  if(!D||!D.ok) return null;
  if(S.space!=='model') switchSpace('model');
  snapshot();
  // remove a planta anterior (layouts e preenchimento do modelo)
  S.layouts=S.layouts.filter(function(L){ return !L.planta; }); if(S.lastLayout&&!S.layouts.some(function(l){ return l.id===S.lastLayout; })) S.lastLayout=null;
  S.ents=S.ents.filter(function(e){ return e.pt!=='planta'; });
  var la=plLayer('PLANTA-AREA','#3b5a33',0.13),ll=plLayer('PLANTA-LIMITE','#ffffff',0.6);
  var MP=D.V.map(function(p){ return plToModel(p.E,p.N); });
  var fill={id:uid(),tp:'hatch',loops:[MP.map(function(p){ return {x:p.x,y:p.y}; })],htype:'pat',pname:'SOLID',ang:0,sp:1,ly:la.id,col:'#3b5a33',kc:'#e3efd9',pt:'planta'}; if(typeof hatchSync==='function') hatchSync(fill);
  S.ents.unshift(fill);
  if(!D.fromModel) S.ents.push({id:uid(),tp:'pl',closed:true,pts:MP.map(function(p){ return {x:p.x,y:p.y}; }),ly:ll.id,col:'ByLayer',lw:'ByLayer',pt:'planta'});
  if(!S.geo&&typeof geoMake==='function'&&typeof geoSet==='function'&&!D.fromModel){ try{ geoSet(geoMake('SIRGAS 2000',D.sys.zone,D.sys.south,0,0),true); }catch(e){} }
  var G=D.G,tot=D.nSheets,nf=0,made=[],info=null;
  var dg=Math.max(2,String(tot).length); function pad(n){ n=String(n); while(n.length<dg) n='0'+n; return n; }
  function folha(){ nf++; return pad(nf)+'/'+pad(tot); }
  var annexNote=D.annex.length?'Quadro de coordenadas continua na'+(D.annex.length>1?'s folhas ':' folha ')+D.annex.map(function(a,i){ return pad(D.tiles.length+(D.split?1:0)+i+1); }).join(', ')+'/'+pad(tot)+'.':'';
  D.tiles.forEach(function(t,ti){
    var L=plSheetBase(D.split?'Planta topográfica '+(ti+1):'Planta topográfica',G,D,folha(),vals);
    var pi=plPlant(L,D,G,t,vals); if(!info) info=pi;
    var notes=D.notes.slice(); if(pi.labels.dense||pi.labels.skipped) notes.push('Rótulos só nos vértices notáveis; numeração completa no quadro.'); if(annexNote) notes.push(annexNote);
    if(D.split) notes.push('Folha '+(ti+1)+' de '+D.tiles.length+' da planta; ver articulação na folha '+('0'+(D.tiles.length+1)).slice(-2)+'.');
    var cnb=G.cn,tb=G.tot;
    if(G.q&&D.qMain&&!D.split){ var yE=plQuadro(L,D,G.q,0,D.qMain,'QUADRO DE COORDENADAS, DISTÂNCIAS E AZIMUTES'),ty=Math.max(G.tot.y,yE-3-PL_TOT),cy=Math.max(G.cn.y,ty-2-G.cn.h);
      tb={x:G.tot.x,y:ty,w:G.tot.w}; cnb={x:G.cn.x,y:cy,w:G.cn.w,h:G.cn.h}; }
    plTotals(L,D,tb); plConvNotas(L,D,cnb,notes.map(function(t,i){ return (i+1)+'. '+t; }));
    S.layouts.push(L); made.push(L); });
  if(D.split){ // folha de articulação
    var W=D.R.ext.e1-D.R.ext.e0,H=D.R.ext.n1-D.R.ext.n0,u=D.tiles.reduce(function(r,t){ return {e0:Math.min(r.e0,t.c.E-t.w/2),e1:Math.max(r.e1,t.c.E+t.w/2),n0:Math.min(r.n0,t.c.N-t.h/2),n1:Math.max(r.n1,t.c.N+t.h/2)}; },{e0:1e18,e1:-1e18,n0:1e18,n1:-1e18});
    var dA=plBestDen(G,(u.e1-u.e0)/1.1*1.05,(u.n1-u.n0)/1.1*1.05,PL_SCALES_ART)||1000000,DA={};
    for(var k in D) DA[k]=D[k]; DA.den=dA; DA.grid=plGridI(dA);
    var LA=plSheetBase('Articulação',G,DA,folha(),vals);
    var pa=plPlant(LA,DA,G,{c:{E:(u.e0+u.e1)/2,N:(u.n0+u.n1)/2}},{planTitle:'ARTICULAÇÃO DAS FOLHAS',noDims:true}),sA=1000/dA,F=G.frame,cc={E:(u.e0+u.e1)/2,N:(u.n0+u.n1)/2};
    D.tiles.forEach(function(t,ti){ var x=F.x+F.w/2+(t.c.E-t.w/2-cc.E)*sA,y=F.y+F.h/2+(t.c.N-t.h/2-cc.N)*sA; plPE(LA,{tp:'pl',closed:true,pts:[{x:x,y:y},{x:x+t.w*sA,y:y},{x:x+t.w*sA,y:y+t.h*sA},{x:x,y:y+t.h*sA}],lw:0.35,ld:'dashed'}); var lt=String(ti+1),th=Math.min(3,t.w*sA*0.3,t.h*sA*0.4); plTxt(LA,x+t.w*sA/2,y+t.h*sA/2,lt,th,5); });
    plConvNotas(LA,DA,G.cn,D.notes.concat(['Cada retângulo tracejado é uma folha da planta na escala '+plDen(D.den)+'.']).map(function(t,i){ return (i+1)+'. '+t; }),[['art','Folha da planta ('+plDen(D.den)+')']]);
    plTotals(LA,D,G.tot); S.layouts.push(LA); made.push(LA); D.artDen=dA; }
  D.annex.forEach(function(a,ai){ var Ga=D.Ga,L=newLayoutObj('Anexo – quadro'+(D.annex.length>1?' '+(ai+1):''),G.fmt,G.land); L._init=true; L.planta=true;
    var R=printableRect(L); plRect(L,R.x,R.y,R.w,R.h,0.7);
    var v={}; for(var kk in vals) v[kk]=vals[kk]; v.escala='—'; v.formato=G.fmt; v.sistema='UTM '+D.sys.zone+(D.sys.south?'S':'N')+' / SIRGAS 2000'; v.folha=folha();
    var wc=Math.min(PL_PW,R.w); plCarimbo(L,R.x+R.w-wc,R.y,wc,v);
    plQuadro(L,D,Ga.q,a[0],a[1],'QUADRO DE COORDENADAS, DISTÂNCIAS E AZIMUTES'+(a[0]>0?' (continuação)':''));
    S.layouts.push(L); made.push(L); });
  S.planta={vals:vals,opt:D.opt,src:PL.lastSrc||null};
  D.info=info; D.layouts=made.map(function(L){ return L.id; });
  S.dirty=true; buildLayoutTabs(); switchSpace(made[0].id);
  if(typeof zoomFit==='function') try{ zoomFit(); }catch(e){}
  log('PLANTA: '+D.report.join(' ')+(D.alerts.length?' ⚠ Alertas: '+D.alerts.map(function(a){ return a.msg; }).join(' '):' Sem alertas.'),D.alerts.length?'inf':'ok');
  return D;
}

// ── 8. EXPORTAÇÃO ───────────────────────────────────────────────────────────
function plLayouts(){ return S.layouts.filter(function(L){ return L.planta; }); }
function plExportPDF(){ var list=plLayouts(); if(!list.length){ log('Gere a planta primeiro (PLANTA).','er'); return null; }
  if(S.space!=='model') spaceSave(); var bytes=buildPDF(list); downloadBlob(bytes,'application/pdf','planta-topografica.pdf');
  log('PDF vetorial da planta: '+list.length+' folha(s) em tamanho real ('+list.map(function(L){ return L.fmt; }).join(', ')+'). Imprima em "Tamanho real / 100%".','ok'); return bytes; }
function plPNG(L,dpi){ return withLayout(L,function(){ return renderSheet((dpi||200)/25.4); }); }
function plExportPNG(){ var list=plLayouts(); if(!list.length){ log('Gere a planta primeiro (PLANTA).','er'); return 0; }
  if(S.space!=='model') spaceSave();
  list.forEach(function(L,i){ var cv=plPNG(L,200),nm='planta-topografica'+(list.length>1?'-'+('0'+(i+1)).slice(-2):'')+'.png';
    if(cv.toBlob) cv.toBlob(function(b){ if(b) downloadBlob(b,'image/png',nm); },'image/png'); });
  log('PNG 200 dpi da planta: '+list.length+' arquivo(s).','ok'); return list.length; }

// ── 9. JANELA PLANTA ────────────────────────────────────────────────────────
function plVal(id){ var e=document.getElementById(id); return e?String(e.value||'').trim():''; }
function plOpts(){ var lim=ptNum(plVal('pl-lim').replace('.',','),','); return {fmt:plVal('pl-fmt'),den:plVal('pl-den'),orient:plVal('pl-or'),zone:plVal('pl-zone'),south:plVal('pl-hemi')!=='N',lim:lim>0?lim:0.10,
  equip:plVal('pl-equip'),metodo:plVal('pl-met'),dataLev:plVal('pl-dlev'),resp:plVal('pl-resp')}; }
function plCbVals(){ var o={}; ['inst','curso','disc','titulo','resp','data','unidade'].forEach(function(k){ o[k]=plVal('pl-c-'+k); }); if(!o.resp) o.resp=plVal('pl-resp'); return o; }
function plSource(){ var src=(document.querySelector('input[name="pl-src"]:checked')||{}).value||'tab';
  if(src==='pl'){ var e=plPickPolyline(); if(!e) return {err:'Não há polilinha com 3 ou mais vértices no desenho (selecione uma no Model).'}; var Pr=plFromPolyline(e); Pr.fromModel=true; return Pr; }
  return plParse(document.getElementById('pl-txt').value); }
function plRefresh(){
  var Pr=plSource(),sm=document.getElementById('pl-sum'),ok=document.getElementById('pl-ok'); sm.textContent=''; PL.D=null;
  function line(t,cls){ var d=document.createElement('div'); if(cls) d.className=cls; d.textContent=t; sm.appendChild(d); }
  document.getElementById('pl-txt').disabled=!!Pr.fromModel;
  if(Pr.err){ line(Pr.err,'po-err'); ok.disabled=true; return; }
  if(Pr.bad&&Pr.bad.length) Pr.bad.slice(0,4).forEach(function(b){ line((b.n?'Linha '+b.n+': ':'')+b.msg,'po-bad'); });
  if(!Pr.pts||Pr.pts.length<3){ if(!(Pr.bad&&Pr.bad.length)) line('Cole os vértices na ordem do levantamento (ID; E; N … ou ID; latitude; longitude …).','po-err'); ok.disabled=true; return; }
  var D=plDesign(Pr,plOpts()); D.fromModel=!!Pr.fromModel;
  if(!D.ok){ line(D.err,'po-err'); ok.disabled=true; return; }
  PL.D=D; ok.disabled=false;
  line(Pr.pts.length+' vértices lidos ('+(Pr.kind==='geo'?'latitude/longitude → UTM':'E/N')+', fuso '+D.sys.zone+(D.sys.south?'S':'N')+').');
  D.report.forEach(function(t){ line(t,'po-good'); });
  if(D.alerts.length) D.alerts.forEach(function(a){ line('⚠ '+a.msg,'po-bad'); }); else line('Sem alertas de geometria ou precisão.','po-good');
}
function plGenerate(){ if(!PL.D) plRefresh(); if(!PL.D) return null; var vals=plCbVals();
  PL.lastSrc={tipo:(document.querySelector('input[name="pl-src"]:checked')||{}).value||'tab',txt:document.getElementById('pl-txt').value};
  var D=plBuild(PL.D,vals); closeOv('ov-planta'); return D; }
function plOpen(){
  var ov=document.getElementById('ov-planta'); if(!ov) return; if(S.tool!=='select') setTool('select');
  var sp=S.planta;
  if(sp&&sp.vals) ['inst','curso','disc','titulo','resp','data','unidade'].forEach(function(k){ if(sp.vals[k]!==undefined) document.getElementById('pl-c-'+k).value=sp.vals[k]; });
  // textos do carimbo editados no papel voltam para a janela
  plLayouts().forEach(function(L){ L.ents.forEach(function(e){ if(e.pf&&e.tp==='mtext'&&document.getElementById('pl-c-'+e.pf)) document.getElementById('pl-c-'+e.pf).value=e.txt; }); });
  if(sp&&sp.src&&sp.src.txt&&!document.getElementById('pl-txt').value) document.getElementById('pl-txt').value=sp.src.txt;
  var hasPl=!!plPickPolyline(),tab=document.getElementById('pl-txt').value.trim()!=='';
  document.getElementById('pl-src-pl').checked=hasPl&&!tab; document.getElementById('pl-src-tab').checked=!(hasPl&&!tab);
  if(S.geo){ document.getElementById('pl-zone').value=S.geo.zone; document.getElementById('pl-hemi').value=S.geo.south?'S':'N'; }
  ov.classList.add('show'); plRefresh(); setTimeout(function(){ var t=document.getElementById('pl-txt'); if(!t.disabled) t.focus(); },30);
}
window.addEventListener('load',function(){
  var d=new Date(),dt=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();
  var ov=document.createElement('div'); ov.className='ov'; ov.id='ov-planta';
  function opt(a){ return a.map(function(o){ return '<option value="'+o[0]+'">'+o[1]+'</option>'; }).join(''); }
  function inp(id,lab,val,w){ return '<label>'+lab+' <input id="'+id+'" value="'+escHTML(val||'')+'"'+(w?' style="width:'+w+'px"':'')+'></label>'; }
  ov.innerHTML='<div class="modal po-modal pl-modal"><h3>Planta topográfica — levantamento GNSS no layout</h3>'+
   '<div class="po-top"><label><input type="radio" name="pl-src" id="pl-src-tab" value="tab" checked> Tabela de vértices</label><label><input type="radio" name="pl-src" id="pl-src-pl" value="pl"> Polilinha do desenho (selecionada ou a maior fechada)</label>'+
   '<select id="pl-ex"><option value="">Exemplos…</option></select></div>'+
   '<div class="pl-grid"><div><div class="po-lbl">Um vértice por linha, na ordem do levantamento: ID · E · N (ou latitude · longitude) · altitude · código · precisão horizontal (opcionais). Cole do Excel; o cabeçalho é reconhecido.</div>'+
   '<textarea id="pl-txt" spellcheck="false" wrap="off"></textarea>'+
   '<fieldset class="pl-fs"><legend>Sistema e metadados</legend>'+
   '<label>Fuso <input id="pl-zone" value="22" style="width:40px"></label><label>Hemisfério <select id="pl-hemi"><option value="S">Sul</option><option value="N">Norte</option></select></label>'+
   '<label>Método <select id="pl-met">'+opt([['RTK','RTK'],['PPP','PPP'],['estático','Estático (pós-processado)'],['','—']])+'</select></label>'+
   inp('pl-equip','Equipamento','',150)+inp('pl-dlev','Data do levantamento',dt,86)+inp('pl-resp','Responsável','',150)+inp('pl-lim','Precisão limite (m)','0,10',46)+
   '<div class="pl-hint">Coordenadas E/N sem fuso definido no desenho usam o fuso e o hemisfério acima. Latitude/longitude: o fuso sai da longitude média.</div></fieldset></div>'+
   '<div><fieldset class="pl-fs"><legend>Folha e escala</legend>'+
   '<label>Escala <select id="pl-den"><option value="">Automática</option>'+PL_SCALES.map(function(s){ return '<option value="'+s+'">'+plDen(s)+'</option>'; }).join('')+'</select></label>'+
   '<label>Folha <select id="pl-fmt"><option value="">Automática</option>'+PL_SHEETS.map(function(f){ return '<option>'+f+'</option>'; }).join('')+'</select></label>'+
   '<label>Orientação <select id="pl-or">'+opt([['','Automática'],['p','Paisagem'],['r','Retrato']])+'</select></label></fieldset>'+
   '<fieldset class="pl-fs"><legend>Carimbo (NBR 10582)</legend>'+
   inp('pl-c-inst','Instituição','UNIVERSIDADE FEDERAL DO TOCANTINS – CÂMPUS DE GURUPI')+inp('pl-c-curso','Curso / projeto','Agronomia')+inp('pl-c-disc','Disciplina','Desenho Técnico')+
   inp('pl-c-titulo','Título','PLANTA TOPOGRÁFICA')+inp('pl-c-resp','Responsáveis','')+inp('pl-c-data','Data',dt,86)+inp('pl-c-unidade','Unidade','metro',70)+'</fieldset>'+
   '<div id="pl-sum" class="po-sum pl-sum"></div></div></div>'+
   '<div class="mact"><button class="btn s" type="button" id="pl-pdf" title="PDF vetorial das folhas da planta">📄 PDF</button><button class="btn s" type="button" id="pl-png" title="Uma imagem PNG de 200 dpi por folha">🖼 PNG 200 dpi</button><span style="flex:1"></span>'+
   '<button class="btn s" type="button" onclick="closeOv(\'ov-planta\')">Cancelar</button><button class="btn p" type="button" id="pl-ok">Gerar planta</button></div></div>';
  document.body.appendChild(ov);
  var ex=document.getElementById('pl-ex'); PL_EX.forEach(function(x,i){ var o=document.createElement('option'); o.value=String(i); o.textContent=x[0]; ex.appendChild(o); });
  ex.addEventListener('change',function(){ if(this.value==='') return; document.getElementById('pl-txt').value=PL_EX[+this.value][1]; document.getElementById('pl-src-tab').checked=true; this.value=''; plRefresh(); });
  var t=null; ['pl-txt','pl-zone','pl-lim','pl-equip','pl-dlev','pl-resp'].forEach(function(id){ document.getElementById(id).addEventListener('input',function(){ clearTimeout(t); t=setTimeout(plRefresh,200); }); });
  ['pl-den','pl-fmt','pl-or','pl-hemi','pl-met','pl-src-tab','pl-src-pl'].forEach(function(id){ document.getElementById(id).addEventListener('change',plRefresh); });
  document.getElementById('pl-ok').addEventListener('click',plGenerate);
  document.getElementById('pl-pdf').addEventListener('click',plExportPDF); document.getElementById('pl-png').addEventListener('click',plExportPNG);
  ['keydown','keyup','keypress'].forEach(function(k){ ov.addEventListener(k,function(ev){ if(ev.key!=='Escape') ev.stopPropagation(); }); });
});

// ── 10. INTEGRAÇÃO: cor de plotagem fixa, salvar/abrir, novo desenho ───────
(function(){
  var ec=effCol; effCol=function(e){ if(e&&e.kc&&S.space!=='model') return e.kc; return ec(e); };
  var lfs=layoutsForSave; layoutsForSave=function(){ var r=lfs.apply(this,arguments); r.forEach(function(o,i){ if(S.layouts[i]&&S.layouts[i].planta) o.planta=true; }); return r; };
  var ll=loadLayouts; loadLayouts=function(d){ var r=ll.apply(this,arguments); if(d&&Array.isArray(d.layouts)) d.layouts.forEach(function(o){ if(o&&o.planta){ var L=S.layouts.filter(function(x){ return x.id===String(o.id); })[0]; if(L) L.planta=true; } }); return r; };
  var bd=buildDoc; buildDoc=function(){ var d=bd.apply(this,arguments); if(S.planta) d.planta=S.planta; return d; };
  var ad=applyDoc; applyDoc=function(d){ var r=ad.apply(this,arguments); if(!r) S.planta=(d&&d.planta&&typeof d.planta==='object')?d.planta:null; return r; };
  var nd=newDoc; newDoc=function(){ var n0=S.ents.length,r=nd.apply(this,arguments); if(!(n0&&S.ents.length)) S.planta=null; return r; };
})();
