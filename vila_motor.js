/* ============ Motor do mapa andável (vila e regiões). Era o script de dentro do vila.html.
   window.REGIAO (definido na página) diz qual mapa é: 'vila' (padrão) ou 'trilha'. ============ */
'use strict';
/* Invernalia andavel (teste). Mapa, terreno e frentes: tools/vila_mapa.py -> vila_dados.js.
   - terreno (R andavel, G neve, B rio): colisao por pixel, pegadas so na neve, brilho correndo so no rio
   - frentes: so os pixels do objeto (casa, barraca, copa da arvore...) redesenhados por cima do heroi quando os pes dele
     estao acima da base do objeto; se ele estiver escondido, aparece a silhueta
   - vida desenhada por cima da imagem: neve, aurora, fogueira e forja com chamas e fagulhas, fumaca nas chamines,
     lanternas, agua correndo, pegadas e neve levantando, pulo na cerca do chiqueiro
   - sons: musica da vila, vento, passos, fogo e rio (volume pela distancia) */
if(typeof fimCarregar==='function')window.addEventListener('load',fimCarregar);else document.getElementById('carregando').remove();   // carrega.js: espera as imagens
const W=960,H=540,cv=document.getElementById('c'),ctx=cv.getContext('2d');
// HD (2026-11-23): a tela do mapa tem o DOBRO de pixels; as coordenadas continuam 960x540 (TELA_BASE no comeco de cada quadro)
// (2026-12-07, 'o jogo da umas travadas'): MODO LEVE automatico, como na batalha (vigiaHD): PC que nao aguenta (mais da metade dos
// quadros acima de 33 ms por 4 s) passa a desenhar os mapas em resolucao normal (HD 1 = 1/4 dos pixels) a partir da proxima area.
// Fica gravado (jux_mapa_leve); PC sem placa de video (desenho por software) ja comeca leve.
const HD=(()=>{try{if(localStorage.getItem('jux_mapa_leve')==='1')return 1;const g=document.createElement('canvas').getContext('webgl'),d=g&&g.getExtension('WEBGL_debug_renderer_info'),r=g?(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):''):'sem';
  if(!g||/SwiftShader|Basic Render|llvmpipe|Software/i.test(r))return 1;}catch(e){}return 2;})();cv.width=W*HD;cv.height=H*HD;window.HD_TELA=HD;const TELA_BASE=c=>c.setTransform(HD,0,0,HD,0,0);
const oc=document.createElement('canvas');oc.width=W*HD;oc.height=H*HD;const octx=oc.getContext('2d');octx.imageSmoothingEnabled=true;octx.imageSmoothingQuality='high';let furo=0;
const hc=document.createElement('canvas');hc.width=W*HD;hc.height=H*HD;const hctx=hc.getContext('2d');hctx.imageSmoothingEnabled=true;hctx.imageSmoothingQuality='high';
const sc=document.createElement('canvas');sc.width=W*HD;sc.height=H*HD;const sctx=sc.getContext('2d');
const V=window.JUX_VILA,AND=window.JUX_ANDAR,K=V.k||1;
const REGIAO=window.REGIAO||'vila',NA_VILA=REGIAO==='vila';
const NOVO2=['praca','casas','forja','chiqueiro','portao','altar','floresta'].includes(REGIAO);
for(const f of ['luzes_dados.js?v=1','lanternas_dados.js?v=1','luzes.js?v=4','fim_demo.js?v=1','conversas.js?v=2']){const sc=document.createElement('script');sc.src=f;document.head.appendChild(sc);}   // (2026-12-06) iluminacao e neve por imagem
// MAPA2 = mapa no formato novo (bairros + trechos de fora refeitos, P8): Jux grande, saidas pelas bordas, chegadas, transicao preta
const TRECHOS2=['trilha1','trilha2','trilha3','garganta1','garganta2','vale1','vale2','pico1','pico2','caverna1','caverna2'],MAPA2=NOVO2||TRECHOS2.includes(REGIAO);
// quem ja joga no mundo novo (END GAME) nunca cai na vila antiga: vila.html manda para a Praca nova (os links de teste com # continuam)
if(NA_VILA&&typeof JOGO==='object'&&JOGO.mundo2&&!location.hash){location.replace('praca.html?t='+Date.now());throw new Error('mundo novo: indo para a praca');}   // mundo novo (PLANO_MUNDO_NOVO.md): bairros ligados pelas bordas   // qual mapa esta página mostra
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const MAPA=new Image();MAPA.src=V.mapa;
// NOITE DO FESTIVAL nos bairros (5B, 2026-12-02): na fase 'noite' o mapa e as frentes viram as versoes de noite (V.mapa_noite,
// f.img_noite, geradas de ref/vila2/<bairro>_noite.png); os estandartes e lanternas animados de dia nao sao desenhados (ficam pintados)
const noite2=()=>NOVO2&&!!V.mapa_noite&&!!(JOGO.cap2&&JOGO.cap2.fase==='noite');
// 5C-2 (2026-12-03): A VILA EM ATAQUE nos bairros: na fase 'ataque' o mapa e as frentes viram V.mapa_ataque / f.img_ataque
// (ref/vila2/<bairro>_ataque.png, o mapa de noite editado: luz roxa, lampioes apagados, barracas destruidas). Teste: praca.html?ataque
const ataque2=()=>NOVO2&&!!V.mapa_ataque&&!!(JOGO.cap2&&JOGO.cap2.fase==='ataque');
function aplicaAtaque2(){if(aplicaAtaque2.on||!ataque2())return;aplicaAtaque2.on=true;MAPA.src=V.mapa_ataque;
  if(typeof FR!=='undefined')for(const f of FR)if(f.img_ataque){f.al=null;f.i.src=f.img_ataque;}
  if(FCZ)FCH=FCZ;   // montinhos de cinza no lugar das folhas
  // musica do ataque (2026-12-03): 'Evil Awaits' reprovada ('nao gostei da musica!'). O botao de musica passa por 3 opcoes ja creditadas:
  // Confronto = 'The Confrontation' (Umplix, CC0; a da cutscene), Sombra na Neve = 'Dark Ambient Loop 13' (mundosound, CC-BY 3.0),
  // Tumulo Esquecido = 'Forgotten Tomb Ambience' (kindland, CC0). O usuario escolhe ouvindo; depois fica so a escolhida.
  {const tocava=MUS&&!MUS.paused;MUSICAS.length=0;MUSICAS.push(['Piano Assombrado','atq_piano_assombrado']);   // 2026-12-03: escolhida pelo usuario entre 6 ('Piano assombrado combinou'): 'Haunting Piano #1', kanaizo, CC0
    if(musI>MUSICAS.length)musI=0;pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});if(typeof marcaMus==='function')marcaMus();}}
// 5E-2 (2026-12-04): A MANHA SEGUINTE nos bairros: fase 'manha' (e 'fim') -> mapa e frentes de manha (<bairro>_manha.js, de
// ref/vila2/<bairro>_manha_alinhada.png via tools/manha_mapa.py). Sem fogo, sem moradores das barracas, musica calma 'Contemplation'.
// Os estandartes queimados ficam pintados (frentes so_ataque valem tambem de manha); os animados nao aparecem.
const manha2=()=>NOVO2&&!!V.mapa_manha&&!!(JOGO.cap2&&(JOGO.cap2.fase==='manha'||JOGO.cap2.fase==='fim'));
const pintados2=()=>ataque2()||manha2();   // estandartes queimados pintados no mapa (frentes so_ataque)
function aplicaManha2(){if(aplicaManha2.on||!manha2())return;aplicaManha2.on=true;MAPA.src=V.mapa_manha;
  if(typeof FR!=='undefined')for(const f of FR)if(f.img_manha){f.al=null;f.i.src=f.img_manha;}
  FCH=null;   // a arvore esta seca: de manha nao tem folha no chao nem caindo (pedido do usuario 2026-12-04)
  {const tocava=MUS&&!MUS.paused;MUSICAS.length=0;MUSICAS.push(['Manhã em Invernália','musica_manha']);   // 'Contemplation' (joth, CC0): a mesma da manha do mundo antigo
    musI=0;pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});if(typeof marcaMus==='function')marcaMus();}}
function aplicaNoite2(){if(aplicaNoite2.on||!noite2())return;aplicaNoite2.on=true;MAPA.src=V.mapa_noite;
  if(typeof FR!=='undefined')for(const f of FR)if(f.img_noite){f.al=null;f.i.src=f.img_noite;}
  // estandartes e lanternas continuam BALANCANDO, com a cor da noite
  if(typeof BAND_V!=='undefined'&&BAND_V&&V.bandeiras.atlas_noite)BAND_V.i.src=V.bandeiras.atlas_noite;
  if(typeof LANT_V!=='undefined'&&LANT_V&&V.lanternas.atlas_noite)LANT_V.i.src=V.lanternas.atlas_noite;
  // musica da festa (assets/vila/musica_festival: 'Medieval: King's Feast', RandomMind, CC0)
  {const tocava=MUS&&!MUS.paused;MUSICAS[0]=['Noite do Festival','musica_festival'];if(musI===0){pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});}if(typeof marcaMus==='function')marcaMus();}}
// CORDOES DA FESTA (so de noite; 2026-12-02 'quero que elas se balancem mesmo'): o mapa de noite e limpo; V.enfeites.cordas diz onde
// passa cada corda (ponta a, ponta b, quanto cai no meio) e o que pende dela. A corda e uma linha fina que respira com o vento; cada
// bandeirinha/lanterna (ref/vila2/enfeites_noite.png) usa o quadro do balanco: 0 parada, 1/2 para um lado, 4/5 para o outro.
const ENF=V.enfeites?(()=>{const i=new Image();i.src=V.enfeites.atlas;return {...V.enfeites,i};})():null;
function enfQuadro(v,x){if(v>.78)return 2;if(v>.32)return 1;if(v<-.78)return 5;if(v<-.32)return 4;return Math.sin(t*4.3+x)>.55?3:0;}
function desenhaCordoes(){if(!ENF||!noite2()||!ENF.i.complete)return;const s=ENF.escala,raj=.62+.38*Math.sin(t*.33+1)*Math.sin(t*.19);
  ENF.cordas.forEach((c,ci)=>{const [ax,ay]=c.a,[bx,by]=c.b,cx=(ax+bx)/2,cy=(ay+by)/2+2*c.s;
    const onda=u=>{const xw=ax+(bx-ax)*u,v=(Math.sin(t*2.1-xw*.035+ci)*.7+Math.sin(t*3.6+xw*.08)*.3)*raj,m=Math.sin(Math.PI*u);return [v*1.4*m,(Math.abs(v)*.8+v*.9)*m*(1+c.s*.04)];};
    const pt=u=>{const a=(1-u)*(1-u),b=2*(1-u)*u,d=u*u,[ox,oy]=onda(u);return [a*ax+b*cx+d*bx+ox,a*ay+b*cy+d*by+oy];};
    const faz=g=>{g.beginPath();for(let k=0;k<=24;k++){const [x,y]=pt(k/24);if(k)g.lineTo(x,y);else g.moveTo(x,y);}
      g.strokeStyle='rgba(38,24,30,.85)';g.lineWidth=1.15;g.stroke();g.strokeStyle='#e6c7a4';g.lineWidth=.5;g.stroke();
      for(const [k,u] of c.itens){const [x,y]=pt(u),v=Math.sin(t*2.7-x*.05+u*9+ci*1.7)*raj*1.15+Math.sin(t*6.1+x*.3)*.12,q=k*6+enfQuadro(v,x+ci);
        g.drawImage(ENF.i,q*ENF.w,0,ENF.w,ENF.h,x-ENF.ancora[0]*s,y-ENF.ancora[1]*s,ENF.w*s,ENF.h*s);}};
    // O JUX NA FRENTE DA CORDA (2026-12-02): se o pe dele esta mais abaixo que o chao da corda naquele ponto (c.ga..c.gb) e ele encosta
    // nela, a corda e desenhada numa camada e o corpo dele e apagado dela (a corda passa por tras do Jux)
    const x0=Math.min(ax,bx)-12,x1=Math.max(ax,bx)+12,y0=Math.min(ay,by)-4,y1=Math.max(ay,by)+2*c.s+16;
    const u=Math.max(0,Math.min(1,(hero.x-ax)/((bx-ax)||1))),gy=c.ga!=null?c.ga+(c.gb-c.ga)*u:Math.max(ay,by)+30;
    const encosta=hero.x>x0&&hero.x<x1&&hero.y-50<y1&&hero.y>y0;
    if(!(encosta&&hero.y>gy)){faz(ctx);return;}
    const L=desenhaCordoes.L||(desenhaCordoes.L=document.createElement('canvas'));if(L.width!==ctx.canvas.width||L.height!==ctx.canvas.height){L.width=ctx.canvas.width;L.height=ctx.canvas.height;}
    const g=L.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,L.width,L.height);g.setTransform(ctx.getTransform());faz(g);
    g.globalCompositeOperation='destination-out';desenhaHeroi(g,1,true);g.globalCompositeOperation='source-over';
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(L,0,0);ctx.restore();});}
// ---- CAPITULO 2 (FICHA_CAP2_FESTIVAL.md): JOGO.cap2.fase = 'noite' (festival) -> 'ataque' -> ... ----
const emFestival=()=>NA_VILA&&!!(JOGO.cap2&&JOGO.cap2.fase==='noite');
// o festival comeca quando o Jux volta para a vila depois de ter o Fenrir
const diaFestival=()=>(NA_VILA||NOVO2)&&!!(JOGO.cap2&&(JOGO.cap2.fase==='volta'||JOGO.cap2.fase==='preparo'));   // 5A (2026-12-02): tambem nos bairros novos
const festivalPronto=()=>!JOGO.cap2&&typeof estProvas==='function'&&(estProvas().fenrir==='feita'||(typeof provaFenrirEstado==='function'&&provaFenrirEstado()==='tem'))&&(typeof cap1Completo!=='function'||cap1Completo());
// trava de capitulo: o que ainda falta do Capitulo 1 (aviso da Aurora ao voltar e a Vovo segurando a historia)
const cap1Trava=()=>typeof cap1Completo==='function'&&!cap1Completo()&&!window.__semSalvar&&!window.__modoTeste;   // nos modos de teste a trava nao atrapalha
function falaPendencias(quem){const l=cap1Faltam();fala={linhas:quem==='vovo'?[['Vovó Hilda','Hmpf. O festival espera. Primeiro termine o que deixou pela metade, forasteiro.'],['✦','Falta do Capítulo 1: '+l.join(', ')+'. (A ★ mostra o caminho.)']]
  :[['Aurora','Antes do festival, Portador, ainda tem gente contando com você.',1],['✦','Falta do Capítulo 1: '+l.join(', ')+'.'],['Jux','Herói que se preza não deixa serviço pela metade.'],['✦','A ★ agora leva até cada pendência, uma por vez. Quando tudo estiver feito, a Vovó chama para o festival.']],i:0,letras:0,fim:null};hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);}
// mapa da noite de festa (ref/vila/mapa_festival.png: o MESMO desenho, so de noite e enfeitado) e as frentes recortadas dele
const MAPA_FEST=new Image();let festAplicado=false;
function aplicaFestival(){if(festAplicado)return;festAplicado=true;
  // musica da festa (assets/vila/musica_festival: 'Medieval: King's Feast', RandomMind, CC0)
  {const tocava=MUS&&!MUS.paused;MUSICAS[0]=['Noite do Festival','musica_festival'];if(musI===0){pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});}if(typeof marcaMus==='function')marcaMus();}
MAPA_FEST.onload=()=>{MAPA.src=MAPA_FEST.src;
  for(const f of FR){const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d');
    const faz=()=>{g.clearRect(0,0,f.w,f.h);g.drawImage(f.i0||f.i,0,0,f.w,f.h);g.globalCompositeOperation='source-in';g.drawImage(MAPA_FEST,f.x,f.y,f.w,f.h,0,0,f.w,f.h);g.globalCompositeOperation='source-over';f.i0=f.i0||f.i;f.i=c;};
    if((f.i0||f.i).complete)faz();else (f.i0||f.i).addEventListener('load',faz,{once:true});}};MAPA_FEST.src='assets/vila/mapa_festival.jpg?v=2';}
// VILA EM ATAQUE (FICHA_CAP2_ATAQUE.md, Parte B): o mesmo desenho, tudo por IMAGEM (pedido do usuario): mapa ref/vila/mapa_ataque.png,
// fogo e fumaca roxos animados pelas folhas (tools/cut_ataque.py -> vila_ataque.js). Musica 'Evil Awaits' (bosslevelaudio, CC-BY 3.0).
const emAtaque=()=>NA_VILA&&!!(JOGO.cap2&&JOGO.cap2.fase==='ataque');
const MAPA_ATQ=new Image();let atqAplicado=false;
function aplicaAtaque(){if(atqAplicado)return;atqAplicado=true;festAplicado=true;
  // os postes de bandeira continuam no desenho (festAplicado liga o bloqueio do pe deles)
  {const tocava=MUS&&!MUS.paused;MUSICAS[0]=['Vila em ataque','musica_ataque'];if(musI===0){pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});}if(typeof marcaMus==='function')marcaMus();}
  MAPA_ATQ.onload=()=>{MAPA.src=MAPA_ATQ.src;
    for(const f of FR){const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d');
      const faz=()=>{g.clearRect(0,0,f.w,f.h);g.drawImage(f.i0||f.i,0,0,f.w,f.h);g.globalCompositeOperation='source-in';g.drawImage(MAPA_ATQ,f.x,f.y,f.w,f.h,0,0,f.w,f.h);g.globalCompositeOperation='source-over';f.i0=f.i0||f.i;f.i=c;};
      if((f.i0||f.i).complete)faz();else (f.i0||f.i).addEventListener('load',faz,{once:true});}};MAPA_ATQ.src='assets/vila/mapa_ataque.jpg?v=2';}
// (2026-12-05, demo / desempenho) FOLHAS DE FASE: so baixam quando a fase chega (antes toda pagina baixava as folhas do festival e do
// ataque em qualquer fase). Ate baixar, a imagem diz complete=false (o desenho dela espera, como numa internet lenta).
function imgsQuando(D,cond){const I={},liga=()=>{for(const k in I)if(!I[k].__liga){I[k].__liga=true;I[k].src=D[k].atlas;}};
  const C=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'complete').get;
  for(const k in D){const i=new Image();Object.defineProperty(i,'complete',{configurable:true,get:()=>!!i.__liga&&C.call(i)});I[k]=i;}
  let ok=false;try{ok=cond();}catch(e){}if(ok)liga();else{const iv=setInterval(()=>{let c=false;try{c=cond();}catch(e){}if(c){liga();clearInterval(iv);}},800);}return I;}
const faseCap2=(...L)=>()=>!!(JOGO.cap2&&L.includes(JOGO.cap2.fase));
const ATQ=window.JUX_ATAQUE||null,ATQI=ATQ?imgsQuando(ATQ,faseCap2('ataque')):{};
// fogo nas marcas de queimado do desenho: [x, y (base), tamanho]; nos telhados vai por cima de tudo, no chao entra na ordem do Jux
const ATQ_TETO=[[126,190,.42],[369,202,.4],[1128,209,.4],[1267,258,.38],[83,326,.4],[374,394,.48],[109,422,.5],[1169,448,.46],[1392,472,.36],[134,668,.42],[462,562,.36],[1009,556,.36]];
// a fogueira da praca: o fogo pintado no mapa foi apagado (escurecido) e o fogo roxo animado fica no lugar dele
const ATQ_CHAO=[[745,649,1.05],[240,834,.3],[1035,712,.28],[664,674,.24]];
const ATQ_FUMACA=[[109,400,.9],[369,180,.75],[1128,188,.75],[1169,428,.85],[134,650,.7]];
function atqQuadro(k,x,y,e,fase,fps){const D=ATQ&&ATQ[k],I=ATQI[k];if(!D||!I.complete)return;const q=Math.floor(t*fps+fase)%D.n;
  ctx.drawImage(I,q*D.w,0,D.w,D.h,x-D.ancora[0]*e,y-D.ancora[1]*e,D.w*e,D.h*e);}
function desenhaAtaqueTopo(){if(!emAtaque())return;
  for(const [x,y,e] of ATQ_FUMACA)atqQuadro('fumaca',x,y,e,x*.37,7);
  for(const [x,y,e] of ATQ_TETO)atqQuadro('fogo',x,y,e,x*.13,11);}
// os inimigos de cada luta que falta ficam VISIVEIS no lugar dela (2026-11-20: a estrela apontava para um lugar vazio):
// a Sombra do morador no meio e os acolitos dos lados, desenhados das folhas da batalha (inimigos_sprites.js), parados e respirando
const INIM_V=window.JUX_INIM||{},INIM_VI={};if(INIM_V.acolito){INIM_VI.acolito=new Image();INIM_VI.acolito.src=INIM_V.acolito.atlas;}
{const SO={};for(const k of ['sombra_oskar','sombra_borin','sombra_ingrid'])if(INIM_V[k])SO[k]=INIM_V[k];Object.assign(INIM_VI,imgsQuando(SO,faseCap2('ataque')));}   // as Sombras so no ataque
const ATQ_GRUPO={atq_1:[['sombra_oskar',0,-6,.47],['acolito',-40,-16,.55],['acolito',40,-16,.55]],atq_2:[['sombra_borin',0,-6,.65],['acolito',44,-14,.55]],atq_3:[['sombra_ingrid',0,-8,.47],['acolito',-40,-18,.55],['acolito',40,-18,.55]]};
function atqInimDesenha(k,x,y,e,fase){const D=INIM_V[k],I=INIM_VI[k];if(!D||!I||!I.complete)return;const q=Math.floor(t*4+fase)%4,esp=hero.x<x;
  ctx.save();ctx.translate(x,y);ctx.scale(esp?-e:e,e);const r=D.r||1,cl=D.cols||1e9;ctx.drawImage(I,(q%cl)*D.w*r,Math.floor(q/cl)*D.h*r,D.w*r,D.h*r,-D.ancora[0],-D.ancora[1],D.w,D.h);ctx.restore();}   // atlas HD (r, cols: tools/hd_atlas.py)
const ataqueDesenhos=()=>[...ATQ_CHAO.map(([x,y,e])=>[y,()=>atqQuadro('fogo',x,y,e,x*.11,11)]),
  ...ATQ_LUTAS.filter(l=>!((JOGO.cap2&&JOGO.cap2.lutas)||{})[l.id]).flatMap(l=>(ATQ_GRUPO[l.id]||[]).map(([k,dx,dy,e],i)=>[l.y+dy,()=>atqInimDesenha(k,l.x+dx,l.y+dy,e,i*1.3)]))];
// as tres lutas (a Sombra de um morador + acolitos), uma de cada vez, na ordem
const ATQ_LUTAS=NOVO2?[   // 5C-4 (2026-12-03): no mundo novo cada luta fica num bairro (a da Ingrid nas Casas, nao mais na escada do altar)
  {id:'atq_1',reg:'praca',x:360,y:445,nome:'Praça · a Sombra do Oskar'},{id:'atq_2',reg:'forja',x:505,y:272,nome:'Forja · a Sombra do Borin'},{id:'atq_3',reg:'casas',x:300,y:428,nome:'Casas · a Sombra da Ingrid'}]
  :[{id:'atq_1',x:742,y:712,nome:'Praça'},{id:'atq_2',x:1150,y:612,nome:'Forja do Borin'},{id:'atq_3',x:790,y:330,nome:'Escada do altar'}];
const atqFeitas=()=>ATQ_LUTAS.filter(l=>((JOGO.cap2&&JOGO.cap2.lutas)||{})[l.id]).length;
const atqProxima=()=>ATQ_LUTAS.find(l=>!(((JOGO.cap2&&JOGO.cap2.lutas)||{})[l.id]))||null;
// na vila em ataque so estes pontos respondem (os moradores se esconderam)
const ATQ_PODE=new Set(['portao','entrada_trilha','atq_1','atq_2','atq_3','altar']);
// LOJAS NO ATAQUE (2026-11-20, pedido: 'se perder a batalha fica sem poção'): a Vovó fica na porta da casa dela o tempo todo
// (remédios), e cada morador salvo volta para o lugar dele: Oskar (luta 1), Borin com a forja (luta 2), Ingrid com a padaria (luta 3)
const ATQ_SALVO={oskar:'atq_1',borin:'atq_2',ingrid:'atq_3'};
const atqPode=id=>ATQ_PODE.has(id)||id==='vovo'||(ATQ_SALVO[id]&&((JOGO.cap2&&JOGO.cap2.lutas)||{})[ATQ_SALVO[id]]);
const ATQ_CASA={vovo:[300,588],borin:null,ingrid:[330,612],oskar:[1100,740]};
function atqMoradoresPasso(){const L=(JOGO.cap2&&JOGO.cap2.lutas)||{};
  vovo.x=ATQ_CASA.vovo[0];vovo.y=ATQ_CASA.vovo[1];vovo.anda=false;vovo.fila=[];if(VOVO_PONTO){VOVO_PONTO.x=vovo.x;VOVO_PONTO.y=vovo.y-4;VOVO_PONTO.r=48;}
  if(L.atq_2){borin.x=BORIN_BASE.x;borin.y=BORIN_BASE.y;borin.anda=false;borin.fila=[];BORIN_PONTO.x=borin.x;BORIN_PONTO.y=borin.y-4;BORIN_PONTO.r=48;}else BORIN_PONTO.r=0;
  for(const n of ANDARILHOS){const salvo=ATQ_SALVO[n.id]&&L[ATQ_SALVO[n.id]],c=ATQ_CASA[n.id];if(salvo&&c){n.x=c[0];n.y=c[1];n.anda=false;n.ponto.x=n.x;n.ponto.y=n.y-4;n.ponto.r=46;}else n.ponto.r=0;}}
const atqMoradoresDesenhos=()=>{const L=(JOGO.cap2&&JOGO.cap2.lutas)||{},o=[[vovo.y,desenhaVovo]];if(L.atq_2)o.push([borin.y,desenhaBorin]);
  for(const n of ANDARILHOS)if(ATQ_SALVO[n.id]&&L[ATQ_SALVO[n.id]])o.push([n.y,()=>desenhaAndarilho(n)]);return o;};
// PARTE E (FICHA_CAP2_PARTIDA.md, aprovada 2026-11-20): a manha seguinte. Fases 'manha' (as 4 missoes) e 'fim' (o capitulo acabou).
// Mapa ref/vila/mapa_manha.png (o mesmo desenho, de manha, com o memorial do Halvard no lugar da fogueira); musica 'Contemplation' (joth, CC0).
const emManha=()=>NA_VILA&&!!(JOGO.cap2&&(JOGO.cap2.fase==='manha'||JOGO.cap2.fase==='fim'));
const MAPA_MANHA=new Image();let manhaAplicada=false;
function aplicaManha(){if(manhaAplicada)return;manhaAplicada=true;festAplicado=false;atqAplicado=false;
  {const tocava=MUS&&!MUS.paused;MUSICAS[0]=['Manhã em Invernália','musica_manha'];if(musI===0){pegaMus();if(tocava&&MUS)MUS.play().catch(()=>{});}if(typeof marcaMus==='function')marcaMus();}
  MAPA_MANHA.onload=()=>{MAPA.src=MAPA_MANHA.src;
    for(const f of FR){const c=document.createElement('canvas');c.width=f.w;c.height=f.h;const g=c.getContext('2d');
      const faz=()=>{g.clearRect(0,0,f.w,f.h);g.drawImage(f.i0||f.i,0,0,f.w,f.h);g.globalCompositeOperation='source-in';g.drawImage(MAPA_MANHA,f.x,f.y,f.w,f.h,0,0,f.w,f.h);g.globalCompositeOperation='source-over';f.i0=f.i0||f.i;f.i=c;};
      if((f.i0||f.i).complete)faz();else (f.i0||f.i).addEventListener('load',faz,{once:true});}};MAPA_MANHA.src='assets/vila/mapa_manha.jpg?v=2';}
// os passos da Parte E, na ordem: adeus -> lanterna -> cristais -> partida
const PART_PASSOS=['adeus','lanterna','cristais','partida'];
const partFeito=k=>!!((JOGO.cap2&&JOGO.cap2.e)||{})[k];
const partProximo=()=>PART_PASSOS.find(k=>!partFeito(k))||null;
// 5E-4 (2026-12-04): depois do adeus o Tico sai de casa e fica SENTADO no degrau do pedestal, no alto do altar, com a lanterna do pai
// no colo (folha ref/vila2/tico_altar.png -> tools/cut_tico_altar.py -> altar_tico.js, HD com r). Falar com ele = a Lanterna do Halvard.
const ticoNoAltar2=()=>NOVO2&&manha2()&&partFeito('adeus');
const TICO2_D=REGIAO==='altar'&&window.JUX_TICO_ALTAR||null,TICO2={id:'tico_altar',x:458,y:159,r:0,img:null};
if(TICO2_D){TICO2.img=new Image();TICO2.img.src=TICO2_D.atlas;}
function tico2Quadro(){const t=performance.now()/1000,resp=Math.floor(t/1.6)%2;
  if(fala&&fala.linhas===FALAS.manha_tico_altar){const i=fala.i;return i===0?resp:i<=2?2:i<=4?3:4;}
  return partFeito('lanterna')?4+resp:resp;}
function desenhaTico2(){const D=TICO2_D,I=TICO2.img;if(!D||!I||!I.complete)return;const q=tico2Quadro(),r=D.r||1,x=TICO2.x,y=TICO2.y;
  ctx.save();ctx.fillStyle='rgba(10,14,30,.3)';ctx.beginPath();ctx.ellipse(x,y-.5,8.5,2.6,0,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.drawImage(I,q*D.w*r,0,D.w*r,D.h*r,x-D.ax*D.s,y-D.ay*D.s,D.w*D.s,D.h*D.s);
  if(q<=3){const t=performance.now()/1000,ly=y-D.h*D.s*(q===3?.5:.42),g=ctx.createRadialGradient(x,ly,1,x,ly,13);g.addColorStop(0,`rgba(140,215,255,${.32+.06*Math.sin(t*2.3)})`);g.addColorStop(1,'rgba(140,215,255,0)');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-14,ly-14,28,28);ctx.restore();}}
function partMarca(k){JOGO.cap2.e=JOGO.cap2.e||{};JOGO.cap2.e[k]=true;salvaJogo();}
const TICO_ALTAR={id:'tico_altar',x:760,y:175,r:0};
// mapas da festa e do ataque tem as PROPRIAS lanternas e bandeiras desenhadas em outros lugares: as animadas do mapa de dia
// (lanternas da arvore, bandeiras e cabecas de poste) nao vao por cima (2026-11-20: ficavam duas lanternas e duas bandeiras juntas)
const mapaFesta=()=>NA_VILA&&(emFestival()||emAtaque()||emManha());
const POSTES_FEST=[[572,280,598,298],[922,280,948,298]];   // postes de bandeira que so existem no mapa da festa (pe bloqueia)
const FEST_EFEITO={
  ingrid:()=>{if(JOGO.cap2.ingrid)return;JOGO.cap2.ingrid=true;JOGO.buff={id:'ensopado',lutas:(ITENS.ensopado&&ITENS.ensopado.lutas)||5};som(SOM.ui_vez,.6);aviso('Ensopado do Festival: bônus de comida ativo!','#7dffa8');salvaJogo();},
  vovo:()=>brindeVovo(),
};
// caminhada em 4 direcoes (tools/cut_vila_heroi.py): sem espada no comeco, com espada depois do altar
const ANDAR={};for(const n in AND){const i=new Image();i.src=AND[n].atlas;ANDAR[n]={...AND[n],i};}
// Jux NO VENTO do Pico (vento_heroi.js, tools/cut_vento_heroi.py): andando e parado com cabelo e casaco voando (so com a espada)
// ESCALADA (FICHA_ESCALADA.md, 2026-11-20): subir/descer beirada (pulos tipo 'v') com as folhas de tools/cut_escalar.py
const ESCALAR=window.JUX_ESCALAR?(()=>{const i=new Image();i.src=window.JUX_ESCALAR.atlas;return {...window.JUX_ESCALAR,i};})():null;
// mundo novo: Jux e Bino PARADOS respirando (tools/cut_parado2.py -> vila2_parado.js; folhas ref/vila2/*_parado.png)
// (2026-12-05) quadro q de uma folha: em grade se tiver 'cols' (tools/grade_mov.py: a folha de andar do Jux tinha 27.600 px de largura)
const qX=(S,q)=>S.cols?(q%S.cols)*S.w:q*S.w,qY=(S,q)=>S.cols?Math.floor(q/S.cols)*S.h:0;
const PAR2=(()=>{const d=window.JUX_PARADO2||{},o={};for(const k in d){const i=new Image();i.src=d[k].atlas;o[k]={...d[k],i};}return o;})();
const VH=window.JUX_VENTO_HEROI?(()=>{const i=new Image();i.src=window.JUX_VENTO_HEROI.atlas;return {...window.JUX_VENTO_HEROI,i};})():null;
const FR=V.frentes.filter(f=>!f.bandeira).map(f=>{const i=new Image(),o={...f,i,al:null};i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height).data,al=new Uint8Array(i.width*i.height);for(let k=0;k<al.length;k++)al[k]=d[k*4+3]>100?1:0;o.al=al;o.aw=i.width;o.ah=i.height;};i.src=f.img;return o;});
// o objeto cobre de verdade o corpo do Jux? (confere alguns pontos do corpo no desenho da frente)
let furoB=0;
function raioX(tr,px,py,forca,desenha){
  const hx=tr.a*px+tr.e,hy=tr.d*py+tr.f,bx=Math.max(0,Math.floor(hx-140*HD)),by=Math.max(0,Math.floor(hy-200*HD)),bw=Math.min(W*HD,Math.ceil(hx+140*HD))-bx,bh=Math.min(H*HD,Math.ceil(hy+30*HD))-by;
  if(bw<=0||bh<=0)return;
  hctx.setTransform(1,0,0,1,0,0);hctx.clearRect(bx,by,bw,bh);hctx.setTransform(tr);desenha(hctx);
  sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(bx,by,bw,bh);sctx.globalCompositeOperation='source-over';sctx.drawImage(hc,bx,by,bw,bh,bx,by,bw,bh);
  sctx.globalCompositeOperation='source-in';sctx.fillStyle='#bff4ff';sctx.fillRect(bx,by,bw,bh);sctx.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=.95*forca;
  for(const [ox,oy] of [[-2*HD,0],[2*HD,0],[0,-2*HD],[0,2*HD]])ctx.drawImage(sc,bx,by,bw,bh,bx+ox,by+oy,bw,bh);
  ctx.globalAlpha=.6*forca;ctx.drawImage(hc,bx,by,bw,bh,bx,by,bw,bh);ctx.restore();}
function cobre(f,px,py){if(!f.al)return true;px=px==null?hero.x:px;py=py==null?hero.y:py;let n=0;for(const[dx,dy]of[[0,-6],[0,-14],[0,-22],[0,-30],[0,-38],[-6,-18],[6,-18],[-5,-30],[5,-30]]){const x=Math.floor((px+dx-f.x)*f.aw/f.w),y=Math.floor((py+dy-f.y)*f.ah/f.h);if(x>=0&&y>=0&&x<f.aw&&y<f.ah&&f.al[y*f.aw+x])n++;}return n>=(f.h<70?4:1);}   // 2026-11-28: so coisas BAIXAS (cerca, cocho) pedem 4 pontos; o paiol (h 102) cortava o Jux ao meio sem silhueta   // qualquer pedaço do Jux coberto já liga o raio-x (antes 2: na beirada do telhado ele sumia)
let TER=null;   // terreno por pixel do mapa: bit 1 andavel, 2 neve, 4 rio
const rioPx=[];
{const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=V.w;c.height=V.h;const g=c.getContext('2d');g.drawImage(m,0,0);
  const d=g.getImageData(0,0,V.w,V.h).data;TER=new Uint8Array(V.w*V.h);
  for(let i=0;i<TER.length;i++){TER[i]=(d[i*4]>127?1:0)|(d[i*4+1]>127?2:0)|(d[i*4+2]>127?4:0);if(TER[i]&4&&i%7===0)rioPx.push(i);}};m.src=V.terreno;}
const ter=(x,y)=>{if(!TER)return 0;x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<V.w&&y<V.h?TER[y*V.w+x]:0;};
// pes do heroi: uma caixinha de 12x6 px toda dentro do chao andavel (cerca fina nao passa entre os pontos)
// LAGO CONGELADO da trilha: o Jux entra e DESLIZA (inercia, atrito baixo, rebate na borda), sem encontros aleatorios la dentro
const GELO={x:765,y:566,rx:215,ry:88};
const naGelo=(x,y)=>REGIAO==='trilha'?((x-GELO.x)/GELO.rx)**2+((y-GELO.y)/GELO.ry)**2<=1:(REGIAO==='garganta'||REGIAO==='vale'||REGIAO==='caverna'||REGIAO==='trilha2')?!!(ter(x,y)&4):false;   // trilha2 (2026-11-29): o lago congelado do territorio do lobo   // garganta: rio congelado marcado no terreno (tools/garganta_mapa.py)
// ENTRADAS do lago: a borda (pedras e arbustos) e parede; nestas passagens o chao fica livre ate o gelo (sul, sudoeste, sudeste, leste e oeste)
const ENTR_GELO=[[730,636,810,692],[648,628,722,684],[832,628,925,692],[972,536,1040,602],[440,540,565,604]];
const naEntrada=(x,y)=>REGIAO==='trilha'&&ENTR_GELO.some(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]);
function livre(x,y){if(typeof BLOQ2!=='undefined'&&BLOQ2.length&&BLOQ2.some(([a,b,c,d])=>x+6>=a&&x-6<=c&&y+2>=b&&y-4<=d))return false;if(V.livre_manha&&typeof manha2==='function'&&manha2()&&V.livre_manha.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d))return true;if(festAplicado&&POSTES_FEST.some(([a,b,c,d])=>x+6>=a&&x-6<=c&&y+2>=b&&y-4<=d))return false;if(naGelo(x,y)||naEntrada(x,y))return true;for(let dy=-4;dy<=2;dy+=2)for(let dx=-6;dx<=6;dx+=2)if(!(ter(x+dx,y+dy)&1))return false;return true;}
// CERCAS PULAVEIS (2026-11-27, chiqueiro: "em toda volta da cerca"): V.cerca = mascara da faixa das cercas. Empurrando
// uma delas (o primeiro obstaculo na frente e a cerca), o Jux pula reto para o primeiro chao livre do outro lado (curto:
// no maximo PULO_MAX); se ali tem coisa (cocho), tenta um pouco para os lados
let CER=null;if(V.cerca){const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=V.w;c.height=V.h;const g=c.getContext('2d');g.drawImage(m,0,0,V.w,V.h);
  const d=g.getImageData(0,0,V.w,V.h).data;CER=new Uint8Array(V.w*V.h);for(let i=0;i<CER.length;i++)CER[i]=d[i*4]>127?1:0;};m.src=V.cerca;}
const cer=(x,y)=>{if(!CER)return 0;x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<V.w&&y<V.h?CER[y*V.w+x]:0;};
const PULO_MAX=40;
function rumoCerca(x,y){let sx=0,sy=0,n=0;for(let a=-10;a<=10;a+=2)for(let b=-10;b<=10;b+=2)if(a*a+b*b<=100&&cer(x+a,y+b)){sx+=a;sy+=b;n++;}const d=Math.hypot(sx,sy);return n&&d?[sx/d,sy/d]:null;}   // para onde fica a cerca, visto do Jux
// cerca inclinada: a linha do chao dela na altura x do Jux (antes uma linha reta so pelo ponto mais baixo: cobria ele na frente)
function baseF(f,x){if(!f.linha)return f.base;const [a,b,c,d]=f.linha,u=clamp((x-a)/((c-a)||1),0,1);return b+(d-b)*u+1;}
// lugar de pouso sem cerca logo na frente dele (senao parece sentado no poste)
function pousoLimpo(x,y){for(let k=2;k<=20;k+=2)for(const o of [-5,0,5])if(cer(x+o,y+k))return false;for(const o of [-8,8])if(cer(x+o,y))return false;return true;}
// ANDANDO NA LAMA (2026-11-27, ref/vila2/jux_lama.png): dentro do contorno da lama do chiqueiro o Jux anda com a folha
// da lama (passo pesado, bota afundando), mais devagar e sem correr
const LAMA_POL=V.chiqueiro_poligono||null;
function naLamaJux(x,y){if(!LAMA_POL)return false;let d=false;for(let i=0,j=LAMA_POL.length-1;i<LAMA_POL.length;j=i++){const [xi,yi]=LAMA_POL[i],[xj,yj]=LAMA_POL[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)d=!d;}return d;}
function puloCerca(x,y,ux,uy){return puloCerca0(x,y,ux,uy,true)||puloCerca0(x,y,ux,uy,false);}
function puloCerca0(x,y,ux,uy,limpo){if(!CER)return null;const n=Math.hypot(ux,uy);if(!n)return null;ux/=n;uy/=n;
  {const rc=rumoCerca(x,y);if(rc&&ux*rc[0]+uy*rc[1]>.5){ux=rc[0];uy=rc[1];}}   // atravessa reto pela cerca (de frente para ela), nao na diagonal
  let s0=-1,fora=0;for(let s=1;s<=14;s++){const px=x+ux*s,py=y+uy*s;if(cer(px,py)){s0=s;break;}if(!(ter(px,py)&1)&&++fora>5)return null;}   // o que trava tem que ser a cerca (tolera a beirada do chao)
  if(s0<0)return null;
  for(const o of [0,-4,4,-8,8,-13,13,-18,18,-24,24,-31,31,-38,38]){const bx=x-uy*o,by=y+ux*o;let s=s0;
    let bloq=false,nc=0;while(s<=PULO_MAX&&cer(bx+ux*s,by+uy*s)){if(!livre(bx+ux*s,by+uy*s))bloq=true;s++;nc++;}   // atravessa a cerca
    const s1=s;while(s<=PULO_MAX&&s-s1<=7&&!livre(bx+ux*s,by+uy*s)){bloq=true;s++;}   // e so um pouco depois dela (nunca por cima de moita/cocho)
    if(!bloq||nc<3||s<9||s>PULO_MAX||!livre(bx+ux*s,by+uy*s))continue;   // tem que ter passado POR CIMA da cerca (nao um pulinho no mesmo lado)
    for(const e of (limpo?[26,22,18,16,14,12]:[16,14,12,10,8,6,4,2])){const lx=bx+ux*(s+e),ly=by+uy*(s+e);if(livre(lx,ly)&&!cer(lx,ly)&&(!limpo||pousoLimpo(lx,ly)))return {x:lx,y:ly};}}   // pousa bem longe da cerca (nao colado nela)
  return null;}
// cerca que da para pular: devolve o x de pouso do outro lado (ou null)
// cercas que da para pular: [x0,y0,x1,y1,'h'|'v'] -> ponto de pouso do outro lado (ou null)
function pouso(x,y,dx){const z=V.pulos.find(([a,b,c,d,t])=>t!=='v'&&x+dx*12>=a&&x+dx*12<=c&&y>=b&&y<=d);if(!z)return null;const px=dx>0?z[2]+9:z[0]-9;return livre(px,y)?{x:px,y}:null;}
// pouso do pulo/escalada vertical: o primeiro lugar livre depois da faixa (procura ate 30 px: a beirada desenhada e torta)
function pousoV(x,y,dy){const z=V.pulos.find(([a,b,c,d,t])=>t==='v'&&x>=a&&x<=c&&(dy>0?y<d&&y+26>=b:y>b&&y-26<=d));
  // dentro da faixa vale qualquer altura (a cerca e torta)
  if(!z)return null;const p0=dy>0?z[3]-4:z[1]+4;
  // procura o pouso reto e, se ali tiver obstaculo (ex.: o cocho do chiqueiro), um pouco para os lados (ate 70 px)
  for(const ox of [0,-6,6,-12,12,-20,-30,-42,-56,-70,-84,-100,-116]){const px=x+ox;for(let k=0;k<=40;k+=2){const py=p0+dy*k;if((dy>0?py>z[3]-6:py<z[1]+6)&&livre(px,py))return {x:px,y:py};}}return null;}

// cada troca de pagina pede o arquivo "novo" (?t=hora): o navegador/artefato nunca mostra uma pagina velha guardada (era o que podia fazer a trilha tocar a musica da vila)
const jp=p=>p+(p.includes('?')?'&':'?')+(window.__testeManha?'manha&':'')+'t='+Date.now();
const BUILD=((document.currentScript&&document.currentScript.src.match(/v=(\d+)/))||[])[1]||'?';   // numero da versao do codigo (aparece no botao de musica, para conferir o que esta rodando)
/* ---------- som */
const ogg=new Audio().canPlayType('audio/ogg; codecs="vorbis"')?'.ogg':'.mp3';
const arq=n=>{const a=new Audio();const [b,v]=n.split('?');a.src=b+ogg+(v?'?'+v:'');a.preload='auto';return a;};
// DESEMPENHO (2026-12-06, antes da demo): as VOZES das cutscenes nao baixam mais ao abrir o mapa (eram dezenas de arquivos em toda pagina);
// cada voz so baixa quando a cutscene dela vai tocar (aqueceVozes, em tocaFilme). Se tocar antes de baixar, o navegador baixa na hora.
const arqV=n=>{const a=new Audio();a.dataset.tipo='voz';const [b,v]=n.split('?');a.src=b+ogg+(v?'?'+v:'');a.preload='none';return a;};
const arqM=n=>{const a=new Audio();const [b,v]=n.split('?');a.src=b+ogg+(v?'?'+v:'');a.preload='none';return a;};
function aqueceVozes(cenas){try{for(const c of cenas||[]){const m=c.mus&&typeof MUS_CINE==='object'&&MUS_CINE[c.mus];if(m&&m.preload!=='auto'){m.preload='auto';m.load();}}}catch(e){}try{for(const c of cenas||[])for(const v of (c.vozes||[])){const a=VOZES[v[1]];if(a&&a.preload!=='auto'){a.preload='auto';a.load();}}}catch(e){}}   // 'nome?v=2' troca o som sem o navegador usar o antigo guardado
const SOM={ui_mover:arq('assets/sfx/novos/ui_mover'),ui_vez:arq('assets/sfx/novos/ui_vez'),whoosh:arq('assets/sfx/novos/whoosh2')};
const SOM_DESL=[0,1,2,3].map(i=>arq('assets/vila/deslize_'+i));let tDesl=0;   // raspadas de bota no gelo (amostras reais de passos, mais graves e lentas), uma a cada 0,25-0,45 s enquanto desliza
const PASSOS=[0,1,2,3].map(i=>arq('assets/vila/passo_'+i)),PASSOS_NEVE=[0,1,2,3].map(i=>arq('assets/vila/passo_neve_'+i)),PASSOS_MAD=[0,1,2,3].map(i=>arq('assets/vila/passo_madeira_'+i));const PASSOS_LAMA=[0,1,2,3].map(i=>arq('assets/vila/lama_passo_'+i));   // passo na lama do chiqueiro (CC0, rubberduck, ver CREDITOS.txt)
const naPonte=(x,y)=>(REGIAO==='floresta'&&x>425&&x<565&&y>262&&y<330)||(REGIAO==='trilha'&&x>722&&x<894&&y>340&&y<402)||(REGIAO==='garganta'&&x>588&&x<872&&y>370&&y<436)||(REGIAO==='garganta1'&&x>430&&x<670&&y>286&&y<336)||(REGIAO==='trilha1'&&x>512&&x<604&&y>258&&y<296)||(REGIAO==='trilha2'&&x>455&&x<556&&y>78&&y<130);   // tabuas da ponte: som de madeira
const som=(a,v)=>{try{const c=a.cloneNode();c.volume=clamp(v,0,1);c.play().catch(()=>{});}catch(e){}};
const MUSICAS=[REGIAO==='brasaria'?['Brasária','../musica/brasaria']:REGIAO==='cinzas'?['Trilha das Cinzas','../musica/cinzas']:REGIAO==='pico'?['Vento do Pico (sem música)','vento_pico']:REGIAO==='caverna'?['Escuridão','musica_caverna']:REGIAO==='vale'?['Sussurro da Floresta','musica_trilha']:REGIAO==='garganta'?['Catedral na Floresta','musica_garganta']:(REGIAO==='caverna1'||REGIAO==='caverna2')?['Escuridão','musica_caverna']:['trilha1','trilha2','trilha3','garganta1','garganta2','vale1','vale2','pico1','pico2'].includes(REGIAO)?['Túmulo Esquecido','musica_trilha_tumulo']:(REGIAO==='trilha1'||REGIAO==='trilha2')?['Sombra na Neve','musica_trilha_sombra']:REGIAO==='trilha'?['Sussurro da Floresta','musica_trilha']:NOVO2?['Terra da Neve','musica_vila_snowland']:['Manhã Gelada','musica_vila_2']];   // mundo novo: musica calma de ambiente (pedido do usuario 2026-11-26)   // cada regiao tem a sua musica (a trilha NAO usa a da vila)   // musica unica da vila (as outras foram removidas a pedido); o botao so liga/desliga
let musI=0;try{const v=localStorage.getItem('jux_musica_vila3');if(v!==null)musI=+v;}catch(e){}
if(NOVO2)MUSICAS.push(['Vila Nevada','musica_vila_nevada']);
// 2026-11-29 ('para essa area tem q ser essa musica'): no trecho 3 (santuario) toca sempre o Tumulo Esquecido (so nao toca se a musica estiver desligada)
// 2026-11-30 ('a musica tem que ser a mesma desde a trilha 1; so muda na luta de chefe'): trilha 1, 2, 3 e o acampamento da Garganta
// tocam sempre o Tumulo Esquecido, que continua de onde estava ao trocar de trecho (jux_mus_pos)
if(['trilha1','trilha2','trilha3','garganta1','garganta2','vale1','vale2','pico1','pico2'].includes(REGIAO)){MUSICAS.push(['Sombra na Neve','musica_trilha_sombra'],['Mistério','musica_trilha_misterio']);if(musI<MUSICAS.length)musI=0;}   // 2026-11-28 ('nao gostei da musica'): 3 de suspense para escolher no botao   // mundo novo: 2 musicas calmas para escolher no botao (2026-11-26)
// PICO (2026-11-30, 'esse trecho da pra deixar sem musica, pra se ouvir o barulho do vento'): na subida e no circulo nao toca musica
if(REGIAO==='pico1'||REGIAO==='pico2'){MUSICAS.length=0;musI=0;}
// (2026-12-07, 'a musica trava na troca de area') dentro da moldura (moldura_som.js: index.html do site / moldura.html do instalador)
// a musica do mapa e da MOLDURA: na troca de area ela nao para (vaiPara solta, a pagina nova pega a mesma de volta)
const SOM_M=(()=>{try{return window.top!==window&&window.top.JUX_SOM?window.top.JUX_SOM:null;}catch(e){return null;}})();
window.__pagId=window.__pagId||Math.random().toString(36).slice(2);
const meuMus=()=>!SOM_M||!MUS||MUS.__dono===window.__pagId;   // a musica ainda e desta pagina (outra pagina pode ter pegado na moldura)
const musArq=n=>{if(!SOM_M)return arq(n);const [b,v]=n.split('?');const a=SOM_M.pega('mus',new URL(b+ogg+(v?'?'+v:''),location.href).href,window.__pagId);return typeof volDaqui==='function'?volDaqui(a):a;};
let MUS=null;function pegaMus(){if(MUS&&meuMus())MUS.pause();MUS=musI<MUSICAS.length?musArq('assets/vila/'+MUSICAS[musI][1]):null;if(!MUS&&SOM_M)SOM_M.cala('mus');if(MUS){MUS.loop=true;MUS.volume=.42;if(MUS.__seguiu)return;
  // 2026-11-29 ('deixar a mesma musica em todo o local'): mudando de trecho com a mesma musica, ela continua de onde estava
  try{const q=JSON.parse(sessionStorage.getItem('jux_mus_pos')||'null');if(q&&q.n===MUSICAS[musI][1]&&Date.now()-q.t<8000){const ir=()=>{try{MUS.currentTime=q.p+(Date.now()-q.t)/1000;}catch(e){}};if(MUS.readyState>0)ir();else MUS.addEventListener('loadedmetadata',ir,{once:true});}}catch(e){}}}pegaMus();
addEventListener('pagehide',()=>{try{if(MUS&&!MUS.paused)sessionStorage.setItem('jux_mus_pos',JSON.stringify({n:MUSICAS[musI][1],p:MUS.currentTime,t:Date.now()}));}catch(e){}});
const BIGORNA=[0,1,2].map(i=>arq('assets/vila/bigorna_'+i)),OINC=[0,1,2,3].map(i=>arq('assets/vila/porco_'+i)),GUINCHO=arq('assets/vila/porco_guincho');
const VENTO=arq('assets/vila/vento?v=2');VENTO.loop=true;VENTO.volume=.22;

let AC=null,fogoG=null,rioG=null,pasG=null,riachoG=null,ventoG=null,uivoG=null,uivoF=null,roncoG=null;
// pardais (2026-11-26): piados curtos e revoada (sons livres, ver assets/musica/CREDITOS.txt)
const PIADOS=[0,1,2,3,4].map(i=>arq('assets/vila/piado_'+i)),REVOADA=arq('assets/vila/revoada');
// UMA pagina por vez toca: ao abrir outra pagina do jogo (vila/trilha/luta), as outras ainda vivas calam a musica na hora (nada de musica da vila na trilha)
const ID_PAG=Math.random().toString(36).slice(2);
function avisoOutraAba(){if(document.getElementById('outra_aba')||document.hidden)return;const d=document.createElement('div');d.id='outra_aba';
  d.style.cssText='position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(0,4,14,.82);color:#e8fbff;font:18px "Trebuchet MS",sans-serif;text-align:center';
  d.innerHTML='<div>O jogo foi aberto em outra aba.<br>Esta aba parou para não apagar o seu progresso.<br><br><button style="font:bold 16px Trebuchet MS;padding:8px 18px;border-radius:6px;border:2px solid #3f86b8;background:#071527;color:#e8fbff;cursor:pointer">Continuar aqui</button></div>';
  d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d);}
function calaTudo(){if(!window.__morta)setTimeout(()=>{if(window.__morta&&!document.hidden)avisoOutraAba();},1800);   // (demo) duas abas: a antiga avisa e nao salva mais (jogo.js salvaJogo)
  window.__morta=true;try{if(MUS&&meuMus())MUS.pause();VENTO.pause();}catch(e){}try{for(const v of Object.values(VOZES))v.pause();}catch(e){}try{if(musAtual)musAtual.pause();for(const v of Object.values(MUS_CINE))v.pause();}catch(e){}try{if(AC&&AC.state==='running')AC.suspend();}catch(e){}}
try{const bc=new BroadcastChannel('jux_pagina');bc.onmessage=e=>{if(e.data&&e.data!==ID_PAG)calaTudo();};bc.postMessage(ID_PAG);}catch(e){}
try{localStorage.setItem('jux_pag_viva',ID_PAG);addEventListener('storage',e=>{if(e.key==='jux_pag_viva'&&e.newValue&&e.newValue!==ID_PAG)calaTudo();});}catch(e){}
// reforco: o site que hospeda o jogo pode nao avisar as outras paginas (sem 'storage'/BroadcastChannel). Entao cada pagina confere sozinha,
// 3x por segundo, se ainda e a pagina da vez; se outra abriu depois (trilha, luta...), esta fica muda de vez.
setInterval(()=>{if(window.__morta)return;try{const v=localStorage.getItem('jux_pag_viva');if(v&&v!==ID_PAG)calaTudo();}catch(e){}},330);
// voltou para esta pagina pelo botao Voltar do navegador (pagina guardada na memoria): ela volta a ser a da vez
addEventListener('pageshow',e=>{if(e.persisted){window.__morta=false;{const d=document.getElementById('outra_aba');if(d)d.remove();}try{localStorage.setItem('jux_pag_viva',ID_PAG);}catch(_){}}});
function ligaAudio(){if(window.__morta)return;   // so depois do primeiro toque/tecla (regra dos navegadores)
  if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();
    // fogo: ruido com estalos; rio: ruido grave filtrado. O volume de cada um segue a distancia do heroi
    const ruido=(seg)=>{const b=AC.createBuffer(1,AC.sampleRate*seg,AC.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;return b;};
    const fb=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),fx=fb.getChannelData(0);
    for(let i=0;i<fx.length;i++)fx[i]=(Math.random()*2-1)*.25+(Math.random()<.0009?(Math.random()*2-1)*6:0);
    const f=AC.createBufferSource();f.buffer=fb;f.loop=true;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1800;
    fogoG=AC.createGain();fogoG.gain.value=0;fogoG.connect(acSaida(AC));
    if(NOVO2||REGIAO==='garganta1'){const el=arq('assets/vila/fogueira');el.loop=true;AC.createMediaElementSource(el).connect(fogoG);el.play().catch(()=>{});window.__fogoEl=el;}   // mundo novo: fogueira de verdade gravada (fire.wav, CC0), baixinha
    else{f.connect(fl);fl.connect(fogoG);f.start();}
    if(NOVO2&&V.passaros){pasG=AC.createGain();pasG.gain.value=0;pasG.connect(acSaida(AC));const el=arq('assets/vila/passaros_amb');el.loop=true;AC.createMediaElementSource(el).connect(pasG);el.play().catch(()=>{});window.__pasEl=el;}   // passarinhos ao fundo: so perto dos bandos que estao no chao
    if(NOVO2&&V.agua_q){riachoG=AC.createGain();riachoG.gain.value=0;riachoG.connect(acSaida(AC));const el=arq('assets/vila/riacho');el.loop=true;AC.createMediaElementSource(el).connect(riachoG);el.play().catch(()=>{});window.__riachoEl=el;}   // barulho de agua do riacho (CC0)
    // BARULHO DA VENTANIA no Pico (2026-11-30, pedido: 'coloca o barulho do vento, e um vento forte'): a gravacao do vento em loop
    // + um UIVO de ruido filtrado (passa-faixa estreito) cujo tom e volume sobem nas rajadas (VPICO.G, vida_pico.js)
    if(typeof VPICO!=='undefined'&&PICO_VENTO.includes(REGIAO)){ventoG=AC.createGain();ventoG.gain.value=0;ventoG.connect(acSaida(AC));
      // (2026-11-30: sem a gravacao assets/vila/vento: o usuario ouve ela como 'musica' (ja aconteceu em 2026-11-17). So ruido.)
      const u3=AC.createBufferSource();u3.buffer=ruido(6);u3.loop=true;const f3=AC.createBiquadFilter();f3.type='bandpass';f3.frequency.value=900;f3.Q.value=.7;const g3=AC.createGain();g3.gain.value=.35;u3.connect(f3);f3.connect(g3);g3.connect(ventoG);u3.start();
      const u=AC.createBufferSource();u.buffer=ruido(5);u.loop=true;uivoF=AC.createBiquadFilter();uivoF.type='bandpass';uivoF.frequency.value=420;uivoF.Q.value=5;
      const u2=AC.createBiquadFilter();u2.type='lowpass';u2.frequency.value=2200;uivoG=AC.createGain();uivoG.gain.value=0;
      u.connect(uivoF);uivoF.connect(u2);u2.connect(uivoG);uivoG.connect(ventoG);u.start();
      const rr=AC.createBufferSource();rr.buffer=ruido(4);rr.loop=true;const rf=AC.createBiquadFilter();rf.type='lowpass';rf.frequency.value=380;
      roncoG=AC.createGain();roncoG.gain.value=0;rr.connect(rf);rf.connect(roncoG);roncoG.connect(ventoG);rr.start();}
    const r=AC.createBufferSource();r.buffer=ruido(4);r.loop=true;const rl=AC.createBiquadFilter();rl.type='bandpass';rl.frequency.value=650;rl.Q.value=.6;
    rioG=AC.createGain();rioG.gain.value=0;r.connect(rl);rl.connect(rioG);rioG.connect(acSaida(AC));r.start();
  }catch(e){}
  if(MUS)MUS.play().catch(()=>{});   // o som de vento em loop (assets/vila/vento) foi TIRADO: era a 'musica irritante que nao para' (pedido do usuario 2026-11-19)
}
const bm=document.getElementById('musica');if(bm&&!DEV)bm.style.display='none';   // (demo) o botao de teste da musica some
const marcaMus=()=>{bm.textContent='♫ Música: '+(!MUSICAS.length?'só o vento':musI<MUSICAS.length?MUSICAS[musI][0]:'desligada')+'  ·  v'+BUILD.slice(-5);};marcaMus();
bm.onclick=e=>{e.stopPropagation();if(!MUSICAS.length)return;if(window.__morta){window.__morta=false;try{localStorage.setItem('jux_pag_viva',ID_PAG);}catch(_){}}musI=(musI+1)%(MUSICAS.length+1);try{localStorage.setItem('jux_musica_vila3',musI);}catch(_){}marcaMus();pegaMus();if(MUS&&AC)MUS.play().catch(()=>{});};

/* ---------- falas (o Jux e o cara foda, estrategista, e engracado pela confianca; a Aurora e a espada, sarcastica) */
const FALAS={
  // ---- CAPITULO 2: a VOLTA para a vila (de dia) e os preparativos do festival (ligacao aprovada 2026-11-20) ----
  fest_volta:[['✦','Invernália. Cheiro de pão e de fumaça de forja. Nunca pareceu tanto com casa.'],['Tico','JUX! BINO! VOCÊS VOLTARAM!'],
    ['Tico','E o lobo gigante? Vocês acharam? Ele era do tamanho de uma casa?'],['Jux','Maior. E agora ele mora na minha espada. É complicado.'],
    ['Tico','…ISSO É A COISA MAIS LEGAL QUE EU JÁ OUVI NA VIDA!'],['Halvard','Tico, deixa eles respirarem. …Que bom que voltaram inteiros.'],['Bino','…Inteiros.'],
    ['Tico','A Vovó tá procurando vocês! Ela tá na frente da casa dela, mandando em todo mundo!']],
  dia_vovo:[['Vovó Hilda','Hmpf. Voltaram inteiros. Ótimo.'],['Vovó Hilda','Hoje à noite é o festival da Rainha do Inverno. E eu preciso de braço forte.'],
    ['Jux','Eu tenho um braço forte e um Bino. Os dois vêm no pacote.'],
    ['Vovó Hilda','O Borin está pendurando as bandeirinhas e já caiu duas vezes. O porco roubou um pão da Ingrid. E alguém precisa carregar a lenha da fogueira.'],
    ['Bino','…Eu carrego.'],['Vovó Hilda','Hmpf. Gostei desse.'],['Vovó Hilda','Ajudem com essas três coisas e depois venham falar comigo. A noite cai rápido no inverno.']],
  dia2_vovo:[['Vovó Hilda','Prontos? Então vão se arrumar. Quando o sol cair, a praça acende.'],['Jux','Arrumar? Eu tenho um casaco. Ele É a roupa de festa.'],
    ['Vovó Hilda','Hmpf. Pelo menos tire a neve dele.']],
  dia_borin:[['Borin','FORASTEIRO! Já de volta? A Vovó tá me fazendo pendurar bandeirinha. Eu! O maior ferreiro de Invernália!'],['Jux','O maior ferreiro e o maior pendurador de bandeirinha. Dois títulos.']],
  dia_bacon:[['Sir Bacon','(mastigando alguma coisa)'],['Jux','…O que você tem aí, Sir?'],['Sir Bacon','…Oinc.']],
  dia_tico:[['Tico','Hoje à noite vai ter dança, música e fogos de gelo! O Oskar cortou lenha pra uma fogueira GIGANTE!'],['Tico','Jux, você dança?'],
    ['Jux','Eu sou um estrategista. Eu calculo a dança.'],['Tico','…Isso é um não.']],
  dia_ingrid:[['Ingrid','Aquele porco levou meu melhor pão de mel! Se você achar, devolve? Eu guardo um pedaço pra você.']],
  dia_oskar:[['Oskar','Hm.'],['Oskar','…Lenha da fogueira. Pronta.'],['Jux','Isso dá para aquecer a vila inteira.'],['Oskar','Hm. É a ideia.']],
  // ---- CAPITULO 2, PARTE A: a noite do festival (FICHA_CAP2_FESTIVAL.md) ----
  fest_chega:[['✦','O sol se esconde atrás das montanhas. Uma a uma, as lanternas de Invernália se acendem.'],['✦','É a noite do festival da Rainha do Inverno.'],
    ['Jux','Luzinhas, fogueira e cheiro de pão. Ou é festa, ou é o melhor dia da minha vida em Elyria.'],['Aurora','As duas coisas, Portador. Aproveite. Noites assim são raras.',0]],
  atq_1_fim:[['Oskar','Eu… ouvi você. Lá de dentro. Eu batia aquela tora no chão e não conseguia parar.'],['Jux','Então ouve isso também: vai para a casa da Vovó. Os outros estão lá.'],['Oskar','…Vou. E Jux… obrigado pela neve.']],
  atq_2_fim:[['Borin','Ainda bem que você bate como um ferreiro.'],['Bino','…Ele bate mais.'],['Borin','HA! Vou pra casa da Vovó. Mas amanhã eu forjo um martelo novo pra você, garoto.']],
  atq_3_fim:[['✦','A fumaça sai da Ingrid. Ela segura o braço do Jux, tremendo.'],['Ingrid','Eles foram para o altar… estão cavando embaixo da espada!'],['Aurora','O Cristal do Gelo, Portador. Está escondido debaixo do altar.',1],['Jux','Então é para lá que a gente vai.']],
  ign_calor:[['Bino','…Calor. Lá em cima.'],['Jux','A neve da escada está derretendo. Isso não é a Vovó fazendo sopa.']],
  ign_vence:[['✦','O Ignarok desaba dentro da fenda. O magma esfria e vira pedra preta.'],['Jux','…Ninguém derrete nada hoje. Eu avisei.'],['Aurora','O Cristal ainda está lá embaixo, Portador. Mas sinto ele… rachado.',1]],
  manha_chega:[['✦','A neve caiu a noite toda. Cobriu o fogo, as cinzas e as pegadas.'],['Aurora','A dor é o preço de quem se importa, Portador. A Ordem não entende isso. É por isso que vai perder.',1],
    ['Bino','…Ele me deu comida. Sem perguntar.'],['Jux','Eu sei, Bino.'],['✦','A Vovó Hilda espera na praça.']],
  manha_borin:[['Borin','Eu fiz aquele machado pra ele, sabe. Vinte anos atrás.'],['Borin','…Ainda está afiado.']],
  manha_ingrid:[['Ingrid','Eu fiz a sopa que ele gostava. Ninguém comeu.'],['Ingrid','…Leva um pouco, Jux. Pra estrada.']],
  manha_oskar:[['Oskar','O tambor não toca hoje. Amanhã, talvez.'],['Oskar','Ele ia querer que tocasse.']],
  manha_bacon:[['✦','O Sir Bacon está deitado na neve, com o laço azul da festa ainda no pescoço.'],['Sir Bacon','…oinc.']],
  manha_tico:[['Tico','…'],['✦','O Tico não quer falar agora. Ele segura a lanterna com força.']],
  manha_memorial:[['✦','A pedra do Halvard. O machado cravado em cima, a capa vermelha dobrada, as lanternas acesas.'],['Jux','…Eu cuido dele. Prometi.']],
  manha_tico_altar:[['✦','O Tico está sentado sozinho no alto do altar, olhando a rachadura azul.'],['Tico','Eu fiquei com raiva de você. Porque você é forte e não conseguiu…'],
    ['Tico','Mas o papai disse pra você cuidar de mim. Então eu também vou cuidar de você.'],['Tico','Leva a lanterna do papai. Ela ilumina a neve à noite. Pra você não se perder.'],
    ['Jux','Eu volto pra devolver. Prometo. E aí você me ensina a caçar.'],['✦','Você recebeu a Lanterna do Halvard.']],
  // 5E-2 (mundo novo): a manha seguinte nos bairros. Oskar com a TORA (no mundo novo ele racha lenha; nao tem tambor)
  manha2_chega:[['✦','A neve caiu a noite toda. Cobriu o fogo, as cinzas e as pegadas.'],['✦','No lugar da fogueira, a vila ergueu uma pedra para o Halvard.'],
    ['Aurora','A dor é o preço de quem se importa, Portador. A Ordem não entende isso. É por isso que vai perder.',1],
    ['Bino','…Ele me deu comida. Sem perguntar.'],['Jux','Eu sei, Bino.']],
  manha2_memorial:[['✦','A pedra do Halvard. O machado dele encostado, a capa vermelha por cima, velas e flores de inverno em volta.'],['Jux','…Eu cuido dele. Prometi.'],['Bino','…']],
  manha2_oskar:[['Oskar','Rachei lenha a noite toda. Não consegui parar.'],['Oskar','Essa tora aqui era pra fogueira do festival.'],['Oskar','…Vai ficar do lado da pedra dele. Ele ia gostar.']],
  manha2_borin:[['Borin','Eu fiz aquele machado pra ele, sabe. Vinte anos atrás.'],['Borin','…Ainda está afiado.'],['Borin','A forja ficou fria a noite toda. Hoje eu não consigo bater ferro, garoto.']],
  manha2_ingrid:[['Ingrid','Eu fiz a sopa que ele gostava. Ninguém comeu.'],['Ingrid','…Toma um pouco, Jux. Você e o Bino. Ele ia brigar comigo se vocês saíssem com fome.']],
  manha2_tico:[['Tico','…'],['✦','O Tico não quer falar agora. Ele segura a lanterna do pai com força.']],
  manha_tico_altar2:[['Tico','Eu vou ficar aqui mais um pouco. Daqui dá pra ver o portão.'],['Tico','…Cuida bem da lanterna, tá?']],
  manha_vovo_partida2:[['Vovó Hilda','Hmpf. Ainda aqui? O sul não vai vir até você, forasteiro.'],['Vovó Hilda','Vá até o portão. A vila inteira quer se despedir.']],
  manha_vovo_adeus2:[['Vovó Hilda','Hmpf. O que faz aqui, forasteiro? A vila inteira está na pedra do Halvard.'],['Vovó Hilda','Vá na frente. Eu já desço.']],
  manha2_vovo:[['Vovó Hilda','Hmpf. Não precisa dizer nada, forasteiro. Eu sei.'],['Vovó Hilda','Hoje a vila fica quieta. Amanhã a gente volta a viver. É assim que se faz aqui.']],
  manha2_guarda:[['Guarda','Fiquei aqui a noite toda. Ninguém mais passa por esse portão hoje.'],['Guarda','…O Halvard sempre me trazia carne seca na ronda. Sem eu pedir.']],
  manha2_fazendeiro:[['Fazendeiro','Os bichos nem comeram hoje. Parece que eles sabem.'],['Fazendeiro','O Halvard me ajudou a levantar esse celeiro. Com as próprias mãos.']],
  manha2_miudezas:[['✦','A barraca das miudezas está fechada hoje. Ninguém tem cabeça para vender nada.']],
  manha2_verdureiro:[['Verdureiro','Ele comprava repolho pro Tico e dizia que era pra ele. Todo mundo sabia que não era.']],
  manha2_padeiro_f:[['Padeiro','Fiz o pão de mel. O preferido dele. …Leva um, pra estrada.']],
  manha_portao_cedo:[['Jux','Ainda não. Tem coisa pra resolver aqui antes.']],
  manha_vovo_espera:[['Vovó Hilda','Hmpf. Vá ver o menino, forasteiro. Ele subiu pro altar e não quer descer.']],
  manha_vovo_fim:[['Vovó Hilda','O portão está aberto. E a minha porta também, quando voltarem.']],
  atq_fala_vovo:[['Vovó Hilda','Entra, forasteiro, rápido! A gente está escondido aqui dentro.'],['Vovó Hilda','Leva remédio. E volta inteiro, que eu não tenho tempo de te remendar duas vezes.']],
  atq_fala_borin:[['Borin','Garoto! Ainda sinto o braço tremendo… mas a forja tá quente.'],['Borin','Pega o que precisar. Hoje é de graça! …Não, mentira. Mas é com desconto de herói.']],
  atq_fala_ingrid:[['Ingrid','Leva pão, Jux. De barriga vazia ninguém salva vila nenhuma.']],
  atq_fala_oskar:[['Oskar','…Obrigado.'],['Oskar','Vai. A lenha espera você terminar.']],
  atq_portao:[['Jux','Não vou sair daqui com a vila assim.'],['Bino','…Ninguém sai.']],
  atq_comeca:[['Aurora','As Sombras ainda estão lá dentro, Portador. Derrube sem quebrar.',1],['Jux','Derrubar sem quebrar. Tipo a minha vida amorosa.'],['Bino','…Foco.']],
  atq_1:[['✦','Na praça, a Sombra do Oskar ergue uma tora feita de sombra. Dois acólitos apontam os cajados para você.'],['Oskar','Jux… a tora… eu não sinto as mãos…'],['Jux','Aguenta, Oskar. Eu vou te tirar daí.']],
  atq_2:[['✦','Na forja, a Sombra do Borin ergue o martelo. Um acólito sussurra atrás dela.'],['Borin','Garoto… sai daqui… eu não mando mais no meu braço!'],['Bino','…Eu seguro.']],
  atq_3:[['✦',NOVO2?'Na frente do casarão, a Sombra da Ingrid chora. Dois acólitos guardam a porta.':'Na escada do altar, a Sombra da Ingrid chora. Dois acólitos guardam a subida.'],['Ingrid','Jux… me desculpa…'],['Jux','Não pede desculpa. Quem vai pedir são eles.']],
  fest_vovo:[['Vovó Hilda','Hmpf. Chegou o herói. Tire a neve das botas, que hoje a praça está limpa.'],['Jux','Vovó, a senhora está… sorrindo?'],
    ['Vovó Hilda','É o festival. Uma noite por ano eu sorrio. Não se acostume.'],['Vovó Hilda','Quando todos estiverem aqui, eu faço o brinde à Rainha do Inverno. Fale com o povo antes. Eles gostam de você, forasteiro sem sombra.'],['Vovó Hilda','E então? Faço o brinde agora?']],
  fest_borin:[['Borin','FORASTEIRO! Um brinde! À espada que eu nunca consegui puxar!'],['Jux','À espada que escolheu o cara mais bonito da vila.'],
    ['Borin','HA! …Sabe, eu chorei quando ela voou para a sua mão. Hoje eu choro de novo. De alegria. Ou do hidromel.'],['Bino','…Os dois.'],['✦','Vocês brindaram. O Borin deu um abraço que estalou três costelas. Das boas.']],
  fest_tico:[['Tico','JUX! Meu pai voltou e hoje tem festival! É o melhor dia do MUNDO!'],['Halvard','Ele não para quieto desde o pôr do sol. Obrigado, Jux. De novo.'],
    ['Tico','Vem dançar perto da fogueira! O Bino também!'],['Bino','…Eu não danço.'],['Tico','TODO MUNDO dança no festival!'],
    ['✦','O Bino dança. É como ver uma montanha tentando ser uma folha. O Tico ri até cair na neve.'],['Jux','Bino. Isso foi… lindo. Eu nunca vou esquecer.'],['Bino','…Ninguém viu nada.']],
  fest_ingrid:[['Ingrid','Ensopado do festival! Hoje é de graça para quem trouxe o Halvard de volta!'],['Jux','Eu sabia que heroísmo um dia ia pagar o jantar.'],
    ['✦','Você ganhou um Ensopado do Festival: bônus de comida nas próximas lutas.']],
  fest_oskar:[['Oskar','Hm.'],['Jux','Festa boa, hein, Oskar?'],['Oskar','…Cortei a lenha da fogueira inteira.'],['Jux','Então a festa é sua.'],['Oskar','Hm. (sorriso)']],
  fest_capitao:[['Capitão','Lanternas, música e ninguém vigiando as barracas. Noite perigosa para um ex-pirata.'],['Jux','Ex.'],['Capitão','EX. Comércio Honesto. Quase sempre.']],
  // ---- 5B RONDA DO FESTIVAL (bairros, de noite): a Vovo explica e as dicas de cada tarefa ----
  fest_ronda:[['Vovó Hilda','Hmpf. Está escuro e você está parado. Festival não é para ficar parado, forasteiro.'],
    ['Vovó Hilda','Antes do brinde à Rainha do Inverno, a vila inteira tem que estar pronta. Cada canto. Cada um.'],
    ['Vovó Hilda','A Ingrid precisa de frutinhas-de-neve da floresta para o ensopado. O Borin está fazendo a minha caneca do brinde. E o Sir Bacon precisa do laço azul.'],
    ['Vovó Hilda','O guarda não sai do portão nem hoje: leve comida para ele. E alguém tem que acender a lanterna da Rainha lá no altar.'],
    ['Vovó Hilda','E o Tico quer dançar na fogueira. Ninguém escapa da dança do Tico.'],['Bino','…Eu escapo.'],
    ['Vovó Hilda','Ninguém, grandão. Eu espero vocês na fogueira da praça.']],
  fest2_ingrid:[['Ingrid','O ensopado do festival está quase pronto… mas falta o principal: as frutinhas-de-neve!'],['Ingrid','Elas só crescem nos arbustos da floresta, depois do portão. Traz um punhado pra mim, Jux?']],
  fest2_borin:[['Borin','FORASTEIRO! Hoje é festa!'],['Borin','Tô terminando a caneca do brinde da Vovó. Ferro e madeira de pinheiro. Coisa fina!'],['Jux','E para mim, nada?'],['Borin','Pra você tem hidromel. E um abraço. Depois.']],
  fest2_bacon:[['Sir Bacon','Oinc!'],['Jux','Sir Bacon, a vila inteira de festa e você sem gravata.'],['Aurora','A Vovó Hilda quer o laço azul nele, Portador. Boa sorte.',0]],
  fest2_guarda:[['Guarda','Música, fogueira, ensopado… e eu aqui, de guarda. Nem na festa o portão fica sozinho.'],['Guarda','Se alguém me trouxesse um pouco de ensopado… eu não ia reclamar.']],
  fest2_tico:[['Tico','JUX! Meu pai voltou e hoje tem festival! É o melhor dia do MUNDO!'],['Tico','Depois vem dançar comigo na fogueira! E traz o Bino!'],['Bino','…Eu não danço.'],['Tico','TODO MUNDO dança no festival!']],
  fest2_halvard:[['Halvard','O Tico não para quieto desde o pôr do sol. Obrigado, Jux. De novo.'],['Halvard','Vá aproveitar a festa. Hoje a vila é sua também.']],
  fest_bacon:[['Sir Bacon','Oinc!'],['Jux','Sir Bacon de laço azul. Elegante. A noite é sua.'],['Sir Bacon','OINC.'],['Aurora','Esse porco me olha como se soubesse de alguma coisa.',0]],
  floco:[['Sr. Floco','Oi. Eu sou o Sr. Floco. Antes eu era maior.', 3],['Jux','Você ficou bem simpático assim.'],['Sr. Floco','O gelo daqui é o melhor de todos. Dica: se você correr e soltar, ele te leva sozinho.', 3],['Jux','Eu sei. Eu já testei. Várias vezes. Com certo prejuízo de dignidade.'],['Sr. Floco','Pode patinar. Só não pise na cenoura.', 1]],
  inicio:[['Jux','…'],['Jux','Tá bom. Vamos ver o que tem por aqui.'],['Sir Bacon','Oinc.']],
  pulo:[['Jux','Estrategista não procura porteira. Estrategista pula.']],
  fogueira:[['Jux','Fogo, neve e uma vila inteira esperando o festival. Se isso é o tutorial, o orçamento foi alto.'],['Jux','Anotado: ponto de descanso. Todo estrategista sabe onde fica a fogueira antes de saber onde fica o inimigo.']],
  arvore:[['Jux','Uma árvore com mais lanternas que a minha árvore de Natal. Respeito.'],['Aurora','Essas lanternas são para a Rainha do Inverno, Portador. Tenha modos.'],['Jux','Eu sempre tenho modos. Só escolho quando usar.']],
  barraca_comida:[['Vendedora','Ensopado de raiz-de-neve! Esquenta até a alma!'],['Jux','Sem moeda, sem ensopado. A economia desse mundo me venceu na primeira rodada.'],['Jux','Primeira e última.']],
  barraca_bebida:[['Jux','Hidromel quente.'],['Jux','Volto aqui depois de salvar o mundo. É uma promessa, não uma ameaça.']],
  ferraria:[['Jux','A forja do Borin. Vinte anos tentando tirar uma espada de um altar…'],['Jux','…e as brasas dele são mais organizadas que a minha vida inteira.']],
  ingrid:[['Ingrid','Pão de centeio, pão de mel, pão de batata... e pão de ontem, que serve de arma.'],['Jux','Quanto custa o de ontem?'],['Ingrid','Pra você? Um sorriso. Pro Borin? Uma lágrima. Ele sempre chora quando come.'],['Jux','Negócio fechado.']],
  halvard:[['Halvard','O Tico não me solta nem para dormir. Eu não reclamo.',1],['Jux','Reclamar é para quem não tem filho. Li isso em algum lugar.'],
    ['Halvard','As correntes tinham um sol negro gravado, forasteiro. Eles riam quando o lobo chorava.',0],['Halvard','Se um dia você precisar de um caçador, eu devo a minha vida a você.',2]],
  oskar:[['Oskar','Hm.'],['Jux','Bela lenha.'],['Oskar','Hm.'],['Jux','Muito... cilíndrica.'],['Oskar','...Você é estranho. Gostei.']],
  borin:[['Borin','HA! Um forasteiro! Veio ver o maior ferreiro de Invernália?'],['Jux','Vim ver se o fogo esquenta. Está nevando dentro da minha alma.'],['Borin','...Isso foi bonito.'],['Borin','*funga*'],['Jux','Você vai chorar?'],['Borin','NÃO! É fuligem no olho!']],
  tico:[['Tico','É VOCÊ! O cara que caiu do céu no chiqueiro!'],['Jux','Tecnicamente eu caí no Sir Bacon. Ele amorteceu.'],['Tico','Você é um deus? Um deus de verdade?'],['Jux','Sou estrategista. Deuses não sabem fazer planilha.'],['Tico','O QUE É PLANILHA?!'],['Jux','Uma magia antiga e terrível. Não pergunte mais.']],
  guarda:[['Guarda','Alto lá. O portão fica fechado: ordem do conselho.'],['Jux','E se eu pedir com educação?'],['Guarda','Continua fechado. Mas eu agradeço a educação.'],['Guarda','Lá fora só tem lobo, neve e coisa pior. Fica aqui dentro, forasteiro.']],
  guarda_espada:[['Guarda','Essa espada... é a do altar?! Ninguém tirava aquilo de lá há mil anos.'],['Jux','Ela só precisava de alguém que perguntasse com jeito.'],['Guarda','Mesmo assim, o portão continua fechado. Fala com a Vovó Hilda: aqui ninguém sai sem a palavra dela.']],
  guarda_missao:[['Guarda','A Vovó Hilda mandou deixar você passar, forasteiro.'],['Guarda','Volta inteiro. A vila já perdeu gente demais pros lobos.']],
  fazendeiro:[['Fazendeiro','Ô, rapaz! Você é o que caiu no chiqueiro, né? O Sir Bacon não dormiu a noite toda.'],['Jux','Nem eu. Foi um pouso difícil para os dois.'],['Fazendeiro','Ele gostou de você. Porco não mente.'],['Sir Bacon','Oinc.']],
  bino2:[['Bino','...'],['Jux','E aí, grandão. Vai ficar me encarando ou vai dizer oi?'],['Bino','Oi.'],['Jux','Já é um começo. Você fala pouco, né?'],['Bino','Falo o que precisa.'],['Jux','Então fala uma coisa: por que você fica me olhando?'],['Bino','Quem não tem sombra... precisa de alguém de olho.']],
  bacon:[['Sir Bacon','Oinc.'],['Jux','Sir Bacon. Testemunha oficial do meu respawn. Nós temos uma história.'],['Sir Bacon','OINC.'],['Jux','Concordo. Ninguém precisa saber.']],
  vovo:[['Vovó Hilda','Hmpf. O forasteiro sem sombra. Caiu do céu no chiqueiro, foi?'],['Jux','Pouso estratégico. O Sir Bacon amorteceu.'],['Vovó Hilda','Um homem sem sombra só pode ser duas coisas: amaldiçoado ou escolhido.'],['Jux','E qual das duas ganha chá?'],['Vovó Hilda','...As duas. Mas o amaldiçoado lava a xícara.'],['Vovó Hilda','Suba até o altar, lá no alto. A espada vai dizer o que você é.']],
  altar:[['Aurora','Mil anos aqui em cima, e o primeiro que me entende chega por um chiqueiro.'],['Jux','Toda lenda começa humilde, Aurora.'],['Jux','A minha só começou mais cheirosa.']],
  // primeira vez no altar, ainda sem espada: ela escolhe o Jux
  altar_escolha:[['Jux','Runas apagadas. Gelo que não derrete há mil anos. Todo mundo tentou na força…'],['Jux','…então não é um teste de força. É uma pergunta.'],['Jux','Eu não vim te tirar daí. Vim te perguntar se quer lutar comigo.']],
  altar_ganha:[['???','…Finalmente.'],['Aurora','Mil anos esperando, e quem me responde é um forasteiro sem sombra.'],['Aurora','Serve. Me chame de Aurora, Portador.'],['Jux','Prazer, Aurora. Primeira regra da parceria: eu faço o plano, você faz o estrago.']],
  portao:[['Jux','A saída da vila.'],['Jux','Ainda não. Herói que sai da primeira vila sem falar com todo mundo perde o melhor loot.']],
  capitao:[['Capitão','Capitão Dente-de-Ferro, Comércio Honesto. Nunca mais roubei. (Quase.)', 0],['Jux','O nabo vai bem?'],['Capitão','Está crescendo torto. Mas é MEU nabo torto.', 1],['Capitão','O bando voltou, sabia? Só que agora eles vendem poção. Ninguém mais passa fome.', 0]],
  saida_garganta:[['Jux','Uma trilha estreita ao lado do cristal, descendo entre paredões de rocha.'],['Bino','…Cheiro de lobo. Muito.'],['Aurora','A Garganta Gelada, Portador. O caminho até a caverna passa por ela.']],
  entrada_trilha:[['Jux','De volta à trilha. O santuário fica logo ali.']],
  caverna_fechada:[['Jux','A entrada daqui está tomada por gelo e pedra. Nem a Aurora corta isso.'],['Aurora','O caminho é pela Garganta, Portador. Ao lado do cristal.']],
  entrada_vale:[['Jux','Uma trilha subindo na névoa, ao lado da torre. Marcas de garra nas pedras dos dois lados.'],['Bino','…Muitos lobos lá em cima.'],['Aurora','O Vale dos Lobos, Portador. Lugar bom para ficar mais forte. E ruim para ficar parado.']],
  saida_vale:[['Jux','De volta para a Garganta.']],
  vale_chega:[['Jux','Um vale aberto, uma toca enorme no meio e ossos para todo lado.'],['Aurora','Território dos lobos, Portador. Eles vêm em bando aqui, e vêm rápido.'],['Jux','Ótimo. Eu precisava mesmo de um lugar para treinar.'],['Bino','…Fica perto de mim.']],
  garganta_chega:[['Jux','A Garganta Gelada. Paredões de rocha, névoa baixa e marcas de garra na pedra.'],['Aurora','Um acampamento de caçador, um rio congelado e… o sol negro riscado no chão, Portador.'],['Jux','A Ordem passou por aqui. E o lobo ainda está atrás daqueles dentes de gelo, lá no fundo.']],
  saida_vila:[['Jux','De volta para Invernália. A Vovó deve estar com chá pronto.'],['Jux','Ou com uma bronca pronta. Geralmente as duas.']],
  prova_pegadas:[['Jux','Pegadas. Do tamanho de uma panela. E a neve em volta ainda brilha.'],['Aurora','Não são do Skoll, Portador. São de alguém bem maior… que veio buscá-lo. E há uma memória nelas.'],
    ['Jux','Uma memória de quê? Eu estava torcendo para ser de um coelho.'],['Aurora','De um caçador antigo. Um Eco. As pegadas atravessam o Vale dos Lobos e sobem até o Pico do Uivo.'],
    ['Aurora','Mas ele não se entrega a quem não prova valor. Sinto um poder enorme lá: abaixo do nível 12, você não tem chance.'],['✦','Nova missão: A prova do lobo.']],
  prova_fenrir:[['Jux','Um círculo de pedras com lobos gravados, um crânio do tamanho de uma casa e a sensação de estar sendo observado por algo que come estrategistas.'],['Aurora','Ele está aqui. Mostre que é digno, Portador.'],
    ['Aurora','Nível recomendado: 12. Se estiver fraco, treine, melhore o equipamento e volte. Ele espera.']],
  pico_cedo:[['✦','Uma trilha estreita sobe a montanha, coberta de neve funda. O vento lá em cima uiva.'],['Aurora','Ainda não, Portador. Nada nos chama para lá… por enquanto.']],
  entrada_pico:[['Jux','As pegadas sobem por aqui. Bem por aqui, onde a trilha some na neve.'],['Aurora','O Pico do Uivo. Dizem que lá em cima a lua fica mais perto.'],['Jux','E o vento, pelo barulho, fica mais perto ainda.']],
  saida_pico:[['Jux','Descendo. Devagar, que o vento quer me levar junto.']],
  pico_chega:[['✦','O vento bate de frente. A neve corre de lado, rente ao chão.'],['Jux','Que ventania! Meu cabelo vai chegar no Vale antes de mim.'],['Aurora','Lá no alto, Portador: um círculo de pedras antigas. As pegadas terminam nele.']],
  mirante_pico:[['✦','Lá embaixo, o Vale dos Lobos inteiro: os pinheiros pequenos, a névoa, o rio fino brilhando sob a lua.'],['Jux','Daqui dá para ver a Garganta. E, se eu forçar a vista, a chaminé da Vovó.'],['Aurora','Daqui também se vê quem sobe, Portador. Ele sempre soube que você vinha.']],
  circulo_pico:[['✦','O círculo de pedras está em silêncio. As runas de lobo brilham fraco, e o vento parece contornar o círculo.'],['Aurora','Um lugar antigo. Ele dormiu aqui por muito tempo.']],
  ordem_ve:[['Jux','Sol negro com um olho no meio. Esse desenho tá me seguindo desde que eu cheguei. Alguém me explica?'],['Aurora','Segure firme a lâmina, Portador. Eu vou te mostrar.',1]],
  ordem_depois:[['Jux','…E eu não tenho sombra.'],['Aurora','Por isso vão te querer, Portador. Você é o único que eles não conseguem esvaziar.',1],
    ['Jux','Imune ao golpe principal do vilão. Isso nunca dá errado nas histórias.'],['Bino','…Eu fico na frente.'],
    ['Jux','Primeiro a gente acha o Halvard. Depois a gente apaga essa Ordem.'],['✦','Diário: A Ordem do Eclipse (menu → Missões).']],
  garganta_chega_cedo:[['Jux','A Garganta Gelada. Paredões de rocha, névoa baixa e marcas de garra na pedra.'],['Aurora','Um acampamento de caçador, um rio congelado e… o sol negro riscado no chão, Portador.'],['Jux','Alguém que gosta de sol negro passou por aqui. E o lobo ainda está atrás daqueles dentes de gelo, lá no fundo.']],
  portao_fechado:[['Jux','Lá fora tem lobo de olho roxo e gente sumindo.'],['Aurora','Antes de sair, Portador, escute a vila. Alguém aqui precisa de você.',1],['✦','Fale com a Vovó Hilda (! em cima da cabeça).']],
  garganta_fechada:[['Aurora','Ainda não, Portador. O que está acontecendo aqui na trilha ainda não acabou.',1],['Jux','Lobos de olho roxo, um acampamento abandonado e um santuário apagando. Tá, entendi o recado.']],
  vovo_depois:[['Vovó Hilda','Hmpf. Ainda vivo, forasteiro sem sombra.'],['Jux','Vivo e com uma espada que fala. Subi de nível.'],['Vovó Hilda','Coma alguma coisa. E não morra perto da minha casa.']],
  borin_espada:[['Borin','HA! O forasteiro que tirou a Aurora do altar! Vinte anos eu puxei aquilo…'],['Jux','Você puxou. Eu perguntei.'],['Borin','…Isso não faz sentido nenhum.'],['Borin','*funga*'],['Jux','Fuligem no olho de novo?'],['Borin','É! Fuligem! Compra alguma coisa e some daqui!']],
  borin_resgate:[['Borin','O HALVARD VOLTOU! Eu chorei tanto que apaguei a forja, sabia?'],['Jux','A Vovó me contou. Duas vezes.'],['Borin','Pra você, forasteiro, a forja acende quando quiser. E o preço… quase justo.'],['Jux','Quase justo já é um avanço histórico.']],
  tico_espada:[['Tico','VOCÊ PEGOU A ESPADA! Eu sabia! Eu SABIA!'],['Jux','Ela que me pegou. Eu só fiz a pergunta certa.'],['Tico','Me ensina a pergunta?'],['Jux','Primeiro você aprende a planilha.'],['Tico','A MAGIA ANTIGA E TERRÍVEL?!']],
  tico_resgate:[['Tico','Moço do céu! Meu pai voltou! Ele disse que você lutou com um lobo do tamanho de uma casa!'],['Jux','Do tamanho de uma casa pequena. Uma casinha.'],['Tico','Quando eu crescer, eu vou ser estrategista igual você.'],['Jux','Então começa hoje: arruma o quarto em três turnos.'],['Tico','…Isso é muito difícil.']],
  derrota_chefe:[['Aurora','Recue, Portador. Respire. Ele ainda está ali.',1],['Jux','Primeira tentativa foi reconhecimento de terreno. Agora eu sei o padrão.'],['✦','HP e MP recuperados. Fale com ele de novo quando estiver pronto.']],
  prova_depois:[['Aurora','Sábio. Volte quando estiver pronto, Portador.'],['Fenrir','…Eu espero.']],
  prova_vence:[['Jux','…Eu ganhei? De um lobo do tamanho de um cavalo?'],['Fenrir','Você luta como quem protege alguém.'],['Fenrir','Mil caçadas, e poucos me fizeram recuar.'],
    ['Fenrir','Sua lâmina é de gelo, como a minha. A minha lealdade é sua, Portador.'],['Aurora','O Eco da Lâmina. O Fenrir caçava ao lado dos heróis antigos. Agora caça ao seu lado.'],
    ['Jux','Bem-vindo à equipe. O salário é em gil e elogios.'],['✦','O Fenrir agora é seu Eco, já equipado! (menu → Ecos)']],
  caverna:[['Jux','Uma caverna de gelo com dentes. Literalmente com dentes.'],['Aurora','Há algo vivo lá dentro, Portador. Algo grande, e muito triste.'],['Aurora','Eu recomendo o nível 7 antes de entrar. Explore a trilha e a Garganta, junte equipamento e volte.'],
    ['Jux','Triste? Eu estava esperando "faminto".'],['Aurora','Também. Mas o triste é pior.'],['✦','Nível recomendado: 7 para entrar, 10 para o que espera no fundo. Se estiver fraco, treine e melhore o equipamento.']],
  acamp_pista:[['Jux','Acampamento goblin. E o dono saiu correndo e deixou o jantar. Literalmente: tem pão pela metade.'],['Goblin','(de longe) NÃO VOLTA AQUI! Tem um olho lá embaixo!'],
    ['Jux','Um mapa rasgado, com um sol negro e um olho no meio. Eles não estavam fugindo de mim.'],['Aurora','Estavam fugindo de quem desenha isso.'],['✦','Pista: o mapa rasgado do sol negro.']],
  acolito_aparece:[['Jux','O cristal do santuário está apagando. E tem alguém de capuz preto bebendo a luz dele.'],['Bino','…Frio. Não é de neve.'],['Jux','Isso foi poesia? Vindo de você?'],['Bino','Não.'],
    ['Acólito','…O Arauto manda lembranças, Portador sem sombra.'],['Bino','…Ele sabe quem você é.'],['Jux','Capuz preto, símbolo de olho, fala misteriosa. Você é o inimigo mais previsível do mundo. Parabéns.'],
    ['Aurora','Cuidado. Ele não sente medo. Isso o torna perigoso, não forte.'],['Bino','Eu fico na frente.'],['Jux','Você sempre fica na frente. Eu só preciso ficar atrás com estilo.'],['✦','O Acólito do Eclipse ergue o cajado!']],
  acolito_vence:[['Jux','Ele não gritou. Nem caiu. Ele esvaziou.'],['Bino','…Não tinha ninguém lá dentro.'],['Aurora','Só o manto ficou. Quem estava ali dentro já tinha ido embora faz tempo.'],['Jux','Isso foi pior do que gritar.'],
    ['Aurora','O cristal ainda brilha, fraco. A Ordem tirava a luz dele para alimentar algo preso na caverna.'],['Jux','Caverna. Lobo triste. Agora faz sentido.'],['Bino','O Halvard. Vamos.'],['✦','Pista: o que a Ordem prendeu está na caverna, ao sul.']],
  caverna_entra:[['Jux','Uma caverna de gelo com dentes. Literalmente com dentes.'],['Aurora','Há algo vivo lá no fundo, Portador. Algo grande, e muito triste.'],['Aurora','Lá dentro não há luz nenhuma. Eu recomendo o nível 10 antes de ir até o fim.'],['Jux','Triste? Eu estava esperando "faminto".'],['Aurora','Também. Mas o triste é pior.']],
  saida_caverna:[['Jux','De volta para a Garganta. Ar fresco. Relativamente.']],
  caverna_chega:[['Jux','Escuro. Bem escuro. Não dá para ver nem a minha mão.'],['Aurora','Enquanto eu estiver na sua mão, Portador, você nunca vai ficar no escuro.',1],['✦','A lâmina da Aurora Gélida fica incandescente e ilumina o caminho.'],['Bino','…Correntes. Muitas.'],['Jux','E garras na parede. Fiquem perto da luz.']],
  tunel_garras:[['✦','Um túnel baixo. Correntes grossas presas em argolas de ferro, e na rocha, quatro riscos fundos de garra, ainda brilhando de gelo.'],['Jux','Essas garras são do tamanho do meu braço. Do braço do Bino.'],['Aurora','Ele tentou cavar para fora, Portador. Muitas vezes. A Ordem só puxou as correntes mais curtas.',1],['Jux','…Agora fiquei com pena de um lobo gigante. Que dia.']],
  camara_ve:[['✦','Uma câmara redonda. Um feixe de luar cai do teto sobre runas roxas. Quatro estacas de ferro. E, no meio, correntes esticadas até algo enorme.'],['Aurora','É ele, Portador. O Skoll. Preso pela Ordem.'],['Jux','Lobo gigante acorrentado no escuro. Ótimo. Exatamente o que eu queria hoje.'],['✦','Nível recomendado: 10. Se estiver fraco, explore a caverna, treine e volte.']],
  caverna_depois:[['Aurora','Sábio. A caverna não vai a lugar nenhum.'],['Jux','Só os dentes dela. Esses ficam.']],
  caverna_livre:[['Jux','Vazia. As correntes quebradas no chão e nenhuma pegada de volta.'],['Aurora','Ele está livre, Portador. O que você fez aqui vai importar.']],
  skoll_vence:[['Jux','Ele não estava bravo. Estava acorrentado.'],['Aurora','A marca do Eclipse se partiu. Por um instante, ele voltou a ser quem era.'],
    ['Skoll','…A matilha ainda precisa de você. E meu pai também.'],['Jux','Pai? Que pai? Aurora, o lobo falou em enigma de novo.'],
    ['Aurora','Depois. Olhe, Portador: ali, no fundo da caverna, entre as pedras. Um gorro de pele de lobo, rasgado.'],['Jux','…Aurora. Isso é do Halvard.'],
    ['✦','Preso por uma corrente com o selo do Eclipse, um caçador de capuz de pele está caído na neve. Ainda respira.'],
    ['Halvard','…mil sóis negros… tinha um lobo… ele chorava…',3],['Jux','Calma. Ninguém aqui vai te prender de novo. Quebrei as correntes.'],
    ['Halvard','Eu tentei soltá-lo… eles me pegaram… faz quantos dias?',0],['Jux','Três. O Tico não para de te esperar. Ele me chama de deus, mas só porque ainda não te viu voltar.'],
    ['Halvard','Meu menino…',3],['Aurora','A Ordem o mantinha vivo para ouvir o lobo. Isso ainda não acabou, Portador.',],
    ['Halvard','Obrigado, forasteiro. Eu devo a vida a você… e ao lobo.',1],['Jux','O lobo aceita agradecimento em carne. Eu aceito um abraço do Tico.'],
    ['✦','A caverna está livre. Lá fora, na boca da caverna, pegadas enormes brilham na neve.']],
  santuario:[['Aurora','Um cristal antigo… ele me reconhece.'],['✦','O cristal pulsa e o frio fica em silêncio. Aqui os monstros não chegam.'],['✦','Jogo salvo.']],
  acampamento:[['Jux','Acampamento goblin. Pão roubado, fogueira apagada e zero organização.'],['Jux','Se eu fosse goblin, pelo menos teria uma planilha de saque.']],
  gelo:[['Jux','…Gelo. Liso. Perfeito.'],['Jux','Mil anos de histórias heroicas e ninguém nunca perguntou: e se o herói patinasse?'],
    ['Aurora','Portador. Há lobos de olhos roxos lá fora e você está se divertindo num lago.'],['Jux','Estou fazendo reconhecimento de terreno. Do tipo que dá piruetas.'],
    ['Aurora','…Eu vou fingir que não te conheço.'],['Jux','Pose heroica agora. Alguém anota isso para a lenda.']],
  trilha_chega:[['Jux','A Trilha dos Pinheiros. Neve, silêncio e alguma coisa me olhando do mato.'],['Aurora','Lobos, Portador. E goblins. E… uma bola de neve com raiva.'],['Jux','Encontros aleatórios. Finalmente um RPG de respeito.']],
  portao_sai:[['Jux','A estrada para fora de Invernália. Com a Aurora nas costas, agora sim.'],['Aurora','Se você morrer no primeiro lobo, eu volto pro altar.']],
  derrota_trilha:[['Vovó Hilda','Achei você caído na trilha, forasteiro. Meio enterrado na neve, com os lobos rondando.'],['Vovó Hilda','Puxei de volta pelo casaco até aqui. Pesado, hein.'],['Jux','Recuo estratégico.'],['Vovó Hilda','Recuo de bunda na neve, isso sim. Toma essa sopa e vá se equipar direito.']],
  derrota:[['Vovó Hilda','Te acharam desmaiado lá fora, forasteiro. Arrastaram até aqui.'],['Jux','Recuo estratégico.'],['Vovó Hilda','Recuo de bunda na neve, isso sim. Vá se equipar direito.']],
  poco:[['Jux','Um poço congelado. Jogo uma moeda e faço um pedido?'],['Jux','…Sem moeda. Pedido negado. Esse mundo é consistente, pelo menos.']],
};
const NOMES={vovo:'Vovó Hilda',tico:'Tico',ingrid:'Ingrid',halvard:'Halvard',borin:'Borin',oskar:'Oskar',bacon:'Sir Bacon',guarda:'Guarda do portão',fazendeiro:'Fazendeiro',bino2:'Bino',atq_1:'Sombra do Oskar',atq_2:'Sombra do Borin',atq_3:'Sombra da Ingrid',camara_alfa:'Câmara do Alfa',prep_borin2:'Borin, na escada',saida_caverna:'Saída da caverna',tunel_garras:'Túnel das correntes',caverna:'Caverna de gelo (entrada)',entrada_vale:'Trilha para o Vale dos Lobos',saida_vale:'Descida para a Garganta',floco:'Sr. Floco',capitao:'Capitão Dente-de-Ferro (mercador)',saida_garganta:'Caminho para a Garganta Gelada',entrada_trilha:'Arco de volta à trilha',caverna_fechada:'Caverna de gelo (bloqueada)',prova_pegadas:'Pegadas enormes',prova_fenrir:'Círculo de pedras',circulo_pico:'Círculo de pedras',entrada_pico:'Trilha do Pico do Uivo',saida_pico:'Descida para o Vale',mirante_pico:'Mirante',saida_vila:'Caminho de volta para a vila',caverna:'Caverna de gelo',santuario:'Santuário do cristal',acampamento:'Acampamento goblin',fogueira:'Fogueira',arvore:'Árvore das lanternas',barraca_comida:'Barraca de comida',barraca_bebida:'Barraca de bebida',
  ferraria:'Ferraria',bacon:'Sir Bacon',tico:'Tico',borin:'Borin',ingrid:'Ingrid, a padeira',oskar:'Oskar, o lenhador',halvard:'Halvard, o caçador',vovo:'Vovó Hilda',altar:'Altar da espada',portao:'Portão',poco:'Poço'};
const COR={Jux:'#bff0ff',Aurora:'#c9b8ff','Sir Bacon':'#ffb6c8',Vendedora:'#ffd88a',Fenrir:'#9fe8ff',Skoll:'#c9a6ff',Halvard:'#ffd9a6','Bolotão':'#9fd8ff','Sr. Floco':'#cfeaff',Bino:'#d8b48a','Acólito':'#c9a6ff',Goblin:'#a6d96a'};

/* ---------- estado */
// mapa novo (1448 px, objetos maiores): heroi, velocidades e passadas 1,3x
const Z=window.ZOOM_MAPA||.8,VEL=70,VELC=125,PULO=.62,PULO_C=.78,PULO_AG=.17,PULO_AT=.17,PASSO_A=9,PASSO_C=8.5,PASSO_R=10.5,ESC_H=.37;   // andar e correr (px do mapa por segundo), duracao do pulo (s)
const hero={x:V.inicio[0],y:V.inicio[1],dir:1,olha:'baixo',espada:false,dist:0,rastro:[],anda:false,t:0,alvo:null,pontoAlvo:null,pulo:0,passo:0,lado:1};
const cam={x:hero.x,y:hero.y};let CAM_FOCO=null,CAM_VEL=6;   // CAM_FOCO: a camera olha para outro lugar numa cena (ex.: o show de fogos do brinde)
let fala=null,perto=null,t=0,puloFalado=false;
const teclas={};
const flocos=[];for(let i=0;i<110;i++)flocos.push({x:rnd(0,W),y:rnd(0,H),v:rnd(18,55),s:rnd(1,2.8),o:rnd(0,6),z:rnd(.5,1.2)});
const NEVE=window.JUX_NEVE||null,NEVEI=new Image();if(NEVE)NEVEI.src=NEVE.atlas;
// RASTRO do mundo novo (vila2_rastro.js, ref/vila2/rastro_neve.png): pegada da bota por passo na neve (andando/correndo) e
// a neve espirrando quando ele corre. Sem nada desenhado por codigo
// ATRAVESSAR O MATO (Floresta, 2026-11-28; vila2_mato.js = ref/vila2/jux_mato.png): empurrando a faixa de mato (V.mato)
// de lado por um instante, o Jux anda ate a beira, passa pelo mato com a animacao (cada quadro preso ao mato do mapa) e
// sai andando do outro lado
const MATO=window.JUX_MATO||null,MATOI=new Image();if(MATO)MATOI.src=MATO.atlas;const MT=V.mato||null,MATO_DUR=1.15,MATO_SEQ=[1,2,3,4,5,6,7,8,11];   // 2026-11-28 "lento, parece travando": em 2,3 s ele andava 7 un/s (o andar normal e 70) e cada pose ficava 1/4 s; agora ~8 quadros por segundo   // (os intermediarios de jux_mato_meio.png ficaram PIORES: o mato deles e outro desenho e pisca entre um quadro e outro; nao usados)   // 2026-11-28 'travado': sem o quadro parado do comeco e sem parar para sacudir a neve no fim
function matoTenta(dx,nx,ny){if(!MT||!MATO||hero.mato||Math.abs(dx)<.6||livre(nx,ny)||hero.y<MT.y0||hero.y>MT.y1||Math.abs(hero.x-MT.x)>34||Math.sign(MT.x-hero.x)!==Math.sign(dx)){hero.empM=0;return false;}
  hero.empM=0;hero.alvo=null;hero.mato={f:'passa',t:0,dir:dx>0?1:-1};return true;}
// MATO v4 (2026-11-28, "o melhor possivel"): o Jux SEPARADO do mato. Ele anda de verdade, liso e continuo, de um lado ao
// outro com a folha de andar abrindo caminho (MATO.empurra); os tufos (sempre o mesmo desenho) balancam quando ele passa
// (MATO.balanca) e os que ficam na frente dele (mais baixo na tela) cobrem o corpo, como qualquer frente do mapa
const MATO_VEL=34,EMPI=new Image(),BALI=new Image();if(MATO&&MATO.empurra){EMPI.src=MATO.empurra.atlas;BALI.src=MATO.balanca.atlas;}
function matoPasso(dt){const M=hero.mato,d=M.dir;hero.dir=d;hero.olha=d>0?'direita':'esquerda';const alvo=d>0?MT.xb:MT.xa;
  const st=MATO_VEL*dt,ax=alvo-hero.x;if(Math.abs(ax)<=st){hero.x=alvo;hero.mato=null;return;}hero.x+=Math.sign(ax)*st;M.dist=(M.dist||0)+st;M.t+=dt;
  if(Math.abs(hero.x-MT.x)<16&&!M.toc){M.toc=t;}   // encostou no meio do mato: os tufos da altura dele balancam
  const q=Math.floor(M.dist/3.4)%12;if(q!==M.q&&(q===0||q===6)){som(PASSOS_NEVE[(Math.random()*4)|0],.55);}M.q=q;}
// a FILEIRA de mato: os tufos (vila2_mato.js tufos) empilhados em V.mato.tufos; os da altura do Jux balancam quando ele passa
const TUFI=new Image();if(MATO&&MATO.tufos)TUFI.src=MATO.tufos.atlas;
// NOITE (2026-12-02): os tufos do mato da Floresta sao uma folha propria (cor de dia); de noite vao escurecidos para o azul do luar
const NOITE_TINT=new Map(),ATAQUE_TINT=new Map();function noiteDe(img){const A=ataque2();if(!(noite2()||A)||!img.complete||!img.naturalWidth)return img;const MP=A?ATAQUE_TINT:NOITE_TINT;let c=MP.get(img);if(c)return c;
  c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='multiply';g.fillStyle=A?'rgb(128,86,200)':'rgb(104,124,206)';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);MP.set(img,c);return c;}   // 5C: no ataque a tinta e roxa
function desenhaTufo(u){const T=MATO.tufos;if(!TUFI.complete)return;const M=hero.mato,toc=u.toc;
  if(M&&M.toc&&Math.abs(u[1]-hero.y)<26&&(!toc||t-toc>1.2))u.toc=M.toc,u.dir=M.dir;   // ele passou ao lado deste tufo
  const b=u.toc!=null?Math.floor((t-u.toc)/.13):99;
  if(b>=0&&b<6&&BALI.complete){const B=MATO.balanca;ctx.save();ctx.translate(u[0],u[1]);if(u.dir<0)ctx.scale(-1,1);ctx.drawImage(noiteDe(BALI),(u[2]*6+b)*B.w,0,B.w,B.h,-B.ancora[0]*ESC_H,-B.ancora[1]*ESC_H,B.w*ESC_H,B.h*ESC_H);ctx.restore();return;}
  ctx.drawImage(noiteDe(TUFI),u[2]*T.w,0,T.w,T.h,u[0]-T.ancora[0]*ESC_H,u[1]-T.ancora[1]*ESC_H,T.w*ESC_H,T.h*ESC_H);}
const RAS=window.JUX_RASTRO||null,RASI=new Image();if(RAS)RASI.src=RAS.atlas;const espirros=[];
const trilhasNeve=[];   // neve BATIDA: onde o Jux passa varias vezes a marca fica funda (cada ponto conta as pisadas)
const fumaca=[],pegadas=[],poeira=[],chamas=[],brilhoRio=[];
/* ---------- vida no mapa (tools/vila_agua.py -> vila_agua.js): agua ondulando com reflexos correndo, cachoeiras com
   espuma e nevoa, circulos na agua, bandeiras no vento, estrelinhas nos cristais, gelo brilhante flutuando,
   neve caindo da copa e rajadas de vento */
const AG=window.JUX_AGUA||null;
let agN=0,agUltK='';let agMask=null,agCor=null,agTmp=null,agPad=null,agPat=null,agSuave=null,agTex=null,agTexPat=null;const agPx=[];
if(window.JUX_AGUA&&JUX_AGUA.textura){agTex=new Image();agTex.src=JUX_AGUA.textura;}
const respingos=[],aneis=[],estrelas=[],motes=[],nevoa=[],neveCopa=[];let vento=0;
const LANTERNAS=[[602,490],[637,505],[670,462],[812,490],[851,480],[900,460],[930,476],[735,182],[870,225],[848,140]];
if(AG){const [x0,y0,x1,y1]=AG.caixa,w=x1-x0,h=y1-y0;
  const mk=new Image();mk.onload=()=>{
    agMask=document.createElement('canvas');agMask.width=w;agMask.height=h;const mc=agMask.getContext('2d');mc.drawImage(mk,0,0);
    const id=mc.getImageData(0,0,w,h),md=id.data;for(let i=0;i<w*h;i+=5)if(md[i*4]>127)agPx.push(i);
    for(let i=0;i<w*h;i++){md[i*4+3]=md[i*4];md[i*4]=md[i*4+1]=md[i*4+2]=255;}mc.putImageData(id,0,0);   // branco = agua -> vira transparencia (recorte)
    const prep=()=>{agCor=document.createElement('canvas');agCor.width=w;agCor.height=h;const c=agCor.getContext('2d');
      c.drawImage(MAPA,x0*K,y0*K,w*K,h*K,0,0,w,h);c.globalCompositeOperation='destination-in';c.drawImage(agMask,0,0);};
    if(MAPA.complete&&MAPA.naturalWidth)prep();else MAPA.addEventListener('load',prep);
    agTmp=document.createElement('canvas');agTmp.width=w;agTmp.height=h;
    // mascara com a borda esfumada: a agua nova se mistura com as pedras em vez de ter borda dura
    agSuave=document.createElement('canvas');agSuave.width=w;agSuave.height=h;const sc=agSuave.getContext('2d');sc.filter='blur(1.6px)';sc.drawImage(agMask,0,0);
  };mk.src=AG.mascara;
  // textura dos reflexos: tracos de luz curvinhos que se repetem sem emenda
  const p=document.createElement('canvas');p.width=160;p.height=48;const pc=p.getContext('2d');
  pc.strokeStyle='#e4fbff';pc.lineCap='round';
  for(let i=0;i<30;i++){const x=Math.random()*160,y=2+Math.random()*44,l=5+Math.random()*15;pc.lineWidth=.5+Math.random()*.8;pc.globalAlpha=.3+Math.random()*.7;
    for(const ox of[0,-160]){pc.beginPath();pc.moveTo(x+ox,y);pc.quadraticCurveTo(x+ox+l/2,y-1.6,x+ox+l,y);pc.stroke();}}
  agPad=p;
}
/* ---------- Sir Bacon (tools/cut_bacon.py -> vila_bacon.js): passeia no chiqueiro; quando o Jux pula a cerca, vai atras
   (pula a mesma cerca) e passa a seguir o Jux pelo mesmo caminho que ele fez (trilha), como seguidor de JRPG.
   Parado: respira, fuca, senta, se coca e, se o Jux demora, dorme. */
const BAC=(window.JUX_NPC||{}).bacon||null;
const BACI=new Image();if(BAC)BACI.src=BAC.atlas;
const trilha=[];   // posicoes do Jux: {x,y,p} (p = progresso do pulo 0..1, ou -1 andando)
const bacon={vel:60,mov:false,vx:0,vy:1,trocaT:0,animT:0,paradoVis:1,x:250,y:800,olha:'baixo',dist:0,acao:'respira',at:0,ad:3,parado:0,segue:false,vaiSeguir:0,alvo:null,p:-1,anda:false,pts:[]};
const PORCO_PONTO=V.pontos.find(p=>p.id==='bacon');
function porcoLivre(x,y){for(let dy=-2;dy<=2;dy+=2)for(let dx=-5;dx<=5;dx+=5)if(!(ter(x+dx,y+dy)&1))return false;return true;}
let oincT=rnd(2,5);
function oinc(v){const dh=Math.hypot(hero.x-bacon.x,hero.y-bacon.y);som(OINC[(Math.random()*OINC.length)|0],clamp(1-dh/220,0,1)*(v||.7));}
function baconPasso(dt){
  if(!BAC)return;
  // (2026-11-21, pedido: 'nao e para o porco ficar me seguindo'): depois do fim do Cap. 2 ele fica no chiqueiro, como antes
  if(bacon.segue&&!bacon.vaiSeguir){bacon.segue=false;bacon.x=250;bacon.y=800;bacon.pts=[];}
  oincT-=dt;if(oincT<=0){oincT=bacon.acao==='dorme'?rnd(6,10):rnd(3,8);oinc(bacon.acao==='dorme'?.25:.6);}
  // trilha do Jux (a cada 3 px, e todo quadro durante o pulo)
  const u=trilha[trilha.length-1];
  if(!u||hero.pulo>0||Math.hypot(hero.x-u.x,hero.y-u.y)>=3){trilha.push({x:hero.x,y:hero.y,p:hero.pulo>0?1-clamp(hero.pulo/(hero.puloD||PULO),0,1):-1});if(trilha.length>700)trilha.shift();}
  if(bacon.vaiSeguir>0){bacon.vaiSeguir-=dt;if(bacon.vaiSeguir<=0){bacon.segue=true;
    // comeca do ponto onde o Jux comecou o pulo para fora do chiqueiro
    let i=trilha.length-1;while(i>0&&trilha[i].p<0)i--;while(i>0&&trilha[i-1].p>=0)i--;bacon.pts=trilha.slice(Math.max(0,i-4));trilha.length=0;
    som(GUINCHO,.5);}}
  let mx=0,my=0;bacon.anda=false;
  if(bacon.segue){
    // os pontos novos da trilha vao para a fila do porco
    if(trilha.length){bacon.pts.push(...trilha);trilha.length=0;if(bacon.pts.length>900)bacon.pts.splice(0,bacon.pts.length-900);}
    let resto=0,ax=bacon.x,ay=bacon.y;for(const q of bacon.pts){resto+=Math.hypot(q.x-ax,q.y-ay);ax=q.x;ay=q.y;}
    const GAP=24;
    // com folga: so comeca a andar quando fica 12 px mais longe e so para ao chegar perto (nada de liga-desliga)
    if(!bacon.mov&&resto>GAP+12)bacon.mov=true;if(bacon.mov&&resto<=GAP)bacon.mov=false;
    const alvoV=resto>110?140:resto>55?95:Math.max(58,(hero.anda?(hero.corre?VELC:VEL):60)*.95);bacon.vel+=(alvoV-bacon.vel)*Math.min(1,dt*3);
    if(bacon.mov){let v=bacon.vel*dt;bacon.anda=true;
      while(v>0&&bacon.pts.length&&resto>GAP){const q=bacon.pts[0],d=Math.hypot(q.x-bacon.x,q.y-bacon.y);
        if(d<=v){mx+=q.x-bacon.x;my+=q.y-bacon.y;bacon.x=q.x;bacon.y=q.y;if(q.p>=0&&bacon.p<0)som(GUINCHO,.55);bacon.p=q.p;bacon.pts.shift();v-=d;resto-=d;}
        else{const k=v/d;mx+=(q.x-bacon.x)*k;my+=(q.y-bacon.y)*k;bacon.x+=(q.x-bacon.x)*k;bacon.y+=(q.y-bacon.y)*k;resto-=v;v=0;}}
      if(bacon.p>=0&&(!bacon.pts.length||bacon.pts[0].p<0))bacon.p=-1;
    }else bacon.p=-1;
  }else{
    // passeando no chiqueiro
    if(!bacon.alvo&&bacon.parado>bacon.ad){for(let k=0;k<20;k++){const x=rnd(160,380),y=rnd(752,822);if(porcoLivre(x,y)&&Math.hypot(x-bacon.x,y-bacon.y)>25){bacon.alvo={x,y};break;}}}
    if(bacon.alvo){const ax=bacon.alvo.x-bacon.x,ay=bacon.alvo.y-bacon.y,d=Math.hypot(ax,ay),v=26*dt;
      if(d<2)bacon.alvo=null;else{const nx=bacon.x+ax/d*v,ny=bacon.y+ay/d*v;
        if(porcoLivre(nx,ny)){mx=nx-bacon.x;my=ny-bacon.y;bacon.x=nx;bacon.y=ny;bacon.anda=true;}else bacon.alvo=null;}}
  }
  if(bacon.anda){const ml=Math.hypot(mx,my);bacon.dist+=ml;bacon.parado=0;bacon.acao=null;bacon.paradoVis=0;
    // direcao suavizada (a trilha tem zigue-zague nas quinas): so troca de lado se a nova direcao durar um instante
    if(ml>.01){const k=Math.min(1,dt*9);bacon.vx+=(mx/ml-bacon.vx)*k;bacon.vy+=(my/ml-bacon.vy)*k;}
    const cand=Math.abs(bacon.vx)>Math.abs(bacon.vy)*1.15?(bacon.vx<0?'esquerda':'direita'):Math.abs(bacon.vy)>Math.abs(bacon.vx)*1.15?(bacon.vy<0?'cima':'baixo'):bacon.olha;
    if(cand!==bacon.olha){bacon.trocaT+=dt;if(bacon.trocaT>.14){bacon.olha=cand;bacon.trocaT=0;}}else bacon.trocaT=0;
    bacon.animT+=dt*clamp(ml/dt/8,4,10);}   // passada: 4 a 10 quadros por segundo conforme a velocidade
  else{bacon.parado+=dt;bacon.at+=dt;bacon.paradoVis+=dt;
    if(!bacon.acao||bacon.at>bacon.ad){bacon.at=0;
      const longe=bacon.segue&&bacon.parado>16;bacon.acao=longe?'dorme':['respira','respira','fuca','senta','coca'][(Math.random()*5)|0];
      bacon.ad=bacon.acao==='dorme'?99:bacon.acao==='senta'?rnd(3,5):rnd(1.6,3);if(!bacon.segue)bacon.ad=Math.min(bacon.ad,3);}}
  if(PORCO_PONTO){PORCO_PONTO.x=bacon.x;PORCO_PONTO.y=bacon.y-4;PORCO_PONTO.r=!bacon.segue?46:bacon.parado>2?34:30;}
}
function baconQuadro(){
  const Q=BAC.quadros;
  if(bacon.anda||bacon.paradoVis<.12){const c=Q[bacon.olha];return c[Math.floor(bacon.animT)%c.length];}
  const a=bacon.acao||'respira',c=Q[a]||Q.respira,fps={respira:1.4,fuca:4,dorme:.9,senta:1,coca:5}[a]||1.5;
  return c[Math.floor(bacon.at*fps)%c.length];
}
function desenhaBacon(){if(desenhaFesta(bacon))return;if(desenhaBaconCaca())return;
  if(!BAC||!BACI.complete)return;
  const q=baconQuadro(),s=BAC.escala,pulo=bacon.p>=0?-Math.sin(Math.PI*bacon.p)*11:0;
  const quique=bacon.anda&&bacon.p<0?-Math.abs(Math.sin(bacon.animT*Math.PI))*.8:0;
  ctx.save();ctx.translate(bacon.x,bacon.y+pulo+quique);ctx.scale(s,s);
  ctx.drawImage(BACI,q*BAC.w,0,BAC.w,BAC.h,-BAC.ancora[0],-BAC.ancora[1],BAC.w,BAC.h);ctx.restore();
  // objetos na frente dele (passando atras de casa, cerca, arvore)
  const bb=[bacon.x-10,bacon.y-24,bacon.x+10,bacon.y];
  if(bacon.p<0)for(const f of FR){if(bacon.y>=f.base||bb[2]<f.x||bb[0]>f.x+f.w||bb[3]<f.y||bb[1]>f.y+f.h)continue;ctx.drawImage(f.i,f.x,f.y,f.w,f.h);}
}
/* ---------- Tico (tools/cut_npc.py -> vila_npc_tico.js): corre brincando pela praca; quando ve o Jux vem correndo,
   pula de alegria e fica admirando; de vez em quando faz uma bola de neve e joga nele */
const TIC=(window.JUX_NPC||{}).tico||null;const TICI=new Image();if(TIC)TICI.src=TIC.atlas;
const tico={x:690,y:715,olha:'baixo',dist:0,acao:'respira',at:0,ad:2,anda:false,alvo:null,viu:false,cd:6,corre:false,fila:[]};
const bolas=[];
const TICO_PONTO={id:'tico',x:tico.x,y:tico.y,r:0};if(NA_VILA)V.pontos.push(TICO_PONTO);
function ticoAcoes(lista){tico.fila=lista.slice();ticoProxima();}
function ticoProxima(){const a=tico.fila.shift();if(!a){tico.acao='respira';tico.ad=rnd(1.2,2.6);tico.at=0;return;}
  tico.acao=a[0];tico.ad=a[1];tico.at=0;
  if(a[0]==='joga'){const ox=hero.x<tico.x?-8:8;bolas.push({x0:tico.x+ox,y0:tico.y-16,x1:hero.x+rnd(-6,6),y1:hero.y-rnd(0,4),v:0,d:.55});som(SOM.whoosh,.3);}}
function ticoPasso(dt){
  if(!TIC)return;
  if(emManha()&&partProximo()==='lanterna'){tico.x=TICO_ALTAR.x;tico.y=TICO_ALTAR.y;tico.anda=false;tico.acao='respira';tico.at+=dt;TICO_PONTO.r=0;TICO_ALTAR.r=46;return;}else TICO_ALTAR.r=0;
  const dh=Math.hypot(hero.x-tico.x,hero.y-tico.y);tico.cd-=dt;
  if(dh>260)tico.viu=false;
  const ocupado=tico.fila.length||(tico.acao!=='respira'&&tico.at<tico.ad);
  if(!tico.alvo&&!ocupado&&!fala){
    if(!tico.viu&&dh<120){const d=Math.max(1,dh),k=(dh-24)/d;tico.alvo={x:tico.x+(hero.x-tico.x)*k,y:tico.y+(hero.y-tico.y)*k,depois:'oi'};tico.corre=true;}
    else if(dh<170&&tico.cd<=0&&!hero.anda){tico.cd=rnd(9,14);ticoAcoes([['bola',.9],['joga',.55],['ri',1.4]]);}
    else if(dh<70&&Math.random()<dt*.6){ticoAcoes([[['admira','acena','ri','pula'][(Math.random()*4)|0],rnd(1,2)]]);}
    else if(tico.at>tico.ad&&Math.random()<dt*1.2){
      for(let i=0;i<20;i++){const a=rnd(0,6.283),r=rnd(40,190),x=745+Math.cos(a)*r*1.3,y=690+Math.sin(a)*r*.45;
        if(livre(x,y)&&Math.hypot((x-740)/80,(y-660)/48)>1&&Math.hypot(x-tico.x,y-tico.y)>40){tico.alvo={x,y};tico.corre=Math.random()<.6;break;}}}
  }
  tico.anda=false;
  if(tico.alvo){const ax=tico.alvo.x-tico.x,ay=tico.alvo.y-tico.y,d=Math.hypot(ax,ay),v=(tico.corre?92:48)*dt;
    if(d<3){const dep=tico.alvo.depois;tico.alvo=null;
      if(dep==='oi'){tico.viu=true;ticoAcoes([['pula',1.1],['admira',1.8],['acena',1.2]]);}else{tico.acao='respira';tico.at=0;tico.ad=rnd(1,3);}}
    else{const nx=tico.x+ax/d*Math.min(v,d),ny=tico.y+ay/d*Math.min(v,d);
      if(livre(nx,ny)){tico.dist+=Math.hypot(nx-tico.x,ny-tico.y);tico.x=nx;tico.y=ny;tico.anda=true;
        tico.olha=Math.abs(ax)>Math.abs(ay)*1.1?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}
      else tico.alvo=null;}}
  if(!tico.anda){tico.at+=dt;if(tico.fila.length&&tico.at>=tico.ad)ticoProxima();}
  for(const b of bolas){b.v+=dt;if(b.v>=b.d&&!b.caiu){b.caiu=true;poeiraNeve(b.x1,b.y1,12);som(PASSOS[0],.45);}}
  for(let i=bolas.length-1;i>=0;i--)if(bolas[i].v>b_fim)bolas.splice(i,1);
  TICO_PONTO.x=tico.x;TICO_PONTO.y=tico.y-4;TICO_PONTO.r=tico.anda&&tico.corre?34:44;
}
const b_fim=.9;
let NPC_CTX=null;   // raio-x: desenha o NPC numa camada separada (sem as frentes por cima)
function desenhaNpc(D,img,x,y,q,espelho,bw,bh){
  const s=D.escala,c=NPC_CTX||ctx;c.save();c.translate(x,y);c.scale(espelho?-s:s,s);
  c.drawImage(img,q*D.w,0,D.w,D.h,-D.ancora[0],-D.ancora[1],D.w,D.h);c.restore();if(NPC_CTX)return;
  const bb=[x-bw,y-bh,x+bw,y];   // objetos na frente dele (atras de casa, cerca, arvore)
  for(const f of FR){if((f.so_ataque&&!pintados2())||y>=f.base||bb[2]<f.x||bb[0]>f.x+f.w||bb[3]<f.y||bb[1]>f.y+f.h)continue;ctx.drawImage(f.i,f.x,f.y,f.w,f.h);}
}
function desenhaTico(){if(desenhaFesta(tico))return;
  if(!TIC||!TICI.complete)return;const Q=TIC.quadros;let q,oy=0,esp=false;
  if(tico.anda){const c=Q[tico.olha];q=c[Math.floor(tico.dist/(tico.corre?8:6))%c.length];oy=-Math.abs(Math.sin(tico.dist/(tico.corre?8:6)*Math.PI))*1.2;}
  else{const a=tico.acao,c=Q[a]||Q.respira;q=c[Math.floor(tico.at*1.6)%c.length];
    if(a==='pula')oy=-Math.abs(Math.sin(tico.at*Math.PI/.45))*8;
    if(a==='ri')oy=-Math.abs(Math.sin(tico.at*14))*.8;
    if(a==='joga'||a==='bola')esp=hero.x<tico.x;}
  desenhaNpc(TIC,TICI,tico.x,tico.y+oy,q,esp,10,34);
}
function desenhaBolas(){
  for(const b of bolas){if(b.caiu)continue;const q=b.v/b.d,x=b.x0+(b.x1-b.x0)*q,y=b.y0+(b.y1-b.y0)*q-Math.sin(Math.PI*q)*16;
    ctx.fillStyle='rgba(20,40,80,.25)';ctx.beginPath();ctx.ellipse(x,b.y0+(b.y1-b.y0)*q+16*(1-q)*0,2.2,1,0,0,6.283);ctx.fill();
    ctx.fillStyle='#f4fbff';ctx.beginPath();ctx.arc(x,y,2.3,0,6.283);ctx.fill();ctx.fillStyle='#bcd8f0';ctx.fillRect(x-.5,y+.6,1.6,1);}
}
/* ---------- Vovo Hilda (tools/cut_npc.py -> vila_npc_vovo.js): passeia devagar na frente de casa, toma cha, pensa e
   sorri. Se o Jux passa correndo perto, bate a bengala e reclama; se ele insiste em ficar colado, leva bengalada. */
const VOV=(window.JUX_NPC||{}).vovo||null;const VOVI=new Image();if(VOV)VOVI.src=VOV.atlas;
const vovo={x:300,y:588,olha:'baixo',dist:0,acao:'cha',at:0,ad:4,anda:false,alvo:null,fila:[],brava:0};
const VOVO_PONTO=V.pontos.find(p=>p.id==='vovo');
const baloes=[];   // falinhas rapidas em cima da cabeca: {quem, txt, v}
function balao(quem,txt){if(baloes.some(b=>b.quem===quem&&b.v<1.6))return;baloes.push({quem,txt,v:0,dur:Math.max(2.6,1.4+txt.length*.065)});}   // fica o tempo de ler
const BRONCAS=['Devagar, menino!','Não se corre na frente dos mais velhos!','Quer escorregar e quebrar a bacia?','Eu tenho 90 anos e ando mais reto que você!'];
function vovoAcoes(lista){vovo.fila=lista.slice();vovoProxima();}
function vovoProxima(){const a=vovo.fila.shift();if(!a){vovo.acao='respira';vovo.ad=rnd(2,4);vovo.at=0;return;}vovo.acao=a[0];vovo.ad=a[1];vovo.at=0;
  if(a[0]==='bate')som(PASSOS[0],.6);
  if(a[0]==='bengalada'){const dx=hero.x-vovo.x,dy=hero.y-vovo.y,d=Math.max(1,Math.hypot(dx,dy));
    if(d<34&&!fala&&hero.pulo<=0){const nx=hero.x+dx/d*16,ny=hero.y+dy/d*16;if(livre(nx,ny)){hero.x=nx;hero.y=ny;}som(SOM.whoosh,.5);balao(hero,'Ai! Minha canela!');}}}
function vovoPasso(dt){
  if(!VOV)return;
  const dh=Math.hypot(hero.x-vovo.x,hero.y-vovo.y);vovo.brava-=dt;
  const ocupado=vovo.fila.length||vovo.at<vovo.ad;
  if(!fala){
    if(hero.anda&&hero.corre&&dh<75&&vovo.brava<=0&&!vovo.fila.length){vovo.brava=6;vovo.alvo=null;
      balao(vovo,BRONCAS[(Math.random()*BRONCAS.length)|0]);
      vovoAcoes(dh<34?[['bate',.7],['ameaca',.9],['bengalada',.6],['respira',1]]:[['bate',.7],['ameaca',1.3],['respira',1]]);}
    else if(!vovo.alvo&&!ocupado){
      if(dh<55)vovoAcoes([[['sorri','pensa','cha','respira'][(Math.random()*4)|0],rnd(2,4)]]);
      else if(Math.random()<.5)vovoAcoes([[['cha','pensa','respira'][(Math.random()*3)|0],rnd(3,6)]]);
      else for(let i=0;i<20;i++){const x=rnd(250,400),y=rnd(572,618);if(livre(x,y)&&Math.hypot(x-vovo.x,y-vovo.y)>25){vovo.alvo={x,y};break;}}}
  }
  vovo.anda=false;
  if(vovo.alvo&&!vovo.fila.length){const ax=vovo.alvo.x-vovo.x,ay=vovo.alvo.y-vovo.y,d=Math.hypot(ax,ay),v=21*dt;
    if(d<2){vovo.alvo=null;vovo.acao='respira';vovo.at=0;vovo.ad=rnd(1.5,3);}
    else{const nx=vovo.x+ax/d*Math.min(v,d),ny=vovo.y+ay/d*Math.min(v,d);
      if(livre(nx,ny)){vovo.dist+=Math.hypot(nx-vovo.x,ny-vovo.y);vovo.x=nx;vovo.y=ny;vovo.anda=true;
        vovo.olha=Math.abs(ax)>Math.abs(ay)*1.1?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}else vovo.alvo=null;}}
  if(!vovo.anda){vovo.at+=dt;if(vovo.fila.length&&vovo.at>=vovo.ad)vovoProxima();}
  for(const b of baloes)b.v+=dt;for(let i=baloes.length-1;i>=0;i--)if(baloes[i].v>(baloes[i].dur||2.6))baloes.splice(i,1);
  if(VOVO_PONTO){VOVO_PONTO.x=vovo.x;VOVO_PONTO.y=vovo.y-4;VOVO_PONTO.r=vovo.fila.length?40:48;}
}
function desenhaVovo(){if(desenhaFesta(vovo))return;
  if(!VOV||!VOVI.complete)return;const Q=VOV.quadros;let q,oy=0,esp=false;
  if(vovo.anda){const c=Q[vovo.olha];q=c[Math.floor(vovo.dist/5)%c.length];oy=-Math.abs(Math.sin(vovo.dist/5*Math.PI))*.5;}
  else{const a=vovo.acao,c=Q[a]||Q.respira;q=c[Math.floor(vovo.at*(a==='respira'?.8:1.2))%c.length];
    if(a==='bate')oy=-Math.abs(Math.sin(vovo.at*18))*.8;
    if(a==='bengalada')esp=hero.x<vovo.x;}   // a bengalada da folha e para a direita
  desenhaNpc(VOV,VOVI,vovo.x,vovo.y+oy,q,esp,10,36);
}
function desenhaBaloes(){   // em coordenadas de tela (letra legivel em qualquer zoom)
  for(const b of baloes){const q=b.v,D=b.dur||2.6,a=q<.15?q/.15:q>D-.4?(D-q)/.4:1;
    const x=W/2+(b.quem.x-cam.x)*Z,y=H/2+(b.quem.y-(b.quem===hero?50:b.quem.alt||48)-cam.y)*Z-Math.min(q,.3)*14;
    if(NOVO2){ctx.save();ctx.globalAlpha=a*.92;ctx.font='italic bold 15px "Trebuchet MS"';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,20,.8)';ctx.strokeText(b.txt,x,y);ctx.fillStyle='#eef6ff';ctx.fillText(b.txt,x,y);ctx.restore();continue;}   // mundo novo: falinha sutil, sem balao
    ctx.save();ctx.globalAlpha=a;ctx.font='bold 13px "Trebuchet MS"';ctx.textAlign='center';const w=ctx.measureText(b.txt).width+14;
    ctx.fillStyle='rgba(250,252,255,.96)';ctx.strokeStyle='#0a2a4a';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(x-w/2,y-16,w,21,7);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(x-5,y+5);ctx.lineTo(x,y+11);ctx.lineTo(x+5,y+5);ctx.closePath();ctx.fill();
    ctx.fillStyle='#1a2a4a';ctx.fillText(b.txt,x,y);ctx.restore();}
}
/* ---------- Borin (tools/cut_npc.py -> vila_npc_borin.js): martela na bigorna da ferraria (o martelo bate na bigorna
   desenhada no mapa), com faiscas e "tim" metalico sintetizado; para quando o Jux chega, fala e, depois da espada, chora */
const BOR=(window.JUX_NPC||{}).borin||null;const BORI=new Image();if(BOR)BORI.src=BOR.atlas;
const BORIN_BASE={x:1247,y:580};    // em pe a direita da bigorna, virado para a esquerda
const borin={x:BORIN_BASE.x,y:BORIN_BASE.y,olha:'esquerda',dist:0,acao:'ombro',at:0,ad:1.5,anda:false,alvo:null,fila:[],golpes:0,viu:false,passeio:rnd(18,30),chorou:false};
const BORIN_PONTO={id:'borin',x:borin.x,y:borin.y,r:0};if(NA_VILA)V.pontos.push(BORIN_PONTO);
const faiscas=[];
function tim(vol){   // batida de martelo na bigorna: parciais inarmonicas com decaimento rapido + estalo
  if(!AC||vol<.01)return;const t0=AC.currentTime,g=AC.createGain();g.gain.value=vol;g.connect(acSaida(AC));
  for(const[f,a,d]of[[1180,.5,.9],[1930,.32,.6],[3010,.22,.4],[4420,.14,.25],[620,.25,.35]]){const o=AC.createOscillator(),e=AC.createGain();
    o.type='sine';o.frequency.value=f*rnd(.985,1.015);e.gain.setValueAtTime(a,t0);e.gain.exponentialRampToValueAtTime(.0008,t0+d);o.connect(e);e.connect(g);o.start(t0);o.stop(t0+d+.05);}
  const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.04,AC.sampleRate),c=b.getChannelData(0);
  for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);n.buffer=b;const ne=AC.createGain();ne.gain.value=.5;n.connect(ne);ne.connect(g);n.start(t0);}
function borinAcoes(lista){borin.fila=lista.slice();borinProxima();}
function borinProxima(){const a=borin.fila.shift();if(!a){borin.acao='ombro';borin.ad=rnd(1,2);borin.at=0;return;}borin.acao=a[0];borin.ad=a[1];borin.at=0;
  if(a[0]==='bate'){const hx=borin.x-19,hy=borin.y-14,dh=Math.hypot(hero.x-hx,hero.y-hy);som(BIGORNA[Math.random()<.5?0:1],clamp(1-dh/280,0,1)*.85);
    for(let i=0;i<16;i++)faiscas.push({x:hx+rnd(-2,2),y:hy+rnd(-2,1),vx:rnd(-55,30),vy:rnd(-70,-15),v:0,d:rnd(.25,.6)});}
  if(a[0]==='chora')balao(borin,'VINTE ANOS puxando aquela espada... e você nem encostou!');}
function borinPasso(dt){
  if(!BOR)return;
  const dh=Math.hypot(hero.x-borin.x,hero.y-borin.y),livreBorin=!borin.fila.length&&borin.at>=borin.ad&&!borin.alvo;
  if(dh>140)borin.viu=false;
  borin.passeio-=dt;
  if(livreBorin&&!fala){
    if(!borin.viu&&dh<85){borin.viu=true;
      if(hero.espada&&!borin.chorou){borin.chorou=true;borinAcoes([['chora',2.6],['chora',1.6],['ri',1.4]]);}
      else{balao(borin,['Forasteiro! Cuidado com as fagulhas!','Ha! Veio ver o maior ferreiro de Invernália?','Esse casaco preto não aguenta um inverno daqui.'][(Math.random()*3)|0]);borinAcoes([['ombro',1.4],['ri',1.2]]);}}
    else if(dh<60)borinAcoes([['ombro',rnd(1,2)]]);
    else if(borin.passeio<=0&&Math.hypot(borin.x-BORIN_BASE.x,borin.y-BORIN_BASE.y)<2){borin.passeio=rnd(25,40);borin.alvo={x:1124,y:600,depois:'volta'};}
    else if(Math.hypot(borin.x-BORIN_BASE.x,borin.y-BORIN_BASE.y)>2&&!borin.alvo)borin.alvo={x:BORIN_BASE.x,y:BORIN_BASE.y};
    else{const n=(3+Math.random()*3)|0,l=[];for(let i=0;i<n;i++)l.push(['ergue',.28],['alto',.24],['bate',.16],['quica',.26]);
      l.push(Math.random()<.4?['suor',1.3]:['ombro',rnd(.8,1.6)]);borinAcoes(l);}
  }
  borin.anda=false;
  if(borin.alvo){const ax=borin.alvo.x-borin.x,ay=borin.alvo.y-borin.y,d=Math.hypot(ax,ay),v=30*dt;
    if(d<1.5){const dep=borin.alvo.depois;borin.x=borin.alvo.x;borin.y=borin.alvo.y;borin.alvo=null;
      if(dep==='volta')borinAcoes([['suor',1.4],['ombro',1.5]]);else{borin.olha='esquerda';borin.acao='ombro';borin.at=0;borin.ad=.8;}}
    else{borin.dist+=Math.min(v,d);borin.x+=ax/d*Math.min(v,d);borin.y+=ay/d*Math.min(v,d);borin.anda=true;
      borin.olha=Math.abs(ax)>Math.abs(ay)*1.1?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}}
  if(!borin.anda){borin.at+=dt;if(borin.fila.length&&borin.at>=borin.ad)borinProxima();}
  for(const f of faiscas){f.v+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=160*dt;}
  for(let i=faiscas.length-1;i>=0;i--)if(faiscas[i].v>faiscas[i].d)faiscas.splice(i,1);
  BORIN_PONTO.x=borin.x;BORIN_PONTO.y=borin.y-4;BORIN_PONTO.r=borin.anda?40:48;
}
function desenhaBorin(){if(desenhaFesta(borin))return;if(emPreparo()&&prepCena&&prepCena.tipo==='borin')return;
  if(!BOR||!BORI.complete)return;const Q=BOR.quadros;let q,oy=0,esp=false;
  if(borin.anda){const c=Q[borin.olha];q=c[Math.floor(borin.dist/5)%c.length];oy=-Math.abs(Math.sin(borin.dist/5*Math.PI))*.6;}
  else{const a=borin.acao,c=Q[a]||Q.ombro;q=c[0];
    if(a==='ri')oy=-Math.abs(Math.sin(borin.at*16))*.8;
    if(a==='chora')oy=-Math.abs(Math.sin(borin.at*9))*.5;
    // as poses paradas olham para a esquerda: se o Jux estiver a direita (e nao estiver martelando), vira
    if(['ombro','ri','chora','suor'].includes(a)&&hero.x>borin.x+20&&Math.hypot(hero.x-borin.x,hero.y-borin.y)<90)esp=true;}
  desenhaNpc(BOR,BORI,borin.x,borin.y+oy,q,esp,16,62);
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const f of faiscas){const k=1-f.v/f.d;ctx.fillStyle=`rgba(255,${(170+80*k)|0},80,${k})`;ctx.fillRect(f.x,f.y,1.3,1.3);}
  ctx.restore();
}
/* ---------- moradores andarilhos (tools/cut_npc.py -> vila_npc_<nome>.js): vao e voltam por uma rota de pontos
   (cada trecho conferido com livre()), param nas paradas fazendo poses; quando o Jux chega perto viram e cumprimentam */
/* ---------- BINO acompanha o Jux (so depois que entra no time, JOGO.bino.ativo): anda pelo mesmo caminho que o Jux fez ---------- */
// O Bino NAO anda mais atras do Jux o mapa todo (como no Final Fantasy): so aparece do lado dele nas falas importantes (SEG.cena = true), com gestos
const BAND=typeof BINO_ANDAR!=='undefined'?BINO_ANDAR:null,BANDI=new Image();if(BAND)BANDI.src=BAND.atlas;const BINO_PASSO=4.5;   // medido na folha: passo ~18 un. de chao, 8 quadros = 2 passos (com 6,5 os pes escorregavam)
const SEG={cena:false,ativo:false,x:0,y:0,olha:'baixo',dist:0,anda:false,trilha:[]},BIN=(window.JUX_NPC||{}).bino||null,BINI=new Image();if(BIN)BINI.src=BIN.atlas;
function seguidorPasso(dt){
  if(!BIN||!SEG.cena){SEG.ativo=false;SEG.vel=null;return;}
  if(!SEG.ativo){SEG.ativo=true;SEG.x=hero.x-26;SEG.y=hero.y+2;SEG.trilha=[];}
  // PREPARATIVOS: o Bino vai andando ate um lugar (a lenha, o canto de pegar o porco) em vez de seguir o Jux
  if(SEG.vaiPara){const [tx,ty]=SEG.vaiPara,ax=tx-SEG.x,ay=ty-SEG.y,d=Math.hypot(ax,ay);SEG.chegou=d<2;
    if(!SEG.chegou){const m=Math.min(d,(SEG.velMax||VEL*1.05)*dt);SEG.x+=ax/d*m;SEG.y+=ay/d*m;SEG.dist+=m;SEG.anda=true;SEG.vel=VEL;
      const h=Math.abs(ax)>Math.abs(ay)*1.2;SEG.olha=h?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}
    else{SEG.anda=false;SEG.vel=0;SEG.olha='baixo';}
    SEG.trilha=[];return;}
  const t=SEG.trilha,u=t[t.length-1];if(!u||Math.hypot(hero.x-u.x,hero.y-u.y)>3)t.push({x:hero.x,y:hero.y});if(t.length>260)t.shift();
  let acc=0,alvo=null;for(let i=t.length-1;i>0;i--){acc+=Math.hypot(t[i].x-t[i-1].x,t[i].y-t[i-1].y);if(acc>=34){alvo=t[i-1];break;}}
  // anda de forma continua: a velocidade acompanha a distancia ate o ponto que ele segue (sem acelerar e parar de novo), e o passo do desenho acompanha o chao
  // PULO DA CERCA: se o proximo passo bate num obstaculo, salta em arco ate o primeiro chao livre do outro lado (como o Jux)
  if(SEG.salto){const S=SEG.salto;S.t+=dt;const u=Math.min(1,S.t/.5);SEG.x=S.x0+(S.x1-S.x0)*u;SEG.y=S.y0+(S.y1-S.y0)*u;SEG.alt=Math.sin(u*Math.PI)*16;SEG.anda=true;SEG.dist+=1;
    if(u>=1){SEG.salto=null;SEG.alt=0;poeiraNeve(SEG.x,SEG.y,6);}return;}
  // o pulo usa a MESMA regra do Jux (faixa de pulo da cerca + pousoV): so pula se o Jux esta do outro lado da cerca,
  // e cai sempre num chao livre (nunca em cima da madeira)
  if(alvo&&NA_VILA&&CER){const ax=alvo.x-SEG.x,ay=alvo.y-SEG.y,d=Math.hypot(ax,ay)||1;
    if(d>6&&!livre(SEG.x+ax/d*5,SEG.y+ay/d*5)){const p=puloCerca(SEG.x,SEG.y,ax,ay);if(p){SEG.salto={t:0,x0:SEG.x,y0:SEG.y,x1:p.x,y1:p.y};SEG.olha=Math.abs(ay)*1.4>Math.abs(ax)?(ay>0?'baixo':'cima'):(ax<0?'esquerda':'direita');som(SOM.whoosh,.35);return;}}}
  else if(alvo&&NA_VILA&&V.pulos){const dyH=hero.y-SEG.y,dir=dyH>0?1:-1;
    if(Math.abs(dyH)>24){const ax=alvo.x-SEG.x,ay=alvo.y-SEG.y,d=Math.hypot(ax,ay)||1;
      const trava=!livre(SEG.x+ax/d*5,SEG.y+ay/d*5)||!livre(SEG.x,SEG.y+dir*6);
      const p=trava?pousoV(SEG.x,SEG.y,dir):null;
      if(p&&(p.y-SEG.y)*dir>8&&Math.hypot(p.x-SEG.x,p.y-SEG.y)<120){SEG.salto={t:0,x0:SEG.x,y0:SEG.y,x1:p.x,y1:p.y};SEG.olha=dir>0?'baixo':'cima';som(SOM.whoosh,.35);return;}}}
  let v=0,vx=0,vy=0;
  if(alvo){const ax=alvo.x-SEG.x,ay=alvo.y-SEG.y,d=Math.hypot(ax,ay);
    if(d>.8){v=Math.min(d*5,hero.corre?VELC*1.12:VEL*1.15);const m=Math.min(d,v*dt);vx=ax/d*m;vy=ay/d*m;
      // na vila nao atravessa obstaculo: escorrega pelo lado livre ou espera (o pulo acima resolve a cerca)
      if(NA_VILA&&livre(SEG.x,SEG.y)&&!livre(SEG.x+vx,SEG.y+vy)){if(livre(SEG.x+vx,SEG.y))vy=0;else if(livre(SEG.x,SEG.y+vy))vx=0;else{vx=0;vy=0;}}
      SEG.x+=vx;SEG.y+=vy;SEG.dist+=Math.hypot(vx,vy);}}
  SEG.vel=SEG.vel==null?v:SEG.vel+(v-SEG.vel)*Math.min(1,dt*9);   // velocidade suavizada: evita piscar entre andar e parado
  SEG.anda=SEG.vel>(SEG.anda?7:14);
  if(SEG.anda&&(vx||vy)){const ax=Math.abs(vx),ay=Math.abs(vy),h=ax>ay*1.35,vv=ay>ax*1.35;   // so troca de lado quando um eixo domina bem (sem tremer nas diagonais)
    if(h)SEG.olha=vx<0?'esquerda':'direita';else if(vv)SEG.olha=vy<0?'cima':'baixo';}
  // ficou para tras: na vila durante os preparativos ele CORRE ate o Jux (nao some e aparece); fora disso (troca de mapa) ainda pula para perto
  else if(Math.hypot(hero.x-SEG.x,hero.y-SEG.y)>90){if(typeof emPreparo==='function'&&emPreparo()){const ax=hero.x-26-SEG.x,ay=hero.y+2-SEG.y,d=Math.hypot(ax,ay),m=Math.min(d,VELC*1.25*dt);SEG.x+=ax/d*m;SEG.y+=ay/d*m;SEG.dist+=m;SEG.anda=true;SEG.olha=Math.abs(ax)>Math.abs(ay)?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}
    else{SEG.x=hero.x-26;SEG.y=hero.y+2;}}
}
function desenhaSeguidor(){if(!SEG.ativo||!BIN||!BINI.complete||SEG.oculto)return;
  const fb=fala&&fala.linhas&&fala.linhas[fala.i]&&fala.linhas[fala.i][0]==='Bino',pulo=(SEG.cena&&fb&&!SEG.anda)?-Math.abs(Math.sin(t*7))*3.2:0;   // gesto: quando e a fala dele, ele da um leve pulo/aceno de corpo
  const c=BIN.quadros[SEG.olha],q=SEG.anda?c[Math.floor(SEG.dist/(hero.corre?10:11))%c.length]:BIN.quadros.baixo[0],oy=pulo+(SEG.anda?-Math.abs(Math.sin(SEG.dist/(hero.corre?10:11)*Math.PI))*1.1:0);
  if(!SEG.anda&&PAR2.bino&&PAR2.bino.i.complete){const P=PAR2.bino,ps=P.quadros[SEG.olha]||P.quadros.baixo;desenhaNpc(P,P.i,SEG.x,SEG.y+oy-(SEG.alt||0),ps[Math.floor(t*2.4)%ps.length],false,14,54);return;}
  if(SEG.anda&&BAND&&BANDI.complete){const lado=SEG.olha==='esquerda'?'direita':SEG.olha,L=BAND.quadros[lado];   // BINO ANDANDO no formato novo (vila2_bino_andar.js): esquerda = espelho da direita
    if(L){const qb=L[Math.floor(SEG.dist/BINO_PASSO)%L.length];desenhaNpc(BAND,BANDI,SEG.x,SEG.y-(SEG.alt||0),qb,SEG.olha==='esquerda',14,54);return;}}
  desenhaNpc(BIN,BINI,SEG.x,SEG.y+oy-(SEG.alt||0),SEG.anda?q:(SEG.olha==='baixo'?q:c[0]),false,14,54);}
const ANDARILHOS=[];
function criaAndarilho(id,o){const D=(window.JUX_NPC||{})[id];if(!D)return null;const img=new Image();img.src=D.atlas;
  const n={id,D,img,rota:o.rota,paradas:o.paradas,poses:o.poses,oi:o.oi,ola:o.ola,vel:o.vel||30,passo:o.passo||6,larg:o.larg||10,alt:o.alt||42,
    i:o.inicio||0,sentido:1,x:o.rota[o.inicio||0][0],y:o.rota[o.inicio||0][1],olha:'baixo',dist:0,acao:'respira',at:0,ad:2,anda:false,fila:[],viu:false,
    ponto:{id,x:0,y:0,r:0}};
  V.pontos.push(n.ponto);ANDARILHOS.push(n);return n;}
function andProxima(n){const a=n.fila.shift();if(!a){n.acao='respira';n.at=0;n.ad=.01;return;}n.acao=a[0];n.ad=a[1];n.at=0;if(a[2])balao(n,a[2]);}
function andarilhoPasso(n,dt){
  const dh=Math.hypot(hero.x-n.x,hero.y-n.y);if(dh>130)n.viu=false;
  if(!n.fila.length&&!fala&&!n.viu&&dh<60){n.viu=true;n.fila=n.oi.map(a=>a.slice());if(n.ola)n.fila[0][2]=n.ola[(Math.random()*n.ola.length)|0];andProxima(n);}
  n.anda=false;
  if(n.fila.length||n.at<n.ad){n.at+=dt;if(n.at>=n.ad&&n.fila.length)andProxima(n);}
  else if(!fala){
    // proximo ponto da rota (vai e volta)
    let j=n.i+n.sentido;if(j<0||j>=n.rota.length){n.sentido*=-1;j=n.i+n.sentido;}
    const [tx,ty]=n.rota[j],ax=tx-n.x,ay=ty-n.y,d=Math.hypot(ax,ay),v=n.vel*dt;
    if(d<=v){n.x=tx;n.y=ty;n.i=j;n.dist+=d;
      if(n.paradas.includes(j)){const p=n.poses[(Math.random()*n.poses.length)|0];n.fila=[[p,rnd(2,4)],['respira',rnd(1,2.5)]];andProxima(n);}}
    else{const nx=n.x+ax/d*v,ny=n.y+ay/d*v;n.x=nx;n.y=ny;n.dist+=v;n.anda=true;
      n.olha=Math.abs(ax)>Math.abs(ay)*1.1?(ax<0?'esquerda':'direita'):(ay<0?'cima':'baixo');}
  }
  n.ponto.x=n.x;n.ponto.y=n.y-4;n.ponto.r=n.anda?40:46;
}
function desenhaAndarilho(n){if(desenhaFesta(n))return;
  if(!n.img.complete)return;const Q=n.D.quadros;let q,oy=0;
  if(n.anda){const c=Q[n.olha];q=c[Math.floor(n.dist/n.passo)%c.length];oy=-Math.abs(Math.sin(n.dist/n.passo*Math.PI))*.6;}
  else{const c=Q[n.acao]||Q.respira;q=c[Math.floor(n.at*1.2)%c.length];if(n.acao==='ri')oy=-Math.abs(Math.sin(n.at*14))*.6;}
  desenhaNpc(n.D,n.img,n.x,n.y+oy,q,false,n.larg,n.alt);
}
// Ingrid, a padeira: da casa da Vovo ate a ferraria passando pela barraca de comida, pelo portao e pela de bebidas
// (2026-11-19) rotas sem passar na frente do portao: a Ingrid fica no lado oeste da praca, o Oskar no lado leste
criaAndarilho('ingrid',{rota:[[330,612],[330,690],[470,700],[548,686],[600,675]],
  paradas:[0,2,4],poses:['cheira','frio','tranca','respira'],inicio:2,vel:28,
  oi:[['acena',1.4],['oferece',2.2],['ri',1]],ola:['Bom dia, forasteiro! Pão quentinho?','Ui, que frio! Quer um pãozinho?','Você é o moço do chiqueiro? Hihi!']});
// Oskar, o lenhador: traz lenha da trilha da direita (floresta) ate a casa da Vovo, passando pela praca
criaAndarilho('oskar',{rota:[[1100,740],[1080,700],[1000,700],[942,688],[895,675],[860,672]],
  paradas:[0,5],poses:['senta','costas','sopra','boceja','tira'],inicio:0,vel:24,passo:6.5,larg:12,alt:44,
  oi:[['aceno',1.3],['sopra',1.4]],ola:['Hm.','Frio, hein.','Bom dia. ...Hm.','Lenha não se carrega sozinha, sabe.']});
// Halvard (tools/cut_npc.py -> vila_npc_halvard.js): na CAVERNA (trilha) aparece acorrentado na cena do resgate e vai se erguendo
// conforme as falas; na VILA, depois da missao Olhos Roxos, passeia devagar pela praca perto do Tico
// ===================== A FESTA (FESTA_ANIMACOES.md): na noite do festival cada morador fica num lugar da praca,
// dancando em loop com a folha de festa (tools/cut_festa.py -> vila_festa.js). Perto do Jux, para de dancar e fica de frente.
// Figurantes (bardo e casal) so existem na festa. Por cima: lanternas de papel subindo, fogos de gelo e baloes de festa.
const FESTA_D=window.JUX_FESTA||{},FESTA_I={};for(const k in FESTA_D){const i=new Image();i.src=FESTA_D[k].atlas;FESTA_I[k]=i;}
// lugar de cada um na praca (x,y do pe), velocidade da danca (quadros por segundo) e baloes que ele solta
const FESTA_LUGAR={
  tico:[668,650,7,['Viva o festival!','Pai, olha eu!','Mais rápido!']],halvard:[632,670,6,['Isso, Tico!','Hahaha!']],
  borin:[574,676,5,['SAÚDE!','À Rainha do Inverno!','Mais hidromel!']],vovo:[826,672,4,['Hmpf. Que música boa.','Ainda tenho ritmo!']],
  oskar:[952,678,8,['…','(tum tum tum)']],ingrid:[918,632,5,['Ensopado quentinho!','Pão de mel!']],
  bacon:[780,704,7,['Oinc!','OINC!']],bino:[724,700,5,['…','…Ninguém viu nada.','(dança, sério)']],bardo:[602,638,6,['♪ La la la ♪','♪ Pela Rainha! ♪']],casal:[868,648,6,['Hihi!','Mais uma!']],
};
const FIGURANTES=[];
const festaNpcs=()=>{if(!emFestival())return [];return Object.keys(FESTA_LUGAR).filter(k=>FESTA_D[k]);};
let festaPosto=false;
function festaPoe(){if(festaPosto||!emFestival())return;festaPosto=true;
  const M={tico,vovo,borin,bacon};for(const a of ANDARILHOS)M[a.id]=a;
  for(const k in FESTA_LUGAR){const L=FESTA_LUGAR[k];const o=M[k];
    if(o){o.x=L[0];o.y=L[1];o.festa=k;o.anda=false;o.fila=[];o.alvo=null;if(o.ponto){o.ponto.x=o.x;o.ponto.y=o.y-4;o.ponto.r=44;}
      // na festa o Tico, a Vovo, o Borin e o porco nao andam (os passos deles nao rodam): o ponto de conversa vai junto para o lugar da festa
      const P={tico:TICO_PONTO,vovo:VOVO_PONTO,borin:BORIN_PONTO,bacon:PORCO_PONTO}[k];if(P){P.x=o.x;P.y=o.y-4;P.r=44;}}
    else if(k==='bardo'||k==='casal'||(k==='bino'&&JOGO.bino&&JOGO.bino.ativo)){FIGURANTES.push({id:k,x:L[0],y:L[1],festa:k});}}}
// o desenho de festa de um morador (devolve true se desenhou no lugar do desenho normal)
// LUTO (LUTO_ANIMACOES.md, 2026-11-20): na manha depois da morte do Halvard, cada morador fica parado num loop triste (vila_luto.js)
const LUTO_D=window.JUX_LUTO||{},LUTO_I={};for(const k in LUTO_D){const i=new Image();i.src=LUTO_D[k].atlas;LUTO_I[k]=i;LUTO_D[k].escala*=k==='bacon'?1.5:1.15;}   // um pouco maiores (sentados ficavam pequenos demais)
const lutoAtivo=()=>NA_VILA&&!!(JOGO.cap2&&JOGO.cap2.fase==='manha');
// onde cada um fica: em volta do memorial, o Borin na forja, a Ingrid na barraca, o Oskar perto da outra barraca
const LUTO_LUGAR={tico:[620,650],bacon:[584,654],vovo:[884,672],borin:[1247,580],ingrid:[486,612],oskar:[1000,640]};
function lutoPasso(){TICO_ALTAR.r=partProximo()==='lanterna'?46:0;const M={tico,vovo,borin,bacon};for(const a of ANDARILHOS)M[a.id]=a;
  for(const k in LUTO_LUGAR){const o=M[k];if(!o)continue;let [x,y]=LUTO_LUGAR[k];
    if(k==='tico'&&partProximo()==='lanterna'){x=TICO_ALTAR.x;y=TICO_ALTAR.y;}   // o Tico sozinho no alto do altar
    o.x=x;o.y=y;o.anda=false;o.fila=[];o.alvo=null;o.luto=k;
    const P={tico:TICO_PONTO,vovo:VOVO_PONTO,borin:BORIN_PONTO,bacon:PORCO_PONTO}[k]||o.ponto;
    if(P){P.x=x;P.y=y-4;P.r=(k==='tico'&&partProximo()==='lanterna')?0:44;}}}
function desenhaLuto(o){const k=o.luto,D=LUTO_D[k],I=LUTO_I[k];if(!D||!I||!I.complete)return false;
  const perto=Math.hypot(hero.x-o.x,hero.y-o.y)<46,n=D.quadros.length;
  const q=perto?D.quadros[n-1]:D.quadros[Math.floor((t*2.2+(o.x%5))%(n-1))];   // loop lento; perto do Jux: levanta o rosto (ultimo quadro)
  desenhaNpc(D,I,o.x,o.y,q,false,12,46);return true;}
function desenhaFesta(o){if(o.luto&&lutoAtivo()&&desenhaLuto(o))return true;const k=o.festa;if(!k||!emFestival())return false;const D=FESTA_D[k],I=FESTA_I[k];if(!D||!I.complete)return false;
  const L=FESTA_LUGAR[k],perto=Math.hypot(hero.x-o.x,hero.y-o.y)<46,n=D.quadros.length;
  const q=perto?D.quadros[n-1]:D.quadros[Math.floor((t*L[2]+(o.x%7))%n)];   // perto do Jux: o ultimo quadro (de frente, sorrindo)
  desenhaNpc(D,I,o.x,o.y,q,false,12,46);
  if(!perto&&Math.random()<.0025&&!fala)balao(o,L[3][(Math.random()*L[3].length)|0]);
  return true;}
// efeitos da festa no ceu: lanternas de papel subindo e fogos de gelo
const LANT=[],FOGOS=[];
function festaCeu(dt){if(!emFestival())return;
  if(Math.random()<dt*.9)LANT.push({x:rnd(380,1080),y:rnd(560,700),v:rnd(10,16),f:rnd(0,6),a:0});
  if(Math.random()<dt*.18){const x=rnd(420,1040),y=rnd(110,260);for(let i=0;i<26;i++){const an=i/26*6.283;FOGOS.push({x,y,vx:Math.cos(an)*rnd(30,55),vy:Math.sin(an)*rnd(30,55),v:0,c:Math.random()<.5?'#bff4ff':'#7fd6f5'});}abSom&&Math.random()<.5&&abSom('brilho');}
  for(let i=LANT.length-1;i>=0;i--){const l=LANT[i];l.y-=l.v*dt;l.x+=Math.sin(t+l.f)*6*dt;l.a+=dt;if(l.y<20)LANT.splice(i,1);}
  for(let i=FOGOS.length-1;i>=0;i--){const f=FOGOS[i];f.v+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=18*dt;if(f.v>1.4)FOGOS.splice(i,1);}}
function desenhaFestaCeu(){if(!emFestival())return;ctx.save();
  for(const l of LANT){const a=Math.min(1,l.a/1.2)*Math.min(1,(l.y-20)/120);ctx.globalAlpha=.85*a;
    const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,9);g.addColorStop(0,'rgba(255,200,110,.75)');g.addColorStop(1,'rgba(255,140,40,0)');ctx.fillStyle=g;ctx.fillRect(l.x-9,l.y-9,18,18);
    ctx.fillStyle='#ffcf7a';ctx.fillRect(l.x-2.5,l.y-3.5,5,6);ctx.fillStyle='#ffefc0';ctx.fillRect(l.x-1,l.y-2,2,3);}
  ctx.globalCompositeOperation='lighter';
  for(const f of FOGOS){ctx.globalAlpha=Math.max(0,1-f.v/1.4);ctx.fillStyle=f.c;ctx.fillRect(f.x-1.2,f.y-1.2,2.4,2.4);}
  ctx.restore();}
// ===================== PREPARATIVOS DO FESTIVAL (FICHA_PREPARATIVOS.md, aprovada 2026-11-20) =====================
// Na fase 'preparo' (de dia, depois da Vovo pedir ajuda): 3 tarefas calmas, cada uma com '!' em cima e na lista do canto.
// borin: segurar a escada (cena animada) · pao: encostar 3 vezes no Sir Bacon fujao (o Bino pega no ar) · lenha: acompanhar o Bino ate a fogueira
const PREP_D=window.JUX_PREPARO||{},PREP_I={};for(const k in PREP_D){const i=new Image();i.src=PREP_D[k].atlas;PREP_I[k]=i;}
const PREP_ESCADA=[600,654],PREP_PILHA=[968,690],PREP_FOGO=[816,664],PREP_PRACA=[574,626,916,678],PREP_PEGA=[612,668];
const PREP_NOMES={borin:'Ajudar o Borin com as bandeirinhas',pao:'Recuperar o pão que o Sir Bacon roubou',lenha:'Levar a lenha para a fogueira'};
const emPreparo=()=>NA_VILA&&!!(JOGO.cap2&&JOGO.cap2.fase==='preparo');
const prepT=()=>{if(!JOGO.cap2)return {};JOGO.cap2.tarefas=JOGO.cap2.tarefas||{};return JOGO.cap2.tarefas;};   // (2026-12-04) sem o Cap. 2 comecado (jogo novo no mundo novo) dava erro 'reading tarefas'
const prepFeita=k=>!!prepT()[k];
const prepFaltam=()=>['borin','pao','lenha'].filter(k=>!prepFeita(k));
function prepConclui(k){prepT()[k]=true;salvaJogo();som(SOM.ui_vez,.7);const f=prepFaltam().length;
  aviso('✔ '+PREP_NOMES[k]+(f?'  ·  faltam '+f:'  ·  tudo pronto! Volte à Vovó Hilda'),'#7dffa8');}
// lista para o canto da tela e o diario: [[texto, feita], ...]
function listaPreparo(){if(NOVO2&&JOGO.cap2&&JOGO.cap2.fase==='ataque')return ATQ_LUTAS.map(l=>[l.nome,!!(JOGO.cap2.lutas||{})[l.id]]);if(typeof listaRonda==='function'&&listaRonda())return listaRonda();if(!emPreparo()&&!(NOVO2&&JOGO.cap2&&JOGO.cap2.fase==='preparo'))return null;return ['borin','pao','lenha'].map(k=>[PREP_NOMES[k],prepFeita(k)]);}
// destino da estrela: a proxima tarefa que falta (ou a Vovo)
function destinoPreparo(){const f=prepFaltam();if(!f.length)return null;const k=f[0];
  if(k==='borin')return {x:PREP_ESCADA[0],y:PREP_ESCADA[1],txt:'Preparativos: ajude o Borin na escada'};
  if(k==='pao')return {x:bacon.x,y:bacon.y,txt:'Preparativos: pegue o Sir Bacon (o pão!)'};
  return {x:PREP_PILHA[0],y:PREP_PILHA[1],txt:'Preparativos: a lenha da fogueira'};}
let prepCena=null;
// [quadro, duracao (s), movimento(u 0..1) -> {dx,dy,rot,sx,sy}]
const CENA_BORIN=[[0,.9,u=>({dy:7*(1-u)-Math.abs(Math.sin(u*Math.PI*3))*1.2})],[1,.8,u=>({rot:Math.sin(u*Math.PI*4)*.02})],
  [2,.7,u=>({dy:-Math.abs(Math.sin(u*Math.PI*2))*3})],[3,.75,u=>({rot:Math.sin(u*Math.PI*6)*.07*u,dx:-2*u})],
  [4,.45,u=>({dx:-8*u,dy:-9*Math.sin(u*Math.PI)+6*u,rot:-.3*u})],[5,.85,u=>({sy:1-.14*Math.sin(Math.min(1,u*3)*Math.PI),dy:0})],
  [6,.95,u=>({dy:-Math.abs(Math.sin(u*Math.PI*4))*1.6})],[7,.85,u=>({sy:1+.05*Math.sin(u*Math.PI)})]];
const CENA_PEGA=[[1,.45,u=>({})],[2,.3,u=>({dx:1.5*u})],[3,.7,u=>({dx:Math.sin(u*40)*.9})],
  [4,.75,u=>({dy:-Math.sin(u*Math.PI)*1})],[5,.55,u=>({dy:Math.sin(u*Math.PI)*1.2})],[6,.65,u=>({})],[7,1,u=>({sy:1+.04*Math.sin(u*Math.PI*2)})]];
const cenaDur=C=>C.reduce((a,c)=>a+c[1],0);
function cenaQuadro(C,t){let a=0;for(const c of C){if(t<a+c[1])return {q:c[0],u:(t-a)/c[1],o:c[2]((t-a)/c[1]),ini:a};a+=c[1];}const c=C[C.length-1];return {q:c[0],u:1,o:c[2](1),ini:a-c[1]};}   // cena animada tocando (o Jux fica parado): {tipo, t, ...}
const PONTO_LENHA={id:'prep_lenha',x:PREP_PILHA[0],y:PREP_PILHA[1]-6,r:0};if(NA_VILA)V.pontos.push(PONTO_LENHA);
// caminho do porco em volta da fogueira (cada trecho reto e livre, acima dos postes e fora das pedras do fogo)
const CAMINHO_PORCO=[[596,632],[646,644],[662,682],[702,701],[742,704],[784,701],[824,682],[846,646],[888,640],[906,668]];
// proximo ponto: o vizinho (antes/depois no caminho) mais longe do Jux; num susto corre mais rapido
function porcoEscolhe(susto){const i=caca.i,c=[i-1,i+1].filter(k=>k>=0&&k<CAMINHO_PORCO.length);
  let melhor=c[0],md=-1;for(const k of c){const [x,y]=CAMINHO_PORCO[k],dd=Math.hypot(x-hero.x,y-hero.y);if(dd>md){md=dd;melhor=k;}}
  caca.alvo=melhor;caca.estado='corre';caca.rapido=!!susto;}
function porcoAnda(ax,ay,dd,st){st=Math.min(st,dd);bacon.x+=ax/dd*st;bacon.y+=ay/dd*st;caca.dist+=st;caca.vx=ax/dd;caca.vy=ay/dd;
  if(Math.abs(ax)>.5)caca.dir=ax<0?-1:1;caca.lado=Math.abs(ax)>=Math.abs(ay)*.6;}
const caca={on:false,toques:0,susto:0,provoca:0,vx:0,vy:0,dir:1,pega:null,dist:0,lado:true,fuga:0,final:false};
// onde o porco pode andar: a praca (acima dos postes do portao), a passagem por baixo da fogueira (entre os postes),
// fora do circulo de pedras da fogueira (antes ele entrava nas pedras e ficava preso tremendo) e longe do Bino
const porcoArea=(x,y)=>x>=574&&x<=916&&y>=626&&y<=((x>672&&x<802)?702:678);
const foraDoFogo=(x,y)=>((x-742)/74)**2+((y-648)/45)**2>1;
const porcoOk=(x,y)=>porcoArea(x,y)&&foraDoFogo(x,y)&&livre(x,y)&&Math.hypot(x-PREP_PEGA[0],y-PREP_PEGA[1])>34;
const binoLenha={on:false,x:0,y:0,dist:0,falou:0,olha:'direita'};
// abre a tarefa ao falar (antes da loja e das missoes)
function prepAbre(id){if(!emPreparo()||prepCena)return false;
  if(id==='vovo'){const f=prepFaltam();if(!f.length)return false;
    fala={linhas:[['Vovó Hilda','Ainda '+(f.length===1?'falta uma coisa':'faltam '+f.length+' coisas')+', forasteiro: '+f.map(k=>PREP_NOMES[k][0].toLowerCase()+PREP_NOMES[k].slice(1)).join('; ')+'.'],['Vovó Hilda','Hmpf. O festival não se arruma sozinho.']],i:0,letras:0,fim:null};som(SOM.ui_vez,.5);return true;}
  if(id==='borin'&&!prepFeita('borin')){fala={linhas:[['Borin','FORASTEIRO! Segura essa escada pra mim? Não, a outra ponta!'],['Jux','Seguro. Mas eu não me responsabilizo pela gravidade.']],i:0,letras:0,
    fim:()=>{prepCena={tipo:'borin',t:0};}};som(SOM.ui_vez,.5);return true;}
  if(id==='bacon'&&!prepFeita('pao')&&!caca.on){fala={linhas:[['Jux','Sir Bacon. Isso na sua boca é o pão da Ingrid?'],['Sir Bacon','…Oinc.'],['✦','Ele dispara pela praça! Corra (Shift) e encoste no Sir Bacon 3 vezes.']],i:0,letras:0,
    fim:()=>{caca.on=true;caca.toques=0;caca.provoca=0;caca.final=false;caca.fuga=0;caca.cansa=0;caca.rota=null;
      // caminho de ida: se esta no chiqueiro, vai ate a cerca, PULA e atravessa a vila correndo ate a praca
      caca.ida=(bacon.y>730&&bacon.x<420)?[[300,774],[300,706,'pulo'],[430,704],[560,690],[646,644]]:[[646,644]];caca.idaT=0;caca.i=1;caca.estado='parado';caca.corridas=0;
      SEG.vaiPara=[PREP_PEGA[0],PREP_PEGA[1]];SEG.chegou=false;}};som(SOM.ui_vez,.5);return true;}
  if(id==='prep_lenha'&&!prepFeita('lenha')&&!binoLenha.on){fala={linhas:[['Oskar','Hm. A lenha da fogueira. Pesada.'],['Bino','…Eu levo.'],['✦','Acompanhe o Bino até a fogueira.']],i:0,letras:0,
    fim:()=>{binoLenha.indo=true;binoLenha.dist=0;binoLenha.falou=0;SEG.vaiPara=[PREP_PILHA[0]-30,676];SEG.chegou=false;}};som(SOM.ui_vez,.5);return true;}
  return false;}

// ===================== PREPARATIVOS NOS BAIRROS (5A, 2026-12-02; vila2_preparo.js de tools/cut_preparo2.py + cut_borin_escada2.py) =====================
// parte 2 (REFEITA no estilo novo, ref/vila2/borin_escada2.png): o BORIN espera na praca perto da saida da Forja com a escada no ombro;
// falando com ele, ele ANDA ate o poste de lampiao da direita, APOIA a escada no poste, sobe, amarra as bandeirinhas e cai na neve.
// O Jux segura a escada (fica na frente dela olhando para cima). Enquanto o Borin esta na praca, a Forja fica so com a bigorna.
const P2D=window.JUX_PREPARO2||{},P2I=imgsQuando(P2D,faseCap2('volta','preparo','noite','ataque'));   // preparativos, festival, ronda e brinde
const emPreparo2=()=>NOVO2&&!!(JOGO.cap2&&JOGO.cap2.fase==='preparo');
const borinNaPraca2=()=>emPreparo2()&&!prepFeita('borin');
// no mundo da praca (px da imagem / 1,8): o poste de lampiao de BAIXO a direita, na frente da fogueira (img 943-992 x 757-883 =
// mundo 524-551 x 421-491). O pe da escada fica a esquerda dele e a ponta de cima encosta no lampiao (topo_escada do recorte: a folha
// e virada para a direita, como aqui). O Borin chega pela esquerda. (2026-12-02: os postes de cima ficavam atras do minimapa,
// da barraca ou da copa da arvore)
const B2_SEGURA=[506,500],B2_LADO=[580,500];   // onde o Jux segura a escada e para onde ele sai na queda (os dois no chao andavel)
const B2_PE=[508,492],B2_INICIO=[420,470],B2_PARA=[474,492];
const B2=P2D.borin2||null,B2I=P2I.borin2;
const b2={x:B2_INICIO[0],y:B2_INICIO[1],q:0,fase:'espera',t:0,dist:0,esp:false};
const PONTO_BORIN2={id:'prep_borin2',x:b2.x,y:b2.y,r:0};if(REGIAO==='praca')V.pontos.push(PONTO_BORIN2);
// quadros: 0-5 andando com a escada; 6-11 apoia e sobe; 12-17 a queda. [quadro, segundos]
const B2_SOBE=[[6,.7],[7,.8],[8,.7],[9,.7],[10,1.4],[11,1.1]],B2_CAI=[[12,.55],[13,.35],[14,1.0],[15,1.1],[16,.9],[17,1.3]];
let BLOQ2=[];   // retangulos que o Jux nao atravessa (o Borin e a escada) [x0,y0,x1,y1]
// CAMINHO COM FOLGA (2026-12-02, 'ele sai batendo em tudo'): quem anda sozinho na cena (Borin, Sir Bacon, Bino) passa LONGE das coisas
// (folga de lado e na frente), e o caminho e alisado: de cada ponto vai reto ate o ponto mais longe que ainda se ve com folga.
const CLG={};
function clOk(x,y,f){return livre(x,y)&&livre(x-f,y)&&livre(x+f,y)&&livre(x,y-f*.5)&&livre(x,y+f*.4)&&livre(x-f*.7,y-f*.4)&&livre(x+f*.7,y-f*.4);}
function caminhoLivre(x0,y0,x1,y1,f){f=f||10;const sv=BLOQ2;BLOQ2=[];const W=Math.ceil(V.w/4),H=Math.ceil(V.h/4);
  let G=CLG[f];if(!G){G=CLG[f]=new Uint8Array(W*H);for(let gy=0;gy<H;gy++)for(let gx=0;gx<W;gx++)G[gy*W+gx]=clOk(gx*4+2,gy*4+2,f)?1:0;}
  const cel=(x,y)=>{const gx=clamp(Math.floor(x/4),0,W-1),gy=clamp(Math.floor(y/4),0,H-1);if(G[gy*W+gx])return gy*W+gx;
    for(let r=1;r<8;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++)if(xx>=0&&yy>=0&&xx<W&&yy<H&&G[yy*W+xx])return yy*W+xx;return -1;};
  const a=cel(x0,y0),b=cel(x1,y1);if(a<0||b<0){BLOQ2=sv;return null;}
  const vem=new Int32Array(W*H).fill(-1);vem[a]=a;const fila=[a];let h=0;const viz=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(h<fila.length){const k=fila[h++];if(k===b)break;const kx=k%W,ky=(k/W)|0;
    for(const [ex,ey] of viz){const nx=kx+ex,ny=ky+ey;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(vem[n]>=0||!G[n])continue;if(ex&&ey&&(!G[ky*W+nx]||!G[ny*W+kx]))continue;vem[n]=k;fila.push(n);}}
  if(vem[b]<0){BLOQ2=sv;return null;}
  const pts=[];for(let k=b;k!==a;k=vem[k])pts.push([(k%W)*4+2,((k/W)|0)*4+2]);pts.reverse();pts.push([x1,y1]);
  // alisa: reto enquanto o trecho inteiro tem folga
  const ve=(ax,ay,bx,by)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay)/3);for(let i=1;i<n;i++){const u=i/n;const gx=Math.floor((ax+(bx-ax)*u)/4),gy=Math.floor((ay+(by-ay)*u)/4);if(gx<0||gy<0||gx>=W||gy>=H||!G[gy*W+gx])return false;}return true;};
  const out=[];let cx=x0,cy=y0,i=0;while(i<pts.length){let j=pts.length-1;while(j>i&&!ve(cx,cy,pts[j][0],pts[j][1]))j--;out.push(pts[j]);cx=pts[j][0];cy=pts[j][1];i=j+1;}
  BLOQ2=sv;return out;}
// tenta a maior folga que cabe (as passagens estreitas, como a saida da Forja, nao aceitam folga grande)
function caminhoBom(x0,y0,x1,y1,fs){for(const f of fs||[12,9,7,5]){const R=caminhoLivre(x0,y0,x1,y1,f);if(R)return R;}return fazCaminho(x0,y0,x1,y1);}
// caminho do Borin de volta: ate a saida da praca para a Forja (V.saidas, pagina forja.html), um pouco alem da borda (sai de cena andando)
function b2RotaForja(){const s=(V.saidas||[]).find(q=>(q.pagina||'').startsWith('forja'));if(!s)return null;const sv=BLOQ2;BLOQ2=[];
  const R=caminhoBom(b2.x,b2.y,s.x,s.y);BLOQ2=sv;if(!R)return null;R.push([s.x+(s.x>V.w/2?30:s.x<30?-30:0),s.y+(s.y<30?-30:s.y>V.h-30?30:0)]);return R;}
// um passo do Borin andando (vx,vy suavizados escolhem a folha: de lado, de frente ou de costas; ref/vila2/borin_escada3.png)
function b2Anda(ax,ay,d,st){b2.x+=ax/d*st;b2.y+=ay/d*st;b2.dist+=st;const k=.12;b2.vx=(b2.vx||0)*(1-k)+ax/d*k;b2.vy=(b2.vy||0)*(1-k)+ay/d*k;
  const lado=Math.abs(b2.vx)>Math.abs(b2.vy)*.9,n=Math.floor(b2.dist/6)%6;
  if(lado){b2.folha='lado';b2.q=n;if(Math.abs(b2.vx)>.05)b2.esp=b2.vx<0;}else if(b2.vy>0){b2.folha='fc';b2.q=n;b2.esp=false;}else{b2.folha='fc';b2.q=6+n;b2.esp=false;}}
// SEM TELETRANSPORTE (2026-12-02, 'o Bino ta do outro lado do mapa e aparece do lado da missao'): quando uma cena chama o Bino, ele
// SAI DE ONDE ESTA (o Bino morador da praca, BINM) e vai andando; quando a cena acaba, o morador continua de onde o Bino parou
function binoDaqui(){if(typeof BINM!=='undefined'&&BINM&&!SEG.ativo){SEG.ativo=true;SEG.x=BINM.x;SEG.y=BINM.y;SEG.trilha=[];SEG.olha='baixo';SEG.dist=0;}}
function binoDevolve(){if(typeof BINM!=='undefined'&&BINM){BINM.x=SEG.x;BINM.y=SEG.y;BINM.rota=null;BINM.est='para';BINM.t=0;BINM.dur=1.5;}}
function heroVai2(p){hero.alvo={x:p[0],y:p[1]};hero._ad=1e9;hero._at=0;hero.alvoLonge=false;hero.pontoAlvo=null;}
function b2Seq(S,tt){let a=0;for(const [q,d] of S){if(tt<a+d)return q;a+=d;}return null;}
const b2Dur=S=>S.reduce((a,c)=>a+c[1],0);
function prep2Abre(id){if(id!=='prep_borin2'||!borinNaPraca2()||b2.fase!=='espera')return false;
  fala={linhas:[['Borin','FORASTEIRO! A Vovó quer bandeirinha até no nariz do porco. Me ajuda a segurar essa escada?'],['Jux','Seguro. Mas eu não me responsabilizo pela gravidade.'],['Borin','Hah! Vem comigo, no poste ali.']],i:0,letras:0,
    fim:()=>{b2.fase='anda';b2.t=0;}};
  hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);return true;}
function prep2Passo(dt){if(window.__testePrep){const s=JSON.stringify(JOGO.cap2);if(s!==prep2Passo.ult){prep2Passo.ult=s;try{sessionStorage.setItem('jux_teste_prep',s);}catch(e){}}}
  if(!emPreparo2())return;BLOQ2=[];
  if(REGIAO!=='praca')return;
  if(prepFeita('borin')&&b2.fase!=='volta'&&b2.fase!=='fim'){b2.fase='fim';}
  PONTO_BORIN2.x=b2.x;PONTO_BORIN2.y=b2.y;PONTO_BORIN2.r=(borinNaPraca2()&&b2.fase==='espera')?30:0;
  const cena=['anda','sobe','cai'].includes(b2.fase);
  if(cena){for(const k in teclas)teclas[k]=false;}   // o Jux anda sozinho pelo hero.alvo (caminhando de verdade, com colisao)
  if(b2.fase==='espera'){b2.q=0;b2.esp=false;b2.folha='lado';}
  else if(b2.fase==='anda'){const ax=B2_PARA[0]-b2.x,ay=B2_PARA[1]-b2.y,d=Math.hypot(ax,ay),st=Math.min(d,30*dt);
    // o Jux vai ANDANDO (hero.alvo) ate a frente da escada (B2_SEGURA: chao andavel; abaixo de y 500 ja e a borda de pedras)
    if(!b2.hVai){b2.hVai=true;heroVai2(B2_SEGURA);}
    const hd=Math.hypot(B2_SEGURA[0]-hero.x,B2_SEGURA[1]-hero.y);
    if(d>.5)b2Anda(ax,ay,d,st);
    else if(hd<=4||!hero.alvo){b2.folha='lado';b2.fase='sobe';b2.t=0;hero.alvo=null;hero.olha='cima';}}
  else if(b2.fase==='sobe'){b2.t+=dt;hero.olha='cima';const q=b2Seq(B2_SOBE,b2.t);if(q==null){b2.fase='cai';b2.t=0;}else b2.q=q;}
  else if(b2.fase==='cai'){b2.t+=dt;const q=b2Seq(B2_CAI,b2.t);
    // o Jux da uns passos para o lado, ANDANDO (a escada cai e o Borin vem parar onde ele estava)
    if(!b2.hSai){b2.hSai=true;heroVai2(B2_LADO);}
    if(!hero.alvo)hero.olha='esquerda';
    if(q===14&&!b2.puf){b2.puf=true;poeiraNeve(B2_PE[0]-30,B2_PE[1],36);abSom('impacto');clarao=Math.max(clarao,.08);}
    if(q==null){b2.fase='fala';b2.q=17;fala={linhas:[['Borin','…EU ESTOU BEM! As bandeirinhas também! É isso que importa!'],['Jux','Dez de dez na aterrissagem.'],
      ['Borin','Hah! Agora de volta pra forja. Hoje à noite eu quero ver você dançar, forasteiro!']],i:0,letras:0,fim:()=>{prepConclui('borin');b2.fase='volta';b2.x=B2_PARA[0];b2.y=B2_PARA[1];b2.dist=0;b2.vx=0;b2.vy=0;b2.rota=b2RotaForja();}};}
    else b2.q=q;}
  else if(b2.fase==='volta'){   // volta para a FORJA pelo chao andavel (fazCaminho: desvia da arvore, das barracas e dos postes) e sai pela saida dela
    const R=b2.rota;if(!R||!R.length){b2.fase='fim';return;}
    const [tx,ty]=R[0],ax=tx-b2.x,ay=ty-b2.y,d=Math.hypot(ax,ay),st=Math.min(d,32*dt);
    if(d<1)R.shift();else b2Anda(ax,ay,d,st);}
  // o Borin e a escada sao solidos (o Jux nao passa por cima deles)
  if(b2.fase==='espera'||b2.fase==='volta')BLOQ2.push([b2.x-9,b2.y-4,b2.x+9,b2.y+2]);}   // na cena o Jux anda sozinho: nada no caminho dele
function b2Desenha(){const FC=b2.folha==='fc'&&(b2.fase==='anda'||b2.fase==='volta'),D=FC?P2D.borin2fc:B2,I=FC?P2I.borin2fc:B2I;if(!D||!I||!I.complete)return;const s=D.escala,x=(b2.fase==='espera'||b2.fase==='anda'||b2.fase==='volta')?b2.x:B2_PE[0],y=(b2.fase==='espera'||b2.fase==='anda'||b2.fase==='volta')?b2.y:B2_PE[1];
  const esp=(b2.fase==='espera'||b2.fase==='anda'||b2.fase==='volta')?b2.esp:false;
  const dy=b2.fase==='espera'?-Math.abs(Math.sin(t*1.6))*.4:0;
  p2Desenha(FC?'borin2fc':'borin2',b2.q,x,y,esp,dy);}
// o que desenhar na praca (entra na lista de npcs, pela altura do pe)
function prep2Desenhos(){if(!emPreparo2()||REGIAO!=='praca'||b2.fase==='fim')return [];const L=[];
  const y=(b2.fase==='espera'||b2.fase==='anda'||b2.fase==='volta')?b2.y:B2_PE[1];
  L.push([y,b2Desenha]);
  if(b2.fase==='espera'&&!prepFeita('borin'))L.push([2000,()=>{if(!fala)prepMarca(b2.x+2,b2.y-66);}]);
  return L;}
// ===================== 5A-3: O SIR BACON E O PAO (estilo novo, 2026-12-02; tools/cut_bacon_pao.py) =====================
// Na PRACA: o Sir Bacon (que saiu do Chiqueiro) provoca com o pao da Ingrid na boca, no caminho entre a arvore e a fogueira. Falando com
// ele, ele dispara: corre pela VOLTA em volta da fogueira e dos bancos (CAM3, so chao andavel) sempre para o lado mais longe do Jux; a cada
// toque leva um susto (pula) e arranca; depois de umas corridas fica cansado (ofegando). No 3o toque ele corre para o canto onde o BINO
// (veio andando do lado do Jux) espera agachado, e o Bino pega ele no ar. Depois o porco vai andando para casa (Chiqueiro) e o Bino leva o pao.
const CAM3=[[300,356],[400,354],[504,356],[506,394],[506,432],[400,436],[300,432],[298,394]];   // volta fechada (mundo da praca)
const B3_PEGA=[262,440],B3_INICIO=[506,394],B3_I0=3;   // ponto 3 da volta, a direita dos bancos (atras da fogueira as chamas e a moca do trico cobriam o porco)
const b3={x:B3_INICIO[0],y:B3_INICIO[1],fase:'espera',t:0,i:1,alvo:null,toques:0,susto:0,corridas:0,dist:0,esp:false,folha:'acoes',q:0,vx:0,vy:0,rota:null,brota:null};
const PONTO_BACON3={id:'prep_bacon3',x:b3.x,y:b3.y,r:0};if(REGIAO==='praca')V.pontos.push(PONTO_BACON3);
const baconNaPraca3=()=>emPreparo2()&&!prepFeita('pao');
// silhuetas (sombra) das folhas do mundo novo: lore, todo morador e bicho tem sombra (so o Jux nao)
const P2SIL={};function p2Sil(k){if(P2SIL[k]!==undefined)return P2SIL[k];const I=P2I[k];if(!I||!I.complete)return null;
  const c=document.createElement('canvas');c.width=I.width;c.height=I.height;const g=c.getContext('2d');g.drawImage(I,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,c.width,c.height);return P2SIL[k]=c;}
// desenha o quadro q da folha k em (x,y) com sombra deitada no chao (D: w,h,ancora,escala; atlas em uma fila)
// SONS POR QUADRO (2026-12-02, 'faltam os detalhezinhos de som: o Borin caindo da escada, o caldeirao da Ingrid mexendo... da imersao'):
// cada folha das cenas novas toca o som da acao quando o quadro MUDA; o volume cai com a distancia do Jux (some longe de 260).
const SQ=(()=>{const a=n=>arq('assets/sfx/novos/'+n),v=n=>arq('assets/vila/'+n);
  const S={passo:[0,1,2,3].map(i=>v('passo_neve_'+i)),escada:a('escada_range'),baque:a('lenha_baque'),pano:a('pano_mexe'),saco:a('saco_cai'),
    saquinho:a('saquinho'),folhas:a('tartarok_folhas'),whoosh:a('whoosh'),bwhoosh:a('bino_whoosh'),neve:a('neve_pancada'),borbulha:a('sapo_borbulha'),
    sopa:a('som_ingrid_sopa'),gole:a('gole'),caneca:a('caneca_brinde'),tico_ri:a('tico_risada')};
  const P=['passo',.32],PL=['passo',.18],PB=['passo',.45];   // passo normal / leve (Vovo, porco) / pesado (Bino com o feixe)
  return {S,T:{
    borin2:{0:[['escada',.25]],1:[P],4:[P],6:[['pano',.4],['escada',.35]],7:[['baque',.45]],8:[['escada',.5]],9:[['escada',.5]],10:[['pano',.45]],
      12:[['escada',.7]],13:[['whoosh',.6]],15:[['neve',.8]],16:[['pano',.4]]},
    borin2fc:{1:[P],4:[P],7:[P],10:[P]},
    vovo_anda:{1:[PL],4:[PL],7:[PL],10:[PL],13:[PL],16:[PL]},
    lenha_anda:{1:[PB],4:[PB],7:[PB],10:[PB],13:[PB],16:[PB]},
    lenha_acoes:{1:[['pano',.4]],4:[['saco',.55]],7:[['pano',.4]],8:[['bwhoosh',.6]]},
    brinde_pao:{2:[['whoosh',.3]],3:[['caneca',.3]],4:[['gole',.4]],5:[['pano',.25]]},brinde_hid:{2:[['whoosh',.3]],3:[['caneca',.35]],4:[['gole',.45]],5:[['pano',.3]]},
    brinde_velho:{2:[['pano',.3]],3:[['caneca',.3]],4:[['gole',.4]]},brinde_moca:{2:[['whoosh',.25]],3:[['caneca',.3]],4:[['gole',.35]],5:[['pano',.2]]},
    brinde_oskar:{1:[['pano',.3]],2:[['caneca',.35]],3:[['gole',.7]],5:[['caneca',.25]]},brinde_tico:{1:[['neve',.25]],2:[['whoosh',.35],['tico_ri',.4]],3:[['neve',.5]],4:[['gole',.3]],5:[['tico_ri',.5]]},
    bacon_anda:{1:[PL],3:[PL]},bacon_corre:{1:[PL],4:[PL]},
    jux_colher:{1:[['pano',.35]],2:[['folhas',.55]],4:[['folhas',.5]],5:[['folhas',.45]],7:[['saquinho',.6]],8:[['saquinho',.5]],10:[['pano',.4]]},
    ingrid_ensopado:{1:[['saquinho',.55]],2:[['borbulha',.7]],3:[['pano',.3]],4:[['sopa',.3]],5:[['borbulha',.3]],6:[['gole',.5]],8:[['sopa',.6]],10:[['sopa',.55]]}}};})();
const SQ_ULT={};
function somQuadro(k,q,x,y){if(SQ_ULT[k]===q)return;SQ_ULT[k]=q;const L=SQ.T[k]&&SQ.T[k][q];if(!L)return;
  const d=Math.hypot(hero.x-x,hero.y-y);if(d>260)return;const f=d<60?1:1-(d-60)/200;
  for(const [n0,v] of L){const n=(n0==='folhas'&&REGIAO!=='floresta')?'pano':n0;const s=SQ.S[n];som(Array.isArray(s)?s[(Math.random()*s.length)|0]:s,v*f);}}
function p2Desenha(k,q,x,y,esp,dy){const D=P2D[k],I=P2I[k];if(!D||!I||!I.complete)return;somQuadro(k,q,x,y);const s=D.escala,S=p2Sil(k);
  if(S){ctx.save();ctx.globalAlpha=.32;ctx.translate(x,y+.5);ctx.transform(1,0,-.35,.26,0,0);ctx.scale(esp?-s:s,s);ctx.drawImage(S,q*D.w,0,D.w,D.h,-D.ancora[0],-D.ancora[1],D.w,D.h);ctx.restore();}
  ctx.save();ctx.translate(x,y+(dy||0));ctx.scale(esp?-s:s,s);ctx.drawImage(I,q*D.w,0,D.w,D.h,-D.ancora[0],-D.ancora[1],D.w,D.h);ctx.restore();}
function b3Anda(ax,ay,d,st,folha){b3.x+=ax/d*st;b3.y+=ay/d*st;b3.dist+=st;const k=.25;b3.vx=b3.vx*(1-k)+ax/d*k;b3.vy=b3.vy*(1-k)+ay/d*k;
  const lado=Math.abs(b3.vx)>Math.abs(b3.vy)*.9,n=Math.floor(b3.dist/(folha==='anda'?2.6:5))%(folha==='anda'?4:6);b3.folha=folha;
  if(folha==='anda'){b3.q=(lado?(b3.vx<0?1:2):(b3.vy>0?0:3))*4+n;b3.esp=false;return;}
  if(lado){b3.q=n;b3.esp=b3.vx<0;}else if(b3.vy>0){b3.q=6+n;b3.esp=false;}else{b3.q=12+n;b3.esp=false;}}
// no meio de um trecho, so pode seguir ou voltar pelo MESMO trecho (senao cortava caminho por cima dos bancos)
function b3Escolhe(susto){const i=b3.i,c=b3.emNo!==false?[(i+CAM3.length-1)%CAM3.length,(i+1)%CAM3.length]:[b3.i,b3.alvo];let m=c[0],md=-1;
  for(const k of c){const [x,y]=CAM3[k],dd=Math.hypot(x-hero.x,y-hero.y);if(dd>md){md=dd;m=k;}}b3.alvo=m;b3.estado='corre';b3.rapido=!!susto;b3.emNo=false;}
function prep3Abre(id){if(id!=='prep_bacon3'||!baconNaPraca3()||b3.fase!=='espera')return false;if(typeof oinc==='function')oinc(.85);
  fala={linhas:[['Jux','Sir Bacon. Isso na sua boca é o pão da Ingrid?'],['Sir Bacon','…Oinc.'],['✦','Ele dispara pela praça! Corra (Shift) e encoste no Sir Bacon 3 vezes.']],i:0,letras:0,
    fim:()=>{b3.emNo=true;b3.fase='caca';b3.estado='susto';b3.t=0;b3.toques=0;b3.corridas=0;b3.susto=0;b3.final=false;b3.i=B3_I0;
      // o Bino vem do lado do Jux e vai, ANDANDO pelo chao, ate o canto onde vai esperar o porco
      if(typeof SEG!=='undefined'&&BIN){binoDaqui();SEG.cena=true;b3.brota=null;b3.binoVai=true;}}};
  hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);return true;}
function prep3Passo(dt){if(!emPreparo2()||REGIAO!=='praca')return;
  PONTO_BACON3.x=b3.x;PONTO_BACON3.y=b3.y;PONTO_BACON3.r=(baconNaPraca3()&&b3.fase==='espera')?28:0;
  // o Bino: rota pelo chao ate o canto, um ponto por vez (SEG.vaiPara)
  if(b3.binoVai&&SEG.ativo){if(!b3.brota){const sv=BLOQ2;BLOQ2=[];b3.brota=caminhoBom(SEG.x,SEG.y,B3_PEGA[0],B3_PEGA[1])||[B3_PEGA];BLOQ2=sv;}
    if(!SEG.vaiPara||SEG.chegou){if(b3.brota.length){SEG.vaiPara=b3.brota.shift();SEG.chegou=false;}else{b3.binoVai=false;b3.binoEspera=true;SEG.oculto=true;}}}
  if(b3.binoEspera||b3.fase==='pega')BLOQ2.push([B3_PEGA[0]-12,B3_PEGA[1]-5,B3_PEGA[0]+12,B3_PEGA[1]+2]);
  if(b3.fase==='espera'){b3.folha='acoes';b3.q=Math.floor(t*7)%6;b3.esp=hero.x<b3.x;return;}
  if(b3.fase==='caca'){const d=Math.hypot(b3.x-hero.x,b3.y-hero.y);b3.susto=Math.max(0,b3.susto-dt);
    if(b3.estado==='susto'){b3.t+=dt;b3.folha='acoes';b3.q=12+Math.min(5,Math.floor(b3.t/.09));b3.esp=hero.x>b3.x;if(b3.t>=.54){b3Escolhe(true);}return;}
    if(b3.final){   // corrida final: pela volta ate o canto de baixo a esquerda e dali para o Bino
      if(!b3.rota){b3.rota=[];let k=b3.i;if(b3.emNo===false){k=b3.alvo;b3.rota.push(CAM3[k]);}   // termina o trecho em que esta
        if(!Number.isInteger(k)||k<0||k>=CAM3.length)k=0;   // (demo) k estragado deixava o laco de baixo rodando para sempre (a tela travava)
        const N=CAM3.length,fw=(6-k+N)%N,bw=(k-6+N)%N,st=fw<=bw?1:-1;   // e vai pelo lado mais curto da volta ate o canto do Bino
        if(!Number.isInteger(k)||k<0||k>=N)k=0;for(let g=0;k!==6&&g<N;g++){k=(k+st+N)%N;b3.rota.push(CAM3[k]);}b3.rota.push([B3_PEGA[0]+30,B3_PEGA[1]]);}
      const [tx,ty]=b3.rota[0],ax=tx-b3.x,ay=ty-b3.y,dd=Math.hypot(ax,ay);
      if(dd<2){if(b3.rota.length===1&&!b3.binoEspera){b3.folha='acoes';b3.q=Math.floor(t*7)%6;b3.esp=true;return;}b3.rota.shift();
        if(!b3.rota.length){b3.fase='pega';b3.t=0;baloes.length=0;}return;}
      b3Anda(ax,ay,dd,Math.min(dd,125*dt),'corre');return;}
    if(d<16&&b3.susto<=0){b3.toques++;b3.susto=.7;b3.corridas=0;abSom('whoosh');balao(b3,b3.toques<3?'OINC!':'OINC?!');if(typeof oinc==='function')oinc(.8);
      if(b3.toques>=3){b3.final=true;b3.rota=null;return;}b3.estado='susto';b3.t=0;return;}
    if(b3.estado==='cansado'){b3.tt-=dt;b3.folha='acoes';b3.q=6+Math.floor(t*6)%6;b3.esp=hero.x<b3.x;if(b3.tt<=0)b3.estado='parado';return;}
    if(b3.estado==='parado'){b3.folha='acoes';b3.q=Math.floor(t*7)%6;b3.esp=hero.x<b3.x;if(d<90)b3Escolhe(false);return;}
    if(b3.estado==='corre'){const [tx,ty]=CAM3[b3.alvo],ax=tx-b3.x,ay=ty-b3.y,dd=Math.hypot(ax,ay),v=b3.rapido?140:100;
      if(dd<=v*dt){b3.x=tx;b3.y=ty;b3.i=b3.alvo;b3.emNo=true;b3.rapido=false;b3.corridas++;
        if(b3.corridas>=4){b3.estado='cansado';b3.tt=1.8;b3.corridas=0;balao(b3,'(ofegante)');}
        else if(d<90)b3Escolhe(false);else b3.estado='parado';}
      else b3Anda(ax,ay,dd,v*dt,'corre');}
    return;}
  if(b3.fase==='pega'){b3.t+=dt;for(const k in teclas)teclas[k]=false;
    const S=[[6,.35],[7,.3],[8,.55],[9,.8],[10,.9],[11,1.3]];let a=0,q=null;for(const [qq,dd] of S){if(b3.t<a+dd){q=qq;break;}a+=dd;}
    if(q===8&&!b3.puf){b3.puf=true;poeiraNeve(B3_PEGA[0]+16,B3_PEGA[1],18);abSom('impacto');if(typeof oinc==='function')oinc(1);}
    if(q==null){b3.fase='fala';b3.bq=11;
      fala={linhas:[['Bino','…Pão.'],['Jux','Devolve o pão, Sir. Hoje à noite você ganha um laço novo. É uma negociação justa.'],['Sir Bacon','…Oinc.'],['Bino','…Eu levo pra Ingrid.']],i:0,letras:0,
        fim:()=>{prepConclui('pao');b3.fase='casa';b3.x=B3_PEGA[0]+14;b3.y=B3_PEGA[1]+3;b3.dist=0;b3.vx=0;b3.vy=0;
          // os dois voltam ANDANDO pelo chao: o porco para o Chiqueiro (saida das Casas) e o Bino logo atras, com o pao
          const s=(V.saidas||[]).find(q=>(q.pagina||'').startsWith('casas'));const sv=BLOQ2;BLOQ2=[];
          b3.rota=s?(caminhoBom(b3.x,b3.y,s.x,s.y,[9,7,5])||[]).concat([[s.x-30,s.y]]):[];b3.trilha=[];
          b3.binoEspera=false;SEG.cena=true;SEG.ativo=true;SEG.oculto=false;SEG.x=B3_PEGA[0];SEG.y=B3_PEGA[1];SEG.vaiPara=[B3_PEGA[0],B3_PEGA[1]];SEG.chegou=true;SEG.trilha=[];
          b3.binoSai=true;b3.binoSaiT=0;SEG.velMax=44;BLOQ2=sv;}};}
    else b3.bq=q;return;}
  if(b3.fase==='casa'){const R=b3.rota;if(!R||!R.length){b3.fase='fim';}else{const [tx,ty]=R[0],ax=tx-b3.x,ay=ty-b3.y,dd=Math.hypot(ax,ay);
      if(dd<1)R.shift();else b3Anda(ax,ay,dd,Math.min(dd,44*dt),'anda');}}
  if(b3.fase==='casa'){const T=b3.trilha,u=T[T.length-1];if(!u||Math.hypot(b3.x-u[0],b3.y-u[1])>2)T.push([b3.x,b3.y]);}
  if(b3.binoSai&&SEG.ativo){b3.binoSaiT+=dt;const T=b3.trilha||[];   // o Bino vai atras do porco pelo rastro dele, uns 26 passos atras
    let acc=0,alvo=null;for(let i=T.length-1;i>0;i--){acc+=Math.hypot(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]);if(acc>=26){alvo=T[i-1];break;}}
    if(b3.binoSaiT>.8&&alvo){if(!SEG.vaiPara||Math.hypot(SEG.vaiPara[0]-alvo[0],SEG.vaiPara[1]-alvo[1])>3){SEG.vaiPara=[alvo[0],alvo[1]];SEG.chegou=false;}}
    if(b3.fase==='fim'){const fimP=T[T.length-1];if(fimP){SEG.vaiPara=[fimP[0],fimP[1]];if(Math.hypot(SEG.x-fimP[0],SEG.y-fimP[1])<3){b3.binoSai=false;SEG.vaiPara=null;binoDevolve();SEG.cena=false;SEG.velMax=null;}}else{b3.binoSai=false;binoDevolve();SEG.cena=false;SEG.velMax=null;}}}}
function b3Desenha(){if(b3.fase==='fim'||b3.fase==='pega'||b3.fase==='fala')return;
  const k=b3.folha==='corre'?'bacon_corre':b3.folha==='anda'?'bacon_anda':'bacon_acoes';
  if(k==='bacon_anda'){const F=P2D.bacon_anda,I=P2I.bacon_anda;if(!F||!I||!I.complete)return;const S=p2Sil('bacon_anda');
    if(S){ctx.save();ctx.globalAlpha=.32;ctx.translate(b3.x,b3.y+.5);ctx.transform(1,0,-.35,.26,0,0);ctx.drawImage(S,b3.q*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);ctx.restore();}
    ctx.drawImage(I,b3.q*F.w,0,F.w,F.h,b3.x-F.ax*F.s,b3.y-F.ay*F.s,F.w*F.s,F.h*F.s);return;}
  p2Desenha(k,b3.q,b3.x,b3.y,b3.esp);}
function prep3Desenhos(){if(!emPreparo2()||REGIAO!=='praca')return [];const L=[];
  if(b3.fase!=='fim'&&(baconNaPraca3()||b3.fase==='casa'))L.push([b3.y,b3Desenha]);
  if(b3.binoEspera&&b3.fase!=='pega'&&b3.fase!=='fala')L.push([B3_PEGA[1],()=>p2Desenha('bino_pega',Math.floor(t*5)%6,B3_PEGA[0],B3_PEGA[1],false)]);   // (antes ficava junto da pegada: 'o Bino continua agachado')
  if(b3.fase==='pega'||b3.fase==='fala')L.push([B3_PEGA[1],()=>p2Desenha('bino_pega',b3.fase==='pega'?b3.bq:11,B3_PEGA[0],B3_PEGA[1],false)]);
  if(b3.fase==='espera'&&baconNaPraca3())L.push([2000,()=>{if(!fala)prepMarca(b3.x,b3.y-30);}]);
  return L;}
// ===================== 5A-4: A LENHA (estilo novo, 2026-12-02; tools/cut_bino_lenha.py) =====================
// Na PRACA, embaixo a direita da fogueira: o OSKAR (parado, com o feixe dele no ombro) e um FEIXE de toras no chao. Falando com ele, o Bino
// vem do lado do Jux ANDANDO ate o feixe, agacha e levanta, leva ate a frente da fogueira (so anda com o Jux perto, conversando por
// baloes), joga as toras no fogo (as chamas sobem) e volta para o lado do Jux. O Oskar da praca (andarilho) fica parado aqui enquanto isso.
const B4_SPOT=[468,452],B4_FOGO=[370,412],B4_OSK=[520,448];   // onde o Bino pega o feixe / de onde joga no fogo / o Oskar (mundo da praca)
const b4={fase:'espera',t:0,x:B4_SPOT[0],y:B4_SPOT[1],q:0,dist:0,vx:0,vy:0,folha:'acoes',esp:false,rota:null,falou:0};
const PONTO_LENHA4={id:'prep_lenha4',x:B4_OSK[0],y:B4_OSK[1],r:0};if(REGIAO==='praca')V.pontos.push(PONTO_LENHA4);
const lenhaNaPraca4=()=>emPreparo2()&&!prepFeita('lenha');
let FOGO_BOOST=1;   // a fogueira da praca maior (lenha nova); volta devagar
function b4Anda(ax,ay,d,st){b4.x+=ax/d*st;b4.y+=ay/d*st;b4.dist+=st;const k=.2;b4.vx=b4.vx*(1-k)+ax/d*k;b4.vy=b4.vy*(1-k)+ay/d*k;
  const lado=Math.abs(b4.vx)>Math.abs(b4.vy)*.9,n=Math.floor(b4.dist/4.5)%6;b4.folha='anda';
  if(lado){b4.q=n;b4.esp=b4.vx<0;}else if(b4.vy>0){b4.q=6+n;b4.esp=false;}else{b4.q=12+n;b4.esp=false;}}
function prep4Abre(id){if(id!=='prep_lenha4'||!lenhaNaPraca4()||b4.fase!=='espera')return false;
  fala={linhas:[['Oskar','Hm. A lenha da fogueira. Pesada.'],['Bino','…Eu levo.']],i:0,letras:0,
    fim:()=>{b4.fase='vem';if(typeof SEG!=='undefined'&&BIN){binoDaqui();SEG.cena=true;b4.rota=null;}}};
  hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);return true;}
function prep4Passo(dt){FOGO_BOOST=Math.max(b4.fase==='fim'||prepFeita('lenha')?1.12:1,FOGO_BOOST-dt*.08);
  if(!emPreparo2()||REGIAO!=='praca')return;
  PONTO_LENHA4.r=(lenhaNaPraca4()&&b4.fase==='espera')?30:0;
  if(lenhaNaPraca4()||['leva','joga','fala','volta'].includes(b4.fase))BLOQ2.push([B4_OSK[0]-9,B4_OSK[1]-4,B4_OSK[0]+9,B4_OSK[1]+2]);
  if(b4.fase==='espera'){if(lenhaNaPraca4())BLOQ2.push([B4_SPOT[0]+10,B4_SPOT[1]-5,B4_SPOT[0]+34,B4_SPOT[1]+2]);return;}
  if(b4.fase==='vem'){   // o Bino vem andando (pelo chao, com folga) ate o lado esquerdo do feixe
    if(!SEG.ativo)return;if(!b4.rota)b4.rota=caminhoBom(SEG.x,SEG.y,B4_SPOT[0],B4_SPOT[1])||[B4_SPOT];
    if(!SEG.vaiPara||SEG.chegou){if(b4.rota.length){SEG.vaiPara=b4.rota.shift();SEG.chegou=false;}else{SEG.oculto=true;SEG.vaiPara=null;b4.fase='pega';b4.t=0;}}return;}
  if(b4.fase==='pega'){b4.t+=dt;b4.folha='acoes';b4.esp=false;b4.q=Math.min(5,Math.floor(b4.t/.45));
    if(b4.q===3&&!b4.som){b4.som=true;abSom('impacto');}
    if(b4.t>=2.9){b4.fase='leva';b4.x=B4_SPOT[0];b4.y=B4_SPOT[1];b4.dist=0;b4.rota=caminhoBom(b4.x,b4.y,B4_FOGO[0],B4_FOGO[1])||[B4_FOGO];}return;}
  if(b4.fase==='leva'){const R=b4.rota,perto=Math.hypot(hero.x-b4.x,hero.y-b4.y)<80;
    if(!R.length){b4.fase='joga';b4.t=0;b4.folha='acoes';return;}
    const [tx,ty]=R[0],ax=tx-b4.x,ay=ty-b4.y,d=Math.hypot(ax,ay);
    if(d<1){R.shift();return;}
    if(perto){b4Anda(ax,ay,d,Math.min(d,30*dt));
      if(b4.falou===0){b4.falou=1;balao(hero,'Quer ajuda?');setTimeout(()=>balao(b4,'…Não.'),1300);}
      else if(b4.falou===1&&Math.hypot(B4_FOGO[0]-b4.x,B4_FOGO[1]-b4.y)<60){b4.falou=2;balao(hero,'Você carrega isso e eu carrego a conversa.');setTimeout(()=>balao(b4,'…Hm.'),1800);}}
    else{b4.q=b4.q%6+(b4.folha==='anda'?Math.floor(b4.q/6)*6:0);if(Math.random()<dt*.25)balao(b4,'…');}   // espera o Jux (parado no quadro em que estava)
    return;}
  if(b4.fase==='joga'){b4.t+=dt;b4.x=B4_FOGO[0];b4.y=B4_FOGO[1];b4.esp=false;b4.folha='acoes';
    const S=[[6,.5],[7,.55],[8,.25],[9,.35],[10,.7],[11,1.2]];let a=0,q=null;for(const [qq,dd] of S){if(b4.t<a+dd){q=qq;break;}a+=dd;}
    if(q===9&&!b4.fogo){b4.fogo=true;FOGO_BOOST=1.6;abSom('impacto');clarao=Math.max(clarao,.25);
      for(let i=0;i<26;i++)poeira.push({x:403+rnd(-12,12),y:372-rnd(0,16),vx:rnd(-40,40),vy:rnd(-90,-20),v:0});}
    if(q==null){b4.fase='fala';b4.q=11;
      fala={linhas:[['✦','O Bino joga a lenha na fogueira. As chamas sobem alto.'],['Bino','…Pronto.'],['Jux','Você carregou uma floresta e nem suou.'],['Bino','…Suei por dentro.']],i:0,letras:0,
        fim:()=>{prepConclui('lenha');b4.fase='volta';SEG.cena=true;SEG.ativo=true;SEG.oculto=false;SEG.x=B4_FOGO[0];SEG.y=B4_FOGO[1];SEG.vaiPara=null;SEG.chegou=true;SEG.trilha=[];
          // o Oskar da praca volta a andar de onde esta (sem pular de lugar)
          const o=(typeof ANDV!=='undefined')&&ANDV.find(n=>n.id==='oskar');if(o){o.x=B4_OSK[0];o.y=B4_OSK[1];o.rota=null;}}};}
    else b4.q=q;return;}
  if(b4.fase==='volta'){   // o Bino volta andando para o lado do Jux e entra no grupo
    const tx=hero.x-22,ty=hero.y+2;SEG.vaiPara=[tx,ty];if(Math.hypot(SEG.x-tx,SEG.y-ty)<6){SEG.vaiPara=null;binoDevolve();SEG.cena=false;b4.fase='fim';}}}
function b4Desenha(){if(b4.folha==='anda')p2Desenha('lenha_anda',b4.q,b4.x,b4.y,b4.esp);else p2Desenha('lenha_acoes',b4.q,b4.fase==='joga'||b4.fase==='fala'?B4_FOGO[0]:B4_SPOT[0],b4.fase==='joga'||b4.fase==='fala'?B4_FOGO[1]:B4_SPOT[1],false);}
function oskar4Desenha(){const F=P2D.oskar_acoes,I=P2I.oskar_acoes;if(!F||!I||!I.complete)return;const q=[0,0,1,0][Math.floor(t/.8)%4];
  const S=p2Sil('oskar_acoes');if(S){ctx.save();ctx.globalAlpha=.32;ctx.translate(B4_OSK[0],B4_OSK[1]+.5);ctx.transform(1,0,-.35,.26,0,0);ctx.drawImage(S,q*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);ctx.restore();}
  ctx.drawImage(I,q*F.w,0,F.w,F.h,B4_OSK[0]-F.ax*F.s,B4_OSK[1]-F.ay*F.s,F.w*F.s,F.h*F.s);}
const oskarNaPraca4=()=>emPreparo2()&&REGIAO==='praca'&&(lenhaNaPraca4()||b4.fase==='fala');
function prep4Desenhos(){if(!emPreparo2()||REGIAO!=='praca')return [];const L=[];
  if(oskarNaPraca4())L.push([B4_OSK[1],oskar4Desenha]);
  if(lenhaNaPraca4()&&(b4.fase==='espera'||b4.fase==='vem'))L.push([B4_SPOT[1],()=>p2Desenha('feixe',0,B4_SPOT[0],B4_SPOT[1],false)]);
  if(['pega','leva','joga','fala'].includes(b4.fase))L.push([b4.fase==='pega'?B4_SPOT[1]:b4.fase==='leva'?b4.y:B4_FOGO[1],b4Desenha]);
  if(b4.fase==='espera'&&lenhaNaPraca4())L.push([2000,()=>{if(!fala)prepMarca(B4_OSK[0],B4_OSK[1]-56);}]);
  return L;}
// ===================== 5B: A RONDA DO FESTIVAL (2026-12-02; PLANO_MUNDO_NOVO.md 5B-3) =====================
// De noite a Vovo so faz o brinde depois de uma tarefa em CADA bairro (lista no canto). R1: a Vovo explica a ronda nas Casas e vai
// ANDANDO para a praca (folha vovo_anda de tools/cut_vovo_ronda.py); la ela espera perto da fogueira. As tarefas entram uma por vez (R2-R8).
const RONDA_K=['frutas','ensopado','caneca','laco','guarda','lanterna','danca'];
const RONDA_NOMES={frutas:'Colher frutinhas-de-neve na Floresta',ensopado:'Levar as frutinhas para a Ingrid (Casas)',caneca:'Buscar a caneca do brinde com o Borin (Forja)',
  laco:'Pôr o laço azul no Sir Bacon (Chiqueiro)',guarda:'Levar ensopado ao guarda (Portão)',lanterna:'Acender a lanterna da Rainha (Altar)',danca:'Dançar com o Tico na fogueira (Praça)'};
const RONDA_DEST={frutas:['floresta',633,244],ensopado:['casas',574,163],caneca:['forja',493.3,241.1],laco:['chiqueiro',430,412],guarda:['portao',428,226],
  lanterna:['altar',401,168],danca:['praca',274,404]};
const rondaT=()=>{if(!JOGO.cap2)return {};JOGO.cap2.ronda=JOGO.cap2.ronda||{};return JOGO.cap2.ronda;};
const rondaAtiva=()=>NOVO2&&!!(JOGO.cap2&&JOGO.cap2.fase==='noite'&&JOGO.cap2.ronda&&JOGO.cap2.ronda.on);
const rondaFeita=k=>!!(JOGO.cap2&&JOGO.cap2.ronda&&JOGO.cap2.ronda[k]);
const rondaFaltam=()=>RONDA_K.filter(k=>!rondaFeita(k));
function rondaConclui(k){rondaT()[k]=true;salvaJogo();som(SOM.ui_vez,.7);const f=rondaFaltam().length;
  aviso('✔ '+RONDA_NOMES[k]+(f?'  ·  faltam '+f:'  ·  tudo pronto! A Vovó Hilda espera na fogueira da praça'),'#7dffa8');}
function listaRonda(){return rondaAtiva()?RONDA_K.map(k=>[RONDA_NOMES[k],rondaFeita(k)]):null;}
// destino da estrela: a proxima tarefa (ou a Vovo, nas Casas antes de comecar / na praca no fim)
function destinoRonda(){if(!MAPA2||!JOGO.cap2||JOGO.cap2.fase!=='noite')return null;
  if(!(JOGO.cap2.ronda&&JOGO.cap2.ronda.on))return {reg:'casas',x:478.9,y:381.1,txt:'Fale com a Vovó Hilda: o festival começou'};   // (nao rondaAtiva: ela e falsa fora dos bairros)
  const f=rondaFaltam();if(!f.length)return {reg:'praca',x:VOVO_PRACA[0],y:VOVO_PRACA[1],txt:'Tudo pronto: volte à Vovó Hilda na fogueira (o brinde)'};
  const [reg,x,y]=RONDA_DEST[f[0]];return {reg,x,y,txt:'Ronda do festival: '+RONDA_NOMES[f[0]]};}
// ---- a Vovo: Casas -> praca, andando ----
const VOVO_PRACA=[560,405];   // a direita da fogueira, longe do Oskar, do cachorro e dos sentados (2026-12-02: 'nao deixa eles amontoados')
const vovoSaiu=()=>!!(JOGO.cap2&&JOGO.cap2.fase==='noite'&&JOGO.cap2.ronda&&JOGO.cap2.ronda.vovoSaiu);   // so na noite (robo da demo: de manha ela continuava 'fora' e os Cristais travavam)
const vovoFora=()=>NOVO2&&REGIAO==='casas'&&vovoSaiu()&&!(vovoR.anda&&REGIAO==='casas');
const vovoR={anda:false,x:0,y:0,rota:null,q:6,esp:false,dist:0,vx:0,vy:0,alvoFim:null};
function vovoAndaPasso(dt){const R=vovoR;if(!R.anda||!R.rota)return;
  if(!R.rota.length){R.anda=false;if(R.alvoFim)R.alvoFim();return;}
  const [tx,ty]=R.rota[0],ax=tx-R.x,ay=ty-R.y,d=Math.hypot(ax,ay);if(d<1){R.rota.shift();return;}
  const st=Math.min(d,26*dt);R.x+=ax/d*st;R.y+=ay/d*st;R.dist+=st;const k=.2;R.vx=R.vx*(1-k)+ax/d*k;R.vy=R.vy*(1-k)+ay/d*k;
  const n=Math.floor(R.dist/3.4)%6;if(Math.abs(R.vx)>Math.abs(R.vy)*.9){R.q=n;R.esp=R.vx<0;}else if(R.vy>0){R.q=6+n;R.esp=false;}else{R.q=12+n;R.esp=false;}}
function vovoAnda(x0,y0,x1,y1,fim){const R=vovoR;R.anda=true;R.x=x0;R.y=y0;R.dist=0;R.rota=caminhoBom(x0,y0,x1,y1)||[[x1,y1]];R.alvoFim=fim;}
function rondaComeca(){if(rondaAtiva())return;const T=rondaT();T.on=true;salvaJogo();
  abreFala('fest_ronda',()=>{T.vovoSaiu=true;salvaJogo();aviso('Nova tarefa: A ronda do festival (veja no canto da tela)','#ffe27a');
    if(REGIAO==='casas'){const o=(typeof ANDV!=='undefined')&&ANDV.find(n=>n.id==='vovo'),x=o?o.x:478.9,y=o?o.y:381.1,S=V.saidas.find(s=>s.id==='praca');
      vovoAnda(x,y,S?S.x:848.9,S?S.y+6:92,null);}});}
// na praca: a Vovo chega andando da entrada das Casas ate a fogueira (uma vez) e fica la
const PONTO_VOVO_P={id:'vovo_praca',x:VOVO_PRACA[0],y:VOVO_PRACA[1],r:0};if(REGIAO==='praca')V.pontos.push(PONTO_VOVO_P);
const vovoNaPraca=()=>NOVO2&&REGIAO==='praca'&&rondaAtiva()&&vovoSaiu();
// ---- R2 FLORESTA: colher frutinhas-de-neve (folha jux_colher de tools/cut_jux_colher.py) ----
// O arbusto grande de frutinhas vermelhas ao lado do caminho, a direita da ponte (floresta_v5.png ~1050,420). O Jux para no caminho,
// a direita dele, vira para a esquerda e colhe (a folha olha para a direita: vai espelhada). O arbusto continua com frutinhas (ele so pega um punhado).
const R2_ARB=[583,233],R2_PE=[633,244];   // o pe fica no chao andavel; o desenho agachado vai 9 mais perto do arbusto (a mao alcanca)
const PONTO_FRUTAS={id:'ronda_frutas',x:R2_ARB[0],y:R2_ARB[1],r:0};if(REGIAO==='floresta')V.pontos.push(PONTO_FRUTAS);
const r2={fase:'',t:0};
const R2_SEQ=[[0,.3],[1,.3],[2,.45],[3,.4],[4,.45],[5,.45],[3,.35],[4,.4],[6,.7],[7,.5],[8,.45],[9,.35],[10,.6],[11,.9]];
function r2Abre(id){if(id!=='ronda_frutas'||!rondaAtiva()||rondaFeita('frutas')||r2.fase)return false;
  r2.fase='vai';heroVai2(R2_PE);return true;}
function r2Passo(dt){if(REGIAO!=='floresta')return;PONTO_FRUTAS.r=rondaAtiva()&&!rondaFeita('frutas')&&!r2.fase?60:0;   // 60: parado na estrela (o pe, R2_PE) o ENTER ja colhe
  if(r2.fase==='vai'){if(Math.hypot(hero.x-R2_PE[0],hero.y-R2_PE[1])<2.5||!hero.alvo){hero.x=R2_PE[0];hero.y=R2_PE[1];hero.alvo=null;hero.colhe=true;r2.fase='colhe';r2.t=0;}return;}
  if(r2.fase==='colhe'){r2.t+=dt;if(r2.t>=b2Dur(R2_SEQ)){r2.fase='';hero.colhe=false;hero.olha='esquerda';
    fala={linhas:[['✦','Você colheu um punhado de frutinhas-de-neve. Estão geladas e brilham um pouco no escuro.'],['Jux','Frutinha que brilha no escuro. Ou é tempero mágico, ou é radioativa. Confio na Ingrid.'],['Bino','…É tempero.']],i:0,letras:0,
      fim:()=>rondaConclui('frutas')};som(SOM.ui_vez,.5);}}}
function r2Desenhos(){if(REGIAO!=='floresta')return [];const L=[];
  if(r2.fase==='colhe'){const q=b2Seq(R2_SEQ,r2.t);L.push([R2_PE[1],()=>p2Desenha('jux_colher',q==null?11:q,R2_PE[0]-9,R2_PE[1],true)]);}
  if(rondaAtiva()&&!rondaFeita('frutas')&&!r2.fase)L.push([2000,()=>{if(!fala)prepMarca(R2_ARB[0],R2_ARB[1]-26);}]);
  return L;}
// ---- R3 CASAS: a Ingrid faz o ensopado (folha ingrid_ensopado de tools/cut_ingrid_ensopado.py) ----
// De noite a Ingrid fica na frente da padaria com o CALDEIRAO no tripe a direita dela (o tempo todo: ele nao aparece do nada) e mexe
// o ensopado enquanto espera. Com as frutinhas (R2), o Jux entrega: ela joga no caldeirao, mexe, prova, serve a tigela (o Ensopado do
// Festival, bonus de comida) e enche o pote para o guarda (R6).
const R3_ING=[574,163],R3_JUX=[556,172];
const r3={fase:'',t:0};
const ingridNoite=()=>NOVO2&&REGIAO==='casas'&&noite2();
// (2026-12-06) o quadro 6 (prova, com DUAS colheres) saiu: ela ergue a colher (3) no lugar
const R3_SEQ=[[0,.7],[1,.8],[2,1.0],[3,.5],[4,.45],[5,.45],[4,.45],[5,.45],[3,1.0],[7,.9],[8,.9],[9,1.1],[10,1.0],[11,1.1]];
function r3Abre(id){if(id!=='ingrid'||!ingridNoite()||!rondaAtiva()||r3.fase)return false;
  if(!rondaFeita('frutas'))return false;   // ainda sem frutinhas: a fala de festa (pede as frutinhas da floresta)
  hero.alvo=null;hero.pontoAlvo=null;
  if(rondaFeita('ensopado')){fala={linhas:[['Ingrid','Mais um pouco? Hoje a panela não acaba!'],['Ingrid','E não esquece o pote do guarda, Jux. Ele está lá no portão, sozinho, com fome.']],i:0,letras:0,fim:null};som(SOM.ui_vez,.5);return true;}
  fala={linhas:[['Jux','Entrega especial: frutinhas-de-neve, colhidas por um especialista.'],['Ingrid','Você achou! E ainda geladinhas! Me dá, me dá!']],i:0,letras:0,fim:()=>{r3.fase='vai';heroVai2(R3_JUX);}};
  som(SOM.ui_vez,.5);return true;}
function r3Passo(dt){if(!ingridNoite())return;
  BLOQ2.push([R3_ING[0]+5,R3_ING[1]-5,R3_ING[0]+27,R3_ING[1]+2]);   // o caldeirao e o tripe
  if(r3.fase==='vai'){if(Math.hypot(hero.x-R3_JUX[0],hero.y-R3_JUX[1])<2.5||!hero.alvo){hero.x=R3_JUX[0];hero.y=R3_JUX[1];hero.alvo=null;hero.olha='direita';r3.fase='cena';r3.t=0;}return;}
  if(r3.fase==='cena'){hero.alvo=null;r3.t+=dt;const q=b2Seq(R3_SEQ,r3.t);
    if(q==null){r3.fase='';r3.plop=false;
      fala={linhas:[['✦','A Ingrid joga as frutinhas no caldeirão. O ensopado ferve, fica rosado e cheira a festa.'],['Ingrid','Perfeito! A primeira tigela é sua, herói.'],
        ['Jux','Isso tá bom demais. Se a Ordem tivesse provado, desistia do mal.'],['Ingrid','E este pote é pro guarda do portão. Ele não pode sair de lá nem hoje, coitado.'],
        ['✦','Você ganhou o Ensopado do Festival (bônus de comida nas próximas lutas) e o Pote de ensopado para o guarda.']],i:0,letras:0,
        fim:()=>{JOGO.cap2.pote=true;JOGO.cap2.ingrid=true;JOGO.buff={id:'ensopado',lutas:(ITENS.ensopado&&ITENS.ensopado.lutas)||5};rondaConclui('ensopado');}};som(SOM.ui_vez,.5);}}}
function r3Desenhos(){if(!ingridNoite())return [];let q;
  if(r3.fase==='cena'){q=b2Seq(R3_SEQ,r3.t);if(q==null)q=11;}else q=[4,4,5,5][Math.floor(t/.5)%4];   // esperando: mexe o caldeirao devagar
  const L=[[R3_ING[1],()=>p2Desenha('ingrid_ensopado',q,R3_ING[0],R3_ING[1],false)]];
  if(rondaAtiva()&&rondaFeita('frutas')&&!rondaFeita('ensopado')&&!r3.fase)L.push([2000,()=>{if(!fala)prepMarca(R3_ING[0],R3_ING[1]-40);}]);
  return L;}
// ---- R4 FORJA: o Borin faz a caneca do brinde e brinda com o Jux (folha borin_caneca de tools/cut_borin_caneca.py) ----
// De noite o Borin fica na bigorna dele (mesmo lugar de dia, a ancora e a base da bigorna) martelando. Falando com ele: ele termina a
// caneca da Vovo (aro em brasa, encaixa, esfria no balde), entrega, pega o hidromel e brinda com o Jux.
// v2 (2026-12-02, 'ele deve usar a bigorna do mapa'): a folha nao tem bigorna; o Borin fica a esquerda da bigorna do mapa de noite,
// com os pes onde o golpe do martelo (P2D.borin_caneca.golpe, medido nas faiscas) cai em cima dela (o MEIO do topo da bigorna; conferido montando os quadros sobre forja_noite.png: aro e martelo em cima da face)
const R4_BIG=[490,181],R4_JUX=[529,247];let R4_B=[467.5,222.4];
const r4={fase:'',t:0};
const borinNoite=()=>NOVO2&&REGIAO==='forja'&&noite2();
// SONS DA FORJA (2026-12-02, 'falta o barulho dele batendo na bigorna'): martelada (bigorna_*), aro encaixando, chiado + neve ao esfriar,
// caneca batendo no brinde, o gole e o abraco. Esperando, ele martela e o som vem mais fraco conforme o Jux esta longe.
const R4_SOM={aro:arq('assets/sfx/novos/aro_encaixa'),vapor:arq('assets/sfx/novos/salamandra_vapor'),neve:arq('assets/sfx/novos/neve_pancada'),
  tim:arq('assets/sfx/novos/caneca_brinde'),estalo:arq('assets/sfx/novos/costas_estalo'),risada:arq('assets/sfx/novos/borin_risada?v=2'),gole:arq('assets/sfx/novos/gole'),ahh:arq('assets/sfx/novos/borin_ahh?v=2'),abraco:arq('assets/sfx/novos/som_borin_abraco')};
function r4SomQuadro(q,vol){if(q===r4.qAnt)return;r4.qAnt=q;
  if(q===1)som(BIGORNA[(Math.random()*BIGORNA.length)|0],vol);
  else if(vol<.5)return;
  else if(q===2)som(R4_SOM.aro,.7);else if(q===3){som(SQ.S.passo[0],.35);setTimeout(()=>som(SQ.S.passo[2],.35),180);setTimeout(()=>{som(R4_SOM.neve,.6);som(R4_SOM.vapor,.65);},380);}
  else if(q===4){som(SQ.S.passo[1],.35);setTimeout(()=>som(SQ.S.passo[3],.35),180);}else if(q===8)som(R4_SOM.tim,.85);else if(q===9)som(R4_SOM.gole,.8);else if(q===10)som(R4_SOM.ahh,.9);}
const R4_SEQ1=[[0,.35],[1,.35],[0,.35],[1,.45],[2,.8],[3,1.6],[4,.8],[5,1.0]];
// ESFRIAR AO LADO DA BIGORNA (2026-12-02, 'a caneca fica tampada pela bigorna'): no quadro 3 ele da um passo para a esquerda e para a frente
// (0,35 s), enfia a caneca na neve ao lado do toco e volta no comeco do quadro 4
const R4_LADO=[-36,10];
function r4Desvio(){if(r4.fase!=='faz')return [0,0];const t0=2.3,t1=2.3+1.6,v=.35,tt=r4.t;let k=0;
  if(tt>=t0&&tt<t0+v)k=(tt-t0)/v;else if(tt>=t0+v&&tt<t1)k=1;else if(tt>=t1&&tt<t1+v)k=1-(tt-t1)/v;
  k=k*k*(3-2*k);return [R4_LADO[0]*k,R4_LADO[1]*k];}
const R4_ABR=[[0,.8],[1,.8],[2,1.1],[3,1.3],[4,1.0],[5,1.3]];
const R4_SEQ2=[[6,.7],[7,.9],[8,.8],[9,1.1],[10,.9],[11,1.2]];
function r4Abre(id){if(id!=='borin'||!borinNoite()||!rondaAtiva()||r4.fase)return false;hero.alvo=null;hero.pontoAlvo=null;
  if(rondaFeita('caneca')){fala={linhas:[['Borin','Mais um? HA! Daqui a pouco, forasteiro. Primeiro o brinde da Vovó.'],['Borin','Leva a caneca inteira até ela, hein. Sem beber no caminho.']],i:0,letras:0,fim:null};som(SOM.ui_vez,.5);return true;}
  fala={linhas:[['Borin','FORASTEIRO! Chegou na hora! A caneca da Vovó tá quase pronta. Olha só!']],i:0,letras:0,fim:()=>{r4.fase='vai';heroVai2(R4_JUX);}};som(SOM.ui_vez,.5);return true;}
function r4Passo(dt){if(!borinNoite())return;
  {const G=P2D.borin_caneca&&P2D.borin_caneca.golpe;if(G)R4_B=[R4_BIG[0]-G[0],R4_BIG[1]-G[1]];}
  BLOQ2.push([R4_B[0]-9,R4_B[1]-5,R4_B[0]+9,R4_B[1]+2]);   // o Borin
  if(r4.fase==='vai'){if(Math.hypot(hero.x-R4_JUX[0],hero.y-R4_JUX[1])<2.5||!hero.alvo){hero.x=R4_JUX[0];hero.y=R4_JUX[1];hero.alvo=null;hero.olha='esquerda';r4.fase='faz';r4.t=0;}return;}
  if(r4.fase==='faz'){hero.alvo=null;r4.t+=dt;const q=b2Seq(R4_SEQ1,r4.t);
    r4SomQuadro(q,.8);
    if(q==null){r4.fase='espera';r4.qAnt=null;
      fala={linhas:[['✦','O Borin martela o aro em brasa, encaixa na madeira e esfria no balde. Sobe um chiado e vapor.'],['Borin','Pronto! Pinho de Invernália e ferro da minha forja. A caneca do brinde da Vovó Hilda.'],
        ['Jux','Isso é uma caneca ou uma arma de cerco?'],['Borin','As duas coisas! Agora… UM BRINDE!']],i:0,letras:0,fim:()=>{r4.fase='brinda';r4.t=0;}};som(SOM.ui_vez,.5);}
    return;}
  if(r4.fase==='brinda'){hero.alvo=null;r4.t+=dt;const q=b2Seq(R4_SEQ2,r4.t);
    r4SomQuadro(q,.8);
    if(q==null){r4.fase='convida';r4.tim=false;
      fala={linhas:[['Borin','À espada que eu nunca consegui puxar! E ao forasteiro que puxou!'],['Jux','À espada que escolheu o cara mais bonito da vila.'],
        ['Borin','HA! Vem cá, forasteiro!']],i:0,letras:0,
        fim:()=>{r4.fase='vai2';const A=P2D.borin_abraco,J=A?A.jux[0]:36;r4.spot=[R4_B[0]-J,R4_B[1]];r4.rota=caminhoBom(hero.x,hero.y,r4.spot[0],r4.spot[1])||[r4.spot];r4.alvoR=null;}};som(SOM.ui_vez,.5);}
    return;}
  // O ABRACO DE URSO (2026-12-02, 'quero a animacao dele dando um abraco, estralando'): folha borin_abraco ESPELHADA (o Borin a direita,
  // ao lado da bigorna; o Jux chega andando pela esquerda). Estalo das costas quando ele levanta o Jux, gargalhada no balanco, tapinhas.
  if(r4.fase==='vai2'){const R=r4.rota;if(!hero.alvo||Math.hypot(hero.x-hero.alvo.x,hero.y-hero.alvo.y)<2.5){if(R.length)heroVai2(R.shift());
      else{hero.x=r4.spot[0];hero.y=r4.spot[1];hero.alvo=null;hero.olha='direita';hero.colhe=true;r4.fase='abraco';r4.t=0;r4.qa=-1;}}return;}
  if(r4.fase==='abraco'){hero.alvo=null;r4.t+=dt;const q=b2Seq(R4_ABR,r4.t);
    if(q!==r4.qa){r4.qa=q;if(q===0)som(SQ.S.passo[1],.45);if(q===1)som(SQ.S.pano,.6);if(q===2){som(SQ.S.whoosh,.4);som(R4_SOM.estalo,.95);setTimeout(()=>som(R4_SOM.estalo,.8),420);}
      if(q===3)som(R4_SOM.risada,.9);if(q===4){som(SQ.S.baque,.35);setTimeout(()=>som(SQ.S.baque,.35),300);}}
    if(q==null){r4.fase='';hero.colhe=false;hero.olha='direita';const J=P2D.borin_abraco?P2D.borin_abraco.jux[0]:36;hero.x=R4_B[0]-J-4;
      fala={linhas:[['✦','O Borin dá um abraço que estala três costelas. Das boas.'],['Jux','…Acho que agora eu estou dois centímetros mais alto.'],['Bino','…Os dois exageram.'],
        ['✦','Você recebeu a Caneca do Brinde. A Vovó Hilda espera na fogueira da praça.']],i:0,letras:0,fim:()=>{JOGO.cap2.caneca=true;rondaConclui('caneca');}};som(SOM.ui_vez,.5);}}}
function r4Desenhos(){if(!borinNoite())return [];let q;
  if(r4.fase==='faz'){q=b2Seq(R4_SEQ1,r4.t);if(q==null)q=5;}else if(r4.fase==='espera')q=5;else if(r4.fase==='brinda'){q=b2Seq(R4_SEQ2,r4.t);if(q==null)q=11;}else if(r4.fase==='convida'||r4.fase==='vai2')q=11;
  else if(r4.fase==='abraco'){const qa=b2Seq(R4_ABR,r4.t);return [[R4_B[1],()=>p2Desenha('borin_abraco',qa==null?5:qa,R4_B[0],R4_B[1],true)]];}
  else if(rondaFeita('caneca'))q=6;else{q=[0,0,1,1][Math.floor(t/.32)%4];const dd=Math.hypot(hero.x-R4_B[0],hero.y-R4_B[1]);if(dd<220)r4SomQuadro(q,Math.max(.12,.6*(1-dd/220)));}   // esperando: martela (com som)
  // o TOCO da bigorna (do proprio mapa de noite) fica na frente das pernas dele: ele esta de pe ATRAS da bigorna (contorno do toco, px/1,8)
  const toco=()=>{if(!MAPA.complete)return;ctx.save();ctx.beginPath();[[866,376],[920,376],[930,394],[934,424],[918,434],[868,434],[856,424],[858,394]].forEach(([x,y],i)=>i?ctx.lineTo(x/K,y/K):ctx.moveTo(x/K,y/K));
    ctx.clip();ctx.drawImage(MAPA,850,370,90,70,850/K,370/K,90/K,70/K);ctx.restore();};
  const [ddx,ddy]=r4Desvio();const L=[[R4_B[1]+ddy,()=>{p2Desenha('borin_caneca',q,R4_B[0]+ddx,R4_B[1]+ddy,false);if(!ddx)toco();}]];
  if(rondaAtiva()&&!rondaFeita('caneca')&&!r4.fase)L.push([2000,()=>{if(!fala)prepMarca(R4_B[0],R4_B[1]-66);}]);
  return L;}
// ---- R5 CHIQUEIRO: o laco do festival no Sir Bacon (folha bacon_laco de tools/cut_bacon_laco.py; o Jux agachado = jux_colher) ----
// De noite o Sir Bacon esta fora da lama, no patio do celeiro (perto do feno). Falando com ele: ele foge brincando para a esquerda,
// derrapa e senta desconfiado; o Jux vai ANDANDO ate ele, agacha e amarra o laco grande com o sininho; ele estufa o peito e da um oinc.
const R5_A=[430,412],R5_B=[352,418],R5_JUX=[370,420];   // no caminho aberto abaixo do poste do poco (2026-12-02: atras do carrinho nao dava para ver)   // longe do fazendeiro (235,284): nada de amontoar
const r5={fase:'',t:0,x:R5_A[0],y:R5_A[1],q:0,dist:0};
const baconNoite=()=>NOVO2&&REGIAO==='chiqueiro'&&noite2()&&rondaAtiva();
const PONTO_LACO={id:'ronda_laco',x:R5_A[0],y:R5_A[1],r:0};if(REGIAO==='chiqueiro')V.pontos.push(PONTO_LACO);
const R5_SOM={sino:arq('assets/sfx/novos/sininho')};
const R5_LACO=[[6,.9],[7,.9],[8,.9],[9,1.0],[10,.9],[11,1.2]];   // o Sir Bacon (de frente)
const R5_JX=[[1,.3],[2,.5],[3,1.0],[2,.6],[9,.5],[10,.5],[11,3.4]];   // o Jux: agacha, amarra, levanta, bate a neve
function r5Abre(id){if(id!=='ronda_laco'||!baconNoite()||rondaFeita('laco')||r5.fase)return false;hero.alvo=null;hero.pontoAlvo=null;
  fala={linhas:[['Jux','Sir Bacon. Noite de festa. Laço azul, sininho de floco de neve. Vamos ficar elegantes.'],['Sir Bacon','…Oinc?'],['Sir Bacon','OINC!']],i:0,letras:0,
    fim:()=>{r5.fase='foge';r5.t=0;r5.dist=0;abSom('oinc');}};som(SOM.ui_vez,.5);return true;}
function r5Passo(dt){if(!NOVO2||REGIAO!=='chiqueiro')return;PONTO_LACO.x=r5.x;PONTO_LACO.y=r5.y;
  PONTO_LACO.r=baconNoite()&&!rondaFeita('laco')&&!r5.fase?30:0;if(!baconNoite())return;
  if(rondaFeita('laco')&&!r5.fase){r5.x=R5_B[0];r5.y=R5_B[1];}
  BLOQ2.push([r5.x-7,r5.y-3,r5.x+7,r5.y+2]);
  if(r5.fase==='foge'){r5.t+=dt;if(r5.t<.3){r5.q=1;return;}
    const ax=R5_B[0]-r5.x,ay=R5_B[1]-r5.y,d=Math.hypot(ax,ay);
    if(d<1.5){r5.fase='derrapa';r5.t=0;r5.q=4;som(SQ.S.neve,.4);return;}
    const st=Math.min(d,62*dt);r5.x+=ax/d*st;r5.y+=ay/d*st;r5.dist+=st;const n=Math.floor(r5.dist/7);r5.q=2+n%2;
    if(n!==r5.pn){r5.pn=n;som(SQ.S.passo[n%4],.18);}return;}
  if(r5.fase==='derrapa'){r5.t+=dt;if(r5.t>.6){r5.fase='senta';r5.q=5;r5.t=0;
      fala={linhas:[['Sir Bacon','(senta e encara você, desconfiado)'],['Jux','Calma, Sir. É só um laço. Ninguém vai te transformar em presunto hoje.'],['Sir Bacon','…oinc.']],i:0,letras:0,
        fim:()=>{r5.fase='vai';heroVai2(R5_JUX);}};}return;}
  if(r5.fase==='vai'){if(Math.hypot(hero.x-R5_JUX[0],hero.y-R5_JUX[1])<2.5||!hero.alvo){hero.x=R5_JUX[0];hero.y=R5_JUX[1];hero.alvo=null;hero.olha='esquerda';hero.colhe=true;r5.fase='laco';r5.t=0;r5.ql=-1;}return;}
  if(r5.fase==='laco'){hero.alvo=null;r5.t+=dt;const q=b2Seq(R5_LACO,r5.t);
    if(q!==r5.ql){r5.ql=q;if(q===7){som(SQ.S.pano,.6);som(R5_SOM.sino,.7);}if(q===9)som(R5_SOM.sino,.5);if(q===10)som(SQ.S.passo[1],.2);if(q===11){abSom('oinc');som(R5_SOM.sino,.6);}}
    if(q==null){r5.fase='';hero.colhe=false;hero.olha='esquerda';
      fala={linhas:[['✦','O Sir Bacon estufa o peito. O sininho de floco de neve faz plim a cada passo.'],['Jux','Agora sim. O porco mais elegante de Elyria.'],['Bino','…Mais elegante que você.'],['Jux','…Isso foi pessoal, Bino.']],i:0,letras:0,
        fim:()=>rondaConclui('laco')};som(SOM.ui_vez,.5);}}}
function r5Desenhos(){if(!baconNoite())return [];const L=[];let q;
  if(r5.fase==='laco'){q=b2Seq(R5_LACO,r5.t);if(q==null)q=11;const qj=b2Seq(R5_JX,r5.t);L.push([R5_JUX[1],()=>p2Desenha('jux_colher',qj==null?11:qj,R5_JUX[0]+9,R5_JUX[1],true)]);}
  else if(r5.fase)q=r5.q;else if(rondaFeita('laco'))q=[7,7,7,11][Math.floor(t/1.4)%4];else q=[0,0,0,5][Math.floor(t/1.6)%4];   // esperando: olha para tras (de vez em quando senta)
  const esp=(r5.fase==='foge'||r5.fase==='derrapa');   // fugindo para a esquerda: virado para a esquerda; parado/sentado: virado para o Jux (direita); de frente nao espelha
  L.push([r5.y,()=>p2Desenha('bacon_laco',q,r5.x,r5.y,esp)]);
  if(!rondaFeita('laco')&&!r5.fase)L.push([2000,()=>{if(!fala)prepMarca(r5.x,r5.y-30);}]);
  return L;}
// ---- R6 PORTAO: o guarda come o ensopado (folha guarda_ensopado de tools/cut_guarda_ensopado.py) ----
// De noite o guarda nao passeia: fica no posto, na frente do portao, tremendo de frio. Com o pote da Ingrid (R3), o Jux chega ao lado
// dele e entrega; ele abre, cheira, come, vira o pote, suspira, bate continencia e fica de guarda aquecido (o pote vazio no chao).
const R6_G=[428,226],R6_JUX=[454,234];
const r6={fase:'',t:0,ql:-1};
const guardaNoite=()=>NOVO2&&REGIAO==='portao'&&noite2()&&rondaAtiva();
const R6_SOM={ahh:arq('assets/sfx/novos/guarda_ahh'),brr:arq('assets/sfx/novos/guarda_brr')};
const R6_SEQ=[[1,.7],[2,.7],[3,.9],[4,.9],[5,1.0],[6,.8],[7,.8],[6,.6],[7,.6],[8,1.1],[9,1.2],[10,1.0],[11,1.0]];
function r6Abre(id){if(id!=='guarda'||!guardaNoite()||r6.fase)return false;hero.alvo=null;hero.pontoAlvo=null;
  if(rondaFeita('guarda')){fala={linhas:[['Guarda','Aquecido até a ponta da lança, herói. Agora nem a nevasca passa por mim.']],i:0,letras:0,fim:null};som(SOM.ui_vez,.5);return true;}
  if(!(JOGO.cap2||{}).pote)return false;   // ainda sem o pote: a fala de festa (ele pede comida)
  fala={linhas:[['Jux','Entrega especial da Ingrid. Ensopado do festival, ainda quente.'],['Guarda','…Pra mim? Ninguém nunca lembra do guarda.']],i:0,letras:0,
    fim:()=>{r6.fase='vai';heroVai2(R6_JUX);}};som(SOM.ui_vez,.5);return true;}
function r6Passo(dt){if(!guardaNoite())return;
  {const pg=V.pontos.find(q=>q.id==='portao');if(pg){pg.pri=rondaFeita('guarda')?20:-30;pg.r=r6.fase?0:30;}}   // robo da demo (2026-12-05): com o pote (e durante a cena dele comendo) o ENTER perto do guarda abria o portao grande (ia para a trilha)
  BLOQ2.push([R6_G[0]-7,R6_G[1]-4,R6_G[0]+7,R6_G[1]+2]);
  if(r6.fase==='vai'){if(Math.hypot(hero.x-R6_JUX[0],hero.y-R6_JUX[1])<2.5||!hero.alvo){hero.x=R6_JUX[0];hero.y=R6_JUX[1];hero.alvo=null;hero.olha='esquerda';r6.fase='come';r6.t=0;r6.ql=-1;}return;}
  if(r6.fase==='come'){hero.alvo=null;r6.t+=dt;const q=b2Seq(R6_SEQ,r6.t);
    if(q!==r6.ql){r6.ql=q;const S=SQ.S;
      if(q===3)som(S.saquinho,.5);if(q===4){som(R4_SOM?R4_SOM.tim:S.caneca,.35);som(S.borbulha,.35);}if(q===5)som(S.sopa,.4);
      if(q===6||q===7)som(S.gole,.45);if(q===8)som(S.gole,.8);if(q===9)som(R6_SOM.ahh,.85);if(q===10)som(S.pano,.6);if(q===11)som(S.baque,.3);}
    if(q==null){r6.fase='';
      fala={linhas:[['Guarda','…Isso é o melhor ensopado que eu já comi na vida. Diz pra Ingrid que eu casaria com essa panela.'],['Jux','Vou dizer exatamente isso. Palavra por palavra.'],
        ['Guarda','…Não diz.'],['✦','O guarda volta ao posto, aquecido. Nem a nevasca passa por ele hoje.']],i:0,letras:0,fim:()=>{JOGO.cap2.pote=false;rondaConclui('guarda');}};som(SOM.ui_vez,.5);}}}
function r6Desenhos(){if(!guardaNoite())return [];let q;
  if(r6.fase==='come'){q=b2Seq(R6_SEQ,r6.t);if(q==null)q=11;}
  else if(rondaFeita('guarda'))q=11;
  else{q=0;if(Math.floor(t/4)!==r6.brr){r6.brr=Math.floor(t/4);const d=Math.hypot(hero.x-R6_G[0],hero.y-R6_G[1]);if(d<150&&Math.random()<.5)som(R6_SOM.brr,.5*(1-d/150));}}   // tremendo de frio (as vezes: brrr)
  const L=[[R6_G[1],()=>p2Desenha('guarda_ensopado',q,R6_G[0],R6_G[1],false)]];
  if((JOGO.cap2||{}).pote&&!rondaFeita('guarda')&&!r6.fase)L.push([2000,()=>{if(!fala)prepMarca(R6_G[0],R6_G[1]-58);}]);
  return L;}
// ---- R7 ALTAR: a lanterna da Rainha do Inverno (folhas altar_lanterna + jux_acende de tools/cut_altar_lanterna.py) ----
// De noite a lanterna fica APAGADA em cima do pedestal do altar (a noite toda: nao aparece do nada). O Jux para embaixo e a esquerda,
// de costas, puxa a espada de gelo, solta o raio (para cima e a direita) e a lanterna acende; depois ela fica acesa tremendo.
// v2 (2026-12-02, 'da pra fazer uma cena bem bonita por imagem'): a cena inteira e a folha lanterna_cena (o Jux, o raio, a explosao e a luz
// pintados juntos, tools/cut_lanterna_cena.py). Ancora = a base da lanterna no pedestal; o Jux fica onde a folha diz (P2D.lanterna_cena.jux)
const R7_L=[427,124];let R7_JUX=[401,168];
const R7_SEQ=[[0,.6],[1,.6],[2,.8],[3,.7],[4,.8],[5,.8],[6,.9],[7,.9],[8,1.0],[9,1.2],[10,.8],[11,1.0]];
const r7={fase:'',t:0,ql:-1};
const altarNoite=()=>NOVO2&&REGIAO==='altar'&&noite2()&&rondaAtiva();
const PONTO_LANT={id:'ronda_lanterna',x:R7_L[0],y:R7_L[1]+40,r:0};if(REGIAO==='altar')V.pontos.push(PONTO_LANT);
const R7_SOM={brilho:arq('assets/sfx/novos/magia_brilho'),gelo:arq('assets/sfx/novos/magia_gelo'),saque:arq('assets/sfx/novos/jux_kelvin_saque')};

function r7Abre(id){if(id!=='ronda_lanterna'||!altarNoite()||rondaFeita('lanterna')||r7.fase)return false;hero.alvo=null;hero.pontoAlvo=null;
  fala={linhas:[['Aurora','A lanterna da Rainha do Inverno, Portador. Fogo nenhum acende ela. Só o gelo.',1],['Jux','Gelo que acende lanterna. Faz todo o sentido. Em Elyria.']],i:0,letras:0,
    fim:()=>{const J=P2D.lanterna_cena&&P2D.lanterna_cena.jux;if(J)R7_JUX=[R7_L[0]+J[0],Math.max(R7_L[1]+J[1],166)];r7.fase='vai';heroVai2(R7_JUX);}};som(SOM.ui_vez,.5);return true;}
function r7Passo(dt){if(!NOVO2||REGIAO!=='altar')return;PONTO_LANT.r=altarNoite()&&!rondaFeita('lanterna')&&!r7.fase?34:0;if(!altarNoite())return;
  if(r7.fase==='vai'){if(Math.hypot(hero.x-R7_JUX[0],hero.y-R7_JUX[1])<2.5||!hero.alvo){hero.x=R7_JUX[0];hero.y=R7_JUX[1];hero.alvo=null;hero.olha='cima';hero.colhe=true;r7.fase='acende';r7.t=0;r7.ql=-1;r7.bum=false;}return;}
  if(r7.fase==='acende'){hero.alvo=null;r7.t+=dt;const q=b2Seq(R7_SEQ,r7.t);
    if(q!==r7.ql){r7.ql=q;if(q===1)som(R7_SOM.saque,.55);if(q===2)som(R7_SOM.brilho,.5);if(q===3)som(R7_SOM.gelo,.6);if(q===4){som(R7_SOM.gelo,.9);clarao=Math.max(clarao,.3);}
      if(q===5||q===9)som(R7_SOM.brilho,.75);if(q===10)som(SQ.S.pano,.5);}
    if(q==null){r7.fase='';r7.acesa=true;hero.colhe=false;hero.olha='cima';
      fala={linhas:[['✦','A lanterna da Rainha do Inverno se acende. Uma luz azul cobre o altar inteiro.'],['Aurora','Ela agradece, Portador. Faz mil anos que ninguém acende essa lanterna com gelo de verdade.',1],
        ['Jux','Mil anos sem acender? Então a conta de luz daqui é ótima.'],['Bino','…Bonito.']],i:0,letras:0,fim:()=>rondaConclui('lanterna')};som(SOM.ui_vez,.5);}}}
// LUZ DE VERDADE (2026-12-02, 'o raio nem chega na lanterna, recorte feio, nao da brilho azul'): o raio e desenhado pelo jogo, da ponta
// da espada ate o meio da lanterna (cresce, estala, explode em fagulhas); a lanterna acesa ganha um halo azul aditivo que pulsa, uma poca
// de luz no pedestal e flocos de luz subindo.
const r7Fag=[];
function r7Luz(k){if(k<=0)return;const lx=R7_L[0],ly=R7_L[1]-11,p=1+.08*Math.sin(t*5)+.05*Math.sin(t*13);
  ctx.save();ctx.globalCompositeOperation='lighter';
  let g=ctx.createRadialGradient(lx,ly,1,lx,ly,78*p);g.addColorStop(0,`rgba(120,200,255,${.55*k})`);g.addColorStop(.35,`rgba(70,150,255,${.22*k})`);g.addColorStop(1,'rgba(40,100,255,0)');
  ctx.fillStyle=g;ctx.fillRect(lx-80,ly-80,160,160);
  g=ctx.createRadialGradient(lx,ly,0,lx,ly,14*p);g.addColorStop(0,`rgba(235,250,255,${.9*k})`);g.addColorStop(1,'rgba(150,220,255,0)');ctx.fillStyle=g;ctx.fillRect(lx-15,ly-15,30,30);
  ctx.translate(lx,R7_L[1]+4);ctx.scale(1,.38);g=ctx.createRadialGradient(0,0,2,0,0,60*p);g.addColorStop(0,`rgba(120,200,255,${.4*k})`);g.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=g;ctx.fillRect(-62,-62,124,124);
  ctx.restore();}
function r7Raio(k,x0,y0,x1,y1){const n=10,pts=[];for(let i=0;i<=n;i++){const u=i/n*k,j=(i>0&&i<n)?(Math.random()-.5)*3.2:0;pts.push([x0+(x1-x0)*u+j,y0+(y1-y0)*u+j]);}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  for(const [w,c] of [[7,'rgba(80,160,255,.25)'],[3.5,'rgba(130,210,255,.6)'],[1.3,'rgba(240,252,255,1)']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
  const [ex,ey]=pts[pts.length-1],g=ctx.createRadialGradient(ex,ey,0,ex,ey,9);g.addColorStop(0,'rgba(240,252,255,.95)');g.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=g;ctx.fillRect(ex-9,ey-9,18,18);ctx.restore();}
function r7Fagulhas(dt){ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=r7Fag.length-1;i>=0;i--){const f=r7Fag[i];f.v+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;const a=1-f.v/f.d;if(a<=0){r7Fag.splice(i,1);continue;}
    ctx.fillStyle=`rgba(${f.c},${a})`;ctx.fillRect(f.x-f.s/2,f.y-f.s/2,f.s,f.s);}ctx.restore();}
function r7Desenhos(){if(!altarNoite())return [];const L=[];
  const acesa=rondaFeita('lanterna')||!!r7.acesa;
  if(r7.fase==='acende'){const q=b2Seq(R7_SEQ,r7.t);L.push([170,()=>p2Desenha('lanterna_cena',q==null?11:q,R7_L[0],R7_L[1],false)]);
    L.push([2000,()=>{const k=q==null?.7:q>=5?.75:q===4?Math.min(1,(r7.t-2.7)/.4):0;r7Luz(k);}]);return L;}   // a luz de verdade por cima (o mapa fica iluminado)
  const ql=acesa?3+Math.floor(t*6)%3:0;
  L.push([170,()=>p2Desenha('altar_lanterna',ql,R7_L[0],R7_L[1],false)]);
  L.push([2000,()=>{const agora=performance.now()/1000,dt=Math.min(.05,agora-(r7.ult||agora));r7.ult=agora;
    if(acesa){r7Luz(.7);if(Math.random()<dt*6)r7Fag.push({x:R7_L[0]+rnd(-6,6),y:R7_L[1]-14,vx:rnd(-5,5),vy:rnd(-20,-10),g:0,v:0,d:rnd(1.2,2),s:1.2,c:'200,235,255'});}
    r7Fagulhas(dt);if(!acesa&&!r7.fase&&!fala)prepMarca(R7_L[0],R7_L[1]-30);}]);
  return L;}
// ---- R8 PRACA: a danca do Tico e do Bino na fogueira (folha danca de tools/cut_danca.py) ----
// De noite o Tico espera do lado esquerdo da fogueira (longe da Vovo, do Oskar e dos sentados). Falando com ele, o Bino sai do lado do Jux
// ANDANDO ate o Tico e os dois dancam (a folha tem os dois); depois o Bino volta a seguir o Jux. Sons: risada do Tico, palmas, passos pesados.
const R8_B=[300,404];let R8_T=[274,404];   // entre o poco e a fogueira, a vista (em 292,440 o Tico ficava atras do lampiao)
const r8={fase:'',t:0,ql:-1,rota:null};
const pracaRonda=()=>NOVO2&&REGIAO==='praca'&&noite2()&&rondaAtiva();
const PONTO_TICO8={id:'ronda_danca',x:R8_T[0],y:R8_T[1],r:0};if(REGIAO==='praca')V.pontos.push(PONTO_TICO8);
const R8_SOM={ri:arq('assets/sfx/novos/tico_risada'),palmas:arq('assets/sfx/novos/palmas')};
const R8_SEQ=[[0,.9],[1,.7],[2,.9],[3,1.0],[4,.9],[5,1.3],[6,.7],[7,1.0],[8,.8],[9,.6],[8,.5],[9,.6],[10,1.0],[11,1.6]];
function r8Abre(id){if(id!=='ronda_danca'||!pracaRonda()||r8.fase)return false;hero.alvo=null;hero.pontoAlvo=null;
  if(rondaFeita('danca')){fala={linhas:[['Tico','De novo amanhã! E o Bino vai dançar ainda melhor!'],['Bino','…Não vai.']],i:0,letras:0,fim:null};som(SOM.ui_vez,.5);return true;}
  fala={linhas:[['Tico','JUX! Vem dançar perto da fogueira! O Bino também!'],['Bino','…Eu não danço.'],['Tico','TODO MUNDO dança no festival! Vem, grandão!']],i:0,letras:0,
    fim:()=>{r8.fase='vem';if(typeof SEG!=='undefined'&&SEG.ativo){SEG.cena=true;r8.rota=caminhoBom(SEG.x,SEG.y,R8_B[0],R8_B[1])||[R8_B];}else{r8.fase='danca';r8.t=0;}}};
  som(SOM.ui_vez,.5);return true;}
function r8Passo(dt){if(!NOVO2||REGIAO!=='praca')return;const D=P2D.danca;if(D&&D.tico)R8_T=[R8_B[0]+D.tico[0],R8_B[1]];
  PONTO_TICO8.x=R8_T[0];PONTO_TICO8.y=R8_T[1];PONTO_TICO8.r=pracaRonda()&&!r8.fase?30:0;if(!pracaRonda())return;
  BLOQ2.push([R8_T[0]-5,R8_T[1]-3,R8_T[0]+5,R8_T[1]+2]);
  if(r8.fase==='vem'){if(!SEG.vaiPara||SEG.chegou){if(r8.rota.length){SEG.vaiPara=r8.rota.shift();SEG.chegou=false;}else{SEG.oculto=true;SEG.vaiPara=null;r8.fase='danca';r8.t=0;r8.ql=-1;}}return;}
  if(r8.fase==='danca'){r8.t+=dt;const q=b2Seq(R8_SEQ,r8.t);
    if(q!==r8.ql){r8.ql=q;const S=SQ.S;
      if(q===0){som(S.pano,.5);som(R8_SOM.ri,.6);}if(q===1){som(S.passo[0],.3);som(S.neve,.3);}if(q===2){som(S.whoosh,.45);som(S.passo[2],.5);}if(q===3)som(R8_SOM.palmas,.7);
      if(q===4){som(S.bwhoosh,.5);setTimeout(()=>som(S.passo[3],.6),250);}if(q===5)som(R8_SOM.ri,.75);if(q===6){som(S.passo[1],.6);som(S.neve,.6);som(R8_SOM.ri,.6);}
      if(q===7){som(S.whoosh,.6);som(R8_SOM.ri,.7);}if(q===8||q===9)som(S.passo[(Math.random()*4)|0],.5);if(q===11)som(S.pano,.4);}
    if(q==null){r8.fase='fala';
      fala={linhas:[['Tico','VIU?! O Bino dança! O Bino DANÇA!'],['✦','O Bino dançou. É como ver uma montanha tentando ser uma folha. O Tico riu até cair na neve.'],
        ['Jux','Bino. Isso foi… lindo. Eu nunca vou esquecer.'],['Bino','…Ninguém viu nada.']],i:0,letras:0,
        fim:()=>{r8.fase='';if(typeof SEG!=='undefined'){SEG.oculto=false;SEG.x=R8_B[0];SEG.y=R8_B[1]+2;SEG.vaiPara=null;SEG.chegou=true;SEG.cena=false;}rondaConclui('danca');}};som(SOM.ui_vez,.5);}}}
function ticoParado(x,y){const D=P2D.tico_parado,I=P2I.tico_parado;if(!D||!I||!I.complete)return;const q=[0,0,0,1][Math.floor(t/.7)%4];
  ctx.drawImage(I,q*D.w,0,D.w,D.h,x-D.ax*D.s,y-D.ay*D.s,D.w*D.s,D.h*D.s);}
function r8Desenhos(){if(!pracaRonda())return [];const L=[];
  if(r8.fase==='danca'||r8.fase==='fala'){const q=r8.fase==='fala'?11:b2Seq(R8_SEQ,r8.t);L.push([R8_B[1],()=>p2Desenha('danca',q==null?11:q,R8_B[0],R8_B[1],false)]);}
  else L.push([R8_T[1],()=>{if(!r9OutroDesenha('tico',R8_T[0],R8_T[1]))ticoParado(R8_T[0],R8_T[1]);}]);
  if(!rondaFeita('danca')&&!r8.fase)L.push([2000,()=>{if(!fala)prepMarca(R8_T[0],R8_T[1]-32);}]);
  return L;}
// ---- R9 O BRINDE (folha vovo_brinde de tools/cut_vovo_ronda.py) ----
// Com as 7 tarefas feitas, a Vovo na fogueira pergunta se faz o brinde. O Jux entrega a caneca do Borin; ela olha, ergue para o ceu,
// fala para a Rainha do Inverno, bebe e sorri; o povo da praca responde 'A Rainha do Inverno!' (baloes) e todos bebem.
// No fim a aurora comeca a mudar de cor (o gancho da 5C, o ataque).
const R9_V=[440,432],R9_JUX=[466,437];   // o brinde na FRENTE da fogueira, a vista de todos (no canto do banco a Vovo ficava meio escondida)
const r9={fase:'',t:0,ql:-1,pt:null,bt:null};
// R9b O POVO BRINDANDO (folhas brinde_* de tools/cut_brinde_povo.py): quando a Vovo grita o brinde, os 4 moradores da praca erguem a
// caneca, gritam e bebem (cada um com um atrasinho, nao todos juntos); na fala 'Todos bebem' bebem de novo; no fim voltam ao normal.
const R9_POVO={pao:['brinde_pao',false,0],hidromel:['brinde_hid',true,.3],velho_cachimbo:['brinde_velho',false,.55],moca_trico:['brinde_moca',true,.15],oskar:['brinde_oskar',true,.4],tico:['brinde_tico',false,.1]};
const R9_PSEQ=[[0,.5],[1,.45],[2,.9],[3,1.0],[4,1.3],[5,1.6]],R9_BSEQ=[[2,.6],[3,.8],[4,1.4],[5,1.6]];
function r9PovoQ(v){const P=R9_POVO[v.id];if(!P||r9.pt==null||REGIAO!=='praca')return null;const d=t-r9.pt-P[2];if(d<0)return 0;
  const q=b2Seq(R9_PSEQ,d);if(q!=null)return q;
  if(r9.bt!=null){const q2=b2Seq(R9_BSEQ,t-r9.bt-P[2]*.6);if(q2!=null)return q2;}
  return [5,0][Math.floor((d+P[2]*3)/1.7)%2];}
// R9d EFEITOS (folhas brinde_fogo / brinde_fogos_azul / brinde_fogos_ouro de tools/cut_brinde_efeitos.py): no grito da Vovo a fogueira
// sobe numa labareda. Depois do brinde dela vem o SHOW DE FOGOS (2026-12-02 'subirem mais alto, camera acompanhar, 10 a 15 s'): a camera
// sobe para o alto da praca, os foguetes saem de baixo da tela e estouram la em cima (flocos de gelo azuis e esferas douradas), cada
// estouro clareia o ceu. O som e uma gravacao de fogos de verdade (fogos_show, 15 s) e cada estouro da tela cai num estouro da gravacao.
const R9_FSEQ=[[1,.35],[2,.45],[3,1.1],[4,.7],[5,.6]],R9_ESEQ=[[1,.12],[2,.18],[3,.55],[4,.9],[5,.7]],R9_SOBE=1.1;
const R9_FX={show:arq('assets/sfx/novos/fogos_show'),chama:arq('assets/sfx/novos/enguia_fogo')};
const R9_ATRASO=.8;   // a camera sobe antes do primeiro foguete
// [hora do estouro na gravacao, cor, tamanho (largura da explosao no mundo), x (-1..1 da vista), y (0..1 do alto da vista)]
const R9_SHOW=[[1.13,'azul',96,-.35,.42],[3.57,'ouro',104,.4,.36],[4.3,'azul',80,-.65,.6],[4.94,'ouro',86,.1,.3],[6.13,'azul',100,.62,.5],
  [6.9,'ouro',92,-.2,.55],[7.72,'azul',84,.3,.62],[10.1,'ouro',112,-.45,.35],[11.3,'azul',108,.45,.4],
  [13.27,'ouro',124,0,.3],[13.3,'azul',96,-.6,.48],[13.36,'azul',96,.6,.5],[13.5,'ouro',80,-.25,.68],[13.55,'ouro',80,.28,.66]];
const R9_FIM_SHOW=R9_ATRASO+15;
function r9ShowComeca(){r9.fase='fogos';r9.st=t;r9.som=false;r9.fw=[];const hw=W/2/Z,hh=H/2/Z,cx=clamp(R9_V[0],hw,V.w-hw);
  CAM_FOCO={x:cx,y:0};CAM_VEL=1.8;
  for(const [tb,k,tam,fx,fy] of R9_SHOW){const by=hh*2*fy*.5+hh*.12;   // la no alto da vista (a camera vai estar no topo do mapa)
    r9.fw.push({k,tam,x:cx+fx*hw*.85,y:by,x0:cx+fx*hw*.85+(Math.random()-.5)*30,y0:by+hh*1.5,tl:t+R9_ATRASO+tb-R9_SOBE,tb:t+R9_ATRASO+tb});}}
function r9FxPasso(){if(!r9.fw)r9.fw=[];r9.fw=r9.fw.filter(f=>t-f.tb<b2Dur(R9_ESEQ)+.2);}
function r9FogosDesenha(){if(!r9.fw||!r9.fw.length)return;ctx.save();ctx.globalCompositeOperation='lighter';
  const hw=W/2/Z,hh=H/2/Z;
  for(const f of r9.fw){if(t<f.tl)continue;const k='brinde_fogos_'+f.k,D=P2D[k],I=P2I[k];if(!D||!I||!I.complete)continue;const s=f.tam*1.6/D.larg;   // 1.6: na tela pareciam pequenos
    if(t<f.tb){const p=(t-f.tl)/R9_SOBE,e=1-Math.pow(1-p,2.2),x=f.x0+(f.x-f.x0)*e,y=f.y0+(f.y-f.y0)*e,s0=Math.max(.5,s*.8);   // o foguete subindo (desacelera la em cima)
      ctx.drawImage(I,0,0,D.w,D.h,x-D.ancora[0]*s0,y-D.ancora[1]*s0,D.w*s0,D.h*s0);continue;}
    const a=t-f.tb,q=b2Seq(R9_ESEQ,a);if(q==null)continue;
    if(a<1.1){const c=f.k==='azul'?'140,200,255':'255,205,120',g=ctx.createRadialGradient(f.x,f.y,2,f.x,f.y,f.tam*2.6),al=.32*Math.pow(1-a/1.1,1.5);   // CLAREIA O CEU
      g.addColorStop(0,`rgba(${c},${al})`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(f.x-f.tam*2.6,f.y-f.tam*2.6,f.tam*5.2,f.tam*5.2);
      ctx.fillStyle=`rgba(${c},${.07*Math.pow(1-a/1.1,1.5)})`;ctx.fillRect(cam.x-hw-4,cam.y-hh-4,hw*2+8,hh*2+8);}
    for(let k2=0;k2<2;k2++)ctx.drawImage(I,q*D.w,0,D.w,D.h,f.x-D.ancora[0]*s,f.y-D.ancora[1]*s,D.w*s,D.h*s);}   // 2x no modo 'lighter': brilha mais forte que o mapa claro de neve
  ctx.restore();}
function r9FogoDesenha(F){if(r9.ft==null||REGIAO!=='praca')return false;const q=b2Seq(R9_FSEQ,t-r9.ft);if(q==null){r9.ft=null;return false;}
  const D=P2D.brinde_fogo,I=P2I.brinde_fogo;if(!D||!I||!I.complete)return false;const [x,y,l]=F.lugares[0],s=l/D.larg*1.65*(typeof FOGO_BOOST!=='undefined'?FOGO_BOOST:1);   // 1.65: o fogo da folha nova e mais estreito que o do mapa (medido na tela)
  ctx.drawImage(I,q*D.w,0,D.w,D.h,x-D.ancora[0]*s,y-D.ancora[1]*s,D.w*s,D.h*s);return true;}
function r9OutroDesenha(id,x,y){if(!NOVO2||!noite2())return false;const q=r9PovoQ({id});if(q==null)return false;const P=R9_POVO[id];p2Desenha(P[0],q,x,y,P[1]);return true;}
function r9PovoDesenha(v){let q=r9PovoQ(v);if(q==null)return false;const P=R9_POVO[v.id];p2Desenha(P[0],q,v.x,v.y,P[1]);return true;}
const R9_SEQ=[[0,1.0],[1,1.4],[2,1.2],[3,2.6],[4,1.4],[5,1.6]];
const R9_SOM={povo:arq('assets/sfx/novos/povo_brinde'),tim:arq('assets/sfx/novos/caneca_brinde'),gole:arq('assets/sfx/novos/gole')};
function r9Pergunta(){const nv=JOGO.nivel||1;   // (demo) aviso antes do ponto sem volta: depois do brinde vem o ataque, sem sair da vila e sem lutas para treinar
  fala={linhas:[['✦','Depois do brinde não dá para sair da vila até o fim da noite, e vêm lutas difíceis. Recomendado: nível 14'+(nv<14?' (você está no nível '+nv+': dá para treinar na trilha antes).':'.')]],i:0,letras:0,
    fim:()=>{UI.escolha={id:'brinde2',ops:['Fazer o brinde','Ainda não'],sel:0};som(SOM.ui_vez,.5);}};hero.alvo=null;hero.pontoAlvo=null;}
function r9Comeca(){fala={linhas:[['Jux','A caneca do brinde, Vovó. Pinho de Invernália e ferro do Borin.'],['Vovó Hilda','Hmpf. Pesada. Do jeito que tem que ser.']],i:0,letras:0,
  fim:()=>{r9.fase='vovo';vovoAnda(VOVO_PRACA[0],VOVO_PRACA[1],R9_V[0],R9_V[1],()=>{r9.fase='vai';r9.tenta=0;r9.rota=caminhoBom(hero.x,hero.y,R9_JUX[0],R9_JUX[1])||[R9_JUX];heroVai2(r9.rota.shift());});}};som(SOM.ui_vez,.5);}
function r9Passo(dt){if(REGIAO==='praca')r9FxPasso();if(r9.pt!=null&&r9.bt==null&&fala&&fala.linhas[fala.i]&&/^Todos bebem/.test(fala.linhas[fala.i][1]))r9.bt=t;
  if(!NOVO2||REGIAO!=='praca'||!r9.fase)return;
  if(r9.fase==='vai'){const d=Math.hypot(hero.x-R9_JUX[0],hero.y-R9_JUX[1]);
    if(!hero.alvo&&d>=3){if(r9.rota&&r9.rota.length)heroVai2(r9.rota.shift());   // ANDANDO pelo caminho, ponto a ponto (nunca teleporta)
      else if(d>6&&r9.tenta++<3){r9.rota=caminhoBom(hero.x,hero.y,R9_JUX[0],R9_JUX[1],[5,4,3])||[];if(r9.rota.length)heroVai2(r9.rota.shift());}}
    if(d<3||(!hero.alvo&&(!r9.rota||!r9.rota.length)&&(d<=6||r9.tenta>3))){hero.alvo=null;hero.olha='esquerda';r9.fase='brinde';r9.t=0;r9.ql=-1;}return;}
  if(r9.fase==='brinde'){hero.alvo=null;r9.t+=dt;const q=b2Seq(R9_SEQ,r9.t);
    if(q!==r9.ql){r9.ql=q;const S=SQ.S;
      if(q===0)som(S.pano,.5);if(q===1)som(R9_SOM.tim,.4);if(q===2)som(S.whoosh,.5);
      if(q===3){balao({x:R9_V[0],y:R9_V[1]-30},'À Rainha do Inverno!');r9.ft=t;som(R9_FX.chama,.5);
        setTimeout(()=>{r9.pt=t;r9.bt=null;som(R9_SOM.povo,.85);const quem=[...(ANDV||[]).filter(o=>o.id==='oskar'),...(VEND||[]).filter(v=>/cachimbo|trico|hidromel|pao/.test(v.id||''))];
          quem.forEach((o,i)=>setTimeout(()=>balao({x:o.x,y:o.y-30},['À Rainha!','Saúde!','Viva!','À Rainha do Inverno!'][i%4]),i*180));
          if(typeof R8_T!=='undefined')balao({x:R8_T[0],y:R8_T[1]-26},'VIVAAA!');balao(hero,'À Rainha!');},1100);}
      if(q===4)som(R9_SOM.gole,.7);if(q===5)som(R9_SOM.tim,.6);}
    if(q==null){JOGO.cap2.brinde=true;salvaJogo();r9ShowComeca();}}
  if(r9.fase==='fogos'){hero.alvo=null;const e=t-r9.st;if(!r9.som&&e>=R9_ATRASO){r9.som=true;som(R9_FX.show,1);}
    if(e>=R9_FIM_SHOW&&CAM_FOCO){CAM_FOCO=null;CAM_VEL=2.2;}   // a camera desce devagar de volta para o Jux
    if(e>=R9_FIM_SHOW+1.4){CAM_VEL=6;r9.fase='';
      fala={linhas:[['Vovó Hilda','Mil anos de gelo, e a vila ainda de pé. Por mais mil.'],['Vovó Hilda','…E por você, forasteiro sem sombra. Não se acostume.'],
        ['Jux','Tarde demais. Já me acostumei.'],['✦','Todos bebem. A música volta, mais alta. Por um instante, Invernália inteira ri junto.'],
        ['✦','E então, no alto das montanhas, a aurora começa a mudar de cor.']],i:0,letras:0,fim:()=>{r9.pt=null;r9.bt=null;r9Filme();}};som(SOM.ui_vez,.5);}}}
// 5C-1 (2026-12-03): a cutscene 'A aurora preta' a partir da cena 2 (a cena 1 era o brinde antigo; o brinde agora acontece no jogo).
// A cena 2 foi refeita com a Vovo erguendo a CANECA (ref/ataque_cine/cena2b.png). Depois: a vila em ataque (5C-4, ainda nao feita).
let CENAS_ATAQUE2=null;   // CENAS_ATAQUE e definida mais abaixo: monta na hora
function r9Filme(){if(!CENAS_ATAQUE2)CENAS_ATAQUE2=CENAS_ATAQUE.slice(1);JOGO.cines=JOGO.cines||{};JOGO.cines.ataque=true;tocaFilme(CENAS_ATAQUE2,IMG_ATAQUE.slice(1),()=>{   // 5C-4: a vila entra em ataque (mapas roxos, Sombras nos bairros, lista 'O ataque')
    JOGO.cap2.fase='ataque';JOGO.cap2.lutas={};if(JOGO.provas)for(const k of ['atq_1','atq_2','atq_3'])delete JOGO.provas[k];salvaJogo();hero.olha='baixo';
    setTimeout(()=>abreFala('atq_comeca',()=>aviso('Nova missão: O ataque (veja no canto da tela)','#ff9ae8')),500);});}
// 5C-4 A VILA EM ATAQUE NO MUNDO NOVO (2026-12-03): cada luta (a Sombra de um morador + acolitos, folhas da batalha) fica parada no
// bairro dela ate ser vencida; so a PROXIMA da ordem abre a luta (as outras avisam). A Vovo vende remedio na escada do casarao.
const ATQ2_PONTOS=NOVO2?ATQ_LUTAS.filter(l=>l.reg===REGIAO).map(l=>({id:l.id,x:l.x,y:l.y,r:0})):[];if(NOVO2)V.pontos.push(...ATQ2_PONTOS);
// 5D (2026-12-04) o IGNAROK no altar novo: depois das 3 lutas, no alto do altar (na frente do pedestal da lanterna) toca a cena e comeca a luta
const ATQ_IGN=[427,170],PONTO_IGN={id:'atq_ignarok',x:ATQ_IGN[0],y:ATQ_IGN[1],r:0};if(NOVO2&&REGIAO==='altar')V.pontos.push(PONTO_IGN);
const ignAberto=()=>NOVO2&&REGIAO==='altar'&&ataque2()&&atqFeitas()>=3&&((JOGO.provas||{}).ignarok!=='vencida');
const ATQ2_VOVO=[428,306];   // casas: no alto da escadaria do casarao, na porta (onde o povo se escondeu)
function atq2Passo(){if(!NOVO2)return;const A=ataque2(),L=(JOGO.cap2&&JOGO.cap2.lutas)||{};for(const p of ATQ2_PONTOS)p.r=A&&!L[p.id]?46:0;PONTO_IGN.r=ignAberto()?50:0;
  if(A&&REGIAO==='casas'&&typeof ANDV!=='undefined')for(const o of ANDV)if(o.id==='vovo'){o.x=ATQ2_VOVO[0];o.y=ATQ2_VOVO[1];o.anda=false;o.olha='baixo';const pv=V.pontos.find(q=>q.id==='vovo');if(pv)pv.r=48;}   // (do pe da escada o Jux ja fala com ela)
  if(A&&REGIAO==='altar'&&atqFeitas()<3&&!atq2Passo.avisou){atq2Passo.avisou=true;setTimeout(()=>{if(!fala)aviso('Primeiro, a vila. As Sombras ainda estão lá embaixo.','#c8d8f0');},900);}}
// 5C-6 (2026-12-04) A VOLTA DO MORADOR no mapa: a finalizacao na luta (final_sombras.js) tira a sombra; aqui, no lugar do grupo, ele
// aparece de joelhos e se levanta (folha ref/vila2/<nome>_volta.png, tools/cut_volta_sombras.py), vem a conversa atq_N_fim e ele vai
// ANDANDO ate a saida para a casa da Vovo (a folha dele de andar, do andarilho do mapa). Cada passo com o seu som.
const ATQ_VOLTA={atq_1:{folha:'oskar_volta',npc:'oskar',saida:'casas',seq:[[9,.9],[10,1.2],[11,1.0]]},atq_2:{folha:null,npc:'borin',saida:'praca',seq:[]},atq_3:{folha:null,npc:'ingrid',alvo:ATQ2_VOVO,seq:[]}};   // Ingrid: vai andando ate a porta do casarao da Vovo   // Borin: sem folha de volta (ja levantou na luta), so a conversa e ele andando   // (2026-12-04) o Bino ja o levantou na luta: no mapa ele aparece de pe, mao no peito, respira e acena
const ATQV_SOM={ofego:arq('assets/sfx/novos/ofego')};
const atqV={fase:'',t:0,ql:-1,x:0,y:0,rota:null,dist:0,pa:0,dir:'frente',esq:false,l:null,A:null,cb:null};
function atqVoltaComeca(l,cb){const A=ATQ_VOLTA[l.id];if(!A||REGIAO!==l.reg||(A.folha&&!P2D[A.folha])){abreFala(l.id+'_fim',cb);return;}
  Object.assign(atqV,{l,A,cb,fase:'cena',t:0,ql:-1,x:l.x,y:l.y,rota:null,dist:0,pa:0});hero.alvo=null;hero.pontoAlvo=null;}
function atqVoltaPasso(dt){if(!atqV.fase)return;const A=atqV.A,S=SQ.S;
  if(atqV.fase==='cena'){hero.alvo=null;atqV.t+=dt;const q=b2Seq(A.seq,atqV.t);
    if(q!==atqV.ql){atqV.ql=q;if(q===6){som(ATQV_SOM.ofego,.6);som(S.neve,.3);}if(q===7)som(S.pano,.35);if(q===8){som(S.neve,.45);som(S.pano,.4);}
      if(q===9){som(S.passo[1],.35);som(S.pano,.35);}if(q===10)som(ATQV_SOM.ofego,.45);if(q===11)som(S.pano,.3);}
    if(q==null){atqV.fase='fala';abreFala(atqV.l.id+'_fim',()=>{const Sd=A.alvo?{x:A.alvo[0],y:A.alvo[1]}:(V.saidas||[]).find(s=>s.id===A.saida);
      atqV.rota=Sd?(caminhoBom(atqV.x,atqV.y,Sd.x,Sd.y)||[[Sd.x,Sd.y]]).map(p=>[p[0],p[1]]):null;atqV.fase=atqV.rota?'anda':'';if(!atqV.rota&&atqV.cb)atqV.cb();});}
    return;}
  if(atqV.fase==='anda'){const p=atqV.rota[0];if(!p){atqV.fase='';if(atqV.cb)atqV.cb();return;}
    const dx=p[0]-atqV.x,dy=p[1]-atqV.y,d=Math.hypot(dx,dy);if(d<1.2){atqV.rota.shift();return;}const st=Math.min(d,40*dt);
    atqV.x+=dx/d*st;atqV.y+=dy/d*st;atqV.dist+=st;if(Math.abs(dx)>Math.abs(dy)*.9){atqV.dir='lado';atqV.esq=dx<0;}else atqV.dir=dy>0?'frente':'costas';
    const pa=Math.floor(atqV.dist/13);if(pa!==atqV.pa){atqV.pa=pa;som(S.passo[pa%4],.28);}}}
function atqVoltaDesenhos(){if(!atqV.fase)return [];const A=atqV.A;
  if(atqV.fase==='anda'){const o=typeof ANDV!=='undefined'&&ANDV.find(n=>n.id===A.npc);if(!o||!o.i.complete)return [];
    return [[atqV.y,()=>{const lin={frente:0,costas:1,lado:2}[atqV.dir]||0,q=lin*6+Math.floor(atqV.dist/(o.passo||4.5))%6,esq=atqV.dir==='lado'&&atqV.esq;
      sombraVendedor({...o,x:atqV.x,y:atqV.y,dir:atqV.dir,esq},q);ctx.save();ctx.translate(atqV.x,atqV.y);if(esq)ctx.scale(-1,1);
      ctx.drawImage(o.i,q*o.w,0,o.w,o.h,-o.ax*o.s,-o.ay*o.s,o.w*o.s,o.h*o.s);ctx.restore();}]];}
  if(!A.folha){const o=typeof ANDV!=='undefined'&&ANDV.find(n=>n.id===A.npc);if(!o||!o.i.complete)return [];   // sem folha: o morador de pe (quadro parado de frente)
    return [[atqV.y,()=>{sombraVendedor({...o,x:atqV.x,y:atqV.y,dir:'frente',esq:false},0);ctx.save();ctx.translate(atqV.x,atqV.y);ctx.drawImage(o.i,0,0,o.w,o.h,-o.ax*o.s,-o.ay*o.s,o.w*o.s,o.h*o.s);ctx.restore();}]];}
  const q=atqV.fase==='cena'?b2Seq(A.seq,atqV.t):null;return [[atqV.y,()=>p2Desenha(A.folha,q==null?11:q,atqV.x,atqV.y,hero.x<atqV.x)]];}
function atq2Desenhos(){if(!ataque2())return [];const L=(JOGO.cap2&&JOGO.cap2.lutas)||{},px=atqProxima(),o=[];
  for(const l of ATQ_LUTAS){if(l.reg!==REGIAO||L[l.id])continue;
    (ATQ_GRUPO[l.id]||[]).forEach(([k,dx,dy,e],i)=>o.push([l.y+dy,()=>atqInimDesenha(k,l.x+dx,l.y+dy,e,i*1.3)]));
    if(px&&px.id===l.id)o.push([2000,()=>{if(!fala)prepMarca(l.x,l.y-70,true);}]);}
  if(ignAberto())o.push([2000,()=>{if(!fala)prepMarca(ATQ_IGN[0],ATQ_IGN[1]-70,true);}]);   // 5D: a marca no alto do altar
  if(REGIAO==='casas'&&typeof ANDV!=='undefined')for(const v of ANDV)if(v.id==='vovo')o.push([v.y,()=>desenhaAndarilho(v)]);
  o.push(...atqVoltaDesenhos());
  return o;}
function r9Desenha(){if(vovoR.anda)return false;if(r9.fase==='brinde'){const q=b2Seq(R9_SEQ,r9.t);p2Desenha('vovo_brinde',q==null?5:q,R9_V[0],R9_V[1],false);return true;}
  if(r9.fase==='vai'||(JOGO.cap2||{}).brinde){p2Desenha('vovo_brinde',5,R9_V[0],R9_V[1],false);return true;}return false;}
function rondaPasso(dt){if(!NOVO2)return;if(!emPreparo2())BLOQ2=[];   // 2026-12-02: de noite a lista crescia a cada quadro (o Jux 'travava')
  vovoAndaPasso(dt);r2Passo(dt);r3Passo(dt);r4Passo(dt);r5Passo(dt);r6Passo(dt);r7Passo(dt);r8Passo(dt);r9Passo(dt);atqVoltaPasso(dt);
  if(REGIAO==='praca'){PONTO_VOVO_P.r=vovoNaPraca()&&!vovoR.anda&&!r9.fase?30:0;if((JOGO.cap2||{}).brinde){PONTO_VOVO_P.x=R9_V[0];PONTO_VOVO_P.y=R9_V[1];}
    if(vovoNaPraca()&&!rondaT().vovoChegou&&!vovoR.anda){const C=V.chegadas&&V.chegadas.casas||[34.4,91.7];
      vovoAnda(C[0],C[1],VOVO_PRACA[0],VOVO_PRACA[1],()=>{rondaT().vovoChegou=true;salvaJogo();});}
    if(vovoNaPraca()&&rondaT().vovoChegou&&!vovoR.anda)BLOQ2.push([VOVO_PRACA[0]-6,VOVO_PRACA[1]-4,VOVO_PRACA[0]+6,VOVO_PRACA[1]+2]);}}
function vovoDesenha(){if(r9Desenha())return;const R=vovoR;if(R.anda){p2Desenha('vovo_anda',R.q,R.x,R.y,R.esp);return;}
  // parada na praca: de frente, respirando (o 1o quadro do andar de frente, com um leve balanco do cajado)
  p2Desenha('vovo_anda',6,VOVO_PRACA[0],VOVO_PRACA[1],false);}
function rondaDesenhos(){if(!NOVO2)return [];const L=[...r2Desenhos(),...r3Desenhos(),...r4Desenhos(),...r5Desenhos(),...r6Desenhos(),...r7Desenhos(),...r8Desenhos()];
  if(REGIAO==='casas'&&vovoR.anda)L.push([vovoR.y,vovoDesenha]);
  if(REGIAO==='praca'&&vovoNaPraca()&&(vovoR.anda||rondaT().vovoChegou))L.push([vovoR.anda?vovoR.y:(r9.fase||(JOGO.cap2||{}).brinde?R9_V[1]:VOVO_PRACA[1]),vovoDesenha]);
  if(REGIAO==='praca'&&vovoNaPraca()&&rondaT().vovoChegou&&!vovoR.anda&&!rondaFaltam().length&&!(JOGO.cap2||{}).brinde&&!r9.fase)L.push([2000,()=>{if(!fala)prepMarca(VOVO_PRACA[0],VOVO_PRACA[1]-40);}]);
  return L;}
function rondaAbre(id){if(!NOVO2||!JOGO.cap2||JOGO.cap2.fase!=='noite')return false;if(r2Abre(id)||r3Abre(id)||r4Abre(id)||r5Abre(id)||r6Abre(id)||r7Abre(id)||r8Abre(id))return true;
  if(id==='vovo'&&REGIAO==='casas'&&!rondaAtiva()){hero.alvo=null;hero.pontoAlvo=null;rondaComeca();return true;}
  if(id==='vovo_praca'&&vovoNaPraca()){const f=rondaFaltam();hero.alvo=null;hero.pontoAlvo=null;
    fala={linhas:f.length?[['Vovó Hilda',f.length<=2?'Ainda '+(f.length===1?'falta uma coisa':'faltam duas coisas')+', forasteiro: '+f.map(k=>RONDA_NOMES[k][0].toLowerCase()+RONDA_NOMES[k].slice(1)).join('; ')+'.':'Ainda faltam '+f.length+' coisas, forasteiro. Está tudo na sua lista, no canto. Eu não vou repetir.'],['Vovó Hilda','Hmpf. A Rainha do Inverno não bebe sozinha. Nem eu.']]
      :((JOGO.cap2||{}).brinde?[['Vovó Hilda','Hmpf. Já brindamos, forasteiro. Agora aproveite a festa.']]:[['Vovó Hilda','Tudo pronto? A vila inteira? …Hmpf. Você é mais útil do que parece, forasteiro.'],['Vovó Hilda','Agora só falta a minha caneca na mão e a vila em volta da fogueira. E então? Faço o brinde?']]),i:0,letras:0,fim:(JOGO.cap2||{}).brinde?null:r9Pergunta};som(SOM.ui_vez,.5);return true;}
  return false;}
// passo de cada quadro (so de dia, na fase preparo)
function ignCalorPasso(){if(!emAtaque()||atqFeitas()<3||JOGO.cap2.binoCalor||fala||ab.on)return;if(hero.y<330&&Math.abs(hero.x-790)<80){JOGO.cap2.binoCalor=true;salvaJogo();abreFala('ign_calor');}}
function prepPasso(dt){ignCalorPasso();if(!emPreparo())return;
  SEG.cena=!!(JOGO.bino&&JOGO.bino.ativo);
  // na tarefa do porco, quando o Bino chega no canto, quem aparece e a folha dele esperando (o seguidor some para nao ter dois)
  if((caca.on||(prepCena&&prepCena.tipo==='pega'))&&SEG.vaiPara)SEG.oculto=!!SEG.chegou;
  if(!prepFeita('borin')&&!(prepCena&&prepCena.tipo==='borin')){borin.x=PREP_ESCADA[0]+14;borin.y=PREP_ESCADA[1]+2;borin.olha='baixo';borin.anda=false;borin.alvo=null;}
  BORIN_PONTO.x=borin.x;BORIN_PONTO.y=borin.y-4;BORIN_PONTO.r=48;
  PONTO_LENHA.r=(!prepFeita('lenha')&&!binoLenha.on&&!binoLenha.indo)?44:0;
  if(prepCena){const C=prepCena;C.t+=dt;for(const k in teclas)teclas[k]=false;hero.alvo=null;
    if(C.tipo==='borin'){if(!C.puf&&cenaQuadro(CENA_BORIN,C.t).q>=5){C.puf=true;poeiraNeve(PREP_ESCADA[0]-8,PREP_ESCADA[1],30);abSom('impacto');clarao=Math.max(clarao,.08);}
      if(C.t>=cenaDur(CENA_BORIN)){prepCena=null;fala={linhas:[['Borin','…EU ESTOU BEM! As bandeirinhas também! É isso que importa!'],['Jux','Dez de dez na aterrissagem.']],i:0,letras:0,fim:()=>prepConclui('borin')};}}
    else if(C.tipo==='pega'){
      // o Jux da uns passos para o lado (nao fica colado no Bino) e olha para ele
      {const tx=PREP_PEGA[0]+62,ty=PREP_PEGA[1]+10,u=Math.min(1,C.t/.5);if(Math.hypot(C.jx-PREP_PEGA[0],C.jy-PREP_PEGA[1])<70){hero.x=C.jx+(tx-C.jx)*u;hero.y=C.jy+(ty-C.jy)*u;}hero.olha='esquerda';hero.dir=-1;}
      if(C.t>=cenaDur(CENA_PEGA)){prepCena=null;caca.on=false;
      SEG.x=PREP_PEGA[0];SEG.y=PREP_PEGA[1];SEG.vaiPara=null;SEG.chegou=false;SEG.oculto=false;bacon.x=PREP_PEGA[0]+26;bacon.y=PREP_PEGA[1]+4;
      fala={linhas:[['Bino','…Pão.'],['Jux','Devolve o pão, Sir. Hoje à noite você ganha um laço azul. É uma negociação justa.'],['Ingrid','MEU PÃO! Obrigada! Hoje à noite tem um pedaço guardado pra vocês!']],i:0,letras:0,fim:()=>prepConclui('pao')};}}
    return;}
  // o Sir Bacon foge do Jux pela praca
  if(caca.on&&caca.ida&&caca.ida.length){const pt=caca.ida[0];
    if(pt[2]==='pulo'){if(!caca.pulo){caca.pulo={t:0,x0:bacon.x,y0:bacon.y};abSom('whoosh');balao(bacon,'OINC!');}
      const P=caca.pulo;P.t+=dt;const u=Math.min(1,P.t/.55);bacon.x=P.x0+(pt[0]-P.x0)*u;bacon.y=P.y0+(pt[1]-P.y0)*u;caca.alto=Math.sin(u*Math.PI)*16;
      if(u>=1){caca.pulo=null;caca.alto=0;caca.ida.shift();poeiraNeve(bacon.x,bacon.y,8);}}
    else{const ax=pt[0]-bacon.x,ay=pt[1]-bacon.y,dd=Math.hypot(ax,ay),st=Math.min(dd,110*dt);
      if(dd<2)caca.ida.shift();else{bacon.x+=ax/dd*st;bacon.y+=ay/dd*st;caca.dist+=st;caca.vx=ax/dd;caca.vy=ay/dd;caca.dir=ax<0?-1:1;caca.lado=Math.abs(ax)>=Math.abs(ay)*.6;}}
    if(!caca.ida.length){caca.ida=null;caca.estado='parado';}
    if(PORCO_PONTO){PORCO_PONTO.x=bacon.x;PORCO_PONTO.y=bacon.y;}}
  else if(caca.on){   // PERSEGUICAO (refeita 2026-11-20): o porco corre por um CAMINHO FIXO em volta da fogueira, de ponto em ponto,
    // em linha reta, para o lado mais longe do Jux. Estados: 'parado' (Jux longe), 'corre', 'cansado' (ofegando: hora de pegar)
    const d=Math.hypot(bacon.x-hero.x,bacon.y-hero.y);caca.susto=Math.max(0,caca.susto-dt);
    if(caca.final){   // corrida final: pelo caminho ate o ponto 1 e dali para o lado do Bino
      if(!caca.rota){caca.rota=[];for(let k=caca.i-1;k>=1;k--)caca.rota.push(CAMINHO_PORCO[k]);caca.rota.push([PREP_PEGA[0]+24,PREP_PEGA[1]]);}
      const [tx,ty]=caca.rota[0],ax=tx-bacon.x,ay=ty-bacon.y,dd=Math.hypot(ax,ay);
      if(dd<2){if(caca.rota.length===1&&!SEG.chegou){caca.estado='parado';return;}caca.rota.shift();
        if(!caca.rota.length){caca.rota=null;prepCena={tipo:'pega',t:0,x:PREP_PEGA[0],y:PREP_PEGA[1],jx:hero.x,jy:hero.y};baloes.length=0;}return;}
      porcoAnda(ax,ay,dd,125*dt);return;}
    if(d<16&&caca.susto<=0){caca.toques++;caca.susto=.5;caca.corridas=0;abSom('whoosh');balao(bacon,caca.toques<3?'OINC!':'OINC?!');
      if(caca.toques>=3){caca.final=true;caca.estado='corre';return;}
      porcoEscolhe(true);}   // susto: corre para o lado mais longe (mais rapido)
    if(caca.estado==='cansado'){caca.tt-=dt;if(caca.tt<=0)caca.estado='parado';}
    else if(caca.estado==='parado'){if(d<100)porcoEscolhe(false);}
    else if(caca.estado==='corre'){const [tx,ty]=CAMINHO_PORCO[caca.alvo],ax=tx-bacon.x,ay=ty-bacon.y,dd=Math.hypot(ax,ay),v=caca.rapido?150:108;
      if(dd<=v*dt){bacon.x=tx;bacon.y=ty;caca.dist+=dd;caca.i=caca.alvo;caca.rapido=false;caca.corridas++;
        if(caca.corridas>=4){caca.estado='cansado';caca.tt=1.7;caca.corridas=0;balao(bacon,'(ofegante)');}
        else if(d<100)porcoEscolhe(false);else caca.estado='parado';}
      else porcoAnda(ax,ay,dd,v*dt);}
    if(PORCO_PONTO){PORCO_PONTO.x=bacon.x;PORCO_PONTO.y=bacon.y;}}
  // o Bino leva a lenha (so anda com o Jux perto)
  if(binoLenha.indo&&SEG.chegou){binoLenha.indo=false;binoLenha.on=true;binoLenha.x=SEG.x;binoLenha.y=SEG.y;SEG.oculto=true;abSom('impacto');}   // chegou na pilha: pega a lenha
  if(binoLenha.on){const B=binoLenha,ax=PREP_FOGO[0]-B.x,ay=PREP_FOGO[1]-B.y,d=Math.hypot(ax,ay),perto=Math.hypot(hero.x-B.x,hero.y-B.y)<70;
    if(d<6){B.on=false;SEG.x=B.x;SEG.y=B.y;SEG.vaiPara=null;SEG.chegou=false;SEG.oculto=false;for(let i=0;i<30;i++)poeira.push({x:PREP_FOGO[0]+rnd(-10,10),y:PREP_FOGO[1]-rnd(0,20),vx:rnd(-40,40),vy:rnd(-90,-20),v:0});abSom('impacto');clarao=Math.max(clarao,.25);
      fala={linhas:[['✦','O Bino joga a lenha na fogueira. As chamas sobem alto.'],['Bino','…Pronto.'],['Jux','Você carregou uma floresta e nem suou.'],['Bino','…Suei por dentro.']],i:0,letras:0,fim:()=>prepConclui('lenha')};}
    else if(perto){const v=Math.min(d,30*dt);B.x+=ax/d*v;B.y+=ay/d*v;B.dist+=v;B.olha=Math.abs(ax)>Math.abs(ay)?'lado':'frente';B.dir=ax<0?-1:1;
      if(B.falou===0&&d<170){B.falou=1;balao(hero,'Quer ajuda?');setTimeout(()=>balao(B,'…Não.'),1300);}
      if(B.falou===1&&d<90){B.falou=2;balao(hero,'Você carrega isso e eu carrego a conversa.');setTimeout(()=>balao(B,'…Hm.'),1800);}}
    else if(Math.random()<dt*.25)balao(B,'…');}}
// desenho de um quadro de uma folha dos preparativos
// com movimento: desloca, gira e estica em volta do pe (o que deixa a cena fluida entre um quadro e outro)
function prepQuadroT(k,q,x,y,o){const D=PREP_D[k],I=PREP_I[k];if(!D||!I||!I.complete)return false;o=o||{};const s=D.escala;
  ctx.save();ctx.translate(x+(o.dx||0),y+(o.dy||0));if(o.rot)ctx.rotate(o.rot);ctx.scale((o.esp?-s:s)*(o.sx||1),s*(o.sy||1));
  ctx.drawImage(I,q*D.w,0,D.w,D.h,-D.ancora[0],-D.ancora[1],D.w,D.h);ctx.restore();return true;}
function prepQuadro(k,q,x,y,espelho){const D=PREP_D[k],I=PREP_I[k];if(!D||!I||!I.complete)return false;desenhaNpc(D,I,x,y,q,!!espelho,12,46);return true;}
// marca '!' em cima de quem tem tarefa
function prepMarca(x,y,forca){if(ataque2()&&!forca)return;const by=y+Math.sin(t*5)*1.5;ctx.save();ctx.fillStyle='#ffe27a';ctx.strokeStyle='#2a1a00';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,by,5,6,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#2a1a00';ctx.font='bold 9px "Trebuchet MS"';ctx.textAlign='center';ctx.fillText('!',x,by+3);ctx.restore();}
// o que desenhar no mundo, ordenado pela altura do pe (entra na lista npcs)
function prepDesenhos(){if(!emPreparo())return [];const L=[];
  // a escada (antes da cena) ou o monte de neve (depois)
  if(!prepFeita('borin')&&!(prepCena&&prepCena.tipo==='borin'))L.push([PREP_ESCADA[1]-1,()=>prepQuadro('obj_escada',0,PREP_ESCADA[0],PREP_ESCADA[1])]);
  if(prepFeita('borin'))L.push([PREP_ESCADA[1]-30,()=>prepQuadro('obj_neve',0,PREP_ESCADA[0],PREP_ESCADA[1])]);
  if(prepCena&&prepCena.tipo==='borin'){const c=cenaQuadro(CENA_BORIN,prepCena.t);L.push([PREP_ESCADA[1]+1,()=>prepQuadroT('borin_escada',c.q,PREP_ESCADA[0],PREP_ESCADA[1],c.o)]);}
  // a pilha de lenha (grande antes, pequena depois)
  L.push([PREP_PILHA[1],()=>prepQuadro(prepFeita('lenha')||binoLenha.on?'obj_pilha_peq':'obj_pilha',0,PREP_PILHA[0],PREP_PILHA[1])]);
  if(binoLenha.on){const B=binoLenha,f=B.dist/7,n=Math.floor(f)%4;L.push([B.y,()=>prepQuadroT('bino_lenha',B.olha==='lado'?n:4+n,B.x,B.y,{esp:B.olha==='lado'&&B.dir<0,dy:-Math.abs(Math.sin(f*Math.PI))*1.1,rot:Math.sin(f*Math.PI)*.02})]);}
  if(caca.on&&SEG.chegou&&!(prepCena&&prepCena.tipo==='pega'))L.push([PREP_PEGA[1],()=>prepQuadroT('bino_pega',0,PREP_PEGA[0],PREP_PEGA[1],{sy:1+.015*Math.sin(t*2.2)})]);
  if(prepCena&&prepCena.tipo==='pega'){const C=prepCena,c=cenaQuadro(CENA_PEGA,C.t);L.push([C.y,()=>prepQuadroT('bino_pega',c.q,C.x,C.y,c.o)]);}
  // marcas '!'
  L.push([2000,()=>{if(prepCena)return;
    if(!prepFeita('borin'))prepMarca(borin.x,borin.y-70);
    if(!prepFeita('pao')&&!caca.on)prepMarca(bacon.x,bacon.y-30);
    if(!prepFeita('lenha')&&!binoLenha.on&&!binoLenha.indo)prepMarca(PREP_PILHA[0],PREP_PILHA[1]-52);}]);
  return L;}
// o Sir Bacon fujao (com o pao) no lugar do desenho normal
function desenhaBaconCaca(){if(!emPreparo()||!(caca.on||(prepCena&&prepCena.tipo==='pega')))return false;
  if(prepCena&&prepCena.tipo==='pega')return true;   // na cena ele esta na folha do Bino
  const corre=!!caca.ida||caca.final||caca.estado==='corre',f=caca.dist/9,n=Math.floor(f)%4;
  let q,esp=false,dy=0,sy=1;
  if(caca.pulo){q=7;esp=caca.dir<0;dy=-(caca.alto||0);}
  else if(caca.susto>.25){q=7;esp=caca.dir<0;dy=-4*Math.sin((.5-caca.susto)/.25*Math.PI);}
  else if(corre){dy=-Math.abs(Math.sin(f*Math.PI/2))*1.3;if(caca.lado){q=n;esp=caca.dir<0;}else q=4+(Math.floor(f/2)%2);}
  else{q=6;esp=hero.x>bacon.x;if(caca.estado==='cansado')sy=1+.06*Math.sin(t*9);}   // parado olhando o Jux (provocando); cansado: ofegando
  return prepQuadroT('bacon_pao',q,bacon.x,bacon.y,{esp,dy,sy});}
function halvardVila(){if(!NA_VILA||ANDARILHOS.some(n=>n.id==='halvard'))return;if(JOGO.cap2&&JOGO.cap2.halvardMorreu)return;   // Parte D: o Halvard morreuif(typeof estadoMissao!=='function'||estadoMissao('olhos_roxos')!=='feita')return;
  criaAndarilho('halvard',{rota:[[520,690],[560,686]],paradas:[0,1],poses:['alivio','respira'],inicio:0,vel:16,passo:7,larg:12,alt:46,
    oi:[['alivio',1.6]],ola:['Foi o Tico que me achou primeiro. Eu só deixei.','Obrigado, forasteiro.','Frio? Isso é verão perto da caverna.']});}
const HAL=(window.JUX_NPC||{}).halvard||null,HALI=new Image();if(HAL)HALI.src=HAL.atlas;
function desenhaHalvardCaverna(){if(REGIAO!=='caverna'&&REGIAO!=='caverna2')return;if(!HAL||!HALI.complete||(JOGO.provas||{}).skoll!=='vencida')return;
  const i=fala?fala.i:0,pose=i<7?'jaz':i<9?'levanta':i<13?'senta':i<14?'respira':'alivio',c=HAL.quadros[pose],q=c[Math.floor(performance.now()/700)%c.length];
  if(REGIAO==='caverna2')desenhaNpc(HAL,HALI,HAL_C2[0],HAL_C2[1],q,false,18,40);else desenhaNpc(HAL,HALI,780,235,q,false,18,40);}
const HAL_C2=[440,214];   // camara nova (caverna2): o Halvard caido no centro do circulo, no luar
/* ---------- peixes pulando no riacho (tools/vila_peixe.py -> vila_peixe.js): de tempos em tempos um peixe pula num
   ponto do riacho onde cabe o respingo, as vezes para um lado, as vezes para o outro, com "splash" */
const PEI=window.JUX_PEIXE||null,PEII=new Image();if(PEI)PEII.src=PEI.atlas;
const peixes=[];let peixeT=rnd(2,5);
function cabeAgua(x,y){if(!agMask)return false;const [x0,y0]=AG.caixa,c=agMask.getContext('2d');
  for(const[dx,dy]of[[0,0],[-11,0],[11,0],[0,-4],[0,4],[-8,3],[8,-3]]){const px=Math.round(x+dx-x0),py=Math.round(y+dy-y0);
    if(px<0||py<0||px>=agMask.width||py>=agMask.height||c.getImageData(px,py,1,1).data[3]<128)return false;}return true;}
function splash(x,y,forte){if(!AC)return;const dh=Math.hypot(hero.x-x,hero.y-y),vol=clamp(1-dh/300,0,1)*(forte?.32:.18);if(vol<.01)return;
  const t0=AC.currentTime,n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.35,AC.sampleRate),c=b.getChannelData(0);
  for(let i=0;i<c.length;i++){const k=i/c.length;c[i]=(Math.random()*2-1)*Math.pow(1-k,2.2)*(1+.6*Math.sin(i*.02));}
  n.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(1800,t0);f.frequency.exponentialRampToValueAtTime(500,t0+.3);f.Q.value=.9;
  const g=AC.createGain();g.gain.value=vol;n.connect(f);f.connect(g);g.connect(acSaida(AC));n.start(t0);}
function peixePasso(dt){
  if(!PEI||!agPx.length)return;peixeT-=dt;
  if(peixeT<=0){peixeT=rnd(3,8);const [x0,y0,x1]=AG.caixa,w=x1-x0;
    for(let k=0;k<25;k++){const i=agPx[(Math.random()*agPx.length)|0],x=x0+i%w,y=y0+((i/w)|0);
      if(cabeAgua(x,y)){peixes.push({x,y,v:0,esp:Math.random()<.5,sp1:false,sp2:false});break;}}}
  for(const f of peixes){f.v+=dt;if(!f.sp1){f.sp1=true;splash(f.x,f.y,false);}if(!f.sp2&&f.v>=.55){f.sp2=true;splash(f.x,f.y,true);}}
  for(let i=peixes.length-1;i>=0;i--)if(peixes[i].v>1.05)peixes.splice(i,1);
}
function desenhaPeixes(){
  if(!PEI||!PEII.complete)return;const s=PEI.escala;
  for(const f of peixes){const q=Math.min(PEI.n-1,Math.floor(f.v/1.05*PEI.n));
    ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.esp?-s:s,s);ctx.drawImage(PEII,q*PEI.w,0,PEI.w,PEI.h,-PEI.ancora[0],-PEI.ancora[1],PEI.w,PEI.h);ctx.restore();}
}
/* ---------- lanternas da arvore balancando (tools/vila_lanterna.py): pendulo pela folha (quadros 0-3 para a direita,
   4-7 para a esquerda), cada uma no seu ritmo; o vento forte aumenta o balanco */
const LAN=window.JUX_LANTERNA||null,LANI=new Image();if(LAN)LANI.src=LAN.atlas;
const BAN=window.JUX_BANDEIRA||null,BANI=new Image();if(BAN)BANI.src=BAN.atlas;
let banFase=0;
function desenhaBandeira(i){   // pano tremulando (folha de 8 quadros), mais rapido na rajada; o pe some atras das estacas
  if(!BAN||!BANI.complete)return;const [x,top,pe,corte]=BAN.lugares[i],s=(pe-top)/BAN.poste;
  const q=Math.floor(banFase+i*2.3)%8;
  ctx.save();ctx.beginPath();ctx.rect(x-60,top-10,120,corte-top+10);ctx.clip();
  ctx.drawImage(BANI,q*BAN.w,0,BAN.w,BAN.h,x-BAN.topo[0]*s,top-BAN.topo[1]*s,BAN.w*s,BAN.h*s);ctx.restore();
}
const FOG=window.JUX_FOGO||null,FOGI=new Image();if(FOG)FOGI.src=FOG.atlas;
const FUM=window.JUX_FUMACA||null,FUMI=new Image();if(FUM)FUMI.src=FUM.atlas;
// mundo novo: fogos do proprio mapa (V.fogos, folha ref/vila2/fogo.png via tools/praca_mapa.py), ordenados com os bonecos pela base
const FOGOS_V=(V.fogos||[]).map(f=>{const i=new Image();i.src=f.atlas;return {...f,i};});
// ESTANDARTE ao vento feito do proprio desenho (garganta1, 2026-11-30): o pano recortado do mapa (V.pano, tools/garganta1_mapa.py)
// e desenhado em fatias horizontais; cada fatia anda para o lado numa onda que cresce para a ponta solta (o topo fica preso na travessa)
const PANOS_V=[...(V.pano?[V.pano]:[]),...(V.panos||[])].map((P,k)=>{const i=new Image();i.src=P.url;void i.complete;return {...P,i,k};});   // garganta1: 1 estandarte; garganta2: 2
function desenhaPanoV(P){if(!P.i.complete||!P.i.naturalWidth)return;const iw=P.i.naturalWidth,ih=P.i.naturalHeight,sx=P.w/iw,sy=P.h/ih,N=Math.ceil(ih/2);
  const raj=.6+.4*Math.sin(t*.7+P.k*1.9)*Math.sin(t*.31+1+P.k);   // o vento vem e vai (cada pano no seu tempo)
  for(let k=0;k<N;k++){const y0=k*2,u=Math.max(0,(P.y+y0*sy-P.topo)/Math.max(1,P.base-P.topo)),dx=Math.pow(u,1.4)*(3.8*raj)*Math.sin(t*3.1-u*4.2)+Math.pow(u,2)*1.2*Math.sin(t*7.3-u*9);
    ctx.drawImage(P.i,0,y0,iw,2,P.x+dx,P.y+y0*sy,P.w,2*sy+.2);}}
// COISAS QUE BALANCAM COM A VENTANIA (Pico, 2026-11-30; tools/balanca.py): pinheiros, arbustos secos e a barraca recortados do
// proprio desenho (o lugar deles no fundo foi tapado). Desenho em fatias de 2 px: o PE fica preso e o topo e empurrado para a
// ESQUERDA (o vento vem da direita) e balanca; mais forte nas rajadas (VPICO.G). As frentes com 'bal' balancam igual.
const BAL=(V.balanca||[]).map((B,k)=>{const i=new Image();i.src=B.url;void i.complete;return {...B,i,k};});
function dxBal(B,y){const u=clamp((B.base-y)/Math.max(1,B.base-B.topo),0,1),g=typeof VPICO!=='undefined'?VPICO.G:.5,a=B.amp*(B.tipo==='moita'?2.2:B.tipo==='pano'?1.8:3.6);
  if(B.tipo==='pano')return a*u*(-(.3+.7*g)*.8+.55*(.4+g)*Math.sin(t*6.5+B.k-u*5)+.3*g*Math.sin(t*15+u*11));
  return a*Math.pow(u,1.6)*(-(.25+.75*g)+.45*(.35+g)*Math.sin(t*(B.tipo==='moita'?3.4:1.9)+B.k*1.7-u*1.1)+.15*g*Math.sin(t*7.3+B.k*2.3));}
function fatiasBal(c,img,x,y,w,h,B){if(!img.complete||!img.naturalWidth)return;const iw=img.naturalWidth,ih=img.naturalHeight,sy=h/ih;
  for(let r=0;r<ih;r+=2){const wy=y+r*sy;c.drawImage(img,0,r,iw,2,x+dxBal(B,wy+sy),wy,w,2*sy+.25);}}
function desenhaBalancos(vy0,vy1){for(const B of BAL)if(B.y<vy1&&B.y+B.h>vy0)fatiasBal(ctx,B.i,B.x,B.y,B.w,B.h,B);}
// CENARIO NA VENTANIA DESENHADO (2026-11-30, o balanco por codigo acima ficou feio): pinheiros, arbustos e a barraca viram as
// folhas animadas (vento_cenario.js, tools/cut_vento_cenario.py) no lugar do desenho (o fundo foi tapado; tools/balanca.py anima).
// Cada um no seu tempo (k) e mais rapido nas rajadas. As frentes com 'anim' (o pedaco que cobre o Jux) desenham a animacao inteira.
const VC=window.VENTO_CENARIO||null,VCI={};if(VC)for(const n in VC){VCI[n]=new Image();VCI[n].src=VC[n].atlas;}
const ANIM_V=VC?(V.anim||[]):[];let animFase=0,animT=0;
function desAnim(c,A){const S=VC[A.tipo],im=VCI[A.tipo];if(!S||!im.complete||!im.naturalWidth)return;const q=Math.floor(animFase+A.k*2.7)%S.n;
  if(A.bw)c.drawImage(im,q*S.w,0,S.w,S.h,A.bx,A.by,A.bw,A.bh);
  else{const s=Math.max(A.alt/S.alt,A.larg?A.larg/(S.larg*.7):0);c.drawImage(im,q*S.w,0,S.w,S.h,A.x-S.ancora[0]*s,A.y-S.ancora[1]*s,S.w*s,S.h*s);}}
function desenhaAnimV(vy0,vy1){const ag=performance.now()/1000,dd=animT?Math.min(.1,ag-animT):0;animT=ag;animFase+=dd*(6+5*(typeof VPICO!=='undefined'?VPICO.G:.5));
  for(const A of ANIM_V)if(A.y>vy0-10&&A.y-(A.alt||A.bh)-20<vy1)desAnim(ctx,A);}
function desFrente(c,f){if(f.anim!=null&&ANIM_V[f.anim])desAnim(c,ANIM_V[f.anim]);else if(f.bal!=null&&BAL[f.bal])fatiasBal(c,f.i,f.x,f.y,f.w,f.h,BAL[f.bal]);else c.drawImage(f.i,f.x,f.y,f.w,f.h);}
const BAND_V=V.bandeiras?(()=>{const i=new Image();i.src=V.bandeiras.atlas;return {...V.bandeiras,i};})():null;
function desenhaBandeiraV(k){const B=BAND_V;if(!B.i.complete)return;if(B.sem_noite&&noite2())return;const [x,y]=B.lugares[k],q=Math.floor(t*7+k*2.3)%8;   // o pano ao vento (so os quadros de pouco balanco: cobre o pano parado do desenho)
  ctx.drawImage(B.i,q*B.w,0,B.w,B.h,x-B.ancora[0]*B.s,y-B.ancora[1]*B.s,B.w*B.s,B.h*B.s);}
const LANT_V=V.lanternas?(()=>{const i=new Image();i.src=V.lanternas.atlas;return {...V.lanternas,i};})():null;
function desenhaLanternaV(k){const B=LANT_V;if(!B.i.complete)return;const [x,y]=B.lugares[k],q=Math.floor(t*6+k*1.9)%8;   // balanca pouco (quadros de pouca inclinacao: cobre a lanterna parada do desenho) (a base de ordem e o pe da arvore)
  ctx.drawImage(B.i,q*B.w,0,B.w,B.h,x-B.ancora[0]*B.s,y-B.ancora[1]*B.s,B.w*B.s,B.h*B.s);}
// neve, folhas e flocos caindo da copa com o vento (folha ref/vila2/folhas_neve.png): 0 = bolo de neve se desmanchando, 1 = folha, 2 = floco
const CAI_V=V.caindo?(()=>{const i=new Image();i.src=V.caindo.atlas;return {...V.caindo,i,p:[],prox:0};})():null;
// CORVOS do acampamento goblin (trilha nova, 2026-11-28; ref/vila2/corvo.png -> tools/corvos.py -> trilha1_corvos.js).
// So desenho da folha: voando em circulo planando (e batendo asa de vez em quando), descendo para pousar nas caveiras
// das estacas e levantando voo quando o Jux chega perto. Sombra no chao (lore: todo bicho tem sombra).
const CORV=window.JUX_CORVOS?(()=>{const D=window.JUX_CORVOS,i=new Image(),o={...D,i,sil:null,b:[]};
  i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,c.width,c.height);o.sil=c;};
  i.src=D.atlas;
  for(let k=0;k<5;k++){const v=D.voos[k%D.voos.length];o.b.push({est:k<3?'voa':'pousa',v:k%D.voos.length,a:rnd(0,6.28),w:rnd(.35,.6)*(Math.random()<.5?-1:1),
    x:0,y:0,alt:k<3?rnd(45,70):0,t:rnd(0,3),prox:rnd(6,16),q:12,esq:false,p:k<3?-1:k-3,bate:0});}
  for(const b of o.b)if(b.est==='pousa'){[b.x,b.y]=D.pousos[b.p];b.alt=D.pousos[b.p][2]||0;}   // (5E-2: pouso com 3 numeros = galho, alto)else{const v=D.voos[b.v];b.x=v[0]+v[2]*Math.cos(b.a);b.y=v[1]+v[3]*Math.sin(b.a);}
  return o;})():null;
const CORV_SOM=CORV?[arq('assets/vila/corvo_0'),arq('assets/vila/corvo_1')]:[],CORV_BANDO=CORV?arq('assets/vila/corvo_bando'):null;let corvGrasna=rnd(1,3),corvBandoT=0;
// grasnado: mais alto perto do corvo que grasnou (2026-11-28, 'precisa por o barulho dos corvos')
function corvoGrita(b,forte){const d=Math.hypot(b.x-hero.x,b.y-hero.y);som(CORV_SOM[(Math.random()*CORV_SOM.length)|0],clamp(1-d/420,.08,1)*(forte?.7:.45));}
function corvosPasso(dt){const C=CORV;if(!C||(REGIAO==='praca'&&!manha2()))return;   // praca: os corvos so vem na manha seguinte (arvore seca)
  corvGrasna-=dt;corvBandoT-=dt;if(corvGrasna<=0){corvGrasna=rnd(2.5,7);corvoGrita(C.b[(Math.random()*C.b.length)|0],false);}
  for(const b of C.b){b.t+=dt;
    if(b.est==='voa'){const v=C.voos[b.v];b.a+=b.w*dt;const nx=v[0]+v[2]*Math.cos(b.a),ny=v[1]+v[3]*Math.sin(b.a);b.esq=nx<b.x;b.x=nx;b.y=ny;
      b.bate-=dt;if(b.bate<-rnd(2,5))b.bate=rnd(.8,1.4);
      if(b.t>b.prox){const livres=C.pousos.map((p,i)=>i).filter(i=>!C.b.some(o=>o.p===i)&&Math.hypot(C.pousos[i][0]-hero.x,C.pousos[i][1]-hero.y)>90);
        if(livres.length){b.p=livres[(Math.random()*livres.length)|0];b.est='desce';b.t=0;}else b.prox=b.t+rnd(4,8);}}
    else if(b.est==='desce'){const [px,py]=C.pousos[b.p],dx=px-b.x,dy=py-b.y,d=Math.hypot(dx,dy),st=Math.min(d,70*dt);
      const ta=C.pousos[b.p][2]||0;if(d>.5){b.x+=dx/d*st;b.y+=dy/d*st;b.esq=dx<0;}b.alt+=(ta+Math.min(d*.7,60)-b.alt)*Math.min(1,dt*4);
      if(d<=.5&&Math.abs(b.alt-ta)<1.5){b.alt=ta;b.est='pousa';b.t=0;b.prox=rnd(1,3);b.q=12;}}
    else if(b.est==='pousa'){if(b.t>b.prox){b.t=0;b.prox=rnd(1,3.5);b.q=12+((Math.random()*4)|0);if(Math.random()<.3)b.esq=!b.esq;}
      if(Math.hypot(b.x-hero.x,b.y-hero.y)<70){b.est='sobe';b.t=0;if(C.b.filter(o=>o.est==='pousa'&&Math.hypot(o.x-hero.x,o.y-hero.y)<70).length&&corvBandoT<=0&&CORV_BANDO){corvBandoT=6;som(CORV_BANDO,.5);}else corvoGrita(b,true);}}
    else if(b.est==='sobe'){if(b.t>.3){b.est='foge';b.t=0;b.p=-1;b.v=(Math.random()*C.voos.length)|0;b.a=Math.atan2(b.y-C.voos[b.v][1],b.x-C.voos[b.v][0]);b.prox=rnd(8,18);}}
    else if(b.est==='foge'){const v=C.voos[b.v],tx=v[0]+v[2]*Math.cos(b.a),ty=v[1]+v[3]*Math.sin(b.a),dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);
      b.alt=Math.min(rnd(55,65),b.alt+60*dt);if(d>1){const st=Math.min(d,90*dt);b.x+=dx/d*st;b.y+=dy/d*st;b.esq=dx<0;}else if(b.alt>50){b.est='voa';b.t=0;}}}}
function desenhaCorvos(){const C=CORV;if(!C||!C.i.complete||(REGIAO==='praca'&&!manha2()))return;const s=C.s;
  for(const b of C.b){let q;
    if(b.est==='pousa')q=b.q;else if(b.est==='sobe')q=b.t<.15?16:17;
    else if(b.est==='voa'&&b.bate<=0)q=6+Math.floor(b.t*3)%6;else q=Math.floor(b.t*12)%6;
    if(C.sil){const k=b.alt>0?1-clamp(b.alt/120,0,.4):1,al=b.alt>0?.3:.4;ctx.save();ctx.globalAlpha=al;ctx.translate(b.x,b.y+.5);ctx.scale(b.esq?-k:k,.3*k);
      ctx.drawImage(C.sil,q*C.w,0,C.w,C.h,-C.ax[q]*s,-C.ay[q]*s,C.w*s,C.h*s);ctx.restore();}
    ctx.save();ctx.translate(b.x,b.y-b.alt);if(b.esq)ctx.scale(-1,1);ctx.drawImage(C.i,q*C.w,0,C.w,C.h,-C.ax[q]*s,-C.ay[q]*s,C.w*s,C.h*s);ctx.restore();}}
// (5C: no ataque a arvore queimou: nada de folha/neve caindo da copa nem folhas no chao)
// REPOLHOS QUE ROLAM (5C, chiqueiro em ataque, 2026-12-03: 'coloca uma fisica nesse repolho que quando encosto nele ele sai rolando'):
// folha ref/vila2/repolho_rola.png por tools/repolho_rola.py -> V.repolhos (os pintados no mapa foram apagados). O Jux encosta andando ->
// o repolho sai rolando para o lado em que ele anda (correndo vai mais longe), perde forca, quica na cerca/borda, balanca e para.
// Sons: chute = saco caindo + folhas; rolando = folhas de vez em quando; batida = madeira (lenha_baque).
const REP_V=V.repolhos?(()=>{const i=new Image();i.src=V.repolhos.atlas;return {...V.repolhos,i,r:V.repolhos.lugares.map(([x,y])=>({x,y,vx:0,vy:0,rot:0,est:'parado',t:0,esp:false,calma:0,fol:0}))};})():null;
function repolhosPasso(dt){const R=REP_V;if(!R||!(ataque2()||manha2()))return;   // (5E, 2026-12-04: 'tem que botar a fisica do repolho' tambem de manha)
  const S=typeof SQ!=='undefined'?SQ.S:null;
  if(!R.ok){R.ok=true;for(const c of R.r)if(!(ter(c.x,c.y)&1)){let m=null;for(let r=1;r<20&&!m;r++)for(let k=0;k<16&&!m;k++){const x=c.x+Math.cos(k/16*6.283)*r,y=c.y+Math.sin(k/16*6.283)*r;if(ter(x,y)&1)m=[x,y];}if(m){c.x=m[0];c.y=m[1];}}}   // nasce em chao andavel (senao fica preso)
  for(const c of R.r){c.calma=Math.max(0,c.calma-dt);const dx=c.x-hero.x,dy=(c.y-hero.y)*1.5,d=Math.hypot(dx,dy)||1;
    if(d<11&&hero.anda&&!c.calma){const D={baixo:[0,1],cima:[0,-1],direita:[1,0],esquerda:[-1,0]}[hero.olha]||[dx/d,dy/d],f=hero.corre?160:100;
      c.vx=D[0]*f+dx/d*22+rnd(-10,10);c.vy=(D[1]*f+dy/d*16)*.8+rnd(-8,8);c.est='rola';c.calma=.4;c.t=0;
      if(S){som(S.saco,.5);som(S.folhas,.3);}}
    if(c.est==='rola'){const v=Math.hypot(c.vx,c.vy),nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;
      if(ter(nx,ny)&1){c.x=nx;c.y=ny;}
      else{if(ter(nx,c.y)&1){c.x=nx;c.vy*=-.5;}else if(ter(c.x,ny)&1){c.y=ny;c.vx*=-.5;}else{c.vx*=-.5;c.vy*=-.5;}   // bateu: quica e perde forca
        if(v>25&&S)som(S.baque,.45*Math.min(1,v/120));}
      c.rot+=v*dt/12;if(Math.abs(c.vx)>4)c.esp=c.vx<0;c.fol-=dt;if(c.fol<=0&&v>30){c.fol=.45;if(S)som(S.folhas,.12);}
      const k=Math.exp(-1.7*dt);c.vx*=k;c.vy*=k;if(v<9){c.est='para';c.t=0;c.vx=c.vy=0;if(S)som(S.folhas,.18);}}
    else if(c.est==='para'){c.t+=dt;if(c.t>.75)c.est='parado';}}}
function repolhoDesenha(c){const R=REP_V;if(!R.i.complete)return;const q=c.est==='rola'?Math.floor(c.rot)%6:c.est==='para'?6+Math.min(5,Math.floor(c.t/.75*6)):11,s=R.s;
  ctx.save();ctx.fillStyle='rgba(10,0,25,.35)';ctx.beginPath();ctx.ellipse(c.x,c.y,R.w*s*.27,R.w*s*.08,0,0,6.283);ctx.fill();   // sombra no chao
  ctx.translate(c.x,c.y);if(c.esp)ctx.scale(-1,1);ctx.drawImage(R.i,q*R.w,0,R.w,R.h,-R.ax*s,-R.ay*s,R.w*s,R.h*s);ctx.restore();}
// FOGO E FUMACA ROXOS (5C-3, 2026-12-03; folhas ref/vila2/fogo_roxo2.png e fumaca_roxa2.png por tools/fogo_ataque.py -> V.fogo_ataque,
// V.fumaca_ataque): fogo animado nas marcas de queimado escolhidas em cada bairro [x,y,largura,noChao]; no chao ele entra na ordem de
// desenho pelo pe (e e obstaculo: bloq_ataque); no alto (telhado, pinheiro, toldo) fica por cima de tudo. As maiores soltam fumaca.
const FATQ=V.fogo_ataque?(()=>{const i=new Image();i.src=V.fogo_ataque.atlas;return {...V.fogo_ataque,i};})():null;
const FUMQ=V.fumaca_ataque?(()=>{const i=new Image();i.src=V.fumaca_ataque.atlas;return {...V.fumaca_ataque,i};})():null;
function desenhaFogoAtq(k){const F=FATQ;if(!F.i.complete)return;const [x,y,l]=F.lugares[k],s=l/F.larg,q=Math.floor(t*10+k*3)%8;
  ctx.save();ctx.globalCompositeOperation='lighter';const cy=y-l*.35,r=l*1.9,g=ctx.createRadialGradient(x,cy,0,x,cy,r);   // a luz roxa que o fogo joga em volta
  g.addColorStop(0,`rgba(185,70,255,${.2+.06*Math.sin(t*9+k*1.7)})`);g.addColorStop(1,'rgba(185,70,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,cy-r,r*2,r*2);ctx.restore();
  ctx.drawImage(F.i,q*F.w,0,F.w,F.h,x-F.base[0]*s,y-F.base[1]*s,F.w*s,F.h*s);}
function desenhaFumacaAtq(){const F=FUMQ;if(!F||!F.i.complete||!ataque2())return;
  F.lugares.forEach(([x,y,l],k)=>{const s=l*1.5/(F.w*.34),f=t*5+k*2.3,q=Math.floor(f)%8,q2=(q+1)%8,m=f-Math.floor(f),y0=y-l*1.85;   // comeca ACIMA da ponta das chamas (antes ficava colada no meio do fogo)
    ctx.save();ctx.globalAlpha=.75;ctx.drawImage(F.i,q*F.w,0,F.w,F.h,x-F.base[0]*s,y0-F.base[1]*s,F.w*s,F.h*s);ctx.globalAlpha=.75*m;ctx.drawImage(F.i,q2*F.w,0,F.w,F.h,x-F.base[0]*s,y0-F.base[1]*s,F.w*s,F.h*s);ctx.restore();});}   // um quadro cheio + o proximo entrando por cima (antes as duas metades somavam fraco)
// BRASAS E CINZAS NO AR (5C, 2026-12-03; folha ref/vila2/cinzas_ataque.png por tools/cinzas_ataque.py -> V.cinzas): no lugar das folhas.
// 0 = brasa caindo girando, 1 = floco de cinza caindo e balancando (como folha seca), 2 = fagulha SUBINDO piscando. Espalhadas pela tela.
// (2026-12-04) CZA_V, nao CZ_V: cinzas.js ja tem um CZ_V e a pagina cinzas nao carregava
const CZA_V=V.cinzas?(()=>{const i=new Image();i.src=V.cinzas.atlas;return {...V.cinzas,i,p:[],prox:0};})():null;
function desenhaCinzasV(dt){const C=CZA_V;if(!C||!ataque2()||!C.i.complete)return;const w=Math.min(VIS.x1,V.w)-VIS.x0,h=Math.min(VIS.y1,V.h)-VIS.y0;
  C.prox-=dt;if(C.prox<=0){C.prox=rnd(.06,.16);const r=Math.random(),tipo=r<.3?0:r<.72?1:2,x=VIS.x0+rnd(-.05,1.05)*w;
    if(tipo===2)C.p.push({tipo,x,y:VIS.y0+rnd(.35,1)*h,vy:-rnd(14,26),f:rnd(0,6),fase:rnd(0,6),amp:rnd(3,7),t:0,dur:rnd(1.6,3)});
    else C.p.push({tipo,x,y:VIS.y0+rnd(-.05,.55)*h,vy:tipo===0?rnd(14,22):rnd(7,12),f:rnd(0,6),fase:rnd(0,6),amp:tipo===0?rnd(3,7):rnd(9,16),t:0,dur:rnd(3,6)});}
  if(C.p.length>110)C.p.splice(0,C.p.length-110);
  const L=C.L,s=C.s*(1),T=ctx.globalCompositeOperation;
  for(let i=C.p.length-1;i>=0;i--){const p=C.p[i];p.t+=dt;if(p.t>p.dur){C.p.splice(i,1);continue;}p.y+=p.vy*dt;
    if(p.tipo===1&&!p.voa&&!p.pousou&&p.t>p.dur-.05&&FCH===FCZ&&(p.pousou=true)&&Math.random()<.45)folhaPousa(p.x+Math.sin(p.t*1.5+p.fase)*p.amp+p.t*7,p.y);   // a cinza pousa e vira montinho
    const x=p.x+Math.sin(p.t*1.5+p.fase)*p.amp+p.t*7,q=Math.floor(p.f+p.t*(p.tipo===2?10:7))%6,a=Math.min(1,p.t/.35,(p.dur-p.t)/.6),k=p.tipo===2?.7:p.tipo===0?.8:1;
    ctx.globalAlpha=Math.max(0,a);if(p.tipo!==1)ctx.globalCompositeOperation='lighter';
    ctx.drawImage(C.i,(p.tipo*6+q)*L,0,L,L,x-L*s*k/2,p.y-L*s*k/2,L*s*k,L*s*k);ctx.globalCompositeOperation=T;}
  ctx.globalAlpha=1;}
// 5E-2 (2026-12-04, pedido: 'nao e pra cair folha e neve, a arvore ta sem nada'): na praca de manha a ARVORE SECA solta cinza
// fina bem devagar (a folha de cinzas do ataque, so a cinza, sem brasa) e uma fumacinha sobe da rachadura do tronco (a folha da
// fumaca da fogueira, pequena e fraca). As gotas dos pingentes esperam a folha desenhada.
const ARV_M={rach:[405,213],esc:.2,cinza:[]};let arvCinzaT=0;
const FUMACAS_M=[[405,213,.2,.42,0],[538.9,262.5,.17,.55,2.7],[444.4,471.5,.17,.55,5.1]];
// GOTAS (folha ref/vila2/gotas.png -> tools/cut_gotas.py -> praca_gotas.js): cada pingente [x, y da ponta, y do chao embaixo]
// (px do mapa grande /1.8, medidos em praca_manha_alinhada.png): a gota cresce na ponta, solta, cai e respinga no chao com um 'plic'
// baixinho (assets/vila/pingo_0..3, CC-BY 3.0). Quadros 0-2 nascendo, 3-5 caindo, 6-11 respingo.
const GOTA=window.JUX_GOTAS?(()=>{const i=new Image();i.src=window.JUX_GOTAS.atlas;return {...window.JUX_GOTAS,i};})():null;
const PINGO_SOM=GOTA?[0,1,2,3].map(k=>arq('assets/vila/pingo_'+k)):[];
const PINGENTES=[[440,422,482],[504,427,487],[847,407,457],[872,435,487],[925,415,475]].map(([x,y,c])=>({x:x/1.8,y:y/1.8,chao:c/1.8,est:'espera',t:rnd(0,4),dur:rnd(1,5),gy:0,vy:0}));
function desenhaGotas(dt){const G=GOTA;if(!G||!G.i.complete)return;
  const q=(k,x,y,s,a)=>{ctx.globalAlpha=a;ctx.drawImage(G.i,k*G.w,0,G.w,G.h,x-G.ax[k]*s,y-G.ay[k]*s,G.w*s,G.h*s);};
  for(const p of PINGENTES){p.t+=dt;
    if(p.est==='espera'){if(p.t>p.dur){p.est='nasce';p.t=0;}}
    else if(p.est==='nasce'){const k=Math.min(2,Math.floor(p.t/.55));q(k,p.x,p.y,.07,.9);if(p.t>1.65){p.est='cai';p.t=0;p.gy=p.y;p.vy=10;}}
    else if(p.est==='cai'){p.vy+=260*dt;p.gy+=p.vy*dt;q(p.gy-p.y<6?3:p.vy<70?4:5,p.x,p.gy,.07,.9);
      if(p.gy>=p.chao){p.est='respinga';p.t=0;const d=Math.hypot(p.x-hero.x,p.chao-hero.y);som(PINGO_SOM[(Math.random()*PINGO_SOM.length)|0],clamp(1-d/260,0,1)*.5);}}
    else if(p.est==='respinga'){const k=6+Math.floor(p.t/.09);if(k>11){p.est='espera';p.t=0;p.dur=rnd(2.5,7);}else q(k,p.x,p.chao,.06,.85);}}
  ctx.globalAlpha=1;}
// FUMACINHAS DA MANHA nos bairros (2026-12-04, 'umas fumacas sem se mexer'): saem das marcas de queimado (V.fumacas_manha, de
// tools/fumacas_manha.py via manha_mapa.py), com a folha da fumaca cinza da praca (fumaca_cinza.js fora da praca). [x, y, escala, forca]
const FUMM=(()=>{const D=V.fumaca||window.JUX_FUMACA_CINZA;if(!D||!D.atlas)return null;const i=new Image();i.src=D.atlas;return {...D,i};})();
function desenhaFumacasManha(){const L=V.fumacas_manha,F=FUMM;if(REGIAO==='praca'||!manha2()||!L||!L.length||!F||!F.i.complete)return;const t=performance.now()/1000;
  L.forEach(([fx,fy,s,al],k)=>{const fs=k*2.3+.7,f=t*2.2+fs,q=Math.floor(f)%8,q2=(q+1)%8,m=f-Math.floor(f);ctx.save();ctx.translate(fx,fy);ctx.transform(1,0,Math.sin(t*.6+fs)*.07,1,0,0);
    for(const [qq,a] of [[q,1-m],[q2,m]])for(let v=a*al;v>.01;v-=1){ctx.globalAlpha=Math.min(1,v);ctx.drawImage(F.i,qq*F.w,0,F.w,F.h,-F.ax*s,-F.ay*s,F.w*s,F.h*s);}ctx.restore();});}   // forca > 1 = desenha de novo por cima (a folha e bem transparente)
function desenhaArvoreManha(dt){if(REGIAO!=='praca'||!manha2())return;
  desenhaGotas(dt);
  // fumacinhas: a da rachadura do tronco e as 2 das marcas de queimado do chao (as pintadas no mapa foram apagadas:
  // tools/apaga_fumaca_praca.py, 'a fumaca nao se mexe'). [x, y, escala, forca, fase]
  const F=FUMV;if(F&&F.i.complete)for(const [fx,fy,s,al,fs] of FUMACAS_M){const f=t*2.2+fs,q=Math.floor(f)%8,q2=(q+1)%8,m=f-Math.floor(f);ctx.save();ctx.translate(fx,fy);ctx.transform(1,0,Math.sin(t*.6+fs)*.07,1,0,0);
    for(const [qq,a] of [[q,1-m],[q2,m]]){ctx.globalAlpha=a*al;ctx.drawImage(F.i,qq*F.w,0,F.w,F.h,-F.ax*s,-F.ay*s,F.w*s,F.h*s);}ctx.restore();}
  const C=CZA_V,cp=CAI_V&&CAI_V.copa;if(!C||!C.i.complete||!cp)return;const P=ARV_M.cinza;
  arvCinzaT-=dt;if(arvCinzaT<=0&&P.length<26){arvCinzaT=rnd(.25,.6);P.push({x:rnd(cp[0]+20,cp[2]-20),y:rnd(cp[1]+10,cp[3]-30),vy:rnd(4,8),f:rnd(0,6),fase:rnd(0,6),amp:rnd(5,11),t:0,dur:rnd(6,10)});}
  const L=C.L,s=C.s;for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>p.dur){P.splice(i,1);continue;}p.y+=p.vy*dt;
    const x=p.x+Math.sin(p.t*1.1+p.fase)*p.amp+p.t*3,q=Math.floor(p.f+p.t*4)%6;ctx.globalAlpha=Math.max(0,Math.min(.85,p.t/.8,(p.dur-p.t)/1.2));
    ctx.drawImage(C.i,(6+q)*L,0,L,L,x-L*s*.4,p.y-L*s*.4,L*s*.8,L*s*.8);}
  ctx.globalAlpha=1;}
function desenhaCaindoV(dt){const C=CAI_V;if(ataque2()||manha2()||!C||!C.i.complete)return;const [x0,y0,x1,y1]=C.copa;
  C.prox-=dt;if(C.prox<=0){C.prox=rnd(.1,.3);let tipo=Math.random()<.45?0:Math.random()<.55?1:2;if(C.semFolha&&tipo===1)tipo=Math.random()<.5?0:2;   // semFolha: so neve e floco (trilha: nao tem a arvore de folhas da praca)   // rajada: as vezes cai um punhado junto
    for(let n=Math.random()<.2?3:1;n>0;n--)C.p.push({tipo,x:rnd(x0,x1),y:rnd(y0,y1-40),vy:tipo===0?rnd(26,38):rnd(12,20),f:rnd(0,6),fase:rnd(0,6),amp:tipo===0?4:rnd(10,20),t:0});}
  for(let i=C.p.length-1;i>=0;i--){const p=C.p[i];p.t+=dt;p.y+=p.vy*dt;const x=p.x+Math.sin(p.t*1.6+p.fase)*p.amp+p.t*9;   // balanca e o vento leva um pouco para a direita
    const q=p.tipo===0?Math.min(5,Math.floor(p.t*2.2)):Math.floor(p.f+p.t*7)%6;
    const fim=p.tipo===0?p.t>2.8:p.y>(p.pouso||(p.pouso=C.chao+rnd(0,70)));if(fim){if(p.tipo===1)folhaPousa(x,p.y);C.p.splice(i,1);continue;}
    const L=C.L,s=C.s,a=p.tipo===0?1:p.tipo===1?1:Math.min(1,(C.chao+20-p.y)/25);ctx.save();ctx.globalAlpha=Math.max(0,a);
    ctx.drawImage(C.i,(p.tipo*6+q)*L,0,L,L,x-L*s/2,p.y-L*s/2,L*s,L*s);ctx.restore();}}
// FOLHAS NO CHAO (ref/vila2/folhas_chao.png, 2026-11-26): montinhos parados (quadros 0-5, do menor ao maior) que vao
// crescendo com as folhas que caem da arvore; quando o Jux passa por cima, o montinho e chutado (quadros 6-17) e pousa
// mais longe, na direcao em que ele anda (correndo vai mais longe). O desenho e todo da folha; o codigo so posiciona.
let FCH=V.folhas_chao?(()=>{const i=new Image();i.src=V.folhas_chao.atlas;return {...V.folhas_chao,i,m:V.folhas_chao.semente.map(([x,y,v])=>({x,y,v,a:-1,esp:Math.random()<.5,calma:0}))};})():null;
// 5C (2026-12-03): MONTINHOS DE CINZA no ataque (ref/vila2/cinza_chao.png, mesmo formato e mesma logica das folhas): as cinzas que caem
// se juntam no chao e, quando alguem passa, o monte levanta numa nuvem e solta flocos de cinza e fagulhas no ar (aplicaAtaque2 troca FCH)
const FCH0=FCH;
const FCZ=V.cinza_chao?(()=>{const i=new Image();i.src=V.cinza_chao.atlas;return {...V.cinza_chao,i,m:V.cinza_chao.semente.map(([x,y,v])=>({x,y,v,a:-1,esp:Math.random()<.5,calma:0}))};})():null;
function folhaPousa(x,y){if(!FCH||!(ter(x,y)&1))return;const m=FCH.m.find(m=>m.a<0&&Math.hypot(m.x-x,(m.y-y)*1.6)<9);
  if(m){if(m.v<5)m.v++;return;}if(FCH.m.length<70)FCH.m.push({x,y,v:0,a:-1,esp:Math.random()<.5,calma:0});}
function folhasChaoAtualiza(dt){if(!FCH)return;const DIR={baixo:[0,1],cima:[0,-1],direita:[1,0],esquerda:[-1,0]};
  // quem chuta as folhas (2026-11-26: "o gato, o cachorro e os outros tambem"): o Jux e todo bicho/morador que esta andando.
  // A direcao vem do movimento de cada um (posicao anterior); f = forca (correndo = mais forte), r = tamanho do pe
  const pis=[];if(hero.anda)pis.push({x:hero.x,y:hero.y,d:DIR[hero.olha]||[0,1],f:hero.corre?1.8:1,r:1});
  const mov=(o,f,r)=>{if(o.px!=null){const dx=o.x-o.px,dy=o.y-o.py,dd=Math.hypot(dx,dy);if(dd>.05)pis.push({x:o.x,y:o.y,d:[dx/dd,dy/dd],f,r});}o.px=o.x;o.py=o.y;};
  if(typeof CAO!=='undefined'&&CAO)mov(CAO,1.2,.9);if(typeof GATO!=='undefined'&&GATO)mov(GATO,GATO.est==='corre'?1.6:1,.6);
  if(typeof ANDV!=='undefined')for(const o of ANDV)mov(o,1,1);
  if(typeof BINM!=='undefined'&&BINM&&!SEG.ativo)mov(BINM,1.3,1.2);   // o Bino (pe grande) tambem chuta as folhas
  if(REGIAO==='praca'&&emPreparo2()&&['anda','volta'].includes(b2.fase))mov(b2,1.2,1.1);   // 5A: o Borin andando com a escada tambem chuta as folhas
  if(REGIAO==='praca'&&emPreparo2()&&['caca','casa'].includes(b3.fase))mov(b3,1.1,.8);
  if(REGIAO==='praca'&&emPreparo2()&&b4.fase==='leva')mov(b4,1.3,1.2);
  for(const m of FCH.m){m.calma=Math.max(0,m.calma-dt);
    if(m.a<0){const p=m.calma?null:pis.find(p=>Math.abs(p.x-m.x)<(7+m.v*1.4)*p.r&&Math.abs(p.y-m.y)<(5+m.v*.6)*p.r);
      if(p){const d=p.d,f=p.f;
        m.a=0;if(FCH===FCZ&&CZA_V){for(let k=0;k<3+m.v*2;k++){const tp=Math.random()<.65?1:2;CZA_V.p.push({tipo:tp,voa:true,x:m.x+rnd(-6,6),y:m.y-rnd(2,10),vy:tp===2?-rnd(16,30):-rnd(2,10),f:rnd(0,6),fase:rnd(0,6),amp:rnd(3,9),t:0,dur:rnd(1,2.2)});}
          if(typeof SQ!=='undefined'&&SQ.S.neve)som(SQ.S.neve,.3);}   // o monte de cinza voa: flocos e fagulhas no ar e um puf (o som da neve fofa)
        m.vx=d[0]*f*(9+m.v*1.5)+rnd(-3,3);m.vy=d[1]*f*(6+m.v)+rnd(-2,2);m.x0=m.x;m.y0=m.y;m.dur=f>1.5?.75:.95;}}
    else{m.a+=dt;const k=Math.min(1,m.a/m.dur),e=1-(1-k)*(1-k);let nx=m.x0+m.vx*e,ny=m.y0+m.vy*e;if(!(ter(nx,ny)&1)){nx=m.x;ny=m.y;}m.x=nx;m.y=ny;
      if(k>=1){m.a=-1;m.v=Math.max(0,m.v-2);m.calma=1.2;}}}}
function desenhaMonte(m){const F=FCH,s=F.s;let q;if(m.a<0)q=m.v;else q=6+Math.min(11,Math.floor(m.a/m.dur*12));
  ctx.save();ctx.translate(m.x,m.y);if(m.esp)ctx.scale(-1,1);ctx.drawImage(noiteDe(F.i),q*F.w,0,F.w,F.h,-F.ax[q]*s,-F.ay[q]*s,F.w*s,F.h*s);ctx.restore();}
function desenhaFolhasChao(){if((ataque2()&&FCH!==FCZ)||!FCH||!FCH.i.complete)return;for(const m of FCH.m)if(m.a<0)desenhaMonte(m);}   // paradas: no chao, por baixo de todos
// PARDAIS (ref/vila2/passaros.png, 2026-11-26): bandinhos no chao bicando e pulando; quando o Jux chega perto o bando
// inteiro levanta voo para longe dele e vai pousar em outro canto da praca. Desenho todo da folha (olha p/ a direita).
const PAS=V.passaros?(()=>{const i=new Image();const P={...V.passaros,i,b:[],sil:null};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);P.sil=k;};i.src=V.passaros.atlas;
  for(const bd of V.passaros.bandos)P.b.push({voa:0,alvo:null,p:bd.map(([x,y])=>({x,y,h:0,esq:Math.random()<.5,an:Math.random()<.6?0:1,t:rnd(0,3),prox:rnd(1.5,4),vx:0,vy:0,dl:rnd(0,.25)}))});return P;})():null;
// pousam so no chao sem nada na frente (o mesmo chao do cachorro): antes pousavam atras das lanternas e postes e
// apareciam por cima deles (2026-11-26)
function pousoLivre(){for(let k=0;k<80;k++){const x=rnd(40,V.w-40),y=rnd(60,V.h-40);if((CAO_CHAO?caoChao(x,y)&&caoChao(x-7,y)&&caoChao(x+7,y):ter(x,y)&1)&&Math.hypot(x-hero.x,y-hero.y)>140)return [x,y];}return null;}
function passarosAtualiza(dt){if(!PAS)return;
  for(const B of PAS.b){
    if(!B.voa){const perto=B.p.some(p=>Math.hypot(p.x-hero.x,(p.y-hero.y)*1.3)<(hero.corre?46:hero.anda?32:18));
      if(perto){const a=pousoLivre();if(a){const dh=Math.hypot(B.p[0].x-hero.x,B.p[0].y-hero.y);som(REVOADA,.75*clamp(1-dh/260,.2,1));som(PIADOS[Math.floor(Math.random()*5)],.6*clamp(1-dh/260,.2,1));B.pia=rnd(.8,2);B.voa=1;B.alvo=a;for(const p of B.p){p.t=-p.dl;p.ox=rnd(-14,14);p.oy=rnd(-8,8);p.vx=0;p.vy=0;}}}}
    if(!B.voa){B.pia=(B.pia==null?rnd(0,4):B.pia)-dt;if(B.pia<=0){B.pia=rnd(2.5,7);const dh=Math.hypot(B.p[0].x-hero.x,B.p[0].y-hero.y);if(dh<320)som(PIADOS[Math.floor(Math.random()*5)],.55*Math.pow(1-dh/320,1.3));}}   // um piadinho de vez em quando, mais alto perto
    for(const p of B.p){p.t+=dt;
      if(!B.voa){if(p.t>p.prox){p.t=0;p.prox=rnd(1.5,4.5);p.an=Math.random()<.6?0:1;if(Math.random()<.3)p.esq=!p.esq;}
        if(p.an===1){const k=Math.floor(p.t*9)%6;if(k===3){const nx=p.x+(p.esq?-1:1)*dt*14;if(CAO_CHAO?caoChao(nx,p.y):ter(nx,p.y)&1)p.x=nx;}}}   // o pulinho anda um pouco
      else if(p.t>0){const tx=B.alvo[0]+p.ox,ty=B.alvo[1]+p.oy,dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
        const v=Math.min(150,40+p.t*160);if(d>2){p.x+=dx/d*Math.min(d,v*dt);p.y+=dy/d*Math.min(d,v*dt);p.esq=dx<0;}
        p.h=d>2?Math.min(48,p.t*70,d*.6):Math.max(0,p.h-60*dt);}}
    if(B.voa&&B.p.every(p=>p.t>0&&Math.hypot(B.alvo[0]+p.ox-p.x,B.alvo[1]+p.oy-p.y)<=2&&p.h<=0)){B.voa=0;for(const p of B.p){p.t=rnd(0,1);p.an=0;}}}}
function desenhaPassaro(p,B){const P=PAS,s=P.s;let q;
  if(!B.voa||p.t<=0)q=(p.an?6:0)+Math.floor(Math.max(0,p.t)*(p.an?9:7))%6;
  else if(p.h<=0&&p.t>.3)q=12;else q=p.t<.08?12:p.t<.16?13:14+Math.floor(p.t*14)%4;
  // sombra discreta (2026-11-26; lore: todo bicho tem sombra): a silhueta do pardal achatada no chao; voando ela fica
  // no chao, menor e mais clara quanto mais alto ele esta
  if(P.sil){const al=.42*clamp(1-p.h/55,.25,1),k=1-clamp(p.h/90,0,.45);ctx.save();ctx.globalAlpha=al;ctx.translate(p.x,p.y+.6);ctx.scale(p.esq?-k:k,.3*k);
    ctx.drawImage(P.sil,q*P.w,0,P.w,P.h,-P.ax[q]*s,-P.ay[q]*s,P.w*s,P.h*s);ctx.restore();}
  ctx.save();ctx.translate(p.x,p.y-p.h);if(p.esq)ctx.scale(-1,1);ctx.drawImage(P.i,q*P.w,0,P.w,P.h,-P.ax[q]*s,-P.ay[q]*s,P.w*s,P.h*s);ctx.restore();}
// VENDEDORES em pe ao lado da barraca (V2, 2026-11-26; ref/vila2/vendedora_pao.png, 8 quadros): parada respirando (0-1),
// mexendo o ensopado (2-3), arrumando o pao (4-5) e acenando (6-7) quando o Jux chega perto. Atras do balcao ela parecia
// "dentro da madeira": agora fica no chao, de corpo inteiro, na ordem de profundidade com o Jux (pes = obstaculo no mapa).
// SOMBRA (lore: so o Jux nao tem sombra; todo morador TEM): a propria silhueta do desenho, escura, deitada no chao para o
// chao de pedra, na frente dela, e mexendo junto com a animacao (o braco que acena tambem faz sombra).
const VEND=(V.vendedores||[]).map(d=>{const i=new Image();const v={...d,i,est:'parada',t:0,dur:rnd(2,5),acenou:-99,sil:null};
  i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,c.width,c.height);v.sil=c;};
  i.src=d.atlas;return v;});
// (2026-12-07, "na praca ficou extremamente lento" num notebook Ryzen 3450U): ctx.filter='blur()' a cada quadro derrubava a
// praca para 5 quadros/s quando o PC desenha sem placa de video. Agora a silhueta desfocada e feita UMA vez (por tamanho de
// desfoque, em pixels da folha) e guardada; no quadro so se desenha a copia pronta. escTela = escala atual da tela (zoom*HD).
const _BORRA=new WeakMap();
function filtrada(c,f){const w=c&&(c.naturalWidth||c.width),h=c&&(c.naturalHeight||c.height);if(!w||!h)return c;let m=_BORRA.get(c);if(!m){m={};_BORRA.set(c,m);}
  if(!m[f]){const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.filter=f;g.drawImage(c,0,0);m[f]=o;}return m[f];}
function borrada(c,px){return filtrada(c,'blur('+Math.max(.25,Math.round(px*4)/4)+'px)');}
function escTela(){const m=ctx.getTransform();return Math.hypot(m.a,m.b)||1;}
function sombraVendedor(v,q){if(!v||!v.sil||foraTela(v.x,v.y,90))return;   // (2026-12-05) fora da tela: nada de desfoque a toa
  const sb=borrada(v.sil,1.5/(escTela()*v.s));
  if(v.deitado){ctx.save();ctx.globalAlpha=.45;ctx.translate(v.x,v.y-2);ctx.transform(1,0,0,.18,0,0);   // deitado: so a sombrinha colada embaixo do corpo
    if(v.esq)ctx.scale(-1,1);ctx.drawImage(sb,q*v.w,0,v.w,v.h,-v.ax*v.s,-v.ay*v.s,v.w*v.s,v.h*v.s);ctx.restore();return;}
  const F=FOGOS_V&&FOGOS_V[0]?FOGOS_V[0].lugares[0]:null,src=[q*v.w,0,v.w,v.h,-v.ax*v.s,-v.ay*v.s,v.w*v.s,v.h*v.s];
  const dx=F?v.x-F[0]:-1,dy=F?v.y-F[1]:0,dd=Math.hypot(dx,dy)||1;
  if(v===CAO||v.cao){   // CACHORRO (2026-11-26: "a sombra dele ta bugando"): ele anda pela praca toda e a sombra trocava de jeito de
    // repente ao passar perto/longe do fogo. Agora e UMA sombra so: a sombrinha embaixo do corpo sempre e a sombra jogada
    // pelo fogo que vai sumindo devagar conforme ele se afasta (sem pulo)
    const f=F?clamp(1-dd/230,0,1):0,ux=dx/dd,uy=dy/dd,tr=1+.10*Math.sin(t*9.3)+.06*Math.sin(t*15.1),L=.55*tr;
    ctx.save();ctx.translate(v.x,v.y);
    ctx.globalAlpha=.6;ctx.save();ctx.transform(1,0,0,.14,0,0);if(v.esq)ctx.scale(-1,1);ctx.drawImage(sb,...src);ctx.restore();
    if(f>.02){ctx.globalAlpha=.5*f;ctx.transform(1-.3*Math.abs(ux),0,-L*ux,.2-L*uy*.6,0,0);if(v.esq)ctx.scale(-1,1);ctx.drawImage(sb,...src);}
    ctx.restore();return;}
  if(F&&dd<170){   // PERTO DA FOGUEIRA (2026-11-26: "a sombra de quem ta na fogueira ta estranha"): a luz e o fogo, baixo e perto,
    // entao a sombra sai dos pes para o lado CONTRARIO do fogo, curta, macia e tremendo junto com as chamas; mais uma
    // sombrinha escura bem embaixo do corpo (onde a luz nao chega), que prende a pessoa no banco
    const ux=dx/dd,uy=dy/dd,tr=1+.10*Math.sin(t*9.3+v.x)+.06*Math.sin(t*15.1),L=.6*tr;
    ctx.save();ctx.translate(v.x,v.y);
    ctx.globalAlpha=.65;ctx.save();ctx.transform(1,0,0,.16,0,0);if(v.esq)ctx.scale(-1,1);ctx.drawImage(sb,...src);ctx.restore();   // embaixo do corpo
    ctx.globalAlpha=.55*(1.1-.1*tr);ctx.transform(1-.3*Math.abs(ux),0,-L*ux,.2-L*uy*.6,0,0);if(v.esq)ctx.scale(-1,1);ctx.drawImage(sb,...src);   // jogada pelo fogo
    ctx.restore();return;}
  // longe da fogueira (vendedores): deitada no chao, para o lado contrario do fogo
  ctx.save();ctx.globalAlpha=.75;ctx.translate(v.x,v.y);ctx.transform(1,0,dx<0?.4:-.4,-.28,0,0);if(v.esq)ctx.scale(-1,1);ctx.drawImage(v.sil,...src);ctx.restore();}
// CACHORRO da praca (V4, 2026-11-26; ref/vila2/cachorro.png, 3x6 olhando para a direita): 0-5 andando, 6-8 sentado
// abanando, 9-11 cocando a orelha, 12-14 dormindo, 15-17 levantando a cabeca e abanando. Dorme no chao quente perto da
// fogueira; acorda quando o Jux chega, senta, coca a orelha, passeia pela praca, as vezes segue o Jux e volta a dormir.
const CAO=V.cachorro?(()=>{const d=V.cachorro,i=new Image();const c={...d,i,sil:null,x:d.cama[0],y:d.cama[1],est:'dorme',t:0,dur:rnd(15,30),esq:false,alvo:null,passeios:0};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);c.sil=k;};
  i.src=d.atlas;return c;})():null;
// latidos (CC0, ver CREDITOS.txt): acordando com o Jux, comecando a seguir e de vez em quando sentado; volume pela distancia
const LATIDOS=[0,1,2].map(i=>arq('assets/vila/latido_'+i)),LATIDO2=arq('assets/vila/latido_duplo'),CAO_CONTENTE=arq('assets/vila/cao_contente');
function late(c,duplo){const d=Math.hypot(hero.x-c.x,hero.y-c.y),v=.75*clamp(1-d/320,.08,1);som(duplo?LATIDO2:LATIDOS[Math.floor(Math.random()*3)],v);c.ultLatido=t;}
// chao do cachorro (longe das frentes): imagem propria V.chao_cao (antes ia no canal verde do terreno = neve, e as
// pegadas de gelo apareciam na pedra)
let CAO_CHAO=null;if(V.chao_cao){const m=new Image();m.onload=()=>{const k=document.createElement('canvas');k.width=V.w;k.height=V.h;const g=k.getContext('2d');g.drawImage(m,0,0,V.w,V.h);
  const d=g.getImageData(0,0,V.w,V.h).data;CAO_CHAO=new Uint8Array(V.w*V.h);for(let i=0;i<CAO_CHAO.length;i++)CAO_CHAO[i]=d[i*4]>127?1:0;CGR=null;};m.src=V.chao_cao;}
const caoChao=(x,y)=>{if(!CAO_CHAO)return false;x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<V.w&&y<V.h&&CAO_CHAO[y*V.w+x]===1;};
const caoLivre=(x,y)=>[[0,0],[-8,0],[8,0],[0,-3]].every(([a,b])=>caoChao(x+a,y+b));
// andando de FRENTE (descendo, 0-5) e de COSTAS (subindo, 6-11): ref/vila2/cachorro_frente_costas.png (2026-11-26)
// poses do cachorro GANHANDO carinho (ref/vila2/cachorro_carinho.png, 1 x 8, sentado virado para a direita): 0-1 sentado
// feliz, 2-3 olhos fechados empurrando a cabeca na mao, 4-5 cabeca inclinada (coca atras da orelha), 6-7 lambendo
const CAO_REAGE=V.cachorro_carinho?(()=>{const d=V.cachorro_carinho,i=new Image();const o={...d,i,sil:null,cao:true};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);o.sil=k;};
  i.src=d.atlas;return o;})():null;
const CAO_FB=V.cachorro_fb?(()=>{const d=V.cachorro_fb,i=new Image();const o={...d,i,sil:null,cao:true};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);o.sil=k;};
  i.src=d.atlas;return o;})():null;
function caoVai(c,x,y,est,vel){c.rota=null;c.pr=null;c.alvo=[x,y];c.est=est;c.t=0;c.vel=vel||30;}
function caoAtualiza(dt){const c=CAO;if(!c)return;c.t+=dt;const dh=Math.hypot(hero.x-c.x,(hero.y-c.y)*1.2);
  const muda=(est,dur)=>{c.est=est;c.t=0;c.dur=dur;};
  if(c.est==='dorme'){if(dh<65){muda('acorda',rnd(2.5,4));c.latir=.55;}else if(c.t>c.dur)muda('senta',rnd(3,5));return;}
  if(c.est==='acorda'){c.esq=hero.x<c.x;if(c.latir&&c.t>c.latir){c.latir=0;late(c,Math.random()<.5);}if(c.t>c.dur){if(dh<90)muda('senta',rnd(3,5));else muda('dorme',rnd(20,40));}return;}
  if(c.est==='coca'){if(c.t>c.dur)muda('senta',rnd(2,4));return;}
  if(c.est==='carinho'){if(!c.cena)c.esq=hero.x<c.x;if(c.t>c.dur){c.cena=false;c.esq=hero.x<c.x;muda('senta',rnd(4,7));}return;}
  if(c.est==='senta'){if(dh<90)c.esq=hero.x<c.x;if(dh<200&&t-(c.ultLatido||-99)>14&&Math.random()<dt*.06)late(c,false);if(c.t<c.dur)return;
    if(dh<110&&Math.random()<.45){late(c,true);c.est='segue';c.t=0;c.dur=rnd(7,11);c.vel=hero.corre?70:38;return;}
    if(Math.random()<.3){muda('coca',rnd(1.5,2.5));return;}
    if(c.passeios>=3){c.passeios=0;caoVai(c,c.cama[0],c.cama[1],'volta',26);return;}
    const p=c.passeio[Math.floor(Math.random()*c.passeio.length)];c.passeios++;caoVai(c,p[0],p[1],'anda',28);return;}
  // andando: passeio, voltando para a cama ou seguindo o Jux. 2026-11-26: ia em linha reta e, entre os bancos e a
  // fogueira, batia nas coisas e "ficava andando sem parar" no mesmo lugar -> agora acha o CAMINHO (grade do chao dele)
  // e, se mesmo assim nao sair do lugar, senta.
  if(c.est==='segue'){const tx=hero.x+(hero.x<c.x?18:-18),ty=hero.y+4;c.vel=hero.corre?72:(hero.anda?40:30);
    if(c.t>c.dur){muda('senta',rnd(3,6));return;}
    if(Math.hypot(tx-c.x,ty-c.y)<8){c.esq=hero.x<c.x;c.parado=true;c.rota=null;return;}c.parado=false;
    if(!c.rota||t-(c.rotaT||0)>.6){c.rota=caoCaminho(c.x,c.y,tx,ty);c.rotaT=t;if(!c.rota){c.esq=hero.x<c.x;c.parado=true;return;}}}
  else if(!c.rota){c.rota=caoCaminho(c.x,c.y,c.alvo[0],c.alvo[1]);if(!c.rota){muda('senta',rnd(3,6));return;}}
  if(!c.rota.length){c.rota=null;if(c.est==='volta'){c.esq=false;muda('dorme',rnd(20,40));}else if(c.est!=='segue')muda('senta',rnd(3,7));return;}
  const [tx,ty]=c.rota[0],dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy);
  if(d<2.5){c.rota.shift();return;}
  const st=Math.min(d,c.vel*dt);c.x+=dx/d*st;c.y+=dy/d*st;if(Math.abs(dx)>1)c.esq=dx<0;
  {const nd=Math.abs(dy)>Math.abs(dx)*1.15?(dy>0?'frente':'costas'):Math.abs(dx)>Math.abs(dy)*.87?'lado':c.dir||'lado';c.dir=nd;}   // folga entre as duas para nao ficar trocando
  // preso (nao andou quase nada em 1,5 s): senta
  if(!c.pr||t-c.pr.t>1.5){if(c.pr&&Math.hypot(c.x-c.pr.x,c.y-c.pr.y)<4){c.rota=null;c.pr=null;muda('senta',rnd(3,6));return;}c.pr={x:c.x,y:c.y,t};}}
// grade do chao do cachorro (celulas de 6): busca em largura, 8 direcoes; o caminho volta como pontos (so as curvas)
const CG=6;let CGR=null,CGW=0,CGH=0;
function caoGrade(){if(CGR)return CGR;if(!CAO_CHAO)return null;CGW=Math.ceil(V.w/CG);CGH=Math.ceil(V.h/CG);CGR=new Uint8Array(CGW*CGH);
  for(let gy=0;gy<CGH;gy++)for(let gx=0;gx<CGW;gx++)CGR[gy*CGW+gx]=caoLivre(gx*CG+CG/2,gy*CG+CG/2)?1:0;return CGR;}
function caoCelula(x,y){const G=caoGrade();if(!G)return -1;const gx=clamp(Math.floor(x/CG),0,CGW-1),gy=clamp(Math.floor(y/CG),0,CGH-1);
  if(G[gy*CGW+gx])return gy*CGW+gx;let m=-1,md=1e9;for(let r=1;r<6&&m<0;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++){if(xx<0||yy<0||xx>=CGW||yy>=CGH||!G[yy*CGW+xx])continue;const dd=Math.hypot(xx-gx,yy-gy);if(dd<md){md=dd;m=yy*CGW+xx;}}return m;}
function caoCaminho(x0,y0,x1,y1,ev){const G=caoGrade();const a=caoCelula(x0,y0),b=caoCelula(x1,y1);if(!G||a<0||b<0)return null;if(a===b)return [[x1,y1]];
  const vem=new Int32Array(CGW*CGH).fill(-1);vem[a]=a;const fila=[a];let h=0;
  const viz=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(h<fila.length){const k=fila[h++];if(k===b)break;const kx=k%CGW,ky=(k/CGW)|0;
    for(const [ex,ey] of viz){const nx=kx+ex,ny=ky+ey;if(nx<0||ny<0||nx>=CGW||ny>=CGH)continue;const n=ny*CGW+nx;if(vem[n]>=0||!G[n])continue;if(ev){const de=Math.hypot(nx*CG+CG/2-ev[0],ny*CG+CG/2-ev[1]);if(de<ev[2]&&(ev[3]==null||de<ev[3]))continue;}
      if(ex&&ey&&(!G[ky*CGW+nx]||!G[ny*CGW+kx]))continue;vem[n]=k;fila.push(n);}}
  if(vem[b]<0)return null;const pts=[];for(let k=b;k!==a;k=vem[k])pts.push(k);pts.reverse();
  const out=[];let ld=null;for(let i=0;i<pts.length;i++){const k=pts[i],nk=pts[i+1];const dd=nk==null?null:(nk-k);if(dd!==ld||nk==null)out.push([(k%CGW)*CG+CG/2,((k/CGW)|0)*CG+CG/2]);ld=dd;}
  if(caoLivre(x1,y1))out.push([x1,y1]);return out;}
// CARINHO no cachorro (2026-11-26): perto dele aparece "F para fazer carinho"; o F (ou ENTER/E/espaco) faz carinho.
// Enquanto a folha do Jux fazendo carinho (ref/vila2/jux_carinho_cao.png) nao chega, o cachorro reage sozinho:
// vira para o Jux, senta abanando o rabo, fecha os olhos e faz o som de contente.
function caoPerto(){const c=CAO;return c&&!ataque2()&&!fala&&!hero.senta&&!hero.poco&&!hero.carinho&&c.est!=='carinho'&&Math.hypot(hero.x-c.x,(hero.y-c.y)*1.3)<34;}
// com a folha (ref/vila2/jux_carinho_cao.png): o Jux para do lado do cachorro e a CENA (os dois juntos) toca no lugar
// deles; Jux a esquerda como na folha, ou espelhada se ele veio pela direita. O Jux continua sem sombra (lore).
// v2 (2026-11-26): o cachorro e o PROPRIO cachorro do jogo; a folha e so o Jux agachado, com as cores do Jux do jogo
const CAR=V.carinho_jux?(()=>{const i=new Image();i.src=V.carinho_jux.atlas;return {...V.carinho_jux,i};})():null;
const CAR_SEM=V.carinho_jux_sem?(()=>{const i=new Image();i.src=V.carinho_jux_sem.atlas;return {...V.carinho_jux_sem,i};})():null;   // carinho SEM ESPADA (antes de pegar a espada)
function carJux(){return (!hero.espada&&CAR_SEM)?CAR_SEM:CAR;}
const CAR_TEMPOS=[[0,.35],[1,.3],[2,.4],[3,.4],[4,.4],[3,.4],[4,.4],[5,.8],[6,.9],[7,.5]];
const CAR_DUR=CAR_TEMPOS.reduce((a,b)=>a+b[1],0);
function carinhoQuadro(tt){let a=0;for(const [q,d] of CAR_TEMPOS){a+=d;if(tt<a)return q;}return 7;}
// fase -> quadro do Jux (folha v3): na coçadinha (fase 5) ele fica com a mao na cabeca (quadro 4); o quadro 5 da folha
// saiu com ele cocando a PROPRIA orelha e nao e usado
const CAR_JUXQ=[0,1,2,3,3,3,6,7];   // carinho e coçadinha: SO o quadro 3 (mao no alto da cabeca); o 4 descia a mao para os olhos do cachorro
function caoCarinho(){const c=CAO;if(!caoPerto())return false;
  if(CAR&&CAR.i.complete){let esp=hero.x>c.x;const pos=e=>[c.x+(e?-CAR.pe:CAR.pe)+(e?4:-4),c.y];   // o meio dos pes do Jux (o bico da bota encosta no cachorro)
    if(!livre(...pos(esp))&&livre(...pos(!esp)))esp=!esp;const [hx,hy]=pos(esp);
    c.rota=null;c.est='carinho';c.t=0;c.dur=CAR_DUR;c.esq=!esp;c.cena=true;hero.alvo=null;hero.anda=false;hero.x=hx;hero.y=hy;hero.carinho={t:0,esp};
    setTimeout(()=>{if(hero.carinho)som(CAO_CONTENTE,.8);},1100);setTimeout(()=>{if(hero.carinho)som(CAO_CONTENTE,.7);},3500);return true;}
  c.cena=false;c.rota=null;c.esq=hero.x<c.x;c.est='carinho';c.t=0;c.dur=3.2;hero.alvo=null;hero.olha=hero.x<c.x?'direita':'esquerda';
  som(CAO_CONTENTE,.8);setTimeout(()=>{if(c.est==='carinho')som(CAO_CONTENTE,.6);},1500);return true;}
window.JUX_F_INTERAGE=()=>{if(caoPerto()){caoCarinho();return true;}return false;};
// GATO da praca (V4, 2026-11-26; ref/vila2/gato.png 3x6 olhando para a direita): arisco. Dorme enrolado ou fica sentado
// se lambendo num canto; quando o Jux chega perto (correndo, de mais longe) ele acorda assustado e FOGE correndo para o
// canto mais longe do Jux, pelo caminho do chao livre (o mesmo do cachorro: nao some atras das coisas). Tem sombra.
const GATO=V.gato?(()=>{const d=V.gato,i=new Image();const c0=d.cantos[0];const g={...d,i,sil:null,cao:true,x:c0[0],y:c0[1],est:'dorme',t:0,dur:rnd(10,25),esq:false,rota:null,vel:0};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0b0f1c';x.fillRect(0,0,k.width,k.height);g.sil=k;};
  i.src=d.atlas;return g;})():null;
const GATO_FB=V.gato_fb?(()=>{const d=V.gato_fb,i=new Image();const o={...d,i,sil:null,cao:true};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0b0f1c';x.fillRect(0,0,k.width,k.height);o.sil=k;};
  i.src=d.atlas;return o;})():null;
// miados (CC0) de vez em quando acordado e quando o Jux para perto; chiado de susto (CC-BY) ao fugir. Volume pela distancia
const MIADOS=[0,1,2].map(i=>arq('assets/vila/miado_'+i)),GATO_BRAVO=[0,1].map(i=>arq('assets/vila/gato_bravo_'+i));
function mia(g,lista,v){const d=Math.hypot(hero.x-g.x,hero.y-g.y);som(lista[Math.floor(Math.random()*lista.length)],v*clamp(1-d/300,.08,1));g.ultMia=t;}
function gatoAtualiza(dt){const g=GATO;if(!g)return;g.t+=dt;const dh=Math.hypot(hero.x-g.x,(hero.y-g.y)*1.2);
  if((g.est==='lambe'||g.est==='senta')&&t-(g.ultMia||-99)>9&&Math.random()<dt*(dh<120?.25:.06))mia(g,MIADOS,.6);
  const muda=(e,d)=>{g.est=e;g.t=0;g.dur=d;};const susto=hero.corre?95:hero.anda?55:30;
  if(g.est==='dorme'||g.est==='lambe'||g.est==='senta'){
    if(dh<susto&&!(g.calmo>t)){g.esq=hero.x<g.x;muda('assusta',.55);return;}
    if(g.t>g.dur){if(g.est==='dorme')muda(Math.random()<.5?'lambe':'senta',rnd(3,6));else if(g.est==='lambe')muda('senta',rnd(3,6));else muda(Math.random()<.4?'dorme':'lambe',rnd(8,20));}
    return;}
  if(g.est==='assusta'){if(!g.chiou){g.chiou=true;mia(g,GATO_BRAVO,.7);}if(g.t>g.dur){g.chiou=false;   // foge para o lugar mais longe do Jux que ele CONSIGA alcançar (cantos + pontos de passeio)
      const alvos=[...g.cantos,...(CAO?CAO.passeio:[])].filter(c=>Math.hypot(c[0]-g.x,c[1]-g.y)>40).sort((a,b)=>Math.hypot(b[0]-hero.x,b[1]-hero.y)-Math.hypot(a[0]-hero.x,a[1]-hero.y));
      g.rota=null;for(const c of alvos.slice(0,8)){g.rota=caoCaminho(g.x,g.y,c[0],c[1]);if(g.rota)break;}
      if(!g.rota){muda('dorme',rnd(6,10));g.calmo=t+6;return;}g.est='corre';g.t=0;g.vel=hero.corre?115:95;}return;}
  if(g.est==='corre'){if(!g.rota||!g.rota.length){g.rota=null;muda('senta',rnd(3,6));return;}
    const [tx,ty]=g.rota[0],dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);if(d<3){g.rota.shift();return;}
    const st=Math.min(d,g.vel*dt);g.x+=dx/d*st;g.y+=dy/d*st;if(Math.abs(dx)>.5)g.esq=dx<0;
    g.dir=Math.abs(dy)>Math.abs(dx)*1.15?(dy>0?'frente':'costas'):Math.abs(dx)>Math.abs(dy)*.87?'lado':g.dir||'lado';}}
function desenhaGato(){const g=GATO;if(!g||!g.i.complete)return;const t_=g.t;let q;
  if(g.est==='dorme')q=12+Math.floor(t_*1.2)%3;else if(g.est==='assusta')q=t_<.12?15:t_<.25?16:17;
  else if(g.est==='lambe')q=6+Math.floor(t_*4)%3;else if(g.est==='senta')q=9+Math.floor(t_*2)%3;else q=Math.floor(t_*14)%6;
  if(g.est==='corre'&&GATO_FB&&GATO_FB.i.complete&&(g.dir==='frente'||g.dir==='costas')){   // fugindo para baixo / para cima
    const F=GATO_FB,qf=(g.dir==='costas'?6:0)+Math.floor(t_*14)%6;F.x=g.x;F.y=g.y;F.esq=false;sombraVendedor(F,qf);
    ctx.drawImage(F.i,qf*F.w,0,F.w,F.h,g.x-F.ax*F.s,g.y-F.ay*F.s,F.w*F.s,F.h*F.s);return;}
  sombraVendedor(g,q);ctx.save();ctx.translate(g.x,g.y);if(g.esq)ctx.scale(-1,1);ctx.drawImage(g.i,q*g.w,0,g.w,g.h,-g.ax*g.s,-g.ay*g.s,g.w*g.s,g.h*g.s);ctx.restore();}
// OSKAR andando (V6, 2026-11-26; ref/vila2/oskar_andar.png 3x6: frente, costas, lado direita): o lenhador calado da
// historia passeia pela praca com o feixe de lenha, pelo caminho do chao livre; para e olha para o Jux quando ele chega
const ANDV=(V.andarilhos||[]).map(d=>{const i=new Image();const o={...d,i,sil:null,ac:null,x:d.inicio[0],y:d.inicio[1],est:'para',t:0,dur:rnd(2,5),dir:'frente',esq:false,rota:null,dist:0};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);o.sil=k;};
  i.src=d.atlas;
  if(d.acoes){const j=new Image();const A={...d.acoes,i:j,sil:null};j.onload=()=>{const k=document.createElement('canvas');k.width=j.width;k.height=j.height;const g=k.getContext('2d');g.drawImage(j,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);A.sil=k;};j.src=d.acoes.atlas;o.ac=A;}
  return o;});
// ACOES (ref/vila2/oskar_acoes.png 3x6, de frente; 2026-11-26 "ele so anda, nao faz mais nada"): 0-2 parado ajeitando a
// lenha, 3-5 acena (cumprimento serio), 6-11 larga a lenha / racha uma tora com o machado / junta / poe no ombro,
// 12-15 sentado no toco soprando as mãos, 16-17 tira a neve do gorro. Cada acao = lista de [quadro, segundos]
const MACHADO=[0,1,2].map(i=>arq('assets/vila/machado_'+i));   // machado na madeira (CC0, ver CREDITOS.txt)
const ACOES_OSKAR={espera:[[0,.9],[1,.9],[2,.5],[1,.9]],acena:[[3,.35],[4,.35],[5,.6],[4,.35],[3,.5]],
  racha:[[6,.7],[7,.45],[8,.4],[9,.55],[7,.45],[8,.4],[9,.55],[7,.45],[8,.4],[9,.7],[10,.9],[11,.7]],
  descansa:[[12,1.4],[13,1.4],[12,1.4],[13,1.4],[14,.8],[15,1],[14,.8],[15,1],[12,1.4],[16,.7],[17,.8],[16,.7]]};
// TICO (ref/vila2/tico_acoes.png 3x6): 0-1 parado, 2-3 pula, 4-5 acena; 6-11 faz bola de neve / joga / ri; 12-17 anjo de neve
const ACOES_TICO={espera:[[0,.6],[1,.6]],oi:[[2,.18],[3,.3],[2,.18],[3,.3],[4,.3],[5,.3],[4,.3],[5,.4]],
  bola:[[6,.5],[7,.5],[6,.5],[7,.5],[8,.4],[9,.35],[10,.6],[11,.5],[11,.4]],
  anjo:[[12,.9],[13,.5],[14,.35],[15,.35],[14,.35],[15,.35],[14,.35],[15,.35],[13,.6],[16,.6],[17,.7]]};
// INGRID (ref/vila2/ingrid_acoes.png 3x6): 0-1 parada, 2-3 oferece pao, 4-5 acena; 6-11 pa de padeiro / tira pao / cesta / limpa as maos;
// 12-15 varre a neve, 16-17 sopra as maos. Fica na porta da padaria (fixo)
const ACOES_INGRID={espera:[[0,.7],[1,.7]],oi:[[2,.35],[3,.7],[2,.3],[4,.3],[5,.4],[4,.3],[5,.5]],
  forno:[[6,.8],[7,.6],[8,1],[8,.7],[9,.9],[10,.8],[11,.8],[10,.6]],
  varre:[[12,.5],[13,.35],[14,.35],[15,.4],[13,.35],[14,.35],[15,.4],[13,.35],[14,.35],[15,.4],[16,.7],[17,.7],[16,.7],[17,.8]]};
// HALVARD (ref/vila2/halvard_acoes.png 3x6): 0-1 bracos cruzados, 2-3 acena, 4-5 mao no peito; 6-9 raspa a pele, 10-11 dobra;
// 12-14 afia a faca, 15-17 testa o arco e confere a flecha. Fica na frente da casa das peles (fixo)
const ACOES_HALVARD={espera:[[0,.9],[1,.9]],oi:[[2,.3],[3,.7],[2,.3],[4,.6],[5,.7]],
  pele:[[6,.45],[7,.45],[8,.45],[9,.45],[6,.45],[7,.45],[8,.45],[9,.45],[6,.45],[7,.45],[10,.9],[11,1]],
  armas:[[12,.4],[13,.3],[14,.3],[13,.3],[14,.3],[12,.4],[13,.3],[14,.4],[15,.8],[16,1.1],[15,.5],[17,1.2]]};
// VOVO HILDA (ref/vila2/vovo_acoes.png 3x6): 0-1 parada na bengala, 2-3 "hmpf", 4-5 ri; 6-7 bate a bengala, 8-9 sacode no ar,
// 10-11 aponta; 12-14 toma cha, 15-17 pensando. Fica ao pe da escadaria do casarao (a casa dela, fixo)
const ACOES_VOVO={espera:[[0,.9],[1,.9]],oi:[[2,.5],[3,.6],[2,.4],[0,.5]],ri:[[4,.4],[5,.4],[4,.4],[5,.5]],
  bronca:[[6,.25],[7,.3],[6,.25],[7,.3],[8,.3],[9,.3],[8,.3],[9,.35],[10,.5],[11,.6]],
  cha:[[12,.9],[13,.8],[14,1.2],[13,.8],[12,.9]],pensa:[[15,1],[16,.9],[17,1.1],[16,.9]]};
// BORIN (ref/vila2/borin_acoes.png 3x6): 0-5 martelando de lado (3 = o martelo bate: faiscas + som); 6-7 parado com o martelo
// no ombro, 8-9 acena, 10-11 ri; 12-13 enxuga o suor, 14-15 confere a espada, 16-17 mergulha na agua (vapor)
// 2026-11-27: o Borin vem desenhado JUNTO com a bigorna (ref/vila2/borin_bigorna.png 1x6): 0 parado com o martelo no tampo,
// 1 levanta, 2 no alto, 3 BATE no meio do tampo (faiscas + som), 4 volta, 5 descansa. A bigorna do mapa foi tirada
const MART=[[0,.35],[1,.22],[2,.3],[3,.22],[4,.2],[5,.35]];
const ACOES_BORIN={espera:[[0,1.2],[5,1]],martela:[...MART,...MART,...MART,...MART,...MART,[0,.8]],oi:[[0,1.4]]};
// MERCADORES da Forja (ref/vila2/mercadores.png 3x6, uma pessoa por fileira; o.lin = a fileira): 0-1 parado, 2-3 chama /
// joga a maca / oferece o pao, 4-5 mostra o pote / acena / bate a farinha. Quadros 0-5 + 6*o.lin
const ACOES_MERC={espera:[[0,.7],[1,.7]],chama:[[2,.35],[3,.45],[2,.35],[3,.45],[2,.35],[3,.6]],mostra:[[4,.6],[5,.8],[4,.6],[5,.9]],oi:[[4,.4],[5,.5],[4,.4],[5,.6]]};
// FAZENDEIRO do Chiqueiro (ref/vila2/fazendeiro_acoes.png 3x6, de lado para a direita): 0-1 parado com o balde no chao,
// 2-5 acena; 6-11 despeja a lavagem (no cocho do Sir Bacon); 12-17 joga milho (as galinhas vem correndo comer)
const ACOES_FAZ={espera:[[0,.9],[1,.9]],oi:[[0,.25],[2,.25],[3,.3],[4,.3],[5,.3],[4,.3],[5,.4],[1,.4]],
  lavagem:[[6,.6],[7,.5],[8,.45],[9,.9],[10,.7],[11,.7]],
  milho:[[12,.5],[13,.4],[14,.35],[15,.3],[16,.6],[17,.5],[13,.4],[14,.35],[15,.3],[16,.6],[17,.8]]};
// GUARDA DO PORTAO (ref/vila2/guarda_acoes.png 3x6, de frente): 0-1 vigia, 2-5 acena; 6-11 sopra as maos; 12-17 bate a lanca
const ACOES_GUARDA={espera:[[0,1],[1,1]],oi:[[0,.3],[2,.25],[3,.3],[4,.3],[5,.3],[4,.3],[5,.4],[1,.4]],
  sopra:[[6,.4],[7,.5],[8,.6],[9,.8],[10,.4],[9,.6],[10,.4],[11,.6]],
  bate:[[12,.5],[13,.35],[14,.6],[15,.35],[16,.6],[17,.7]]};
const ACOES_POR={guarda:ACOES_GUARDA,fazendeiro:ACOES_FAZ,oskar:ACOES_OSKAR,tico:ACOES_TICO,ingrid:ACOES_INGRID,halvard:ACOES_HALVARD,vovo:ACOES_VOVO,borin:ACOES_BORIN,miudezas:ACOES_MERC,verdureiro:ACOES_MERC,padeiro_f:ACOES_MERC};
const FAISCAS_B=[];   // faiscas da bigorna: pontinhos laranjas que pulam e caem
function acaoLista(o){return (ACOES_POR[o.id]||ACOES_OSKAR)[o.acao];}
function acaoQuadro(o){const L=acaoLista(o);let a=0;const tot=L.reduce((x,y)=>x+y[1],0),tt=o.acao==='espera'?o.t%tot:o.t;for(const [q,d] of L){a+=d;if(tt<a)return q+6*(o.lin||0);}return null;}
function acaoDur(n,o){return ((o&&ACOES_POR[o.id])||ACOES_OSKAR)[n].reduce((a,b)=>a+b[1],0);}
// neve no chao das Casas (camada + onde e neve: canal verde do terreno)
const NEVEC=V.neve_chao||null;   // a neve ja vem desenhada no mapa; aqui so os pontos onde o Tico brinca
function desenhaNeveChao(){}
const naNeve=(x,y)=>!!(ter(x,y)&2);
// 2026-11-28 ("o Tico ta se deitando onde nao tem neve"): o canal da neve agora tambem marca a neve FINA do mapa (pegadas);
// o anjo e a bola so no MONTE de neve de verdade (V.neve_chao), com folga para o corpo deitado caber dentro dele
const neveTico=(x,y)=>!!NEVEC&&x>NEVEC.x+16&&x<NEVEC.x+NEVEC.w-16&&y>NEVEC.y+8&&y<NEVEC.y+NEVEC.h-6&&naNeve(x,y)&&naNeve(x-14,y)&&naNeve(x+14,y);
const halvardMorto=()=>!!(typeof JOGO!=='undefined'&&JOGO.cap2&&JOGO.cap2.halvardMorreu);   // historia: depois do Cap. 2 o Halvard nao aparece
function andarilhosAtualiza(dt){for(const o of ANDV){if(o.id==='halvard'&&!halvardAqui2())continue;if(o.id==='vovo'&&vovoFora())continue;if(o.id==='tico'&&REGIAO==='casas'&&(rondaAtiva()||ticoNoAltar2()))continue;if(o.id==='ingrid'&&ingridNoite()){o.x=R3_ING[0];o.y=R3_ING[1];continue;}if(o.id==='borin'&&borinNoite())continue;if(o.id==='guarda'&&guardaNoite()){o.x=R6_G[0];o.y=R6_G[1];continue;}if(o.id==='borin'&&borinNaPraca2())continue;if(o.id==='oskar'&&oskarNaPraca4())continue;if(o.id==='oskar'&&REGIAO==='praca'&&r9.pt!=null)continue;o.t+=dt;
  if(FALA_COM===o.id){o.rota=null;o.est='para';o.t=0;o.dur=2;conv2Olha(o);continue;}   // conversando: para e olha para o Jux
  const dx=hero.x-o.x,dy=hero.y-o.y,dh=Math.hypot(dx,dy*1.2);
  if(o.id==='vovo'&&hero.corre&&dh<70&&(o.est!=='acao'||o.acao!=='bronca')&&t-(o.bronca||-99)>6){o.bronca=t;o.est='acao';o.acao='bronca';o.t=0;o.dur=acaoDur('bronca',o);o.dir='frente';
    o.alt=40;baloes.length=0;balao(o,BRONCAS[Math.floor(Math.random()*BRONCAS.length)]);o.falou=t;continue;}   // a Vovo: correr perto dela = bronca
  if(dh<42&&!hero.carinho){o.rota=null;
    if(o.ac&&!manha2()&&o.est!=='acao'&&t-(o.acenou||-99)>15){   // (5E-2: de manha, de luto, ninguem acena nem anuncia)
o.est='acao';o.t=0;o.acenou=t;o.dir='frente';
      if(ACOES_POR[o.id]===ACOES_MERC){o.acao=o.id==='padeiro_f'?'chama':'oi';o.dur=acaoDur(o.acao,o);const OI={miudezas:'Potes, agulhas, linha! Tudo o que falta na sua casa!',verdureiro:'Maçã fresquinha, Jux! Pega uma!',padeiro_f:'Pão quente! Olha o tamanho desse!'};if(!baloes.length&&!fala){o.alt=46;balao(o,OI[o.id]);o.falou=t;}}
      else if(o.id==='borin'){o.acao='oi';o.dur=acaoDur('oi',o);if(!baloes.length&&!fala){o.alt=48;balao(o,Math.random()<.5?'Ha! O forasteiro! Quer uma espada nova?':'Cuidado, as faíscas pulam longe!');o.falou=t;}}
      else if(o.id==='vovo'){o.acao=Math.random()<.25?'ri':'oi';o.dur=acaoDur(o.acao,o);if(!baloes.length&&!fala){o.alt=40;balao(o,o.acao==='ri'?'Hehe. Até que você é bonzinho, forasteiro.':(Math.random()<.5?'Hmpf. Voltaram inteiros. Ótimo.':'Hmpf. Limpe as botas antes de entrar.'));o.falou=t;}}
      else if(o.id==='halvard'){o.acao='oi';o.dur=acaoDur('oi',o);if(!baloes.length&&!fala){o.alt=48;balao(o,Math.random()<.5?'Que bom que voltou inteiro, Jux.':'Viu o Tico por aí? Ele não para quieto.');o.falou=t;}}
      else if(o.id==='ingrid'){o.acao='oi';o.dur=acaoDur('oi',o);if(!baloes.length&&!fala){o.alt=46;balao(o,Math.random()<.5?'Leva pão, Jux! Tá quentinho.':'Oi, Jux! Fiz pão de mel de novo.');o.falou=t;}}
      else if(o.id==='guarda'){o.acao='oi';o.dur=acaoDur('oi',o);if(!baloes.length&&!fala){o.alt=50;const F=['O portão só abre com ordem do conselho, Jux.','Frio de rachar, hein? Mas a vigia não para.','Lá fora só tem lobo e neve. Fica aqui dentro.','Tudo calmo por aqui. Do jeito que eu gosto.'];balao(o,F[Math.floor(Math.random()*F.length)]);o.falou=t;}}
      else if(o.id==='fazendeiro'){o.tarefa=null;o.acao='oi';o.esq=hero.x<o.x;o.dur=acaoDur('oi',o);if(!baloes.length&&!fala){o.alt=44;const F=['Bom dia, Jux! O Sir Bacon tá com fome de novo.','Cuidado com as galinhas, elas são medrosas!','Essa lama não congela nem no inverno, acredita?','Ô, rapaz! Veio ajudar na fazenda?'];balao(o,F[Math.floor(Math.random()*F.length)]);o.falou=t;}}
      else if(o.id==='tico'){o.acao=(neveTico(o.x,o.y)&&Math.random()<.35)?'bola':'oi';o.alvoJux=o.acao==='bola';o.dur=acaoDur(o.acao,o);if(!baloes.length&&!fala){o.alt=40;balao(o,o.acao==='bola'?'Pega essa, Jux!':'JUX! Oi, Jux!');o.falou=t;}}
      else{o.acao='acena';o.dur=acaoDur('acena',o);if(!baloes.length&&!fala){o.alt=48;balao(o,'Hm.');o.falou=t;}}
      continue;}
    if(o.est==='acao'&&o.acao!=='espera')continue;   // no meio de uma acao: termina ela
    o.est='para';if(Math.abs(dx)>Math.abs(dy)){o.dir='lado';o.esq=dx<0;}else o.dir=dy>0?'frente':'costas';o.t=0;o.dur=rnd(1.5,3);continue;}
  if(o.id==='borin'&&o.est==='acao'){const q=acaoQuadro(o);if(q===3&&o.qAnt!==3){const d=Math.hypot(hero.x-o.x,hero.y-o.y);som(BIGORNA[Math.floor(Math.random()*3)],.75*clamp(1-d/320,.05,1));
      const fx=o.x,fy=o.y-32;for(let k=0;k<9;k++)FAISCAS_B.push({x:fx,y:fy,vx:rnd(-30,45),vy:rnd(-70,-25),v:0,l:rnd(.3,.7)});}o.qAnt=q;}
  if(o.est==='acao'&&o.acao==='racha'){const q=acaoQuadro(o);if(q===9&&o.qAnt!==9){const d=Math.hypot(hero.x-o.x,hero.y-o.y);som(MACHADO[Math.floor(Math.random()*3)],.8*clamp(1-d/330,.06,1));}o.qAnt=q;}   // o machado bate na tora
  if(o.est==='acao'&&o.acao==='bola'&&o.alvoJux){const q=acaoQuadro(o);if(q===10&&o.qAnt!==10){   // 2026-11-28 ("a bola nao vai para lugar nenhum"): a bola SAI da mao dele e voa ate o Jux
      const sg=hero.x<o.x?-1:1,bx=o.x+sg*16.5,by=o.y-21;BOLAS_V.push({x0:bx,y0:by,x1:hero.x+rnd(-3,3),y1:hero.y-14,v:0,d:clamp(Math.hypot(hero.x-bx,hero.y-by)/170,.35,.8)});som(SOM.whoosh,.3);}o.qAnt=q;}
  if(o.id==='guarda'&&o.est==='acao'&&o.acao==='bate'){const q=acaoQuadro(o);if((q===14||q===16)&&o.qAnt!==q){const d=Math.hypot(hero.x-o.x,hero.y-o.y);som(PASSOS_NEVE[Math.floor(Math.random()*4)],.6*clamp(1-d/300,.05,1));}o.qAnt=q;}   // a lanca bate na neve
  if(o.id==='fazendeiro'&&o.est==='acao'){const q=acaoQuadro(o);
    if(o.acao==='lavagem'&&q===9&&o.qAnt!==9){const d=Math.hypot(hero.x-o.x,hero.y-o.y);som(PASSOS_LAMA[Math.floor(Math.random()*4)],.5*clamp(1-d/300,.05,1));   // a lavagem cai no cocho
      const b=BACON_L;if(b&&b.est!=='rola'){const cx=1050/1.8,cy=290/1.8,P=[...BLD.pontos].sort((p,q)=>Math.hypot(p[0]-cx,p[1]-cy)-Math.hypot(q[0]-cx,q[1]-cy));   // o Sir Bacon vem comer: vai ate perto do cocho, em linha reta ou passando por um ponto no meio
        let R=null;for(const T of P.slice(0,24)){R=baconRota(b.x,b.y,T);if(R)break;}if(R&&R.length&&Math.hypot(R[R.length-1][0]-cx,R[R.length-1][1]-cy)<90){b.est='anda';b.alvo=R.shift();b.prox=R;b.t=0;b.comer=true;oincB(.6);}}}
    if(o.acao==='milho'&&q===15&&o.qAnt!==15){const sg=o.esq?-1:1,mx=o.x+sg*22,my=o.y+rnd(-4,4);   // as galinhas vem correndo comer o milho
      GALS.forEach((g,ix)=>{if(g.est==='susto'||Math.hypot(g.x-o.x,g.y-o.y)>150)return;const an=ix*2.4+rnd(-.3,.3),r=galCaminho(g.x,g.y,mx+sg*12+Math.cos(an)*11,my+Math.sin(an)*7);if(r){g.est='anda';g.rota=r;g.vel=30;g.t=0;}});}   // cada uma para um ponto em volta do milho (todas no mesmo ponto se empurravam e tremiam)
    o.qAnt=q;}
  if(o.est==='acao'){if(o.t>=o.dur){o.est='para';o.t=0;o.dur=rnd(1,3);if(o.id!=='fazendeiro')o.dir='frente';
    if(o.id==='fazendeiro'&&o.acao==='lavagem'&&o.cocho_p&&Math.hypot(o.x-o.cocho_p[0],o.y-o.cocho_p[1])<3){o.rota=[o.cocho];o.est='anda';o.t=0;}}continue;}   // despejou: volta para o caminho
  if(o.id==='fazendeiro'&&o.est==='para'){if(o.t<o.dur)continue;   // FAZENDEIRO: anda ate o cocho (lavagem) ou pelo patio (milho / passeio)
    if(o.tarefa==='cocho'){o.tarefa='lavagem';o.rota=[o.cocho_p||o.cocho];o.est='anda';o.t=0;continue;}   // chegou no caminho: da os ultimos passos ate a quina, colado no cocho
    if(o.tarefa){const n=o.tarefa;o.tarefa=null;o.est='acao';o.acao=n;o.t=0;o.dur=acaoDur(n,o);o.dir='lado';o.qAnt=-1;
      if(n==='lavagem')o.esq=false;else{const G=GALS.filter(g=>Math.hypot(g.x-o.x,g.y-o.y)<150);o.esq=G.length?G.reduce((a,g)=>a+g.x,0)/G.length<o.x:Math.random()<.5;}continue;}
    const r=Math.random(),P=o.passeio;let p,tf=null;if(r<.35){p=o.cocho;tf='cocho';}else if(r<.75){p=P[Math.floor(Math.random()*P.length)];tf='milho';}else p=P[Math.floor(Math.random()*P.length)];
    o.rota=fazCaminho(o.x,o.y,p[0],p[1]);if(o.rota&&o.rota.length){o.est='anda';o.t=0;o.tarefa=tf;}else o.dur=o.t+2;continue;}
  if(o.est==='para'&&o.t>o.dur&&o.ac&&!o.fezAcao){o.fezAcao=true;const r=Math.random();
    const n=ACOES_POR[o.id]===ACOES_MERC?(manha2()?'espera':r<.45?'chama':r<.8?'mostra':'espera'):o.id==='borin'?(r<.8&&!manha2()?'martela':'espera'):o.id==='vovo'?(r<.35?'cha':r<.65?'pensa':r<.8?'oi':'espera'):o.id==='halvard'?(r<.4?'pele':r<.75?'armas':'espera'):o.id==='ingrid'?(r<.4?'forno':r<.75?'varre':'espera'):o.id==='tico'?(neveTico(o.x,o.y)&&!manha2()?(r<.55?'anjo':'bola'):'espera'):o.id==='guarda'?(r<.35?'sopra':r<.7?'bate':'espera'):(r<.35?'racha':r<.6?'descansa':'espera');
    o.est='acao';o.acao=n;o.alvoJux=false;o.t=0;o.dur=n==='espera'?rnd(2,4):acaoDur(n,o);o.dir='frente';continue;}
  if(o.est==='para'&&o.fixo){if(o.id==='borin'&&o.dur>1)o.dur=.4;   // o Borin quase nao para: logo escolhe a proxima acao (martelar na maior parte)
    if(o.t>o.dur){o.fezAcao=false;o.t=0;o.dur=rnd(2,5);}continue;}   // fixo (Ingrid): fica na porta
  if(o.est==='para'){const PS=o.passeio||(CAO&&CAO.passeio);if(o.t>o.dur&&PS){o.fezAcao=false;const p=(o.id==='tico'&&NEVEC&&Math.random()<.45)?NEVEC.pontos[Math.floor(Math.random()*NEVEC.pontos.length)]:PS[Math.floor(Math.random()*PS.length)];o.rota=caoCaminho(o.x,o.y,p[0],p[1]);if(o.rota){o.est='anda';o.t=0;}else o.dur+=2;}continue;}
  if(!o.rota||!o.rota.length){o.rota=null;o.est='para';o.t=0;o.dur=o.tarefa?.3:rnd(3,7);continue;}
  const [tx,ty]=o.rota[0],ax=tx-o.x,ay=ty-o.y,d=Math.hypot(ax,ay);if(d<2.5){o.rota.shift();continue;}
  const st=Math.min(d,(o.vel||24)*dt);o.x+=ax/d*st;o.y+=ay/d*st;o.dist+=st;
  o.dir=Math.abs(ay)>Math.abs(ax)*1.15?(ay>0?'frente':'costas'):Math.abs(ax)>Math.abs(ay)*.87?'lado':o.dir;if(o.dir==='lado')o.esq=ax<0;}}
// SIR BACON na lama do Chiqueiro (2026-11-27): anda pela lama com a folha do time (ref/brasaria/bacon_time.png: frente,
// esquerda, direita, costas, farejar) e faz as acoes da ref/vila2/bacon_lama.png (3x6): 0-5 rola de barriga para cima,
// 6-11 dorme respirando, 12-17 se sacode de frente. Anda em linha reta entre pontos da lama (V.bacon_lama.area: longe das
// cercas e do cocho). O Jux chegando perto: acorda e se sacode, ou para e olha para ele com um "oinc"
const BLD=V.bacon_lama||null;
function folhaSil(d){const i=new Image();const o={...d,i,sil:null};i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0b0f1c';g.fillRect(0,0,k.width,k.height);o.sil=k;};i.src=d.atlas;return o;}
const BACON_L=BLD?{id:'bacon',x:BLD.inicio[0],y:BLD.inicio[1],A:folhaSil(BLD.anda),L:folhaSil(BLD.acoes),est:'dorme',t:0,dur:rnd(5,9),dir:'esquerda',esq:true,alvo:null,dist:0,area:null}:null;
if(BLD){const i=new Image();i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0);BACON_L.area={d:g.getImageData(0,0,i.width,i.height).data,w:i.width};};i.src=BLD.area;}
function naLamaB(x,y){const a=BACON_L.area;if(!a)return true;const xi=Math.round(x),yi=Math.round(y);if(xi<0||yi<0||xi>=a.w)return false;const k=(yi*a.w+xi)*4;return k<a.d.length&&a.d[k]>128;}
function retoLama(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/2);for(let k=1;k<=n;k++)if(!naLamaB(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n))return false;return true;}
const ACOES_BACON={rola:[[0,.4],[1,.3],[2,.3],[3,.3],[2,.3],[1,.3],[2,.3],[3,.3],[4,.4],[5,.7]],
  dorme:[[6,.8],[7,.8],[8,1],[7,.8],[6,.8],[7,.8],[8,1],[7,.8],[10,.45],[11,.6],[7,.8]],
  sacode:[[12,.4],[13,.15],[14,.12],[15,.12],[14,.12],[15,.12],[14,.12],[15,.12],[16,.3],[17,.7]],
  fareja:[[16,.4],[17,.4],[16,.4],[17,.4],[18,.8],[19,.45],[19,.45]]};   // fareja: quadros 16-19 da folha de andar
const durB=n=>ACOES_BACON[n].reduce((a,b)=>a+b[1],0);
function quadroB(n,tt){const L=ACOES_BACON[n];if(n==='dorme')tt%=durB(n);let a=0;for(const [q,d] of L){a+=d;if(tt<a)return q;}return L[L.length-1][0];}
function oincB(v){const b=BACON_L,d=Math.hypot(hero.x-b.x,hero.y-b.y);som(OINC[Math.floor(Math.random()*OINC.length)],v*clamp(1-d/300,.05,1));}
function acaoB(n,dur){const b=BACON_L;b.est=n;b.t=0;b.dur=dur||durB(n);b.alvo=null;}
function baconRota(x,y,T){   // caminho do Sir Bacon ate T pelos pontos da lama (trechos retos), busca em largura
  const N=[...BLD.pontos,T],ti=N.length-1,vem=new Array(N.length).fill(-2),fila=[];
  for(let i=0;i<N.length;i++)if(retoLama(x,y,N[i][0],N[i][1])){vem[i]=-1;fila.push(i);}
  for(let h=0;h<fila.length;h++){const k=fila[h];if(k===ti)break;for(let i=0;i<N.length;i++)if(vem[i]===-2&&retoLama(N[k][0],N[k][1],N[i][0],N[i][1])){vem[i]=k;fila.push(i);}}
  if(vem[ti]===-2)return null;const out=[];for(let k=ti;k!==-1;k=vem[k])out.unshift(N[k]);return out;}
function baconLamaAtualiza(dt){const b=BACON_L;if(!b)return;if(baconNaPraca3())return;if(typeof baconNoite==='function'&&baconNoite())return;b.t+=dt;const dx=hero.x-b.x,dy=hero.y-b.y,dh=Math.hypot(dx,dy*1.2);
  if(dh<75&&t-(b.viu||-99)>14&&b.est!=='rola'&&b.est!=='sacode'){b.viu=t;   // o Jux chegou perto
    if(b.est==='dorme'){acaoB('sacode');oincB(.55);}
    else{acaoB('olha',rnd(1.6,2.6));oincB(.7);if(Math.abs(dx)>Math.abs(dy)){b.dir=dx<0?'esquerda':'direita';b.esq=dx<0;}else b.dir=dy>0?'frente':'costas';}
    return;}
  if(b.est==='rola'){const q=quadroB('rola',b.t);if(q===2&&b.qAnt!==2&&Math.random()<.5)oincB(.45);b.qAnt=q;if(b.t>=b.dur)acaoB('sacode');return;}
  if(b.est==='dorme'){if(b.t>=b.dur){acaoB('sacode');oincB(.4);}return;}
  if(b.est==='sacode'||b.est==='fareja'||b.est==='olha'){if(b.t>=b.dur){acaoB('para',rnd(.8,2.5));if(b.dir==='costas')b.dir='frente';}return;}
  if(b.est==='para'){if(b.t<b.dur)return;const r=Math.random();
    if(r<.2){acaoB('rola');oincB(.5);return;}
    if(r<.32){acaoB('dorme',rnd(10,18));return;}
    if(r<.47){acaoB('fareja');b.esq=Math.random()<.5;return;}
    const P=[...BLD.pontos].sort(()=>Math.random()-.5).find(p=>Math.hypot(p[0]-b.x,p[1]-b.y)>18&&retoLama(b.x,b.y,p[0],p[1]));
    if(P){b.est='anda';b.alvo=P;b.t=0;}else b.dur=rnd(1,2);return;}
  if(b.est==='anda'){const [tx,ty]=b.alvo,ax=tx-b.x,ay=ty-b.y,d=Math.hypot(ax,ay);if(d<1.5){if(b.prox&&b.prox.length){b.alvo=b.prox.shift();return;}b.prox=null;if(b.comer){b.comer=false;acaoB('fareja');b.dir='esquerda';b.esq=true;oincB(.5);return;}acaoB('para',rnd(1,3));return;}   // chegou no cocho: fareja a comida
    const st=Math.min(d,20*dt);b.x+=ax/d*st;b.y+=ay/d*st;b.dist+=st;
    if(Math.abs(ax)>Math.abs(ay)*.8){b.dir=ax<0?'esquerda':'direita';b.esq=ax<0;}else b.dir=ay>0?'frente':'costas';}}
function desenhaBaconLama(){const b=BACON_L;if(!b)return;if(baconNaPraca3())return;if(typeof baconNoite==='function'&&baconNoite())return;let F,q,vira=false,deit=false;   // 5A-3: ele esta na praca com o pao
  if(b.est==='rola'||b.est==='dorme'){F=b.L;q=quadroB(b.est,b.t);vira=!b.esq;deit=true;}   // a folha da lama olha para a esquerda
  else if(b.est==='sacode'){F=b.L;q=quadroB('sacode',b.t);}
  else if(b.est==='fareja'){F=b.A;q=quadroB('fareja',b.t);vira=b.esq;}   // o farejar da folha olha para a direita
  else{F=b.A;q=({frente:0,esquerda:1,direita:2,costas:3}[b.dir]||0)*4+(b.est==='anda'?Math.floor(b.dist/2.6)%4:0);}
  if(!F.i.complete)return;F.x=b.x;F.y=b.y;F.esq=vira;F.cao=!deit;F.deitado=deit;sombraVendedor(F,q);
  ctx.save();ctx.translate(b.x,b.y);if(vira)ctx.scale(-1,1);ctx.drawImage(F.i,q*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);ctx.restore();}
// GALINHAS do Chiqueiro (2026-11-27; ref/vila2/galinha.png 4x6, de lado viradas para a DIREITA): 0-5 andam, 6-8 ciscam,
// 9-11 bicam, 12-14 andam de frente, 15-17 de costas, 18-19 olham assustadas, 20-23 correm batendo as asas.
// Ciscam no patio do celeiro e andam pelo chao livre (caoCaminho). O Jux correndo perto (ou chegando muito perto): susto,
// cacarejo e fogem para longe dele. Cacarejo de vez em quando (CC-BY, ver CREDITOS.txt)
const GLD=V.galinhas||null;
const GAL_SOM=[0,1].map(i=>arq('assets/vila/galinha_'+i)),GAL_SUSTO=arq('assets/vila/galinha_susto');
const GAL_F=GLD?folhaSil(GLD.folha):null;
const GALS=GLD?Array.from({length:GLD.n},(_,i)=>{const p=GLD.pontos[(i*7)%GLD.pontos.length];return {x:p[0],y:p[1],est:'cisca',t:rnd(0,3),dur:rnd(3,7),dir:'lado',esq:Math.random()<.5,rota:null,dist:0,vel:14,coco:rnd(4,14)};}):[];
let galSustoT=-99;
function galSom(g,a,v){const d=Math.hypot(hero.x-g.x,hero.y-g.y);if(d<260)som(a,v*clamp(1-d/260,.05,1));}
function galRota(g,longe){const P=[...GLD.pontos].sort(()=>Math.random()-.5);
  for(const p of P){const dg=Math.hypot(p[0]-g.x,p[1]-g.y);if(longe?Math.hypot(p[0]-hero.x,p[1]-hero.y)<90||dg<25:dg>45||dg<8)continue;const r=galCaminho(g.x,g.y,p[0],p[1]);if(r)return r;}return null;}
// caminho do FAZENDEIRO: pelo chao do Jux (livre), com folga de lado; grade de 4 e busca em largura (igual galCaminho)
let FGR=null,FGW=0,FGH=0;
function fazGrade(){if(FGR)return FGR;FGW=Math.ceil(V.w/4);FGH=Math.ceil(V.h/4);FGR=new Uint8Array(FGW*FGH);
  for(let gy=0;gy<FGH;gy++)for(let gx=0;gx<FGW;gx++){const x=gx*4+2,y=gy*4+2;FGR[gy*FGW+gx]=livre(x,y)&&livre(x-6,y)&&livre(x+6,y)?1:0;}return FGR;}
function fazCaminho(x0,y0,x1,y1){const G=fazGrade(),cel=(x,y)=>{const gx=clamp(Math.floor(x/4),0,FGW-1),gy=clamp(Math.floor(y/4),0,FGH-1);if(G[gy*FGW+gx])return gy*FGW+gx;
    for(let r=1;r<5;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++)if(xx>=0&&yy>=0&&xx<FGW&&yy<FGH&&G[yy*FGW+xx])return yy*FGW+xx;return -1;};
  const a=cel(x0,y0),b=cel(x1,y1);if(a<0||b<0)return null;if(a===b)return [[x1,y1]];
  const vem=new Int32Array(FGW*FGH).fill(-1);vem[a]=a;const fila=[a];let h=0;const viz=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(h<fila.length){const k=fila[h++];if(k===b)break;const kx=k%FGW,ky=(k/FGW)|0;
    for(const [ex,ey] of viz){const nx=kx+ex,ny=ky+ey;if(nx<0||ny<0||nx>=FGW||ny>=FGH)continue;const n=ny*FGW+nx;if(vem[n]>=0||!G[n])continue;if(ex&&ey&&(!G[ky*FGW+nx]||!G[ny*FGW+kx]))continue;vem[n]=k;fila.push(n);}}
  if(vem[b]<0)return null;const pts=[];for(let k=b;k!==a;k=vem[k])pts.push(k);pts.reverse();
  const out=[];let ld=null;for(let i=0;i<pts.length;i++){const k=pts[i],nk=pts[i+1];const dd=nk==null?null:(nk-k);if(dd!==ld||nk==null)out.push([(k%FGW)*4+2,((k/FGW)|0)*4+2]);ld=dd;}
  out.push([x1,y1]);return out;}
function galFuga(g){   // para onde correr no susto: um ponto de chao livre em volta dela, longe do Jux e mais ou menos do lado oposto,
  // longe do destino das outras (o bando se espalha), com caminho que nao chega mais perto dele e sem volta grande
  // (o patio e pequeno: ela pode sair dele e depois volta andando). Correndo, prefere manter o rumo (nao fica indo e voltando)
  const hx=hero.x,hy=hero.y,ax=g.x-hx,ay=g.y-hy,d=Math.hypot(ax,ay)||1,C=[];
  const vx=g.rota&&g.rota.length?g.rota[g.rota.length-1][0]-g.x:0,vy=g.rota&&g.rota.length?g.rota[g.rota.length-1][1]-g.y:0,vn=Math.hypot(vx,vy);
  for(const R of [90,65,45])for(let k=0;k<16;k++){const an=k*Math.PI/8,c=Math.cos(an),sn=Math.sin(an),px=g.x+c*R,py=g.y+sn*R*.7;if(!galChao(px,py))continue;
    let s_=Math.min(130,Math.hypot(px-hx,py-hy))+(c*ax+sn*ay)/d*45+R*.15+rnd(0,15);
    if(vn>5)s_+=(c*vx+sn*vy)/vn*35;
    for(const o of GALS)if(o!==g&&o.alvo&&o.est==='susto')s_-=Math.max(0,40-Math.hypot(px-o.alvo[0],py-o.alvo[1]))*1.5;
    C.push({p:[px,py],R,s:s_});}
  C.sort((a,b)=>b.s-a.s);
  for(const [ev,f] of [[24,1.8],[9,2.6]])   // 2a vez: encurralada num canto com ele na saida -> passa rente a ele
    for(let i=0;i<Math.min(8,C.length);i++){const r=galCaminho(g.x,g.y,C[i].p[0],C[i].p[1],[hx,hy,ev,ev>10?d-2:null]);if(!r||!r.length)continue;
      let L=0,px=g.x,py=g.y;for(const q of r){L+=Math.hypot(q[0]-px,q[1]-py);px=q[0];py=q[1];}if(L<C[i].R*f){g.alvo=r[r.length-1];return r;}}
  return null;}
// chao proprio das galinhas (V.chao_galinha, 2026-11-27): o do cachorro e para o tamanho do Jux e deixava so uma faixa
// estreita do patio (elas corriam espremidas, uma empurrando a outra). Grade de 4 com busca em largura, igual a do cachorro
let GAL_CHAO=null;if(V.chao_galinha){const m=new Image();m.onload=()=>{const k=document.createElement('canvas');k.width=V.w;k.height=V.h;const g=k.getContext('2d');g.drawImage(m,0,0,V.w,V.h);
  const d=g.getImageData(0,0,V.w,V.h).data;GAL_CHAO=new Uint8Array(V.w*V.h);for(let i=0;i<GAL_CHAO.length;i++)GAL_CHAO[i]=d[i*4]>127?1:0;GGR=null;};m.src=V.chao_galinha;}
const galPx=(x,y)=>{if(!GAL_CHAO)return caoChao(x,y);x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<V.w&&y<V.h&&GAL_CHAO[y*V.w+x]===1;};
function galChao(x,y){return galPx(x,y)&&galPx(x-5,y)&&galPx(x+5,y)&&galPx(x,y-3);}
const GG=4;let GGR=null,GGW=0,GGH=0;
function galGrade(){if(GGR)return GGR;if(!GAL_CHAO&&!CAO_CHAO)return null;GGW=Math.ceil(V.w/GG);GGH=Math.ceil(V.h/GG);GGR=new Uint8Array(GGW*GGH);
  for(let gy=0;gy<GGH;gy++)for(let gx=0;gx<GGW;gx++)GGR[gy*GGW+gx]=galChao(gx*GG+GG/2,gy*GG+GG/2)?1:0;return GGR;}
function galCelula(x,y){const G=galGrade();if(!G)return -1;const gx=clamp(Math.floor(x/GG),0,GGW-1),gy=clamp(Math.floor(y/GG),0,GGH-1);
  if(G[gy*GGW+gx])return gy*GGW+gx;let m=-1,md=1e9;for(let r=1;r<5&&m<0;r++)for(let yy=gy-r;yy<=gy+r;yy++)for(let xx=gx-r;xx<=gx+r;xx++){if(xx<0||yy<0||xx>=GGW||yy>=GGH||!G[yy*GGW+xx])continue;const dd=Math.hypot(xx-gx,yy-gy);if(dd<md){md=dd;m=yy*GGW+xx;}}return m;}
function galCaminho(x0,y0,x1,y1,ev){const G=galGrade();const a=galCelula(x0,y0),b=galCelula(x1,y1);if(!G||a<0||b<0)return null;if(a===b)return [[x1,y1]];   // ev=[x,y,r,dmin]: nao chega a menos de r do Jux (nem mais perto do que dmin)
  const vem=new Int32Array(GGW*GGH).fill(-1);vem[a]=a;const fila=[a];let h=0;const viz=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  while(h<fila.length){const k=fila[h++];if(k===b)break;const kx=k%GGW,ky=(k/GGW)|0;
    for(const [ex,ey] of viz){const nx=kx+ex,ny=ky+ey;if(nx<0||ny<0||nx>=GGW||ny>=GGH)continue;const n=ny*GGW+nx;if(vem[n]>=0||!G[n])continue;
      if(ev){const de=Math.hypot(nx*GG+GG/2-ev[0],ny*GG+GG/2-ev[1]);if(de<ev[2]&&(ev[3]==null||de<ev[3]))continue;}
      if(ex&&ey&&(!G[ky*GGW+nx]||!G[ny*GGW+kx]))continue;vem[n]=k;fila.push(n);}}
  if(vem[b]<0)return null;const pts=[];for(let k=b;k!==a;k=vem[k])pts.push(k);pts.reverse();
  const out=[];let ld=null;for(let i=0;i<pts.length;i++){const k=pts[i],nk=pts[i+1];const dd=nk==null?null:(nk-k);if(dd!==ld||nk==null)out.push([(k%GGW)*GG+GG/2,((k/GGW)|0)*GG+GG/2]);ld=dd;}
  if(galChao(x1,y1))out.push([x1,y1]);return out;}
function galinhasAtualiza(dt){
  for(let i=0;i<GALS.length;i++)for(let j=i+1;j<GALS.length;j++){const a=GALS[i],b=GALS[j],ex=b.x-a.x,ey=b.y-a.y,dd=Math.hypot(ex,ey);   // nao ficam uma em cima da outra
    if(dd<14){const ux=dd>.01?ex/dd:1,uy=dd>.01?ey/dd:0,m=(14-dd)*.5*Math.min(1,dt*7);   // empurrao SUAVE (de uma vez, brigava com o andar e tremia)
      const vb=galChao(b.x+ux*m,b.y+uy*m),va=galChao(a.x-ux*m,a.y-uy*m);
      if(vb&&va){b.x+=ux*m;b.y+=uy*m;a.x-=ux*m;a.y-=uy*m;}else if(vb&&galChao(b.x+ux*2*m,b.y+uy*2*m)){b.x+=ux*2*m;b.y+=uy*2*m;}else if(va&&galChao(a.x-ux*2*m,a.y-uy*2*m)){a.x-=ux*2*m;a.y-=uy*2*m;}
      else for(const sg of [1,-1]){const px=-uy*sg*m*2,py=ux*sg*m*2;if(galChao(b.x+px,b.y+py)){b.x+=px;b.y+=py;break;}}}}   // sem chao para o lado: empurra de lado
  // CORPOS (2026-11-28, "o fazendeiro atravessa as galinhas"): o fazendeiro e o Jux tem corpo; a galinha encostada e empurrada
  // para fora (pelo chao dela) e, se ele vem andando na direcao dela, ela da uns passinhos para o lado e sai do caminho
  for(const C of [...ANDV.filter(o=>o.id==='fazendeiro'),hero]){const R=C===hero?13:15;
    for(const g of GALS){const ex=g.x-C.x,ey=(g.y-C.y)*1.6,dd=Math.hypot(ex,ey);
      if(dd<R){const ux=dd>.01?ex/dd:1,uy=dd>.01?ey/dd:0,m=R-dd;let ok=false;
        for(const a of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){const c=Math.cos(a),sn=Math.sin(a),vx=ux*c-uy*sn,vy=(ux*sn+uy*c)/1.6;if(galChao(g.x+vx*m,g.y+vy*m)){g.x+=vx*m;g.y+=vy*m;ok=true;break;}}
        if(ok&&g.est==='anda'&&C!==hero){g.rota=null;g.est='cisca';g.t=0;g.dur=rnd(2,5);}   // esbarrou no fazendeiro andando: desiste do caminho (nao fica brigando com o empurrao)
        if(ok&&g.est!=='susto'){g.esq=ux<0;g.dir='lado';}}
      if(C!==hero&&C.est==='anda'&&C.rota&&C.rota.length&&g.est!=='susto'&&g.est!=='anda'&&dd<34){const [tx,ty]=C.rota[0],vx=tx-C.x,vy=ty-C.y,vn=Math.hypot(vx,vy)||1;
        if((ex*vx+ey/1.6*vy)/vn>0){const sg=(ex*vy-ey/1.6*vx)>0?1:-1;for(const k of [1,-1]){const px=g.x-vy/vn*sg*k*22,py=g.y+vx/vn*sg*k*22;const r=galCaminho(g.x,g.y,px,py);if(r&&r.length){g.est='anda';g.rota=r;g.vel=30;g.t=0;break;}}}}}}   // na frente dele: sai do caminho
  for(const g of GALS){g.t+=dt;const dh=Math.hypot(hero.x-g.x,(hero.y-g.y)*1.2);
  g.coco-=dt;if(g.coco<0){g.coco=rnd(8,20);if(g.est!=='susto')galSom(g,GAL_SOM[Math.floor(Math.random()*2)],.35);}
  // SUSTO (refeito de novo 2026-11-27, "meio estranha, bugada"): antes ela fugia em linha reta e, quando batia na cerca,
  // tentava um lado num quadro e o outro no seguinte (tremia no lugar). Agora, no susto, ela ESCOLHE um ponto do patio longe
  // do Jux e corre ate la por um caminho livre que nao passa perto dele (galFuga); arranca rapido e freia chegando.
  // Depois para e fica olhando para ele (so foge de novo se ele chegar mais perto do que estava)
  if(g.est!=='susto'&&((g.est!=='olha'&&(dh<40||(hero.corre&&dh<80)))||(g.est==='olha'&&g.dOlha!=null&&(dh<14||dh<g.dOlha-12)))){
      g.dOlha=null;g.pr=null;g.est='susto';g.rota=galFuga(g);g.vel=0;g.salto=0;g.preso=0;g.fase=0;g.voa=false;g.replan=t;
      if(g.rota&&g.rota.length){const dx=g.rota[0][0]-g.x;if(Math.abs(dx)>2)g.esq=dx<0;}else g.esq=hero.x>g.x;
      g.t=dh<30?.15:0;   // muito perto: quase sem pulinho, ja sai correndo
      if(t-galSustoT>1.5){galSustoT=t;galSom(g,GAL_SUSTO,.55);}continue;}
  if(g.est==='susto'){if(g.t<.3)continue;   // o pulinho de susto antes de correr
    if(dh<26&&t-g.replan>.5&&g.rota&&g.rota.length&&Math.hypot(g.rota[0][0]-hero.x,g.rota[0][1]-hero.y)<dh-1){g.replan=t;const r=galFuga(g);if(r&&r.length)g.rota=r;}   // ele foi atras: muda o rumo
    if(!g.rota||!g.rota.length){
      if(!g.rota){g.preso=(g.preso||0)+dt;g.fase+=dt*12;g.voa=true;g.salto=Math.abs(Math.sin(g.t*12))*5;if(g.preso<.8)continue;}   // encurralada: bate asa no lugar
      g.est='olha';g.t=0;g.vel=0;g.salto=0;g.voa=false;g.preso=0;g.dur=rnd(1.2,2.2);g.dOlha=dh;continue;}
    if(!g.pr||t-g.pr.t>.8){if(g.pr&&Math.hypot(g.x-g.pr.x,g.y-g.pr.y)<4){g.pr=null;g.rota=[];continue;}g.pr={x:g.x,y:g.y,t};}   // travou correndo: para e fica olhando
    let L=0,px=g.x,py=g.y;for(const q of g.rota){L+=Math.hypot(q[0]-px,q[1]-py);px=q[0];py=q[1];}
    const alvo=Math.min(85,22+L*1.4);g.vel+=(alvo-g.vel)*Math.min(1,dt*(alvo>g.vel?7:4));   // arranca rapido, freia chegando
    let st=g.vel*dt;const x0=g.x,y0=g.y;
    while(st>0&&g.rota.length){const [tx,ty]=g.rota[0],ax=tx-g.x,ay=ty-g.y,d=Math.hypot(ax,ay);if(d<=st||(g.rota.length===1&&d<3)){if(d<=st){g.x=tx;g.y=ty;st-=d;}else st=0;g.rota.shift();}else{g.x+=ax/d*st;g.y+=ay/d*st;st=0;}}
    const mv=Math.hypot(g.x-x0,g.y-y0);g.dist+=mv;
    if(g.voa?g.vel<28:g.vel>40)g.voa=!g.voa;   // correndo de asa aberta ou ja andando (com folga, nao fica trocando)
    if(g.voa){g.fase+=dt*11;g.salto=Math.abs(Math.sin(g.fase*Math.PI/2))*2.5;}else g.salto=0;
    if(mv>.01){const hx=(g.x-x0)/mv;if(Math.abs(hx)>.4&&(hx<0)!==g.esq){g.vira=(g.vira||0)+dt;if(g.vira>.12){g.esq=hx<0;g.vira=0;}}else g.vira=0;}   // so vira com folga (correndo para baixo nao fica trocando)
    continue;}
  if(g.est==='olha'){if(g.dOlha==null)g.dOlha=dh;if(Math.abs(hero.x-g.x)>10)g.esq=hero.x<g.x;if(g.t>g.dur){if(dh<60)g.dur=g.t+1;else{g.dOlha=null;g.t=0;g.dur=rnd(3,8);g.vel=14;const r=galRota(g,true);if(r){g.est='anda';g.rota=r;}else g.est='cisca';}}continue;}   // passou o susto: volta andando para o patio
  if(g.est==='anda'){
    if(!g.rota||!g.rota.length){g.rota=null;g.est='cisca';g.t=0;g.dur=rnd(3,8);g.vel=14;continue;}
    if(!g.pr||t-g.pr.t>1.2){if(g.pr&&Math.hypot(g.x-g.pr.x,g.y-g.pr.y)<3){g.pr=null;g.rota=null;g.est='cisca';g.t=0;g.dur=rnd(3,8);continue;}g.pr={x:g.x,y:g.y,t};}   // travou (outra no caminho empurrando): desiste e cisca ali
    if(g.pausa>0){g.pausa-=dt;continue;}
    const [tx,ty]=g.rota[0],ax=tx-g.x,ay=ty-g.y,d=Math.hypot(ax,ay);if(d<2){g.rota.shift();continue;}
    {const fr=GALS.find(h=>h!==g&&Math.hypot(h.x-g.x,h.y-g.y)<13&&((h.x-g.x)*ax+(h.y-g.y)*ay)/(d*Math.hypot(h.x-g.x,h.y-g.y)||1)>.5);if(fr){g.pausa=rnd(.3,.6);g.espera=(g.espera||0)+1;if(g.espera>4){g.espera=0;g.rota=null;g.est='cisca';g.t=0;g.dur=rnd(2,5);}continue;}}   // outra galinha na frente: espera um pouquinho (nao empurra)
    if(g.rota.length===1&&d<16&&(GALS.some(h=>h!==g&&Math.hypot(h.x-tx,h.y-ty)<11)||ANDV.some(o=>o.id==='fazendeiro'&&Math.hypot(o.x-tx,(o.y-ty)*1.6)<17))){g.rota=null;g.est='cisca';g.t=0;g.dur=rnd(3,8);continue;}   // o lugar ja tem outra: para e cisca ali (sem empurra-empurra)
    const st=Math.min(d,g.vel*dt);g.x+=ax/d*st;g.y+=ay/d*st;g.dist+=st;
    if(g.est==='susto'||Math.abs(ax)>Math.abs(ay)*.8){g.dir='lado';g.esq=ax<0;}else g.dir=ay>0?'frente':'costas';continue;}
  if(g.t>g.dur){const r=galRota(g,Math.min(...GLD.pontos.map(p=>Math.hypot(p[0]-g.x,p[1]-g.y)))>45);if(r&&Math.random()<.6){g.est='anda';g.rota=r;g.t=0;g.vel=14;}else{g.t=0;g.dur=rnd(3,7);g.esq=Math.random()<.5;}}}}
function desenhaGalinha(g){const F=GAL_F;if(!F||!F.i.complete)return;let q;
  if(g.est==='susto')q=g.t<.3?(g.t<.12?18:19):g.voa?20+Math.floor(g.fase||0)%4:Math.floor(g.dist/2.2)%6;   // asa batendo no tempo (antes ia pela distancia: rapido demais)
  else if(g.est==='olha')q=g.t<.45?19:18;   // o "!" so no comeco, depois fica olhando
  else if(g.est==='anda')q=(g.dir==='frente'?12:g.dir==='costas'?15:0)+Math.floor(g.dist/((g.vel||14)>20?2.6:1.8))%(g.dir==='lado'?6:3);   // correndo para o milho: passo mais longo (nao fica um borrao)
  else{const c=g.t%3.2;q=c<1.4?[6,7,8,7][Math.floor(c/.35)]:c<2.6?[9,10,11,10][Math.floor((c-1.4)/.3)]:0;}
  const vira=g.esq&&(g.est!=='anda'||g.dir==='lado');
  F.x=g.x;F.y=g.y;F.esq=vira;F.cao=true;F.deitado=false;sombraVendedor(F,q);
  ctx.save();ctx.translate(g.x,g.y-(g.est==='susto'?(g.t<.3?Math.sin(g.t/.3*Math.PI)*8:(g.salto||0)):0));if(vira)ctx.scale(-1,1);ctx.drawImage(F.i,q*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);ctx.restore();}
// quem fica ATRAS de um objeto (o Borin atras da bigorna): o objeto e redesenhado por cima dele, so da linha 'corte' para
// baixo (o tampo da bigorna fica livre para o martelo bater em cima dele)
function frenteSobre(o,A,q){if(o.na_frente==null)return;const f=V.frentes[o.na_frente];if(!f)return;const F=FR.find(z=>z.x===f.x&&z.y===f.y)||null;const im=F?F.i:null;if(!im||!im.complete)return;
  ctx.drawImage(im,f.x,f.y,f.w,f.h);   // a bigorna inteira na frente do corpo dele...
  if(A&&(q===0||q===3)){ctx.save();ctx.beginPath();ctx.rect(o.x+o.mao,f.y-40,60,o.corte-f.y+40);ctx.clip();   // ...e o martelo (a direita do corpo, acima do tampo) por cima dela
    ctx.drawImage(A.i,q*A.w,0,A.w,A.h,o.x-A.ax*A.s,o.y-A.ay*A.s,A.w*A.s,A.h*A.s);ctx.restore();}}
function desenhaAndarilho(o){if(o.id==='oskar'&&REGIAO==='praca'&&r9OutroDesenha('oskar',o.x,o.y))return;if(o.id==='halvard'&&!halvardAqui2())return;if(o.id==='vovo'&&(vovoFora()||vovoR.anda))return;if(o.id==='tico'&&REGIAO==='casas'&&(rondaAtiva()||ticoNoAltar2()))return;if(o.id==='ingrid'&&ingridNoite())return;if(o.id==='borin'&&borinNoite())return;if(o.id==='guarda'&&guardaNoite())return;if(o.id==='oskar'&&oskarNaPraca4())return;
  if(o.id==='borin'&&borinNaPraca2()){const D=P2D.obj_bigorna,I=P2I.obj_bigorna;if(D&&I&&I.complete){ctx.save();ctx.translate(o.x,o.y);ctx.scale(D.escala,D.escala);ctx.drawImage(I,-D.ancora[0],-D.ancora[1]);ctx.restore();}return;}   // 5A: o Borin esta na praca, a bigorna fica
  if(o.est==='para'&&o.ac&&o.ac.i.complete){const A=o.ac,L=o.id==='oskar'?[0,1,2,1]:o.id==='borin'?[0]:[0,1],q=6*(o.lin||0)+L[Math.floor(o.t/(o.id==='oskar'?.9:.6))%L.length];   // parado: pose de parado da folha de acoes (a de corrida congelada ficava estranha)
    const vz=o.id==='fazendeiro'&&o.esq;A.x=o.x;A.y=o.y;A.esq=vz;A.cao=o.id==='tico';A.deitado=false;sombraVendedor(A,q);ctx.save();ctx.translate(o.x,o.y);if(vz)ctx.scale(-1,1);ctx.drawImage(A.i,q*A.w,0,A.w,A.h,-A.ax*A.s,-A.ay*A.s,A.w*A.s,A.h*A.s);ctx.restore();frenteSobre(o,A,q);return;}
  if(o.est==='acao'&&o.ac&&o.ac.i.complete){const A=o.ac;let q=acaoQuadro(o);if(q==null)q=o.acao==='espera'?[0,1,2,1][Math.floor(o.t/.9)%4]:0;
    if(o.acao==='espera'&&o.id==='oskar')q=[0,1,2,1][Math.floor(o.t/.9)%4];
    const vira=(o.acao==='bola'&&o.alvoJux&&hero.x<o.x)||(o.id==='fazendeiro'&&o.esq);   // joga para o lado do Jux / fazendeiro: de lado
    A.x=o.x;A.y=o.y;A.esq=vira;A.cao=o.id==='tico';A.deitado=o.id==='tico'&&q>=12&&q<=15;sombraVendedor(A,q);ctx.save();ctx.translate(o.x,o.y);if(vira)ctx.scale(-1,1);ctx.drawImage(A.i,q*A.w,0,A.w,A.h,-A.ax*A.s,-A.ay*A.s,A.w*A.s,A.h*A.s);ctx.restore();
    frenteSobre(o,A,q);return;}
  if(!o.i.complete)return;const lin={frente:0,costas:1,lado:2}[o.dir]||0,q=lin*6+(o.est==='anda'?Math.floor(o.dist/(o.passo||4.5))%6:0);
  sombraVendedor({...o,esq:o.dir==='lado'&&o.esq,cao:o.id==='tico'},q);   // Tico: sombra colada nos pes (a deitada para a frente ficava solta)
  ctx.save();ctx.translate(o.x,o.y);if(o.dir==='lado'&&o.esq)ctx.scale(-1,1);
  ctx.drawImage(o.i,q*o.w,0,o.w,o.h,-o.ax*o.s,-o.ay*o.s,o.w*o.s,o.h*o.s);ctx.restore();}
// FALINHAS da praca (2026-11-26: "fala ate nos vendedores e no pessoal do banco, mas sutil, nao uma em cima da outra"):
// so com o Jux por perto, UM fala por vez, com intervalo; o texto e pequeno, sem balao (desenhaBaloes no mundo novo)
const FALAS_PRACA={pao:['Ensopado de raiz-de-neve! Quentinho!','Pão de centeio, saído do forno!','O Sir Bacon passou por aqui de novo…','Frio assim, só um ensopado resolve.'],
  hidromel:['Hidromel quente! Esquenta até o dedão!','Uma caneca pro caminho?','Na festa vai faltar caneca, anota aí.','Ha! Esse frio é só uma brisa.'],
  velho_cachimbo:['Hm… no meu tempo a neve chegava no telhado.','A lenha do Oskar pega bem.','Senta aí. O fogo é de todo mundo.','Lobo uivando de noite… não gosto disso.'],
  moca_trico:['Esse cachecol é pro Tico. Não conta pra ele.','Ai… perdi um ponto.','O fogo tá tão bom hoje.','A Vovó Hilda disse que vai nevar mais.'],
  oskar:['Hm.','…Lenha.','Hm. Frio.','…'],
  miudezas:['Pote de barro, feito no inverno passado!','Agulha, linha e botão… quem vai?','No meu tempo, um pote durava a vida inteira.'],
  verdureiro:['Nabo, repolho e maçã! O frio deixa tudo mais doce!','Essa maçã veio lá do sul, viu?','Hm… quem roubou meu repolho? Foi aquele porco de novo?'],
  padeiro_f:['Pão de centeio pra viagem!','A Ingrid faz o pão de mel. Eu faço o pão GRANDE.','Sente o cheiro, Jux? É de hoje!'],
  borin:['Mais um golpe… e mais um… e mais um.','A Vovó me fez pendurar bandeirinha. Caí duas vezes.','Essa lâmina sua… nunca vi gelo que não derrete.','Ferro bom é ferro batido no frio!'],
  vovo:['Hmpf.','Na minha época a gente carregava lenha descalço.','O festival não se prepara sozinho, sabia?','Esse chá tá frio. Tudo nessa vila tá frio.','Tico! Sai da neve antes que pegue uma gripe!'],
  halvard:['O Tico não me solta nem para dormir. Eu não reclamo.','Couro bom de alce. Vai virar bota pro inverno.','Os lobos andam inquietos lá no vale.','Tico! Não corre na neve de meia!'],
  ingrid:['Aquele porco levou meu melhor pão de mel!','Se achar o Sir Bacon, me avisa!','O forno tá quentinho hoje.','Pão de centeio pra festa… e mais um pra você.'],
  bacon:['Oinc!','Oinc, oinc!','*fuuunga fuuunga*','Oinc… (feliz da vida na lama)'],
  tico:['Ei, Jux! Aposto que você não me pega!','O Oskar falou que vai ter uma fogueira GIGANTE!','A Vovó Hilda tá de olho em mim…','Jux! Me ensina a lutar com espada?']};
let falaPracaT=2.5;
// 2026-11-27 ("tô sentindo falta das falas"): 1) quem o Jux ENCONTRA (chega a < 55) fala na hora, uma vez a cada 25 s;
// 2) conversa de fundo: alguem por perto (< 150) fala a cada 3,5-6 s. Continua UM por vez e sem cobrir a fala do Jux
function falasPracaAtualiza(dt){if(fala||uiAberto())return;
  const fal=baloes.some(b=>b.quem!==hero&&b.v<(b.dur||2.6)-.3);
  const todos=[...VEND,...ANDV,...(BACON_L?[BACON_L]:[])].filter(o=>FALAS_PRACA[o.id]&&!(o.id==='halvard'&&halvardMorto()));
  const diz=o=>{const L=FALAS_PRACA[o.id];o.fi=((o.fi==null?Math.floor(Math.random()*L.length):o.fi)+1)%L.length;
    o.alt=o.id==='bacon'?24:o.id==='velho_cachimbo'||o.id==='moca_trico'?36:o.id==='tico'||o.id==='vovo'?40:48;for(let k=baloes.length-1;k>=0;k--)if(baloes[k].quem!==hero)baloes.splice(k,1);balao(o,o.id==='bacon'&&o.est==='dorme'?'Zzz…':L[o.fi]);o.falou=t;};
  if(!fal){const novo=todos.find(o=>Math.hypot(hero.x-o.x,(hero.y-o.y)*1.2)<55&&t-(o.encontro||-99)>25&&t-(o.falou||-99)>4);
    if(novo){novo.encontro=t;diz(novo);falaPracaT=rnd(3.5,6);return;}}
  falaPracaT-=dt;if(falaPracaT>0||fal)return;
  const quem=todos.filter(o=>Math.hypot(hero.x-o.x,hero.y-o.y)<150);
  if(!quem.length){falaPracaT=1;return;}
  quem.sort((a,b)=>(a.falou||0)-(b.falou||0));diz(quem[0]);falaPracaT=rnd(3.5,6);}
function quadroCao(c){const e=c.est,t_=c.t;
  if(e==='dorme')return 12+Math.floor(t_*1.2)%3;
  if(e==='carinho')return t_<.3?7:15+(Math.floor(t_*4)%2?2:1);   // sentado olhando, depois a cabeca erguida abanando (contente)
  if(e==='acorda')return t_<.25?15:t_<.5?16:16+Math.floor(t_*5)%2;
  if(e==='senta'||(e==='segue'&&c.parado))return 6+Math.floor(t_*6)%3;
  if(e==='coca')return 9+Math.floor(t_*8)%3;
  return Math.floor(t_*c.vel*.3)%6;}
function desenhaCao(){const c=CAO;if(!c||!c.i.complete)return;
  if(c.est==='carinho'&&c.cena&&CAR){const q=carinhoQuadro(c.t),esp=hero.carinho?hero.carinho.esp:false;
    // o cachorro de sempre, sentado virado para o Jux, abanando o rabo (mais rapido no carinho); o Jux por cima (a mao na cabeca)
    const R=CAO_REAGE&&CAO_REAGE.i.complete?CAO_REAGE:null;
    // reacao: com a folha propria (ref/vila2/cachorro_carinho.png) usa as poses dela; sem ela, coca atras da orelha =
    // a pata de tras mexendo (9-11); o resto sentado abanando o rabo
    let qc=q===5?9+Math.floor(c.t*10)%3:6+Math.floor(c.t*(q>=3&&q<=6?9:5))%3,img=c;
    if(R){img=R;qc=q<=2?Math.floor(c.t*6)%2:q<=4?2+Math.floor(c.t*4)%2:q===5?4+Math.floor(c.t*6)%2:q===6?6+Math.floor(c.t*7)%2:Math.floor(c.t*6)%2;}
    c.esq=!esp;if(img===c)sombraVendedor(c,qc);else{img.x=c.x;img.y=c.y;img.esq=c.esq;sombraVendedor(img,qc);}
    ctx.save();ctx.translate(c.x,c.y);if(c.esq)ctx.scale(-1,1);ctx.drawImage(img.i,qc*img.w,0,img.w,img.h,-img.ax*img.s,-img.ay*img.s,img.w*img.s,img.h*img.s);ctx.restore();
    {const C=carJux();ctx.save();ctx.translate(c.x+(esp?-C.pe:C.pe),c.y+.5);if(esp)ctx.scale(-1,1);ctx.drawImage(C.i,CAR_JUXQ[q]*C.w,0,C.w,C.h,-C.ax*C.s,-C.ay*C.s,C.w*C.s,C.h*C.s);ctx.restore();}return;}
  const q=quadroCao(c);
  const andando=['anda','volta','segue'].includes(c.est)&&!(c.est==='segue'&&c.parado);
  if(andando&&CAO_FB&&CAO_FB.i.complete&&(c.dir==='frente'||c.dir==='costas')){   // de frente / de costas
    const F=CAO_FB,qf=(c.dir==='costas'?6:0)+Math.floor(c.t*c.vel*.3)%6;F.x=c.x;F.y=c.y;F.esq=false;sombraVendedor(F,qf);
    ctx.drawImage(F.i,qf*F.w,0,F.w,F.h,c.x-F.ax*F.s,c.y-F.ay*F.s,F.w*F.s,F.h*F.s);return;}
  sombraVendedor(c,q);
  ctx.save();ctx.translate(c.x,c.y);if(c.esq)ctx.scale(-1,1);ctx.drawImage(c.i,q*c.w,0,c.w,c.h,-c.ax*c.s,-c.ay*c.s,c.w*c.s,c.h*c.s);ctx.restore();}
function vendedoresAtualiza(dt){for(const v of VEND){v.t+=dt;const d=Math.hypot(hero.x-v.x,(hero.y-v.y)*1.2);
  if(v.est!=='acena'&&d<75&&t-v.acenou>14){v.est='acena';v.t=0;v.dur=2.4;v.acenou=t;continue;}
  if(v.t>=v.dur){v.t=0;if(v.est==='parada'){v.est=Math.random()<.5?'mexe':'pao';v.dur=v.est==='mexe'?rnd(3,5):rnd(2.5,4);}else{v.est='parada';v.dur=rnd(2.5,5);}}}}
function desenhaVendedor(v){if(!v.i.complete)return;if(r9PovoDesenha(v))return;
  const q=v.est==='mexe'?2+Math.floor(v.t*3)%2:v.est==='pao'?4+Math.floor(v.t*1.4)%2:v.est==='acena'?6+Math.floor(v.t*3.2)%2:Math.floor(v.t*1.1)%2;
  sombraVendedor(v,q);
  ctx.drawImage(v.i,q*v.w,0,v.w,v.h,v.x-v.ax*v.s,v.y-v.ay*v.s,v.w*v.s,v.h*v.s);}
// FUMVACA da fogueira (V5, 2026-11-26; ref/vila2/fumaca.png 2x4, fundo preto tirado pelo brilho): sobe do topo das chamas,
// semi-transparente; cada quadro se mistura no seguinte (sem pulo) e balanca de leve com o vento
const FUMV=V.fumaca?(()=>{const i=new Image();i.src=V.fumaca.atlas;return {...V.fumaca,i};})():null;
// ESPADA NO PEDESTAL (Subida do altar, 2026-11-28; ref/vila2/espada_altar.png 1x6, so o brilho pulsando): fica no
// pedestal enquanto o Jux nao tem a espada; perto dela, E pega (ganhaEspada: clarao, faiscas e a fala da Aurora)
const ESPV=V.espada_altar?(()=>{const i=new Image();i.src=V.espada_altar.atlas;return {...V.espada_altar,i};})():null;
function espadaPerto(){return ESPV&&!hero.espada&&!fala&&Math.hypot(hero.x-ESPV.x,(hero.y-(ESPV.y+24))*1.3)<44;}   // a volta do pedestal (o pe dele bloqueia: da para chegar ate ~40 da espada)
function desenhaEspadaAltar(){const E=ESPV;if(!E||hero.espada||!E.i.complete)return;const q=Math.floor(t*6)%6;
  ctx.drawImage(E.i,q*E.w,0,E.w,E.h,E.x-E.ax*E.s,E.y-E.ay*E.s,E.w*E.s,E.h*E.s);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.25*Math.sin(t*2.6);ctx.drawImage(E.i,q*E.w,0,E.w,E.h,E.x-E.ax*E.s,E.y-E.ay*E.s,E.w*E.s,E.h*E.s);ctx.restore();}
// ---------- RAPOSINHA DA TOCA (Floresta, 2026-11-28). Folha desenhada (vila2_raposa.js, tools/cut_raposa.py).
// Ela espia quando o Jux chega perto; se ele se mexer perto, ela se esconde. Se ele ficar QUIETO um tempo, ela sai devagar,
// cheira e volta. Cada visita em que ela sai conta confianca (JOGO.raposa.conf); com 2, na visita seguinte ela traz a pedrinha.
const RAP=(REGIAO==='floresta'&&typeof RAPOSA!=='undefined')?(()=>{const i=new Image(),pi=new Image(),o={...RAPOSA,i,pi,sil:null,
  boca:{x:258.4,y:393.3},x:258.4,y:393.3,est:'dentro',t:0,cool:1.5,quieto:0,esq:false,alvo:null,contou:false};
  i.onload=()=>{const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const x=k.getContext('2d');x.drawImage(i,0,0);
    x.globalCompositeOperation='source-in';x.fillStyle='#0b0f1c';x.fillRect(0,0,k.width,k.height);o.sil=k;};
  i.src=RAPOSA.atlas;pi.src=RAPOSA.pedra.img;return o;})():null;
const RAP_SOM={espia:arq('assets/vila/raposa_espia'),susto:arq('assets/vila/raposa_susto'),fareja:arq('assets/vila/raposa_fareja'),
  feliz:arq('assets/vila/raposa_feliz'),pega:arq('assets/vila/raposa_pedra')};
function rapEstado(){JOGO.raposa=JOGO.raposa||{conf:0,presente:false,pedra:null,pegou:false};return JOGO.raposa;}
function rapSom(a,v){const R=RAP;const d=Math.hypot(hero.x-R.x,hero.y-R.y);if(d<200)som(a,v*clamp(1-d/200,.15,1));}
function rapVai(est){const R=RAP;R.est=est;R.t=0;}
function rapPedraPerto(){const P=RAP&&rapEstado().pedra;return P&&!fala&&Math.hypot(hero.x-P[0],(hero.y-P[1])*1.2)<20;}
function rapPegaPedra(){const S=rapEstado();S.pedra=null;S.pegou=true;daItem('pedra_raposa');som(SOM.ui_vez,.8);rapSom(RAP_SOM.pega,.7);
  aviso('Você ganhou: Pedrinha da Raposa','#9fe8ff');salvaJogo();}
function raposaAtualiza(dt){const R=RAP;if(!R)return;const S=rapEstado();R.t+=dt;R.cool-=dt;
  R.quieto=hero.anda?0:R.quieto+dt;
  const B=R.boca,dh=Math.hypot(hero.x-B.x,(hero.y-B.y)*1.2),mexe=hero.anda;
  const anda=(vel,alvo)=>{const dx=alvo.x-R.x,dy=alvo.y-R.y,d=Math.hypot(dx,dy);if(d<1)return true;const p=Math.min(d,vel*dt);R.x+=dx/d*p;R.y+=dy/d*p;return d-p<1;};
  const foge=()=>{rapVai('foge');rapSom(RAP_SOM.susto,.6);};
  if(R.est==='dentro'){R.x=B.x;R.y=B.y;if(R.cool<=0&&dh<115){rapVai('espia');rapSom(RAP_SOM.espia,.45);}return;}
  if(R.est==='espia'){
    if(mexe&&dh<55||dh>135){rapVai('some');rapSom(RAP_SOM.susto,.4);return;}
    if(R.t>2&&R.quieto>2.2&&dh>24){const dx=hero.x-B.x,dy=hero.y-B.y,d=Math.hypot(dx,dy)||1,k=Math.min(8,Math.max(3,d-24))/d;
      R.alvo={x:B.x+dx*k,y:B.y+16};   // sai para a FRENTE da toca (no meio dela), so um pouquinho virada para o JuxR.esq=R.alvo.x<B.x;R.x=B.x;R.y=B.y+2;
      rapVai(S.conf>=2&&!S.presente?'traz':'sai');}
    return;}
  if(R.est==='some'){if(R.t>.45){R.est='dentro';R.cool=5;}return;}
  if(R.est==='sai'||R.est==='traz'){if(mexe&&dh<70){foge();return;}
    if(anda(R.est==='sai'?11:13,R.alvo)){if(R.est==='sai'){rapVai('cheira');rapSom(RAP_SOM.fareja,.55);}else rapVai('solta');}return;}
  if(R.est==='cheira'){if(mexe&&dh<70){foge();return;}
    if(R.t>1.5&&!R.contou){R.contou=true;if(S.conf<2){S.conf++;salvaJogo();}}
    if(R.t>3)rapVai('fica');return;}
  if(R.est==='fica'){if(mexe&&dh<70){foge();return;}if(R.t>5)rapVai('volta');return;}
  if(R.est==='solta'){if(R.t>.7){S.presente=true;const sx=R.esq?-1:1;S.pedra=[R.x+sx*R.pedra.dx/1.8,R.y+R.pedra.dy/1.8];salvaJogo();rapVai('feliz');rapSom(RAP_SOM.feliz,.6);}return;}
  if(R.est==='feliz'){if(R.t>3.2)rapVai('volta');return;}
  if(R.est==='foge'||R.est==='volta'){R.esq=B.x<R.x;if(anda(R.est==='foge'?40:28,B)){R.cool=R.est==='foge'?9:6;R.est='dentro';R.t=0;}return;}}
function desenhaRaposa(){const R=RAP;if(!R||!R.i.complete)return;const S=rapEstado();
  if(S.pedra&&R.pi.complete){const P=S.pedra,w=R.pedra.w/1.8,h=R.pedra.h/1.8;ctx.drawImage(R.pi,P[0]-w/2,P[1]-h,w,h);}
  if(R.est==='dentro')return;const tt=R.t;let lin,q;
  if(R.est==='espia'){lin=0;q=tt<.7?0:tt<1.1?1:[2,2,3,3,2,4,4,2][Math.floor((tt-1.1)*2.5)%8];}   // espiada nova (raposa_espia.png): os olhinhos no escuro, o rosto saindo da sombra, olha para os lados
  else if(R.est==='some'){lin=0;q=tt<.25?5:0;}
  else if(R.est==='sai'){lin=1;q=Math.floor(tt*7)%6;}
  else if(R.est==='cheira'){lin=2;q=Math.min(5,Math.floor(tt*2.2));}
  else if(R.est==='fica'){lin=2;q=[0,0,0,1,0,0,5,0][Math.floor(tt*2)%8];}
  else if(R.est==='traz'){lin=4;q=Math.floor(tt*6)%3;}
  else if(R.est==='solta'){lin=4;q=tt<.35?3:4;}
  else if(R.est==='feliz'){lin=4;q=5;}
  else {lin=3;q=Math.floor(tt*(R.est==='foge'?16:12))%6;}
  const vira=lin===0?false:lin===3?!R.esq:R.esq,fw=R.fw,fh=R.fh,s=1/1.8;
  if(lin!==0&&R.sil&&!foraTela(R.x,R.y,90)){const sb=borrada(R.sil,1.2/(escTela()*s));ctx.save();ctx.globalAlpha=.42;ctx.translate(R.x,R.y);ctx.transform(1,0,0,.2,0,0);if(vira)ctx.scale(-1,1);
    ctx.drawImage(sb,q*fw,lin*fh,fw,fh,-R.ax*s,-R.ay*s,fw*s,fh*s);ctx.restore();}
  ctx.save();ctx.translate(R.x,R.y);if(vira)ctx.scale(-1,1);ctx.drawImage(R.i,q*fw,lin*fh,fw,fh,-R.ax*s,-R.ay*s,fw*s,fh*s);ctx.restore();}
// ---------- BINO MORADOR DA PRACA (2026-11-28, "o Bino pode ficar na vila, mas nao quero que ele fique me seguindo"):
// anda devagar em volta da fogueira (pontos do passeio do cachorro perto do fogo), para um tempo com a folha parado e,
// quando o Jux chega perto, vira para ele e solta uma palavra (ele e calado). Folhas: vila2_bino_andar.js + vila2_parado.js
const BINM=(REGIAO==='praca'&&BAND&&PAR2.bino&&CAO&&CAO.passeio&&FOGOS_V&&FOGOS_V[0])?(()=>{const F=FOGOS_V[0].lugares[0];
  const P=CAO.passeio.filter(p=>{const d=Math.hypot(p[0]-F[0],p[1]-F[1]);return d>45&&d<125;});if(P.length<3)return null;
  const silDe=img=>{const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const x=k.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#0b0f1c';x.fillRect(0,0,k.width,k.height);return k;};
  const o={P,x:P[0][0],y:P[0][1],olha:'baixo',est:'para',t:0,dur:2,rota:null,dist:0,silA:null,silP:null,falou:-99};
  const a=()=>{if(BANDI.complete&&!o.silA)o.silA=silDe(BANDI);if(PAR2.bino.i.complete&&!o.silP)o.silP=silDe(PAR2.bino.i);};a();BANDI.addEventListener('load',a);PAR2.bino.i.addEventListener('load',a);return o;})():null;
const BINO_FALAS=['Hm.','...','Jux.','Fogo bom.','*acena com a cabeça*'];
function binoMoradorAtualiza(dt){const B=BINM;if(!B||SEG.ativo)return;B.t+=dt;if(FALA_COM==='bino2'){B.rota=null;B.est='para';B.t=0;B.dur=2;conv2Olha(B);return;}const dx=hero.x-B.x,dy=hero.y-B.y,dh=Math.hypot(dx,dy*1.2);
  if(dh<40){B.rota=null;B.est='para';B.olha=Math.abs(dx)>Math.abs(dy)?(dx<0?'esquerda':'direita'):(dy>0?'baixo':'cima');B.t=0;B.dur=rnd(1.5,3);
    if(t-B.falou>14&&!baloes.length&&!fala){B.falou=t;B.alt=56;balao(B,BINO_FALAS[Math.floor(Math.random()*BINO_FALAS.length)]);}return;}
  if(B.est==='para'){if(B.t>B.dur){const p=B.P[Math.floor(Math.random()*B.P.length)];B.rota=caoCaminho(B.x,B.y,p[0],p[1]);if(B.rota&&B.rota.length){B.est='anda';B.t=0;}else B.dur+=2;}return;}
  if(!B.rota||!B.rota.length){B.rota=null;B.est='para';B.t=0;B.dur=rnd(4,9);B.olha='baixo';return;}
  const [tx,ty]=B.rota[0],ax=tx-B.x,ay=ty-B.y,d=Math.hypot(ax,ay);if(d<2.5){B.rota.shift();return;}
  const st=Math.min(d,22*dt);B.x+=ax/d*st;B.y+=ay/d*st;B.dist+=st;
  if(Math.abs(ax)>Math.abs(ay)*1.3)B.olha=ax<0?'esquerda':'direita';else if(Math.abs(ay)>Math.abs(ax)*1.3)B.olha=ay<0?'cima':'baixo';}
function desenhaBinoMorador(){const B=BINM;if(!B||SEG.ativo)return;const anda=B.est==='anda';let D,img,sil,q,esp=false;
  if(anda){D=BAND;img=BANDI;sil=B.silA;const L=BAND.quadros[B.olha==='esquerda'?'direita':B.olha];q=L[Math.floor(B.dist/BINO_PASSO)%L.length];esp=B.olha==='esquerda';}
  else{D=PAR2.bino;img=D.i;sil=B.silP;const ps=D.quadros[B.olha]||D.quadros.baixo;q=ps[Math.floor(t*2.4)%ps.length];}
  if(!img.complete)return;
  if(sil&&!foraTela(B.x,B.y,90)){const s=D.escala,sb=borrada(sil,1.4/(escTela()*s));ctx.save();ctx.globalAlpha=.42;ctx.translate(B.x,B.y);ctx.transform(1,0,0,.22,0,0);ctx.scale(esp?-s:s,s);
    ctx.drawImage(sb,q*D.w,0,D.w,D.h,-D.ancora[0],-D.ancora[1],D.w,D.h);ctx.restore();}
  desenhaNpc(D,img,B.x,B.y,q,esp,14,54);}
// ---------- CONVERSAR NOS BAIRROS (P7 parte 2, 2026-11-28): cada morador com historia ganha um ponto de conversa que ANDA com
// ele (V.pontos). ENTER perto: abreFala(id) usa as mesmas falas, lojas e missoes da vila antiga. Durante a conversa (e a loja)
// o morador para e olha para o Jux. O Halvard so aparece depois do resgate (Olhos Roxos feita) e some depois do Cap. 2.
const CONV2={vovo:30,tico:26,ingrid:30,halvard:30,borin:38,oskar:32,guarda:32,fazendeiro:30};
let FALA_COM=null,PONTOS2=null;
const halvardAqui2=()=>!halvardMorto()&&(!NOVO2||(typeof estadoMissao==='function'&&estadoMissao('olhos_roxos')==='feita'));
function pontos2Passo(){if(!NOVO2)return;
  if(TICO2_D)TICO2.r=ticoNoAltar2()?30:0;
  if(!PONTOS2){PONTOS2=[];for(const o of ANDV)if(CONV2[o.id]){const p={id:o.id,x:o.x,y:o.y,r:CONV2[o.id],npc:o,conv:true};PONTOS2.push(p);V.pontos.push(p);}
    if(BACON_L){const p={id:'bacon',x:BACON_L.x,y:BACON_L.y,r:34,npc:BACON_L,conv:true};PONTOS2.push(p);V.pontos.push(p);}
    if(BINM){const p={id:'bino2',x:BINM.x,y:BINM.y,r:30,npc:BINM,conv:true};PONTOS2.push(p);V.pontos.push(p);}}
  for(const p of PONTOS2){const n=p.npc;p.x=n.x;p.y=n.y;p.r=(p.id==='halvard'&&!halvardAqui2())||(p.id==='vovo'&&(vovoFora()||vovoR.anda))||(p.id==='tico'&&REGIAO==='casas'&&(rondaAtiva()||ticoNoAltar2()))||(typeof r6!=='undefined'&&p.id==='guarda'&&!!r6.fase)||(typeof r4!=='undefined'&&p.id==='borin'&&!!r4.fase)||(typeof r3!=='undefined'&&p.id==='ingrid'&&!!r3.fase)||(p.id==='borin'&&borinNaPraca2())||(p.id==='bacon'&&(baconNaPraca3()||(typeof baconNoite==='function'&&baconNoite())))||(p.id==='oskar'&&oskarNaPraca4())||(p.id==='bino2'&&SEG.ativo)?0:CONV2[p.id]||(p.id==='bacon'?34:30);}
  if(FALA_COM&&!fala&&!uiAberto())FALA_COM=null;}
function conv2Olha(o){const dx=hero.x-o.x,dy=hero.y-o.y;if(Math.abs(dx)>Math.abs(dy)){o.dir='lado';o.esq=dx<0;o.olha=dx<0?'esquerda':'direita';}else{o.dir=dy>0?'frente':'costas';o.olha=dy>0?'baixo':'cima';}}
function desenhaFaiscasB(){if(!FAISCAS_B.length)return;const dt=1/60;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=FAISCAS_B.length-1;i>=0;i--){const f=FAISCAS_B[i];f.v+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=160*dt;if(f.v>f.l){FAISCAS_B.splice(i,1);continue;}
    const a=1-f.v/f.l;ctx.fillStyle=`rgba(255,${170+Math.floor(80*a)},60,${a})`;ctx.fillRect(f.x-.6,f.y-.6,1.3,1.3);}ctx.restore();}
function desenhaFumacaV(){const F=FUMV;if(!F||!F.i.complete)return;const f=t*3.2,q=Math.floor(f)%8,q2=(q+1)%8,m=f-Math.floor(f);
  const bal=Math.sin(t*.7)*.04;ctx.save();ctx.translate(F.x,F.y);ctx.transform(1,0,bal,1,0,0);
  for(const [qq,a] of [[q,1-m],[q2,m]]){ctx.globalAlpha=a*.95;ctx.drawImage(F.i,qq*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);}
  ctx.globalCompositeOperation='source-over';ctx.restore();}
// FUMACA NAS CHAMINES (casas, C1 2026-11-26): a mesma fumaca da fogueira, menor, cinza (sem fogo), uma em cada chamine,
// cada uma num ponto diferente do ciclo; desenhada por cima de tudo (sobe acima dos telhados)
const CHAMV=V.chamines?(()=>{const i=new Image();i.src=V.chamines.atlas;return {...V.chamines,i};})():null;
// RIO VIVO (Portao, 2026-11-28): ondinhas com brilho (ref/rio/agua_ondas.png) nascendo em pontos da agua (V.ondas.pontos),
// ondulando ~2 s e sumindo; sempre umas 9 ao mesmo tempo, cada uma num lugar sorteado
const ONDV=V.ondas?(()=>{const i=new Image();i.src=V.ondas.atlas;return {...V.ondas,i,o:[]};})():null;
function ondasAtualiza(dt){const O=ONDV;if(!O)return;for(let k=O.o.length-1;k>=0;k--){const o=O.o[k];o.t+=dt;o.x+=dt*2.2;if(o.t>o.vida)O.o.splice(k,1);}
  while(O.o.length<14){const p=O.pontos[Math.floor(Math.random()*O.pontos.length)];if(O.o.some(o=>Math.hypot(o.x-p[0],o.y-p[1])<30)&&Math.random()<.9)break;O.o.push({x:p[0],y:p[1],t:0,vida:rnd(1.8,2.8),q0:Math.floor(Math.random()*8),flip:Math.random()<.5,esc:rnd(.75,1.05)});}}
// AGUA VIVA da Floresta (2026-11-28; V.agua de tools/floresta_mapa.py): a textura ref/vila2/agua_floresta.png corre rio
// abaixo em 2 camadas (velocidades e tamanhos diferentes), so dentro da mascara da agua; a cachoeirinha (canal verde da
// mascara) corre 4x mais rapido; e fiozinhos de correnteza (ref/rio/agua_corrente.png) descem nascendo e sumindo
const AGV=V.agua?(()=>{const A=V.agua,o={...A,tex:new Image(),mi:new Image(),ci:new Image(),cv:document.createElement('canvas'),fios:[]};o.tex.src=A.textura;o.mi.src=A.mascara;o.ci.src=A.corrente.atlas;
  o.mi.onload=()=>{const k=document.createElement('canvas');k.width=o.mi.width;k.height=o.mi.height;const g=k.getContext('2d');g.drawImage(o.mi,0,0);const d=g.getImageData(0,0,k.width,k.height);
    const ma=document.createElement('canvas'),qa=document.createElement('canvas');ma.width=qa.width=k.width;ma.height=qa.height=k.height;const A1=ma.getContext('2d').createImageData(k.width,k.height),A2=qa.getContext('2d').createImageData(k.width,k.height);
    for(let i=0;i<d.data.length;i+=4){A1.data[i+3]=d.data[i];A2.data[i+3]=d.data[i+1];}ma.getContext('2d').putImageData(A1,0,0);qa.getContext('2d').putImageData(A2,0,0);o.masc=ma;o.qmasc=qa;o.cv.width=k.width;o.cv.height=k.height;};return o;})():null;
function aguaAtualiza(dt){const A=AGV;if(!A)return;for(let i=A.fios.length-1;i>=0;i--){const f=A.fios[i];f.t+=dt;f.x+=A.fluxo[0]*dt*14;f.y+=A.fluxo[1]*dt*14;if(f.t>f.vida)A.fios.splice(i,1);}
  while(A.fios.length<16){const p=A.pontos[Math.floor(Math.random()*A.pontos.length)];A.fios.push({x:p[0],y:p[1],t:0,vida:rnd(1.4,2.4),q0:Math.floor(Math.random()*8),e:rnd(.8,1.1)});}}
function desenhaAguaViva(){const A=AGV;if(!A||!A.masc||!A.tex.complete)return;const c=A.cv,g=c.getContext('2d'),W=c.width,H=c.height,K_=W/A.w;
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
  const pat=g.createPattern(A.tex,'repeat'),L=A.lado*K_,s0=A.tex.width;
  const camada=(esc,vel,al,dx)=>{const m=new DOMMatrix();m.translateSelf((A.fluxo[0]*t*vel+dx)%L,(A.fluxo[1]*t*vel)%L);m.scaleSelf(L*esc/s0,L*esc/s0);pat.setTransform(m);g.globalAlpha=al;g.fillStyle=pat;g.fillRect(0,0,W,H);};
  camada(1,22*K_,.75,0);camada(1.35,34*K_,.45,L*.37);   // duas camadas: o desenho da agua nunca se repete igual
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(A.masc,0,0);
  // cachoeirinha: a mesma agua caindo rapido
  g.globalCompositeOperation='source-over';const q=document.createElement('canvas');
  ctx.save();ctx.globalAlpha=.62;ctx.drawImage(c,A.x,A.y,A.w,A.h);ctx.restore();
  if(A.qmasc){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const m=new DOMMatrix();m.translateSelf(0,(t*110*K_)%L);m.scaleSelf(L*.6/s0,L*1.6/s0);pat.setTransform(m);g.globalAlpha=1;g.fillStyle=pat;g.fillRect(0,0,W,H);
    g.globalCompositeOperation='destination-in';g.drawImage(A.qmasc,0,0);g.globalCompositeOperation='source-over';ctx.save();ctx.globalAlpha=.8;ctx.drawImage(c,A.x,A.y,A.w,A.h);ctx.restore();}
  if(A.ci.complete){const C=A.corrente,sc=1/1.8;ctx.save();ctx.globalCompositeOperation='lighter';
    for(const f of A.fios){const k=f.t/f.vida,qq=(f.q0+Math.floor(f.t*7))%8,w=C.fw*sc*f.e,h=C.fh*sc*f.e;ctx.globalAlpha=Math.min(1,k*3,(1-k)*3)*.7;
      ctx.drawImage(A.ci,(qq%4)*C.fw,Math.floor(qq/4)*C.fh,C.fw,C.fh,f.x-w/2,f.y-h/2,w,h);}ctx.restore();}}
// AGUA SO COM SPRITES (2026-11-28, 'nao quero efeito por codigo'): V.agua_viva = folhas desenhadas (ondas, correnteza,
// espuma) e os lugares de cada uma na agua; cada sprite fica PARADO e so troca de quadro (com fase propria)
const AGS=V.agua_viva?(()=>{const A=V.agua_viva,o={...A};for(const k of ['ondas','corrente','espuma']){const i=new Image();i.src=A[k].atlas;o[k+'I']=i;}return o;})():null;
function desenhaAguaSprites(){const A=AGS;if(!A)return;const s=A.s;
  const um=(k,P,fps)=>{const F=A[k],I=A[k+'I'];if(!I.complete)return;const w=F.fw*s,h=F.fh*s;for(const p of P){const q=(p[2]+Math.floor(t*fps))%(F.lin*F.col);
    ctx.drawImage(I,(q%F.col)*F.fw,Math.floor(q/F.col)*F.fh,F.fw,F.fh,p[0]-w/2,p[1]-h/2,w,h);}};
  um('ondas',A.p_ondas,6);um('corrente',A.p_corrente,8);um('corrente',A.p_queda,12);um('espuma',A.p_espuma,7);}
// AGUA DESENHADA QUADRO A QUADRO (2026-11-28): V.agua_q = 8 ladrilhos de agua corrente desenhados (ref/vila2/agua_quadros.png).
// Ao carregar, monta 8 imagens do riacho (o ladrilho repetido, recortado no formato da agua do mapa); no jogo so troca
// uma imagem pela outra, ~8 por segundo (nada desliza nem se mistura)
const AGQ=V.agua_q?(()=>{const A=V.agua_q,o={...A,f:[]},li=new Image(),mi=new Image();let ok=0;
  const monta=()=>{if(++ok<2)return;const W=mi.width,H=mi.height,L=A.lado;const mk=document.createElement('canvas');mk.width=W;mk.height=H;const g=mk.getContext('2d');g.drawImage(mi,0,0);
    const d=g.getImageData(0,0,W,H);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];}g.putImageData(d,0,0);
    for(let q=0;q<A.n;q++){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
      for(let yy=0;yy<H;yy+=L)for(let xx=0;xx<W;xx+=L)x.drawImage(li,q*L,0,L,L,xx,yy,L,L);
      x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0);o.f.push(c);}};
  li.onload=monta;mi.onload=monta;li.src=A.quadros;mi.src=A.mascara;if(A.sobre){o.so=new Image();o.so.src=A.sobre;}return o;})():null;
// 5C (2026-12-03): no ataque a agua, o que fica por cima dela e a cachoeirinha ganham a luz roxa do mapa de ataque (copia pintada uma vez)
function tingeRoxo(img,al){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(70,25,120,${al})`;g.fillRect(0,0,c.width,c.height);return c;}
function desenhaAguaQuadros(){const A=AGQ;if(!A||A.f.length<A.n)return;const R=ataque2();
  if(R&&!A.fR){A.fR=A.f.map(f=>tingeRoxo(f,.72));}
  ctx.drawImage((R?A.fR:A.f)[Math.floor(t*8)%A.n],A.x,A.y,A.w,A.h);
  if(A.so&&A.so.complete){if(R&&!A.soR)A.soR=tingeRoxo(A.so,.5);ctx.drawImage(R?A.soR:A.so,A.x,A.y,A.w,A.h);}
  const Q=A.queda;if(Q){if(!A.qi){A.qi=new Image();A.qi.src=Q.atlas;}if(A.qi.complete){if(R&&!A.qiR)A.qiR=tingeRoxo(A.qi,.65);const q=Math.floor(t*10)%6,w=Q.fw*Q.s,h=Q.fh*Q.s;ctx.drawImage(R?A.qiR:A.qi,q*Q.fw,0,Q.fw,Q.fh,Q.x-w/2,Q.y-h,w,h);}}}   // a cachoeirinha caindo (ref/vila2/cachoeirinha.png)   // o pinheiro/pedras/espuma do mapa por cima da agua
function desenhaOndas(){const O=ONDV;if(!O||!O.i.complete)return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(const o of O.o){const k=o.t/o.vida,q=(o.q0+Math.floor(o.t*5))%8,w=O.w*O.s*o.esc,h=O.h*O.s*o.esc;ctx.globalAlpha=Math.min(1,k*4,(1-k)*4);
    ctx.save();ctx.translate(o.x,o.y);if(o.flip)ctx.scale(-1,1);ctx.drawImage(O.i,q*O.w,0,O.w,O.h,-w/2,-h/2,w,h);ctx.drawImage(O.i,q*O.w,0,O.w,O.h,-w/2,-h/2,w,h);ctx.restore();}   // 2x em 'lighter': brilho forte o bastante para ver
  ctx.restore();}
function desenhaChaminesV(){const F=CHAMV;if(!F||!F.i.complete)return;F.lugares.forEach(([x,y],k)=>{const f=t*2.6+k*2.3,q=Math.floor(f)%8,q2=(q+1)%8,m=f-Math.floor(f);
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,Math.sin(t*.6+k)*.05+(F.inclina||-.06),F.achata||1,0,0);   // forja: chamine colada no alto da tela -> a fumaca deita com o vento
  for(const [qq,a] of [[q,1-m],[q2,m]]){ctx.globalAlpha=Math.min(1,a*1.15);ctx.drawImage(F.i,qq*F.w,0,F.w,F.h,-F.ax*F.s,-F.ay*F.s,F.w*F.s,F.h*F.s);}ctx.restore();});}
const LUZ_V=V.luz?(()=>{const i=new Image();i.src=V.luz.atlas;return {...V.luz,i};})():null;
function desenhaLuzV(){const L=LUZ_V;if(!L||!L.i.complete)return;const q=Math.floor(t*9)%8,w=L.w*L.s,h=L.h*L.s;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.42;ctx.drawImage(L.i,q*L.w,0,L.w,L.h,L.x-w/2,L.y-h/2,w,h);ctx.restore();}
const POCO_V=V.poco||null;
function pocoPerto(){return POCO_V&&!hero.poco&&!hero.carinho&&!hero.senta&&!hero.anda&&Math.hypot(POCO_V.chega[0]-hero.x,POCO_V.chega[1]-hero.y)<46;}
function pocoJa(){hero.vaiPoco=false;hero.alvo=null;hero.poco={t:0,x0:hero.x,y0:hero.y};hero.x=POCO_V.pe[0];hero.y=POCO_V.pe[1];hero.olha='cima';}   // 2026-11-26: de costas, colado na frente do poco (ref/vila2/jux_poco2.png)
function desenhaPocoV(){const P=POCO_V;if(!P||!P.i||!P.i.complete||!hero.poco)return;const q=Math.min(7,Math.floor(hero.poco.t/4.6*8));
  ctx.drawImage(P.i,q*P.w,0,P.w,P.h,P.x,P.y,P.w*P.s,P.h*P.s);}
const BFR=(V.bancos_frente||[]).map(f=>{if(!f)return null;const i=new Image();i.src=f.img;return {...f,i};});
function desenhaBancoFrente(){if(!hero.senta)return;const k=V.bancos.indexOf(hero.senta.b),f=BFR[k];if(f&&f.i.complete)ctx.drawImage(f.i,f.x,f.y,f.w,f.h);}   // sentado de costas: a madeira do banco na frente dele
// 5E-2: de manha os 2 bancos curvos da frente da pedra sumiram da praca: nao da para sentar neles (V.bancos_fora_manha)
const bancoFora=b=>!!(V.bancos_fora_manha&&manha2()&&V.bancos_fora_manha.some(q=>Math.hypot(q[0]-b[0],q[1]-b[1])<6));
function bancoPerto(){if(!V.bancos||hero.senta||hero.carinho)return null;const ol={baixo:[0,1],cima:[0,-1],esquerda:[-1,0],direita:[1,0]}[hero.olha]||[0,0];let m=null,md=1e9;
  for(const b of V.bancos){if(bancoFora(b))continue;const f=frenteBanco(b),ax=b[0]-hero.x,ay=(b[1]-12)-hero.y,d=Math.hypot(ax,ay),df=Math.hypot(f.x-hero.x,f.y-hero.y);if(d>46)continue;const nota=Math.min(d,df*1.2)-18*((ax*ol[0]+ay*ol[1])/(d||1));if(nota<md){md=nota;m=b;}}return m;}   // a frente do banco conta (entre os bancos 2 e 6 o chao livre e o mesmo: vale para onde ele olha)   // o assento mais perto, preferindo o banco para onde o Jux esta OLHANDO (entre os bancos da fogueira dois ficam perto)   // o banco cujo ASSENTO esta mais perto (pela frente varios bancos da fogueira se confundiam)   // perto da FRENTE do banco (a base do banco bloqueia: antes o Jux nunca chegava perto do assento)
function frenteBanco(b){if(b._f)return b._f;const dy=b[2].startsWith('dcima')?-1:1,dx=b[2].endsWith('_dir')?1:b[2].endsWith('_esq')?-1:0;   // chao livre mais perto na FRENTE do assento (o lado para onde ele olha)
  for(let r=10;r<=60;r+=3)for(const [ax,ay] of [[dx*.5,dy],[0,dy],[dx,dy*.5],[-dx*.5,dy],[dx,0],[-dx,0],[1,0],[-1,0]]){const n=Math.hypot(ax,ay)||1,x=b[0]+ax/n*r,y=b[1]+ay/n*r;if(livre(x,y))return b._f={x,y};}
  return b._f={x:b[0],y:b[1]+dy*20};}
function senta(b){if(!PAR2.jux_sentar)return;hero.vaiSentar=b;if(Math.hypot(b[0]-hero.x,b[1]-hero.y)<50){sentaJa(b);return;}const f=frenteBanco(b);hero.alvo={x:f.x,y:f.y};hero._ad=1e9;hero._at=0;hero.alvoLonge=false;}   // perto (<50): ja entra no banco; antes ficava correndo contra o banco ate desistir
function sentaJa(b){hero.vaiSentar=null;hero.alvo=null;hero.senta={b,fase:'entra',t:0,x0:hero.x,y0:hero.y};hero.anda=true;}   // os ultimos passos ate o assento sao ANDANDO (sem colisao), depois senta
function desenhaFogoV(k){const F=FOGOS_V[k];if(!F.i.complete)return;if(k===0&&r9FogoDesenha(F))return;const [x,y,l]=F.lugares[0],s=l/F.larg*(REGIAO==='praca'&&!F.clip&&typeof FOGO_BOOST!=='undefined'?FOGO_BOOST:1),q=Math.floor(t*11)%8;
  if(F.clip){ctx.save();ctx.beginPath();F.clip.forEach(([cx,cy],i)=>i?ctx.lineTo(cx,cy):ctx.moveTo(cx,cy));ctx.closePath();ctx.clip();}   // forno: so dentro da boca
  ctx.drawImage(F.i,q*F.w,0,F.w,F.h,x-F.base[0]*s,y-F.base[1]*s,F.w*s,F.h*s);if(F.clip)ctx.restore();}
function desenhaFogo(i){   // chamas da folha (8 quadros, ~11 qps), base na lenha
  if(!FOG||!FOGI.complete)return;const [x,y,l]=FOG.lugares[i],s=l/FOG.larg,q=Math.floor(t*11+i*3)%8;
  ctx.drawImage(FOGI,q*FOG.w,0,FOG.w,FOG.h,x-FOG.base[0]*s,y-FOG.base[1]*s,FOG.w*s,FOG.h*s);
}
const FOR=FOG&&FOG.forja,FORI=new Image();if(FOR)FORI.src=FOR.atlas;
function desenhaForja(){   // brasas e chamas baixas dentro da boca da forja
  if(!FOR||!FORI.complete)return;const [x,y,l]=FOR.lugares[0],s=l/FOR.larg,q=Math.floor(t*10)%8;
  ctx.drawImage(FORI,q*FOR.w,0,FOR.w,FOR.h,x-FOR.base[0]*s,y-FOR.base[1]*s,FOR.w*s,FOR.h*s);
}
const POS=window.JUX_POSTE||null,POSI=new Image();if(POS)POSI.src=POS.atlas;
function desenhaPoste(i){   // cabeca da lanterna de poste com o cristal pulsando, por cima da lanterna do desenho
  if(!POS||!POSI.complete)return;const [x,y,l]=POS.lugares[i],s=l/POS.vidro[2]*1.05,q=Math.floor(t*6+i*1.7)%8;
  // antes a cabeca da lanterna era REDESENHADA por cima da lanterna do mapa (duas lanternas coladas uma na outra); agora so o brilho pulsa em cima da pintada
  const gx=x,gy=y,pulso=.5+.5*Math.sin(t*3+i*1.7);ctx.save();ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(gx,gy,0,gx,gy,22*s*.9);g.addColorStop(0,`rgba(120,225,255,${.30+.2*pulso})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(gx-30,gy-30,60,60);ctx.restore();
}
function desenhaFumacas(){   // fumaca das chamines (folha de 8 quadros), inclinada pelo vento
  if(!FUM||!FUMI.complete)return;
  FUM.lugares.forEach(([x,y,h],i)=>{const s=h/FUM.alt,q=Math.floor(t*5+i*2.7)%8;
    ctx.save();ctx.globalAlpha=.88;ctx.translate(x,y);ctx.transform(1,0,(i===0?-.42:-.18)-vento*.35,1,0,0);
    ctx.drawImage(FUMI,q*FUM.w,0,FUM.w,FUM.h,-FUM.saida[0]*s,-FUM.saida[1]*s,FUM.w*s,FUM.h*s);ctx.restore();});
}
const CAS=window.JUX_CASCATA||null,CASI=new Image();if(CAS)CASI.src=CAS.atlas;
function desenhaCascatas(){   // cascatinhas do riacho (folha de 8 quadros, ~12 qps), por cima das do desenho
  if(!CAS||!CASI.complete)return;
  CAS.lugares.forEach(([x,y,h],i)=>{const s=h/CAS.alt,q=Math.floor(t*12+i*4)%8;
    ctx.save();ctx.globalAlpha=.92;ctx.drawImage(CASI,q*CAS.w,0,CAS.w,CAS.h,x-CAS.base[0]*s,y-CAS.base[1]*s,CAS.w*s,CAS.h*s);ctx.restore();});
}
function desenhaLanternas(){
  if(!LAN||!LANI.complete)return;
  LAN.lugares.forEach(([cx,top,bot],i)=>{const s=(bot-top)/LAN.corpo,ax=cx,ay=top-LAN.corrente*s;
    const amp=.45+.55*vento,fase=Math.sin(t*(1.6+(i%3)*.17)+i*1.9)*amp;
    const m=Math.min(3,Math.round(Math.abs(fase)*3.4)),q=fase>=0?m:(m?4+m:0);
    ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(cx+fase*4,top+(bot-top)*.5,0,cx+fase*4,top+(bot-top)*.5,16);
    g.addColorStop(0,'rgba(120,220,255,.28)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(cx-20,top-6,40,40);ctx.restore();
    ctx.drawImage(LANI,q*LAN.w,0,LAN.w,LAN.h,ax-LAN.argola[0]*s,ay-LAN.argola[1]*s,LAN.w*s,LAN.h*s);});
}
function vivoPasso(dt){
  uiPasso(dt);
  if(espadaSobe<99)espadaSobe+=dt;
  banFase+=dt*(6+1.5*vento);   // tremula num ritmo estavel; na rajada so um pouco mais rapido
  vento=Math.pow(Math.max(0,Math.sin(t*.21)),6);           // rajada de vento de tempos em tempos
  if(AG&&agPx.length){const [x0,y0,x1]=AG.caixa,w=x1-x0;
    if(Math.random()<dt*2.2){const k=agPx[(Math.random()*agPx.length)|0];aneis.push({x:x0+k%w,y:y0+((k/w)|0),v:0,d:rnd(1.4,2.2)});}
    for(const q of AG.quedas){if(Math.random()<dt*28)respingos.push({x:rnd(q[0],q[2]),y:q[3]-1,vx:rnd(-9,9),vy:rnd(-26,-10),v:0});
      if(Math.random()<dt*3)nevoa.push({x:rnd(q[0],q[2]),y:q[3]-4,s:rnd(4,8),v:0});}}
  if(AG&&AG.cristais.length&&Math.random()<dt*7){const c=AG.cristais[(Math.random()*AG.cristais.length)|0];estrelas.push({x:c[0],y:c[1],v:0,s:rnd(2.5,4.5)});}
  if(Math.random()<dt*5){const l=LANTERNAS[(Math.random()*LANTERNAS.length)|0];motes.push({x:l[0]+rnd(-8,8),y:l[1]+rnd(-4,6),v:0,o:rnd(0,6),d:rnd(2.5,4.5)});}
  if(Math.random()<dt*.35){const a=rnd(-2.6,-.5),cx=760+Math.cos(a)*rnd(80,230),cy=400+Math.sin(a)*rnd(40,100)+30;
    for(let i=0;i<14;i++)neveCopa.push({x:cx+rnd(-6,6),y:cy+rnd(-3,3),vx:rnd(-6,6),vy:rnd(-4,8),v:0,s:rnd(.6,1.5)});}
  for(const r of aneis)r.v+=dt;for(const r of respingos){r.v+=dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=70*dt;}
  for(const n of nevoa){n.v+=dt;n.y-=dt*5;n.x+=dt*3;n.s+=dt*5;}for(const e of estrelas)e.v+=dt;
  for(const m of motes){m.v+=dt;m.y-=dt*7;m.x+=Math.sin(m.v*2+m.o)*dt*6+vento*dt*14;}
  for(const n of neveCopa){n.v+=dt;n.x+=(n.vx+vento*20)*dt;n.y+=n.vy*dt;n.vy+=55*dt;}
  const corta=(a,f)=>{let i=0;for(const x of a)if(!f(x))a[i++]=x;a.length=i;};
  corta(aneis,r=>r.v>r.d);corta(respingos,r=>r.v>.55);corta(nevoa,n=>n.v>2.2);corta(estrelas,e=>e.v>.7);corta(motes,m=>m.v>m.d);corta(neveCopa,n=>n.v>1.6);
}
function desenhaAgua(){
  if(!AG||!agCor)return;const [x0,y0,x1,y1]=AG.caixa,w=x1-x0,h=y1-y0;
  const g=agTmp.getContext('2d');g.globalCompositeOperation='source-over';
  // OTIMIZACAO (2026-11-19): so o pedaco do rio que aparece na tela (antes desenhava o rio inteiro a cada quadro; a vila caia de quadros)
  const hw=W/(2*Z)+8,hh=H/(2*Z)+8,sx=Math.max(0,Math.floor(cam.x-hw-x0)),sy=Math.max(0,Math.floor(cam.y-hh-y0)),ex=Math.min(w,Math.ceil(cam.x+hw-x0)),ey=Math.min(h,Math.ceil(cam.y+hh-y0));
  if(ex<=sx||ey<=sy)return;const sw=ex-sx,sh=ey-sy;
  // OTIMIZACAO 2 (2026-11-19): a textura da agua so e refeita em quadro sim, quadro nao (ou quando a camera mostra outro pedaco);
  // no outro quadro a mesma agua e so carimbada. A correnteza anda devagar, a diferenca nao aparece.
  const agK=sx+','+sy+','+ex+','+ey;agN++;const refaz=agK!==agUltK||!(agN&1);agUltK=agK;
  if(refaz)g.clearRect(sx,sy,sw,sh);
  if(agTex&&agTex.complete&&agTex.naturalWidth){if(refaz){g.save();g.beginPath();g.rect(sx,sy,sw,sh);g.clip();
    // agua de verdade: a textura corre em duas camadas (correnteza para a direita e uma contra-onda mais lenta),
    // com um balanco leve, recortada no formato do riacho e com a borda esfumada
    if(!agTexPat)agTexPat=g.createPattern(agTex,'repeat');const L=agTex.naturalWidth;g.fillStyle=agTexPat;
    g.save();g.globalAlpha=1;g.translate((t*7)%L,Math.sin(t*.5)*2);g.fillRect(-L,-L,w+2*L,h+2*L);g.restore();
    g.save();g.globalAlpha=.42;g.globalCompositeOperation='screen';g.translate(-((t*4.5)%L)+L*.37,(t*2.2)%L+L*.21);g.fillRect(-L,-L,w+2*L,h+2*L);g.restore();
    g.globalCompositeOperation='destination-in';g.drawImage(agSuave,sx,sy,sw,sh,sx,sy,sw,sh);g.globalCompositeOperation='source-over';g.restore();}
    ctx.save();ctx.globalAlpha=.86;ctx.drawImage(agTmp,sx,sy,sw,sh,x0+sx,y0+sy,sw,sh);ctx.restore();
  }else{
    for(let y=sy-sy%2;y<ey;y+=2){const yy=y0+y,dx=Math.sin(yy*.23+t*2.3)*1.1+Math.sin(yy*.061-t*1.2)*.8;ctx.drawImage(agCor,0,y,w,2,x0+dx,yy,w,2);}
  }
  ctx.save();ctx.globalCompositeOperation='lighter';
  // cachoeiras: fios de agua caindo
  if(!CAS)for(const q of AG.quedas){const qw=q[2]-q[0],qh=q[3]-q[1];
    for(let i=0;i<qw;i+=2){const vel=70+((i*37)%23),fase=(t*vel+i*29)%(qh+14)-14;
      ctx.globalAlpha=.35+.25*Math.sin(i*1.7+t*3);ctx.fillStyle='#eafcff';ctx.fillRect(q[0]+i,q[1]+fase,1.2,6+(i%3)*3);}}
  ctx.globalAlpha=1;ctx.restore();
  // circulos na superficie
  ctx.save();ctx.lineWidth=.7;for(const r of aneis){const q=r.v/r.d;ctx.strokeStyle=`rgba(225,250,255,${(1-q)*.55})`;ctx.beginPath();ctx.ellipse(r.x,r.y,1+q*9,(1+q*9)*.38,0,0,6.283);ctx.stroke();}
  // espuma e nevoa das cachoeiras
  for(const s of respingos){ctx.fillStyle=`rgba(240,253,255,${1-s.v/.55})`;ctx.fillRect(s.x,s.y,1.3,1.3);}
  for(const n of nevoa){ctx.fillStyle=`rgba(225,245,255,${.18*(1-n.v/2.2)})`;ctx.beginPath();ctx.arc(n.x,n.y,n.s,0,6.283);ctx.fill();}
  ctx.restore();
}
function desenhaBandeiras(){
  if(!AG)return;if(emFestival()){desenhaVentoFesta();return;}AG.bandeiras.forEach((b,i)=>{const bw=b[2]-b[0];
    for(let y=b[1];y<b[3];y+=2){const f=(y-b[1])/(b[3]-b[1]),dx=(Math.sin(t*2.6+y*.13+i*1.9)*1.1+vento*2.2)*f;
      ctx.drawImage(MAPA,b[0]*K,y*K,bw*K,2*K,b[0]+dx,y,bw,2);}});
}
// VENTO NA FESTA (2026-11-20, pedido: 'as bandeiras e lanternas ficaram paradas'): o mapa da festa tem as proprias bandeiras e lanternas
// desenhadas; aqui elas balancam no vento deslocando as linhas da imagem (o topo fica preso, a ponta balanca mais)
const FEST_BAND=[[572,196,602,258],[918,196,950,258],[532,680,565,745],[906,680,940,745],[527,795,562,868],[910,795,946,868],
  [138,435,175,512],[365,410,402,488],[1113,495,1142,552],[678,120,702,172]];
const FEST_LANT=[[720,362,734,405],[665,415,681,460],[710,452,726,498],[760,452,776,500],[810,410,826,458],[864,360,879,400],[932,420,951,462],[550,450,571,490],
  [586,455,614,510],[626,460,651,515],[801,460,826,515],[839,450,866,505],[916,445,941,503]];
// no mapa do ataque: as bandeiras rasgadas (postes, portao e as fitas da arvore) e as 4 lanternas apagadas da arvore
const ATQ_BAND=[[568,196,602,262],[918,196,952,262],[538,662,576,755],[902,672,942,755],[608,458,656,545],[872,470,904,522],[466,470,498,520],[1068,470,1100,520]];
const ATQ_LANT=[[570,460,601,521],[799,444,829,519],[839,438,869,503],[911,424,943,495]];
// no mapa da manha (o memorial): as bandeiras dos postes e do portao, os varais de bandeirinhas das barracas e as 7 lanternas da arvore
const MANHA_BAND=[[570,193,602,257],[918,193,952,257],[528,688,570,745],[912,688,952,748],[405,520,560,575],[930,520,1095,585]];
const MANHA_LANT=[[589,455,613,512],[627,468,651,522],[659,432,683,485],[803,450,829,514],[844,440,871,504],[891,430,915,482],[921,440,947,497]];
function desenhaVentoFesta(){const BAND=emAtaque()?ATQ_BAND:emManha()?MANHA_BAND:FEST_BAND,LANT=emAtaque()?ATQ_LANT:emManha()?MANHA_LANT:FEST_LANT;
  BAND.forEach((b,i)=>{const bw=b[2]-b[0];
    for(let y=b[1];y<b[3];y+=2){const f=(y-b[1])/(b[3]-b[1]),dx=(Math.sin(t*2.8+y*.12+i*1.9)*2.2+vento*3)*f;
      ctx.drawImage(MAPA,b[0]*K,y*K,bw*K,2*K,b[0]+dx,y,bw,2);}});
  LANT.forEach((b,i)=>{const bw=b[2]-b[0],a=Math.sin(t*1.7+i*1.37)*.06+vento*.03;
    for(let y=b[1];y<b[3];y+=1){const dx=(y-b[1])*a;ctx.drawImage(MAPA,b[0]*K,y*K,bw*K,K,b[0]+dx,y,bw,1);}});}
function desenhaBrilhos(){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const e of estrelas){const q=Math.sin(Math.PI*e.v/.7),s=e.s*q;ctx.fillStyle=`rgba(230,252,255,${.9*q})`;
    ctx.fillRect(e.x-s,e.y-.4,s*2,.8);ctx.fillRect(e.x-.4,e.y-s,.8,s*2);ctx.fillRect(e.x-.8,e.y-.8,1.6,1.6);}
  for(const m of motes){const q=Math.sin(Math.PI*m.v/m.d);const g=ctx.createRadialGradient(m.x,m.y,0,m.x,m.y,3);
    g.addColorStop(0,`rgba(170,240,255,${.8*q})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(m.x-3,m.y-3,6,6);}
  ctx.restore();
  for(const n of neveCopa){ctx.fillStyle=`rgba(245,252,255,${.95*(1-n.v/1.6)})`;ctx.fillRect(n.x,n.y,n.s,n.s);}
}

const CHAMINES=[[1328,300,7],[410,128,2.5],[1138,140,2],[185,250,2]];   // x, y, quantos por segundo

// pose do Jux ao conversar: na vila de luto e no ataque ele fica em pe, serio (as poses alegres, como 'rindo', pareciam ele passando mal)
const poseFala=id=>(lutoAtivo()||emAtaque()||(JOGO.cap2&&JOGO.cap2.fase==='fim'))?null:(POSE_FALA[id]||null);
const POSE_FALA={inicio:'surpreso',fogueira:'sentado',bacon:'rindo',tico:'rindo',borin:'confiante',ingrid:'acenar',oskar:'confiante',barraca_comida:'acenar',barraca_bebida:'acenar',poco:'examinar',arvore:'examinar',ferraria:'examinar',vovo:'examinar',portao:'confiante',pulo:'confiante',altar_escolha:'examinar',altar_ganha:'confiante',altar:'confiante'};
// passagem entre regioes: a fala so aparece na PRIMEIRA vez (pedido do usuario); depois o Jux ja passa direto
function passa(id,acao){JOGO.passou=JOGO.passou||{};if(JOGO.passou[id]){acao();return;}abreFala(id,()=>{JOGO.passou[id]=true;acao();});}
// trecho 2 (lago grande): o Jux puxa a cenoura do meio do gelo e o Bolotao se levanta (chefes.js, LAGO2_CEN)
const CENOURA_PRE=[['✦','Uma cenoura cravada bem no meio do lago. Tem um rastro redondo e enorme indo até a beira.'],['Jux','Um nariz de boneco de neve. No meio do lago. Claro.'],['Bino','…Não puxa.'],['✦','O Jux puxa a cenoura. O gelo estala. A neve da beira se junta, rola e cresce até virar uma montanha com chapéu de balde.']];
// VISTA DO MIRANTE (Pico, subida; 2026-11-30, pedido: 'um efeito de vista, que virasse a camera e ficasse de frente pra paisagem'):
// ENTER no mirante -> barras de cinema, a tela escurece e abre a pintura da vista (assets/vila/vista_mirante.jpg, o Jux de costas
// olhando o vale sob a lua) com a camera comecando no Jux e no vale e subindo devagar ate a lua; as falas do mirante passam por cima; no fim volta ao mapa.
const VISTA_IMG=REGIAO==='pico1'?(()=>{const i=new Image();i.src='assets/vila/vista_mirante.jpg?v=1';return i;})():null;let VISTA=null;
function desenhaVista(){if(!VISTA||!VISTA_IMG||!VISTA_IMG.complete)return;const ag=performance.now()/1000,dd=VISTA.u?clamp(ag-VISTA.u,0,.25):0;VISTA.u=ag;VISTA.t+=dd;
  if(VISTA.sai)VISTA.s+=dd;const a=VISTA.sai?clamp(1-VISTA.s/1.2,0,1):clamp((VISTA.t-.6)/1.4,0,1);
  if(VISTA.sai&&VISTA.s>1.3){VISTA=null;return;}
  // barras e escurecer antes da pintura aparecer
  const esc=VISTA.sai?a:clamp(VISTA.t/.6,0,1);ctx.fillStyle=`rgba(0,0,8,${esc*(1-a)*.9})`;ctx.fillRect(0,0,W,H);
  if(a>0){const k=clamp(VISTA.t/16,0,1),e=k*k*(3-2*k),z=1.22-.18*e,iw=W*z,ih=H*z,ox=(W-iw)/2,oy=-(ih-H)*(1-e)*.92;   // comeca embaixo (o Jux e o vale) e sobe ate a lua
    ctx.save();ctx.globalAlpha=a;ctx.drawImage(VISTA_IMG,ox,oy,iw,ih);
    // brilho da lua respirando e neve fina passando
    const g=ctx.createRadialGradient(W*.585,oy+ih*.17,10,W*.585,oy+ih*.17,ih*.22);g.addColorStop(0,`rgba(220,235,255,${.12+.05*Math.sin(VISTA.t*1.2)})`);g.addColorStop(1,'rgba(220,235,255,0)');
    ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
    for(let i=0;i<70;i++){const sp=40+(i*37)%90,x=W-((VISTA.t*sp*3+i*97)%(W+40)),y=((i*53)%H+VISTA.t*sp*.6)%H;ctx.fillStyle=`rgba(235,245,255,${.25+(i%5)*.1})`;ctx.fillRect(x,y,1.5+(i%3)*.6,1.5+(i%3)*.6);}
    ctx.restore();}
  const bar=H*.1*clamp(VISTA.sai?1-VISTA.s/1.2:VISTA.t/.8,0,1);ctx.fillStyle='#000';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);}
function abreFala(id,fim){if(id.startsWith('tes_')){pegaTesouro(id.slice(4));return;}
  if(id==='pesca'&&!fim&&typeof abrePesca==='function'){abrePesca();return;}   // pesca no lago (pesca.js)
  if(id==='descida'&&!fim&&typeof abreDescida==='function'){abreDescida();return;}
  if(id==='caca'&&!fim&&typeof abreCaca==='function'){abreCaca();return;}   // o quadro Procura-se da praca (caca.js)   // a corrida de patins (corrida_ponto.js -> descida.html)
  if(id==='mirante_pico'&&VISTA_IMG&&!VISTA&&!fim){VISTA={t:0,s:0,sai:false};hero.alvo=null;hero.pontoAlvo=null;for(const k in teclas)teclas[k]=false;
    setTimeout(()=>abreFala('mirante_pico',()=>{if(VISTA)VISTA.sai=true;}),2600);return;}
  if(!fim&&typeof regiaoFala==='function'&&regiaoFala(id))return;   // falas e pontos da regiao (cinzas.js)
  if(emManha()&&!fim){const px=partProximo();
    if(id==='tico_altar'){ticoAltar();return;}
    if(id==='vovo'&&px==='adeus'){tocaFilme(CENAS_ADEUS,IMG_ADEUS,()=>{partMarca('adeus');aviso('O Tico subiu sozinho para o altar…','#c8d8f0');});return;}
    if(id==='vovo'&&px==='lanterna'){id='manha_vovo_espera';}
    else if(id==='vovo'&&px==='cristais'){tocaFilme(CENAS_CRISTAIS,IMG_CRISTAIS,()=>{partMarca('cristais');aviso('Vá até o portão quando estiver pronto.','#ffe27a');});return;}
    else if(id==='vovo'&&!px){id='manha_vovo_fim';}
    if(id==='portao'||id==='entrada_trilha'){if(px==='partida'){tocaFilme(CENAS_PARTIDA,IMG_PARTIDA,()=>{partMarca('partida');fimCapitulo2();});return;}if(px){id='manha_portao_cedo';}}
    if(id==='ingrid'&&FALAS.manha_ingrid){fim=()=>{if(typeof encheVida==='function')encheVida();aviso('A sopa do Halvard: HP e MP cheios','#7dffa8');};}}
  // 5E-2: de manha o portao ainda nao abre (a partida vem na 5E-6); a sopa da Ingrid enche HP e MP
  if(manha2()&&!fim){if(id==='portao'||id==='entrada_trilha'||id==='portao_sai'){const px=partProximo();
      // 5E-6 (2026-12-04): depois dos sete Cristais, o portao = o filme 'A partida' (cena 1 refeita no portao novo) e o fim do Capitulo 2
      if(px==='partida'){tocaFilme(CENAS_PARTIDA,IMG_PARTIDA,()=>{partMarca('partida');fimCapitulo2();});return;}
      if(px)id='manha_portao_cedo';
      else if(id==='portao'&&typeof UI==='object'){UI.escolha={id:'rio_cap3',ops:[(typeof DEMO!=='undefined'&&DEMO)?'Capítulo 3: em breve':'Descer até o rio (Capítulo 3)','Ir para a trilha','Ficar na vila'],sel:0};som(SOM.ui_vez,.5);return;}}
    // 5E-3: O adeus acontece na pedra do Halvard (a vila toda esta la); a Vovo, em casa, manda o Jux para a praca
    if(id==='tico_altar'){if(partProximo()==='lanterna'){ticoAltar();return;}id='manha_tico_altar2';}
    if(partProximo()==='adeus'){if(id==='memorial'){fala={linhas:FALAS.manha2_memorial,i:0,letras:0,fim:()=>tocaFilme(CENAS_ADEUS,IMG_ADEUS,()=>{partMarca('adeus');aviso('O Tico subiu sozinho para o altar…','#c8d8f0');})};hero.alvo=null;hero.pontoAlvo=null;return;}
      if(id==='vovo')id='manha_vovo_adeus2';}
    // 5E-5 (2026-12-04): na casa dela, a Vovo conta dos sete Cristais (o filme antigo serve: a casa por dentro e o mapa de Elyria)
    if(id==='vovo'){const px=partProximo();if(px==='lanterna')id='manha_vovo_espera';
      else if(px==='cristais'){tocaFilme(CENAS_CRISTAIS,IMG_CRISTAIS,()=>{partMarca('cristais');aviso('Vá até o portão quando estiver pronto.','#ffe27a');});return;}
      else if(px==='partida')id='manha_vovo_partida2';else if(!px)id='manha_vovo_fim';}
    if(id==='ingrid'){fim=()=>{if(typeof encheVida==='function')encheVida();aviso('A sopa do Halvard: HP e MP cheios','#7dffa8');};}}
  // vila em ataque: o portao nao abre; as lutas comecam depois da fala
  if(ataque2()&&!fim&&(id==='portao'||id==='entrada_trilha'))id='atq_portao';
  if(ataque2()&&!fim&&id==='atq_ignarok'){altarIgnarok();return;}   // 5D: o Ignarok no altar novo
  if(ataque2()&&!fim&&ATQ_LUTAS.some(l=>l.id===id)){const px=atqProxima();if(px&&px.id!==id){aviso('Primeiro: '+px.nome,'#ffe27a');return;}const lid=id;fim=()=>atqLuta(lid);}   // 5C (mundo novo): o portao fica fechado no ataque
  if(emAtaque()&&!fim){if(id==='altar'){if(atqFeitas()>=3)altarIgnarok();else aviso('Primeiro, a vila. As Sombras ainda estão lá embaixo.','#c8d8f0');return;}
    if((id==='portao'||id==='entrada_trilha')&&!(atqFeitas()>=3&&cap1Trava()))id='atq_portao';else if(ATQ_LUTAS.some(l=>l.id===id)){const lid=id;fim=()=>atqLuta(lid);}}
  if(!fim&&prepAbre(id))return;   // preparativos do festival (FICHA_PREPARATIVOS.md)
  if(id.startsWith('chefe_')&&!fim){const c=MINICHEFES.find(q=>'chefe_'+q.id===id);if(c&&!chefeFeito(c.id)){const pre=(REGIAO==='trilha2'&&c.id==='bolotao')?CENOURA_PRE.concat(c.pre):c.pre;fala={linhas:pre,i:0,letras:0,fim:()=>{UI.escolha={id:'prova',prova:id,ops:c.ops||['Lutar','Ainda não'],sel:0};som(SOM.ui_vez,.5);}};}return;}
  if(id==='saida_garganta'&&!fim){if((JOGO.provas||{}).acolito!=='feita'&&!JOGO.gargantaVista){abreFala('garganta_fechada');return;}   // trava: a Garganta abre depois do Acolito
    // 2026-11-30: a fenda leva ao trecho 1 da Garganta nova (garganta1.html)
    passa('saida_garganta',()=>{try{sessionStorage.setItem('chega2','trilha3');}catch(e){}vaiPara('garganta1.html');});return;}
  if(id==='entrada_vale'&&!fim){passa('entrada_vale',()=>{JOGO.vale={x:735,y:985};vaiPara('vale.html');});return;}
  if(id==='saida_vale'&&!fim){passa('saida_vale',()=>{try{sessionStorage.setItem('chega2','vale');}catch(e){}vaiPara('vale1.html');});return;}   // 2026-11-30: o Vale antigo volta para o trecho 1 novo do Vale   // 2026-11-30: volta para o trecho 2 novo da Garganta
  if(id==='entrada_pico'&&!fim){if(provaFenrirEstado()==='cedo'){abreFala('pico_cedo');return;}passa('entrada_pico',()=>{try{sessionStorage.setItem('chega2','vale2');}catch(e){}vaiPara('pico1.html');});return;}   // 2026-11-30: a subida nova do Pico (pico1.html)
  if(id==='saida_pico'&&!fim){passa('saida_pico',()=>{try{sessionStorage.setItem('chega2','pico');}catch(e){}vaiPara('pico1.html');});return;}   // o circulo (Pico antigo) desce para a subida nova   // 2026-11-30: o Pico desce para o trecho 2 novo do Vale
  if(id==='entrada_trilha'&&!fim){if(REGIAO==='garganta'){passa('entrada_trilha',()=>{try{sessionStorage.setItem('chega2','garganta');}catch(e){}vaiPara('garganta1.html');});return;}   // a Garganta antiga volta para o trecho 1 novo
    passa('entrada_trilha',()=>{JOGO.trilha={x:1360,y:515};vaiPara('trilha.html');});return;}
  // (2026-12-04) a caverna fechada da trilha chamava abreFala de si mesma sem parar (erro 'Maximum call stack'): agora so a fala normal
  if(id==='saida_vila'&&!fim){passa('saida_vila',()=>{JOGO.vila=Object.assign(JOGO.vila||{},{x:722,y:710,espada:true});
    if(JOGO.mundo2){try{sessionStorage.setItem('chega2','trilha');}catch(e){}vaiPara('trilha1.html');return;}
    vaiPara('vila.html');});return;}
  // depois do fim do Capitulo 2: o portao pergunta se desce ao rio (Capitulo 3) ou vai para a trilha
  if(id==='portao'&&!fim&&REGIAO==='vila'&&JOGO.cap2&&JOGO.cap2.fase==='fim'&&typeof UI==='object'){UI.escolha={id:'rio_cap3',ops:[(typeof DEMO!=='undefined'&&DEMO)?'Capítulo 3: em breve':'Descer até o rio (Capítulo 3)','Ir para a trilha','Ficar na vila'],sel:0};som(SOM.ui_vez,.5);return;}
  if(id==='portao'&&hero.espada&&!fim){const om=typeof estadoMissao==='function'?estadoMissao('olhos_roxos'):'ativa';if(om!=='ativa'&&om!=='feita'){abreFala('portao_fechado');return;}   // trava: so sai com a missao da Vovo aceita (o Bino entra no time nela)
    passa('portao_sai',()=>{JOGO.trilha=null;if(NOVO2){try{sessionStorage.setItem('chega2','portao');}catch(e){}vaiPara('trilha1.html');return;}vaiPara('trilha.html');});return;}
  if(id==='portao_sai'&&!fim)return;
  if(id==='caverna'&&(REGIAO==='garganta'||REGIAO==='garganta2')&&!fim){passa('caverna_entra',()=>{if(REGIAO==='garganta2'){try{sessionStorage.setItem('chega2','garganta2');}catch(e){}vaiPara('caverna1.html');return;}JOGO.caverna={x:705,y:990};vaiPara('caverna.html');});return;}   // 2026-12-01: da Garganta 2 entra na caverna NOVA (caverna1, a entrada); a camara do Alfa ainda e o mapa antigo   // a boca da caverna leva para DENTRO (exploracao); a luta e na camara do Alfa
  if(id==='saida_caverna'&&!fim){passa('saida_caverna',()=>{try{sessionStorage.setItem('chega2','caverna');}catch(e){}vaiPara('caverna1.html');});return;}   // a camara antiga desce para a entrada nova
  if(id==='camara_alfa')id='caverna';if(prep2Abre(id)||prep3Abre(id)||prep4Abre(id)||rondaAbre(id))return;
  if(id==='caverna'&&!fim){const st=(JOGO.provas||{}).skoll;
    if(st==='feita'){abreFala('caverna_livre',()=>{});return;}
    if(st==='vencida'){abreFala('skoll_vence',concluiSkoll);return;}
    abreFala('camara_ve',()=>{UI.escolha={id:'prova',prova:'skoll',ops:['Entrar','Ainda não'],sel:0};som(SOM.ui_vez,.5);});return;}
  if(id==='acampamento'&&!fim&&estadoMissao('olhos_roxos')==='ativa'&&JOGO.cap1&&!JOGO.cap1.acamp){abreFala('acamp_pista',()=>{JOGO.cap1.acamp=true;som(SOM.ui_vez,.7);aviso('Pista encontrada: o mapa do sol negro','#ffe27a');salvaJogo();setTimeout(contaOrdem,900);});return;}
  if(id==='santuario'&&!fim&&estadoMissao('olhos_roxos')==='ativa'&&!JOGO.ordemSabe&&JOGO.cap1&&JOGO.cap1.acamp){contaOrdem();return;}   // a cena da Ordem ficou para tras: toca aqui
  if(id==='santuario'&&!fim&&estadoMissao('olhos_roxos')==='ativa'&&JOGO.ordemSabe&&(JOGO.provas||{}).acolito!=='feita'){   // trava: o Acolito so depois da cena da Ordem
    SEG.cena=!!(JOGO.bino&&JOGO.bino.ativo);   // o Bino fica ao lado do Jux durante a conversa
    if((JOGO.provas||{}).acolito==='vencida')abreFala('acolito_vence',()=>{SEG.cena=false;concluiAcolito();});else abreFala('acolito_aparece',()=>{SEG.cena=false;iniciaProva('acolito');});return;}
  if(id==='acolito_vence'&&!fim)return;
  if(id==='prova_pegadas'&&!fim){abreFala('prova_pegadas',aceitaProvaFenrir);return;}
  // chegou ao circulo seguindo as pegadas sem examinar as da Garganta: a prova comeca aqui mesmo (2026-11-20: antes mandava voltar)
  if(id==='prova_fenrir'&&!fim&&provaFenrirEstado()==='pegadas'){aceitaProvaFenrir();abreFala('prova_fenrir',()=>{UI.escolha={id:'prova',ops:['Lutar agora','Ainda não'],sel:0};som(SOM.ui_vez,.5);});return;}
  if(id==='prova_fenrir'&&!fim){if(provaFenrirEstado()==='vencida'){tocaFilme(CENAS_FENRIR_V,IMG_FENRIR_V,()=>{concluiProvaFenrir();espiritoFenrir();});return;}else abreFala('prova_fenrir',()=>{UI.escolha={id:'prova',ops:['Lutar agora','Ainda não'],sel:0};som(SOM.ui_vez,.5);});return;}
  if(id==='prova_vence'&&!fim)return;
  if(id==='santuario'&&!fim){abreFala('santuario',()=>{if(typeof encheVida==='function')encheVida();salvaVila();aviso('HP e MP recuperados · Jogo salvo!','#7dffa8');});return;}if(id.startsWith('col_')){pegaColeta(id.slice(4));return;}if(!UI.pulaLoja&&uiFala(id))return;
  if(!UI.soConversa&&typeof missaoFala==='function'&&!(manha2()&&FALAS['manha2_'+id])){const mf=missaoFala(id);if(mf){hero.pose=poseFala(id);hero.parado=0;hero.alvo=null;hero.pontoAlvo=null;fala={linhas:mf.linhas,i:0,letras:0,fim:()=>{if(mf.fim)mf.fim();if(fim)fim();}};som(SOM.ui_vez,.5);return;}}if(id==='bacon')oinc(.85);if(id==='altar'&&!hero.espada){filmeEspada();return;}hero.pose=poseFala(id);hero.parado=0;if(!FALAS[id]&&!FALAS[falaDaFase(id)]){if(fim)fim();return;}   // (5E-2: 'memorial' so tem a fala da fase, manha2_memorial)   // ponto sem fala escrita: nao trava o jogo (bug do Tunel das correntes)
  if(!fim&&id==='vovo'&&JOGO.cap2&&['volta','preparo','noite'].includes(JOGO.cap2.fase)&&cap1Trava()){falaPendencias('vovo');return;}   // trava: a historia so anda com o Capitulo 1 completo
  if(!fim&&emFestival()&&FEST_EFEITO[id])fim=FEST_EFEITO[id];
  // bairros (5A parte 1): as tarefas ainda nao estao nos bairros; enquanto faltar alguma, a Vovo so lembra a lista (nao anoitece)
  if(!fim&&id==='vovo'&&NOVO2&&diaFestival()&&JOGO.cap2.fase==='preparo'&&prepFaltam().length){const f=prepFaltam();
    fala={linhas:[['Vovó Hilda','Ainda '+(f.length===1?'falta uma coisa':'faltam '+f.length+' coisas')+', forasteiro: '+f.map(k=>PREP_NOMES[k][0].toLowerCase()+PREP_NOMES[k].slice(1)).join('; ')+'.'],['Vovó Hilda','Hmpf. O festival não se arruma sozinho.']],i:0,letras:0,fim:null};hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);return;}
  if(!fim&&id==='vovo'&&diaFestival())fim=JOGO.cap2.fase==='preparo'?anoitecer:()=>{JOGO.cap2.fase='preparo';salvaJogo();aviso('Nova tarefa: Preparativos do festival (veja no canto da tela)','#ffe27a');};
  fala={linhas:FALAS[falaDaFase(id)],i:0,letras:0,fim};hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);}
// falas que mudam com a historia (pedido 2026-11-19): antes da espada / depois da espada / depois do resgate do Halvard
function falaDaFase(id){if(manha2()&&FALAS['manha2_'+id])return 'manha2_'+id;if(manha2()&&FALAS['manha_'+id])return 'manha_'+id;if((emAtaque()||ataque2())&&FALAS['atq_fala_'+id])return 'atq_fala_'+id;if(noite2()&&FALAS['fest2_'+id])return 'fest2_'+id;if(noite2()&&FALAS['fest_'+id])return 'fest_'+id;if(emManha()&&FALAS['manha_'+id])return 'manha_'+id;if(FALAS[id]&&id.startsWith('manha_'))return id;if(emFestival()&&FALAS['fest_'+id])return 'fest_'+id;
  if(diaFestival()){if(id==='vovo')return JOGO.cap2.fase==='preparo'?'dia2_vovo':'dia_vovo';if(FALAS['dia_'+id])return 'dia_'+id;}
  const res=typeof estadoMissao==='function'&&estadoMissao('olhos_roxos')==='feita';
  if(id==='vovo'&&hero.espada&&FALAS.vovo_depois)return 'vovo_depois';
  if((id==='borin'||id==='tico')&&hero.espada){const k=id+(res?'_resgate':'_espada');if(FALAS[k])return k;}
  if(id==='guarda'){const om=typeof estadoMissao==='function'?estadoMissao('olhos_roxos'):null;if(om==='ativa'||om==='feita')return 'guarda_missao';if(hero.espada)return 'guarda_espada';}   // P7 parte 3: o guarda muda com a historia
  return id;}
function avanca(){if(!fala)return;const L=fala.linhas[fala.i][1];
  if(fala.letras<L.length){fala.letras=L.length;return;}
  fala.i++;fala.letras=0;fala.auto=0;som(SOM.ui_mover,.45);if(fala.i>=fala.linhas.length){const f=fala.fim;fala=null;if(f)f();}}
// a espada voa para a mao: clarao, gelo estourando, e dai em diante ele anda com ela nas costas
let clarao=0;function ganhaEspada(){hero.espada=true;clarao=1;som(SOM.ui_vez,.9);for(let i=0;i<40;i++)poeira.push({x:hero.x+rnd(-14,14),y:hero.y-rnd(0,30),vx:rnd(-60,60),vy:rnd(-80,-10),v:0});setTimeout(()=>abreFala('altar_ganha'),700);}
function nomePonto(id){if(NOMES[id])return NOMES[id];if(id.startsWith('tes_')){const q=TESOUROS.find(s=>'tes_'+s.id===id);return q&&q.tipo==='bau'?'Baú':'Algo brilhando';}
  if(id.startsWith('col_')){const c=COLETAS.find(q=>'col_'+q.id===id);return c?ITENS[c.item].nome:'Algo';}return '';}
// quem tem corpo agora (so quem esta visivel no mapa): elipse nos pes; so bloqueia chegando MAIS perto (nunca prende o Jux)
function corposNpc(){if(!NA_VILA)return [];if(emAtaque()){const L=(JOGO.cap2&&JOGO.cap2.lutas)||{},o=[vovo];if(L.atq_2)o.push(borin);for(const n of ANDARILHOS)if(ATQ_SALVO[n.id]&&L[ATQ_SALVO[n.id]])o.push(n);return o;}
  const o=[tico,vovo,borin,...ANDARILHOS,...FIGURANTES];o.push(bacon);return o.filter(n=>n&&isFinite(n.x));}
function npcBloqueia(x,y,x0,y0){for(const n of corposNpc()){const rx=n===bacon?11:8,ry=5,d=((x-n.x)/rx)**2+((y-n.y)/ry)**2;
  if(d<1&&d<((x0-n.x)/rx)**2+((y0-n.y)/ry)**2)return n;}return null;}
function pontoPerto(){atqPontosPasso();pontos2Passo();if(ataque2()&&REGIAO==='casas'){const pv=V.pontos.find(q=>q.id==='vovo');if(pv)pv.r=48;}   // 5C-4: a Vovo no alto da escada responde do pe dela
  MEMORIAL.r=emManha()?40:0;if(MEMORIAL2)MEMORIAL2.r=manha2()?34:0;let m=null,md=1e9;for(const p of V.pontos){if(emAtaque()&&!atqPode(p.id))continue;if(ataque2()&&((p.conv&&!(p.id==='vovo'&&REGIAO==='casas'))||/^(ronda|prep)/.test(p.id)))continue;   // 5C: na vila em ataque ninguem para conversar (os moradores sumiram)
  // (2026-12-06, 'se eu fico atras do Borin nao consigo falar com ele, devo conseguir de qualquer lado') com morador (conv), a
  // conversa alcanca mais por TRAS (o corpo e a bigorna/balcao seguram o Jux mais longe do pe dele) e um pouco mais dos lados
  const dyc=p.conv&&hero.y<p.y?(hero.y-p.y)*.55:hero.y-p.y,dxc=p.conv?(hero.x-p.x)*.85:hero.x-p.x;
  const d0=Math.hypot(dxc,dyc),d=d0-(p.pri||0);if(d0<p.r&&d<md){m=p;md=d;}}return m;}   // pri: ganha dos vizinhos (o portao grande ganha do guarda que vigia na frente)


/* ---------- REGIÕES E ENCONTROS ALEATÓRIOS (SISTEMA_RPG.md §7b) ----------
   Na vila não tem luta. Fora dela, contador de passos (16 px = 1 passo): luta depois de 110-240 passos sorteados (~25-55 s andando), igual FF. Antigo: nos primeiros 20 passos depois de
   chegar (ou de uma luta) nunca; depois a chance sobe aos poucos (+0,6% por passo, até 10%). Repelente: nada de lutas.
   Perto da entrada e do santuário é lugar seguro. A luta é no index.html (localStorage jux_encontro) e volta para cá. */
const ENCONTROS={
  trilha:{nv:[2,4],volta:'trilha.html',seguros:[[722,150,140],[1232,470,120]],
    grupos:[[['lobo'],4],[['bolota'],4],[['goblin'],3],[['lobo','lobo'],3],[['bolota','bolota'],3],[['goblin','bolota'],3],[['lobo','goblin'],2],[['bolota','bolota','bolota'],1],[['lobo','lobo','goblin'],1],[['acolito'],1],[['lobo','acolito'],1]]},
  garganta:{nv:[5,7],volta:'garganta.html',seguros:[[170,650,170],[1330,905,150]],
    grupos:[[['lobo','lobo'],4],[['lobo','goblin'],3],[['goblin','goblin'],3],[['lobo','lobo','lobo'],2],[['bolota','bolota','lobo'],2],[['goblin','goblin','bolota'],2],[['acolito'],1],[['lobo','acolito'],1]]},
  // CAVERNA DO LOBO (interior escuro): lobos marcados pela Ordem e acolitos; perto da entrada e na camara do Alfa e seguro
  caverna:{nv:[6,8],volta:'caverna.html',seguros:[[693,1000,110],[720,250,170]],
    grupos:[[['lobo','lobo'],4],[['lobo','lobo','lobo'],2],[['acolito'],2],[['lobo','acolito'],2],[['goblin','lobo'],1]]},
  // PICO DO UIVO (PICO_DO_UIVO.md): lobos fortes e acolitos que vigiam o circulo; perto da subida e no circulo e seguro
  // 2026-11-20 (pedido): o Pico e so para a luta com o Fenrir, SEM lutas aleatorias
  pico:{semLutas:true,nv:[9,11],volta:'pico.html',seguros:[[650,1000,120],[655,280,200]],
    grupos:[[['lobo','lobo'],4],[['lobo','lobo','lobo'],3],[['acolito','lobo'],2],[['acolito','acolito'],1]]},
  // VALE DOS LOBOS (VALE_DOS_LOBOS.md): lugar de upar antes do Skoll. Lutas mais frequentes (passos), mais lobos, Lobo Alfa 20% (elite) e EXP +30% (index.html win)
  // TRILHA DAS CINZAS (Cap. 3, Parte A2, FICHA_CAP3_CINZAS.md): salamandras e fuligens (em dupla); os Forjados so depois da
  // cutscene das carrocas (JOGO.cap3.carrocas). Seguro: o cais e o acampamento do Tiberio.
  cinzas:{nv:[16,18],volta:'cinzas.html',seguros:[[686,960,110],[380,630,120],[776,250,80]],
    grupos:[[['salamandra'],4],[['fuligem','fuligem'],4],[['salamandra','salamandra'],2],[['salamandra','fuligem','fuligem'],2],[['forjado'],3],[['forjado','salamandra'],2],[['forjado','fuligem','fuligem'],1]]},
  vale:{nv:[5,7],volta:'vale.html',passos:[60,120],alfa:.2,seguros:[[735,1000,120]],
    grupos:[[['lobo','lobo'],5],[['lobo','lobo','lobo'],4],[['lobo','goblin'],2],[['lobo','lobo','bolota'],2],[['goblin','goblin','lobo'],2],[['lobo'],1]]},
};
// trecho 1 da trilha nova (P8): as mesmas lutas da trilha; seguro perto do arco do portao
ENCONTROS.trilha1=Object.assign({},ENCONTROS.trilha,{volta:'trilha1.html',seguros:[[555,110,120]]});   // 2026-11-29: lutas ligadas no trecho 1 (pedido: 'pode ligar os inimigos nesse territorio'); perto do portao e seguro
// 2026-11-30 ('pode ligar os inimigos nos trechos que ja fizemos'): lutas ligadas nos trechos 2 e 3, cada um com o fundo de luta do lugar
ENCONTROS.trilha2=Object.assign({},ENCONTROS.trilha,{volta:'trilha2.html',fundo:'lago_gelo',seguros:[[370,40,110],[853,259,90]]});
ENCONTROS.trilha3=Object.assign({},ENCONTROS.trilha,{volta:'trilha3.html',fundo:'santuario',seguros:[[444,247,160],[25,294,70]]});
// Garganta trecho 1 (2026-11-30): as lutas da Garganta; o acampamento do Capitao e a entrada sao seguros
ENCONTROS.garganta1=Object.assign({},ENCONTROS.garganta,{volta:'garganta1.html',fundo:'garganta_acamp',seguros:[[250,167,130],[117,311,70]]});
ENCONTROS.pico1=Object.assign({},ENCONTROS.pico,{volta:'pico1.html',semLutas:true});
ENCONTROS.caverna2=Object.assign({},ENCONTROS.caverna,{volta:'caverna2.html',fundo:'caverna',seguros:[[314,528,70],[428,211,130]]});   // camara do Alfa nova: a entrada e o circulo do chefe sao seguros
ENCONTROS.caverna1=Object.assign({},ENCONTROS.caverna,{volta:'caverna1.html',fundo:'caverna',seguros:[[422,530,70],[414,45,60]]});   // a entrada nova da caverna (2026-12-01): as lutas da caverna; a boca e o corredor de cima sao seguros
ENCONTROS.pico2=Object.assign({},ENCONTROS.pico,{volta:'pico2.html',semLutas:true});   // o circulo do Fenrir (2026-11-30): sem lutas, so a prova   // a subida do Pico: sem lutas, como o Pico (so a prova do Fenrir)
ENCONTROS.vale2=Object.assign({},ENCONTROS.vale,{volta:'vale2.html',fundo:'vale_moinho',passos:null,seguros:[[261,544,60],[440,85,60],[221,169,60]]});   // V2: o moinho e a subida (a entrada, o alto do Pico e o plato sao seguros)
ENCONTROS.vale1=Object.assign({},ENCONTROS.vale,{volta:'vale1.html',fundo:'vale_toca',passos:null,seguros:[[433,550,80]]});   // V1 do Vale: as lutas do Vale (lobos); a entrada e segura
ENCONTROS.garganta2=Object.assign({},ENCONTROS.garganta,{volta:'garganta2.html',fundo:'garganta_circulo',seguros:[[35,273,70],[700,40,60],[790,485,80]]});   // trecho 2: a torre e o circulo (o fundo antigo da Garganta tem a torre e os estandartes)   // trecho 3 (santuario): o santuario e lugar seguro; por enquanto so o mapa   // trecho 2 (lago + caverna): so o mapa por enquanto, como o trecho 1
// 2026-11-30 ('o tempo das lutas esta demorando demais e as areas sao curtas: da para passar sem nenhuma luta'): nos trechos
// novos (mapas menores) a luta vem a cada 35 a 70 passos (uns 8 a 16 s andando), e a contagem CONTINUA ao trocar de trecho
for(const r of TRECHOS2)if(ENCONTROS[r]&&!ENCONTROS[r].passos)ENCONTROS[r].passos=[35,70];
const ENC=ENCONTROS[REGIAO]||null;let encDist=0,encPassos=0,transicao=0;const sorteiaLimiar=()=>ENC&&ENC.passos?ENC.passos[0]+Math.floor(Math.random()*(ENC.passos[1]-ENC.passos[0]+1)):110+Math.floor(Math.random()*131);let encAlvo=sorteiaLimiar()+(MAPA2?0:30);
try{const q=JSON.parse(sessionStorage.getItem('jux_enc_passos')||'null');if(q&&MAPA2&&ENC&&Date.now()-q.t<60000){encPassos=q.p;encAlvo=Math.max(q.a,encPassos+8);}}catch(e){}   // vem de outro trecho: continua a contagem
addEventListener('pagehide',()=>{try{if(MAPA2&&ENC)sessionStorage.setItem('jux_enc_passos',JSON.stringify({p:encPassos,a:encAlvo,t:Date.now()}));}catch(e){}});   // o primeiro vem um pouco mais tarde (da tempo de explorar)
const lobosPendentes=()=>REGIAO!=='vila'&&!NOVO2&&!(ENCONTROS[REGIAO]&&ENCONTROS[REGIAO].semLutas)&&typeof estadoMissao==='function'&&estadoMissao('olhos_roxos')==='ativa'&&((JOGO.cap1||{}).lobos||0)<3;
const acolitoLiberado=()=>['vencida','feita'].includes((JOGO.provas||{}).acolito);   // o Acolito so aparece nas lutas aleatorias DEPOIS de vencido no santuario
function sorteiaGrupo(){const gs=lobosPendentes()?[[['lobo'],3],[['lobo','lobo'],3],[['lobo','lobo','goblin'],1]]:ENC.grupos.filter(g=>(acolitoLiberado()||!g[0].includes('acolito'))&&(!g[0].includes('forjado')||!!(JOGO.cap3&&JOGO.cap3.carrocas)));let r=Math.random()*gs.reduce((s,g)=>s+g[1],0);for(const g of gs){r-=g[1];if(r<=0)return g[0];}return gs[0][0];}
function passoEncontro(){if(ENC.semLutas)return;
  if((JOGO.repelente||0)>0){JOGO.repelente--;if(!JOGO.repelente)aviso('O Repelente acabou.','#c8b0ff');return;}
  if(ENC.seguros.some(([x,y,r])=>Math.hypot(hero.x-x,hero.y-y)<r))return;
  // estilo Final Fantasy: contador de passos com limiar sorteado. 1 passo = 16 px (andando ~4,4 passos/s): 110 a 240 passos = uns 25 a 55 s andando (14 a 31 s correndo) sem luta nenhuma
  encPassos++;if(encPassos>=(lobosPendentes()?Math.min(encAlvo,48):encAlvo)){   // missao dos lobos: a luta vem em ~11 s andando e so com lobos
    encAlvo=sorteiaLimiar();encPassos=0;iniciaEncontro();}}   // zera: depois da luta a contagem recomeca (ela continua entre trechos)
// luta especial (prova de um Eco): um unico inimigo fixo; ao ganhar, o index.html marca JOGO.provas[nome]='vencida'
// (demo, 2026-12-05: o robo chegou ao Ignarok no nivel 12, o chefe era nivel 16 para Jux 14) as lutas do ataque e o Ignarok descem
// ate 2 niveis para quem chega fraco (nunca mais fortes que o original): nivel do Jux + 2 (Sombras: + 1)
function nvProva(nome){const P=PROVAS[nome];if(!P)return 1;const L=JOGO.nivel||1;
  if(nome==='ignarok')return Math.max(P.nv-2,Math.min(P.nv,L+2));if(/^atq_/.test(nome))return Math.max(P.nv-2,Math.min(P.nv,L+1));if(/^chefe_/.test(nome))return Math.max(P.nv,L-3);return P.nv;}
const PROVAS={fenrir:{tipos:['fenrir_prova'],nv:12},skoll:{tipos:['skoll'],nv:9},acolito:{tipos:['acolito'],nv:8},
  // Cap. 2, Parte B (FICHA_CAP2_ATAQUE.md): as 3 lutas da vila em ataque (nivel fixo, como as outras provas). Calibrado 2026-11-20 com
  // luta automatica (Jux nv 13 + Bino nv 12, equipamento da forja): menor HP na luta entre ~33% e 60%
  // Ignarok calibrado 2026-11-20 (luta automatica, Jux nv14 + Bino nv13 com equipamento de aco): vence com o Jux a 19% e o Bino caido (padrao do Fenrir: 16%) // 2026-11-21 ('extremamente forte, diminuir um pouquinho'): hp 6->5.5, forca 1.5->1.4; depois ('ainda muito forte') hp 5, forca 1.3
  // 2026-11-20 (usuario: 'muito facil'): mais vida e forca
  ignarok:{tipos:['ignarok_chefe'],nv:16,chefe:{nome:'Ignarok',hp:5,forca:1.3,exp:6}},
  atq_1:{tipos:['sombra_oskar','acolito','acolito'],nv:13,chefe:{nome:'Sombra do Oskar',hp:4.5,forca:1.65,exp:2}},
  atq_2:{tipos:['sombra_borin','acolito'],nv:13,chefe:{nome:'Sombra do Borin',hp:4,forca:1.7,exp:2}},
  atq_3:{tipos:['sombra_ingrid','acolito','acolito'],nv:14,chefe:{nome:'Sombra da Ingrid',hp:4.5,forca:1.7,exp:2.2}}};
// a folha da Sombra do Borin ainda nao chegou como arquivo (ref/inimigos/sombra_borin.png): ate la a luta 2 espera
const BORIN_FOLHA=true;   // lutas fixas: o nivel NAO acompanha o heroi
// (2026-12-07, 'as caçadas e os mini-chefes estão muito fáceis... aumentando pouca coisa já fica legal'): +20% de vida e +10% de força
// em todos os mini-chefes e caçadas, e quem chega com nível alto encontra o chefe no máximo 3 níveis abaixo dele (nvProva)
for(const c of MINICHEFES)PROVAS['chefe_'+c.id]={tipos:c.tipos||[c.tipo],nv:c.nv,chefe:{nome:c.nome,hp:+(c.hp*1.2).toFixed(2),forca:+(c.forca*1.1).toFixed(3),exp:c.exp},extra:c.fundo||c.musica?{fundo:c.fundo,musica:c.musica}:null};
// lago grande (trecho 2): a luta do Bolotao e no fundo do lago congelado (assets/batalha/fundo_lago_gelo.jpg)
if(REGIAO==='vale1'&&PROVAS.chefe_presa)PROVAS.chefe_presa.extra=Object.assign({},PROVAS.chefe_presa.extra||{},{fundo:'vale_toca'});   // a Presa-Antiga luta na frente da toca
if(REGIAO==='garganta1'&&PROVAS.chefe_capitao)PROVAS.chefe_capitao.extra=Object.assign({},PROVAS.chefe_capitao.extra||{},{fundo:'garganta_acamp'});   // o Capitao no trecho 1 novo luta no fundo da Garganta
if(REGIAO==='trilha2'&&PROVAS.chefe_bolotao)PROVAS.chefe_bolotao.extra=Object.assign({},PROVAS.chefe_bolotao.extra||{},{fundo:'lago_gelo'});
// o Bino anda com o Jux nas trilhas do mundo novo (2026-11-29, "bota o Bino junto na equipe"): se ainda nao estava no time, entra
if((REGIAO==='trilha1'||REGIAO==='trilha2'||REGIAO==='trilha3')&&typeof JOGO==='object'&&!(JOGO.bino&&JOGO.bino.ativo&&JOGO.bino.entrou2)){JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,entrou2:true,nivel:Math.max(JOGO.nivel||1,(JOGO.bino||{}).nivel||1)});if(typeof salvaJogo==='function')salvaJogo();}
// lutas fixas da trilha das cinzas (cinzas.js): os Forjados depois da cutscene das carrocas
PROVAS.forjados={tipos:['forjado','forjado'],nv:18,extra:{fundo:'cinzas'}};
// luta da vila em ataque (as folhas das Sombras ainda estao chegando: por enquanto so avisa e nao conta)
function atqLuta(id){if(id==='atq_2'&&!BORIN_FOLHA){aviso('Esta luta chega quando a folha da Sombra do Borin estiver pronta.','#ffe27a');return;}
  try{sessionStorage.setItem('jux_atq_luta',id);}catch(e){}iniciaProva(id);}
// CURA ANTES DA LUTA (ficha aprovada 2026-11-21: 'sair de uma luta mal e entrar noutra quase morto'): antes de uma luta da
// historia, se o Jux ou o Bino estiver abaixo de 70% (ou caido), pergunta: curar com pocoes / abrir a bolsa / lutar assim
function grupoFerido(){if(typeof grupoMenu!=='function'||typeof vidaAtual!=='function')return [];return grupoMenu().map(q=>[q,vidaAtual(q)]).filter(([q,v])=>v.hp<=0||v.hp<v.max*.7);}
function iniciaProva(nome,semPerguntar){if(transicao)return;
  if(!semPerguntar&&typeof UI==='object'&&grupoFerido().length){const linhas=grupoMenu().map(q=>{const v=vidaAtual(q);return NOME_GRUPO[q]+': '+(v.hp<=0?'CAÍDO':v.hp+' / '+v.max+' HP');});
    hero.alvo=null;hero.pontoAlvo=null;for(const k in teclas)teclas[k]=false;
    UI.escolha={id:'cura_luta',prova:nome,titulo:['Vocês estão feridos.','Curar antes de lutar?',...linhas],ops:['Curar com poções','Abrir a bolsa','Lutar assim'],sel:0};som(SOM.ui_vez,.5);return;}transicao=.001;hero.alvo=null;hero.pontoAlvo=null;for(const k in teclas)teclas[k]=false;
  som(SOM.whoosh,.8);if(MUS)MUS.pause();
  try{localStorage.setItem('jux_encontro',JSON.stringify({regiao:REGIAO,tipos:PROVAS[nome].tipos,nv:nvProva(nome),volta:REGIAO+'.html'+((window.__semSalvar||window.__modoTeste)&&['#ataque','#altar','#invasao'].includes(location.hash.split('?')[0])?location.hash.split('?')[0]:'')+(window.__semSalvar&&NOVO2&&/[?&]ataque/.test(location.search)?'?ataque':'')+(window.__lutaTeste?'&venceu='+nome:''),prova:nome,chefe:PROVAS[nome].chefe||null,...(window.__lutaTeste?{teste:{nivel:nome==='ignarok'?16:13}}:{}),...(PROVAS[nome].extra||{})}));}catch(e){}
  salvaVila();setTimeout(()=>{paraAudio();location.href=jp('batalha.html');},700);}
// lutas da trilha tambem perguntam se quer curar antes (2026-11-29, "antes de comecar uma luta tem que aparecer se eu quero me curar")
function perguntaCura(prova){if(typeof UI!=='object'||!grupoFerido().length)return false;const linhas=grupoMenu().map(q=>{const v=vidaAtual(q);return NOME_GRUPO[q]+': '+(v.hp<=0?'CAÍDO':v.hp+' / '+v.max+' HP');});
  hero.alvo=null;hero.pontoAlvo=null;for(const k in teclas)teclas[k]=false;if(hero.gv){hero.gv.x=hero.gv.y=0;}
  UI.escolha={id:'cura_luta',prova,titulo:[prova==='__enc'?'Inimigos à frente!':'Vocês estão feridos.','Curar antes de lutar?',...linhas],ops:['Curar com poções','Abrir a bolsa','Lutar assim'],sel:0};som(SOM.ui_vez,.5);return true;}
function lutaDe(n,sem){if(n==='__enc')iniciaEncontro(sem);else iniciaProva(n,sem);}
function iniciaEncontro(semPerguntar){if(transicao)return;if(!semPerguntar&&perguntaCura('__enc'))return;transicao=.001;hero.alvo=null;hero.pontoAlvo=null;UI.menu=false;UI.loja=null;UI.escolha=null;for(const k in teclas)teclas[k]=false;
  som(SOM.whoosh,.8);if(MUS)MUS.pause();
  const [a,b]=ENC.nv,nv=Math.max(1,Math.round(a+Math.random()*(b-a)));
  const tipos=sorteiaGrupo(),elite=tipos.includes('lobo')&&Math.random()<(ENC.alfa||.08);   // 8%: um LOBO ALFA (mais forte, paga 3x EXP e gil)
  try{localStorage.setItem('jux_encontro',JSON.stringify({regiao:REGIAO,tipos,nv:elite?nv+1:nv,volta:ENC.volta,elite,fundo:ENC.fundo}));}catch(e){}   // fundo: o fundo de luta do trecho (lago, santuario)
  salvaVila();setTimeout(()=>{paraAudio();location.href=jp('batalha.html');},700);}
// tela quebrando em cacos de gelo antes da luta
// "NAQUELA NOITE..." (ligacao do Capitulo 2): a tela escurece, aparece o texto, o mapa vira o da festa e a tela clareia na praca
let noiteFade=null;
function anoitecer(){if(noiteFade)return;noiteFade={t:0,virou:false};
  // 5A-5 (2026-12-02): nos BAIRROS o anoitecer so vira a fase (o Jux fica onde esta, sem a festa da vila antiga); as versoes de NOITE
  // dos bairros vem na 5B (imagens novas)
  if(NOVO2){noiteFade.vira=()=>{JOGO.cap2.fase='noite';SEG.cena=false;SEG.vaiPara=null;SEG.oculto=false;salvaJogo();};noiteFade.fim=()=>abreFala('fest_chega',()=>rondaComeca());}if(JOGO.cap2&&!JOGO.cap2.premio){JOGO.cap2.premio=true;daItem('pao_mel',1);JOGO.gil=(JOGO.gil||0)+100;aviso('A Vovó agradece: Pão de Mel e 100 gil','#ffe27a');}hero.alvo=null;hero.pontoAlvo=null;}
function noiteFadePasso(dt){const N=noiteFade;if(!N)return;N.t+=dt/(N.k||1);for(const k in teclas)teclas[k]=false;hero.alvo=null;
  if(!N.virou&&N.t>=1.4&&N.vira){N.virou=true;N.vira();}
  if(N.fica&&N.fim&&N.t>=3.9){const f=N.fim;N.fim=null;f();return;}   // 5E-2: a tela fica PRETA e a pagina troca por baixo (sem mostrar o mapa velho)
  if(N.fica)return;
  if(N.fim&&N.t>=4.6){const f=N.fim;noiteFade=null;setTimeout(f,300);return;}
  if(!N.virou&&N.t>=1.4){N.virou=true;SEG.cena=false;SEG.vaiPara=null;SEG.oculto=false;JOGO.cap2.fase='noite';salvaJogo();aplicaFestival();festaPoe();hero.x=722;hero.y=716;hero.olha='cima';}
  if(N.t>=4.6){noiteFade=null;setTimeout(()=>abreFala('fest_chega'),300);}}
function desenhaNoiteFade(){const N=noiteFade;if(!N)return;const a=N.fica&&N.t>=1.4?1:N.t<1.4?N.t/1.4:N.t<3.4?1:Math.max(0,1-(N.t-3.4)/1.2);
  ctx.save();TELA_BASE(ctx);ctx.fillStyle='rgba(2,4,14,'+a+')';ctx.fillRect(0,0,W,H);
  if(!N.semTexto&&N.t>1.6&&N.t<3.6){const b=Math.min(1,(N.t-1.6)/.5,(3.6-N.t)/.5);ctx.globalAlpha=b;texto(N.txt||'Naquela noite…',W/2,H/2,N.txt2?26:30,'#ffe9b8','center');if(N.txt2)texto(N.txt2,W/2,H/2+40,18,'#c8d8f0','center');}
  ctx.restore();}
function desenhaTransicao(){desenhaNoiteFade();if(!transicao)return;transicao=Math.min(1,transicao+.022);const p=transicao;
  ctx.save();TELA_BASE(ctx);
  for(let i=0;i<14;i++){const ang=i/14*6.283+p*2,rr=p*700;ctx.fillStyle=i%2?`rgba(191,244,255,${.55*p})`:`rgba(10,24,60,${.9*p})`;
    ctx.beginPath();ctx.moveTo(W/2,H/2);ctx.lineTo(W/2+Math.cos(ang)*rr,H/2+Math.sin(ang)*rr);ctx.lineTo(W/2+Math.cos(ang+.45)*rr,H/2+Math.sin(ang+.45)*rr);ctx.fill();}
  if(p>.5){ctx.fillStyle=`rgba(3,5,12,${(p-.5)*2})`;ctx.fillRect(0,0,W,H);}
  if(p<.35){ctx.fillStyle=`rgba(255,255,255,${(.35-p)*2})`;ctx.fillRect(0,0,W,H);}
  ctx.restore();}
const SAIDAS={vila:{fwd:[722,738,'Trilha']},trilha:{back:[722,70,'Vila'],fwd:[1408,515,'Garganta']},garganta:{back:[95,610,'Trilha'],fwd:[1212,300,'Vale']},vale:{back:[735,1050,'Garganta'],fwd:[740,215,'Pico']},pico:{back:[650,1062,'Vale']},caverna:{back:[712,1060,'Garganta']}};
function paraAudio(){try{if(MUS&&!MUS.paused)sessionStorage.setItem('jux_mus_pos',JSON.stringify({n:MUSICAS[musI][1],p:MUS.currentTime,t:Date.now()}));}catch(e){}try{if(MUS&&meuMus()){if(window.__trocaArea&&SOM_M&&!MUS.paused)SOM_M.solta('mus');else MUS.pause();}VENTO.pause();for(const v of Object.values(VOZES))v.pause();if(musAtual)musAtual.pause();}catch(e){}}   // troca de area na moldura: a musica fica tocando para a proxima area
addEventListener('pagehide',paraAudio);
// aba escondida = sem som: se uma pagina velha do jogo ficou aberta em outra aba/janela (vila enquanto voce joga a trilha), ela nao toca por cima da atual.
// Funciona mesmo quando o navegador isola as paginas (sem localStorage/BroadcastChannel compartilhado). Ao voltar para a aba, retoma so o que estava tocando.
{let tocavam=[];document.addEventListener('visibilitychange',()=>{
  if(document.hidden){tocavam=[MUS,VENTO,musAtual,...Object.values(VOZES)].filter(a=>a&&!a.paused);paraAudio();try{if(AC&&AC.state==='running')AC.suspend();}catch(e){}}
  else if(!window.__morta){try{if(AC&&AC.state==='suspended')AC.resume();}catch(e){}for(const a of tocavam)a.play().catch(()=>{});tocavam=[];}});}
// adianta o download dos bairros vizinhos (o mapa de cada um e um arquivo grande): 4 s depois de entrar, baixa em segundo
// plano os _dados.js das saidas, e a proxima troca ja abre do cache
if(MAPA2&&V.saidas)setTimeout(()=>{const vistos=new Set();for(const sd of V.saidas){const pg=(sd.pagina||'').split('?')[0];if(!pg||vistos.has(pg))continue;vistos.add(pg);
  fetch(pg).then(r=>r.text()).then(h=>{const m=h.match(/src="([a-z0-9_]+_dados\.js[^"]*)"/i);if(m)fetch(m[1]).catch(()=>{});}).catch(()=>{});}},4000);
// ---------- COMECO NOS BAIRROS (P7 parte 1, 2026-11-28): onde o Jux aparece ao abrir um bairro, e o NOVO JOGO no mundo novo.
// ?novojogo: apaga o save e abre o Chiqueiro do zero (abertura -> acorda na lama ao lado do Sir Bacon, sem espada).
// Veio de outro bairro: a entrada dele. Carregou um save neste bairro: onde parou. Jogo novo no Chiqueiro: V.acorda. Senao: V.inicio.
// A espada vem do save (?semespada / ?comespada forcam, para testar).
const ACORDA2={chiqueiro:[628,182]};   // dentro do chiqueiro, na lama, ao lado do Sir Bacon (perto do inicio dele, 665,188)
function mundo2Inicio(){if(!MAPA2)return;const q=location.search;try{const bv=document.getElementById('voltar');if(bv)bv.remove();}catch(e){}   // o botao 'Voltar ao jogo' levava para o jogo antigo
  
  if(/[?&]novojogo/.test(q)){novoJogo();window.__semSalvar=true;location.replace('chiqueiro.html?t='+Date.now());return;}
  // TESTE DOS PREPARATIVOS (5A, 2026-12-02): ?preparo -> fase 'preparo' do Cap. 2, com espada, sem salvar (o save de verdade nao muda)
  {let tp=null;try{tp=sessionStorage.getItem('jux_teste_prep');}catch(e){}   // o teste continua ao trocar de bairro (guardado so nesta aba)
  // 5E-2 (2026-12-04): <bairro>.html?manha = a manha seguinte (o Halvard ja morreu), sem salvar; os links entre bairros levam o ?manha
  if(/[?&]manha/.test(q)){window.__semSalvar=true;window.__testeManha=true;JOGO.vila=JOGO.vila||{};JOGO.vila.abertura=true;JOGO.vila.espada=true;
    JOGO.cap2={fase:'manha',e:{},brinde:true,ignVisto:true,ignVenceu:true,halvardMorreu:true,preco:true,lutas:{atq_1:true,atq_2:true,atq_3:true}};JOGO.provas=Object.assign(JOGO.provas||{},{ignarok:'feita'});abVista=true;comecou=true;
    if(typeof MISSOES==='object'&&typeof estMissoes==='function')for(const k in MISSOES)estMissoes()[k]={st:'feita'};   // o Capitulo 1 inteiro ja foi feito
    if(/[?&]chega/.test(q)&&REGIAO==='praca')setTimeout(()=>abreFala('manha2_chega'),1500);}
  if(/[?&]ataque/.test(q)){window.__semSalvar=true;JOGO.vila=JOGO.vila||{};JOGO.vila.abertura=true;JOGO.vila.espada=true;JOGO.cap2={fase:'ataque',brinde:true,lutas:{}};try{Object.assign(JOGO.cap2.lutas,JSON.parse(sessionStorage.getItem('jux_atq_teste')||'{}'));}catch(e){}abVista=true;comecou=true;   // 5C: teste da vila em ataque (sem salvar)
  // 5D: voltou do teste do Ignarok vencendo (a luta de teste nao salva): conta como vencida e toca a cena do preco
  if(/[?&]venceu=ignarok/.test(q)){JOGO.cap2.lutas={atq_1:true,atq_2:true,atq_3:true};JOGO.cap2.ignVisto=true;JOGO.cap2.ignVenceu=false;JOGO.provas=JOGO.provas||{};JOGO.provas.ignarok='vencida';}
  // 5D (2026-12-04): altar.html?ataque&ignarok = as 3 lutas feitas e o Ignarok de novo (a cena e a luta), sem salvar
  if(/[?&]ignarok/.test(q)&&REGIAO==='altar'){JOGO.cap2.lutas={atq_1:true,atq_2:true,atq_3:true};JOGO.cap2.ignVisto=false;JOGO.cap2.ignVenceu=false;JOGO.provas=JOGO.provas||{};delete JOGO.provas.ignarok;
    try{sessionStorage.setItem('jux_atq_teste',JSON.stringify(JOGO.cap2.lutas));}catch(e){}window.__lutaTeste=true;
    setTimeout(function vai(){if(typeof altarIgnarok!=='function'||transicao||!comecou){setTimeout(vai,300);return;}if(fala)fala=null;hero.x=ATQ_IGN[0]-20;hero.y=ATQ_IGN[1]+40;hero.olha='cima';},1200);}
  // 5C-6 (2026-12-04): o teste volta da luta com &venceu=atq_N (a luta de teste nao salva): conta como vencida e toca a volta do morador
  {const v=q.match(/[?&]venceu=(atq_\d)/);if(v){JOGO.cap2.lutas[v[1]]=true;try{const L=JSON.parse(sessionStorage.getItem('jux_atq_teste')||'{}');L[v[1]]=true;sessionStorage.setItem('jux_atq_teste',JSON.stringify(L));}catch(e){}
    const l=ATQ_LUTAS.find(x=>x.id===v[1]);if(l&&l.reg===REGIAO)setTimeout(function vai(){if(typeof atqVoltaComeca!=='function'||transicao){setTimeout(vai,300);return;}if(fala)fala=null;hero.x=l.x+70;hero.y=l.y+12;hero.olha='esquerda';
      atqVoltaComeca(l,()=>aviso('O ataque: '+atqFeitas()+'/3','#ff9ae8'));},1200);}}
  // 5C-5 (2026-12-04, 'preciso de um link que eu consiga testar a luta'): ?ataque&luta=1|2|3 abre direto a luta (1 praca, 2 forja, 3 casas), mesmo ja vencida no save
  {const m=q.match(/[?&]luta=(\d)/),n=m?+m[1]:0,reg=['praca','forja','casas'][n-1];
    if(reg&&/[?&]ataque/.test(q)){window.__lutaTeste=true;JOGO.provas=JOGO.provas||{};const L={};for(let i=1;i<=3;i++){delete JOGO.provas['atq_'+i];if(i<n)L['atq_'+i]=true;}JOGO.cap2.lutas=L;
      try{sessionStorage.setItem('jux_atq_teste',JSON.stringify(L));localStorage.removeItem('jux_volta_luta');}catch(e){}
      if(REGIAO!==reg)location.replace(reg+'.html?ataque&luta='+n);
      else setTimeout(function vai(){if(typeof iniciaProva==='function'&&!transicao&&!fala)iniciaProva('atq_'+n,true);else{if(fala)fala=null;setTimeout(vai,300);}},1500);}}}
  else if(/[?&](preparo|noite|ronda)/.test(q)||tp){window.__semSalvar=true;window.__testePrep=true;JOGO.vila=JOGO.vila||{};JOGO.vila.abertura=true;JOGO.vila.espada=true;
    JOGO.cap2=(tp&&!/[?&](preparo|noite|ronda)/.test(q))?JSON.parse(tp):/[?&]ronda/.test(q)?Object.assign({fase:'noite',tarefas:{borin:true,pao:true,lenha:true},ronda:Object.assign({on:true,vovoSaiu:true,vovoChegou:true},/[?&]pote/.test(q)?{frutas:true,ensopado:true}:{},/[?&]tudo/.test(q)?{frutas:true,ensopado:true,caneca:true,laco:true,guarda:true,lanterna:true,danca:true}:{})},/[?&]pote/.test(q)?{pote:true}:{}):/[?&]noite/.test(q)?{fase:'noite',tarefas:{borin:true,pao:true,lenha:true}}:{fase:'preparo'};abVista=true;comecou=true;}}   // ?noite: a noite do festival (5B); ?ronda: a noite ja com a ronda comecada (a Vovo na praca)
  let c=null;try{c=sessionStorage.getItem('chega2');sessionStorage.removeItem('chega2');}catch(e){}
  const J=JOGO,novo=!(J.vila&&J.vila.abertura),P=J[REGIAO];let p;
  if(c&&V.chegadas&&!V.chegadas[c]&&V.chegadas[c.replace(/\d+$/,'')])c=c.replace(/\d+$/,'');   // pico1 -> pico, caverna1 -> caverna, garganta1 -> garganta
  if(c&&V.chegadas&&V.chegadas[c])p=V.chegadas[c];
  // (2026-12-06, 'quando volta aparece em lugares estranhos e daqui a pouco carrega outro mapa') o mapa de onde veio nao esta
  // na lista de chegadas (nome diferente): nasce ao lado da SAIDA que leva de volta para ele, um passo para dentro do mapa
  else if(c&&V.saidas&&V.saidas.some(sd=>(sd.pagina||'').split('.')[0]===c||sd.id===c)){const sd=V.saidas.find(q=>(q.pagina||'').split('.')[0]===c||q.id===c);p=chegadaDaSaida(sd);}
  else if(P&&P.x&&J.local===REGIAO)p=[P.x,P.y];
  else if(novo&&ACORDA2[REGIAO])p=ACORDA2[REGIAO];
  else p=V.inicio;
  if((c==='manha'||/[?&]chega/.test(q))&&V.memorial_manha)p=[V.memorial_manha[0],V.memorial_manha[1]+14];   // 5E-2: acorda na frente da pedra do Halvard
  hero.x=p[0];hero.y=p[1];cam.x=hero.x;cam.y=hero.y;hero.alvo=null;SEG.cena=false;SEG.ativo=false;
  if(c==='manha'&&REGIAO==='praca'){hero.olha='cima';noiteFade={t:2.6,virou:true,k:1.3,semTexto:true,fim:()=>abreFala('manha2_chega')};}   // chega no escuro e a praca aparece devagar
  window.__espada2=/semespada/.test(q)?false:/comespada/.test(q)?true:!!(J.vila&&J.vila.espada);hero.espada=window.__espada2;
  window.__chegou2=!!c;window.__novo2=novo;J.mundo2=true;
  // PARTE 4 (2026-11-28): o portao grande do bairro do Portao leva a trilha; quem volta da trilha aparece na frente dele
  if(REGIAO==='portao'){V.pontos.push({id:'portao',x:428,y:250,r:30,pri:20});V.chegadas=V.chegadas||{};V.chegadas.trilha=[428,236];
    if(c==='trilha'||c==='trilha1'){hero.x=428;hero.y=236;cam.x=hero.x;cam.y=hero.y;}}
  // 2026-11-28 ('o Bino ja ta no time e eu nem peguei a missao'): save vindo da vila antiga. No mundo novo o Bino so entra no time na missao Olhos Roxos
  const om=((J.missoes||{}).olhos_roxos||{}).st;
  if(J.bino&&J.bino.ativo&&om!=='feita'&&!(J.bino.entrou2)){J.bino.ativo=false;if(Array.isArray(J.formacao))J.formacao=J.formacao.map(q=>q==='bino'?null:q);}}
let saindo2=0;   // mundo novo: a tela escurece aos poucos antes de trocar de bairro (2026-11-28, 'o load entre bairros ta esquisito')
// um ponto livre logo para DENTRO do mapa a partir de uma saida (fora do circulo dela)
function chegadaDaSaida(sd){const cx=V.w/2,cy=V.h/2;let dx=cx-sd.x,dy=cy-sd.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  for(let k=sd.r+14;k<sd.r+160;k+=6){const x=sd.x+dx*k,y=sd.y+dy*k;if(livre(x,y))return [x,y];}return V.inicio;}
// a SAIDA so funciona depois que o Jux ficou fora de todas as saidas uma vez (quem chega em cima de uma nao volta sozinho)
let saidaArmada=false;
function confereSaidaArmada(){if(saidaArmada||!V.saidas)return;if(!V.saidas.some(sd=>Math.hypot(sd.x-hero.x,sd.y-hero.y)<sd.r+3))saidaArmada=true;}
function vaiPara(pagina){if(MAPA2&&/^trilha\.html/.test(pagina))JOGO.trilha=null;salvaVila();window.__trocaArea=true;   // (2026-12-07) na moldura a musica nao para e a nevoa cobre a troca (moldura_som.js)
  if(MAPA2){saindo2=performance.now();setTimeout(()=>{paraAudio();if(SOM_M)SOM_M.cobre();location.href=jp(pagina);},460);return;}paraAudio();if(SOM_M)SOM_M.cobre();setTimeout(()=>{location.href=jp(pagina);},250);}
// TRANSICAO COM NEVOA DE NEVE (2026-12-06): ao sair do bairro, uma nevoa azulada com a neve (folhas ref/luz/neve_camadas.png) passa rapido
// e cobre a tela; a tela de carregamento da proxima area e a mesma nevoa (carrega.js), e o mapa novo aparece de dentro dela
function desenhaSaindo2(){if(!saindo2)return;const k=Math.min(1,(performance.now()-saindo2)/400),tt=performance.now()/1000,Wc=ctx.canvas.width,Hc=ctx.canvas.height;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=k*.96;ctx.fillStyle='#16233a';ctx.fillRect(0,0,Wc,Hc);
  if(typeof NEVE_IMG==='object'&&NEVE_IMG[2]&&NEVE_IMG[2].complete){for(const [im,tam,v,al] of [[NEVE_IMG[0],Hc*.55,700,.75],[NEVE_IMG[1],Hc*.8,1200,.5]]){
    const ox=((-v*.55*tt)%tam+tam)%tam-tam,oy=((v*tt)%tam+tam)%tam-tam;ctx.globalAlpha=k*al;for(let x=ox;x<Wc;x+=tam)for(let y=oy;y<Hc;y+=tam)ctx.drawImage(im,x,y,tam,tam);}}
  ctx.restore();}
/* ---------- entrada */
/* ---------- ABERTURA: como o Jux foi parar em Elyria (8 cenas em assets/cine_intro, prompts em PROMPTS_CINE_INTRO.md).
   Toca na primeira visita (ou pelo botao "Abertura"). Cada cena: camera que anda/aproxima, legendas digitando,
   sons e efeitos; troca com fusao. Clique/toque/ESPACO = proxima cena, ENTER/ESC = pular tudo. */
let CENAS=[
  {mus:'piano',cam:[.42,.46,1.0, .38,.42,1.12],dur:9,fx:'neve',voz:[.5,1],falas:[[.5,'Narrador','Todo herói começa em algum lugar.'],[4,'Narrador','O Jux começou num sofá, às três da manhã.']],sons:[]},
  {mus:'piano',cam:[.5,.5,1.12, .52,.48,1.0],dur:5.8,fx:'geada',voz:[.5,2],falas:[[.5,'Narrador','Naquela noite, o jogo resolveu jogar de volta.']],sons:[[.3,'gelo'],[3.2,'quebra']]},
  {mus:'piano',cam:[.42,.42,1.18, .44,.4,1.05],dur:7.5,fx:'neve',voz:[.4,3],voz2:[3.7,8],falas:[[.4,'???','Finalmente… você.',1],[3.7,'Jux','…Isso não estava no tutorial.']],sons:[[.2,'brilho']]},
  {mus:'piano',cam:[.5,.5,1.0, .62,.5,1.22],dur:7.2,fx:'vortice',voz:[.5,4],falas:[[.5,'Jux','Tá. Eu aceito a missão. Mas o café vai junto.']],sons:[[.2,'carga'],[5.4,'whoosh']],treme:[4.8,7.2]},
  {mus:'epico',cam:[.3,.55,1.25, .62,.45,1.0],dur:8.8,fx:'neve',voz:[.5,5],falas:[[.5,'Narrador','Elyria. Sete cristais, um mundo em equilíbrio…'],[5.5,'Narrador','…e uma visita inesperada.']],sons:[[.2,'whoosh2']]},
  {mus:'sombrio',cam:[.6,.4,1.2, .5,.5,1.02],dur:6.2,fx:'escuro',voz:[.6,6],falas:[[.6,'Voz encapuzada','Uma estrela sem sombra caiu no norte.',2],[3.7,'Voz encapuzada','Encontrem-na.',2]],sons:[]},
  {mus:'vila',cam:[.5,.5,1.25, .5,.52,1.05],dur:3.8,fx:'impacto',falas:[],sons:[[.15,'impacto'],[.3,'oinc']],treme:[.1,1.1],flash:.12},
  {mus:'vila',cam:[.48,.5,1.05, .5,.48,1.2],dur:10,fx:'neve',voz:[2,7],falas:[[.7,'Sir Bacon','Oinc.'],[2,'Jux','Respawn no chiqueiro. Começo humilde.'],[6.8,'Jux','Vou gostar dessa história.']],sons:[[.7,'oinc']]},
];
const VOZES={};for(let k=1;k<=8;k++)VOZES[k]=arqV('assets/cine_intro/voz_'+k);
// filmes: fora a abertura na vila, as imagens so baixam DEPOIS da tela de carregamento (nao seguram a entrada no mapa); tocaFilme espera chegarem
// (2026-12-06) as imagens das cutscenes tambem so baixam quando a cutscene vai tocar (tocaFilme espera elas ficarem prontas)
function imgsFilme(urls){return urls.map(u=>{const im=new Image();im._src=u;return im;});}
function aqueceImgs(imgs){for(const im of imgs||[])if(im&&im._src&&!im.src)im.src=im._src;}
const cenaIntroArq=i=>'assets/cine_intro/cena_'+(i+1)+(NOVO2&&i===7?'_laco':'')+'.jpg';   // mundo novo: a cena 8 com o Sir Bacon de laco azul (igual ao mapa)
let CENA_IMG=(REGIAO==='vila'||NOVO2)&&!(JOGO.vila&&JOGO.vila.abertura)?CENAS.map((c,i)=>{const im=new Image();im.src=cenaIntroArq(i);return im;}):imgsFilme(CENAS.map((c,i)=>cenaIntroArq(i)));
const CENAS_INTRO=CENAS,IMG_INTRO=CENA_IMG;
/* ---------- CINEMATICA DA ESPADA (assets/cine_espada, prompts em PROMPTS_CINE_ESPADA.md): toca ao chegar no altar sem a espada */
const CENAS_ESPADA=[
  {mus:'lenda',cam:[.5,.55,1.0, .62,.4,1.15],dur:16.5,fx:'neve',vozes:[[.5,'e1a'],[10.4,'e1b']],falas:[[.5,'Narrador','Mil anos. Reis, cavaleiros e heróis subiram esta escada.'],[5.2,'Narrador','Nenhum desceu com a espada.'],[10.4,'Vovó Hilda','Vamos ver o que o forasteiro sem sombra tem a dizer.']],sons:[]},
  {mus:'lenda',cam:[.5,.6,1.0, .55,.35,1.2],dur:4.6,fx:'geada',vozes:[[1.5,'e2']],falas:[[1.5,'Jux','…Então é você.']],sons:[[.3,'brilho']]},
  {mus:'lenda',cam:[.55,.4,1.15, .5,.5,1.0],dur:8.2,fx:'neve',vozes:[[.4,'e3a'],[4.8,'e3b']],falas:[[.4,'Borin','VINTE ANOS! Vinte anos puxando essa coisa!'],[4.8,'Jux','Talvez o problema seja exatamente esse.']],sons:[],treme:[.2,3]},
  {mus:'lenda',cam:[.35,.45,1.2, .4,.5,1.05],dur:5.8,fx:'neve',vozes:[[.8,'e4']],falas:[[.8,'Jux','Não é um teste de força.'],[2.7,'Jux','…É uma pergunta.']],sons:[]},
  {mus:'lenda',cam:[.5,.5,1.0, .58,.42,1.18],dur:7.5,fx:'geada',vozes:[[.6,'e5']],falas:[[.6,'Jux','Eu não vim te tirar daí.'],[3.3,'Jux','Vim te perguntar se quer lutar comigo.']],sons:[[.2,'carga']]},
  {mus:'heroi',cam:[.6,.5,1.2, .5,.45,1.0],dur:6.4,fx:'vortice',vozes:[[1.2,'e6']],falas:[[1.2,'Aurora','Mil anos… esperando alguém que perguntasse.',1]],sons:[[.1,'quebra'],[.4,'impacto']],treme:[.1,2.2],flash:.08},
  {mus:'heroi',cam:[.45,.45,1.15, .55,.5,1.0],dur:11.4,fx:'geada',vozes:[[.6,'e7a'],[7.4,'e7b']],falas:[[.6,'Aurora','Eu sou Aurora Gélida.',1],[3.6,'Aurora','E a resposta é sim, Portador.',1],[7.4,'Jux','Prazer, Aurora. Hora de trabalhar.']],sons:[[.2,'whoosh'],[.9,'gelo']]},
  // CENA DOS OLHOS (CINE_OLHOS.md): o vinculo com a Aurora deixa a marca do gelo nos olhos do Jux. Imagem propria (img); vozes assets/cine_espada/voz_olhos_*.
  {img:'assets/cine_espada/cena_olhos.jpg',mus:'heroi',cam:[.5,.5,1.0, .5,.46,1.14],dur:26,fx:'geada',vozes:[[.6,'o1'],[5.7,'o2'],[8.9,'o3'],[15.8,'o4'],[17.3,'o5'],[21.3,'o6']],falas:[[.6,'Aurora','O vínculo deixa uma marca, Portador. Olhe.',1],[5.7,'Jux','…Meus olhos eram castanhos.'],[8.9,'Aurora','Eram. Agora você enxerga como eu: através do gelo.',1],[15.8,'Jux','Dá pra devolver?'],[17.3,'Aurora','Quando a espada deixar de te escolher.',1],[21.3,'Jux','Então ficam. Combinam com o casaco.']],sons:[[.3,'brilho'],[1.6,'gelo'],[1.7,'whoosh']],treme:[1.5,2.7],flash:.1},
  {mus:'heroi',cam:[.5,.6,1.0, .5,.35,1.15],dur:9,fx:'neve',vozes:[[1,'e8a'],[4.8,'e8b']],falas:[[1,'Borin','Eu… eu não tô chorando! É neve no olho!'],[4.8,'Jux','Muito bem, Elyria. Vamos começar o jogo.']],sons:[[.2,'brilho']]},
];
for(const k of ['1a','1b','2','3a','3b','4','5','6','7a','7b','8a','8b'])VOZES['e'+k]=arqV('assets/cine_espada/voz_'+k);
for(let k=1;k<=6;k++)VOZES['o'+k]=arqV('assets/cine_espada/voz_olhos_'+k+['_aurora','_jux','_aurora','_jux','_aurora','_jux'][k-1]);
let _nEsp=0;const IMG_ESPADA=imgsFilme(CENAS_ESPADA.map(c=>c.img||'assets/cine_espada/cena_'+(++_nEsp)+'.jpg'));
// CUTSCENE DE ENTRADA DO BINO (CINE_ENTRADA_BINO.md): ele ouve a Vovo e o Jux, conta de onde veio (2 flashbacks) e entra no time. Vozes em japones gravadas pelo Jux (assets/cine_bino_entrada/voz_*).
// CUTSCENE DE ENTRADA DO SKOLL (CINE_SKOLL.md): toca ao escolher "Entrar" na Camara do Alfa; no fim comeca a luta
const CENAS_SKOLL=[
  {mus:'sombrio',cam:[.5,.62,1.0, .5,.5,1.12],dur:7,fx:'escuro',vozes:[[1.2,'sk1']],falas:[[1.2,'Aurora','Ele está aqui, Portador. Preso há tempo demais.',1]],sons:[[.3,'correntes']],treme:[4.5,5.2]},
  {mus:'sombrio',cam:[.62,.45,1.0, .7,.42,1.18],dur:6.5,fx:'escuro',vozes:[[1.4,'sk2']],falas:[[1.4,'Jux','…Olhos roxos. A Ordem está dentro dele.']],sons:[[.2,'rosna']]},
  {mus:'skoll',cam:[.5,.55,1.12, .5,.45,1.0],dur:7,fx:'escuro',vozes:[[4,'sk3']],falas:[[.8,'Skoll','Fuja… eu não consigo parar.',2],[4,'Bino','…Não vou fugir.']],sons:[[.2,'correntes'],[.5,'impacto'],[3.5,'quebra']],treme:[.2,3.2]},
  {mus:'skoll',cam:[.45,.5,1.0, .55,.4,1.15],dur:7,fx:'escuro',vozes:[[2.2,'sk4']],falas:[[2.2,'Jux','Então a gente quebra as correntes por você.']],sons:[[.1,'uivo'],[1.2,'quebra']],treme:[.1,2.4],flash:.12},
];
for(const [k,f] of [['sk1','skoll_1_aurora'],['sk2','skoll_2_jux'],['sk3','skoll_3_bino'],['sk4','skoll_4_jux']])VOZES[k]=arqV('assets/cine_skoll/voz_'+f);
const IMG_SKOLL=imgsFilme(CENAS_SKOLL.map((c,i)=>'assets/cine_skoll/cena_'+(i+1)+'.jpg'));
if((REGIAO==='caverna'||REGIAO==='caverna2')&&location.hash==='#cine_skoll')setTimeout(()=>tocaFilme(CENAS_SKOLL,IMG_SKOLL,()=>{}),1500);   // lab
// CUTSCENE DE ENTRADA DO FENRIR (CINE_FENRIR.md, aprovada 2026-11-19): no circulo de pedras do Pico, ao escolher "Lutar agora";
// so o Fenrir nas imagens (regra dos Ecos); a equipe fala em legenda e voz (assets/cine_fenrir/voz_*); o Fenrir fala em legenda (pensamento)
const CENAS_FENRIR=[   // 10 cenas: o Fenrir (cena_1..5) intercalado com a equipe olhando e falando (equipe_a..d, pedido do usuario 2026-11-19)
  {img:'cena_1',mus:'fenrir',cam:[.5,.6,1.0, .5,.5,1.12],dur:7,fx:'neve',vozes:[[1.6,'fe1']],falas:[[1.6,'Aurora','Ele chegou, Portador. O vento se curvou.',1]],sons:[[.2,'whoosh2'],[3.2,'brilho']]},
  {img:'cena_2',mus:'fenrir',cam:[.5,.55,1.14, .5,.45,1.0],dur:4.5,fx:'neve',vozes:[],falas:[],sons:[[.1,'whoosh'],[.8,'rosna']],treme:[.8,1.6]},
  {img:'equipe_a',mus:'fenrir',cam:[.45,.55,1.0, .5,.45,1.1],dur:6.5,fx:'neve',vozes:[[1,'fe2']],falas:[[1,'Jux','…Isso é um lobo ou uma tempestade com dentes?']],sons:[]},
  {img:'cena_3',mus:'fenrir',cam:[.55,.5,1.0, .6,.45,1.1],dur:5.8,fx:'neve',vozes:[[.6,'ff1']],falas:[[.6,'Fenrir','Vocês libertaram o meu filho. O Skoll.',3]],sons:[]},
  {img:'equipe_b',mus:'fenrir',cam:[.55,.45,1.0, .6,.4,1.1],dur:4,fx:'neve',vozes:[[.8,'fe3']],falas:[[.8,'Bino','…Ele está livre.']],sons:[]},
  {img:'cena_3',mus:'fenrir',cam:[.6,.42,1.12, .55,.48,1.22],dur:6,fx:'neve',vozes:[[.5,'ff2']],falas:[[.5,'Fenrir','A gratidão de um lobo não se dá. Se prova.',3]],sons:[]},
  {img:'cena_4',mus:'fenrir',cam:[.4,.55,1.0, .45,.5,1.12],dur:14,fx:'neve',vozes:[[.8,'ff3'],[7.6,'fe4a']],falas:[[.8,'Fenrir','Diante dos ossos de quem veio antes de mim… mostrem quem vocês são.',3],[7.6,'Aurora','Ele quer saber se você é digno de levá-lo, Portador.',1]],sons:[]},
  {img:'equipe_c',mus:'fenrir',cam:[.5,.45,1.0, .48,.4,1.1],dur:6.5,fx:'neve',vozes:[[.8,'fe4j']],falas:[[.8,'Jux','Eu tenho um plano. Costuma dar errado, mas é um plano.']],sons:[[.3,'brilho']]},
  {img:'cena_5',mus:'fenrir',cam:[.5,.55,1.12, .5,.45,1.0],dur:6.2,fx:'neve',vozes:[[2.4,'ff4']],falas:[[2.4,'Fenrir','Então venham. Todos vocês.',3]],sons:[[.1,'uivo'],[.4,'whoosh2']],treme:[.1,2.4],flash:.14},
  {img:'equipe_d',mus:'fenrir',cam:[.5,.5,1.1, .5,.5,1.0],dur:6.5,fx:'neve',vozes:[[.6,'fe5b'],[1.8,'fe5j']],falas:[[.6,'Bino','…Juntos.'],[1.8,'Jux','Aurora, Bino… vamos!']],sons:[[.2,'whoosh2'],[1.6,'gelo']],treme:[1.8,2.6]},
];
// pacote (cine_fenrir.js, tools/pack_cine_fenrir.py): o artefato publicado tem limite de 512 arquivos; sem o pacote usa os arquivos soltos
const PKF=window.JUX_CINE_FENRIR||null;
for(const [k,f] of [['ff1','f1'],['ff2','f2'],['ff3','f3'],['ff4','f4'],['fe1','1_aurora'],['fe2','2_jux'],['fe3','3_bino'],['fe4a','4_aurora'],['fe4j','4_jux'],['fe5b','5_bino'],['fe5j','5_jux']]){
  if(PKF&&PKF.voz[f]){const a=new Audio();a.dataset.tipo='voz';a.src=PKF.voz[f][ogg==='.ogg'?'ogg':'mp3'];a.preload='none';VOZES[k]=a;}else VOZES[k]=arqV('assets/cine_fenrir/voz_fenrir_'+f);}
const IMG_FENRIR=imgsFilme(CENAS_FENRIR.map(c=>(PKF&&PKF.img[c.img])||('assets/cine_fenrir/'+c.img+'.jpg')));
if((REGIAO==='pico'||REGIAO==='pico2')&&location.hash==='#cine_fenrir')setTimeout(()=>tocaFilme(CENAS_FENRIR,IMG_FENRIR,()=>{}),1500);   // lab
// CUTSCENE DE VITORIA DO FENRIR (CINE_FENRIR_VITORIA.md, aprovada 2026-11-20): ao voltar da prova vencida, no circulo do Pico.
// Substitui a conversa prova_vence. Cena de historia: o Jux e o Bino aparecem. O Fenrir fala em legenda (pensamento).
// Vozes: assets/cine_fenrir_vitoria/voz_fenrir_v_* (ROTEIRO_VOZ_FENRIR_VITORIA.md; silencio cortado e volume igualado a -17 LUFS).
const CENAS_FENRIR_V=[
  {img:'cena_1',mus:'fenrir',cam:[.5,.55,1.12, .52,.5,1.0],dur:7,fx:'neve',vozes:[[2,'fv1']],falas:[[2,'Jux','…Eu ganhei? De um lobo do tamanho de um cavalo?']],sons:[[.3,'rosna']]},
  {img:'cena_2',mus:'fenrir',cam:[.6,.5,1.0, .55,.48,1.1],dur:14.6,fx:'neve',vozes:[[.8,'fvf1'],[5.6,'fvf2'],[11.3,'fv2']],falas:[[.8,'Fenrir','Você luta como quem protege alguém.',3],[5.6,'Fenrir','Mil caçadas, e poucos me fizeram recuar.',3],[11.3,'Bino','…Ele lutou limpo.']],sons:[]},
  {img:'cena_3',mus:'fenrir',cam:[.45,.55,1.0, .42,.6,1.12],dur:9.6,fx:'neve',vozes:[[.9,'fvf3']],falas:[[.9,'Fenrir','Sua lâmina é de gelo, como a minha. A minha lealdade é sua, Portador.',3]],sons:[[.3,'brilho']]},
  {img:'cena_4',mus:'fenrir',cam:[.5,.6,1.0, .5,.4,1.14],dur:13,fx:'neve',vozes:[[2.8,'fv4']],falas:[[2.8,'Aurora','O Eco da Lâmina. O Fenrir caçava ao lado dos heróis antigos. Agora caça ao seu lado.',1]],sons:[[.1,'uivo'],[.6,'whoosh2'],[1.4,'gelo']],treme:[.4,1.6],flash:.16},
  {img:'cena_5',mus:'fenrir',cam:[.55,.45,1.1, .6,.42,1.0],dur:9,fx:'neve',vozes:[[.8,'fv5j'],[5.6,'fv5b']],falas:[[.8,'Jux','Bem-vindo à equipe. O salário é em gil e elogios.'],[5.6,'Bino','…Hm.']],sons:[[.2,'brilho']]},
];
// 2026-11-30: o Fenrir com voz (tools/voz_fenrir.py, VOICEVOX:麒ヶ島宗麟)
for(const [k,f] of [['fvf1','f1'],['fvf2','f2'],['fvf3','f3'],['fv1','1_jux'],['fv2','2_bino'],['fv4','4_aurora'],['fv5j','5_jux'],['fv5b','5_bino']])VOZES[k]=arqV('assets/cine_fenrir_vitoria/voz_fenrir_v_'+f);
const IMG_FENRIR_V=imgsFilme(CENAS_FENRIR_V.map(c=>'assets/cine_fenrir_vitoria/'+c.img+'.jpg?v=fr5'));   // ?v: as cenas foram refeitas com o Fenrir novo (2026-11-30)
if((REGIAO==='pico'||REGIAO==='pico2')&&location.hash==='#cine_fenrir_v')setTimeout(()=>tocaFilme(CENAS_FENRIR_V,IMG_FENRIR_V,()=>espiritoFenrir()),1500);   // lab
// CUTSCENE "A AURORA PRETA" (FICHA_CAP2_ATAQUE.md, aprovada 2026-11-20): o brinde da Vovo vira o ataque da Ordem.
// Cena 1 com a musica da festa; da 2 em diante 'The Confrontation' (Umplix, CC0). Vozes: assets/cine_ataque/voz_ataque_* (ROTEIRO_VOZ_ATAQUE.md).
// O Arauto fala em vermelho (tipo 2); a Aurora em azul (tipo 1).
const CENAS_ATAQUE=[
  {img:'cena_1',mus:'festa',cam:[.5,.5,1.0, .5,.42,1.12],dur:12.5,fx:'neve',vozes:[[.8,'at1v'],[8.4,'at1j']],falas:[[.8,'Vovó Hilda','Para a Rainha do Inverno. Que o gelo guarde Invernália por mais um ano.'],[8.4,'Jux','Pela Rainha. E pelo ensopado da Ingrid.']],sons:[[.3,'brilho']]},
  {img:'cena_2',mus:'ataque',cam:[.5,.55,1.0, .45,.3,1.14],dur:9,fx:'neve',vozes:[[1.6,'at2t'],[5,'at2a']],falas:[[1.6,'Tico','Pai… o céu tá apagando.'],[5,'Aurora','Portador. Eles chegaram.',1]],sons:[[.1,'quebra'],[.5,'whoosh2']],treme:[.1,1.1],flash:.05},
  {img:'cena_3',mus:'ataque',cam:[.4,.6,1.12, .62,.4,1.0],dur:8.5,fx:'neve',vozes:[[1.4,'at3b'],[3.2,'at3j']],falas:[[1.4,'Bino','…Ordem.'],[3.2,'Jux','Vocês não estavam na lista de convidados.']],sons:[[.2,'rosna']]},
  {img:'cena_4',mus:'ataque',cam:[.55,.5,1.0, .5,.55,1.12],dur:9.5,fx:'neve',vozes:[[.9,'at4i'],[5.6,'at4v']],falas:[[.9,'Ingrid','Jux… eu não consigo… parar…'],[5.6,'Vovó Hilda','Tico, para dentro! AGORA!']],sons:[[.2,'whoosh2'],[5.4,'impacto']],treme:[5.4,6.4]},
  {img:'cena_5',mus:'ataque',cam:[.62,.45,1.0, .55,.42,1.14],dur:22.5,fx:'escuro',vozes:[[1,'at5a'],[11.6,'at5b'],[19,'at5j']],falas:[[1,'Arauto','O forasteiro sem sombra. Você não pode ser esvaziado… mas eles podem.',2],[11.6,'Arauto','Vamos ver quanto tempo você aguenta vê-los chorar.',2],[19,'Jux','…Tá. Agora você me irritou.']],sons:[[.2,'whoosh'],[18.7,'gelo']],treme:[.2,1]},
];
for(const [k,f] of [['at1v','1_vovo'],['at1j','1_jux'],['at2t','2_tico'],['at2a','2_aurora'],['at3b','3_bino'],['at3j','3_jux'],['at4i','4_ingrid'],['at4v','4_vovo'],['at5a','5_arauto_1'],['at5b','5_arauto_2'],['at5j','5_jux']])VOZES[k]=arqV('assets/cine_ataque/voz_ataque_'+f+(f==='4_ingrid'?'?v=2':''));   // (2026-12-04) voz nova da Ingrid
const IMG_ATAQUE=imgsFilme(CENAS_ATAQUE.map(c=>'assets/cine_ataque/'+c.img+'.jpg'+(c.img==='cena_2'?'?v=caneca':'')));   // cena_2 refeita (2026-12-03): a Vovo com a caneca
// TESTE (sem salvar): vila.html#ataque abre a vila ja em ataque; vila.html#brinde abre a festa com a Vovo pronta para o brinde
if(REGIAO==='vila'&&location.hash.split('?')[0]==='#invasao'){window.__modoTeste=true;
  if(localStorage.getItem('jux_teste_ativo')==='novo'){localStorage.setItem('jux_teste_ativo','1');JOGO.cap2={fase:'noite'};JOGO.provas=Object.assign(JOGO.provas||{},{fenrir:'feita'});for(const k of ['atq_1','atq_2','atq_3','ignarok'])delete JOGO.provas[k];
    JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,nivel:Math.max(1,(JOGO.bino||{}).nivel||1)});JOGO.vila=Object.assign(JOGO.vila||{},{espada:true,abertura:true});hero.espada=true;hero.x=722;hero.y=716;
    JOGO.tut=Object.assign(JOGO.tut||{},{andar:true,habilidade:true,missao_npc:true,missao:true,grupo:true,equip:true,hab_nova:true,comida:true,eco:true,luta:true,ressonancia:true});
    if(/[?&]forte/.test(location.hash)){   // #invasao?forte: Jux e Bino no nivel 18 com o melhor equipamento ate ai e a bolsa cheia (so na copia)
      const NV=18;JOGO.nivel=Math.max(JOGO.nivel||1,NV);JOGO.exp=0;JOGO.bino.nivel=Math.max(JOGO.bino.nivel||1,NV);JOGO.bino.exp=0;
      JOGO.equip=Object.assign(EQ_VAZIO(),{arma:'esp_aco',elmo:'elmo_ferro',armadura:'cota_malha',luvas:'luvas_ferr',botas:'botas_neve',acessorio:'amuleto_vida',acessorio2:'presa_anciao'});
      JOGO.equipDe=Object.assign(JOGO.equipDe||{},{bino:Object.assign(EQ_VAZIO(),{arma:'mar_aco',elmo:'elmo_ferro',armadura:'cota_malha',luvas:'luvas_ferr',botas:'botas_neve',acessorio:'amuleto_vida',acessorio2:'anel_gelo'})});
      JOGO.inv=Object.assign(JOGO.inv||{},{hipocao:30,pocao:30,eter:20,fenix:15,elixir:8,remedio:10});JOGO.gil=Math.max(JOGO.gil||0,3000);delete JOGO.vida;JOGO.buff=null;
      // 2026-11-21 ('nao quero fazer as missoes de novo'): todo o Capitulo 1 feito (missoes, provas, o Eco do Fenrir) e ja comeca NA INVASAO
      for(const k in MISSOES)if(!/^(atq|ignarok|cap2)/.test(k))estMissoes()[k]={st:'feita'};
      for(const k in PROVAS)if(!['atq_1','atq_2','atq_3','ignarok'].includes(k))estProvas()[k]='feita';
      {const E=estadoEcos();if(!E.tem.includes('lamina'))E.tem.push('lamina');E.pe.lamina=Math.max(E.pe.lamina||0,2195);if(!donoEco('lamina'))equipaEco('lamina','jux');
        for(const h of ['golpe_duplo','perfurante'])if(!vagaEco('jux').equipadas.includes(h))vagaEco('jux').equipadas.push(h);}
      JOGO.cap2={fase:'ataque',lutas:{}};hero.x=722;hero.y=716;}
    salvaJogo();}
  setTimeout(()=>aviso('TESTE DA INVASÃO: seu personagem, numa cópia. Para voltar ao save de verdade, abra o jogo sem #invasao.','#ffe27a'),1800);}
if(REGIAO==='vila'&&location.hash.split('?')[0]==='#manha'){window.__semSalvar=true;JOGO.missoes=Object.assign(JOGO.missoes||{},{olhos_roxos:{st:'feita'}});JOGO.provas=Object.assign(JOGO.provas||{},{fenrir:'feita'});JOGO.cap2={fase:'manha',e:{},halvardMorreu:true,preco:true,lutas:{atq_1:true,atq_2:true,atq_3:true}};JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,nivel:Math.max(1,(JOGO.bino||{}).nivel||1)});
  JOGO.vila=Object.assign(JOGO.vila||{},{espada:true,abertura:true});hero.espada=true;hero.x=722;hero.y=716;JOGO.tut=Object.assign(JOGO.tut||{},{andar:true,habilidade:true,missao_npc:true,missao:true,grupo:true,equip:true,hab_nova:true,comida:true,eco:true,luta:true,ressonancia:true});
  setTimeout(()=>{aviso('Modo teste da manhã: nada é salvo','#ffe27a');abreFala('manha_chega');},1800);}
if(REGIAO==='vila'&&location.hash.split('?')[0]==='#altar'){window.__semSalvar=true;JOGO.cap2={fase:'ataque',lutas:{atq_1:true,atq_2:true,atq_3:true},binoCalor:false};JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,nivel:Math.max(1,(JOGO.bino||{}).nivel||1)});
  JOGO.vila=Object.assign(JOGO.vila||{},{espada:true,abertura:true});hero.espada=true;hero.x=790;hero.y=420;JOGO.tut=Object.assign(JOGO.tut||{},{andar:true,habilidade:true,missao_npc:true,missao:true,grupo:true,equip:true,hab_nova:true,comida:true,eco:true,luta:true,ressonancia:true});
  if(JOGO.provas&&!localStorage.getItem('jux_volta_luta'))delete JOGO.provas.ignarok;setTimeout(()=>aviso('Modo teste do altar: nada é salvo','#ffe27a'),1800);}
if(REGIAO==='vila'&&(location.hash.split('?')[0]==='#ataque'||location.hash.split('?')[0]==='#brinde')){window.__semSalvar=true;JOGO.cap2={fase:location.hash.split('?')[0]==='#ataque'?'ataque':'noite',lutas:{}};if(JOGO.provas&&!localStorage.getItem('jux_volta_luta')){for(const k of ['atq_1','atq_2','atq_3'])delete JOGO.provas[k];try{sessionStorage.removeItem('jux_atq_teste');}catch(e){}}JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,nivel:Math.max(1,(JOGO.bino||{}).nivel||1)});
  JOGO.vila=Object.assign(JOGO.vila||{},{espada:true,abertura:true});hero.espada=true;hero.x=722;hero.y=716;JOGO.tut=Object.assign(JOGO.tut||{},{andar:true,habilidade:true,missao_npc:true,missao:true,grupo:true,equip:true,hab_nova:true,comida:true,eco:true,luta:true,ressonancia:true});
  setTimeout(()=>aviso('Modo teste: nada é salvo','#ffe27a'),1800);}
if(REGIAO==='vila'&&location.hash==='#cine_ataque')setTimeout(()=>tocaFilme(CENAS_ATAQUE,IMG_ATAQUE,()=>{}),1500);   // lab: so a cutscene
// CUTSCENE "O IGNAROK" (FICHA_CAP2_IGNAROK.md, aprovada 2026-11-20): no altar, depois das 3 lutas. O Ignarok nao tem voz (legenda laranja, tipo 4).
// Musica 'Dramatic Boss Encounter' (cynicmusic, CC0). (2026-12-04) As 5 cenas refeitas no altar novo: assets/cine_ignarok2/cena_*.jpg
// (de ref/ignarok_cine2/cena*.png). cena_1 = os acolitos no pedestal, cena_3b = o Ignarok sai da fenda e pisa.
const CENAS_IGNAROK=[
  {img:'cena_1',mus:'ignarok',cam:[.5,.55,1.0, .5,.5,1.12],dur:9.5,fx:'neve',vozes:[[.8,'ig1j'],[4.6,'ig1a']],falas:[[.8,'Jux','Escavação sem autorização. Isso dá multa.'],[4.6,'Arauto','Tarde demais, sem-sombra.',2]],sons:[[.2,'impacto']]},
  {img:'cena_2',mus:'ignarok',cam:[.55,.6,1.12, .5,.5,1.0],dur:6.2,fx:'neve',vozes:[[1,'ig2a']],falas:[[1,'Aurora','Portador, eles estão abrindo a montanha!',1]],sons:[[.1,'ig_erupcao']],treme:[.1,1.8],flash:.05},
  {img:'cena_3',mus:'ignarok',cam:[.5,.7,1.0, .5,.35,1.14],dur:8,fx:'neve',vozes:[[1.2,'ig3b'],[2.8,'ig3j']],falas:[[1.2,'Bino','…Grande.'],[2.8,'Jux','Grande é elogio. Isso é um prédio.']],sons:[[.1,'ig_rugido']],treme:[.1,1.4]},
  {img:'cena_3b',mus:'ignarok',cam:[.5,.4,1.14, .5,.5,1.0],dur:4.2,fx:'neve',vozes:[],falas:[],sons:[[.1,'ig_rosna'],[1.2,'ig_queda']],treme:[1.2,2.6]},
  {img:'cena_4',mus:'ignarok',cam:[.6,.55,1.0, .45,.5,1.12],dur:12.5,fx:'neve',vozes:[[2.6,'ig4a'],[8.8,'ig4j']],falas:[[.4,'Ignarok','GELO… QUEBRA.',4],[2.6,'Aurora','O Cristal do Gelo está embaixo do altar! Se ele derreter o altar, leva o Cristal!',1],[8.8,'Jux','Então hoje ninguém derrete nada.']],sons:[[.2,'ig_punho'],[8.6,'gelo']],treme:[.2,1.4],flash:.1},
];
for(const [k,f] of [['ig1j','1_jux'],['ig1a','1_arauto'],['ig2a','2_aurora'],['ig3b','3_bino'],['ig3j','3_jux'],['ig4a','4_aurora'],['ig4j','4_jux']])VOZES[k]=arqV('assets/cine_ignarok/voz_ignarok_'+f);
const IMG_IGNAROK=imgsFilme(CENAS_IGNAROK.map(c=>'assets/cine_ignarok2/'+c.img+'.jpg'));
if(REGIAO==='vila'&&location.hash.split('?')[0]==='#cine_ignarok')setTimeout(()=>tocaFilme(CENAS_IGNAROK,IMG_IGNAROK,()=>{}),1500);   // lab: so o filme
// CUTSCENE "O PRECO" (FICHA_CAP2_PRECO.md, aprovada 2026-11-20): logo depois da vitoria contra o Ignarok. O Halvard morre protegendo o Tico.
// Cenas 1-3 com a musica do Ignarok; a 4 em silencio (so o impacto); a 5 com 'Bleeding Out' (haeldb, CC0) e a 6 com 'Lament for a Warrior's Soul'
// (RandomMind, CC0), sem tremer. Tempos acertados pelas vozes (2026-11-20).
// Vozes: assets/cine_preco/voz_preco_* (ROTEIRO_VOZ_PRECO.md). Os tempos sao ajustados quando as vozes chegam.
// (2026-12-04) a cena 3 ganhou a voz de monstro do Ignarok no '…QUEIMA.' (voz C escolhida pelo usuario; tools/voz_preco_ignarok.py)
const CENAS_PRECO=[
  {img:'cena_1',mus:'ignarok',cam:[.5,.5,1.12, .5,.4,1.0],dur:5,fx:'neve',vozes:[[1.2,'pr1a']],falas:[[1.2,'Aurora','Portador… ele ainda não acabou!',1]],sons:[[.2,'ig_rosna']],treme:[.2,1.2]},
  {img:'cena_2',mus:'ignarok',cam:[.55,.5,1.0, .55,.42,1.12],dur:7,fx:'neve',vozes:[[.8,'pr2t'],[5,'pr2h']],falas:[[.8,'Tico','Jux! Eu vim ajudar! Eu também sou da vila!'],[5,'Halvard','TICO! Volta aqui!']],sons:[]},
  {img:'cena_3',mus:'ignarok',cam:[.6,.5,1.0, .4,.45,1.12],dur:4.5,fx:'neve',vozes:[[.4,'pr3i'],[2.2,'pr3j']],falas:[[.4,'Ignarok','…QUEIMA.',4],[2.2,'Jux','NÃO!']],sons:[[.2,'ig_erupcao']],treme:[.2,2]},
  {img:'cena_4',mus:'nada',cam:[.5,.5,1.0, .5,.5,1.1],dur:5,fx:'neve',vozes:[],falas:[],sons:[[.1,'ig_queda'],[1.4,'quebra']],treme:[.1,1.2],flash:.1},
  {img:'cena_5',mus:'preco_luto',cam:[.5,.55,1.0, .48,.52,1.12],dur:29.5,fx:'neve',vozes:[[1.2,'pr5t'],[5,'pr5ha'],[10,'pr5hb'],[17.5,'pr5j'],[21,'pr5hc'],[25.5,'pr5b']],
   falas:[[1.2,'Tico','Pai… pai, levanta…'],[5,'Halvard','Você tá bem? …Que bom. Então valeu a pena.'],[10,'Halvard','Forasteiro… você me trouxe de volta uma vez. Agora cuida dele por mim.'],
     [17.5,'Jux','…Eu cuido. Eu prometo.'],[21,'Halvard','Bino… come. Pergunta depois.'],[25.5,'Bino','…Halvard.']],sons:[]},
  {img:'cena_6',mus:'preco_luto',cam:[.6,.5,1.0, .55,.45,1.1],dur:27,fx:'neve',vozes:[[1.2,'pr6a'],[9.2,'pr6ja'],[15.2,'pr6jb'],[19.6,'pr6jc']],
   falas:[[1.2,'Aurora','O Cristal do Gelo trincou, Portador. A Ordem levou uma parte da luz dele.',1],[9.2,'Jux','Até hoje eu achei que isso era um jogo. Que em algum momento eu ia acordar.'],
     [15.2,'Jux','Não é. E eu não vou acordar.'],[19.6,'Jux','A Ordem vai pagar por cada um. Começando agora.']],sons:[]},
];
for(const [k,f] of [['pr1a','1_aurora'],['pr2t','2_tico'],['pr2h','2_halvard'],['pr3i','3_ignarok'],['pr3j','3_jux'],['pr5t','5_tico'],['pr5ha','5_halvard_a'],['pr5hb','5_halvard_b'],['pr5j','5_jux'],['pr5hc','5_halvard_c'],['pr5b','5_bino'],
  ['pr6a','6_aurora'],['pr6ja','6_jux_a'],['pr6jb','6_jux_b'],['pr6jc','6_jux_c']])VOZES[k]=arqV('assets/cine_preco/voz_preco_'+f);
const IMG_PRECO=imgsFilme(CENAS_PRECO.map(c=>'assets/cine_preco2/'+c.img+'.jpg?v=sb1'));   // (2026-12-04) as 6 cenas refeitas no altar novo (ref/preco_cine2)
if(REGIAO==='vila'&&location.hash.split('?')[0]==='#cine_preco')setTimeout(()=>tocaFilme(CENAS_PRECO,IMG_PRECO,()=>{}),1500);   // lab: so o filme
// depois do filme: o Halvard morreu (some do jogo para sempre) e a historia segue para a Parte E
function precoFim(){JOGO.cap2.halvardMorreu=true;JOGO.cap2.preco=true;salvaJogo();
  {const i=ANDARILHOS.findIndex(n=>n.id==='halvard');if(i>=0){const n=ANDARILHOS[i];ANDARILHOS.splice(i,1);const k=V.pontos.indexOf(n.ponto);if(k>=0)V.pontos.splice(k,1);}}setTimeout(manhaSeguinte,400);}
// CUTSCENES DA PARTE E: "O adeus" (musica do lamento), "Os sete Cristais" (a lenda) e "A partida" (The Hope, a mesma do Bino)
const CENAS_ADEUS=[
  {img:'adeus1',mus:'preco',cam:[.5,.5,1.0, .5,.45,1.1],dur:9,fx:'neve',vozes:[[.8,'pa1a']],falas:[[.8,'Vovó Hilda','O Halvard caçava pra quem não tinha o que comer. Nunca pediu nada de volta.']],sons:[]},
  {img:'adeus1b',mus:'preco',cam:[.45,.5,1.1, .5,.5,1.0],dur:7.5,fx:'neve',vozes:[[.8,'pa1b']],falas:[[.8,'Vovó Hilda','Ontem ele deu a última coisa que tinha. E deu sorrindo.']],sons:[]},
  {img:'adeus2',mus:'preco',cam:[.45,.55,1.0, .5,.5,1.12],dur:10.5,fx:'neve',vozes:[[1,'pa2t'],[7.2,'pa2b']],falas:[[1,'Tico','Pai… eu vou ser corajoso. Do jeito certo, dessa vez.'],[7.2,'Bino','…Ele foi.']],sons:[[.4,'brilho']]},
];
const CENAS_CRISTAIS=[
  {img:'cristais1',mus:'lenda',cam:[.5,.55,1.0, .5,.6,1.12],dur:13.5,fx:'neve',vozes:[[.8,'pc1a'],[7.6,'pc1b']],falas:[[.8,'Vovó Hilda','O Cristal do Gelo trincou. Se um cristal cai, os outros ficam mais fracos.'],[7.6,'Vovó Hilda','Existem sete. E a Ordem vai atrás de todos.']],sons:[]},
  {img:'ordem1',mus:'lenda',cam:[.5,.5,1.0, .5,.45,1.12],dur:16.5,fx:'neve',vozes:[[.8,'pc2a'],[8,'pc2j'],[10.4,'pc2v']],falas:[[.8,'Aurora','O próximo é o Cristal do Fogo, Portador. No sul, onde a neve acaba.',1],[8,'Jux','Então é pra lá que eu vou.'],[10.4,'Vovó Hilda','Vocês. Ninguém sai daqui sozinho.']],sons:[[.2,'brilho']]},
];
const CENAS_PARTIDA=[
  {img:'partida1',mus:'bino_b',cam:[.45,.5,1.0, .5,.45,1.1],dur:13.5,fx:'neve',vozes:[[.8,'pp1v'],[5.4,'pp1b'],[9.2,'pp1j']],falas:[[.8,'Vovó Hilda','Volte vivo, forasteiro. É uma ordem.'],[5.4,'Borin','E traga histórias! Das boas!'],[9.2,'Jux','Eu volto. Ainda tenho uma lição de caça marcada.']],sons:[]},
  {img:'partida2',mus:'bino_b',cam:[.5,.6,1.0, .55,.4,1.12],dur:8,fx:'neve',vozes:[[1.2,'pp2j'],[4.6,'pp2b']],falas:[[1.2,'Jux','Bino. Obrigado por vir.'],[4.6,'Bino','…Eu sempre vou.']],sons:[]},
  {img:'partida3',mus:'bino_b',cam:[.35,.6,1.12, .5,.5,1.0],dur:11.5,fx:'neve',vozes:[[.8,'pp3a'],[2.6,'pp3b'],[4.2,'pp3c']],falas:[[.8,'Jux','…Estamos sendo seguidos.'],[2.6,'Bino','…Por um porco.'],[4.2,'Jux','Bem-vindo à equipe, Sir Bacon. O salário é em pão.'],[9,'✦','Sir Bacon entrou no time!',1]],sons:[[.2,'oinc'],[8.8,'brilho']]},
];
for(const [k,f] of [['pa1a','a1_vovo_a'],['pa1b','a1_vovo_b'],['pa2t','a2_tico'],['pa2b','a2_bino'],['pc1a','c1_vovo_a'],['pc1b','c1_vovo_b'],['pc2a','c2_aurora'],['pc2j','c2_jux'],['pc2v','c2_vovo'],
  ['pp1v','p1_vovo'],['pp1b','p1_borin'],['pp1j','p1_jux'],['pp2j','p2_jux'],['pp2b','p2_bino'],['pp3a','p3_jux_a'],['pp3b','p3_bino'],['pp3c','p3_jux_b']])VOZES[k]=arqV('assets/cine_partida/voz_partida_'+f+(/borin/.test(f)?'?v=2':''));   // (2026-12-04) voz nova do Borin
const imgPart=c=>c.img==='ordem1'?'assets/cine_ordem/cena_1.jpg':(NOVO2&&(/^adeus/.test(c.img)||c.img==='partida1')?'assets/cine_partida2/':'assets/cine_partida/')+c.img+'.jpg';   // (5E-3) O adeus refeito na praca nova (ref/partida_cine2)
const IMG_ADEUS=imgsFilme(CENAS_ADEUS.map(imgPart)),IMG_CRISTAIS=imgsFilme(CENAS_CRISTAIS.map(imgPart)),IMG_PARTIDA=imgsFilme(CENAS_PARTIDA.map(imgPart));
{const h=location.hash.split('?')[0];if(REGIAO==='vila'&&h==='#cine_partida')setTimeout(()=>tocaFilme(CENAS_PARTIDA,IMG_PARTIDA,()=>{}),1500);if(REGIAO==='vila'&&h==='#cine_adeus')setTimeout(()=>tocaFilme(CENAS_ADEUS,IMG_ADEUS,()=>{}),1500);}
// CAPITULO 3, PARTE A (FICHA_CAP3_RIO.md): "O barco do Borin". Depois do fim do Cap. 2, o portao leva ao cais do rio:
// o Borin construiu um barco de presente (o Halvard) e o time desce o rio (rio.html). Vozes: ROTEIRO_VOZ_BARCO.md
const CENAS_BARCO=[
  {img:'barco1',mus:'bino_b',cam:[.5,.55,1.0, .58,.5,1.1],dur:19.5,fx:'neve',vozes:[[.8,'bb1a'],[4.8,'bb1b'],[10.8,'bb1j'],[15.1,'bb1c']],
    falas:[[.8,'Borin','Eu não dormi. Martelei a noite toda.'],[4.8,'Borin','O Halvard sempre dizia que o rio leva a gente pra onde a estrada não chega.'],[10.8,'Jux','Borin… você fez um barco. Em uma noite.'],[15.1,'Borin','Fiz! E chorei em cada prego!']],sons:[]},
  {img:'barco2',mus:'bino_b',cam:[.5,.45,1.12, .5,.5,1.0],dur:14.5,fx:'neve',vozes:[[.8,'bb2a'],[5,'bb2j'],[8.9,'bb2n'],[10.3,'bb2b']],
    falas:[[.8,'Borin','O nome dele é Halvard. Não aceito outro.'],[5,'Jux','Então o Halvard vai levar a gente até o fogo.'],[8.9,'Bino','…Bom barco.'],[10.3,'Borin','O BINO ELOGIOU! Alguém anota o dia de hoje!']],sons:[]},
  {img:'barco3',mus:'rio',cam:[.4,.5,1.12, .55,.55,1.0],dur:12,fx:'neve',vozes:[[1,'bb3b'],[4.6,'bb3j']],
    falas:[[1,'Borin','Voltem vivos! E tragam histórias!'],[3.8,'Sir Bacon','Oinc!'],[4.6,'Jux','Sir Bacon, você não é o capitão.'],[8.4,'✦','O barco Halvard entrou no time. Desça o rio até o sul.',1]],sons:[[3.8,'oinc'],[8.2,'brilho']]},
];
for(const [k,f] of [['bb1a','1_borin_a'],['bb1b','1_borin_b'],['bb1j','1_jux'],['bb1c','1_borin_c'],['bb2a','2_borin_a'],['bb2j','2_jux'],['bb2n','2_bino'],['bb2b','2_borin_b'],['bb3b','3_borin'],['bb3j','3_jux']])VOZES[k]=arqV('assets/cine_barco/voz_barco_'+f+(/borin/.test(f)?'?v=2':''));   // (2026-12-04) voz nova do Borin
let IMG_BARCO=null;   // carrega so quando precisa (e a cena 3 so entra quando a imagem existir)
function filmeBarco(depois){const cenas=CENAS_BARCO.slice();const t=new Image();t.onload=()=>go(cenas);t.onerror=()=>go(cenas.slice(0,2));t.src='assets/cine_barco/barco3.jpg';
  function go(c){IMG_BARCO=imgsFilme(c.map(x=>'assets/cine_barco/'+x.img+'.jpg'));tocaFilme(c,IMG_BARCO,depois);}}
function desceRio(){if(JOGO.cap3&&JOGO.cap3.barco){vaiPara('rio.html');return;}
  filmeBarco(()=>{JOGO.cap3=Object.assign(JOGO.cap3||{},{fase:'rio',barco:true});salvaJogo();vaiPara('rio.html');});}
{const h=location.hash.split('?')[0];if(REGIAO==='vila'&&h==='#cine_barco')setTimeout(()=>filmeBarco(()=>{}),1500);}
// "Na manha seguinte…" (depois de O preco) e o fim do capitulo usam a mesma tela que escurece (noiteFade), com outro texto
function manhaSeguinte(){noiteFade={t:0,virou:false,txt:'Na manhã seguinte…',vira:()=>{JOGO.cap2.fase='manha';JOGO.cap2.e={};salvaJogo();aplicaManha();hero.x=722;hero.y=716;hero.olha='cima';},
  fim:()=>abreFala('manha_chega')};hero.alvo=null;hero.pontoAlvo=null;}
// 5E-2: no mundo novo a tela escurece no altar e o Jux acorda na Praca, ao lado da pedra do Halvard
function manhaSeguinte2(){noiteFade={t:0,virou:false,k:1.5,fica:REGIAO!=='praca',txt:'Na manhã seguinte…',vira:()=>{JOGO.cap2.fase='manha';JOGO.cap2.e={};JOGO.cap2.manhaChega=true;salvaJogo();
    if(REGIAO==='praca')aplicaManha2();},fim:()=>{if(REGIAO!=='praca'){try{sessionStorage.setItem('chega2','manha');}catch(e){}if(window.__semSalvar)window.__testeManha=true;vaiPara('praca.html');}else abreFala('manha2_chega');}};hero.alvo=null;hero.pontoAlvo=null;}
function fimCapitulo2(){noiteFade={t:0,virou:false,k:1.8,txt:'Fim do Capítulo 2 — O festival da Rainha do Inverno',txt2:DEMO?'Fim da demo · obrigado por jogar END GAME!':'Capítulo 3: em breve',vira:()=>{JOGO.cap2.fase='fim';if(typeof marcaFimCapitulo==='function')marcaFimCapitulo(2);JOGO.cap2.baconTime=true;salvaJogo();
    if(!NOVO2){hero.x=722;hero.y=700;}hero.olha='baixo';},fim:()=>{if(DEMO){if(typeof abreFimDemo==='function')abreFimDemo();else fala={linhas:[['✦','Obrigado por jogar a demo de END GAME!']],i:0,letras:0};}else aviso('Obrigado por jogar o Capítulo 2!','#ffe27a');}};}   // (5E-6) no mundo novo o Jux fica no portao
// a lanterna do Tico: no alto do altar, depois do adeus
function ticoAltar(){fala={linhas:FALAS.manha_tico_altar,i:0,letras:0,fim:()=>{daItem('lanterna_halvard',1);partMarca('lanterna');aviso('Você recebeu a Lanterna do Halvard! (acessório)','#9fe8ff');}};hero.alvo=null;hero.pontoAlvo=null;som(SOM.ui_vez,.5);}
// o altar na vila em ataque: com as 3 lutas feitas (e o Capitulo 1 completo), a cutscene e a luta; depois de perder, so a luta
function altarIgnarok(){const C=JOGO.cap2;if(cap1Trava()){falaPendencias('aurora');return;}
  if((JOGO.provas||{}).ignarok==='vencida')return;
  if(!C.ignVisto){tocaFilme(CENAS_IGNAROK,IMG_IGNAROK,()=>{C.ignVisto=true;salvaJogo();iniciaProva('ignarok');});return;}
  fala={linhas:[['✦','O Ignarok espera no altar, o coração de fogo pulsando.'],['Aurora','O gelo é a sua arma, Portador. Ele derrete as defesas: não confie só nelas.',1]],i:0,letras:0,
    fim:()=>{UI.escolha={id:'prova',prova:'ignarok',ops:['Lutar','Ainda não'],sel:0};som(SOM.ui_vez,.5);}};som(SOM.ui_vez,.5);}
// o brinde: a Vovo pergunta e, com 'Fazer o brinde', toca a cutscene e a vila entra em ataque
function brindeVovo(){UI.escolha={id:'brinde',ops:['Fazer o brinde','Ainda não'],sel:0};som(SOM.ui_vez,.5);}
function comecaAtaque(){tocaFilme(CENAS_ATAQUE,IMG_ATAQUE,()=>{JOGO.cap2.fase='ataque';JOGO.cap2.lutas={};if(JOGO.provas)for(const k of ['atq_1','atq_2','atq_3'])delete JOGO.provas[k];salvaJogo();aplicaAtaque();hero.x=722;hero.y=716;hero.olha='cima';setTimeout(()=>abreFala('atq_comeca',()=>aviso('Nova missão: O ataque (veja no canto da tela)','#ff9ae8')),500);});}
// ESPIRITO DO FENRIR (depois da cutscene, no mapa, desenhado por codigo): a cabeca do lobo de luz aparece sobre a runa, uiva,
// vira particulas que giram em espiral e entram no Jux; no fim o Jux brilha e aparece o aviso
let espF=null;
function espiritoFenrir(){espF={t:0,x:hero.x,y:hero.y-96,p:[],fim:false};abSom('uivo');clarao=Math.max(clarao,.7);}
function desenhaEspiritoFenrir(){if(!espF)return;const E=espF,agora=performance.now()/1000,dt=E.u?Math.min(.05,agora-E.u):.016;E.u=agora;E.t+=dt;const t1=1.3,t2=2.9,T=3.6,img=(typeof RETRATO_ECO!=='undefined'&&retratoOk&&retratoOk('lamina'))?RETRATO_ECO.lamina:null;
  const hx=hero.x,hy=hero.y-30;
  // a cabeca de luz: aparece (0..t1), depois encolhe indo para o Jux (t1..t2)
  if(E.t<t2){const a=E.t<t1?Math.min(1,E.t/.5):1-(E.t-t1)/(t2-t1),k=E.t<t1?.7+.3*Math.min(1,E.t/t1):1-(E.t-t1)/(t2-t1)*.7,
      cx=E.t<t1?E.x:E.x+(hx-E.x)*(E.t-t1)/(t2-t1),cy=(E.t<t1?E.y-6*Math.sin(E.t*3):E.y+(hy-E.y)*(E.t-t1)/(t2-t1)),S=70*k;
    ctx.save();ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(cx,cy,2,cx,cy,S*1.1);g.addColorStop(0,`rgba(160,230,255,${.55*a})`);g.addColorStop(1,'rgba(40,120,255,0)');ctx.fillStyle=g;ctx.fillRect(cx-S*1.2,cy-S*1.2,S*2.4,S*2.4);
    if(img){ctx.globalAlpha=.85*a;ctx.drawImage(filtrada(img,'brightness(1.6) saturate(1.4)'),cx-S/2,cy-S/2,S,S);}
    ctx.restore();
    // particulas que saem da cabeca e entram no Jux em espiral
    if(E.t>t1*.6&&Math.random()<.9)for(let i=0;i<3;i++)E.p.push({x:cx+rnd(-S/3,S/3),y:cy+rnd(-S/3,S/3),v:0,a0:rnd(0,6.28),r0:rnd(30,60)});}
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=E.p.length-1;i>=0;i--){const q=E.p[i];q.v+=dt*1.4;if(q.v>=1){E.p.splice(i,1);continue;}
    const ang=q.a0+q.v*7,r=q.r0*(1-q.v),px=q.x+(hx-q.x)*q.v+Math.cos(ang)*r,py=q.y+(hy-q.y)*q.v+Math.sin(ang)*r*.5;
    ctx.fillStyle=`rgba(${190+Math.random()*60|0},240,255,${.9*(1-q.v*.5)})`;ctx.fillRect(px-1.5,py-1.5,3,3);}
  // o Jux recebe: anel de luz e brilho
  if(E.t>t2){const u=(E.t-t2)/(T-t2);ctx.strokeStyle=`rgba(170,235,255,${1-u})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(hx,hero.y-2,10+u*46,4+u*16,0,0,6.283);ctx.stroke();
    const g2=ctx.createRadialGradient(hx,hy,2,hx,hy,40);g2.addColorStop(0,`rgba(200,245,255,${.6*(1-u)})`);g2.addColorStop(1,'rgba(60,150,255,0)');ctx.fillStyle=g2;ctx.fillRect(hx-44,hy-44,88,88);
    if(!E.fim){E.fim=true;abSom('brilho');for(let i=0;i<26;i++)poeira.push({x:hx+rnd(-12,12),y:hero.y-rnd(0,20),vx:rnd(-50,50),vy:rnd(-70,-10),v:0});}}
  ctx.restore();
  if(E.t>=T&&!E.p.length){espF=null;aviso('O Fenrir agora é seu Eco! (menu → Ecos)','#9fe8ff');}}
// CUTSCENE "A ORDEM DO ECLIPSE" (LORE_ORDEM_CENA.md, aprovada 2026-11-19): a Aurora mostra ao Jux, pela lamina, quem e o inimigo.
// Toca depois da pista do acampamento goblin (Olhos Roxos); antes, a fala ordem_ve; depois, ordem_depois. Vozes: assets/cine_ordem/voz_ordem_*
const CENAS_ORDEM=[
  {mus:'lenda',cam:[.5,.5,1.0, .5,.45,1.12],dur:9.5,fx:'neve',vozes:[[.8,'or1a'],[6,'or1j']],falas:[[.8,'Aurora','Sete cristais seguram o equilíbrio de Elyria, Portador.',1],[6,'Jux','Sete. Claro que são sete.']],sons:[[.2,'brilho']]},
  {mus:'ordem',cam:[.5,.45,1.12, .5,.5,1.0],dur:7,fx:'escuro',vozes:[[1.2,'or2a']],falas:[[1.2,'Aurora','A Ordem do Eclipse quer apagar todos. Um por um.',1]],sons:[[.2,'quebra'],[3.5,'quebra']],treme:[3.4,4.2]},
  {mus:'ordem',cam:[.4,.55,1.0, .5,.5,1.1],dur:12,fx:'escuro',vozes:[[.8,'or3a'],[10,'or3b']],falas:[[.8,'Aurora','Arrancam a sombra das pessoas. Quem perde a sombra vira uma Sombra: uma casca que obedece.',1],[10,'Bino','…Minha montanha.']],sons:[[.4,'whoosh2']]},
  {mus:'ordem',cam:[.45,.4,1.0, .45,.4,1.15],dur:10,fx:'escuro',vozes:[[1,'or4a']],falas:[[1,'Aurora','Quem manda é o Arauto. Ninguém viu o rosto dele. Ele fala pela boca dos outros.',1]],sons:[[.2,'rosna']]},
  {mus:'ordem',cam:[.5,.35,1.12, .5,.5,1.0],dur:13,fx:'escuro',vozes:[[.8,'or5a'],[6,'or5j']],falas:[[.8,'Aurora','Quando o último se apagar, vem o Eclipse Eterno.',1],[6,'Jux','Clássico. Ambicioso, dramático e péssimo para o turismo.']],sons:[[.1,'impacto']],treme:[.1,1.2],flash:.1},
];
for(const [k,f] of [['or1a','1_aurora'],['or1j','1_jux'],['or2a','2_aurora'],['or3a','3_aurora'],['or3b','3_bino'],['or4a','4_aurora'],['or5a','5_aurora'],['or5j','5_jux']])VOZES[k]=arqV('assets/cine_ordem/voz_ordem_'+f);
const IMG_ORDEM=imgsFilme(CENAS_ORDEM.map((c,i)=>'assets/cine_ordem/cena_'+(i+1)+'.jpg'));
function contaOrdem(){if(JOGO.ordemSabe)return;abreFala('ordem_ve',()=>tocaFilme(CENAS_ORDEM,IMG_ORDEM,()=>{JOGO.ordemSabe=true;salvaJogo();setTimeout(()=>abreFala('ordem_depois'),400);}));}
if(REGIAO==='trilha'&&location.hash==='#cine_ordem')setTimeout(()=>tocaFilme(CENAS_ORDEM,IMG_ORDEM,()=>{}),1500);   // lab
const CENAS_BINO=[
  {mus:'bino_a',cam:[.5,.5,1.0, .72,.55,1.2],dur:17,fx:'neve',vozes:[[.6,'b1v'],[10.2,'b1j']],falas:[[.6,'Vovó Hilda','O Halvard tem um filho que não larga a minha saia e uma cama vazia em casa. Traga ele de volta, forasteiro.'],[10.2,'Jux','Eu trago. Só preciso de um plano, de uma espada e de uma sorte razoável.']],sons:[]},
  {mus:'bino_a',cam:[.55,.45,1.0, .62,.5,1.12],dur:5,fx:'neve',vozes:[[.9,'b2']],falas:[[.9,'Bino','…Halvard.',1]],sons:[]},
  {mus:'bino_a',cam:[.55,.5,1.0, .6,.5,1.1],dur:11.5,fx:'neve',vozes:[[.6,'b3a'],[2,'b3ja'],[4.6,'b3b'],[6.1,'b3jb'],[8.7,'b3c']],falas:[[.6,'Bino','…Ouvi.'],[2,'Jux','A conversa inteira?'],[4.6,'Bino','Eu vou.'],[6.1,'Jux','Isso era uma pergunta?'],[8.7,'Bino','Não.']],sons:[[.1,'impacto']],treme:[.1,.9]},
  {mus:'bino_a',cam:[.55,.5,1.1, .5,.5,1.0],dur:11.5,fx:'neve',vozes:[[.6,'b4a'],[4.5,'b4h'],[7,'b4b']],falas:[[.6,'Bino','Cheguei aqui sem nome. Sem comida.'],[4.5,'Halvard','Come. Pergunta depois.'],[7,'Bino','Ele nunca perguntou.']],sons:[]},
  {mus:'bino_a',cam:[.5,.68,1.0, .5,.38,1.14],dur:16.8,fx:'neve',vozes:[[.6,'b5b'],[8,'b5a']],falas:[[.6,'Bino','Minha montanha ficou muda. Uns de capuz preto passaram. Eu desci.'],[8,'Aurora','Ele é de um povo de guardadores de pedra, Portador. Existe uma força nele que eles reconheceriam.',1]],sons:[]},
  {mus:'bino_b',cam:[.45,.5,1.0, .5,.42,1.16],dur:20,fx:'neve',vozes:[[.5,'b6ja'],[6.4,'b6ba'],[7.9,'b6jb'],[11,'b6bb'],[13.1,'b6v']],falas:[[.5,'Jux','Eu sou o Jux. Sou bom em ideias e em cair em porcos.'],[6.4,'Bino','Bino.'],[7.9,'Jux','Prazer. Quer entrar no time?'],[11,'Bino','Já entrei.'],[13.1,'Vovó Hilda','Hmpf. Dois homens, quase um cérebro. Vão.']],sons:[[6.1,'brilho']]},
  {mus:'bino_b',cam:[.5,.5,1.0, .5,.55,1.16],dur:14,fx:'neve',vozes:[[.6,'b7a'],[5.2,'b7j']],falas:[[.6,'Aurora','Dois são mais difíceis de derrubar do que um, Portador.',1],[5.2,'Jux','E mais difíceis de convencer a andar na mesma direção.'],[10.6,'✦','Bino entrou no time!',1]],sons:[]},
];
for(const [k,f] of Object.entries({'b1v': '1_vovo', 'b1j': '1_jux', 'b2': '2_bino', 'b3a': '3_bino_a', 'b3ja': '3_jux_a', 'b3b': '3_bino_b', 'b3jb': '3_jux_b', 'b3c': '3_bino_c', 'b4a': '4_bino_a', 'b4h': '4_halvard', 'b4b': '4_bino_b', 'b5b': '5_bino', 'b5a': '5_aurora', 'b6ja': '6_jux_a', 'b6ba': '6_bino_a', 'b6jb': '6_jux_b', 'b6bb': '6_bino_b', 'b6v': '6_vovo', 'b7a': '7_aurora', 'b7j': '7_jux'}))VOZES[k]=arqV('assets/cine_bino_entrada/voz_'+f);
const IMG_BINO=imgsFilme(CENAS_BINO.map((c,i)=>'assets/cine_bino_entrada/cena_'+(i+1)+'.jpg'));
// TESTE DOS PREPARATIVOS (pedido 2026-11-20: 'rever a animacao'): vila.html#preparativos abre de dia com as 3 tarefas zeradas.
// NADA e salvo nesse modo (o save de verdade fica intacto); ao recarregar sem o #, volta tudo como estava.
if(REGIAO==='vila'&&location.hash==='#preparativos'){window.__semSalvar=true;JOGO.cap2={fase:'preparo',tarefas:{}};JOGO.bino=Object.assign(JOGO.bino||{},{ativo:true,nivel:Math.max(1,(JOGO.bino||{}).nivel||1)});
  JOGO.vila=Object.assign(JOGO.vila||{},{espada:true,abertura:true});hero.espada=true;hero.x=722;hero.y=700;JOGO.tut=Object.assign(JOGO.tut||{},{andar:true,habilidade:true,missao_npc:true,missao:true,grupo:true,equip:true,hab_nova:true,comida:true,eco:true,luta:true,ressonancia:true});
  setTimeout(()=>aviso('Modo teste dos preparativos: nada é salvo','#ffe27a'),1800);}
if(REGIAO==='vila'&&location.hash==='#cine_bino')setTimeout(()=>tocaFilme(CENAS_BINO,IMG_BINO,()=>{}),1500);   // lab: abre a cutscene direto
const ALTV=new Image();if(V.altar_vazio)ALTV.src=V.altar_vazio.img;let espadaSobe=99;
// (demo 2026-12-05) espera as imagens do filme ate 10 s, mas: uma imagem quebrada (complete sem tamanho) nao segura mais a espera,
// e um ENTER a mais durante a espera nao pede o mesmo filme de novo (o Fenrir chegava a tocar a cena duas vezes)
let filmeEsperando=null;
// ENTRADA SUAVE DA CUTSCENE (2026-12-06, 'termina uma frase e a cutscene entra de um jeito seco, tem que suavizar'): a tela escurece
// devagar (~0,7 s), respira, e a primeira cena aparece saindo do preto (~1,1 s). Um veu preto por cima do jogo (DOM, nao mexe no desenho).
let VEU_FILME=null;
function veuFilme(on){if(!VEU_FILME){VEU_FILME=document.createElement('div');VEU_FILME.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:60';document.body.appendChild(VEU_FILME);}
  VEU_FILME.style.transition=on?'opacity .7s ease-in':'opacity 1.1s ease-out';void VEU_FILME.offsetWidth;VEU_FILME.style.opacity=on?'1':'0';}
function tocaFilme(cenas,imgs,onFim){if(filmeEsperando===cenas)return;filmeEsperando=cenas;const t0=Date.now();aqueceImgs(imgs);aqueceVozes(cenas);veuFilme(true);
  (function vai(){if((imgs.some(i=>!i.complete)&&Date.now()-t0<10000)||Date.now()-t0<950)return setTimeout(vai,100);filmeEsperando=null;tocaFilme0(cenas,imgs,onFim);setTimeout(()=>veuFilme(false),150);})();}
// REVER CUTSCENES (menu -> Sistema, pedido 2026-11-20): as cutscenes do mapa, na ordem da historia. visto(): saves de antes
// desta lista contam pelo progresso; daqui em diante cada uma fica marcada em JOGO.cines quando toca
const FILMES=[
  {id:'intro',nome:'A abertura',c:()=>CENAS_INTRO,i:()=>IMG_INTRO,visto:()=>!!JOGO.vila},
  {id:'espada',nome:'A lâmina no altar',c:()=>CENAS_ESPADA,i:()=>IMG_ESPADA,visto:()=>!!(hero.espada||(JOGO.vila&&JOGO.vila.espada))},
  {id:'bino',nome:'O Bino entra no time',c:()=>CENAS_BINO,i:()=>IMG_BINO,visto:()=>!!(JOGO.bino&&JOGO.bino.ativo)},
  {id:'ordem',nome:'A Ordem do Eclipse',c:()=>CENAS_ORDEM,i:()=>IMG_ORDEM,visto:()=>!!JOGO.ordemSabe},
  {id:'skoll',nome:'O Skoll acorrentado',c:()=>CENAS_SKOLL,i:()=>IMG_SKOLL,visto:()=>typeof estProvas==='function'&&['vencida','feita'].includes(estProvas().skoll)},
  {id:'fenrir',nome:'O Fenrir aparece',c:()=>CENAS_FENRIR,i:()=>IMG_FENRIR,visto:()=>typeof estProvas==='function'&&(['vencida','feita'].includes(estProvas().fenrir)||estadoEcos().tem.includes('lamina'))},
  {id:'fenrir_v',nome:'O Fenrir se junta ao Jux',c:()=>CENAS_FENRIR_V,i:()=>IMG_FENRIR_V,visto:()=>typeof estProvas==='function'&&(estProvas().fenrir==='feita'||estadoEcos().tem.includes('lamina'))},
  {id:'partida',nome:'A partida',c:()=>CENAS_PARTIDA,i:()=>IMG_PARTIDA,visto:()=>!!(JOGO.cap2&&JOGO.cap2.e&&JOGO.cap2.e.partida)},
  {id:'barco',nome:'O barco do Borin',c:()=>CENAS_BARCO,i:()=>(IMG_BARCO&&IMG_BARCO.length===3)?IMG_BARCO:(IMG_BARCO=imgsFilme(CENAS_BARCO.map(x=>'assets/cine_barco/'+x.img+'.jpg'))),visto:()=>!!(JOGO.cap3&&JOGO.cap3.barco)},
  {id:'cristais',nome:'Os sete Cristais',c:()=>CENAS_CRISTAIS,i:()=>IMG_CRISTAIS,visto:()=>!!(JOGO.cap2&&JOGO.cap2.e&&JOGO.cap2.e.cristais)},
  {id:'adeus',nome:'O adeus',c:()=>CENAS_ADEUS,i:()=>IMG_ADEUS,visto:()=>!!(JOGO.cap2&&JOGO.cap2.e&&JOGO.cap2.e.adeus)},
  {id:'preco',nome:'O preço',c:()=>CENAS_PRECO,i:()=>IMG_PRECO,visto:()=>!!(JOGO.cap2&&JOGO.cap2.preco)},
  {id:'ignarok',nome:'O Ignarok',c:()=>CENAS_IGNAROK,i:()=>IMG_IGNAROK,visto:()=>!!(JOGO.cap2&&JOGO.cap2.ignVisto)},
  {id:'ataque',nome:'A aurora preta',c:()=>CENAS_ATAQUE,i:()=>IMG_ATAQUE,visto:()=>!!(JOGO.cap2&&JOGO.cap2.fase&&!['volta','preparo','noite'].includes(JOGO.cap2.fase))},
];
const filmeVisto=f=>!!((JOGO.cines||{})[f.id])||(()=>{try{return f.visto();}catch(e){return false;}})();
function reverFilme(id){const f=FILMES.find(x=>x.id===id);if(!f||!filmeVisto(f))return;tocaFilme(f.c(),f.i(),()=>{});}
function tocaFilme0(cenas,imgs,onFim){{const f=FILMES.find(x=>{try{return x.c()===cenas;}catch(e){return false;}});if(f){JOGO.cines=JOGO.cines||{};JOGO.cines[f.id]=true;}}CENAS=cenas;CENA_IMG=imgs;ab.onFim=onFim;ab.on=true;ab.neve=[];ab.i=0;ab.t=0;ab.fim=0;ab.segura=false;ab.liberado=false;fala=null;abToca();}
function filmeEspada(){tocaFilme(CENAS_ESPADA,IMG_ESPADA,()=>{hero.espada=true;espadaSobe=-.6;salvaVila();clarao=1;hero.olha='baixo';
  for(let i=0;i<40;i++)poeira.push({x:hero.x+rnd(-14,14),y:hero.y-rnd(0,30),vx:rnd(-60,60),vy:rnd(-80,-10),v:0});});}
// (2026-12-06) as musicas das cutscenes so baixam quando a cutscene vai tocar (antes eram ~20 MB baixados em todo mapa)
const MUS_CINE={bino_b:arqM('assets/musica/bino_b'),rio:arqM('assets/musica/musica_rio'),preco_morte:arqM('assets/musica/cine_preco_morte'),preco_luto:arqM('assets/musica/cine_preco_luto'),preco:arqM('assets/musica/cine_preco'),ignarok:arqM('assets/musica/cine_ignarok'),festa:arqM('assets/vila/musica_festival'),ataque:arqM('assets/musica/cine_ataque'),piano:arqM('assets/musica/intro_piano'),epico:arqM('assets/musica/cine_4'),lenda:arqM('assets/musica/espada_lenda'),heroi:arqM('assets/musica/espada_heroi'),bino_a:arqM('assets/musica/bino_a'),skoll:arqM('assets/musica/chefe_skoll'),fenrir:arqM('assets/musica/cine_fenrir'),ordem:arqM('assets/musica/cine_ordem'),bino_b:arqM('assets/musica/bino_b')};
let musAtual=null,musNome=null,drone=null;
function abMusica(nome){   // troca a musica com fusao de 1 s; 'sombrio' = drone grave sintetizado; 'vila' = musica da vila (continua no jogo)
  if(nome===musNome||window.__morta)return;musNome=nome;
  const velha=musAtual;if(velha){let v=velha.volume;const f=setInterval(()=>{v-=.06;if(v<=0){clearInterval(f);velha.pause();}else velha.volume=v;},60);}
  if(drone){const d=drone;d.g.gain.setTargetAtTime(0,AC.currentTime,.4);setTimeout(()=>{try{d.o1.stop();d.o2.stop();}catch(e){}},2000);drone=null;}
  musAtual=null;
  if(nome==='sombrio'&&AC){const g=AC.createGain();g.gain.value=0;g.connect(acSaida(AC));const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;f.connect(g);
    const o1=AC.createOscillator(),o2=AC.createOscillator();o1.type='sawtooth';o2.type='sawtooth';o1.frequency.value=55;o2.frequency.value=55*1.498;o2.detune.value=8;
    o1.connect(f);o2.connect(f);o1.start();o2.start();g.gain.setTargetAtTime(.09,AC.currentTime,.6);drone={g,o1,o2};return;}
  const a=nome==='vila'?MUS:MUS_CINE[nome];if(!a)return;
  try{if(nome!=='vila')a.currentTime=0;a.volume=0;a.play().catch(()=>{});}catch(e){}
  musAtual=a;let v=0;const alvo=nome==='vila'?.42:.55;const f=setInterval(()=>{v+=.05;if(v>=alvo){clearInterval(f);a.volume=alvo;}else a.volume=v;},60);
}
// telepatia dos Ecos (pedido 2026-11-21): eles nao falam em voz alta; quando a fala e de um Eco toca um som mistico
const TELE_SOM={Fenrir:arq('assets/sfx/novos/telepatia_gelo'),Tartarok:arq('assets/sfx/novos/telepatia_natureza')};
const SOM_CINE={ig_rugido:arq('assets/sfx/novos/ignarok_rugido'),ig_rosna:arq('assets/sfx/novos/ignarok_rosna'),ig_punho:arq('assets/sfx/novos/ignarok_punho'),ig_erupcao:arq('assets/sfx/novos/ignarok_erupcao'),ig_queda:arq('assets/sfx/novos/ignarok_queda'),gelo:arq('assets/sfx/novos/magia_gelo'),quebra:arq('assets/sfx/novos/gelo_quebra'),brilho:arq('assets/sfx/novos/magia_brilho'),
  carga:arq('assets/sfx/novos/carga_gelo'),whoosh:arq('assets/sfx/novos/whoosh'),whoosh2:arq('assets/sfx/novos/whoosh2'),impacto:arq('assets/sfx/novos/pedras'),rosna:arq('assets/sfx/novos/lobo_rosna'),uivo:arq('assets/sfx/novos/lobo_uivo'),correntes:arq('assets/sfx/novos/skoll_correntes')};
const ab={on:false,esperando:false,i:0,t:0,fim:0,neve:[]};
let abVista=false;try{abVista=localStorage.getItem('jux_abertura_vista')==='1';}catch(e){}
function abSom(n){if(n==='oinc'){som(OINC[(Math.random()*OINC.length)|0],.8);return;}const a=SOM_CINE[n];if(a)som(a,.7);}
function abComeca(){CENAS=CENAS_INTRO;CENA_IMG=IMG_INTRO;aqueceImgs(IMG_INTRO);aqueceVozes(CENAS_INTRO);ab.onFim=null;ab.on=true;ab.esperando=true;ab.i=0;ab.t=0;ab.fim=0;ab.segura=false;ab.liberado=false;fala=null;
  // (demo) veio do 'Novo jogo' da tela de titulo: se o navegador ja deixa tocar som, pula a tela 'Aperte ENTER' (era uma segunda tela de titulo)
  try{const AC0=new (window.AudioContext||window.webkitAudioContext)();const ok=AC0.state==='running';AC0.close();if(ok&&/[?&]novojogo/.test(location.search))setTimeout(()=>{if(ab.on&&ab.esperando)abToca();},300);}catch(e){}}
function abToca(){ab.esperando=false;ligaAudio();if(MUS)MUS.pause();musNome=null;abMusica(CENAS[0].mus);ab.feitos=new Set();}
function abProxima(){for(const v of Object.values(VOZES))v.pause();ab.i++;ab.t=0;ab.segura=false;ab.liberado=false;ab.feitos=new Set();if(ab.i>=CENAS.length)abTermina();}
// RITMO DAS CUTSCENES (2026-11-21: 'passa tao rapido que nao da tempo de ler; bota continuar, da um enter'): tudo 15% mais lento e
// no fim de cada cena a imagem PARA com 'ENTER > continuar' (na ultima, antes de escurecer). ENTER no meio = vai ao fim da cena.
const VEL_CINE=.85;
const abLimite=c=>ab.i===CENAS.length-1?Math.max(0,c.dur-1.25):c.dur;
function abContinua(){if(!ab.on||ab.esperando)return;const c=CENAS[ab.i];if(!c)return;
  if(ab.segura){ab.segura=false;if(ab.i<CENAS.length-1)abProxima();else{ab.liberado=true;ab.t=abLimite(c)+.01;}som(SOM.ui_mover,.4);return;}
  if(ab.t<.5)return;ab.t=Math.max(ab.t,abLimite(c));}
function abTermina(){if(!ab.on)return;for(const v of Object.values(VOZES))v.pause();ab.on=false;ab.fim=1;
  if(ab.onFim){const f=ab.onFim;ab.onFim=null;if(musNome!=='vila')abMusica('vila');musNome=null;musAtual=null;f();return;}
  try{localStorage.setItem('jux_abertura_vista','1');}catch(e){}abVista=true;
  if(musNome!=='vila'){abMusica('vila');}musNome=null;musAtual=null;
  hero.olha='baixo';comecou=false;}
function abPasso(dt){
  if(ab.fim>0)ab.fim=Math.max(0,ab.fim-dt*.9);   // volta do preto para o mapa devagar
  if(!ab.on||ab.esperando)return;
  const c=CENAS[ab.i];if(!ab.segura){ab.t+=dt*VEL_CINE;if(ab.t>=abLimite(c)&&!ab.liberado){ab.t=abLimite(c);ab.segura=true;ab.espera=0;}}
  else{ab.espera=(ab.espera||0)+dt;if(ab.espera>=2)abContinua();}   // 2026-11-29 ('deixa rolar em tempo real, sem apertar Enter'): a cena para 2 s e segue sozinha
  for(const [tt,n] of c.sons){const k=ab.i+':'+tt;if(ab.t>=tt&&!ab.feitos.has(k)){ab.feitos.add(k);abSom(n);}}
  if(c.vozes)for(const [tt,nm] of c.vozes){const k='z'+ab.i+nm;if(ab.t>=tt&&!ab.feitos.has(k)){ab.feitos.add(k);for(const v of Object.values(VOZES))v.pause();const v=VOZES[nm];if(v)try{v.currentTime=0;v.play().catch(()=>{});}catch(e){}}}
  if(c.voz2){const k='w'+ab.i;if(ab.t>=c.voz2[0]&&!ab.feitos.has(k)){ab.feitos.add(k);const v=VOZES[c.voz2[1]];try{v.currentTime=0;v.play().catch(()=>{});}catch(e){}}}
  if(c.voz){const k='v'+ab.i;if(ab.t>=c.voz[0]&&!ab.feitos.has(k)){ab.feitos.add(k);for(const v of Object.values(VOZES))v.pause();
    const v=VOZES[c.voz[1]];try{v.currentTime=0;v.volume=1;v.play().catch(()=>{});}catch(e){}}}
  abMusica(c.mus);
  {const fala_=(c.voz&&!VOZES[c.voz[1]].paused)||(c.voz2&&!VOZES[c.voz2[1]].paused)||(c.vozes&&c.vozes.some(z=>VOZES[z[1]]&&!VOZES[z[1]].paused));if(musAtual&&musAtual.volume>.05){const alvo=(musNome==='vila'?.42:.55)*(fala_?.5:1);musAtual.volume+=(alvo-musAtual.volume)*Math.min(1,dt*4);}}   // musica abaixa quando tem voz
  if(ab.t>=c.dur&&!ab.segura)abProxima();
  if(Math.random()<dt*40)ab.neve.push({x:rnd(-20,W),y:-6,v:rnd(25,70),s:rnd(1,3),o:rnd(0,6)});
  for(const f of ab.neve){f.y+=f.v*dt;f.x+=Math.sin(t+f.o)*12*dt+18*dt;}ab.neve=ab.neve.filter(f=>f.y<H+8);
}
function abCena(i,alpha,tt){
  const c=CENAS[i],im=CENA_IMG[i];if(!im.complete||!im.naturalWidth)return;
  const p=Math.min(1,tt/c.dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
  const [x0,y0,z0,x1,y1,z1]=c.cam,cx=x0+(x1-x0)*e,cy=y0+(y1-y0)*e,z=z0+(z1-z0)*e;
  const base=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,dw=im.naturalWidth*base,dh=im.naturalHeight*base;
  let ox=W/2-cx*dw,oy=H/2-cy*dh;ox=Math.min(0,Math.max(W-dw,ox));oy=Math.min(0,Math.max(H-dh,oy));
  if(c.treme&&(typeof OPC!=='object'||OPC.tremor)&&tt>=c.treme[0]&&tt<=c.treme[1]){const k=1-(tt-c.treme[0])/(c.treme[1]-c.treme[0]);ox+=rnd(-1,1)*7*k;oy+=rnd(-1,1)*7*k;}
  ctx.globalAlpha=alpha;ctx.drawImage(im,ox,oy,dw,dh);ctx.globalAlpha=1;
}
function abDesenha(){
  if(!ab.esperando&&ab.i>=CENAS.length)return;   // acabou neste quadro
  TELA_BASE(ctx);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(ab.esperando){
    ctx.fillStyle='#03050c';ctx.fillRect(0,0,W,H);
    for(const f of ab.neve){ctx.fillStyle='rgba(230,248,255,.7)';ctx.fillRect(f.x,f.y,f.s,f.s);}
    if(Math.random()<.6)ab.neve.push({x:rnd(-20,W),y:-6,v:rnd(25,70),s:rnd(1,3),o:rnd(0,6)});for(const f of ab.neve){f.y+=f.v/60;f.x+=.3;}ab.neve=ab.neve.filter(f=>f.y<H+8);
    ctx.textAlign='center';ctx.fillStyle='#bff0ff';ctx.font='bold 34px "Trebuchet MS"';ctx.shadowColor='#2a8fd0';ctx.shadowBlur=18;
    ctx.fillText('END GAME',W/2,H/2-20);ctx.shadowBlur=0;
    ctx.globalAlpha=.6+.4*Math.sin(t*3);ctx.font='bold 17px "Trebuchet MS"';ctx.fillStyle='#e8f6ff';ctx.fillText('Aperte ENTER para começar',W/2,H/2+30);ctx.globalAlpha=1;
    return;
  }
  // transicoes suaves (2026-11-20: 'cortes secos'): fusao de 1,3 s entre as cenas com curva suave, a primeira nasce do preto
  // e a ultima escurece ate o preto no fim (antes cortava seco para o mapa)
  const c=CENAS[ab.i],FUS=1.3,lis=u=>u*u*(3-2*u);
  if(ab.i>0&&ab.t<FUS){abCena(ab.i-1,1,CENAS[ab.i-1].dur+ab.t);abCena(ab.i,lis(ab.t/FUS),ab.t);}
  else abCena(ab.i,ab.i===0?lis(Math.min(1,ab.t/1.6)):1,ab.t);
  // efeitos por cena
  if(c.fx==='geada'||c.fx==='vortice'){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(W/2,H/2,20,W/2,H/2,W*.7);
    g.addColorStop(0,`rgba(80,180,255,${.12+.08*Math.sin(t*6)})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
  if(c.fx==='escuro'){ctx.fillStyle=`rgba(120,0,0,${.06+.05*Math.sin(t*2.3)})`;ctx.fillRect(0,0,W,H);}
  if(ab.i===CENAS.length-1&&c.dur-ab.t<1.2){ctx.fillStyle=`rgba(0,0,0,${lis(Math.min(1,1-(c.dur-ab.t)/1.2))})`;ctx.fillRect(0,0,W,H);}
  if(c.flash&&ab.t<c.flash+.5){ctx.fillStyle=`rgba(255,255,255,${Math.max(0,1-(ab.t-c.flash)/.5)})`;ctx.fillRect(0,0,W,H);}
  if(typeof c.extra==='function')c.extra(ab.t,ab.i);   // efeitos desenhados por cima da imagem (cinzas.js: brasas, cinza, a flecha de vento)
  if(c.fx!=='escuro'&&c.fx!=='cinzas')for(const f of ab.neve){ctx.fillStyle='rgba(235,250,255,.75)';ctx.fillRect(f.x,f.y,f.s,f.s);}
  // faixas de cinema
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,34);ctx.fillRect(0,H-34,W,34);
  // legenda: a fala atual digitando
  let at=null;for(const fl of c.falas)if(ab.t>=fl[0])at=fl;
  if(at&&ab.tele!==at){ab.tele=at;if(TELE_SOM[at[1]])som(TELE_SOM[at[1]],.5);}
  if(at){const [tt,quem,txt,tipo]=at,n=Math.floor((ab.t-tt)*38);
    ctx.textAlign='center';
    ctx.font=(quem==='Narrador'?'italic ':'')+'bold 21px "Trebuchet MS"';
    const lin=[];{let cur='';for(const w of txt.split(' ')){const t2=cur?cur+' '+w:w;if(ctx.measureText(t2).width>W-90&&cur){lin.push(cur);cur=w;}else cur=t2;}if(cur)lin.push(cur);}   // fala longa quebra em linhas (antes saia da tela)
    const y=H-62-(lin.length-1)*27;
    ctx.font='bold 15px "Trebuchet MS"';ctx.fillStyle=tipo===4?'#ffa040':tipo===3?'#d6f6ff':tipo===2?'#ff8a8a':tipo===1?'#9fe8ff':quem==='Narrador'?'#d8d8e8':'#ffe27a';
    ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';
    if(quem!=='Narrador'){ctx.strokeText(quem,W/2,y-24);ctx.fillText(quem,W/2,y-24);}
    ctx.font=(quem==='Narrador'?'italic ':'')+'bold 21px "Trebuchet MS"';ctx.fillStyle='#ffffff';let resta=n;lin.forEach((l,k)=>{const sl=l.slice(0,Math.max(0,resta));resta-=l.length+1;ctx.strokeText(sl,W/2,y+k*27);ctx.fillText(sl,W/2,y+k*27);});}
  // as dicas ficam embaixo a ESQUERDA: o canto de baixo a direita e do botao 'Tela cheia (F)' (tela_cheia.js), que cobria o 'continuar'
  if(ab.segura){const a=.55+.45*Math.sin(performance.now()/260);ctx.textAlign='left';ctx.font='bold 17px "Trebuchet MS"';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.globalAlpha=a;ctx.strokeText('ENTER ▶ continuar',16,H-10);ctx.fillStyle='#ffe27a';ctx.fillText('ENTER ▶ continuar',16,H-10);ctx.globalAlpha=1;}
  else{ctx.textAlign='left';ctx.font='12px "Trebuchet MS"';ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillText('ENTER: avançar · ESC: pular tudo',12,H-12);}
  ctx.textAlign='left';
}

addEventListener('keydown',e=>{ligaAudio();const k=e.key.toLowerCase();
  if(typeof teclaFimDemo==='function'&&teclaFimDemo(k)){e.preventDefault();return;}   // a tela de fim da demo (fim_demo.js) segura as teclas
  if(!ab.on&&!fala&&uiTecla(k)){e.preventDefault();return;}
  if(ab.on){e.preventDefault();if(ab.esperando){if(k==='enter'||k===' ')abToca();}else if(k==='escape')abTermina();else if(k==='enter'||k===' '||k==='e')abContinua();return;}
  teclas[k]=true;
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='enter'||k===' '||k==='e'){if(fala)avanca();else if(espadaPerto()){if(NOVO2)filmeEspada();else ganhaEspada();}else if(rapPedraPerto())rapPegaPedra();else if(caoPerto())caoCarinho();else if(perto){if(perto.conv)FALA_COM=perto.id;abreFala(perto.id);}else if(pocoPerto()&&(PAR2.mov&&PAR2.mov.quadros.poco&&PAR2.mov.quadros.poco.cima)){if(Math.hypot(POCO_V.pe[0]-hero.x,POCO_V.pe[1]-hero.y)<4)pocoJa();else{hero.vaiPoco=true;hero.alvo={x:POCO_V.pe[0],y:POCO_V.pe[1]};hero._ad=1e9;hero._at=0;hero.alvoLonge=false;}}else if(bancoPerto()&&!hero.senta)senta(bancoPerto());}});
addEventListener('keyup',e=>{teclas[e.key.toLowerCase()]=false;});
// tecla 'presa' (bug 2026-11-19: 'o boneco sai caminhando sozinho'): se a janela perde o foco com uma tecla apertada, o keyup nunca chega
function soltaTudo(){for(const k in teclas)teclas[k]=false;hero.alvo=null;hero.pontoAlvo=null;}
addEventListener('blur',soltaTudo);document.addEventListener('visibilitychange',()=>{if(document.hidden)soltaTudo();});
// roda do mouse: rola as listas do menu e das lojas
cv.addEventListener('wheel',e=>{if(!uiAberto())return;e.preventDefault();uiTecla(e.deltaY>0?'arrowdown':'arrowup');},{passive:false});
cv.addEventListener('pointerdown',e=>{ligaAudio();if(ab.on){if(ab.esperando)abToca();else abContinua();return;}const r=cv.getBoundingClientRect(),sx=(e.clientX-r.left)*W/r.width,sy=(e.clientY-r.top)*H/r.height;
  if(uiClique(sx,sy))return;
  if(fala){avanca();return;}
  const mx=cam.x+(sx-W/2)/Z,my=cam.y+(sy-H/2)/Z;
  const p=V.pontos.map(q=>[q,Math.hypot(mx-q.x,my-q.y)]).filter(([q,d])=>d<Math.max(q.r,30)+22).sort((a,b)=>a[1]-b[1]).map(a=>a[0])[0];
  if(p&&perto===p){abreFala(p.id);return;}
  if(V.bancos&&PAR2.jux_sentar&&!hero.senta){const bc=V.bancos.filter(b=>!bancoFora(b)).map(b=>[b,Math.hypot(b[0]-mx,b[1]-8-my)]).filter(a=>a[1]<26).sort((a,c)=>a[1]-c[1]).map(a=>a[0])[0];if(bc){senta(bc);return;}}   // clique/toque no banco: vai e senta
  hero.alvo={x:mx,y:my};hero._ad=1e9;hero._at=0;hero.alvoLonge=Math.hypot(mx-hero.x,my-hero.y)>110;hero.pontoAlvo=p||null;});
document.getElementById('voltar').onclick=()=>{location.href=jp('index.html');};
if(!NA_VILA)document.getElementById('abertura').style.display='none';
if(NA_VILA)V.pontos.push({id:'portao',x:722,y:738,r:40});
if(NA_VILA)V.pontos.push(TICO_ALTAR);
const MEMORIAL={id:'memorial',x:742,y:690,r:0};if(NA_VILA)V.pontos.push(MEMORIAL);
if(TICO2_D)V.pontos.push(TICO2);
const MEMORIAL2=V.memorial_manha?{id:'memorial',x:V.memorial_manha[0],y:V.memorial_manha[1],r:0}:null;if(MEMORIAL2)V.pontos.push(MEMORIAL2);
const ATQ_PONTOS=ATQ_LUTAS.map(l=>({id:l.id,x:l.x,y:l.y,r:0}));if(NA_VILA)V.pontos.push(...ATQ_PONTOS);
function atqPontosPasso(){const px=atqProxima();for(const p of ATQ_PONTOS)p.r=(emAtaque()&&px&&px.id===p.id)?46:0;}
document.getElementById('abertura').onclick=e=>{e.stopPropagation();ab.neve=[];abComeca();};

/* ---------- atualizacao */
function passo(dt){
  t+=dt;
  let dx=0,dy=0;
  if(!fala&&!VISTA&&hero.pulo<=0&&!uiAberto()&&!transicao){
    if(teclas['arrowleft']||teclas['a'])dx--;if(teclas['arrowright']||teclas['d'])dx++;
    if(teclas['arrowup']||teclas['w'])dy--;if(teclas['arrowdown']||teclas['s'])dy++;
    if(dx||dy){hero.alvo=null;hero.pontoAlvo=null;}
    else if(hero.alvo){const ax=hero.alvo.x-hero.x,ay=hero.alvo.y-hero.y,d=Math.hypot(ax,ay);if(d<3)hero.alvo=null;else{dx=ax/d;dy=ay/d;}}
  }
  if(hero.alvo){const d=Math.hypot(hero.alvo.x-hero.x,hero.alvo.y-hero.y);   // clicou num lugar que nao se alcanca: desiste em ~1 s (antes andava 'sozinho')
    if(!(d<(hero._ad||1e9)-2)){hero._at=(hero._at||0)+dt;if(hero._at>1.1){hero.alvo=null;hero.pontoAlvo=null;hero._at=0;hero._ad=1e9;}}else{hero._ad=d;hero._at=0;}}
  // mundo novo: SENTAR no banco (V.bancos): ENTER perto de um banco senta; qualquer direcao levanta
  if(hero.colhe){dx=0;dy=0;hero.alvo=null;}
  if(hero.carinho){hero.carinho.t+=dt;dx=0;dy=0;hero.alvo=null;if(hero.carinho.t>=CAR_DUR){hero.olha=hero.carinho.esp?'esquerda':'direita';hero.carinho=null;}}
  if(hero.poco){hero.poco.t+=dt;dx=0;dy=0;hero.alvo=null;if(hero.poco.t>=4.6){hero.olha='cima';hero.poco=null;}}
  folhasChaoAtualiza(dt);repolhosPasso(dt);corvosPasso(dt);if(!ataque2()){passarosAtualiza(dt);vendedoresAtualiza(dt);caoAtualiza(dt);gatoAtualiza(dt);if(MAPA2)andarilhosAtualiza(dt);}   // 5C: no ataque moradores e bichos nao existem (nem miam)
  // 5C: coisas que so existem no mapa de ataque (ex.: a cerquinha e o abrigo novos do portao); 5E-2: e as da manha (V.bloq_manha)
  if(NOVO2){aplicaNoite2();aplicaAtaque2();aplicaManha2();prep2Passo(dt);prep3Passo(dt);prep4Passo(dt);rondaPasso(dt);atq2Passo();if(ataque2()&&V.bloq_ataque)for(const r of V.bloq_ataque)BLOQ2.push(r);if(manha2()&&V.bloq_manha)for(const r of V.bloq_manha)BLOQ2.push(r);}
  // (2026-12-04) esta linha estava colada no fim do comentario acima desde a 5C-2: o porco, as galinhas, a raposa e a agua estavam parados
  if(NOVO2){if(!ataque2()){baconLamaAtualiza(dt);galinhasAtualiza(dt);raposaAtualiza(dt);binoMoradorAtualiza(dt);if(!manha2())falasPracaAtualiza(dt);}bolasVAtualiza(dt);ondasAtualiza(dt);aguaAtualiza(dt);}
  // (2026-12-04, demo) nos mapas novos, saida para um mapa ANTIGO (a Trilha 1 tinha uma para a trilha velha): a neve fechou, volta um passo
  if(MAPA2&&V.saidas&&!transicao)for(const sd of V.saidas)if(/^(trilha|vale|garganta|pico|caverna|vila)[.]html/.test(sd.pagina||'')&&Math.hypot(sd.x-hero.x,sd.y-hero.y)<sd.r+2){
    const dx=hero.x-sd.x,dy=hero.y-sd.y,d=Math.hypot(dx,dy)||1;hero.x=sd.x+dx/d*(sd.r+8);hero.y=sd.y+dy/d*(sd.r+8);hero.alvo=null;hero.pontoAlvo=null;
    if(!window.__neveAvisou||t-window.__neveAvisou>4){window.__neveAvisou=t;aviso('A neve fechou esse caminho.','#c8d8f0');}}
  confereSaidaArmada();
  if(V.saidas&&!hero.saiu&&!transicao&&t>2.2&&saidaArmada)for(const sd of V.saidas)if(sd.pagina&&!(MAPA2&&/^(trilha|vale|garganta|pico|caverna|vila)[.]html/.test(sd.pagina))&&Math.hypot(sd.x-hero.x,sd.y-hero.y)<sd.r){hero.saiu=true;if(sd.pagina==='garganta.html')JOGO.garganta={x:935,y:405};if(sd.pagina==='pico.html')JOGO.pico={x:650,y:990};if(sd.pagina==='caverna.html')JOGO.caverna={x:720,y:420};if(sd.pagina==='vale.html')JOGO.vale={x:REGIAO==='vale1'?740:735,y:REGIAO==='vale1'?560:985};   // do V1 novo chega no meio do Vale antigo (perto do moinho)
       // a Garganta antiga (mapa velho): chega depois da ponte
    try{sessionStorage.setItem('chega2',sd.chega);}catch(e){}vaiPara(sd.pagina);break;}   // mundo novo: andou ate a borda -> o bairro vizinho
  if(hero.vaiPoco){if(teclas['arrowup']||teclas['arrowdown']||teclas['arrowleft']||teclas['arrowright']||teclas['w']||teclas['a']||teclas['s']||teclas['d'])hero.vaiPoco=false;else if(!hero.alvo||Math.hypot(POCO_V.pe[0]-hero.x,POCO_V.pe[1]-hero.y)<4){pocoJa();dx=0;dy=0;}}   // anda ate a frente do poco e so entao bebe   // bebendo agua no poco
  if(hero.vaiSentar){const b=hero.vaiSentar;if((teclas['arrowup']||teclas['arrowdown']||teclas['arrowleft']||teclas['arrowright']||teclas['w']||teclas['a']||teclas['s']||teclas['d']))hero.vaiSentar=null;else if(!hero.alvo||Math.hypot(b[0]-hero.x,b[1]-hero.y)<50){sentaJa(b);dx=0;dy=0;}}   // dx/dy deste quadro ainda eram da caminhada: levantava na hora   // anda ate a frente do banco e senta (ou senta se travou perto)
  if(hero.senta){const S=hero.senta;S.t+=dt;const b=S.b;
    // ENTRA: anda (com a animacao de andar) do chao livre ate o ponto dos pes no banco; ao chegar, vira e senta
    // SAI: levanta e anda do banco ate o chao livre na frente; ao chegar, solta o controle
    const passo=(alvoX,alvoY)=>{const ax=alvoX-hero.x,ay=alvoY-hero.y,d=Math.hypot(ax,ay),m=Math.min(d,VEL*dt);if(d>.01){hero.x+=ax/d*m;hero.y+=ay/d*m;
      if(Math.abs(ax)>Math.abs(ay)*1.2)hero.olha=ax<0?'esquerda':'direita';else hero.olha=ay<0?'cima':'baixo';}return d-m;};
    if(S.fase==='entra'){hero.anda=true;if(passo(b[0],b[1])<.3){S.fase='fica';S.t=0;hero.anda=false;hero.x=b[0];hero.y=b[1];hero.olha=b[2].startsWith('dcima')?'cima':b[2].startsWith('dbaixo')?'baixo':b[2];}}
    else if(S.fase==='fica'&&(dx||dy)&&S.t>.25){S.fase='sai';S.t=0;}
    else if(S.fase==='sai'){const f=frenteBanco(b);hero.anda=true;if(passo(f.x,f.y)<.3){hero.senta=null;hero.anda=false;}}
    dx=0;dy=0;hero.alvo=null;}
  const n=Math.hypot(dx,dy);let moveu=false;
  let emGelo=false;
  // so COMECA a deslizar com o pe inteiro no gelo (2026-11-29: andando na neve da beira ele escorregava para o lago); ja deslizando, segue ate sair do gelo
  const geloInteiro=(x,y)=>naGelo(x,y)&&naGelo(x-8,y)&&naGelo(x+8,y)&&naGelo(x,y-5)&&naGelo(x,y+5);
  if(hero.pulo<=0&&(hero.gv?naGelo(hero.x,hero.y):geloInteiro(hero.x,hero.y))&&!transicao){emGelo=true;   // ---- DESLIZANDO no gelo
    const g=hero.gv||(hero.gv={x:0,y:0});
    hero.empurra=!!(n&&!fala&&!uiAberto());if(hero.empurra){const ac=(teclas['shift']?330:230)*dt;g.x+=dx/n*ac;g.y+=dy/n*ac;}
    g.x*=Math.pow(.42,dt);g.y*=Math.pow(.42,dt);   // atrito baixo: escorrega bastante depois de soltar
    const vm=Math.hypot(g.x,g.y),LIM=190;if(vm>LIM){g.x*=LIM/vm;g.y*=LIM/vm;}
    let nx=hero.x+g.x*dt,ny=hero.y+g.y*dt;
    if(!(naGelo(nx,ny)||livre(nx,ny))){   // bateu na borda: tira o componente que empurra para fora e perde velocidade
      let ex,ey;if(REGIAO==='trilha'){ex=(nx-GELO.x)/(GELO.rx*GELO.rx);ey=(ny-GELO.y)/(GELO.ry*GELO.ry);}else{ex=0;ey=0;for(let k=0;k<12;k++){const a=k*Math.PI/6,px=nx+Math.cos(a)*10,py=ny+Math.sin(a)*10;if(!(naGelo(px,py)||livre(px,py))){ex+=Math.cos(a);ey+=Math.sin(a);}}}   // borda de forma livre: a normal aponta para onde nao da para ir
      const en=Math.hypot(ex,ey)||1,nxn=ex/en,nyn=ey/en,pr=g.x*nxn+g.y*nyn;
      if(pr>0){g.x-=pr*nxn*1.35;g.y-=pr*nyn*1.35;if(pr>60){poeiraNeve(hero.x,hero.y,6);som(PASSOS[1],.5);}}
      nx=hero.x+g.x*dt;ny=hero.y+g.y*dt;if(!(naGelo(nx,ny)||livre(nx,ny))){nx=hero.x;ny=hero.y;}}
    hero.x=nx;hero.y=ny;
    if(vm>14){const ax=Math.abs(g.x),ay=Math.abs(g.y),deLado=hero.olha==='esquerda'||hero.olha==='direita',ql=deLado?ay<ax*1.6:ax>ay*1.6;   // folga: so troca de lado/frente quando a outra direcao manda bem mais
      if(ql){hero.olha=g.x<0?'esquerda':'direita';hero.dir=g.x<0?-1:1;}else hero.olha=g.y<0?'cima':'baixo';}
    if(vm>20){tDesl-=dt;if(tDesl<=0){tDesl=.42-Math.min(.17,vm/900)+Math.random()*.08;const k=(Math.random()*4)|0;som(SOM_DESL[k],Math.min(.55,.12+vm/330));if(!hero.desliza)som(SOM.whoosh,.28);}}else tDesl=0;
    hero.desliza=vm>14?vm:0;hero.anda=false;if(hero.alvo&&Math.hypot(hero.alvo.x-hero.x,hero.alvo.y-hero.y)<16){hero.alvo=null;hero.pontoAlvo=null;}   // toque/clique tambem empurra no gelo (antes so o teclado)
    if(vm>45&&!JOGO.geloVisto&&!fala){JOGO.geloVisto=true;g.x=g.y=0;setTimeout(()=>abreFala('gelo'),350);}   // 1a vez no gelo: o Jux se acha o patinador
    if(hero.desliza&&Math.random()<dt*26){const ang=Math.atan2(-g.y,-g.x)+rnd(-.5,.5);poeira.push({x:hero.x+rnd(-4,4),y:hero.y-1,vx:Math.cos(ang)*rnd(10,40),vy:Math.sin(ang)*rnd(5,20)-rnd(8,24),v:0});}
    if(hero.desliza){hero.gt=(hero.gt||0)+dt;if(hero.gt>.05){hero.gt=0;(hero.rastroG=hero.rastroG||[]).push({x:hero.x,y:hero.y,v:0});}}
    moveu=false;
  }else if(hero.gv){hero.gv=null;hero.desliza=0;}
  if(emGelo){}else if(hero.mato&&MATO){matoPasso(dt);moveu=true;}else if(hero.pulo>0){   // pulo na cerca: arco rapido, passa por cima
    hero.pulo-=dt;const q=1-clamp(hero.pulo/(hero.puloD||PULO),0,1);let qm=q;
    // escalada: o corpo so sobe do meio da animacao (quadros pendurado/puxando); descendo, fica em cima ate o salto e aterrissa na metade
    if(hero.esc==='subir'){const p=clamp((q-.22)/.56,0,1);qm=p*p*(3-2*p);if(q>.3&&!hero.escN){hero.escN=1;poeiraNeve(hero.px0,hero.py1+6,5);}}
    else if(hero.esc==='descer'){qm=clamp((q-.2)/.32,0,1);}
    else if(CER){const a=clamp((q-PULO_AG)/(1-PULO_AG-PULO_AT),0,1);qm=a*a*(3-2*a);hero.puloA=a;}   // agacha parado, voa, aterrissa parado
    hero.x=hero.px0+(hero.px1-hero.px0)*qm;hero.y=hero.py0+(hero.py1-hero.py0)*qm;
    if(hero.esc==='descer'&&q>=.52&&!hero.escN){hero.escN=1;poeiraNeve(hero.x,hero.y,14);som(PASSOS[0],.8);}
    if(hero.pulo<=0){hero.pulo=0;hero.x=hero.px1;hero.y=hero.py1;if(hero.esc==='subir'){hero.olha='cima';som(PASSOS[0],.6);}else if(hero.esc==='descer')hero.olha='baixo';else{poeiraNeve(hero.x,hero.y,10);som(PASSOS[0],.7);}hero.esc=null;hero.puloD=0;hero.puloA=0;}   // pedido do usuario (2026-11-18): o Sir Bacon fica no chiqueiro, nao segue mais o Jux depois do pulo
    moveu=true;
  }else if(n){const hx0=hero.x,hy0=hero.y;hero.direto=false;if(hero._ux0==null||Math.hypot(hero.x-hero._ux0,hero.y-hero._uy0)>12){hero._ux0=hero.x;hero._uy0=hero.y;}else{hero._ux0+=(hero.x-hero._ux0)*.35;hero._uy0+=(hero.y-hero._uy0)*.35;}hero.escorrega=false;dx/=n;dy/=n;hero.lama=naLamaJux(hero.x,hero.y)&&!!(PAR2.mov&&PAR2.mov.quadros.lama);hero.corre=!hero.lama&&!!(teclas['shift']||(hero.alvo&&hero.alvoLonge));const v=(hero.corre?VELC:VEL)*(hero.lama?.55:1)*dt,nx=hero.x+dx*v,ny=hero.y+dy*v*(MAPA2?(hero.corre?.78:.7):1);
    let pp=null,segura=false;
    if(matoTenta(dx,nx,ny))segura=true;   // empurrando a faixa de mato: um instante parado e atravessa
    if(CER){if(!livre(nx,ny)){const rc=rumoCerca(hero.x,hero.y),deFrente=rc&&(dx*rc[0]+dy*rc[1])>.6;   // so pula empurrando a cerca DE FRENTE (andar rente a ela nao pula)
        const p=deFrente?puloCerca(hero.x,hero.y,dx,dy)||puloCerca(hero.x,hero.y,rc[0],rc[1]):null;
        if(p){const dd=dx*rc[0]+dy*rc[1];hero.empurra=(hero.empurra||0)+dt;if(hero.empurra>=(dd>.85?.2:.5))pp=p;else if(dd>.85)segura=true;}else hero.empurra=0;}else hero.empurra=0;}   // 2026-11-28 ("ruim de passar"): andando de LADO para a cerca (subindo o caminho) ele escorrega por ela; so pula empurrando de frente, ou segurando meio segundo   // empurrando a cerca por um instante: pula
    else pp=Math.abs(dx)>.5&&!livre(nx,hero.y)?pouso(hero.x,hero.y,dx>0?1:-1):Math.abs(dy)>.5&&!livre(hero.x,ny)?pousoV(hero.x,hero.y,dy>0?1:-1):null;
    if(pp!==null){hero.empurra=0;   // chegou na cerca andando de lado: pula por cima
      hero.pulo=PULO;hero.puloD=CER?PULO_C:PULO;hero.pulo=hero.puloD;hero.esc=null;hero.escN=0;hero.px0=hero.x;hero.px1=pp.x;hero.py0=hero.y;hero.py1=pp.y;hero.alvo=null;
      if(ESCALAR&&hero.espada&&Math.abs(pp.y-hero.y)>Math.abs(pp.x-hero.x)){hero.esc=pp.y<hero.y?'subir':'descer';hero.puloD=hero.pulo=hero.esc==='subir'?1.05:.8;hero.olha=hero.esc==='subir'?'cima':'baixo';som(SOM.whoosh,.4);}
      else{if(Math.abs(dx)>.5){hero.dir=dx<0?-1:1;}hero.olha=(PAR2.mov&&PAR2.mov.quadros.pulo&&Math.abs(pp.y-hero.y)*1.4>Math.abs(pp.x-hero.x))?(pp.y<hero.y?'cima':'baixo'):hero.dir<0?'esquerda':'direita';som(SOM.whoosh,.55);
      if(!puloFalado&&(NA_VILA||(NOVO2&&!JOGO.puloVisto))){puloFalado=true;if(NOVO2){JOGO.puloVisto=true;salvaJogo();}setTimeout(()=>abreFala('pulo'),450);}}
    }else if(segura){}   // encostado na cerca: um instante parado antes de pular (nao escorrega pelo lado)
    else if(livre(nx,ny)){hero.x=nx;hero.y=ny;moveu=true;hero.direto=true;}
    else if(dx&&livre(nx,hero.y)){hero.x=nx;moveu=true;}
    else if(dy&&livre(hero.x,ny)){hero.y=ny;moveu=true;}
    else{   // quina ou borda torta: procura o lado livre mais perto (ate 14 px) e desliza para la, em vez de travar
      const px=-dy,py=dx;let melhor=(hero.quinaT>t&&hero.quinaSg)?hero.quinaSg:null;
      for(let k=1;k<=40&&!melhor;k++)for(const sg of [1,-1]){if(livre(hero.x+px*sg*k+dx*v,hero.y+py*sg*k+dy*v)){melhor=sg;break;}}
      const tenta=sg=>{const nx2=hero.x+px*sg*v,ny2=hero.y+py*sg*v;
        if(livre(nx2,ny2)){hero.x=nx2;hero.y=ny2;return true;}
        if(px&&livre(nx2,hero.y)){hero.x=nx2;return true;}if(py&&livre(hero.x,ny2)){hero.y=ny2;return true;}return false;};
      if(melhor!==null&&!tenta(melhor)){melhor=null;for(let k=1;k<=40&&melhor===null;k++)for(const sg of [1,-1]){if(livre(hero.x+px*sg*k+dx*v,hero.y+py*sg*k+dy*v)&&tenta(sg)){melhor=sg;break;}}}   // 2026-11-28: o lado lembrado nao anda (prendia o Jux para sempre): procura de novo
      if(melhor!==null){hero.escorrega=true;hero.quinaSg=melhor;hero.quinaT=t+.3;moveu=true;}
    }
    // os moradores tem CORPO (2026-11-20: 'o Jux atravessa as pessoas'): nao entra no corpo de ninguem; escorrega de lado se der
    // e se bater de frente, CONTORNA a pessoa sozinho (2026-11-20: travava atras do Sir Bacon como parede invisivel)
    if(moveu&&npcBloqueia(hero.x,hero.y,hx0,hy0)){const ax=hero.x,ay=hero.y,n=npcBloqueia(ax,ay,hx0,hy0),st=Math.hypot(ax-hx0,ay-hy0)||1;
      const diag=Math.abs(ay-hy0)>.01&&Math.abs(ax-hx0)>.01;   // na diagonal: tenta seguir so num eixo
      if(diag&&!npcBloqueia(ax,hy0,hx0,hy0))hero.y=hy0;
      else if(diag&&!npcBloqueia(hx0,ay,hx0,hy0))hero.x=hx0;
      else{   // de frente: anda de lado (para o lado mais perto da borda do corpo) mantendo o avanco
        const hor=Math.abs(ax-hx0)>=Math.abs(ay-hy0),sg=hor?(hy0>=n.y?1:-1):(hx0>=n.x?1:-1);
        const sx=hor?hx0:hx0+sg*st,sy=hor?hy0+sg*st:hy0;
        if(livre(sx,sy)&&!npcBloqueia(sx,sy,hx0,hy0)){hero.x=sx;hero.y=sy;}
        else{const tx=hor?hx0:hx0-sg*st,ty=hor?hy0-sg*st:hy0;if(livre(tx,ty)&&!npcBloqueia(tx,ty,hx0,hy0)){hero.x=tx;hero.y=ty;}else{hero.x=hx0;hero.y=hy0;moveu=false;}}}}
    if(!moveu)hero.alvo=null;
    if(dx)hero.dir=dx<0?-1:1;
    const ax=Math.abs(dx),ay=Math.abs(dy),hz=dx<0?'esquerda':'direita',vt=dy<0?'cima':'baixo';
    let oIn=hero.olha;if(ax>ay+.3)oIn=hz;else if(ay>ax+.3)oIn=vt;else if(hero.olha!==hz&&hero.olha!==vt)oIn=ax>=ay?hz:vt;   // diagonal: mantem
    let oSl=null;{const mx=hero.x-hero._ux0,my=hero.y-hero._uy0,md=Math.hypot(mx,my);if(moveu&&!hero.direto&&md>.2&&(mx*dx+my*dy)/md<.5)oSl=Math.abs(mx)>Math.abs(my)?(mx<0?'esquerda':'direita'):(my<0?'cima':'baixo');}   // escorregando na quina: olha para onde vai (sem "moonwalk")
    // ENCOSTADO NAS COISAS (2026-11-27, "fica tremendo"): na quina ele alterna quadro sim, quadro nao entre andar direto e
    // escorregar, e virava para um lado e para o outro a cada quadro. Agora: virou para o lado do escorregao, fica assim
    // enquanto a tecla for a mesma; e so troca de lado se o novo lado durar um instante (tecla nova vira na hora)
    const chave=Math.round(dx*4)+','+Math.round(dy*4),novaTecla=chave!==hero.olhaK;hero.olhaK=chave;if(novaTecla){hero._ux0=hero.x;hero._uy0=hero.y;hero.olhaSl=0;}
    let oQ=oSl||oIn;if(oSl){hero.olhaSl=t+.35;}else if(hero.olhaSl>t&&!novaTecla)oQ=hero.olha;
    if(novaTecla||oQ===hero.olha){hero.olha=oQ;hero.olhaN=null;hero.olhaNT=0;}
    else{if(hero.olhaN!==oQ){hero.olhaN=oQ;hero.olhaNT=0;}hero.olhaNT+=dt;if(hero.olhaNT>.14){hero.olha=oQ;hero.olhaN=null;}}
  }
  if(moveu&&hero.pulo<=0&&hero._ux!=null&&Math.hypot(hero.x-hero._ux,hero.y-hero._uy)<.25){hero.pePreso=(hero.pePreso||0)+dt;if(hero.pePreso>.12)moveu=false;}else if(moveu)hero.pePreso=0;   // pe no lugar (empurrando quina): parado, nao "anda no lugar" (com folga: um quadro curto no meio do escorregao nao pisca)
  if(!moveu)hero.escorrega=false;
  const mdReal=hero._ux!=null?Math.hypot(hero.x-hero._ux,hero.y-hero._uy):0;
  hero._ux=hero.x;hero._uy=hero.y;
  hero.anda=moveu&&hero.pulo<=0;
  if(hero.senta&&(hero.senta.fase==='entra'||hero.senta.fase==='sai')){hero.anda=true;hero.corre=false;}   // os passos ate o banco/para fora dele usam a animacao de andar
  if(hero.pulo>0){hero.t+=dt;hero.dist+=VEL*dt;}
  const vv=(hero.corre?VELC:VEL)*(hero.lama?.55:1);
  if(hero.anda){const dv=hero.escorrega?Math.min(vv*dt,mdReal):vv*dt;hero.t+=dt;hero.passo+=dv;hero.dist+=dv;hero.pose=null;hero.parado=0;}else if(hero.pulo<=0&&!fala){hero.parado=(hero.parado||0)+dt;if(hero.parado>7&&!hero.pose&&hero.espada&&!VH)hero.pose='confiante';}   // folha nova de poses (acoes3, cores certas)
  if(hero.anda){
    if(hero.passo>passoDist()){hero.passo=0;hero.lado*=-1;
      const neve=ter(hero.x,hero.y)&2;
      const ponte=naPonte(hero.x,hero.y),k=(Math.random()*4)|0;
      if(hero.lama)som(PASSOS_LAMA[k],.6);else if(ponte)som(PASSOS_MAD[k],.75);else if(neve)som(PASSOS_NEVE[k],hero.corre?.6:.5);else som(PASSOS[k],.4);
      if(neve&&!ponte&&!hero.lama){const hz=hero.olha==='direita'||hero.olha==='esquerda';if(!RAS)pegadas.push({x:hero.x+hero.lado*2.6,y:hero.y-.5,d:hero.dir,v:0,o:hero.olha});
        {let tn=null;for(const q of trilhasNeve)if(Math.abs(q.x-hero.x)<9&&Math.abs(q.y-hero.y)<7){tn=q;break;}
         if(tn){tn.n++;tn.v=0;tn.hz=hero.olha==='direita'||hero.olha==='esquerda';}else trilhasNeve.push({x:hero.x,y:hero.y,n:1,v:0,hz:hero.olha==='direita'||hero.olha==='esquerda'});if(trilhasNeve.length>500)trilhasNeve.shift();}if(!RAS)poeiraNeve(hero.x,hero.y,hero.corre?7:3);}}}
  if(RAS&&hero.anda&&!hero.lama&&(ter(hero.x,hero.y)&2)&&!naPonte(hero.x,hero.y)){hero.pegD=(hero.pegD||0)+(hero.corre?VELC:VEL)*dt;   // RASTRO: um pe de cada vez, passada curta (andando ~7, correndo ~10 unidades)
    if(hero.pegD>(hero.corre?10:7)){hero.pegD=0;hero.pegL=-(hero.pegL||1);const hz=hero.olha==='direita'||hero.olha==='esquerda',l=hero.pegL;
      pegadas.push({x:hero.x+(hz?0:l*2.4),y:hero.y-.5+(hz?l*1.4:0),d:hero.dir,v:0,o:hero.olha,c:!!hero.corre,l});if(hero.corre&&l>0)espirros.push({x:hero.x+(hz?0:l*2.4),y:hero.y-.5+(hz?l*1.4:0),v:0});}}
  if(hero.anda&&hero.corre){hero.rt=(hero.rt||0)+dt;if(hero.rt>.05){hero.rt=0;hero.rastro.push({x:hero.x,y:hero.y,q:quadroHeroi().q});if(hero.rastro.length>4)hero.rastro.shift();}}else hero.rastro.length=0;
  perto=pontoPerto();
  if(hero.pontoAlvo&&hero.alvo){hero.alvo.x=hero.pontoAlvo.x;hero.alvo.y=hero.pontoAlvo.y+4;}   // clicou num morador que anda: o heroi segue ele ate chegar perto
  if(hero.pontoAlvo&&perto===hero.pontoAlvo){if(perto.conv)FALA_COM=perto.id;abreFala(perto.id);}
  {const fx=CAM_FOCO?CAM_FOCO.x:hero.x,fy=CAM_FOCO?CAM_FOCO.y:hero.y-12,k=Math.min(1,dt*CAM_VEL);cam.x+=(fx-cam.x)*k;cam.y+=(fy-cam.y)*k;}
  const hw=W/2/Z,hh=H/2/Z;cam.x=clamp(cam.x,hw,V.w-hw);cam.y=clamp(cam.y,hh,V.h-hh);
  if(fala){const L=fala.linhas[fala.i][1];fala.letras=Math.min(L.length,fala.letras+dt*48*(typeof OPC==='object'?OPC.texto:1));
    // FALAS AUTOMATICAS (2026-11-29): com o texto inteiro na tela, espera o tempo de ler (1,4 s + 55 ms por letra) e passa sozinha; ENTER adianta
    if(fala.letras>=L.length&&!UI.escolha){fala.auto=(fala.auto||0)+dt;if(fala.auto>=1.4+L.length*.055+(papelDaFala()&&papelDaFala().de===fala.i?2.5:0)){fala.auto=0;avanca();}}else if(fala)fala.auto=0;}
  // particulas
  if(NA_VILA&&!FUM)for(const[cx,cy,taxa]of CHAMINES)if(Math.random()<dt*taxa)fumaca.push({x:cx+rnd(-2,2),y:cy,v:0,s:rnd(2.5,4)});
  for(const f of fumaca){f.v+=dt;f.y-=dt*13;f.x+=dt*7+Math.sin(f.v*2)*.2;f.s+=dt*2.6;}
  while(fumaca.length&&fumaca[0].v>3.4)fumaca.shift();
  if(NA_VILA)for(let i=0;i<3;i++)if(Math.random()<dt*14)chamas.push({x:740+rnd(-12,12),y:648,v:0,vx:rnd(-6,6),s:rnd(2,4),q:Math.random()<.25});
  if(NA_VILA&&Math.random()<dt*9)chamas.push({x:1300+rnd(-8,8),y:520,v:0,vx:rnd(-5,5),s:rnd(1.5,3),q:true});
  for(const c of chamas){c.v+=dt;c.y-=dt*(c.q?30:20);c.x+=c.vx*dt;c.s*=1-dt*1.2;}
  for(let i=chamas.length-1;i>=0;i--)if(chamas[i].v>(chamas[i].q?1.3:.75))chamas.splice(i,1);
  for(let i=espirros.length-1;i>=0;i--){espirros[i].v+=dt;if(espirros[i].v>.42)espirros.splice(i,1);}
  for(const p of pegadas)p.v+=dt;while(pegadas.length&&(pegadas[0].v>70||pegadas.length>420))pegadas.shift();
  for(const q of trilhasNeve)q.v+=dt;for(let i=trilhasNeve.length-1;i>=0;i--)if(trilhasNeve[i].v>200)trilhasNeve.splice(i,1);
  for(const p of poeira){p.v+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=40*dt;}while(poeira.length&&poeira[0].v>.6)poeira.shift();
  if(rioPx.length&&!(agTex&&agTex.complete))for(let i=0;i<3;i++)if(Math.random()<dt*20){const k=rioPx[(Math.random()*rioPx.length)|0];brilhoRio.push({x:k%V.w,y:(k/V.w)|0,v:0,l:rnd(3,9)});}
  if(NA_VILA&&emFestival()){festaPoe();festaCeu(dt);vivoPasso(dt);peixePasso(dt);}
  // vila em ataque: os moradores se esconderam (nao aparecem), entao nao andam nem falam em balao (antes o Halvard 'falava' sozinho)
  else if(NA_VILA&&emAtaque()){baloes.length=0;ignCalorPasso();atqMoradoresPasso();}
  else if(lutoAtivo()){baloes.length=0;lutoPasso();peixePasso(dt);}
  else if(NA_VILA){vivoPasso(dt);peixePasso(dt);if(!(emPreparo()&&caca.on))baconPasso(dt);ticoPasso(dt);vovoPasso(dt);if(!(emPreparo()&&!prepFeita('borin')))borinPasso(dt);prepPasso(dt);for(const n of ANDARILHOS)andarilhoPasso(n,dt);}
  seguidorPasso(dt);
  if(!NA_VILA&&typeof passoDescobertas==='function')passoDescobertas();
  if(typeof vidaPasso==='function')vidaPasso(dt);
  if(ENC&&hero.anda&&!transicao){encDist+=vv*dt;while(encDist>=16&&!transicao){encDist-=16;passoEncontro();}}
  for(const b of brilhoRio){b.v+=dt;b.x+=dt*10;b.y-=dt*3;}while(brilhoRio.length&&brilhoRio[0].v>1.4)brilhoRio.shift();
  // sons de ambiente pela distancia
  if(pasG&&PAS){let dm=1e9;for(const B of PAS.b)if(!B.voa)for(const p of B.p)dm=Math.min(dm,Math.hypot(hero.x-p.x,hero.y-p.y));pasG.gain.value+=((ataque2()?0:Math.pow(clamp(1-dm/280,0,1),1.4)*.35)-pasG.gain.value)*Math.min(1,dt*2);}   // (5C: no ataque os passarinhos fugiram)
     // passarinhos ao fundo, mais alto perto de um bando no chao (suave)
  if(ventoG&&typeof VPICO!=='undefined'){const g=VPICO.G,k=Math.min(1,dt*3);ventoG.gain.value+=(.55+.45*g-ventoG.gain.value)*k;uivoG.gain.value+=(.04+.5*g*g-uivoG.gain.value)*k;roncoG.gain.value+=(.25+.45*g-roncoG.gain.value)*k;uivoF.frequency.value+=(300+650*g+60*Math.sin(t*2.3)-uivoF.frequency.value)*k;}   // ventania do Pico: mais forte e mais aguda nas rajadas
  if(riachoG&&V.agua_q&&V.agua_q.pontos){let dm=1e9;for(const p of V.agua_q.pontos)dm=Math.min(dm,Math.hypot(hero.x-p[0],hero.y-p[1]));riachoG.gain.value+=(Math.pow(clamp(1-dm/260,0,1),1.3)*.7-riachoG.gain.value)*.08;}   // mais alto perto da agua
  if(fogoG&&(NOVO2||REGIAO==='garganta1')&&FOGOS_V.length){const [fx,fy]=FOGOS_V[0].lugares[0],d=Math.hypot(hero.x-fx,hero.y-fy);fogoG.gain.value=ataque2()||manha2()?0:Math.pow(clamp(1-d/230,0,1),1.6)*.55;}
  if(fogoG&&ataque2()&&FATQ){let dm=1e9;for(const l of FATQ.lugares)dm=Math.min(dm,Math.hypot(hero.x-l[0],hero.y-l[1]));fogoG.gain.value=Math.pow(clamp(1-dm/200,0,1),1.5)*.6;}   // 5C-3: o crepitar do fogo roxo mais perto   // (5C: no ataque a fogueira esta apagada)
     // suave: alto so perto da fogueira
  if(fogoG&&NA_VILA){const d=Math.hypot(hero.x-515,hero.y-484),df=Math.hypot(hero.x-905,hero.y-440);fogoG.gain.value=clamp(1-d/150,0,1)*.35+clamp(1-df/120,0,1)*.25;}
  if(rioG&&NA_VILA){let dm=1e9;for(let i=0;i<rioPx.length;i+=40){const k=rioPx[i],d=Math.hypot(hero.x-k%V.w,hero.y-((k/V.w)|0));if(d<dm)dm=d;}rioG.gain.value=clamp(1-dm/170,0,1)*.22;}
}
// BOLA DE NEVE do Tico no mundo novo (assets/vila/bola_neve.png = a bola recortada da folha dele, ref/vila2/tico_acoes.png)
const BOLAS_V=[],BOLA_IMG=(()=>{const i=new Image();i.src='assets/vila/bola_neve.png';return i;})();
function bolasVAtualiza(dt){for(let i=BOLAS_V.length-1;i>=0;i--){const b=BOLAS_V[i];b.v+=dt;if(b.v>=b.d){BOLAS_V.splice(i,1);poeiraNeve(b.x1,b.y1+12,14);som(PASSOS_NEVE[0],.5);
  if(Math.hypot(hero.x-b.x1,hero.y-14-b.y1)<10&&!fala&&!baloes.length)balao(hero,'Ei!');}}}
function desenhaBolasV(){if(!BOLA_IMG.complete)return;for(const b of BOLAS_V){const q=b.v/b.d,x=b.x0+(b.x1-b.x0)*q,y=b.y0+(b.y1-b.y0)*q-Math.sin(Math.PI*q)*14;ctx.drawImage(BOLA_IMG,x-2.6,y-2.6,5.2,5.2);}}
function poeiraNeve(x,y,n){for(let i=0;i<n;i++)poeira.push({x:x+rnd(-4,4),y:y-1,vx:rnd(-14,14),vy:rnd(-22,-8),v:0});}

/* ---------- desenho */
// corrida feita por codigo sobre os quadros de caminhada (a folha de corrida tem so 2 poses por lado e "desliza"):
// passada 1,7x mais rapida, corpo inclinado para frente, quique forte a cada passo, casaco esticado (escala), rastro
// azulado atras e neve levantando a cada pisada
// som e pegada a cada pisada: o ciclo tem 2 pisadas
function movJux(){return (!hero.espada&&PAR2.mov_sem)?PAR2.mov_sem:PAR2.mov;}   // SEM ESPADA (2026-11-27): antes de pegar a espada ele usa as folhas *_sem (mesmos movimentos, sem a espada nas costas)
function passoDist(){if(hero.lama&&PAR2.mov&&PAR2.mov.quadros.lama)return 21;   // na lama: 6 quadros a cada 7 px -> uma pisada a cada 3 quadros
  if(hero.corre&&folhaCorrida())return folhaCorrida().ciclos[hero.olha].length/2*PASSO_R;const S=ANDAR[hero.espada?'espada':'sem'],n=S.ciclos[hero.olha].length;return n/2*(hero.corre?PASSO_C:PASSO_A);}
// corrida desenhada (folha de 8 quadros com a passada inteira, ja inclinada e saltando): usada quando existe para a
// direcao; senao a corrida e feita por codigo em cima da caminhada
function folhaCorrida(){const S=ANDAR[hero.espada?'correr_espada':'correr'];return S&&S.ciclos[hero.olha]?S:null;}
function quadroHeroi(){
  let S,q,corre=false;
  if(hero.pulo>0&&hero.esc&&ESCALAR){S=ESCALAR;const qs=S.anims[hero.esc];q=qs[clamp(Math.floor((1-hero.pulo/hero.puloD)*qs.length),0,qs.length-1)];}
  else if(hero.pulo>0&&PAR2.mov&&PAR2.mov.quadros.pulo){S=movJux();const P=S.quadros.pulo,qs=P[hero.olha]||P[hero.dir<0?'esquerda':'direita'];const qf=1-hero.pulo/(hero.puloD||PULO);
    q=CER?(qf<PULO_AG?qs[0]:qf>1-PULO_AT?qs[qs.length-1]:qs[1+Math.min(qs.length-3,Math.floor(hero.puloA*(qs.length-2)))]):qs[Math.min(qs.length-1,Math.floor(qf*qs.length))];}   // mundo novo: pulo do desenho novo (ref/vila2/jux_pulo.png; de lado, de costas e de frente)
  else if(hero.pulo>0){S=hero.espada&&ANDAR.pulo_espada?ANDAR.pulo_espada:ANDAR.pulo;const qs=S.anims[hero.olha==='esquerda'?'esquerda':'direita'];q=qs[Math.min(qs.length-1,Math.floor((1-hero.pulo/PULO)*qs.length))];}
  else if(VH&&hero.espada&&hero.anda){S=VH;const cs=VH.ciclos[hero.olha];q=cs[Math.floor(hero.dist/(hero.corre?PASSO_C:PASSO_A)*.5)%cs.length];corre=hero.corre?'folha':false;}
  else if(PAR2.mov&&(!hero.senta||hero.senta.fase!=='fica')&&!hero.poco&&(!hero.pose||MAPA2)){S=movJux();const Q=S.quadros,o=hero.olha;   // mundo novo: parado, andando e correndo do MESMO desenho (ref/vila2/jux_mov_*.png)
    const vento=(REGIAO==='pico1'||REGIAO==='pico2')&&hero.espada&&Q.vento_andar&&Q.vento_andar[o]&&Q.vento_parado[o]&&!hero.lama;   // 2026-11-30: ventania do Pico (ref/vila2/jux_vento_*.png): braco no rosto e casaco voando
    if(vento&&hero.anda){const cs=Q.vento_andar[o],pa=(o==='baixo'||o==='cima')?56/cs.length:PASSO_A;q=cs[Math.floor(hero.dist/pa)%cs.length];}
    else if(vento){const ps=Q.vento_parado[o];q=ps[Math.floor(t*5)%ps.length];}
    else if(hero.anda&&hero.corre){const cs=Q.correr[o],pr=(o==='baixo'||o==='cima')?10:PASSO_R;q=cs[Math.floor(hero.dist/pr)%cs.length];corre='folha';}
    else if(hero.anda&&hero.lama&&Q.lama&&Q.lama[o]){const cs=Q.lama[o];q=cs[Math.floor(hero.dist/7)%cs.length];}   // na lama: passo pesado da folha da lama
    else if(hero.anda){const cs=Q.andar[o],pa=(o==='baixo'||o==='cima')?56/cs.length:PASSO_A;q=cs[Math.floor(hero.dist/pa)%cs.length];}   // de frente/costas: 8 quadros a 10 por segundo e o passo do tamanho certo (2026-11-26: com 8.6 e .78 a perna andava devagar para o chao que passava = deslizava)
    else{const ps=Q.parado[o];q=ps[Math.floor(t*5)%ps.length];}}
  else if(hero.poco&&PAR2.mov&&PAR2.mov.quadros.poco){S=(movJux().quadros.poco?movJux():PAR2.mov);const qs=S.quadros.poco.cima;q=qs[Math.min(qs.length-1,Math.floor(hero.poco.t/4.6*qs.length))];}
  else if(hero.senta&&hero.senta.fase==='fica'&&PAR2.jux_sentar){const S0=hero.senta,tp=S0.b[2];   // tipos do banco: tools/lab_bancos.py
    let g=tp==='baixo'?'baixo':tp.startsWith('dbaixo')?'dbaixo':tp.startsWith('dcima')?'dcima':'lado';
    const P=(PAR2.jux_sentar_diag&&PAR2.jux_sentar_diag.quadros['fica_'+g])?PAR2.jux_sentar_diag:(!hero.espada&&PAR2.jux_sentar_sem)?PAR2.jux_sentar_sem:PAR2.jux_sentar;S=P;if(!P.quadros['fica_'+g])g='baixo';   // sem espada: folha *_sem
    const qs=P.quadros[(S0.fase==='fica'?'fica_':'desce_')+g]||P.quadros['fica_'+g];
    q=S0.fase==='fica'?qs[Math.floor(t*2.4)%4]:S0.fase==='desce'?qs[Math.min(3,Math.floor(S0.t/.5*4))]:qs[3-Math.min(3,Math.floor(S0.t/.4*4))];
    hero._espelho=tp==='esquerda'||tp.endsWith('_esq');}
  else if(PAR2.correr&&hero.anda&&hero.corre){S=PAR2.correr;const cs=S.quadros[hero.olha]||S.quadros.baixo;q=cs[Math.floor(hero.dist/PASSO_R)%cs.length];corre='folha';}   // mundo novo: corrida adulta
  else if(PAR2.jux&&!hero.anda&&(!hero.pose||!ANDAR.acoes||!ANDAR.acoes.anims[hero.pose]||MAPA2)){S=PAR2.jux;const ps=S.quadros[hero.olha]||S.quadros.baixo;q=ps[Math.floor(t*2.6)%ps.length];}
  else if(VH&&hero.espada&&!hero.pose){S=VH;const ps=VH.parado[hero.olha];q=ps[Math.floor(t*6)%ps.length];}
  else if(hero.anda&&hero.corre&&folhaCorrida()){S=folhaCorrida();const cs=S.ciclos[hero.olha];q=cs[Math.floor(hero.dist/PASSO_R)%cs.length];corre='folha';}
  else if(hero.anda){S=ANDAR[hero.espada?'espada':'sem'];const cs=S.ciclos[hero.olha];corre=hero.corre;q=cs[Math.floor(hero.dist/(corre?PASSO_C:PASSO_A))%cs.length];}
  else if(hero.pose&&ANDAR.acoes&&hero.espada&&ANDAR.acoes.anims[hero.pose]){S=ANDAR.acoes;q=S.anims[hero.pose][0];}   // poses (acoes3) tem a espada nas costas: sem espada fica em pe
  else{S=ANDAR[hero.espada?'espada':'sem'];q=S.anims[hero.olha][0];}
  return{S,q,corre};
}
function quadroDeslize(){const S=folhaCorrida()||ANDAR[hero.espada?'espada':'sem'];const cs=S.ciclos[hero.olha]||S.ciclos.baixo;return {S,q:cs[Math.min(1,cs.length-1)],corre:'folha'};}
const DESL=window.JUX_DESLIZE||null,DESLI=new Image();if(DESL)DESLI.src=DESL.atlas;
const DESL2=window.JUX_DESLIZE2||null,DESL2I=new Image();if(DESL2)DESL2I.src=DESL2.atlas;
const PAT=window.JUX_PATINAR||null,PATI=new Image();if(PAT)PATI.src=PAT.atlas;
function desenhaHeroi(c,alpha,semRastro){if(hero.carinho||hero.colhe)return;   // fazendo carinho: o Jux esta desenhado na cena do cachorro

  const desl=hero.desliza>0;
  if(hero.mato&&MATO&&MATO.empurra&&EMPI.complete){const E=MATO.empurra,q=Math.floor((hero.mato.dist||0)/3.4)%12,d=hero.mato.dir;   // abrindo caminho no mato
    c.save();c.globalAlpha=alpha;c.translate(hero.x,hero.y);c.scale(d*ESC_H,ESC_H);c.drawImage(EMPI,q*E.w,0,E.w,E.h,-E.ancora[0],-E.ancora[1],E.w,E.h);c.restore();return q;}   // entrando/saindo: o Jux andando some aos poucos
  // DESLIZE DO JUX NOVO (ref/vila2/jux_deslizar.png -> tools/cut_deslize2.py -> vila2_deslize.js, 2026-11-29): de lado e de frente;
  // de costas continua a pose por codigo. Rapido = bracos abertos/agachado alternando, medio = agachado, devagar = freando.
  // PATINANDO (2026-11-29, folhas ref/vila2/jux_patinar_*.png -> tools/cut_patinar.py -> vila2_patinar.js): 4 direcoes.
  // Empurrando: ciclo de patinacao (quadros 0-5, uma passada de cada perna); solto e rapido: deslizando baixo (6);
  // perdendo velocidade: freando (7). O corpo inclina de leve para onde vai (suave).
  if(desl&&MAPA2&&PAT&&PATI.complete){const D=PAT,o=D.quadros[hero.olha]?hero.olha:'baixo',fs=D.quadros[o],v=hero.desliza,r=D.r||1;
    const ag=performance.now(),dd=Math.min(.05,(ag-(hero._skT||ag))/1000);hero._skT=ag;const lado=o==='direita'?1:o==='esquerda'?-1:0;
    let q;if(hero.empurra){hero.skF=(hero.skF||0)+dd*7;q=fs[Math.floor(hero.skF)%6];}
    else{q=v>55?fs[6]:fs[7];hero.skF=0;}
    const alvo=lado*Math.min(.07,v/2600)+Math.sin(t*2.1)*.012*Math.min(1,v/80);hero.skL=(hero.skL||0)+(alvo-(hero.skL||0))*Math.min(1,dd*7);const s=ESC_H;
    c.save();c.globalAlpha=alpha;c.translate(hero.x,hero.y);c.rotate(hero.skL);c.scale(s,s);c.drawImage(PATI,(q%(D.cols||1e9))*D.w*r,Math.floor(q/(D.cols||1e9))*D.h*r,D.w*r,D.h*r,-D.ancora[0],-D.ancora[1],D.w,D.h);c.restore();
    return q;}
  if(desl&&DESL&&DESLI.complete&&!MAPA2&&(hero.olha==='direita'||hero.olha==='esquerda')){   // a folha de deslize e do Jux antigo (chibi): no mundo novo usa a pose por codigo ate chegar a folha nova   // folha desenhada do deslize (so de lado; de frente/costas usa a pose por codigo)
    const v=hero.desliza,g=DESL[hero.olha],fr=v>95?g[1+(Math.floor(t*3)%2)]:v>45?g[2]:g[3],sc=ESC_H;
    c.save();c.globalAlpha=alpha;c.translate(hero.x,hero.y);c.scale(sc,sc);c.drawImage(DESLI,fr*DESL.w,0,DESL.w,DESL.h,-DESL.ancora[0],-DESL.ancora[1],DESL.w,DESL.h);c.restore();return fr;}
  const {S,q,corre}=desl?quadroDeslize():quadroHeroi(),s=ESC_H,codigo=corre===true;
  const fase=hero.dist/(corre?PASSO_C:PASSO_A)*Math.PI;
  const quique=hero.anda&&corre!=='folha'?-Math.abs(Math.sin(fase))*(codigo?2.6:.7):hero.pose?0:Math.sin(t*2.2)*.25;
  // a folha de pulo sem espada ja tem a altura desenhada (chao = grama da folha); a com espada ainda usa o arco
  const arco=CER&&hero.pulo>0&&!hero.esc?-Math.sin(Math.PI*(hero.puloA||0))*9:0;   // a folha ja tem a altura do salto; na cerca sobe um pouco mais (passa por cima dela)
  const lado=hero.olha==='direita'?1:hero.olha==='esquerda'?-1:0;
  const incl=codigo?lado*.13:desl?lado*Math.min(.3,hero.desliza/520)+Math.sin(t*3)*.015:0,estica=codigo&&!lado?1+Math.abs(Math.sin(fase))*.05:1;
  // rastro: copias apagadas nas posicoes anteriores
  if(corre&&!semRastro)for(let r=0;r<hero.rastro.length;r++){const p=hero.rastro[r];
    c.save();c.globalAlpha=alpha*.16*(r+1)/hero.rastro.length;
    c.translate(p.x,p.y);c.rotate(incl);c.scale(s,s);c.drawImage(filtrada(S.i,'brightness(1.6) hue-rotate(160deg) saturate(2)'),qX(S,p.q),qY(S,p.q),S.w,S.h,-S.ancora[0],-S.ancora[1],S.w,S.h);c.restore();}
  const esp=hero.senta&&hero._espelho;
  // sentar/levantar suave: desliza do lugar onde estava ate o assento (antes ele 'teleportava' para o banco)
  let sdx=0,sdy=0;if(false){const S0=hero.senta,p=S0.fase==='desce'?Math.min(1,S0.t/.5):1-Math.min(1,S0.t/.4),e=p*p*(3-2*p);sdx=(S0.x0-hero.x)*(1-e);sdy=(S0.y0-hero.y)*(1-e);}
  c.save();c.globalAlpha=alpha;c.translate(hero.x+sdx,hero.y+quique+arco+sdy);c.rotate(incl);c.scale(esp?-s:s,s*estica);
  c.drawImage(S.i,qX(S,q),qY(S,q),S.w,S.h,-S.ancora[0],-S.ancora[1],S.w,S.h);c.restore();
  if(c===ctx)hero._esp={S,q,x:hero.x,y:hero.y+quique+arco,incl,s,estica};   // para a espada incandescente (desenhaEspadaAcesa)
  return q;
}
// ESPADA INCANDESCENTE (pedido do usuario 2026-11-19): no escuro, a lamina da Aurora acende e ilumina o caminho.
// Separa so os pixels da lamina azul de cada quadro da folha (o maior pedaco azul-gelo: os oculos ficam de fora) e
// desenha esse recorte somado e borrado por cima, na mesma posicao do Jux. Devolve o centro da lamina no mapa (para a luz).
function laminaDe(S,q){S._lam=S._lam||{};if(S._lam[q]!==undefined)return S._lam[q];
  if(!S.i.complete){return null;}
  const cv=document.createElement('canvas');cv.width=S.w;cv.height=S.h;const g=cv.getContext('2d');g.drawImage(S.i,qX(S,q),qY(S,q),S.w,S.h,0,0,S.w,S.h);
  const im=g.getImageData(0,0,S.w,S.h),d=im.data,W_=S.w,H_=S.h,m=new Uint8Array(W_*H_);
  for(let i=0;i<W_*H_;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],a=d[i*4+3];m[i]=(a>100&&b>150&&b-r>45&&gg>100)?1:0;}
  // maior componente (4-vizinhos)
  const lab=new Int32Array(W_*H_);let melhor=0,melhorN=0,id=0;
  for(let i=0;i<W_*H_;i++){if(!m[i]||lab[i])continue;id++;let n=0;const pilha=[i];lab[i]=id;
    while(pilha.length){const k=pilha.pop();n++;const x=k%W_,y=(k/W_)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W_||ny>=H_)continue;const j=ny*W_+nx;if(m[j]&&!lab[j]){lab[j]=id;pilha.push(j);}}}
    if(n>melhorN){melhorN=n;melhor=id;}}
  if(melhorN<12){S._lam[q]=null;return null;}
  let sx=0,sy=0;for(let i=0;i<W_*H_;i++){if(lab[i]===melhor){sx+=i%W_;sy+=(i/W_)|0;d[i*4]=170;d[i*4+1]=235;d[i*4+2]=255;d[i*4+3]=255;}else d[i*4+3]=0;}
  g.putImageData(im,0,0);
  // eixo da lamina (componente principal): angulo do cabo para a ponta (a ponta fica para baixo) e comprimento
  const mx=sx/melhorN,my=sy/melhorN;let cxx=0,cyy=0,cxy=0;for(let i=0;i<W_*H_;i++)if(lab[i]===melhor){const x=i%W_-mx,y=((i/W_)|0)-my;cxx+=x*x;cyy+=y*y;cxy+=x*y;}
  let ang=.5*Math.atan2(2*cxy,cxx-cyy);let ux=Math.cos(ang),uy=Math.sin(ang);if(uy<0){ux=-ux;uy=-uy;}
  let lo=1e9,hi=-1e9;for(let i=0;i<W_*H_;i++)if(lab[i]===melhor){const pr=(i%W_-mx)*ux+(((i/W_)|0)-my)*uy;if(pr<lo)lo=pr;if(pr>hi)hi=pr;}
  return S._lam[q]={cv,cx:mx,cy:my,ang:Math.atan2(uy,ux),len:hi-lo};}
const LAM=window.JUX_LAMINA||null,LAMI=new Image();if(LAM)LAMI.src=LAM.atlas;
function desenhaEspadaAcesa(k){const E=hero._esp;if(!E||!hero.espada||k<=.01)return null;const L=laminaDe(E.S,E.q);if(!L)return null;
  // espada acesa DESENHADA (lamina_acesa.js, PROMPTS_TRILHA.md 11): gira e escala o quadro para cobrir a lamina das costas
  if(LAM&&LAMI.complete){const f=Math.floor(t*8)%LAM.n,F=LAM.q[f],ox=-E.S.ancora[0],oy=-E.S.ancora[1];
    // monta (e guarda) a lamina acesa daquele quadro: o desenho girado no angulo da espada e recortado so na parte da espada
    // que aparece (mais uma borda de luz), para nao cobrir o corpo do Jux quando a espada esta atras dele
    E.S._glow=E.S._glow||{};const kq=E.q+'_'+f;let G=E.S._glow[kq];
    if(!G){G=document.createElement('canvas');G.width=E.S.w;G.height=E.S.h;const g=G.getContext('2d');
      const LEN=L.len>=30?L.len:57,esc=LEN/F.len*1.1;
      g.save();g.translate(L.cx,L.cy);g.rotate(L.ang-Math.PI/2);g.scale(esc,esc);g.drawImage(LAMI,f*LAM.w,0,LAM.w,LAM.h,-F.cx,-F.cy,LAM.w,LAM.h);g.restore();
      const mk=document.createElement('canvas');mk.width=E.S.w;mk.height=E.S.h;const m=mk.getContext('2d');
      m.filter='blur(3px)';for(let r=0;r<4;r++)m.drawImage(L.cv,0,0);m.filter='none';m.drawImage(L.cv,0,0);
      g.globalCompositeOperation='destination-in';g.drawImage(mk,0,0);E.S._glow[kq]=G;}
    ctx.save();ctx.translate(E.x,E.y);ctx.rotate(E.incl);ctx.scale(E.s,E.s*E.estica);ctx.globalAlpha=Math.min(1,k*1.25);
    ctx.drawImage(G,ox,oy);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=k*.6;ctx.drawImage(G,ox,oy);ctx.restore();
    return [E.x+(L.cx+ox)*E.s,E.y+(L.cy+oy)*E.s*E.estica];}
  const p=.85+.15*Math.sin(t*7)+.05*Math.sin(t*23);
  ctx.save();ctx.translate(E.x,E.y);ctx.rotate(E.incl);ctx.scale(E.s,E.s*E.estica);ctx.globalCompositeOperation='lighter';
  const ox=-E.S.ancora[0],oy=-E.S.ancora[1];
  ctx.globalAlpha=k*.7*p;ctx.filter='blur(9px)';ctx.drawImage(L.cv,ox,oy);ctx.drawImage(L.cv,ox,oy);
  ctx.globalAlpha=k*.9*p;ctx.filter='blur(4px)';ctx.drawImage(L.cv,ox,oy);ctx.drawImage(L.cv,ox,oy);
  ctx.filter='blur(1.5px)';ctx.globalAlpha=k*p;ctx.drawImage(L.cv,ox,oy);ctx.filter='none';ctx.globalAlpha=k*.8;ctx.drawImage(L.cv,ox,oy);
  ctx.restore();
  return [E.x+(L.cx+ox)*E.s,E.y+(L.cy+oy)*E.s*E.estica];}
const VIS={x0:0,y0:0,x1:1e9,y1:1e9};
function foraTela(x,y,m){return x<VIS.x0-m||x>VIS.x1+m||y<VIS.y0-m||y>VIS.y1+m;}   // parte do mapa visivel no quadro (desenha so o que aparece)
// BAFO FRIO (2026-11-29, "bafo frio saindo da boca do Jux e dos moradores nos mapas de neve"): de tempos em tempos sai uma
// nuvenzinha branca da boca, que sobe e some; correndo, sai mais vezes. So nos mapas novos (todos de inverno).
const BAFOS=[];let bafoUlt=performance.now();
function bafoBocas(){const L=[];const lado=o=>o==='direita'?1:o==='esquerda'?-1:0;
  if(!hero.carinho&&!hero.mato&&!hero.colhe)L.push({id:'jux',x:hero.x,y:hero.y,l:lado(hero.olha),cima:hero.olha==='cima',corre:hero.anda&&hero.corre,alt:hero.esc?0:1});
  for(const o of ANDV)if(o.i&&o.i.complete)L.push({id:o,x:o.x,y:o.y,l:o.dir==='lado'?(o.esq?-1:1):0,cima:o.dir==='costas',corre:false,alt:1});
  if(SEG.ativo&&!SEG.oculto)L.push({id:'seg',x:SEG.x,y:SEG.y,l:0,cima:false,corre:false,alt:1.1});
  return L;}
function desenhaBafos(){if(!MAPA2)return;const agora=performance.now(),dt=Math.min(.1,(agora-bafoUlt)/1000);bafoUlt=agora;
  for(const b of bafoBocas()){const k=b.id;let tm=bafoBocas.t.get(k);if(tm==null){tm=rnd(.5,3);}tm-=dt;
    if(tm<=0&&!b.cima&&b.alt>0){tm=b.corre?rnd(1,1.6):rnd(2.6,4.4);const bx=b.x+b.l*7,by=b.y-46*b.alt;
      for(let i=0;i<3;i++)BAFOS.push({x:bx+b.l*i*2,y:by+i*.5,vx:(b.l?b.l*11:rnd(-3,3))+rnd(-2,2),vy:-rnd(5,9)+(b.l?0:4),t:-i*.09,dur:rnd(1.2,1.6),r0:1.6,r1:rnd(6.5,9)});}
    bafoBocas.t.set(k,tm);}
  ctx.save();for(let i=BAFOS.length-1;i>=0;i--){const p=BAFOS[i];p.t+=dt;if(p.t<0)continue;if(p.t>p.dur){BAFOS.splice(i,1);continue;}
    const u=p.t/p.dur,r=p.r0+(p.r1-p.r0)*Math.sqrt(u),a=.55*(u<.15?u/.15:1-u);p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,`rgba(240,245,252,${a})`);g.addColorStop(1,'rgba(240,245,252,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.283);ctx.fill();}
  ctx.restore();}
bafoBocas.t=new Map();
function desenha(){
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#03050c';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(Z,Z);ctx.translate(-Math.round(cam.x*Z)/Z,-Math.round(cam.y*Z)/Z);
  // OTIMIZACAO (2026-11-19): so o pedaco do mapa que aparece na tela (o mapa inteiro em alta qualidade a cada quadro pesava)
  const vx0=Math.max(0,Math.floor(cam.x-W/(2*Z))-4),vy0=Math.max(0,Math.floor(cam.y-H/(2*Z))-4),vx1=Math.min(V.w,Math.ceil(cam.x+W/(2*Z))+4),vy1=Math.min(V.h,Math.ceil(cam.y+H/(2*Z))+4);
  VIS.x0=vx0;VIS.y0=vy0;VIS.x1=vx1;VIS.y1=vy1;
  ctx.drawImage(MAPA,vx0*K,vy0*K,(vx1-vx0)*K,(vy1-vy0)*K,vx0,vy0,vx1-vx0,vy1-vy0);
  if(BAL.length)desenhaBalancos(vy0,vy1);
  if(ANIM_V.length)desenhaAnimV(vy0,vy1);   // Pico: pinheiros, arbustos e a barraca desenhados na ventania
  desenhaNeveChao();   // area de neve no chao (Casas)
  desenhaOndas();   // brilho na agua do rio (Portao)
  desenhaAguaQuadros();   // agua do corrego (floresta_v4): 8 quadros DESENHADOS trocando (ref/vila2/agua_quadros.png) — nome proprio: ja existe um desenhaAgua (o rio da vila antiga) que passava por cima
  desenhaAguaSprites();   // trilha nova (2026-11-28): riacho vivo so com folhas desenhadas (ondinhas, correnteza, espuma)
  desenhaFolhasChao();   // folhas paradas no chao
  if(!ataque2()&&!manha2())desenhaLuzV();   // (no ataque a fogueira esta apagada: sem a luz laranja) mundo novo: a luz da fogueira piscando no chao (por baixo dos bonecos)
  // aurora ondulando (so se o alto do mapa estiver na tela)
  if(NA_VILA&&vy0<112)for(let y=Math.max(0,Math.floor(vy0/1.5)*1.5);y<Math.min(110,vy1);y+=1.5){const off=Math.sin(y*.11+t*1.6)*1.6,ax=Math.max(0,vx0-4),aw=Math.min(V.w,vx1+4)-ax;ctx.drawImage(MAPA,ax*K,y*K,aw*K,1.5*K,ax+off,y,aw,1.5);}
  // depois de pegar a espada: o altar fica vazio; logo apos a cinematica a espada do desenho sobe num feixe de luz e some
  if(hero.espada&&V.altar_vazio&&ALTV.complete){const p=Math.max(0,Math.min(1,espadaSobe/1.6));
    ctx.save();ctx.globalAlpha=Math.min(1,p*1.6);const A=V.altar_vazio,sk=ALTV.naturalHeight/A.h;   // linha a linha, ondulando junto com a aurora
    for(let y=0;y<A.h;y+=1.5){const yy=A.y+y,off=yy<110?Math.sin(yy*.11+t*1.6)*1.6:0;ctx.drawImage(ALTV,0,y*sk,ALTV.naturalWidth,1.5*sk,A.x+off,yy,A.w,1.5);}ctx.restore();
    if(p<1){const dy=-p*p*70;ctx.save();ctx.globalAlpha=1-p;ctx.drawImage(MAPA,777*K,22*K,31*K,60*K,777,22+dy,31,60);
      ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,22+dy-60,0,90);g.addColorStop(0,'rgba(120,230,255,0)');g.addColorStop(1,`rgba(150,240,255,${.5*(1-p)})`);
      ctx.fillStyle=g;ctx.fillRect(784,-40,18,130);ctx.restore();}}
  // na vila em ataque o desenho ja tem a agua, a forja e as lanternas apagadas (as animacoes azuis/laranja ficariam erradas)
  if(NA_VILA&&!emAtaque()){desenhaAgua();desenhaCascatas();desenhaPeixes();desenhaForja();}
  if(NA_VILA&&(emFestival()||emAtaque()||emManha()))desenhaVentoFesta();   // bandeiras e lanternas do mapa da festa balancando
  // agua do riacho: brilhos correndo
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const b of brilhoRio){ctx.globalAlpha=Math.sin(Math.PI*b.v/1.4)*.55;ctx.fillStyle='#d8f6ff';ctx.fillRect(b.x,b.y,b.l,.8);}
  ctx.globalAlpha=1;
  // luz da fogueira, da forja e das lanternas
  const luz=(x,y,r,cor)=>{if(x+r<VIS.x0||x-r>VIS.x1||y+r<VIS.y0||y-r>VIS.y1)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cor);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
  if(REGIAO==='trilha'){for(const[lx,ly,r_,k]of[[660,92,30,0],[795,92,30,1]])luz(lx,ly,r_+Math.sin(t*2+k)*2,'rgba(120,220,255,.35)');
    luz(1282,300,70+Math.sin(t*1.5)*8,'rgba(110,210,255,.30)');for(const[lx,ly,k]of[[590,930,0],[830,930,1],[640,940,2]])luz(lx,ly,26+Math.sin(t*1.8+k)*3,'rgba(120,220,255,.28)');}
  // vila em ataque: so a luz roxa do fogo (sem lanternas azuis, sem fogueira laranja, sem janelas acesas)
  if(NA_VILA&&emManha()){luz(1302,515,38+Math.sin(t*7)*3,'rgba(255,130,40,.36)');}
  else if(NA_VILA&&emAtaque()){luz(742,648,70+Math.sin(t*9)*5+Math.sin(t*23)*2,'rgba(190,70,255,.40)');for(const[fx,fy,fe]of[...ATQ_TETO,...ATQ_CHAO])luz(fx,fy-16*fe/.4,40*fe/.4+Math.sin(t*8+fx)*3,'rgba(200,60,255,.30)');}
  else if(NA_VILA){luz(740,645,62+Math.sin(t*9)*4+Math.sin(t*23)*2,'rgba(255,150,50,.42)');
  luz(1302,515,38+Math.sin(t*7)*3,'rgba(255,130,40,.36)');
  if(!mapaFesta())for(const[lx,ly,k]of[[602,490,0],[637,505,1],[670,462,2],[812,490,3],[851,480,4],[900,460,5],[930,476,6],[190,515,7],[330,500,8],[405,745,9],[320,822,10],[615,790,11],[855,790,12],[735,182,13],[870,225,14],[848,140,15]])luz(lx,ly,13,`rgba(120,220,255,${.2+.13*Math.sin(t*2+k*1.7)})`);
  // janelas acesas piscando de leve
  }
  if(NA_VILA&&!emAtaque())for(const[wx,wy,k]of[[95,210,0],[430,225,1],[240,385,2],[160,470,3],[240,475,4],[355,450,5],[1060,230,6],[1135,225,7],[1210,255,8],[1405,540,9],[70,350,10]])luz(wx,wy,10,`rgba(255,200,110,${.16+.08*Math.sin(t*1.3+k*2.1)})`);
  // chamas e fagulhas
  if(!emAtaque()&&!emManha())for(const c of chamas){const a=1-c.v/(c.q?1.3:.75);ctx.fillStyle=c.q?`rgba(255,200,90,${a})`:`rgba(255,${120+((1-a)*80)|0},40,${a*.85})`;ctx.beginPath();ctx.arc(c.x,c.y,Math.max(.4,c.s),0,6.283);ctx.fill();}
  ctx.restore();
  if(typeof vidaDesenha==='function')vidaDesenha('chao');   // vida da regiao (vida_garganta.js)
  // pegadas na neve (somem devagar)
  // neve pisada: decalques desenhados (ref/trilha/neve_pisada.png). 1 pisada = pegada; 3+ = trilha batida; 7+ = neve revirada
  if(RAS&&RASI.complete){const w=RAS.w*RAS.s,h=RAS.h*RAS.s;   // pegadas da bota (somem devagar em ~60 s) e a neve espirrando
    for(const p of pegadas){const a=clamp(1-p.v/60,0,1)*Math.min(1,p.v*6+.3);if(a<=0)continue;
      const fr=(p.o==='direita'?4:p.o==='esquerda'?5:p.o==='cima'?(p.l<0?0:1):(p.l<0?2:3))+(p.c?6:0);
      ctx.globalAlpha=a*.92;ctx.drawImage(RASI,fr*RAS.w,0,RAS.w,RAS.h,p.x-w/2,p.y-h/2,w,h);}
    for(const e of espirros){const fr=12+Math.min(5,Math.floor(e.v/.42*6));ctx.globalAlpha=1;ctx.drawImage(RASI,fr*RAS.w,0,RAS.w,RAS.h,e.x-w/2,e.y-h/2-1,w,h);}
    ctx.globalAlpha=1;
  }else if(NEVE&&NEVEI.complete){
    for(const q of trilhasNeve){if(q.n<3)continue;const a=clamp(1-q.v/200,0,1)*.9,fr=q.n>=7?7:(q.hz?4:5);
      ctx.globalAlpha=a;ctx.drawImage(NEVEI,fr*NEVE.w,0,NEVE.w,NEVE.h,q.x-NEVE.w/2,q.y-NEVE.h/2,NEVE.w,NEVE.h);}
    for(const p of pegadas){const a=clamp(1-p.v/70,0,1)*Math.min(1,p.v*4+.35),fr=p.o==='direita'?0:p.o==='esquerda'?1:p.o==='cima'?3:2;
      ctx.globalAlpha=a*.95;ctx.drawImage(NEVEI,fr*NEVE.w,0,NEVE.w,NEVE.h,p.x-NEVE.w/2,p.y-NEVE.h/2,NEVE.w,NEVE.h);}
    ctx.globalAlpha=1;
  }else for(const p of pegadas){const a=clamp(1-p.v/70,0,1);ctx.fillStyle=`rgba(45,80,140,${.4*a})`;ctx.beginPath();ctx.ellipse(p.x,p.y,2.7,1.7,0,0,6.283);ctx.fill();}
  // rastro do deslize no gelo: riscos claros que somem rapido
  if(hero.rastroG){for(const r of hero.rastroG)r.v+=1/60;while(hero.rastroG.length&&hero.rastroG[0].v>2.2)hero.rastroG.shift();
    for(let i=1;i<hero.rastroG.length;i++){const a=hero.rastroG[i-1],b=hero.rastroG[i],o=clamp(1-b.v/2.2,0,1)*.55;ctx.strokeStyle=`rgba(235,248,255,${o})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.strokeStyle=`rgba(255,255,255,${o*.6})`;ctx.beginPath();ctx.moveTo(a.x+1.8,a.y-.8);ctx.lineTo(b.x+1.8,b.y-.8);ctx.stroke();}}
  // fumaca
  for(const f of fumaca){ctx.fillStyle=`rgba(190,200,215,${.32*(1-f.v/3.4)})`;ctx.beginPath();ctx.arc(f.x,f.y,f.s,0,6.283);ctx.fill();}
  // heroi (sem sombra: em Elyria o Jux nao tem sombra) e as frentes por cima dele
  if(NA_VILA&&!mapaFesta()&&hero.y>=520)desenhaLanternas();
  uiMundo();
  const AQ2=ataque2(),M2=manha2();   // 5C: a vila em ataque, sem moradores, sem enfeites e sem a fogueira laranja
  const npcs=[...(TICO2_D&&ticoNoAltar2()?[[TICO2.y,desenhaTico2]]:[]),...(SEG.ativo?[[SEG.y,desenhaSeguidor]]:[]),...(AQ2||M2?[]:VEND).map(v=>[v.y,()=>desenhaVendedor(v)]),...(CAO&&!AQ2?[[CAO.y,desenhaCao]]:[]),...(GATO&&!AQ2?[[GATO.y,desenhaGato]]:[]),...(AQ2?[]:ANDV).map(o=>[o.y,()=>desenhaAndarilho(o)]),...(BACON_L&&!AQ2?[[BACON_L.y,desenhaBaconLama]]:[]),...(AQ2?[]:GALS).map(g=>[g.y,()=>desenhaGalinha(g)]),...(BINM&&!AQ2?[[BINM.y,desenhaBinoMorador]]:[]),...(RAP?[[RAP.est==='dentro'||RAP.est==='espia'||RAP.est==='some'?RAP.boca.y-12:RAP.y,desenhaRaposa]]:[]),...(PAS&&!AQ2&&PAS.i.complete?PAS.b.flatMap(B=>B.p.map(p=>[p.y+(p.h>0?60:0),()=>desenhaPassaro(p,B)])):[]),...(AQ2?atq2Desenhos():[]),...(REP_V&&(AQ2||M2)?REP_V.r.map(c=>[c.y,()=>repolhoDesenha(c)]):[]),...(FATQ&&AQ2?FATQ.lugares.map((l,k)=>[l[3]?l[1]:1e9-3,()=>desenhaFogoAtq(k)]):[]),...(FUMQ&&AQ2?[[1e9-2,desenhaFumacaAtq]]:[]),...(FCH&&(!AQ2||FCH===FCZ)&&FCH.i.complete?FCH.m.filter(m=>m.a>=0).map(m=>[m.y,()=>desenhaMonte(m)]):[]),...(AQ2||M2?[]:FOGOS_V).map((f,i)=>[f.ordem||f.lugares[0][1],()=>desenhaFogoV(i)]),...PANOS_V.map(P=>[P.base,()=>desenhaPanoV(P)]),...(FUMV&&!AQ2&&!M2?[[FOGOS_V.length?FOGOS_V[0].lugares[0][1]-.5:FUMV.y,desenhaFumacaV]]:[]),...(CHAMV&&!AQ2?[[1e9,desenhaChaminesV]]:[]),[1e9-1,desenhaFaiscasB],[1e9-2,desenhaBolasV],...(MT&&MT.tufos&&MATO&&MATO.tufos?MT.tufos.map(u=>[u[1],()=>desenhaTufo(u)]):[]),...(ESPV?[[ESPV.y,desenhaEspadaAltar]]:[]),...(BAND_V&&!AQ2&&!M2?BAND_V.lugares.map((l,i)=>[l[1],()=>desenhaBandeiraV(i)]):[]),...(LANT_V&&!AQ2&&!M2?LANT_V.lugares.map((l,i)=>[341.6,()=>desenhaLanternaV(i)]):[]),...(AQ2?[]:!NA_VILA?[[REGIAO==='caverna2'?HAL_C2[1]:235,desenhaHalvardCaverna],...prep2Desenhos(),...prep3Desenhos(),...prep4Desenhos(),...rondaDesenhos(),...(typeof vidaNpcs==='function'?vidaNpcs():[]),...(typeof cacaDesenhos==='function'?cacaDesenhos():[])]:emAtaque()?[...ataqueDesenhos(),...atqMoradoresDesenhos()]:[[bacon.y,desenhaBacon],[tico.y,desenhaTico],[vovo.y,desenhaVovo],[borin.y,desenhaBorin],...ANDARILHOS.map(n=>[n.y,()=>desenhaAndarilho(n)]),...FIGURANTES.map(f=>[f.y,()=>desenhaFesta(f)]),...prepDesenhos(),...(BAN&&!mapaFesta()?BAN.lugares.map((l,i)=>[l[2]-6,()=>desenhaBandeira(i)]):[]),...(FOG&&!emManha()?FOG.lugares.map((l,i)=>[l[1],()=>desenhaFogo(i)]):[]),...(POS&&!mapaFesta()?POS.lugares.map((l,i)=>[l[1]+l[2]*1.6,()=>desenhaPoste(i)]):[])])].sort((a,b)=>a[0]-b[0]);   // quem esta atras do Jux vem antes
  for(const [y,f] of npcs)if(y<=hero.y)f();
  desenhaHeroi(ctx,1);desenhaBancoFrente();
  const hb=[hero.x-20,hero.y-54,hero.x+20,hero.y];let escondido=false,leve=PANOS_V.some(P=>hero.y<P.base&&hero.y>P.y&&hero.x+10>P.x&&hero.x-10<P.x+P.w);   // atras do pano do estandarte: silhueta fraca
  // frentes por cima do heroi: vao para uma camada separada e ganham um "buraco" transparente e suave em volta dele
  // (arvore, casa ou torre ficam meio transparentes so ali: da para ver o Jux inteiro sem perder o objeto)
  const tr=ctx.getTransform();octx.setTransform(1,0,0,1,0,0);octx.clearRect(0,0,oc.width,oc.height);octx.setTransform(tr);
  const hyD=hero.esc?Math.max(hero.py0,hero.py1)+2:hero.y;   // escalando: fica NA FRENTE do paredao
  const noAr=hero.pulo>0&&(!CER||((hero.puloA||0)>0&&(hero.puloA||0)<.55));   // subindo: passa por cima da cerca; descendo, a cerca volta a cobrir as pernas
  for(const f of FR){if(f.so_ataque&&!pintados2())continue;if(hyD>=baseF(f,hero.x)||(noAr&&f.baixa))continue;   // pulando a cerca baixa: ele passa POR CIMA dela
    
    if(hb[2]<f.x||hb[0]>f.x+f.w||hb[3]<f.y||hb[1]>f.y+f.h){desFrente(ctx,f);continue;}
    if(f.fino){desFrente(ctx,f);if(cobre(f))leve=true;continue;}   // (2026-12-07) mastro fino: fica por cima do Jux e a silhueta azul vem FRACA (o poste aparece atraves dela)
    if(f.baixa||!cobre(f)){desFrente(ctx,f);continue;}
    desFrente(octx,f);escondido=true;}
  if(escondido&&hero.pulo>0&&CER){escondido=false;furo=0;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(oc,0,0);ctx.restore();}   // no ar: sem fantasma
  if(!escondido&&leve)furo=furo>.45?Math.max(.45,furo-.12):Math.min(.45,furo+.12);   // so mastro/pano na frente: silhueta fraca
  else if(escondido){
    furo=Math.min(1,furo+.12);
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(oc,0,0);ctx.restore();   // o objeto inteiro, sem buraco (2026-11-25)
  }else furo=Math.max(0,furo-.12);
  for(const [y,f] of npcs)if(y>hero.y)f();
  // raio-x DEPOIS de todo mundo (antes o Bino, desenhado depois, redesenhava a copa por cima da silhueta do Jux)
  if(furo>0)raioX(tr,hero.x,hero.y,furo,c=>desenhaHeroi(c,1,true));
  if(SEG.ativo&&BIN&&!SEG.oculto&&FR.some(f=>SEG.y<f.base&&SEG.x+14>f.x&&SEG.x-14<f.x+f.w&&SEG.y>f.y&&SEG.y-54<f.y+f.h&&cobre(f,SEG.x,SEG.y))){
    furoB=Math.min(1,furoB+.12);raioX(tr,SEG.x,SEG.y,furoB,c=>{NPC_CTX=c;try{desenhaSeguidor();}finally{NPC_CTX=null;}});}else furoB=Math.max(0,furoB-.12);
  desenhaBolas();
  desenhaCorvos();   // corvos por cima de tudo (voam e pousam nas caveiras)
  desenhaBafos();   // bafo frio saindo da boca (Jux e moradores)
  desenhaCinzasV(1/60);   // 5C: brasas, cinzas e fagulhas no ar (so no ataque)
  desenhaArvoreManha(1/60);desenhaFumacasManha();   // 5E-2: cinza caindo da arvore seca e fumacinha da rachadura do tronco
  desenhaCaindoV(1/60);   // por cima de tudo (cai da copa na frente de quem passa)
  if(typeof desenhaLuzesMapa==='function'&&!ataque2()&&!manha2())desenhaLuzesMapa();   // (2026-12-06) os halos de luz das janelas, fogueiras e lanternas (luzes.js), por cima do Jux tambem
  desenhaAtaqueTopo();   // fogo roxo nos telhados e colunas de fumaca (vila em ataque)
  desenhaEspiritoFenrir();   // o espirito do Fenrir entrando no Jux (depois da cutscene de vitoria)
  desenhaFestaCeu();   // lanternas de papel e fogos de gelo na noite do festival
  if(REGIAO==='praca'&&typeof r9FogosDesenha==='function')r9FogosDesenha();   // fogos do brinde (R9d): por cima da copa da arvore
  // neve levantando nos passos
  ctx.fillStyle='rgba(235,248,255,.9)';for(const p of poeira){ctx.globalAlpha=1-p.v/.6;ctx.fillRect(p.x,p.y,1.2,1.2);}ctx.globalAlpha=1;
  if(NA_VILA){if(hero.y<520&&!mapaFesta())desenhaLanternas();if(!emAtaque())desenhaFumacas();desenhaBrilhos();}
  desenhaCordoes();   // cordoes da festa no alto, por cima de todos
  if(typeof vidaDesenha==='function')vidaDesenha('ar');
  if(typeof cacaRotuloAr==='function')cacaRotuloAr();   // nome do Quadro de Cacadas por cima das frentes (caca.js)
  // "!" em cima do heroi perto de algo
  if(perto&&!fala){const bx=hero.x,by=hero.y-58+Math.sin(t*5)*1.5;ctx.fillStyle='#fff';ctx.strokeStyle='#0a2a4a';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(bx,by,5,6,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#1a4a8a';ctx.font='bold 9px "Trebuchet MS"';ctx.textAlign='center';ctx.fillText('!',bx,by+3);}
  desenhaDicaBorda();
  ctx.restore();
  desenhaBaloes();if(!ab.on&&typeof marcasNoMundo==='function')marcasNoMundo();
  if(typeof desenhaConversa==='function'&&!ab.on)desenhaConversa();   // conversas do grupo andando (conversas.js)
  // neve caindo em camadas (perto cai mais rapido e e maior)
  const ventoF=(typeof VPICO!=='undefined'&&PICO_VENTO.includes(REGIAO))?VPICO.forca():vento;   // Pico (2026-11-30): a neve da tela vem de lado, na forca das rajadas
  const neveImg=REGIAO!=='caverna1'&&REGIAO!=='caverna2'&&REGIAO!=='cinzas'&&REGIAO!=='brasaria'&&typeof desenhaNeveCamadas==='function'&&desenhaNeveCamadas(ventoF);   // (2026-12-06) neve por imagem, em 2 camadas
  if(!neveImg&&REGIAO!=='caverna1'&&REGIAO!=='caverna2')for(const f of flocos){f.y+=f.v*f.z/60;f.x+=Math.sin(t+f.o)*.25*f.z-.15-ventoF*2.4*f.z;if(f.y>H){f.y=-4;f.x=rnd(0,W);}if(f.x<0)f.x=W;
    ctx.fillStyle=(REGIAO==='cinzas'||REGIAO==='brasaria')?`rgba(150,140,140,${.3+.3*f.z})`:`rgba(240,250,255,${.45+.4*f.z})`;ctx.fillRect(f.x,f.y,f.s*f.z,f.s*f.z);}   // trilha das cinzas: cinza caindo
  // vinheta leve
  const vg=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,4,16,.32)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(MAPA2){ctx.save();ctx.globalAlpha=.62;}   // mundo novo (2026-11-26 "tem que ser mais sutil"): avisos menores e meio transparentes
  if(typeof PM==='object'&&PM.on){if(!fala&&!uiAberto()){const d=dicaPesca();if(d)texto(d,W/2,H-20,MAPA2?13:16,'#ffe27a','center');}}   // pescando (pesca.js)
  else if(!fala&&!uiAberto()&&caoPerto())texto('Cachorro  ·  F para fazer carinho',W/2,H-20,MAPA2?13:16,'#e8f6ff','center');   // o cachorro passa na frente dos pontos (ele dorme perto da fogueira)
  else if(perto&&!fala&&!uiAberto())texto(nomePonto(perto.id)+(perto.conv?'  ·  ENTER para conversar':'  ·  ENTER para examinar'),W/2,H-20,MAPA2?13:16,'#e8f6ff','center');
  else if(!fala&&!uiAberto()&&pocoPerto())texto('Poço  ·  ENTER para beber água',W/2,H-20,MAPA2?13:16,'#e8f6ff','center');
  else if(!fala&&!uiAberto()&&bancoPerto())texto('Banco  ·  ENTER para sentar',W/2,H-20,MAPA2?13:16,'#e8f6ff','center');
  else if(rapPedraPerto())texto('E para pegar a pedrinha',W/2,H-20,MAPA2?12:15,'#cfe6f5','center');
  else if(espadaPerto())texto('E para pegar a espada',W/2,H-20,MAPA2?12:15,'#cfe6f5','center');
  else if(hero.senta&&hero.senta.fase==='fica'&&!fala)texto('Setas / WASD para levantar',W/2,H-20,MAPA2?12:15,'#cfe6f5','center');
  if(MAPA2)ctx.restore();
  if(t<6&&!fala&&!(typeof uiAberto==='function'&&uiAberto()))texto('Setas ou WASD para andar',W/2,30,15,`rgba(220,240,255,${clamp(6-t,0,1)})`,'center');
  if(clarao>0){ctx.fillStyle=`rgba(220,245,255,${clarao})`;ctx.fillRect(0,0,W,H);clarao=Math.max(0,clarao-.02);}
  if(VISTA)desenhaVista();
  if(fala)caixaFala();
  uiDesenha();
  desenhaTransicao();desenhaSaindo2();
  if(typeof desenhaFimDemo==='function')desenhaFimDemo();
}
// AVISO DA BORDA (pedido 2026-11-20: 'senao o jogador acha que esta bugado'): perto de uma borda de subir/descer (pulos 'v'),
// aparece 'Aperte ↑ para subir' / 'Aperte ↓ para descer' em cima do Jux e setas piscando na beirada
function dicaBorda(){if(fala||hero.pulo>0||!V.pulos||(typeof uiAberto==='function'&&uiAberto()))return null;
  for(const z of V.pulos){if(z[4]!=='v'||hero.x<z[0]||hero.x>z[2])continue;
    if(hero.y>z[3]&&hero.y<=z[3]+26&&pousoV(hero.x,hero.y,-1))return {z,dir:-1};
    if(hero.y<z[1]&&hero.y>=z[1]-26&&pousoV(hero.x,hero.y,1))return {z,dir:1};}
  return null;}
function desenhaDicaBorda(){const d=dicaBorda();if(!d)return;const {z,dir}=d,pisca=.6+.4*Math.sin(t*6);
  const pular=REGIAO==='vila'||!ESCALAR||!hero.espada,txt='Aperte '+(dir<0?'↑':'↓')+' para '+(pular?'pular':dir<0?'subir':'descer');
  // setas na beirada, na frente do Jux
  const my=(z[1]+z[3])/2;ctx.save();ctx.globalAlpha=pisca;ctx.fillStyle='#ffe27a';ctx.strokeStyle='#2a1a00';ctx.lineWidth=1.2;
  for(let k=0;k<2;k++){const yy=my+dir*(k*7-4)+dir*Math.sin(t*6)*1.5;ctx.beginPath();ctx.moveTo(hero.x-6,yy);ctx.lineTo(hero.x+6,yy);ctx.lineTo(hero.x,yy+dir*6);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.restore();
  // balao com o texto em cima da cabeca
  ctx.save();ctx.font='bold 10px "Trebuchet MS"';const w=ctx.measureText(txt).width+12,bx=hero.x-w/2,by=hero.y-(perto?84:70);
  ctx.fillStyle='rgba(6,16,40,.88)';ctx.strokeStyle='#ffe27a';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(bx,by,w,15,4);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff6c8';ctx.textAlign='center';ctx.fillText(txt,hero.x,by+11);ctx.restore();}
// TUTORIAL (tutorial.js, FICHA_TUTORIAL.md): confere a cada quadro se chegou a hora de alguma dica (cada uma aparece uma vez)
function tutChecaMapa(){if(typeof tutMostra!=='function'||!tutLigado()||fala||ab.on||espF||!comecou||transicao||hero.pulo>0||(typeof uiAberto==='function'&&uiAberto()))return;
  const C=[
    ['andar',()=>true],
    ['habilidade',()=>hero.espada],
    ['missao_npc',()=>NA_VILA&&hero.espada&&typeof POS_NPC==='function'&&typeof marcaMissao==='function'&&Object.entries(POS_NPC()).some(([id,p])=>p&&marcaMissao(id)==='!'&&Math.hypot(p.x-hero.x,p.y-hero.y)<170)],
    ['missao',()=>typeof estMissoes==='function'&&Object.values(estMissoes()).some(m=>m&&m.st)],
    ['grupo',()=>!!(JOGO.bino&&JOGO.bino.ativo)],
    ['equip',()=>Object.keys(JOGO.inv||{}).some(k=>ITENS[k]&&EQUIPAVEL.includes(ITENS[k].tipo)&&qtd(k)>0)],
    ['hab_nova',()=>JOGO.nivel>=5],
    ['comida',()=>Object.keys(JOGO.inv||{}).some(k=>ITENS[k]&&ITENS[k].tipo==='comida'&&qtd(k)>0)],
    ['eco',()=>typeof estadoEcos==='function'&&estadoEcos().tem.length>0],
  ];
  // save de antes do tutorial com o jogo ja andando: o que ele ja viveu conta como visto (sem chuva de dicas)
  if(!JOGO.tut){JOGO.tut={};if(hero.espada){for(const [id,f] of C){try{if(f())JOGO.tut[id]=true;}catch(e){}}JOGO.tut.andar=true;if((JOGO.vitorias||0)>0)JOGO.tut.luta=true;if(JOGO.nivel>=9)JOGO.tut.ressonancia=true;}}
  const abre=aba=>{if(aba==null)return;UI.menu=true;UI.home=false;UI.aba=aba;UI.sel=0;UI.confirmaNovo=false;UI.pisca=performance.now()+3500;};
  for(const [id,f] of C)if(!tutVisto(id)){let ok=false;try{ok=f();}catch(e){}if(ok){tutMostra(id,abre);return;}}}
function texto(s,x,y,size,cor,al){ctx.font=`bold ${size}px "Trebuchet MS"`;ctx.textAlign=al||'left';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,20,.85)';ctx.strokeText(s,x,y);ctx.fillStyle=cor;ctx.fillText(s,x,y);}
/* ---------- retratos na caixa de fala (tools/cut_retratos.py -> vila_retratos.js): 4 expressoes por personagem
   0 normal, 1 feliz, 2 bravo/determinado, 3 surpreso. A linha pode trazer a expressao no 3o campo; senao vem do texto */
const RET=window.JUX_RETRATOS||{},RETI={};for(const k in RET){const i=new Image();i.src=RET[k].atlas;RETI[k]=i;}
const RET_DE={'Presa-Antiga':'presa','Bolotão':'bolotao','Sr. Floco':'bolotao','Capitão':'capitao','Jux':'jux','Vovó Hilda':'vovo','Borin':'borin','Tico':'tico','Ingrid':'ingrid','Oskar':'oskar','Sir Bacon':'bacon','Aurora':'aurora','Halvard':'halvard','Bino':'bino','???':'aurora'};
function expressao(quem,L,e){if(e!==undefined)return e;
  if(/^…|\?!|!\?|O QUE|Finalmente/.test(L))return 3;
  if(/!$/.test(L.trim())&&quem!=='Jux')return /HA|Ha!|hihi|Hihi/.test(L)?1:2;
  if(/Ha|hihi|Hihi|Prazer|gostar|Oinc|Negócio|Gostei|bonito/i.test(L))return 1;
  if(quem==='Aurora'||quem==='???')return /Serve|parceria|Portador/.test(L)?1:0;
  if(quem==='Sir Bacon')return /OINC/.test(L)?2:0;
  return quem==='Jux'?1:0;}
// cenas ilustradas em tela cheia dentro de uma fala (fala.cena): zoom lento e a legenda na caixa
const CENAS_FALA={get reencontro(){return this._r||(this._r=Object.assign(new Image(),{src:'assets/cine_halvard/reencontro.jpg'}));}};   // (2026-12-06) so baixa quando a fala usa
function desenhaCena(){const im=CENAS_FALA[fala.cena];if(!im||!im.complete)return;
  if(fala.cenaT0==null)fala.cenaT0=performance.now();const k=Math.min(1,(performance.now()-fala.cenaT0)/9000),a=Math.min(1,(performance.now()-fala.cenaT0)/500);
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=a;const z=1+.05*k,iw=W*z,ih=iw*im.naturalHeight/im.naturalWidth;
  ctx.drawImage(im,(W-iw)/2,(H-ih)/2-10*k,iw,ih);ctx.restore();}
// PAPEIS NA FALA (2026-11-29): o mapa rasgado do sol negro aparece na tela, por cima do mapa, quando o Jux fala dele
const PAPEL_IMG={get sol_negro(){return this._s||(this._s=Object.assign(new Image(),{src:'assets/vila/mapa_sol_negro.webp?v=1'}));}};   // (2026-12-06) so baixa quando a fala usa
const PAPEL_DE=[['acamp_pista',2,'sol_negro'],['ordem_ve',0,'sol_negro']];
function papelDaFala(){if(!fala||!fala.linhas)return null;for(const [id,de,im] of PAPEL_DE)if(fala.linhas===FALAS[id]&&fala.i>=de)return {im,de};return null;}
function desenhaPapel(){const pp=papelDaFala();if(!pp){if(fala)fala.papelT0=null;return;}const im=PAPEL_IMG[pp.im];if(!im||!im.complete||!im.naturalWidth)return;
  if(fala.papelT0==null){fala.papelT0=performance.now();som(SOM.whoosh,.4);}
  const t=(performance.now()-fala.papelT0)/1000,a=Math.min(1,t/.35),e=1-Math.pow(1-a,3);
  const ih=Math.min(H-175,(W-80)*im.naturalHeight/im.naturalWidth),iw=ih*im.naturalWidth/im.naturalHeight,cx=W/2,cy=12+ih/2+(1-e)*30;
  ctx.save();ctx.fillStyle='rgba(0,0,0,'+(.62*a)+')';ctx.fillRect(0,0,W,H);ctx.globalAlpha=a;
  ctx.translate(cx,cy);ctx.rotate((-2.2+Math.sin(t*.8)*.4)*Math.PI/180);const z=.9+.1*e+.012*Math.min(1,t/8);ctx.scale(z,z);
  ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;ctx.drawImage(im,-iw/2,-ih/2,iw,ih);ctx.restore();}
function caixaFala(){
  if(fala.cena)desenhaCena();
  desenhaPapel();
  const [quem,L,ex]=fala.linhas[fala.i],x=110,y=H-150,w=W-220,h=126;
  if(fala.tele!==fala.i){fala.tele=fala.i;if(TELE_SOM[quem])som(TELE_SOM[quem],.5);}
  let rk=RET_DE[quem];if(rk==='bacon'&&RET.bacon_laco&&(NOVO2||(typeof JOGO==='object'&&JOGO.cap3&&JOGO.cap3.barco)))rk='bacon_laco';   // mundo novo: o Sir Bacon do mapa usa o laco azul desde o comeco   // do Cap. 3 (barco) em diante: o laço azul
  const R=rk&&RET[rk],RI=rk&&RETI[rk];
  ctx.save();ctx.fillStyle='rgba(6,16,40,.9)';ctx.strokeStyle='#8fdcff';ctx.lineWidth=2;
  ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();ctx.stroke();
  // retrato: sai um pouco por cima da caixa, do lado esquerdo; o texto anda para a direita
  let tx=0;
  if(quem==='Fenrir'&&typeof retratoOk==='function'&&retratoOk('lamina')){const rh=124,rx=x+12,ry=y+h-rh-6;ctx.fillStyle='#0c1a3a';ctx.fillRect(rx,ry,rh,rh);ctx.drawImage(RETRATO_ECO.lamina,rx,ry,rh,rh);ctx.strokeStyle='#9fe8ff';ctx.lineWidth=2;ctx.strokeRect(rx,ry,rh,rh);tx=rh+16;}
  if(R&&RI.complete){const q=expressao(quem,L,ex),rh=160,rw=R.w*rh/R.h,rx=x+6,ry=y+h-rh-2;
    const agora=performance.now()/1000;if(fala.ret!==fala.i+quem){fala.ret=fala.i+quem;fala.retT=agora;}
    const a=Math.min(1,(agora-fala.retT)/.18);ctx.save();ctx.globalAlpha=a;
    ctx.save();ctx.beginPath();ctx.roundRect(x,y-40,rw+14,h+40,10);ctx.clip();
    ctx.drawImage(RI,q*R.w,0,R.w,R.h,rx-(1-a)*14,ry,rw,rh);ctx.restore();ctx.restore();tx=rw+6;}
  ctx.font='bold 18px "Trebuchet MS"';const nw=ctx.measureText(quem).width+36;
  ctx.fillStyle='rgba(6,16,40,.95)';ctx.beginPath();ctx.roundRect(x+18+tx,y-18,nw,32,8);ctx.fill();ctx.stroke();
  texto(quem,x+36+tx,y+5,18,COR[quem]||'#fff');
  // texto sempre dentro da caixa (2026-11-20): quebra a fala INTEIRA (as linhas nao pulam enquanto as letras aparecem);
  // se passar de 3 linhas, diminui a letra ate caber
  const larg=w-60-tx;let tam=19,linhas;
  for(;;){ctx.font=tam+'px "Trebuchet MS"';linhas=[];let linha='';
    for(const p of L.split(' ')){const tst=linha?linha+' '+p:p;if(linha&&ctx.measureText(tst).width>larg){linhas.push(linha);linha=p;}else linha=tst;}
    linhas.push(linha);if(linhas.length*tam*1.47<=h-30||tam<=13)break;tam--;}
  const passo=Math.round(tam*1.47),ly0=y+30+Math.round(tam*.95);
  ctx.fillStyle='#f2f8ff';ctx.textAlign='left';let resta=Math.floor(fala.letras);
  linhas.forEach((ln,k)=>{if(resta<=0)return;ctx.fillText(ln.slice(0,resta),x+30+tx,ly0+k*passo);resta-=ln.length+1;});
  if(fala.letras>=L.length){ctx.fillStyle='#8fdcff';ctx.beginPath();const ay=y+h-18+Math.sin(t*6)*2;ctx.moveTo(x+w-30,ay);ctx.lineTo(x+w-18,ay);ctx.lineTo(x+w-24,ay+7);ctx.fill();}
  ctx.restore();
}

let ult=performance.now(),comecou=false,uiCarregado=false;
// PAGINA ESCONDIDA (o site guarda o jogo/laboratorio antigo vivo numa moldura escondida, sem aviso de 'aba escondida'):
// se a tela parou de ser desenhada (requestAnimationFrame parado) por mais de 1 s, cala tudo; quando volta a desenhar, retoma
let ultRAF=0,semRAF=false,tocavamRAF=[];
setInterval(()=>{if(semRAF||!ultRAF)return;if(performance.now()-ultRAF>1000){semRAF=true;
  tocavamRAF=[MUS,VENTO,musAtual,...Object.values(VOZES),...Object.values(MUS_CINE)].filter(a=>a&&!a.paused);paraAudio();
  try{for(const v of Object.values(MUS_CINE))v.pause();if(AC&&AC.state==='running')AC.suspend();}catch(e){}}},300);
// um erro num quadro nao congela mais o jogo: mostra o erro (jogo.js mostraErro) e segue
function zeraCtx(c){try{for(let i=0;i<40;i++)c.restore();c.setTransform(HD,0,0,HD,0,0);c.globalAlpha=1;c.filter='none';c.globalCompositeOperation='source-over';}catch(_){}}
const VMP={t0:0,n:0,lentos:0,ult:0};
function vigiaMapa(now){if(HD===1||!document.hasFocus()||document.hidden){VMP.ult=now;return;}const dt=now-VMP.ult;VMP.ult=now;if(dt>250)return;
  VMP.n++;if(dt>33)VMP.lentos++;if(!VMP.t0)VMP.t0=now;
  if(now-VMP.t0>4000){if(VMP.n>40&&VMP.lentos/VMP.n>.5)try{localStorage.setItem('jux_mapa_leve','1');}catch(e){}VMP.t0=now;VMP.n=0;VMP.lentos=0;}}
function quadro(now){try{quadro0(now);}catch(e){zeraCtx(ctx);if(typeof mostraErro==='function')mostraErro(e);requestAnimationFrame(quadro);}}
function quadro0(now){if(window.__carregando){ult=now;ultRAF=performance.now();requestAnimationFrame(quadro);return;}   // (2026-12-06) ultRAF: a tela de carregar e o tutorial NAO calam a musica ('parece que o jogo travou')
  if(window.__tut){ult=now;ultRAF=performance.now();for(const k in teclas)teclas[k]=false;requestAnimationFrame(quadro);return;}   // cartao do tutorial aberto: jogo pausado
  // LIMITE DE QUADROS (2026-11-20: 'a Twitch trava com o jogo aberto'): no maximo 60 por segundo (monitor de 144 Hz desenhava 144),
  // e 30 quando a janela do jogo nao esta em foco (o jogador olhando outra coisa): sobra placa de video para o resto do PC
  if(now-ult<(document.hasFocus()?12:28)){requestAnimationFrame(quadro);return;}
  vigiaMapa(now);
  if(noiteFade)noiteFadePasso(Math.min(.05,Math.max(0,(now-ult)/1000)));   // 'Naquela noite...' (depois do limite de quadros: conta o tempo uma vez so)
  tutChecaMapa();const dt=Math.max(0,Math.min(.05,(now-ult)/1000));ult=now;
  ultRAF=performance.now();if(semRAF){semRAF=false;if(!window.__morta&&!document.hidden){try{if(AC&&AC.state==='suspended')AC.resume();}catch(e){}for(const x of tocavamRAF)x.play().catch(()=>{});}tocavamRAF=[];}
  if(!uiCarregado&&TER&&!NA_VILA){uiCarregado=true;uiCarrega();if(NOVO2&&window.__novo2){/* jogo novo no mundo novo: deixa a abertura tocar (abVista vem do localStorage) e depois a fala 'inicio' */}else{abVista=true;comecou=true;}
    // robo da demo (2026-12-05): nos bairros novos (NA_VILA e falso) o bloco da vila de baixo nunca rodava -> o Cap. 2 nao comecava ao voltar do Fenrir
    if(NOVO2&&festivalPronto()){JOGO.cap2={fase:'volta'};if(typeof marcaFimCapitulo==='function')marcaFimCapitulo(1);salvaJogo();setTimeout(()=>abreFala('fest_volta'),900);}
    else if(NOVO2&&!JOGO.cap2&&typeof estProvas==='function'&&(estProvas().fenrir==='feita'||provaFenrirEstado()==='tem')&&cap1Trava()&&!JOGO.avisoCap1){JOGO.avisoCap1=true;salvaJogo();setTimeout(()=>falaPendencias('aurora'),900);}
    if(lobosPendentes())setTimeout(()=>aviso('Vasculhe a trilha até achar os lobos de olhos roxos: '+((JOGO.cap1||{}).lobos||0)+'/3','#ffe27a'),1800);
    try{const vl=JSON.parse(localStorage.getItem('jux_volta_luta')||'null');if(vl&&vl.res==='lose_chefe'&&Date.now()-vl.t<120000){localStorage.removeItem('jux_volta_luta');setTimeout(()=>abreFala('derrota_chefe'),700);}}catch(e){}
    // mundo novo: perdeu uma luta na trilha e acordou nas Casas: a Vovo conta que achou e puxou o Jux de volta (2026-11-29)
    try{const vl=JSON.parse(localStorage.getItem('jux_volta_luta')||'null');if(vl&&vl.res==='lose'&&REGIAO==='casas'&&Date.now()-vl.t<120000){localStorage.removeItem('jux_volta_luta');setTimeout(()=>abreFala('derrota_trilha',()=>{if(typeof encheVida==='function')encheVida();aviso('A Vovó cuidou de vocês: HP e MP cheios','#7dffa8');salvaJogo();}),800);}}catch(e){}
    if((REGIAO==='pico'||REGIAO==='pico1'||REGIAO==='pico2')&&!JOGO.picoVista){JOGO.picoVista=true;setTimeout(()=>abreFala('pico_chega'),600);}
    else if((REGIAO==='vale'||REGIAO==='vale1'||REGIAO==='vale2')&&!JOGO.valeVista){JOGO.valeVista=true;setTimeout(()=>abreFala('vale_chega'),500);}
    else if((REGIAO==='garganta'||REGIAO==='garganta1'||REGIAO==='garganta2')&&!JOGO.gargantaVista){JOGO.gargantaVista=true;setTimeout(()=>abreFala(JOGO.ordemSabe?'garganta_chega':'garganta_chega_cedo'),500);}
    else if(REGIAO==='trilha'&&!JOGO.trilhaVista){JOGO.trilhaVista=true;setTimeout(()=>abreFala('trilha_chega'),500);}
    else if((REGIAO==='trilha'||REGIAO==='trilha3')&&(JOGO.provas||{}).acolito==='vencida')setTimeout(()=>abreFala('santuario'),900);   // voltou do Acolito: cena
    else if((REGIAO==='caverna'||REGIAO==='caverna2')&&(JOGO.provas||{}).skoll==='vencida')setTimeout(()=>abreFala('caverna'),900);   // voltou do chefe (camara do Alfa): cena do Halvard
    else if((REGIAO==='caverna'||REGIAO==='caverna1'||REGIAO==='caverna2')&&!JOGO.cavernaVista){JOGO.cavernaVista=true;JOGO.auroraEscuro=true;setTimeout(()=>abreFala('caverna_chega'),600);}
    else if(provaFenrirEstado()==='vencida')setTimeout(()=>abreFala('prova_fenrir'),900);   // voltou da luta: cena da lealdade
    if(typeof regiaoChega==='function')regiaoChega();   // a regiao decide o que acontece ao chegar (cinzas.js)
    if(NOVO2&&JOGO.cap2&&JOGO.cap2.fase==='ataque'){const pv=JOGO.provas||{};JOGO.cap2.lutas=JOGO.cap2.lutas||{};   // 5C-4: voltou de uma luta do ataque
      if(window.__semSalvar){try{Object.assign(JOGO.cap2.lutas,JSON.parse(sessionStorage.getItem('jux_atq_teste')||'{}'));}catch(e){}}
      for(const l of ATQ_LUTAS)if(pv[l.id]==='vencida'&&!JOGO.cap2.lutas[l.id]){JOGO.cap2.lutas[l.id]=true;salvaJogo();
        if(window.__semSalvar)try{sessionStorage.setItem('jux_atq_teste',JSON.stringify(JOGO.cap2.lutas));}catch(e){}
        const ult=atqFeitas()>=3;setTimeout(()=>atqVoltaComeca(l,()=>aviso(ult?'O ataque: 3/3 · Suba ao altar!':'O ataque: '+atqFeitas()+'/3','#ff9ae8')),700);break;}
      // 5D: venceu o Ignarok no altar novo -> a cena do preco (o Halvard). A manha seguinte (5E) ainda nao existe no mundo novo
      if(pv.ignarok==='vencida'&&(!JOGO.cap2.ignVenceu||!JOGO.cap2.preco)&&!window.__precoTocou&&REGIAO==='altar'){window.__precoTocou=true;JOGO.cap2.ignVenceu=true;   // (demo) F5 no meio do filme: toca de novo (antes a historia travava)
        salvaJogo();hero.x=ATQ_IGN[0]-30;hero.y=ATQ_IGN[1]+30;hero.olha='cima';
        setTimeout(()=>tocaFilme(CENAS_PRECO,IMG_PRECO,()=>{JOGO.cap2.halvardMorreu=true;JOGO.cap2.preco=true;salvaJogo();manhaSeguinte2();}),700);}
      else if(pv.ignarok==='vencida'&&JOGO.cap2.preco&&JOGO.cap2.fase==='ataque'&&!window.__precoTocou){window.__precoTocou=true;setTimeout(()=>manhaSeguinte2(),700);}}   // (demo) caiu no 'Na manha seguinte': continua dali
    // quem ja tinha passado do acampamento goblin antes desta cena existir (2026-11-19): ve a explicacao da Ordem uma vez, fora da vila
    if(!NA_VILA&&!JOGO.ordemSabe&&JOGO.cap1&&JOGO.cap1.acamp){let n=0;const tenta=()=>{if(JOGO.ordemSabe)return;if(!fala&&!ab.on&&!uiAberto()&&!transicao)contaOrdem();else if(++n<60)setTimeout(tenta,1000);};setTimeout(tenta,2600);}   // robo 2026-12-05: com fala aberta a cena da Ordem se perdia
    salvaVila();}
  if(!uiCarregado&&TER){uiCarregado=true;uiCarrega();
    // CAPITULO 2: voltando para a vila com o Fenrir, comeca a noite do festival
    if((NA_VILA||NOVO2)&&festivalPronto()){JOGO.cap2={fase:'volta'};if(typeof marcaFimCapitulo==='function')marcaFimCapitulo(1);salvaJogo();setTimeout(()=>abreFala('fest_volta'),900);}
    else if((NA_VILA||NOVO2)&&!JOGO.cap2&&typeof estProvas==='function'&&estProvas().fenrir==='feita'&&cap1Trava()&&!JOGO.avisoCap1){JOGO.avisoCap1=true;salvaJogo();setTimeout(()=>falaPendencias('aurora'),900);}
    if(emFestival())aplicaFestival();
    if(emAtaque())aplicaAtaque();
    if(emManha())aplicaManha();
    if(emAtaque()){const pv=JOGO.provas||{};JOGO.cap2.lutas=JOGO.cap2.lutas||{};
      if(window.__semSalvar){try{Object.assign(JOGO.cap2.lutas,JSON.parse(sessionStorage.getItem('jux_atq_teste')||'{}'));}catch(e){}}
      for(const l of ATQ_LUTAS)if(pv[l.id]==='vencida'&&!JOGO.cap2.lutas[l.id]){JOGO.cap2.lutas[l.id]=true;salvaJogo();
        if(window.__semSalvar)try{sessionStorage.setItem('jux_atq_teste',JSON.stringify(JOGO.cap2.lutas));}catch(e){}
        const ult=atqFeitas()>=3;setTimeout(()=>atqVoltaComeca(l,()=>aviso(ult?'O ataque: 3/3 · Suba ao altar!':'O ataque: '+atqFeitas()+'/3','#ff9ae8')),700);break;}
      // venceu o Ignarok: por enquanto termina aqui (a Parte D vem depois)
      if(pv.ignarok==='vencida'&&(!JOGO.cap2.ignVenceu||!JOGO.cap2.preco)&&!window.__precoTocou){window.__precoTocou=true;JOGO.cap2.ignVenceu=true;salvaJogo();setTimeout(()=>tocaFilme(CENAS_PRECO,IMG_PRECO,precoFim),700);}}
    try{const v=JSON.parse(localStorage.getItem('jux_volta_luta')||'null');if(v&&v.res==='lose_chefe'&&Date.now()-v.t<120000&&emAtaque()){localStorage.removeItem('jux_volta_luta');setTimeout(()=>abreFala('derrota_chefe'),600);}}catch(e){}
    try{const v=JSON.parse(localStorage.getItem('jux_volta_luta')||'null');localStorage.removeItem('jux_volta_luta');if(v&&v.res==='lose'&&Date.now()-v.t<120000)setTimeout(()=>abreFala('derrota'),600);}catch(e){}
    if(JOGO.vila){abVista=true;comecou=true;
      }}
  if(!comecou&&TER&&MAPA.complete&&!ab.on){
    if(!abVista&&!ab.fim){abComeca();}
    else{comecou=true;setTimeout(()=>{abreFala('inicio');salvaVila();},400);}}
  if(ab.on){t+=dt;abPasso(dt);if(ab.on){TELA_BASE(ctx);abDesenha();requestAnimationFrame(quadro);return;}}
  abPasso(dt);passo(dt);TELA_BASE(ctx);desenha();
  if(ab.fim>0){TELA_BASE(ctx);ctx.fillStyle=`rgba(0,0,0,${ab.fim})`;ctx.fillRect(0,0,W,H);}
  requestAnimationFrame(quadro);}
if(typeof regiaoInit==='function')regiaoInit();   // a regiao completa NOMES, FALAS, retratos, sons e filmes (cinzas.js)
requestAnimationFrame(quadro);
