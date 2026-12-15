/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.32 — LAYMCH e COPYTOLAYER (como no AutoCAD)
   • LAYMCH (MUDARCAMADA): selecione os objetos → clique um objeto que já
     está na camada de destino, ou [Nome] e digite o nome → os objetos
     passam para essa camada.
   • COPYTOLAYER (COPIARCAMADA): selecione → destino (objeto ou [Nome]) →
     cópias criadas na camada de destino, no mesmo lugar; em seguida
     "ponto base ou [Deslocamento/Sair] <Sair>" permite deslocar as cópias.
   • Botões no painel Camadas: "⇢ Mudar" e "⧉ Copiar".
   ═══════════════════════════════════════════════════════════════════ */
function lyFindByName(nm){ nm=String(nm||'').trim().toLowerCase(); if(!nm) return null;
  var L=S.layers.filter(function(l){ return String(l.nm).toLowerCase()===nm; })[0];
  if(!L&&/^\d+$/.test(nm)) L=S.layers.filter(function(l){ return String(l.id)===nm; })[0];
  return L||null; }
function lyNames(){ return S.layers.map(function(l){ return l.nm; }).join(', '); }
function lyPickTarget(pt){ // objeto clicado (camada visível, mesmo bloqueada) → camada
  var lk=S.layers.filter(function(l){ return l.lock; }); lk.forEach(function(l){ l.lock=false; }); /* camada bloqueada também serve de destino */
  try{ for(var i=S.ents.length-1;i>=0;i--){ var e=S.ents[i],ly=getLy(e.ly); if(ly&&!ly.vis) continue; if(hitEnt(e,pt.x,pt.y)) return getLy(e.ly)||null; } }
  finally{ lk.forEach(function(l){ l.lock=true; }); }
  return null; }
function lyTxt(L){ return '"'+L.nm+'"'+(L.lock?' (bloqueada)':''); }
// fases comuns: destino por objeto ou por nome
function lyDestPrompt(ds,cmd){ return ds.phase==='tgt'?cmd+' Selecione um objeto na camada de destino ou [Nome]:':'Nome da camada de destino ('+lyNames()+'):'; }
function lyDestInput(ds,U,raw,u,done){
  if(ds.phase==='tgt'&&(U==='N'||U==='NOME'||U==='NAME')){ ds.phase='nm'; return true; }
  if(ds.phase==='nm'){ if(u===''){ ds.phase='tgt'; return true; } var L=lyFindByName(raw);
    if(!L){ log('Camada "'+String(raw).trim()+'" não existe. Camadas: '+lyNames()+'.','er'); return true; } done(L); return true; }
  return false; }

NC.laymch={needSel:true,afterSel:function(ds){ ds.phase='tgt'; ds.pts=[]; },
  opts:function(ds){ return ds.phase==='tgt'?[['Nome','N']]:[]; },
  prompt:function(ds){ return lyDestPrompt(ds,'LAYMCH'); },
  go:function(ds,L){ var n=0;
    ncSnapshotApply(function(){ ds.ids.map(findE).forEach(function(e){ if(e&&e.ly!==L.id){ e.ly=L.id; n++; } }); });
    log('LAYMCH: '+n+' objeto(s) alterado(s) para a camada '+lyTxt(L)+'.'+(n<ds.ids.length?' ('+(ds.ids.length-n)+' já estava(m) nela.)':''),'ok');
    S.sel=[]; ncEnd(); if(typeof updPropsPanel==='function') updPropsPanel(); },
  click:function(ds,pt){ if(ds.phase!=='tgt'){ log('Digite o nome da camada, ou Enter para voltar a clicar num objeto.','er'); return; }
    var L=lyPickTarget(pt); if(!L){ log('Clique sobre um objeto que esteja na camada de destino (ou digite N para escolher pelo nome).','er'); return; } this.go(ds,L); },
  input:function(ds,u,raw){ var me=this,U=cadTyped(raw); if(lyDestInput(ds,U,raw,u,function(L){ me.go(ds,L); })) return true;
    if(u===''){ log('LAYMCH cancelado.','inf'); ncEnd(); return true; } return false; },
  preview:function(){}
};

NC.copytolayer={needSel:true,afterSel:function(ds){ ds.phase='tgt'; ds.pts=[]; },
  opts:function(ds){ return ds.phase==='tgt'?[['Nome','N']]:ds.phase==='base'?[['Deslocamento','D'],['Sair','S']]:[]; },
  prompt:function(ds){ if(ds.phase==='tgt'||ds.phase==='nm') return lyDestPrompt(ds,'COPYTOLAYER');
    return {base:'Especifique o ponto base ou [Deslocamento/Sair] <Sair>:',dest:'Especifique o segundo ponto:',disp:'Especifique o deslocamento <0,0>:'}[ds.phase]; },
  copy:function(ds,L){ var nw=[];
    ncSnapshotApply(function(){ ncClones(ds.ids).forEach(function(c){ c.id=uid(); c.ly=L.id; S.ents.push(c); nw.push(c.id); }); });
    ds.L=L; ds.nw=nw; S.sel=nw.slice(); ds.phase='base';
    log('COPYTOLAYER: '+nw.length+' objeto(s) copiado(s) e colocado(s) na camada '+lyTxt(L)+'.','ok'); },
  move:function(ds,dx,dy){ ds.nw.map(findE).forEach(function(e){ if(e) transl(e,dx,dy); });
    log('COPYTOLAYER: cópias deslocadas ('+gNum(dx)+'; '+gNum(dy)+').','ok'); ncEnd(); renderAll(); },
  click:function(ds,pt){
    if(ds.phase==='tgt'){ var L=lyPickTarget(pt); if(!L){ log('Clique sobre um objeto que esteja na camada de destino (ou digite N para escolher pelo nome).','er'); return; } this.copy(ds,L); return; }
    if(ds.phase==='base'){ ds.base={x:pt.x,y:pt.y}; ds.pts=[ds.base]; ds.phase='dest'; return; }
    if(ds.phase==='dest'){ this.move(ds,pt.x-ds.base.x,pt.y-ds.base.y); return; }
    if(ds.phase==='nm') log('Digite o nome da camada, ou Enter para voltar a clicar num objeto.','er'); },
  input:function(ds,u,raw){ var me=this,U=cadTyped(raw);
    if(lyDestInput(ds,U,raw,u,function(L){ me.copy(ds,L); })) return true;
    if(ds.phase==='tgt'&&u===''){ log('COPYTOLAYER cancelado.','inf'); ncEnd(); return true; }
    if(ds.phase==='base'){ if(u===''||U==='S'||U==='SAIR'||U==='X'||U==='EXIT'){ ncEnd(); renderAll(); return true; } if(U==='D'||U==='DESLOCAMENTO'||U==='DISPLACEMENT'){ ds.phase='disp'; return true; } }
    if(ds.phase==='disp'){ if(u===''){ ncEnd(); return true; } var d=mcDispVec(raw); if(!d) return false; this.move(ds,d.x,d.y); return true; }
    if(u==='') return false;
    var p=ncPointFrom(raw,ds.phase==='dest'?ds.base:null); if(!p) return false; this.click(ds,p); return true; },
  preview:function(ctx,ds,hp){ if(ds.phase==='dest'&&ds.base&&hp){ ncRubber(ctx,ds.base,hp); ncGhost(ctx,ds.nw,function(c){ transl(c,hp.x-ds.base.x,hp.y-ds.base.y); }); } }
};
