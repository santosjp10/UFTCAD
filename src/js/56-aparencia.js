
/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.34 — APARÊNCIA: TEMA CLARO, TAMANHO DAS LETRAS E FAIXA COMPACTA
   • Tema: classe "light" no <body>; as cores da interface são variáveis do CSS.
     A área de desenho fica branca e as cores claras são escurecidas só na tela
     (como a cor 7 do AutoCAD). O desenho, o DXF, o PDF, o SVG e o PNG não mudam.
   • Letras: variável --fs do CSS (1, 1.2 ou 1.4). O mínimo é 11 px.
   • Faixa: em "Automática", fica compacta em janelas com menos de 900 px de
     altura ou 1520 px de largura; em telas estreitas (≤ 900 px) vale a regra antiga.
   ═══════════════════════════════════════════════════════════════════ */
var AP={tema:'escuro',letras:'1',faixa:'auto',linhas:'normal',grade:30},AP_OPC={tema:['escuro','claro'],letras:['1','1.2','1.4'],faixa:['auto','completa','compacta'],linhas:['finas','normal','fortes']};
function apNum(v){ v=Math.round(+v); return isFinite(v)?Math.max(0,Math.min(100,v)):30; }
(function(){ try{ var o=JSON.parse(localStorage.getItem('educad.aparencia')||'{}')||{}; Object.keys(AP_OPC).forEach(function(k){ if(AP_OPC[k].indexOf(o[k])>=0) AP[k]=o[k]; }); if(typeof o.grade==='number') AP.grade=apNum(o.grade); }catch(e){} })();
function apLight(){ return AP.tema==='claro'; }
function apCompact(){ if(window.innerWidth<=900) return false; return AP.faixa==='compacta'||(AP.faixa==='auto'&&(window.innerHeight<900||window.innerWidth<1520)); }

// ── cores da área de desenho no tema claro ──────────────────────────────────
var AP_FIX={'#0a0a1a':'#ffffff','#151a2e':'#eceff4','#1a2545':'#d5dde8','#2b2e36':'#c3cad4','#4a5880':'#5b6b85','#3a5060':'#5b6b85'},AP_CACHE={};
function apLum(r,g,b){ function f(v){ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); } return .2126*f(r)+.7152*f(g)+.0722*f(b); }
// escurece a cor, mantendo o matiz, até ter contraste 4,5:1 com o branco
function apInk(c){
  if(typeof c!=='string') return c; var k=AP_CACHE[c]; if(k!==undefined) return k; var r=c,L=c.toLowerCase(),m;
  if(AP_FIX[L]) r=AP_FIX[L];
  else if(/^rgba\(4, ?8, ?20/.test(L)) r='rgba(255,255,255,0.94)';                 // fundo das etiquetas
  else if((m=/^#([0-9a-f]{3,8})$/.exec(L))){ var h=m[1]; if(h.length<5) h=h.replace(/./g,'$&$&'); var a=h.slice(6),v=[0,2,4].map(function(i){ return parseInt(h.substr(i,2),16); }),n=0;
    if(Math.min.apply(0,v)>150&&Math.max.apply(0,v)-Math.min.apply(0,v)<50) v=[22,30,42];                // branco e cinza-claro viram quase preto
    while(1.05/(apLum(v[0],v[1],v[2])+.05)<4.5&&n++<60) v=v.map(function(x){ return Math.floor(x*.95); });
    r='#'+v.map(function(x){ return ('0'+x.toString(16)).slice(-2); }).join('')+a; }
  return (AP_CACHE[c]=r);
}
// vale só para as telas do aplicativo: exportação e impressão usam outros contextos. Sobre o mapa e na folha, as cores são as de sempre.
function apMapOn(){ return apLight()&&!S.printing&&S.space==='model'&&!geoActive(); }
function apHook(ctx){
  ['fillStyle','strokeStyle','shadowColor'].forEach(function(p){ var d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,p); if(!d||!d.set) return;
    Object.defineProperty(ctx,p,{configurable:true,get:function(){ return d.get.call(this); },set:function(v){ d.set.call(this,apMapOn()?apInk(v):(v==='#2b2e36'&&apLight()?AP_FIX[v]:v)); }}); });
}

// ── v8.35: grade e linhas do desenho ────────────────────────────────────────
// Intensidade da grade (0 a 100; padrão 30): transparência das linhas finas, das principais (a cada 10) e dos eixos.
function gridInk(){ var k=AP.grade/100; return {col:apLight()?'#5b6b85':'#6b82c4',minor:.25*k,major:.6*k,axis:k?.2+.5*k:0}; }
// Espessura na tela, no Model: antes, 0,35 mm virava 0,35 px, que o navegador pinta com um terço da cor. Agora nenhuma
// linha tem menos de 1 px, e as mais grossas continuam mais grossas. "Finas" = como antes. Só nas telas do aplicativo:
// PNG, SVG, PDF, DXF, folha do layout e mapa base (que tem ajuste próprio) não mudam.
function screenOff(ctx){ return AP.linhas==='finas'||S.printing||S.space!=='model'||!AP.ctx||AP.ctx.indexOf(ctx)<0||geoActive(); }
function screenThin(ctx,px){ return screenOff(ctx)?px:Math.max(1,px); } // cotas: nítidas, mas mais finas que o contorno
function screenLw(ctx,mm){
  if(screenOff(ctx)) return mm;
  var w=Math.max(1,.6+2*mm); return AP.linhas==='fortes'?w*1.6:w;
}

// ── aplicar e guardar ───────────────────────────────────────────────────────
function apApply(){
  var b=document.body; b.classList.toggle('light',apLight()); b.classList.toggle('compact',apCompact());
  document.documentElement.style.setProperty('--fs',AP.letras);
  var t=document.querySelector('meta[name=theme-color]'); if(t) t.setAttribute('content',apLight()?'#e3eaf2':'#0a0a1a');
  document.querySelectorAll('input.ap-grade').forEach(function(r){ r.value=AP.grade; r.title='Intensidade da grade: '+AP.grade+'%'; });
  document.querySelectorAll('.ap-gv').forEach(function(x){ x.textContent=AP.grade+'%'; });
  document.querySelectorAll('#ov-aparencia .ap-ops').forEach(function(g){ var k=g.getAttribute('data-ap'); g.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed',String(x.value===AP[k])); }); });
}
function apSet(k,v){
  if(k==='grade') AP.grade=apNum(v); else if(!AP_OPC[k]||AP_OPC[k].indexOf(v)<0) return; else AP[k]=v;
  try{ localStorage.setItem('educad.aparencia',JSON.stringify({tema:AP.tema,letras:AP.letras,faixa:AP.faixa,linhas:AP.linhas,grade:AP.grade})); }catch(e){}
  apApply(); if(k==='grade'||k==='linhas') renderAll(); else resize();
  if(k==='tema') log('Tema '+v+'. Comando TEMA alterna; APARENCIA abre as opções.','inf');
}
function apOpen(){ apApply(); document.getElementById('ov-aparencia').classList.add('show'); }
// a área de desenho começa sempre num pixel inteiro: posição fracionada borra as linhas e desloca o clique
function apPixel(){ var w=document.getElementById('ws'); if(!w) return; w.style.marginTop=''; var y=w.getBoundingClientRect().top,f=Math.ceil(y-1e-3)-y; if(f>1e-3) w.style.marginTop=f+'px'; }
(function(){ var rz=resize; resize=function(){ document.body.classList.toggle('compact',apCompact()); apPixel(); return rz.apply(this,arguments); }; })();
window.addEventListener('load',function(){
  AP.ctx=[S.gG,S.gD,S.gO]; AP.ctx.forEach(apHook);
  document.querySelectorAll('input.ap-grade').forEach(function(r){ r.addEventListener('input',function(){ apSet('grade',r.value); });
    r.addEventListener('change',function(){ if(!r.closest('.ov')) r.blur(); }); }); // devolve o teclado à linha de comando
  document.querySelectorAll('.rg').forEach(function(g){ var l=g.querySelector('.rglbl'),n=l?l.textContent.trim():''; if(!n) return; g.setAttribute('aria-label',n);
    if(/^(Arquivo|Editar|Navegar|Blocos|ABNT)$/.test(n)) g.classList.add('rg-ic'); });
  document.querySelectorAll('#ov-aparencia .ap-ops button').forEach(function(x){ x.addEventListener('click',function(){ apSet(x.parentNode.getAttribute('data-ap'),x.value); }); });
  apApply(); resize();
  // a área de desenho acompanha qualquer mudança de altura das barras (faixa em outra linha, abas, letras maiores)
  if(window.ResizeObserver) new ResizeObserver(function(){ if(S.wrap.clientWidth!==S.W||S.wrap.clientHeight!==S.H||S.wrap.getBoundingClientRect().top%1>1e-3) resize(); }).observe(S.wrap);
});
