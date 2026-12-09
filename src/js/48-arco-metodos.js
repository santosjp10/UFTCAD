/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.25 — MENU DE MÉTODOS DO ARCO (como o botão com seta do AutoCAD/ZWCAD)
   • A seta ▾ do botão Arco abre os 11 métodos de construção:
     3 Pontos · Início, Centro, Fim · Início, Centro, Ângulo ·
     Início, Centro, Comprimento · Início, Fim, Ângulo · Início, Fim,
     Direção · Início, Fim, Raio · Centro, Início, Fim · Centro, Início,
     Ângulo · Centro, Início, Comprimento · Continuar.
   • Cada método inicia o ARC já no caminho escolhido, sem digitar
     opções; o botão passa a repetir o último método usado.
   • Pela linha de comando, ARC (ou A) continua como no AutoCAD:
     3 pontos com as opções [Centro/Fim/Ângulo/…].
   ═══════════════════════════════════════════════════════════════════ */
var ARC_MET=[
  {id:'3p', nm:'3 Pontos',                     first:'s',  next:{}},
  {sep:1},
  {id:'sce',nm:'Início, Centro, Fim',          first:'s',  next:{s:'cA'}},
  {id:'sca',nm:'Início, Centro, Ângulo',       first:'s',  next:{s:'cA',cA:'ang'}},
  {id:'scl',nm:'Início, Centro, Comprimento',  first:'s',  next:{s:'cA',cA:'len'}},
  {sep:1},
  {id:'sea',nm:'Início, Fim, Ângulo',          first:'s',  next:{s:'eE',eE:'angE'}},
  {id:'sed',nm:'Início, Fim, Direção',         first:'s',  next:{s:'eE',eE:'dirE'}},
  {id:'ser',nm:'Início, Fim, Raio',            first:'s',  next:{s:'eE',eE:'radE'}},
  {sep:1},
  {id:'cse',nm:'Centro, Início, Fim',          first:'c0', next:{}},
  {id:'csa',nm:'Centro, Início, Ângulo',       first:'c0', next:{s2:'ang'}},
  {id:'csl',nm:'Centro, Início, Comprimento',  first:'c0', next:{s2:'len'}},
  {sep:1},
  {id:'cont',nm:'Continuar',                   first:'cont',next:{}}
];
var ARC_DICA={'3p':'Clique o início, um ponto qualquer do arco e o fim.','sce':'Clique o início, o centro e o fim (o arco segue no sentido anti-horário).',
  'sca':'Clique o início e o centro; digite o ângulo incluído (+ anti-horário, − horário).','scl':'Clique o início e o centro; digite o comprimento da corda (negativo = arco maior).',
  'sea':'Clique o início e o fim; digite o ângulo incluído.','sed':'Clique o início e o fim; indique a direção da tangente no início.','ser':'Clique o início e o fim; digite o raio (negativo = arco maior).',
  'cse':'Clique o centro, o início e o fim (sentido anti-horário).','csa':'Clique o centro e o início; digite o ângulo incluído.','csl':'Clique o centro e o início; digite o comprimento da corda.',
  'cont':'Continua tangente à última linha ou arco: clique o ponto final.'};
var ARC_LAST=(function(){ try{ var v=localStorage.getItem('educad-arco-metodo'); return v&&ARC_MET.some(function(m){ return m.id===v; })?v:'3p'; }catch(e){ return '3p'; } })();
function arcMetodo(id){ return ARC_MET.filter(function(m){ return m.id===id; })[0]||null; }
// ícone de cada método: o mesmo arco, com os dados de entrada marcados
function arcMetIcon(id){
  var S0='<circle cx="4" cy="17" r="2.1" fill="#ffb020" stroke="none"/>',E0='<circle cx="20" cy="17" r="2.1" fill="#ffb020" stroke="none"/>',
      M0='<circle cx="12" cy="9" r="2.1" fill="#ffb020" stroke="none"/>',C0='<path d="M10 17h4M12 15v4" stroke="#ffb020" stroke-width="1.6"/>',
      AN='<path d="M12 17 L4 17 M12 17 L20 17" stroke-width=".8" stroke-dasharray="1.5 1.5"/><path d="M9 17 A3 3 0 0 1 15 17" stroke="#ffb020" stroke-width="1.4"/>',
      CH='<path d="M4 17 L20 17" stroke="#ffb020" stroke-width="1.4" stroke-dasharray="2 1.6"/>',
      DI='<path d="M4 17 L4 9 M2.2 11.2 L4 8.6 L5.8 11.2" stroke="#ffb020" stroke-width="1.4"/>',
      RA='<path d="M12 17 L17.7 11.3" stroke="#ffb020" stroke-width="1.4"/>',
      CO='<path d="M1 17 L4 17" stroke-width="1.2"/>';
  var k={'3p':S0+M0+E0,'sce':S0+C0+E0,'sca':S0+C0+AN,'scl':S0+C0+CH,'sea':S0+E0+AN,'sed':S0+E0+DI,'ser':S0+E0+RA,'cse':C0+S0+E0,'csa':C0+S0+AN,'csl':C0+S0+CH,'cont':CO+S0+E0}[id]||'';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 17 A8 8 0 0 1 20 17"/>'+k+'</svg>';
}
// inicia o ARC com o método escolhido
function arcRun(id){
  id=id||ARC_LAST; var m=arcMetodo(id); if(!m) return;
  ARC_LAST=id; try{ localStorage.setItem('educad-arco-metodo',id); }catch(e){}
  arcMenuClose(); arcBtnSync();
  S._arcMet=id; setTool('arc'); S._arcMet=null;
}
(function(){
  var A=NC.arc,init=A.init,click=A.click,prompt=A.prompt;
  A.init=function(ds){
    init.call(this,ds); var id=S._arcMet,m=id&&arcMetodo(id); if(!m) return;
    ds.met=id;
    if(m.first==='c0') ds.phase='c0';
    else if(m.first==='cont'){ var T=arcLastTangent();
      if(T){ ds.S=T.p; ds.dir=T.deg; ds.pts=[T.p]; ds.phase='cont'; }
      else { log('Não há linha ou arco para continuar: desenhe o arco por 3 pontos.','er'); ds.met='3p'; } }
    log('Arco — '+m.nm+': '+ARC_DICA[id],'inf');
  };
  A.click=function(ds,pt){
    var prev=ds.phase,r=click.apply(this,arguments),m=ds.met&&arcMetodo(ds.met);
    if(m&&S.ds===ds&&ds.phase!==prev&&m.next[prev]) ds.phase=m.next[prev];
    return r;
  };
  A.prompt=function(ds){
    var m=ds.met&&arcMetodo(ds.met);
    if(m&&ds.phase==='s'&&ds.met!=='3p') return 'ARC ('+m.nm+') Especifique o ponto inicial do arco:';
    if(m&&ds.phase==='c0') return 'ARC ('+m.nm+') Especifique o centro do arco:';
    if(m&&ds.phase==='cA') return 'Especifique o centro do arco:';
    if(m&&ds.phase==='eE') return 'Especifique o ponto final do arco:';
    if(m&&ds.phase==='eC'&&(ds.met==='sce'||ds.met==='cse')) return 'Especifique o ponto final do arco (anti-horário) ou [Ângulo/comprimento da Corda]:';
    return prompt.apply(this,arguments);
  };
})();

// ── BOTÃO COM SETA E MENU ───────────────────────────────────────────────────
function arcBtnSync(){
  var b=document.getElementById('rb-arc'); if(!b) return; var m=arcMetodo(ARC_LAST);
  var ic=b.querySelector('svg.arc-ic'); if(ic){ var tmp=document.createElement('div'); tmp.innerHTML=arcMetIcon(ARC_LAST); var n=tmp.firstChild; n.setAttribute('class','arc-ic'); ic.parentNode.replaceChild(n,ic); }
  b.title='Arco — '+m.nm+' (clique). A seta ▾ mostra os 11 métodos: 3 pontos, início-centro-fim, início-centro-ângulo, início-fim-raio, centro-início-fim… — A';
}
function arcMenuClose(){ var m=document.getElementById('arc-menu'); if(m) m.classList.remove('show'); var c=document.getElementById('rb-arc-dd'); if(c) c.classList.remove('on'); }
function arcMenuOpen(){
  var m=document.getElementById('arc-menu'),b=document.getElementById('rb-arc'); if(!m||!b) return;
  Array.prototype.forEach.call(m.querySelectorAll('.am-it'),function(it){ it.classList.toggle('cur',it.dataset.met===ARC_LAST); });
  m.classList.add('show'); var r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
  var x=Math.max(4,Math.min(r.left,window.innerWidth-w-4)),y=r.bottom+2; if(y+h>window.innerHeight-4) y=Math.max(4,r.top-h-2);
  m.style.left=x+'px'; m.style.top=y+'px'; document.getElementById('rb-arc-dd').classList.add('on');
  var cur=m.querySelector('.am-it.cur')||m.querySelector('.am-it'); if(cur) cur.focus();
}
window.addEventListener('load',function(){
  var b=document.getElementById('rb-arc'); if(!b) return;
  // ícone trocável + seta
  var ic=b.querySelector('svg'); if(ic) ic.setAttribute('class','arc-ic');
  b.removeAttribute('onclick'); b.classList.add('rb-split');
  var dd=document.createElement('span'); dd.id='rb-arc-dd'; dd.className='rb-dd'; dd.title='Métodos de construção do arco'; dd.textContent='▾'; b.appendChild(dd);
  b.addEventListener('click',function(ev){ if(ev.target===dd||dd.contains(ev.target)){ ev.stopPropagation(); var m=document.getElementById('arc-menu'); if(m.classList.contains('show')) arcMenuClose(); else arcMenuOpen(); return; } arcRun(ARC_LAST); });
  b.addEventListener('contextmenu',function(ev){ ev.preventDefault(); arcMenuOpen(); });
  // menu
  var m=document.createElement('div'); m.id='arc-menu'; m.setAttribute('role','menu');
  m.innerHTML='<div class="am-h">Arco — método de construção</div>'+ARC_MET.map(function(x){ return x.sep?'<div class="am-sep"></div>':'<div class="am-it" role="menuitem" tabindex="-1" data-met="'+x.id+'" title="'+ARC_DICA[x.id]+'">'+arcMetIcon(x.id)+'<span>'+x.nm+'</span></div>'; }).join('');
  document.body.appendChild(m);
  m.addEventListener('click',function(ev){ var it=ev.target.closest('.am-it'); if(it) arcRun(it.dataset.met); });
  m.addEventListener('keydown',function(ev){ var its=Array.prototype.slice.call(m.querySelectorAll('.am-it')),i=its.indexOf(document.activeElement);
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ ev.preventDefault(); var j=(i+(ev.key==='ArrowDown'?1:-1)+its.length)%its.length; its[j].focus(); }
    else if(ev.key==='Enter'&&i>=0){ ev.preventDefault(); arcRun(its[i].dataset.met); }
    else if(ev.key==='Escape'){ ev.preventDefault(); arcMenuClose(); }
    ev.stopPropagation(); });
  document.addEventListener('mousedown',function(ev){ if(!m.classList.contains('show')) return; if(m.contains(ev.target)||ev.target.id==='rb-arc-dd') return; arcMenuClose(); },true);
  window.addEventListener('resize',arcMenuClose);
  arcBtnSync();
});
