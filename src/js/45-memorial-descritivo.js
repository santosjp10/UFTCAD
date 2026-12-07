/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.20 — MEMORIAL DESCRITIVO DO PERÍMETRO
   • Comando MEMORIAL (Educacional › Topografia › Memorial, ou botão
     "📝 Memorial" na janela PLANTA): gera o memorial descritivo a partir
     dos mesmos vértices da planta topográfica.
   • Texto no modelo usual de georreferenciamento: identificação do
     imóvel, área, perímetro e sistema; descrição vértice a vértice
     ("Inicia-se a descrição deste perímetro no vértice P1, de coordenadas
     N … m e E … m; deste, segue confrontando com …, com azimute de … e
     distância de … m, até o vértice P2 …"), fecho com o sistema
     geodésico e as notas de cálculo, local, data e assinatura.
   • Sentido horário (padrão) ou o do levantamento; vértice inicial à
     escolha; confrontante por lado (lados seguidos com o mesmo
     confrontante são agrupados no texto).
   • Saída: copiar, .rtf (abre no Word/LibreOffice), .txt e folha(s) A4
     no layout, que entram no PDF da planta.
   ═══════════════════════════════════════════════════════════════════ */
var MD={D:null,text:''};
function mdGMS(a){ var t=Math.round(a*3600),d=Math.floor(t/3600),m=Math.floor((t-d*3600)/60),s=t-d*3600-m*60; d=d%360; return d+'°'+('0'+m).slice(-2)+"'"+('0'+s).slice(-2)+'"'; }
function mdKey(a,b){ return [a,b].sort().join('|'); }
// garante um projeto de planta: o da janela PLANTA ou o gravado no desenho
function mdEnsureD(){
  if(PL.D&&PL.D.ok) return PL.D;
  var sp=S.planta; if(!sp||!sp.src) return null;
  var Pr=null;
  if(sp.src.tipo==='pl'){ var e=plPickPolyline(); if(e){ Pr=plFromPolyline(e); Pr.fromModel=true; } }
  else if(sp.src.txt) Pr=plParse(sp.src.txt);
  if(!Pr) return null; var D=plDesign(Pr,sp.opt||{}); if(!D.ok) return null; D.fromModel=!!Pr.fromModel; PL.D=D; return D;
}
// ordem de descrição: horário (padrão) ou a do levantamento, a partir do vértice escolhido
function mdOrder(D,o){
  var n=D.V.length,idx=[],s0=Math.max(0,D.V.findIndex(function(p){ return p.id===o.ini; })),cw=o.sentido!=='lev';
  var rev=cw&&D.R.ccw;
  for(var k=0;k<n;k++) idx.push(rev?(s0-k+n)%n:(s0+k)%n);
  return idx;
}
function mdText(D,o){
  o=o||{}; var V=D.V,R=D.R,sy=D.sys,idx=mdOrder(D,o),n=idx.length,conf=o.conf||{},hasH=D.hasH&&o.alt!==false;
  function N(v){ return fmtMil(v,3); }
  function coord(p){ return 'de coordenadas N '+N(p.N)+' m e E '+N(p.E)+' m'+(hasH&&p.h!==undefined?' e altitude de '+fmtMil(p.h,2)+' m':''); }
  var mc=Math.abs(sy.mc)+'° '+(sy.mc<0?'WGr':'EGr'),L=[];
  L.push('MEMORIAL DESCRITIVO');
  L.push('');
  var id=[['Imóvel',o.imovel],['Proprietário(a)',o.prop],['Município/UF',o.mun],['Matrícula / Cartório',o.matr],['Finalidade',o.fin]].filter(function(x){ return x[1]; });
  id.forEach(function(x){ L.push(x[0]+': '+x[1]); });
  L.push('Área: '+fmtMil(R.A,2)+' m² ('+fmtMil(R.A/1e4,4)+' ha)');
  L.push('Perímetro: '+fmtMil(R.P,2)+' m');
  L.push('Sistema de coordenadas: UTM, fuso '+sy.zone+' '+(sy.south?'Sul':'Norte')+', Meridiano Central '+mc+', datum SIRGAS 2000');
  L.push('');
  L.push('DESCRIÇÃO DO PERÍMETRO');
  L.push('');
  var p0=V[idx[0]],t='Inicia-se a descrição deste perímetro no vértice '+p0.id+', '+coord(p0)+'; ',prev=null;
  for(var k=0;k<n;k++){
    var a=V[idx[k]],b=V[idx[(k+1)%n]],d=Math.hypot(b.E-a.E,b.N-a.N),az=plAz(b.E-a.E,b.N-a.N),cf=String(conf[mdKey(a.id,b.id)]||'').trim(),last=k===n-1;
    var cft=cf?(cf===prev?'segue confrontando com o mesmo confrontante':'segue confrontando com '+cf):'segue';
    t+=(k?'deste, ':'deste, ')+cft+', com azimute de '+mdGMS(az)+' e distância de '+fmtMil(d,2)+' m, até o vértice '+b.id+(last?', ponto inicial da descrição deste perímetro.':', '+coord(b)+'; ');
    prev=cf||null;
  }
  L.push(t);
  L.push('');
  var met=o.metodo?' O levantamento foi realizado por posicionamento GNSS (método '+o.metodo+(o.equip?', equipamento '+o.equip:'')+(o.dataLev?', em '+o.dataLev:'')+').':'';
  L.push('Todas as coordenadas aqui descritas estão georreferenciadas ao Sistema Geodésico Brasileiro e encontram-se representadas no Sistema UTM, referenciadas ao Meridiano Central '+mc+', fuso '+sy.zone+' '+(sy.south?'Sul':'Norte')+', tendo como datum o SIRGAS 2000. Todos os azimutes e distâncias, a área e o perímetro foram calculados no plano de projeção UTM.'+met+(D.pm!==null&&D.pm!==undefined?' Precisão horizontal média dos vértices: '+fmtMil(D.pm,3)+' m.':''));
  if(R.A>=100000) L.push('Área no plano topográfico local (NBR 14166): '+fmtMil(R.Altp,2)+' m².');
  L.push('');
  L.push((o.local?o.local+', ':'')+(o.data||''));
  L.push(''); L.push('');
  L.push('_______________________________________________');
  L.push(o.resp||'Responsável técnico');
  if(o.reg) L.push(o.reg);
  return L.join('\n');
}
function mdAlerts(D){ return (D.alerts||[]).filter(function(a){ return ['dup','cruz','aberto','prec'].indexOf(a.k)>=0; }).map(function(a){ return a.msg; }); }
// RTF (Word/LibreOffice): Arial 11, título centralizado em negrito, parágrafos justificados
function mdRTF(text){
  function esc(s){ var o=''; for(var i=0;i<s.length;i++){ var c=s.charCodeAt(i),ch=s[i]; if(ch==='\\'||ch==='{'||ch==='}') o+='\\'+ch; else if(c>127) o+='\\u'+(c>32767?c-65536:c)+'?'; else o+=ch; } return o; }
  var lines=String(text).split('\n'),out='{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0\\fswiss Arial;}}\\paperw11906\\paperh16838\\margl1701\\margr1134\\margt1417\\margb1134\\f0\\fs22\n';
  lines.forEach(function(l,i){
    if(i===0) out+='{\\pard\\qc\\b\\fs28 '+esc(l)+'\\par}\n';
    else if(/^(DESCRIÇÃO DO PERÍMETRO)$/.test(l)) out+='{\\pard\\qc\\b '+esc(l)+'\\par}\n';
    else if(/^_{10,}$/.test(l)||(i>0&&/^_{10,}$/.test(lines[i-1]||''))||(i>1&&/^_{10,}$/.test(lines[i-2]||''))) out+='{\\pard\\qc '+esc(l)+'\\par}\n';
    else if(l.length>120) out+='{\\pard\\qj\\sl360\\slmult1\\fi567 '+esc(l)+'\\par}\n';
    else out+='{\\pard\\ql '+esc(l)+'\\par}\n'; });
  return out+'}';
}
// folhas A4 retrato no layout (entram no PDF da planta)
function mdSheets(text){
  var old=S.layouts.filter(function(L){ return L.memorial; }); if(old.length){ if(S.space!=='model'&&old.some(function(L){ return L.id===S.space; })) switchSpace('model'); S.layouts=S.layouts.filter(function(L){ return !L.memorial; }); }
  var h=3.0,lh=5.2,made=[],L=null,y=0,R=null,pg=0;
  function page(){ pg++; L=newLayoutObj('Memorial descritivo'+(pg>1?' '+pg:''),'A4',false); L._init=true; L.planta=true; L.memorial=true; R=printableRect(L); y=R.y+R.h-12; S.layouts.push(L); made.push(L); }
  page();
  String(text).split('\n').forEach(function(l,i){
    if(i===0){ plTxt(L,R.x+R.w/2,y,l,4.5,8); y-=12; return; }
    if(l===''){ y-=lh*0.6; return; }
    var center=/^DESCRIÇÃO DO PERÍMETRO$/.test(l)||/^_{10,}$/.test(l);
    var ws=l.length>110?plWrap(l,R.w-20,h*0.98):[l];
    ws.forEach(function(w){ if(y<R.y+14) page(); plTxt(L,center?R.x+R.w/2:R.x+10,y,w,h,center?8:7); y-=lh; });
  });
  made.forEach(function(Lp,i){ plTxt(Lp,R.x+R.w-10,R.y+6,'Página '+(i+1)+' de '+made.length,2.2,9); });
  S.dirty=true; buildLayoutTabs(); return made;
}

// ── JANELA MEMORIAL ─────────────────────────────────────────────────────────
function mdVal(id){ var e=document.getElementById(id); return e?String(e.value||'').trim():''; }
var MD_F=['imovel','prop','mun','matr','fin','local','data','resp','reg'];
function mdOpts(){ var o={}; MD_F.forEach(function(k){ o[k]=mdVal('md-'+k); }); o.sentido=mdVal('md-sent'); o.ini=mdVal('md-ini'); o.alt=document.getElementById('md-alt').checked;
  var po=PL.D&&PL.D.opt||{}; o.metodo=po.metodo||''; o.equip=po.equip||''; o.dataLev=po.dataLev||'';
  o.conf={}; Array.prototype.forEach.call(document.querySelectorAll('#md-conf input[data-k]'),function(i){ if(i.value.trim()) o.conf[i.dataset.k]=i.value.trim(); });
  return o; }
function mdSave(o){ if(!S.planta) S.planta={}; var m={}; MD_F.forEach(function(k){ m[k]=o[k]; }); m.sentido=o.sentido; m.ini=o.ini; m.alt=o.alt; m.conf=o.conf; S.planta.memo=m; S.dirty=true; }
function mdConfTable(D,o){
  var box=document.getElementById('md-conf'),old={},idx=mdOrder(D,o),V=D.V;
  Array.prototype.forEach.call(box.querySelectorAll('input[data-k]'),function(i){ old[i.dataset.k]=i.value; });
  var saved=(S.planta&&S.planta.memo&&S.planta.memo.conf)||{};
  box.innerHTML='';
  idx.forEach(function(ix,k){ var a=V[ix],b=V[idx[(k+1)%idx.length]],key=mdKey(a.id,b.id),row=document.createElement('div'); row.className='md-row';
    var lb=document.createElement('span'); lb.textContent=a.id+' → '+b.id; var inp=document.createElement('input'); inp.dataset.k=key; inp.placeholder='confrontante (opcional)';
    inp.value=old[key]!==undefined?old[key]:(saved[key]||''); row.appendChild(lb); row.appendChild(inp); box.appendChild(row); });
}
function mdRefresh(rebuild){
  var D=MD.D,o=mdOpts(); if(!D) return;
  if(rebuild){ mdConfTable(D,o); o=mdOpts(); }
  MD.text=mdText(D,o); document.getElementById('md-txt').value=MD.text;
  var al=mdAlerts(D),w=document.getElementById('md-warn'); w.textContent=al.length?'⚠ '+al.join(' '):''; w.style.display=al.length?'':'none';
}
function mdOpen(){
  var D=mdEnsureD(); if(!D){ log('MEMORIAL: gere a planta primeiro (PLANTA) ou cole os vértices na janela PLANTA.','er'); if(typeof plOpen==='function') plOpen(); return; }
  MD.D=D; var ov=document.getElementById('ov-memorial'),m=(S.planta&&S.planta.memo)||{},vals=(S.planta&&S.planta.vals)||{};
  MD_F.forEach(function(k){ var e=document.getElementById('md-'+k); if(m[k]!==undefined&&m[k]!=='') e.value=m[k]; });
  if(!mdVal('md-resp')) document.getElementById('md-resp').value=(D.opt&&D.opt.resp)||vals.resp||'';
  if(!mdVal('md-data')) document.getElementById('md-data').value=vals.data||'';
  var ini=document.getElementById('md-ini'); ini.innerHTML=D.V.map(function(p){ return '<option>'+escHTML(p.id)+'</option>'; }).join(''); ini.value=m.ini&&D.V.some(function(p){ return p.id===m.ini; })?m.ini:D.V[0].id;
  if(m.sentido) document.getElementById('md-sent').value=m.sentido;
  document.getElementById('md-alt').checked=m.alt!==false; document.getElementById('md-alt').parentNode.style.display=D.hasH?'':'none';
  document.getElementById('md-conf').innerHTML='';
  ov.classList.add('show'); mdRefresh(true);
}
function mdFileBase(){ var s=(mdVal('md-imovel')||'perimetro').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase(); return 'memorial-descritivo-'+(s||'perimetro'); }
function mdCurText(){ return document.getElementById('md-txt').value; }
function mdDownload(kind){ mdSave(mdOpts()); var t=mdCurText();
  if(kind==='rtf') downloadBlob(new Blob([mdRTF(t)],{type:'application/rtf'}),'application/rtf',mdFileBase()+'.rtf');
  else downloadBlob(new Blob(['\ufeff'+t.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}),'text/plain',mdFileBase()+'.txt');
  log('MEMORIAL: '+mdFileBase()+'.'+kind+' baixado.','ok'); }
function mdToLayout(){ mdSave(mdOpts()); var made=mdSheets(mdCurText()); closeOv('ov-memorial'); switchSpace(made[0].id); log('MEMORIAL: '+made.length+' folha(s) A4 no layout. O botão 📄 PDF da janela PLANTA inclui o memorial.','ok'); return made; }
window.addEventListener('load',function(){
  var ov=document.createElement('div'); ov.className='ov'; ov.id='ov-memorial';
  function inp(k,lab,ph,w){ return '<label>'+lab+' <input id="md-'+k+'" placeholder="'+(ph||'')+'"'+(w?' style="width:'+w+'px"':'')+'></label>'; }
  ov.innerHTML='<div class="modal po-modal md-modal"><h3>Memorial descritivo do perímetro</h3>'+
   '<div class="md-grid"><div><fieldset class="pl-fs"><legend>Identificação</legend>'+
   inp('imovel','Imóvel','Fazenda / talhão / lote')+inp('prop','Proprietário(a)','')+inp('mun','Município/UF','Gurupi/TO',150)+inp('matr','Matrícula / Cartório','')+inp('fin','Finalidade','')+
   '</fieldset><fieldset class="pl-fs"><legend>Descrição</legend>'+
   '<label>Sentido <select id="md-sent"><option value="hor">Horário</option><option value="lev">Do levantamento</option></select></label>'+
   '<label>Vértice inicial <select id="md-ini"></select></label><label><input type="checkbox" id="md-alt" checked> Altitudes</label></fieldset>'+
   '<div class="po-lbl" style="margin-top:6px">Confrontantes por lado (lados seguidos com o mesmo nome são agrupados):</div><div id="md-conf"></div>'+
   '<fieldset class="pl-fs"><legend>Assinatura</legend>'+inp('local','Local','Gurupi/TO',120)+inp('data','Data','',90)+inp('resp','Responsável técnico','')+inp('reg','Registro','CREA/CFT nº …',150)+'</fieldset></div>'+
   '<div><div id="md-warn" class="po-bad" style="display:none"></div><textarea id="md-txt" spellcheck="false"></textarea><div class="pl-hint">O texto pode ser ajustado aqui antes de copiar ou baixar; alterar os campos ao lado gera o texto de novo.</div></div></div>'+
   '<div class="mact"><button class="btn s" type="button" id="md-copy">📋 Copiar</button><button class="btn s" type="button" id="md-rtf" title="Abre no Word e no LibreOffice">📄 Word (.rtf)</button><button class="btn s" type="button" id="md-txtb">.txt</button><span style="flex:1"></span>'+
   '<button class="btn s" type="button" onclick="closeOv(\'ov-memorial\')">Fechar</button><button class="btn p" type="button" id="md-lay" title="Folhas A4 no layout; entram no PDF da planta">Folha no layout</button></div></div>';
  document.body.appendChild(ov);
  var t=null; MD_F.forEach(function(k){ document.getElementById('md-'+k).addEventListener('input',function(){ clearTimeout(t); t=setTimeout(function(){ mdRefresh(false); },200); }); });
  document.getElementById('md-conf').addEventListener('input',function(){ clearTimeout(t); t=setTimeout(function(){ mdRefresh(false); },200); });
  ['md-sent','md-ini'].forEach(function(id){ document.getElementById(id).addEventListener('change',function(){ mdRefresh(true); }); });
  document.getElementById('md-alt').addEventListener('change',function(){ mdRefresh(false); });
  document.getElementById('md-copy').addEventListener('click',function(){ mdSave(mdOpts()); var tx=mdCurText(); try{ navigator.clipboard.writeText(tx); log('MEMORIAL copiado.','ok'); }catch(e){ var a=document.getElementById('md-txt'); a.select(); document.execCommand('copy'); } });
  document.getElementById('md-rtf').addEventListener('click',function(){ mdDownload('rtf'); });
  document.getElementById('md-txtb').addEventListener('click',function(){ mdDownload('txt'); });
  document.getElementById('md-lay').addEventListener('click',mdToLayout);
  ['keydown','keyup','keypress'].forEach(function(k){ ov.addEventListener(k,function(ev){ if(ev.key!=='Escape') ev.stopPropagation(); }); });
  // botão na janela PLANTA
  var pdf=document.getElementById('pl-pdf'); if(pdf){ var b=document.createElement('button'); b.className='btn s'; b.type='button'; b.id='pl-memo'; b.textContent='📝 Memorial'; b.title='Memorial descritivo do perímetro';
    b.addEventListener('click',function(){ if(!PL.D) plRefresh(); if(!PL.D) return; closeOv('ov-planta'); mdOpen(); }); pdf.parentNode.insertBefore(b,pdf); }
});
// a planta regenerada mantém os dados do memorial
(function(){ var pb=plBuild; plBuild=function(D,vals){ var memo=S.planta&&S.planta.memo,mem=S.layouts.filter(function(L){ return L.memorial; }),r=pb.apply(this,arguments);
  if(r&&memo) S.planta.memo=memo;
  if(r&&mem.length){ mem.forEach(function(L){ S.layouts.push(L); }); buildLayoutTabs(); }
  return r; };
  var lfs=layoutsForSave; layoutsForSave=function(){ var r=lfs.apply(this,arguments); r.forEach(function(o,i){ if(S.layouts[i]&&S.layouts[i].memorial) o.memorial=true; }); return r; };
  var ll=loadLayouts; loadLayouts=function(d){ var r=ll.apply(this,arguments); if(d&&Array.isArray(d.layouts)) d.layouts.forEach(function(o){ if(o&&o.memorial){ var L=S.layouts.filter(function(x){ return x.id===String(o.id); })[0]; if(L) L.memorial=true; } }); return r; };
})();
