/* EduCAD 2D — Copyright (C) 2026 Jacinto Pereira Santos — Universidade Federal do Tocantins (UFT).
   Software livre: GPL-3.0-or-later, com termos adicionais de preservação de autoria (seção 7).
   Ver LICENSE e AUTORIA.md — https://github.com/santosjp10/UFTCAD */
/* ═══════════════════════════════════════════════════════════════════
   v8.21 — AUTORIA, LICENÇA E INTEGRIDADE
   • Créditos únicos (EDUCAD_AUT), usados na janela Sobre, no console e
     nos metadados de todos os arquivos exportados.
   • Impressão digital do build: o build.py grava em EDUCAD_BUILD o
     SHA-256 do código; a janela Sobre recalcula o hash do código em
     execução e diz se ele é idêntico ao build publicado.
   • Marcas nos arquivos exportados: PDF (Author/Creator/Subject/
     Keywords), DXF e SVG/KML (comentários), PNG (campos tEXt),
     GeoJSON e .json do desenho ("generator"), RTF (propriedades).
   • Comandos SOBRE / CREDITOS / AUTORIA / LICENCA.
   ═══════════════════════════════════════════════════════════════════ */
var EDUCAD_BUILD='@@BUILD@@';
var EDUCAD_AUT={app:'EduCAD 2D',autor:'Jacinto Pereira Santos',inst:'Universidade Federal do Tocantins (UFT), Câmpus de Gurupi – TO',ano:'2026',
  licenca:'GPL-3.0-or-later',repo:'https://github.com/santosjp10/UFTCAD',site:'https://santosjp10.github.io/UFTCAD/',email:'santosjp10@gmail.com'};
function educadVersao(){ try{ var m=String(document.title).match(/v(\d+\.\d+)/); return m?m[1]:''; }catch(e){ return ''; } }
function educadDev(){ return EDUCAD_BUILD.indexOf('BUILD')>=0; }
function educadBuildCurto(){ return educadDev()?'dev':EDUCAD_BUILD.slice(0,12); }
// linha de crédito em ASCII (serve para PDF, DXF, PNG e comentários)
function educadCredito(){ return 'EduCAD 2D v'+educadVersao()+' - (C) '+EDUCAD_AUT.ano+' Jacinto Pereira Santos (UFT) - '+EDUCAD_AUT.licenca+' - github.com/santosjp10/UFTCAD - build '+educadBuildCurto(); }
function educadGerador(){ return {app:EDUCAD_AUT.app,versao:educadVersao(),autor:EDUCAD_AUT.autor,instituicao:EDUCAD_AUT.inst,licenca:EDUCAD_AUT.licenca,repositorio:EDUCAD_AUT.repo,build:educadDev()?'dev':EDUCAD_BUILD}; }

// ── SHA-256 (fallback quando crypto.subtle não existe, ex.: http sem TLS) ────
function educadSHA256(str){
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var b=new TextEncoder().encode(str),l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n); m.set(b); m[l]=0x80;
  var bits=l*8; for(var i=0;i<8;i++) m[n-1-i]=Math.floor(bits/Math.pow(2,8*i))&255;
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],W=new Array(64);
  function r(x,c){ return (x>>>c)|(x<<(32-c)); }
  for(var o=0;o<n;o+=64){
    for(var t=0;t<16;t++) W[t]=(m[o+4*t]<<24)|(m[o+4*t+1]<<16)|(m[o+4*t+2]<<8)|m[o+4*t+3];
    for(t=16;t<64;t++){ var s0=r(W[t-15],7)^r(W[t-15],18)^(W[t-15]>>>3),s1=r(W[t-2],17)^r(W[t-2],19)^(W[t-2]>>>10); W[t]=(W[t-16]+s0+W[t-7]+s1)|0; }
    var a=H[0],bb=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(t=0;t<64;t++){ var S1=r(e,6)^r(e,11)^r(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[t]+W[t])|0,S0=r(a,2)^r(a,13)^r(a,22),mj=(a&bb)^(a&c)^(bb&c),t2=(S0+mj)|0;
      h=g; g=f; f=e; e=(d+t1)|0; d=c; c=bb; bb=a; a=(t1+t2)|0; }
    H[0]=(H[0]+a)|0; H[1]=(H[1]+bb)|0; H[2]=(H[2]+c)|0; H[3]=(H[3]+d)|0; H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+h)|0; }
  return H.map(function(x){ return ('00000000'+(x>>>0).toString(16)).slice(-8); }).join('');
}
// recalcula o hash do código em execução (com o marcador no lugar da impressão) e compara
function educadVerificar(){
  var res={build:EDUCAD_BUILD,dev:educadDev(),hash:null,ok:null};
  if(res.dev) return Promise.resolve(res);
  var sc=Array.prototype.filter.call(document.scripts,function(s){ return !s.src&&s.text.indexOf('var EDUCAD_BUILD=')>=0; })[0];
  if(!sc){ res.ok=false; return Promise.resolve(res); }
  var src=sc.text.split(EDUCAD_BUILD).join('@@'+'BUILD@@');
  function fin(h){ res.hash=h; res.ok=(h===EDUCAD_BUILD); return res; }
  try{ if(window.crypto&&crypto.subtle&&crypto.subtle.digest) return crypto.subtle.digest('SHA-256',new TextEncoder().encode(src)).then(function(buf){ return fin(Array.prototype.map.call(new Uint8Array(buf),function(x){ return ('0'+x.toString(16)).slice(-2); }).join('')); }).catch(function(){ return fin(educadSHA256(src)); }); }catch(e){}
  return Promise.resolve(fin(educadSHA256(src)));
}
function educadSobreAtualiza(){
  var b=document.getElementById('ab-build'),g=document.getElementById('ab-integ'); if(!b||!g) return;
  b.textContent=educadDev()?'modo desenvolvimento (src/dev.html) — sem impressão digital':EDUCAD_BUILD;
  g.textContent='verificando…'; g.style.color='';
  educadVerificar().then(function(r){
    if(r.dev){ g.textContent='Código carregado dos módulos de src/.'; g.style.color='var(--t2)'; }
    else if(r.ok){ g.textContent='✔ Código idêntico ao build publicado (SHA-256 confere).'; g.style.color='var(--c-4ec87a)'; }
    else { g.textContent='⚠ O código em execução foi modificado em relação a este build. A versão oficial está em '+EDUCAD_AUT.site; g.style.color='var(--c-ff6b6b)'; }
  });
}

// ── MARCAS NOS ARQUIVOS EXPORTADOS ──────────────────────────────────────────
var EDUCAD_CRC=null;
function educadCRC(u8){ if(!EDUCAD_CRC){ EDUCAD_CRC=new Int32Array(256); for(var n=0;n<256;n++){ var c=n; for(var k=0;k<8;k++) c=c&1?0xedb88320^(c>>>1):c>>>1; EDUCAD_CRC[n]=c; } }
  var crc=-1; for(var i=0;i<u8.length;i++) crc=EDUCAD_CRC[(crc^u8[i])&255]^(crc>>>8); return (crc^-1)>>>0; }
// insere campos tEXt (Software, Author, Copyright, Comment) logo após o IHDR
function educadPNGMarca(u8){
  if(!(u8&&u8.length>33&&u8[0]===0x89&&u8[1]===0x50&&u8[12]===0x49&&u8[13]===0x48)) return u8;
  var hasTxt=false; for(var i=8;i<u8.length-8;){ var len=(u8[i]<<24|u8[i+1]<<16|u8[i+2]<<8|u8[i+3])>>>0,tp=String.fromCharCode(u8[i+4],u8[i+5],u8[i+6],u8[i+7]); if(tp==='tEXt'){ var kw=''; for(var j=i+8;j<i+8+len&&u8[j];j++) kw+=String.fromCharCode(u8[j]); if(kw==='Software') hasTxt=true; } if(tp==='IDAT'||tp==='IEND') break; i+=12+len; }
  if(hasTxt) return u8;
  function chunk(key,val){ var t=key+'\0'+val,d=new Uint8Array(t.length); for(var i=0;i<t.length;i++) d[i]=t.charCodeAt(i)&255;
    var out=new Uint8Array(12+d.length),L=d.length; out[0]=L>>>24&255; out[1]=L>>>16&255; out[2]=L>>>8&255; out[3]=L&255; out.set([116,69,88,116],4); out.set(d,8);
    var c=educadCRC(out.subarray(4,8+L)); out[8+L]=c>>>24&255; out[9+L]=c>>>16&255; out[10+L]=c>>>8&255; out[11+L]=c&255; return out; }
  var parts=[chunk('Software','EduCAD 2D v'+educadVersao()+' (build '+educadBuildCurto()+')'),chunk('Author','Jacinto Pereira Santos (UFT) - autor do EduCAD 2D'),chunk('Copyright','(C) '+EDUCAD_AUT.ano+' Jacinto Pereira Santos - '+EDUCAD_AUT.licenca),chunk('Comment',educadCredito())];
  var add=parts.reduce(function(s,p){ return s+p.length; },0),res=new Uint8Array(u8.length+add),pos=33; res.set(u8.subarray(0,33),0);
  parts.forEach(function(p){ res.set(p,pos); pos+=p.length; }); res.set(u8.subarray(33),pos); return res;
}
function educadTextoMarca(content,type,name){
  var nm=String(name||'').toLowerCase(),cr=educadCredito();
  if(typeof content!=='string') return content;
  if(/\.dxf$/.test(nm)&&content.indexOf('EduCAD 2D v')<0){ var nl=content.indexOf('\r\n')>=0?'\r\n':'\n'; return '999'+nl+cr+nl+'999'+nl+'Autor do software: Jacinto Pereira Santos - Universidade Federal do Tocantins'+nl+content; }
  if(/\.(svg|kml)$/.test(nm)&&content.indexOf('<!-- EduCAD')<0){ var cm='<!-- '+cr.replace(/--/g,'-')+' -->\n'; var x=content.match(/^<\?xml[^>]*\?>\s*/); return x?x[0]+cm+content.slice(x[0].length):cm+content; }
  if(/\.geojson$/.test(nm)&&/^\s*\{/.test(content)&&content.indexOf('"generator"')<0){ var i=content.indexOf('{'); return content.slice(0,i+1)+'"generator":'+JSON.stringify(educadGerador())+','+content.slice(i+1); }
  if(/\.rtf$/.test(nm)&&content.indexOf('{\\info')<0&&content.indexOf('\\paperw')>0){ var j=content.indexOf('\\paperw'); return content.slice(0,j)+'{\\info{\\doccomm Gerado com '+cr+'}{\\operator EduCAD 2D}}'+content.slice(j); }
  return content;
}
(function(){
  var dlb=downloadBlob;
  downloadBlob=function(content,type,name){
    try{
      if(/\.png$/i.test(String(name||''))||type==='image/png'){
        if(content instanceof Uint8Array) return dlb(educadPNGMarca(content),type,name);
        if(content instanceof ArrayBuffer) return dlb(educadPNGMarca(new Uint8Array(content)),type,name);
        if(typeof Blob!=='undefined'&&content instanceof Blob&&content.arrayBuffer){ content.arrayBuffer().then(function(ab){ dlb(educadPNGMarca(new Uint8Array(ab)),type,name); },function(){ dlb(content,type,name); }); return; }
      }
      if(/\.dxf$/i.test(String(name||''))&&content instanceof Uint8Array){ var head=''; for(var q=0;q<Math.min(content.length,4000);q++) head+=String.fromCharCode(content[q]);
        if(head.indexOf('EduCAD 2D v')<0){ var pre=educadTextoMarca('',type,name),nl=head.indexOf('\r\n')>=0?'\r\n':'\n'; pre=pre.split('\n').join(nl); var pb=new Uint8Array(pre.length); for(var z=0;z<pre.length;z++) pb[z]=pre.charCodeAt(z)&255; var nu=new Uint8Array(pb.length+content.length); nu.set(pb,0); nu.set(content,pb.length); content=nu; } }
      content=educadTextoMarca(content,type,name);
    }catch(e){}
    return dlb(content,type,name);
  };
  var bd=buildDoc; buildDoc=function(){ var d=bd.apply(this,arguments); if(d&&typeof d==='object') d.gerador=educadGerador(); return d; };
  var sa=showAbout; showAbout=function(){ var r=sa.apply(this,arguments); educadSobreAtualiza(); return r; };
})();
// console: assinatura visível para quem inspecionar a página
try{ console.log('%cEduCAD 2D%c v'+educadVersao()+'\n© '+EDUCAD_AUT.ano+' Jacinto Pereira Santos — '+EDUCAD_AUT.inst+'\nSoftware livre GPL-3.0-or-later, com termos adicionais de preservação de autoria (AUTORIA.md).\nRepositório oficial: '+EDUCAD_AUT.repo+'\nBuild: '+(educadDev()?'dev':EDUCAD_BUILD),'font-weight:bold;font-size:calc(14px*var(--fs));color:#4ea8ff','color:inherit'); }catch(e){}
