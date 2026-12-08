/* ============ Jux e a Lâmina de Gelo — dados e progresso compartilhados (vila.html e index.html) ============
   ITENS: catálogo (consumíveis, comidas, equipamentos, afiações da Aurora)
   LOJAS: o que cada morador vende
   JOGO: o save (localStorage 'jux_save'): nível, EXP, gil, inventário, equipamento, buffs de comida,
         itens do mapa já pegos, posição na vila, espada, abertura vista
   statusJux(): atributos do nível + equipamento + afiação + comida */
// SONS REAPROVEITADOS (2026-12-05, demo): o jogo toca cada som com a.cloneNode() — um <audio> novo a cada passo, golpe e clique.
// Agora o clone volta para uma reserva quando termina: o mesmo som reusa um elemento livre (ate 8 por som); se todos estiverem
// tocando, cria um novo como antes. Um elemento so volta a ficar livre quando o som TERMINA sozinho (ended): loops e sons parados no meio nunca sao reusados (o codigo ainda pode mexer neles).
(function(){if(typeof HTMLAudioElement==='undefined'||HTMLAudioElement.prototype.__pool)return;
  const cl=Node.prototype.cloneNode,P=new Map();HTMLAudioElement.prototype.__pool=true;
  HTMLAudioElement.prototype.cloneNode=function(deep){const src=this.currentSrc||this.src;if(!src||this.__dePool)return cl.call(this,deep);
    let L=P.get(src);if(!L){L=[];P.set(src,L);}
    for(const c of L)if(c.__livre){c.__livre=false;c.onended=null;try{c.currentTime=0;}catch(e){}c.playbackRate=1;c.volume=this.volume;c.muted=this.muted;c.loop=false;return c;}
    const c=cl.call(this,deep);if(L.length<8){c.__dePool=true;c.__livre=false;const solta=()=>{c.__livre=true;};c.addEventListener('ended',solta);c.addEventListener('error',solta);L.push(c);}
    return c;};})();

'use strict';
// DEMO (2026-12-04): a versao para os amigos vai ate o fim do Capitulo 2 (o Capitulo 3 fica fechado: 'em breve'). false = jogo inteiro
const DEMO=true;
// coisas de teste (botao da musica, laboratorio, explorar a vila antiga) so aparecem com localStorage jux_dev=1
const DEV=(()=>{try{return !DEMO||localStorage.getItem('jux_dev')==='1';}catch(e){return !DEMO;}})();
// SAVE DOS LABORATORIOS (2026-11-29, 'tira o nivel 99 e o Felipe, vou testar a progressao'): o lobo_lab e o efeitos_lab trocam o
// jux_save por um de teste (nivel 99, time cheio) e guardam o de verdade em jux_save_lab_backup; antes so devolviam quando a
// pagina do lab abria de novo. Agora qualquer pagina do jogo (fora da luta e dos labs) devolve o save verdadeiro.
try{if(!/batalha\.html|_lab\.html/.test(location.pathname)){const b=localStorage.getItem('jux_save_lab_backup');
  if(b!==null){if(b==='')localStorage.removeItem('jux_save');else localStorage.setItem('jux_save',b);localStorage.removeItem('jux_save_lab_backup');localStorage.removeItem('jux_encontro');}}}catch(e){}
// IMAGEM QUEBRADA NAO TRAVA O JOGO (2026-11-20: erro 'HTMLImageElement ... broken state' quando o navegador usava uma pagina
// guardada de uma versao anterior que pedia uma imagem que nao existia mais): desenhar uma imagem que falhou vira 'nao desenha nada'
(function(){const P=CanvasRenderingContext2D.prototype,d=P.drawImage;
  P.drawImage=function(img){if(img&&img.tagName==='IMG'&&img.complete&&img.naturalWidth===0)return;return d.apply(this,arguments);};})();

const ITENS={
  // --- poções (Vovó Hilda)
  elixir:  {nome:'Elixir',          tipo:'consumivel',preco:0,venda:150,cor:'#ffd36a',desc:'Recupera todo o HP, todo o MP e cura os estados ruins.',cura:99999,mp:9999,curaEst:'todos'},
  repelente:{nome:'Repelente',tipo:'consumivel',preco:60,cor:'#c8b0ff',desc:'Fora da vila: nada de lutas por 120 passos.',repele:120},
  pocao:   {nome:'Poção',          tipo:'consumivel',preco:50, cor:'#7dffa8',desc:'Recupera 150 HP de um aliado.',cura:150},
  hipocao: {nome:'Hi-Poção',       tipo:'consumivel',preco:150,cor:'#3fe08a',desc:'Recupera 400 HP de um aliado.',cura:400},
  eter:    {nome:'Éter',           tipo:'consumivel',preco:120,cor:'#7fc8ff',desc:'Recupera 40 MP de um aliado.',mp:40},
  antidoto:{nome:'Antídoto',       tipo:'consumivel',preco:30, cor:'#b07cff',desc:'Cura Veneno.',curaEst:['veneno']},
  colirio: {nome:'Colírio',        tipo:'consumivel',preco:30, cor:'#9fe8ff',desc:'Cura Cegueira.',curaEst:['cego']},
  ecoervas:{nome:'Eco-Ervas',      tipo:'consumivel',preco:40, cor:'#7fbf7a',desc:'Cura Silêncio.',curaEst:['silencio']},
  remedio: {nome:'Remédio',        tipo:'consumivel',preco:120,cor:'#ffd36a',desc:'Cura todos os estados ruins.',curaEst:'todos'},
  fenix:   {nome:'Pena de Fênix',  tipo:'consumivel',preco:300,cor:'#ff9a4a',desc:'Revive um aliado caído com 25% do HP.',revive:.25},
  unguento_frio:{nome:'Unguento Frio',tipo:'consumivel',preco:45,cor:'#9fe0ff',desc:'Pomada gelada do Tibério. Cura Queimadura.',curaEst:['queimadura']},   // Cap. 3, trilha das cinzas
  // --- comidas (Ingrid): efeito por algumas batalhas
  pao_mel: {nome:'Pão de Mel',          tipo:'comida',preco:40, cor:'#f2c45a',desc:'+10% de ATQ por 3 batalhas.',buff:{atk:.10},lutas:3},
  ensopado:{nome:'Ensopado de Raiz-de-Neve',tipo:'comida',preco:70,cor:'#c98a4a',desc:'+15% de HP máximo por 3 batalhas.',buff:{hp:.15},lutas:3},
  torta:   {nome:'Torta de Frutas Silvestres',tipo:'comida',preco:90,cor:'#c2457a',desc:'+15% de ATQ.M e +10% de MP máximo por 3 batalhas.',buff:{atkm:.15,mp:.10},lutas:3},
  cha:     {nome:'Chá de Pinheiro',     tipo:'comida',preco:30, cor:'#7fbf7a',desc:'+10% de DEF e DEF.M por 3 batalhas.',buff:{def:.10,defm:.10},lutas:3},
  // --- armas (Borin): so mudam os status, o Jux continua com a Aurora na mao. A Aurora e a arma de base (ATQ 24, ATQ.M 20)
  esp_ferro:   {nome:'Espada de Ferro', tipo:'arma',preco:390, req:{nivel:5}, cor:'#a9b4c4',desc:'ATQ +6.',bonus:{atk:6}},
  esp_runica:  {nome:'Espada Rúnica',   tipo:'arma',preco:910, req:{nivel:9}, cor:'#b49aff',desc:'ATQ +4, ATQ.M +10, MP +6.',bonus:{atk:4,atkm:10,mp:6}},
  esp_aco:     {nome:'Espada de Aço',   tipo:'arma',preco:1430,req:{nivel:12}, cor:'#c8d4e4',desc:'ATQ +14, Crítico +1%.',bonus:{atk:14,crit:1}},
  esp_boreal:  {nome:'Espada Boreal',   tipo:'arma',preco:3640,req:{nivel:20}, cor:'#8fe9ff',desc:'ATQ +28, ATQ.M +10.',bonus:{atk:28,atkm:10}},
  // --- marretas do Bino (Borin): so o Bino usa (para:'bino'); a Marreta de Pedra dele e a arma de base (como a Aurora do Jux)
  mar_ferro:   {nome:'Marreta de Ferro', tipo:'arma',para:'bino',preco:420, req:{nivel:5}, cor:'#a9b4c4',desc:'Só o Bino. ATQ +7.',bonus:{atk:7}},
  mar_runica:  {nome:'Marreta Rúnica',   tipo:'arma',para:'bino',preco:960, req:{nivel:9}, cor:'#b49aff',desc:'Só o Bino. ATQ +9, DEF +4, HP +20.',bonus:{atk:9,def:4,hp:20}},
  mar_aco:     {nome:'Marreta de Aço',   tipo:'arma',para:'bino',preco:1500,req:{nivel:12}, cor:'#c8d4e4',desc:'Só o Bino. ATQ +16, Crítico +1%.',bonus:{atk:16,crit:1}},
  mar_glaciar: {nome:'Marreta Glaciar',  tipo:'arma',para:'bino',preco:3770,req:{nivel:20}, cor:'#8fe9ff',desc:'Só o Bino. ATQ +30, DEF +7.',bonus:{atk:30,def:7}},
  // --- equipamentos (Borin): servem em qualquer membro do grupo (um de cada vez)
  gorro_la:   {nome:'Gorro de Lã',         tipo:'elmo',preco:100, cor:'#5f86d6',desc:'DEF +2, DEF.M +1.',bonus:{def:2,defm:1}},
  elmo_ferro: {nome:'Elmo de Ferro',       tipo:'elmo',preco:340,req:{nivel:6}, cor:'#a9b4c4',desc:'DEF +5, DEF.M +3, HP +12.',bonus:{def:5,defm:3,hp:12}},
  casaco_pele:{nome:'Casaco Forrado',      tipo:'armadura',preco:200, cor:'#8a6a4a',desc:'DEF +4, DEF.M +2, HP +20.',bonus:{def:4,defm:2,hp:20}},
  cota_malha: {nome:'Cota de Malha',       tipo:'armadura',preco:550,req:{nivel:10,espada:true}, cor:'#9aa7b8',desc:'DEF +10, VEL -1.',bonus:{def:10,vel:-1}},
  luvas_ferr: {nome:'Luvas de Ferreiro',   tipo:'luvas',preco:260,req:{nivel:6}, cor:'#c48a3a',desc:'ATQ +3, Crítico +1%.',bonus:{atk:3,crit:1}},
  anel_gelo:  {nome:'Anel de Gelo',        tipo:'acessorio',preco:310,req:{espada:true}, cor:'#9fe8ff',desc:'ATQ.M +5, MP +6.',bonus:{atkm:5,mp:6}},
  botas_neve: {nome:'Botas de Neve',       tipo:'botas',preco:230, cor:'#d8e6f2',desc:'VEL +1, Esquiva +1%.',bonus:{vel:1,esq:1}},
  pedra_raposa:{nome:'Pedrinha da Raposa',  tipo:'acessorio',preco:0,venda:0,cor:'#7fd8ff',desc:'Presente da raposinha da toca, na Floresta. SOR +3, Esquiva +2%.',bonus:{sor:3,esq:2}},
  anel_goblin:{nome:'Anel do Goblin',      tipo:'acessorio',preco:0,venda:60, cor:'#9adf5a',desc:'Roubado de alguém. VEL +1, Esquiva +2%, SOR +2.',bonus:{vel:1,esq:2,sor:2}},
  lanterna_halvard:{nome:'Lanterna do Halvard',tipo:'acessorio',preco:0,venda:0,cor:'#9fe8ff',desc:'A lanterna do caçador, dada pelo Tico. HP +30, MP +10 e Regen no começo de cada luta.',bonus:{hp:30,mp:10},inicio:['regen',3]},
  presa_anciao:{nome:'Presa do Ancião',   tipo:'acessorio',preco:0,venda:120, cor:'#cfe6ff',desc:'Um dente do Lobo Ancião, dado por respeito. ATQ +5, Crítico +2%.',bonus:{atk:5,crit:2}},
  amuleto_vida:{nome:'Amuleto da Vida',    tipo:'acessorio',preco:420,req:{nivel:8}, cor:'#ff7a8a',desc:'HP +40.',bonus:{hp:40}},
  // --- trilha das cinzas (Cap. 3, Parte A2): as luvas do baú das ruínas e o prêmio da Mãe-Salamandra
  luvas_brasa:{nome:'Luvas de Brasa',      tipo:'luvas',preco:0,venda:180, cor:'#ff8a3c',desc:'Couro de salamandra que nunca esfria. ATQ +7, ATQ.M +5.',bonus:{atk:7,atkm:5}},
  coracao_brasa:{nome:'Coração de Brasa',  tipo:'acessorio',preco:0,venda:240, cor:'#ff6a2a',desc:'Uma escama da Mãe-Salamandra, ainda quente. HP +60, ATQ +6, DEF.M +6.',bonus:{hp:60,atk:6,defm:6}},
  // --- BRASÁRIA (Cap. 3, Parte B, FICHA_CAP3_BRASARIA.md): a Ferraria da Úrsula, um degrau acima da Forja do Borin.
  // As peças "de ferreiro" protegem do fogo: resQueima = % de chance de NÃO pegar Queimadura (somam; no máximo 75%, resistQueima)
  esp_temperada:{nome:'Espada Temperada', tipo:'arma',preco:4600,req:{nivel:20}, cor:'#9fc4e8',desc:'Aço de Brasária temperado na lava. ATQ +34, Crítico +2%.',bonus:{atk:34,crit:2}},
  esp_obsidiana:{nome:'Espada de Obsidiana',tipo:'arma',preco:6300,req:{nivel:23}, cor:'#8a6ad8',desc:'Vidro de vulcão com fio de navalha. ATQ +40, ATQ.M +14.',bonus:{atk:40,atkm:14}},
  mar_forja:    {nome:'Marreta de Forja',  tipo:'arma',para:'bino',preco:4700,req:{nivel:20}, cor:'#a08a7a',desc:'Só o Bino. A marreta de bater ferro da Úrsula. ATQ +36, DEF +8.',bonus:{atk:36,def:8}},
  // --- arcos do Felipe (Úrsula, Brasária; FICHA_CAP3_FELIPE_BATALHA.md): só o Felipe usa (para:'felipe'); o Arco do Vento Sul é a arma de base
  arco_pinho:   {nome:'Arco de Pinho',     tipo:'arma',para:'felipe',preco:3900,req:{nivel:18}, cor:'#d8b07a',desc:'Só o Felipe. Leve, de pinho claro. ATQ +28, VEL +2.',bonus:{atk:28,vel:2}},
  arco_brasa:   {nome:'Arco de Brasa',     tipo:'arma',para:'felipe',preco:6200,req:{nivel:22}, cor:'#ff8a3c',desc:'Só o Felipe. Pontas de ferro com brasa. ATQ +38, Crítico +3%.',bonus:{atk:38,crit:3}},
  mar_vulcanica:{nome:'Marreta Vulcânica', tipo:'arma',para:'bino',preco:6500,req:{nivel:23}, cor:'#ff7a3a',desc:'Só o Bino. Pedra de vulcão ainda quente. ATQ +44, DEF +10, HP +40.',bonus:{atk:44,def:10,hp:40}},
  avental_ferreiro:{nome:'Avental de Ferreiro',tipo:'armadura',preco:1900,req:{nivel:18}, cor:'#a0683a',desc:'DEF +14, DEF.M +6, HP +30. Resiste a Queimadura (25%).',bonus:{def:14,defm:6,hp:30},resQueima:25},
  elmo_fornalha:{nome:'Elmo de Fornalha',  tipo:'elmo',preco:1300,req:{nivel:18}, cor:'#b0604a',desc:'DEF +8, DEF.M +5, HP +20. Resiste a Queimadura (15%).',bonus:{def:8,defm:5,hp:20},resQueima:15},
  luvas_forja:  {nome:'Luvas de Forja',    tipo:'luvas',preco:1200,req:{nivel:18}, cor:'#9a6a40',desc:'ATQ +5, DEF +4. Resiste a Queimadura (10%).',bonus:{atk:5,def:4},resQueima:10},
  botas_ferreiro:{nome:'Botas de Ferreiro',tipo:'botas',preco:1100,req:{nivel:18}, cor:'#8a5a3a',desc:'DEF +5, VEL +1. Resiste a Queimadura (10%).',bonus:{def:5,vel:1},resQueima:10},
  // comidas do Mercado de Brasária (como as da Ingrid: efeito por algumas batalhas)
  pao_forno:   {nome:'Pão de Forno',  tipo:'comida',preco:80, cor:'#e0a050',desc:'+12% de ATQ e +5% de HP máximo por 3 batalhas.',buff:{atk:.12,hp:.05},lutas:3},
  espeto_brasa:{nome:'Espeto de Brasa',tipo:'comida',preco:120,cor:'#d8603a',desc:'+15% de ATQ e +10% de DEF por 3 batalhas.',buff:{atk:.15,def:.10},lutas:3},
  // material das Salamandras de Cinza (missão "Escamas de cinza" da Dona Sálvia; o Mercado compra)
  escama_salamandra:{nome:'Escama de Salamandra',tipo:'material',preco:0,venda:30,cor:'#8a7a7a',desc:'Cinza-chumbo com rachaduras de brasa. Cai das Salamandras de Cinza. A Dona Sálvia quer.'},
  // --- FEITOS NA FORJA (PLANO_FORJA.md parte 2): não se compram, só se criam com os materiais de cada continente (RECEITAS).
  // esp = efeito especial que a luta já entende (quebra, sede, contra, vontade, curaMais); inicio = estado no começo de cada luta
  capa_pelagem:  {nome:'Capa de Pelagem',     tipo:'armadura',preco:0,venda:150,cor:'#e8f0f8',desc:'Pelo de Lobo da Geada costurado em camadas. DEF +9, DEF.M +5, HP +30.',bonus:{def:9,defm:5,hp:30},
                  receita:{cont:'invernalia',mats:{pelagem:6,minerio:2},gil:250,nivel:5}},
  botas_pelagem: {nome:'Botas Forradas',      tipo:'botas',preco:0,venda:120,cor:'#c8d8e8',desc:'Forradas de pelagem, solado de geleia de neve. VEL +2, Esquiva +2%, DEF +3.',bonus:{vel:2,esq:2,def:3},
                  receita:{cont:'invernalia',mats:{pelagem:4,geleia:4},gil:280,nivel:6}},
  amuleto_cristal:{nome:'Amuleto de Cristal',  tipo:'acessorio',preco:0,venda:160,cor:'#9ff0ff',desc:'Frio antigo preso num cristal. MP +15, ATQ.M +6. Curas +15%.',bonus:{mp:15,atkm:6},esp:{curaMais:.15},
                  receita:{cont:'invernalia',mats:{cristal:6,geleia:3},gil:350,nivel:6}},
  elmo_cristal:  {nome:'Elmo de Cristal',     tipo:'elmo',preco:0,venda:150,cor:'#bfe8ff',desc:'Ferro com placas de cristal de gelo. DEF +5, DEF.M +8, HP +15.',bonus:{def:5,defm:8,hp:15},
                  receita:{cont:'invernalia',mats:{cristal:4,minerio:4},gil:300,nivel:7}},
  luvas_alfa:    {nome:'Luvas do Alfa',       tipo:'luvas',preco:0,venda:220,cor:'#8a7aa8',desc:'Feitas com a pelagem do Skoll. ATQ +6, Crítico +2%. Enche a barra de Quebra 20% mais rápido.',bonus:{atk:6,crit:2},esp:{quebra:.2},
                  receita:{cont:'invernalia',mats:{pelagem_alfa:1,pelagem:4,minerio:3},gil:400,nivel:8}},
  talisma_cacador:{nome:'Talismã do Caçador', tipo:'acessorio',preco:0,venda:200,cor:'#d8b07a',desc:'Dente, pelo e brasa amarrados num cordão. SOR +3. +20% de dano em quem tem menos da metade da vida.',bonus:{sor:3},esp:{sede:.2},
                  receita:{cont:'invernalia',mats:{pelagem:5,brasa:2,geleia:2},gil:450,nivel:10}},
  anel_brasa:    {nome:'Anel de Brasa',       tipo:'acessorio',preco:0,venda:240,cor:'#ff8a3c',desc:'Uma brasa de Ignarok presa em cristal. ATQ +7. 15% de chance de revidar um golpe.',bonus:{atk:7},esp:{contra:.15},
                  receita:{cont:'invernalia',mats:{brasa:3,cristal:3,minerio:2},gil:500,nivel:11}},
  manto_escama:  {nome:'Manto de Escamas',    tipo:'armadura',preco:0,venda:400,cor:'#8a7a7a',desc:'Escamas de salamandra sobrepostas. DEF +16, DEF.M +10. Resiste a Queimadura (30%).',bonus:{def:16,defm:10},resQueima:30,
                  receita:{cont:'brasaria',mats:{escama_salamandra:6,minerio:3},gil:900,nivel:18}},
  anel_salamandra:{nome:'Anel da Salamandra', tipo:'acessorio',preco:0,venda:420,cor:'#ff6a2a',desc:'Ainda quente. ATQ.M +12, HP +40. Começa cada luta com Regen.',bonus:{atkm:12,hp:40},inicio:['regen',3],
                  receita:{cont:'brasaria',mats:{escama_salamandra:4,brasa:4},gil:1100,nivel:20}},
  // --- PEÇAS RARAS (PLANO_FORJA.md parte 3): não se compram nem se criam. Ficam em baús escondidos (TESOUROS, vila_menu.js)
  // ou caem, com pouca chance, de elites e chefes (RAROS_INIMIGO). Cada continente tem as suas.
  manto_nevoa:   {nome:'Manto da Névoa',      tipo:'armadura',preco:0,venda:300,rara:true,cor:'#b8c8e0',desc:'Tecido que some na neblina da Garganta. DEF +11, DEF.M +9, Esquiva +3%.',bonus:{def:11,defm:9,esq:3}},
  cachecol_aurora:{nome:'Cachecol da Aurora',tipo:'acessorio',preco:0,venda:450,rara:true,cor:'#b8ffe8',desc:'Prêmio da Grande Descida no modo LENDA. Brilha como o céu do norte. VEL +6, ATQ.M +8, Esquiva +3%.',bonus:{vel:6,atkm:8,esq:3}},
  botas_vento:   {nome:'Botas do Vento Gelado',tipo:'botas',preco:0,venda:320,rara:true,cor:'#a8e8ff',desc:'Prêmio da Grande Descida do Pico. Leves como o vento. VEL +5, Esquiva +4%, ATQ +2.',bonus:{vel:5,esq:4,atk:2}},
  botas_vale:    {nome:'Botas do Vale Quieto',tipo:'botas',preco:0,venda:260,rara:true,cor:'#9ad8a0',desc:'Não fazem barulho nem na neve dura. VEL +3, Esquiva +3%, DEF +2.',bonus:{vel:3,esq:3,def:2}},
  anel_aurora:   {nome:'Anel da Aurora',      tipo:'acessorio',preco:0,venda:350,rara:true,cor:'#9fffe0',desc:'Brilha como o céu do norte. ATQ.M +10, MP +20. Uma vez por luta, segura um golpe mortal com 1 de HP.',bonus:{atkm:10,mp:20},esp:{vontade:1}},
  elmo_uivo:     {nome:'Elmo do Uivo',        tipo:'elmo',preco:0,venda:300,rara:true,cor:'#cfe0ff',desc:'Forjado no alto do Pico, onde o vento uiva. DEF +7, HP +35, ATQ +3.',bonus:{def:7,hp:35,atk:3}},
  presa_geada:   {nome:'Presa da Geada',      tipo:'acessorio',preco:0,venda:200,rara:true,cor:'#e8f6ff',desc:'Dente de um Lobo Alfa, frio como a lâmina. ATQ +6, Crítico +3%.',bonus:{atk:6,crit:3}},
  insignia_caca: {nome:'Insígnia do Caçador-Mor',tipo:'acessorio',preco:0,venda:600,rara:true,cor:'#ffd36a',desc:'Prata com três presas cruzadas: o prêmio de quem caçou todos os alfas do quadro. ATQ +5, SOR +10, Crítico +2%.',bonus:{atk:5,sor:10,crit:2}},
  asa_guincho:   {nome:'Capa de Asa do Guincho-Branco',tipo:'acessorio',preco:0,venda:430,rara:true,cor:'#cfe6ff',desc:'Uma capa feita da asa do Morcego-Rei (caça da Caverna). Leve como neve. VEL +6, ESQ +6, DEF +3.',bonus:{vel:6,esq:6,def:3}},
  tomo_vesper:   {nome:'Tomo Acorrentado de Vesper',tipo:'acessorio',preco:0,venda:420,rara:true,cor:'#c9a6ff',desc:'O livro proibido que o Vesper roubou da Ordem (caça da Garganta). ATQ.M +6, DEF.M +6, VEL +3.',bonus:{atkm:6,defm:6,vel:3}},
  coroa_grukk:   {nome:'Coroa de Ossos do Grukk',tipo:'elmo',preco:0,venda:400,rara:true,cor:'#ffd36a',desc:'A coroa do rei dos saqueadores (caça da trilha). ATQ +4, DEF +4, SOR +8.',bonus:{atk:4,def:4,sor:8}},
  coroa_goblin:  {nome:'Coroa Torta do Goblin',tipo:'elmo',preco:0,venda:220,rara:true,cor:'#e0c060',desc:'Roubada de algum rei que ninguém lembra. SOR +6, DEF +3.',bonus:{sor:6,def:3}},
  nucleo_geleia: {nome:'Núcleo de Geleia',    tipo:'acessorio',preco:0,venda:180,rara:true,cor:'#bfe8ff',desc:'O coração gelado de uma Bolota. HP +50, DEF.M +4.',bonus:{hp:50,defm:4}},
  coracao_ignarok:{nome:'Coração de Ignarok', tipo:'acessorio',preco:0,venda:400,rara:true,cor:'#ff7a3a',desc:'Ainda bate, quente. ATQ +8, ATQ.M +8. Resiste a Queimadura (20%).',bonus:{atk:8,atkm:8},resQueima:20},
  // --- coisas de missão (missoes.js): não vendem, somem ao entregar
  saco_carvao:{nome:'Saco de Carvão',tipo:'missao',preco:0,cor:'#4a4a4a',desc:'Carvão da Úrsula para o Tibério, na trilha das cinzas. Pesa e suja tudo.'},
  fruta:   {nome:'Fruta Silvestre',tipo:'missao',preco:0,cor:'#d8406a',desc:'Fruta vermelha e azedinha. A Ingrid quer para a torta.'},
  erva:    {nome:'Erva-de-Neve',  tipo:'missao',preco:0,cor:'#7fe0b0',desc:'Folha gelada que a Vovó Hilda usa nos remédios.'},
  bau_capitao:{nome:'Baú do Capitão',tipo:'missao',preco:0,cor:'#c9a060',desc:'Pesado, trancado e cheirando a nabo. As economias "honestas" do Capitão.'},
  cachecol:{nome:'Cachecol do Tico',tipo:'missao',preco:0,cor:'#e0453a',desc:'Vermelho, quentinho e com cheiro de Sir Bacon.'},
  // --- materiais (achados no mapa e, depois, em batalhas)
  fragmento_eco:{nome:'Fragmento de Eco',tipo:'material',preco:0,cor:'#bfe8ff',desc:'Uma lasca de cristal com uma criatura lendária dormindo dentro. Ainda não acordou.'},
  pelagem_alfa:{nome:'Pelagem do Alfa',tipo:'material',preco:0,venda:100,cor:'#8a7aa8',desc:'Pelo cinza-chumbo do Skoll, ainda com um fio roxo do Eclipse. O Borin compra.'},
  pelagem: {nome:'Pelagem de Lobo',tipo:'material',preco:0,venda:18,cor:'#e8f4ff',desc:'Pelo branco e gelado de um Lobo da Geada. O Borin compra.'},
  geleia:  {nome:'Geleia de Neve',tipo:'material',preco:0,venda:12,cor:'#bfe8ff',desc:'O que sobra de uma Bolota. Tem gosto de picolé triste.'},
  brasa:   {nome:'Brasa de Ignarok',tipo:'material',preco:0,venda:35,cor:'#ff8a3c',desc:'Uma brasa que nunca apaga, arrancada de um Ignarok. O Borin compra.'},
  minerio: {nome:'Minério de Ferro',tipo:'material',preco:0,venda:20,cor:'#9aa7b8',desc:'Material de forja. O Borin compra.'},
  // --- achados (não se compram)
  machado_halvard:{nome:'Machado do Halvard',tipo:'material',preco:0,venda:0,cor:'#c8d0dc',desc:'O machado da família do caçador Halvard, de volta. O Bino não larga a marreta, mas olha para ele de vez em quando.'},
  cristal: {nome:'Cristal de Gelo',  tipo:'material',preco:0,venda:25,cor:'#9ff0ff',desc:'Cristal que guarda frio antigo. O Borin compra.'},
};
// PEIXES DO LAGO (pesca.js) e as comidas de peixe que a Ingrid faz com eles (cozinha.js): aqui para valerem em toda página (bolsa, luta)
Object.assign(ITENS, {
  peixe_gelo:   {nome:'Peixe-Gelo',      tipo:'material',preco:0,venda:15, cor:'#bfe8ff',desc:'Pequeno e transparente como gelo. O mais comum do lago.'},
  truta_prata:  {nome:'Truta Prateada',  tipo:'material',preco:0,venda:30, cor:'#d8e0ea',desc:'Brilha como uma moeda. Briga um pouco.'},
  salmao_neve:  {nome:'Salmão das Neves',tipo:'material',preco:0,venda:60, cor:'#ffb0a0',desc:'Carne rosada e escamas brancas. Difícil de tirar do buraco.'},
  enguia_azul:  {nome:'Enguia Azul',     tipo:'material',preco:0,venda:120,cor:'#6fa8ff',desc:'Escorregadia e rápida. Dá choque de leve (ou é o frio).'},
  lucio_anciao: {nome:'Lúcio Ancião',    tipo:'material',preco:0,venda:400,rara:true,cor:'#ffd36a',desc:'★ O peixe LENDÁRIO do lago. Dizem que tem a idade da vila.'},
  sopa_peixe:   {nome:'Sopa de Peixe',   tipo:'comida',preco:45,venda:20,cor:'#e0a060',desc:'+10% de HP máximo e +10% de DEF.M por 3 batalhas.',buff:{hp:.10,defm:.10},lutas:3,precisa:{peixe_gelo:2}},
  peixe_brasa:  {nome:'Peixe na Brasa',  tipo:'comida',preco:60,venda:30,cor:'#e08a3c',desc:'+12% de ATQ e +8% de ATQ.M por 3 batalhas.',buff:{atk:.12,atkm:.08},lutas:3,precisa:{truta_prata:1}},
});
// COZINHAR COM A INGRID (PLANO_ATIVIDADES.md parte 3): cada comida dela tem a versao CAPRICHADA (id + '_cap'), que so sai do
// minijogo bem feito: o efeito +5% em cada status e dura 5 lutas (a normal: 3). Nao se compra; vende por pouco.
for (const id of ['cha','pao_mel','ensopado','torta','sopa_peixe','peixe_brasa']) {const b=ITENS[id];if(!b||ITENS[id+'_cap'])continue;const bf={};for(const k in b.buff)bf[k]=+(b.buff[k]+.05).toFixed(2);
  ITENS[id+'_cap']={nome:b.nome+(id==='torta'||id==='sopa_peixe'?' caprichada':' caprichado'),tipo:'comida',preco:0,venda:Math.round(b.preco*.6),cor:b.cor,cap:true,base:id,buff:bf,lutas:5,
    desc:Object.entries(bf).map(([k,v])=>'+'+Math.round(v*100)+'% de '+({atk:'ATQ',def:'DEF',defm:'DEF.M',atkm:'ATQ.M',hp:'HP máximo',mp:'MP máximo'}[k]||k)).join(', ')+' por 5 batalhas. Feito com capricho pela Ingrid (e por você).'};}
// um espaco por tipo (pedido 2026-11-19: 'nao da para por duas botas'); so os ACESSORIOS (aneis, amuletos, colares) tem dois espacos
const SLOTS_EQ=[['arma','Arma'],['elmo','Elmo'],['armadura','Armadura'],['luvas','Luvas'],['botas','Botas'],['acessorio','Acessório 1'],['acessorio2','Acessório 2']];
const tipoDoSlot=s=>s.startsWith('acessorio')?'acessorio':s;
const EQUIPAVEL=['arma','elmo','armadura','luvas','botas','acessorio'];
// em qual espaço o item entra: acessório vai para o 1º vazio (senão troca o Acessório 1)
function slotPara(it,q){const E=equipDe(q||donoItem(it));if(it.tipo!=='acessorio')return it.tipo;return !E.acessorio?'acessorio':!E.acessorio2?'acessorio2':'acessorio';}
// ---------- GRUPO (MENU_GRUPO.md): cada personagem tem o seu equipamento. Jux: JOGO.equip; companheiros: JOGO.equipDe[id]
// arma e de cada um (it.para: espadas = Jux, marretas = Bino); elmo, armadura e acessorios servem em qualquer um, mas um de cada vez
const EQ_VAZIO=()=>({arma:null,elmo:null,armadura:null,luvas:null,botas:null,acessorio:null,acessorio2:null});
function equipDe(q){if(!q||q==='jux')return JOGO.equip;JOGO.equipDe=JOGO.equipDe||{};const E=JOGO.equipDe[q]=JOGO.equipDe[q]||{};for(const k in EQ_VAZIO())if(!(k in E))E[k]=null;return E;}   // sempre o MESMO objeto (mexer nele salva)
const donoItem=it=>(it&&it.tipo==='arma')?(it.para||'jux'):'jux';
const serveEm=(it,q)=>!!it&&(it.tipo!=='arma'||(it.para||'jux')===(q||'jux'));
function equipadoEmAlguem(id){if(Object.values(JOGO.equip).includes(id))return true;for(const k in (JOGO.equipDe||{}))if(Object.values(JOGO.equipDe[k]).includes(id))return true;return false;}
// RESISTÊNCIA A QUEIMADURA (Brasária): soma o resQueima de tudo o que o personagem veste, até 75%; devolve de 0 a 0,75
function resistQueima(q){const E=equipDe(q);let r=0;for(const [s] of SLOTS_EQ){const it=ITENS[E[s]];if(it&&it.resQueima)r+=it.resQueima;}return Math.min(75,r)/100;}
function bonusEquipDe(q){const eq={},E=equipDe(q),som=b=>{for(const k in b)eq[k]=(eq[k]||0)+b[k];};for(const [s] of SLOTS_EQ)if(E[s])som(bonusItem(E[s]));som(bonusBase(q));return eq;}
// ---------- FORJA: MELHORAR +1..+5 (plano aprovado 2026-12-05; PLANO_FORJA.md)
// Vale para o JOGO TODO: cada continente tem os seus MATERIAIS e o seu ferreiro (MATERIAIS_CONT). A receita de cada nivel usa os
// materiais do continente do ferreiro que esta melhorando. Continente novo = uma entrada nova aqui (materiais, ferreiros) e pronto.
const REFINO_MAX=5;
const MATERIAIS_CONT={
  invernalia:{nome:'Invernália',ferreiros:['borin'],arma:['minerio','cristal','brasa'],protecao:['pelagem','minerio','cristal'],acessorio:['cristal','geleia','brasa']},
  brasaria:{nome:'Brasária',ferreiros:['ursula'],arma:['minerio','escama_salamandra','brasa'],protecao:['escama_salamandra','minerio','brasa'],acessorio:['brasa','escama_salamandra','cristal']},
};
// a arma de base de cada heroi (nao e item: fica sempre na mao) tambem melhora; porNivel = o que cada +1 soma
const ARMAS_BASE={
  aurora:{nome:'Aurora Gélida',quem:'jux',porNivel:{atk:3,atkm:2},preco:600,icone:'aurora'},
  marreta_pedra:{nome:'Marreta de Pedra',quem:'bino',porNivel:{atk:4,def:1},preco:600,icone:'marreta_pedra'},
  arco_vento:{nome:'Arco do Vento Sul',quem:'felipe',porNivel:{atk:3,crit:1},preco:600,icone:'arco_vento'},
};
const NIVEL_JUX_REFINO=[0,1,4,7,10,13];   // nivel do Jux para chegar a cada +N (o resto e material e gil)
const refinoDe=id=>((JOGO.refino||{})[id]||0);
const nomeIt=id=>{const it=ITENS[id]||ARMAS_BASE[id];if(!it)return id;const L=refinoDe(id);return it.nome+(L?' +'+L:'');};
// o que o +N soma num item: 10% de cada status bom (no minimo 1) por nivel
function extraRefino(id,L){const it=ITENS[id],b={};if(L==null)L=refinoDe(id);if(!L)return b;
  if(ARMAS_BASE[id]){for(const k in ARMAS_BASE[id].porNivel)b[k]=ARMAS_BASE[id].porNivel[k]*L;return b;}
  if(it&&it.bonus)for(const k in it.bonus){const v=it.bonus[k];if(v>0)b[k]=Math.max(1,Math.ceil(v*.1))*L;}return b;}
function bonusItem(id){const it=ITENS[id],b=Object.assign({},(it&&it.bonus)||{}),x=extraRefino(id);for(const k in x)b[k]=(b[k]||0)+x[k];return b;}
function bonusBase(q){for(const id in ARMAS_BASE)if(ARMAS_BASE[id].quem===(q||'jux'))return extraRefino(id);return {};}
const grupoRefino=id=>{const t=ARMAS_BASE[id]?'arma':(ITENS[id]||{}).tipo;return t==='arma'?'arma':t==='acessorio'?'acessorio':'protecao';};
const contDoFerreiro=f=>{for(const c in MATERIAIS_CONT)if(MATERIAIS_CONT[c].ferreiros.includes(f))return c;return 'invernalia';};
// custo do proximo nivel (L = o nivel que vai ficar): [{id,n}] de material + gil + nivel do Jux
function custoRefino(id,L,ferreiro){const C=MATERIAIS_CONT[contDoFerreiro(ferreiro)],m=C[grupoRefino(id)],it=ITENS[id]||ARMAS_BASE[id]||{};
  const mats=[{id:m[0],n:L+1},{id:m[1],n:L}];if(L>=3)mats.push({id:m[2],n:L-2});
  return {mats,gil:Math.max(60*L,Math.round((it.preco||300)*.2*L/10)*10),nivel:NIVEL_JUX_REFINO[L]||1};}
function faltaRefino(id,ferreiro){const L=refinoDe(id)+1;if(L>REFINO_MAX)return 'no máximo';const c=custoRefino(id,L,ferreiro);
  if(JOGO.nivel<c.nivel)return 'Nv '+c.nivel;if(JOGO.gil<c.gil)return 'gil';for(const m of c.mats)if(qtd(m.id)<m.n)return 'falta '+(ITENS[m.id]?ITENS[m.id].nome:m.id);return '';}
function fazRefino(id,ferreiro){if(faltaRefino(id,ferreiro))return false;const L=refinoDe(id)+1,c=custoRefino(id,L,ferreiro);
  JOGO.gil-=c.gil;for(const m of c.mats)tiraItem(m.id,m.n);JOGO.refino=JOGO.refino||{};JOGO.refino[id]=L;return true;}
// o que da para levar na forja: as armas de base do grupo + tudo que e equipavel e o jogador tem (na bolsa ou vestido)
// ---------- PEÇAS RARAS QUE CAEM NA LUTA (parte 3): por tipo de inimigo, [item, chance normal, chance elite (Lobo Alfa), chance chefe].
// No maximo UMA peca rara por luta. Continente novo = linhas novas aqui com os inimigos de la.
const RAROS_INIMIGO={
  lobo:['presa_geada',.006,.15,0], goblin:['coroa_goblin',.01,.1,0], bolota:['nucleo_geleia',.008,.1,0],
  bolotao:['nucleo_geleia',0,0,.35], capitao:['coroa_goblin',0,0,.35], goblin_rei:['coroa_goblin',0,0,.5], skoll:['presa_geada',0,0,.35], presa:['presa_geada',0,0,.35],
  ignarok:['coracao_ignarok',.004,.05,0], ignarok_chefe:['coracao_ignarok',0,0,.35],
};
function sorteiaRaros(ens,sor){const b=1+Math.max(0,(sor||10)-10)/40;
  for(const e of ens){const R=RAROS_INIMIGO[e.tipo];if(!R||e.fugiu)continue;const chefe=e.chefe||(R[3]>0&&!R[1]),ch=(chefe?(R[3]||R[2]):e.elite?R[2]:R[1])*b;   // chefe do mapa (mini-chefe) usa a chance de chefe ou, se o tipo nao tiver, a de elite
    if(ch>0&&Math.random()<ch)return [{id:R[0],n:1,raro:true,rara:true}];}
  return [];}
// ---------- FORJA: CRIAR (parte 2). As receitas sao os itens com 'receita'; cada ferreiro faz as do continente dele.
const receitasDe=ferreiro=>{const c=contDoFerreiro(ferreiro);return Object.keys(ITENS).filter(id=>ITENS[id].receita&&ITENS[id].receita.cont===c);};
function faltaCria(id){const R=ITENS[id].receita;if(JOGO.nivel<R.nivel)return 'Nv '+R.nivel;if(JOGO.gil<R.gil)return 'gil';
  for(const m in R.mats)if(qtd(m)<R.mats[m])return 'falta '+(ITENS[m]?ITENS[m].nome:m);return '';}
function fazCria(id){if(faltaCria(id))return false;const R=ITENS[id].receita;JOGO.gil-=R.gil;for(const m in R.mats)tiraItem(m,R.mats[m]);daItem(id,1);JOGO.criados=JOGO.criados||{};JOGO.criados[id]=(JOGO.criados[id]||0)+1;return true;}
// efeitos especiais das pecas vestidas (somados): entram no esp_ dos status, junto com os dos Ecos
function espEquip(q){const r={},E=equipDe(q);for(const [s] of SLOTS_EQ){const it=ITENS[E[s]];if(it&&it.esp)for(const k in it.esp)r[k]=(r[k]||0)+it.esp[k];}return r;}
const somaEsp=(a,b)=>{const r=Object.assign({},a||{});for(const k in (b||{}))r[k]=(typeof r[k]==='number'?r[k]:0)+b[k];return r;};
function listaRefino(){const g=['jux',...((typeof grupoForm==='function')?grupoForm().filter(q=>q!=='jux'):((JOGO.bino&&JOGO.bino.ativo)?['bino']:[]))];
  const L=Object.keys(ARMAS_BASE).filter(id=>g.includes(ARMAS_BASE[id].quem)),vistos=new Set();
  const tem=id=>{if(vistos.has(id)||!ITENS[id]||!EQUIPAVEL.includes(ITENS[id].tipo))return;vistos.add(id);L.push(id);};
  for(const [s] of SLOTS_EQ){tem(JOGO.equip[s]);for(const q in (JOGO.equipDe||{}))tem(JOGO.equipDe[q][s]);}
  for(const id in JOGO.inv)if(qtd(id))tem(id);return L;}
const ARMA_BASE={jux:'Aurora Gélida',bino:'Marreta de Pedra',felipe:'Arco do Vento Sul'};
function nomeArmaDe(q){const a=equipDe(q).arma;if(a&&ITENS[a])return nomeIt(a);for(const id in ARMAS_BASE)if(ARMAS_BASE[id].quem===(q||'jux'))return nomeIt(id);return ARMA_BASE[q||'jux']||'Nenhuma arma';}   // com o +N da forja
const LOJAS={
  vovo:  {nome:'Remédios da Vovó Hilda',quem:'Vovó Hilda',itens:['pocao','hipocao','eter','antidoto','colirio','ecoervas','remedio','repelente','fenix'],ola:'Poções feitas com ervas da montanha. Paga e não reclama.'},
  borin: {nome:'Forja do Borin',quem:'Borin',itens:['esp_ferro','esp_runica','esp_aco','esp_boreal','mar_ferro','mar_runica','mar_aco','mar_glaciar','gorro_la','casaco_pele','luvas_ferr','botas_neve','anel_gelo','elmo_ferro','amuleto_vida','cota_malha'],ola:'HA! Ferro bom, preço justo! ...Quase justo!',compra:true},
  capitao:{nome:'Comércio Honesto do Capitão',quem:'Capitão',itens:['pocao','hipocao','eter','antidoto','colirio','pao_mel','botas_neve','amuleto_vida'],ola:'Capitão Dente-de-Ferro, Comércio Honesto. Nunca mais roubei. (Quase.)'},
  marta: {nome:'Peixaria da Marta',quem:'Marta',itens:['pocao','hipocao','eter','remedio','antidoto','colirio','fenix','repelente'],ola:'Peixe fresco não tenho pra vender. Poção, tenho. Vai querer?'},   // a pescadora do cais do meio do rio (Cap. 3)
  tiberio:{nome:'Carvão & Cia. do Tibério',quem:'Tibério',itens:['pocao','hipocao','eter','unguento_frio','remedio','repelente','fenix'],ola:'Carvão acabou. Poção, tenho. Não pechincha.'},   // o carvoeiro do acampamento da trilha das cinzas (Cap. 3)
  // BRASÁRIA (Cap. 3, Parte B): a ferraria (armas e armaduras de ferreiro), a botica e o mercado (sem morador: o balcão)
  ursula:{nome:'Ferraria da Úrsula',quem:'Úrsula',itens:['esp_temperada','esp_obsidiana','mar_forja','mar_vulcanica','arco_pinho','arco_brasa','avental_ferreiro','elmo_fornalha','luvas_forja','botas_ferreiro'],ola:'HA! Ferro de Brasária! O melhor do mundo. E o mais caro!',compra:true,vende:'A Úrsula compra o que você achar.'},
  salvia:{nome:'Botica da Dona Sálvia',quem:'Dona Sálvia',itens:['pocao','hipocao','eter','unguento_frio','remedio','fenix'],ola:'Cheira! Cheira! Tudo fresquinho. Menos eu.'},
  mercado:{nome:'Mercado de Brasária',quem:'Mercado',itens:['pao_forno','espeto_brasa','repelente','cha'],ola:'Pão quente, espeto na brasa e repelente. Paga no balcão.',compra:true,vende:'O mercado compra escamas e coisas achadas.'},
  ingrid:{nome:'Padaria da Ingrid',quem:'Ingrid',itens:['cha','pao_mel','ensopado','torta'],ola:'Pão quentinho dá força pra aventura! Literalmente!'},
};
const NIVEL_MAX_J=100;
const expProx=n=>Math.round(100*Math.pow(n,1.5));      // EXP para passar do nível n para o n+1 (igual à batalha)

const JOGO={
  versao:1,
  nivel:1,exp:0,gil:120,
  inv:{pocao:3},
  equip:{arma:null,elmo:null,armadura:null,luvas:null,botas:null,acessorio:null,acessorio2:null},
  buff:null,                 // {id, lutas}
  pegos:[],                  // brilhos e baús já abertos (e coisas de missão pegas)
  missoes:{},                // {id:{st:'ativa'|'feita',v0}} (missoes.js)
  vitorias:0,                // batalhas vencidas
  vila:null,                 // {x,y,espada,abertura}
};
// ---------- VOLUME (menu Sistema): musica, efeitos e vozes, de 0 a 1, salvo em localStorage 'jux_vol'.
// Vale para todo <audio> do jogo sem mexer em cada som: o volume que o codigo pede e multiplicado pelo do tipo do arquivo
// (musica = pastas/arquivos de musica; voz = arquivos voz_*; o resto = efeitos). Os sons sintetizados (WebAudio) passam por acSaida().
const VOL=(()=>{const d={mus:1,sfx:1,voz:1};try{return Object.assign(d,JSON.parse(localStorage.getItem('jux_vol')||'{}'));}catch(e){return d;}})();
function tipoAudio(el){if(el.dataset&&el.dataset.tipo)return el.dataset.tipo;const s=el.currentSrc||el.src||'';return /\/voz[_\/]/.test(s)?'voz':/\/musica[\/_]|cine_|bino_[ab]\.|espada_lenda|espada_heroi|intro_piano|chefe_|batalha\./.test(s)?'mus':'sfx';}
// acerto fino de volume por arquivo (medido em LUFS, 2026-11-19): a musica da vila era ~5 dB mais alta que a dos outros mapas
// e a da batalha comum ~4 dB mais baixa que a dos chefes. Corrige aqui, sem mexer nos arquivos.
const GANHO_ARQ=[[/musica_vila_2\./,.7],[/musica_(trilha|caverna|garganta|festival)\./,1.2],[/\/batalha\.(ogg|mp3)/,1.35]];
function ganhoArq(el){const s=el.currentSrc||el.src||'';for(const [r,g] of GANHO_ARQ)if(r.test(s))return g;return 1;}
const AUDIOS_VIVOS=new Set();
(()=>{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');if(!d||!d.set)return;
  Object.defineProperty(HTMLMediaElement.prototype,'volume',{configurable:true,
    get(){return this._volPedido!==undefined?this._volPedido:d.get.call(this);},
    set(v){this._volPedido=v;AUDIOS_VIVOS.add(this);d.set.call(this,Math.max(0,Math.min(1,v*(VOL[tipoAudio(this)]??1)*ganhoArq(this))));}});
  // (2026-12-07, 'volume de musica, efeitos e vozes ainda nao funciona certo') som que nunca teve o volume mexido (new Audio().play()
  // direto) tocava sempre CHEIO, e o tipo (musica/efeito/voz) era decidido na hora do .volume, as vezes antes do arquivo (src). Agora
  // TODO play() reaplica o volume do tipo com o arquivo ja definido e o VOL atual.
  const P=HTMLMediaElement.prototype,play0=P.play;
  P.play=function(){try{this.volume=this._volPedido!==undefined?this._volPedido:1;}catch(e){}return play0.apply(this,arguments);};
  setInterval(()=>{for(const a of AUDIOS_VIVOS)if(a.ended||(a.paused&&!a.loop&&tipoAudio(a)!=='mus'))AUDIOS_VIVOS.delete(a);},8000);})();   // musica pausada (Menu aberto) fica: o volume muda nela tambem
// (2026-12-07, 'o aumento e diminuicao de som nao estao funcionando'): a musica do mapa agora nasce na MOLDURA (moldura_som.js),
// outra janela, cujo <audio> nao passa pelo ajuste acima -> o volume da musica ficava sempre cheio. volDaqui(a) poe o mesmo
// ajuste direto nesse audio (refeito por cada pagina que pega a musica, para usar o VOL desta pagina).
function volDaqui(a){try{const W=a.ownerDocument&&a.ownerDocument.defaultView;if(!W||W===window)return a;
  const d=Object.getOwnPropertyDescriptor(W.HTMLMediaElement.prototype,'volume');if(!d||!d.set)return a;
  const v0=a._volPedido!==undefined?a._volPedido:d.get.call(a);
  Object.defineProperty(a,'volume',{configurable:true,get(){return this._volPedido!==undefined?this._volPedido:d.get.call(this);},
    set(v){this._volPedido=v;AUDIOS_VIVOS.add(this);d.set.call(this,Math.max(0,Math.min(1,v*(VOL[tipoAudio(this)]??1)*ganhoArq(this))));}});
  if(!a.__playDaqui){a.__playDaqui=true;const pl=W.HTMLMediaElement.prototype.play;a.play=function(){try{this.volume=this._volPedido!==undefined?this._volPedido:1;}catch(e){}return pl.apply(this,arguments);};}
  a.volume=v0;}catch(e){}return a;}
function mudaVol(tipo,v){VOL[tipo]=Math.max(0,Math.min(1,Math.round(v*10)/10));try{localStorage.setItem('jux_vol',JSON.stringify(VOL));}catch(e){}
  for(const a of AUDIOS_VIVOS)if(a._volPedido!==undefined)a.volume=a._volPedido;   // reaplica (tocando ou pausado: a musica fica pausada com o Menu aberto)
  for(const ac of (window.__acs||[]))if(ac._saida)ac._saida.gain.value=VOL.sfx;}
function acSaida(ac){if(!ac._saida){ac._saida=ac.createGain();ac._saida.gain.value=VOL.sfx;ac._saida.connect(ac.destination);(window.__acs=window.__acs||[]).push(ac);}return ac._saida;}
// ERROS NA TELA (pedido 2026-11-19: 'da uma crachada'): qualquer erro aparece num cantinho por 20 s, para o usuario mandar print
function mostraErro(e,onde){try{const m=(e&&(e.message||e.reason&&e.reason.message))||String(e);if(/mundo novo: indo para a praca/.test(m))return;   // vila.html redirecionando: nao e erroif(/AbortError|NotAllowedError|NotSupportedError|play\(\) request|ResizeObserver/.test(((e&&e.name)||'')+' '+m))return;   // avisos de som/navegador: nao e erro do jogo
  let b=document.getElementById('erro_jux');
  if(!b){b=document.createElement('div');b.id='erro_jux';b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99;max-width:60vw;background:rgba(80,0,10,.9);color:#fff;font:12px monospace;padding:6px 9px;border-radius:6px;pointer-events:none';document.body.appendChild(b);}
  const st=(e&&e.stack)||'';b.textContent='⚠ erro: '+m+(onde?' ('+onde+')':'')+(st?' | '+st.split(String.fromCharCode(10)).slice(1,3).join(' ').replace(/https?:[^ )]*[/]/g,''):'');b.style.display='block';clearTimeout(b._t);b._t=setTimeout(()=>{b.style.display='none';},20000);console.error(e);}catch(_){}}
addEventListener('error',ev=>mostraErro(ev.error||ev.message,(ev.filename||'').split('/').pop()+':'+ev.lineno));
addEventListener('unhandledrejection',ev=>mostraErro(ev.reason));
// OPCOES (menu Sistema, 2026-11-19): velocidade do texto das falas e tremor da tela. localStorage 'jux_opc'
// (2026-12-07, 'tira o efeito de zoom cada vez que um boneco vai bater, deixa o zoom so na finalizacao, deixa a gente tonto'): a camera
// da luta comeca PARADA (sem chegar perto nos golpes nem nas habilidades); as finalizacoes tem a camera propria e continuam com zoom.
// Quem ja tinha o jogo tambem passa para parada uma vez (cam2); da para religar em Menu -> Sistema -> Camera da luta.
const OPC=(()=>{const d={texto:1,tremor:true,camera:false};try{const o=Object.assign(d,JSON.parse(localStorage.getItem('jux_opc')||'{}'));if(!o.cam2){o.camera=false;o.cam2=1;try{localStorage.setItem('jux_opc',JSON.stringify(o));}catch(e){}}return o;}catch(e){return d;}})();
const VEL_TEXTO=[[.5,'Lento'],[1,'Normal'],[2,'Rápido'],[99,'Na hora']];
function salvaOpc(){try{localStorage.setItem('jux_opc',JSON.stringify(OPC));}catch(e){}}
const SAVE_J='jux_save';
// TEMPO DE JOGO (pedido 2026-11-21): JOGO.tempo em segundos, so conta com o jogo aberto, visivel e em foco (vila, mapas e batalha).
// JOGO.tempoCap = {fim1, fim2...}: o tempo total no momento em que cada capitulo terminou. O save automatico (15 s) guarda.
setInterval(()=>{if(typeof JOGO!=='object'||window.LAB_FIXO||document.hidden||!document.hasFocus())return;JOGO.tempo=(JOGO.tempo||0)+1;},1000);
function fmtTempo(s){s=Math.max(0,Math.round(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+'h '+String(m).padStart(2,'0')+'min':m+'min';}
function marcaFimCapitulo(n){JOGO.tempoCap=JOGO.tempoCap||{};if(JOGO.tempoCap['fim'+n]==null)JOGO.tempoCap['fim'+n]=JOGO.tempo||0;}
function textoTempos(){const T=JOGO.tempoCap||{},l=['Tempo de jogo: '+fmtTempo(JOGO.tempo)];let ant=0;
  for(let n=1;n<=9;n++){const f=T['fim'+n];if(f==null)break;l.push('Cap. '+n+': '+(n===1&&!f?'—':fmtTempo(f-ant)));ant=f;}return l.join('  ·  ');}
// TESTE DA INVASAO (vila.html#invasao, 2026-11-20): joga do brinde ate o fim do capitulo com o SEU personagem (nivel, equipamento),
// mas numa copia: ao entrar o save de verdade vai para 'jux_save_antes_teste'; ao abrir o jogo sem #invasao ele volta como estava
(function(){try{const h=location.hash.split('?')[0],batalha=/(batalha|index)\.html$|\/$/.test(location.pathname);
  if(localStorage.getItem('jux_teste_ativo')&&h!=='#invasao'&&!batalha){
    const a=localStorage.getItem('jux_save_antes_teste'),b=localStorage.getItem('jux_prog_antes_teste');
    if(a)localStorage.setItem('jux_save',a);else localStorage.removeItem('jux_save');if(b)localStorage.setItem('jux_progresso',b);
    ['jux_teste_ativo','jux_save_antes_teste','jux_prog_antes_teste'].forEach(k=>localStorage.removeItem(k));}
  if(h==='#invasao'&&!localStorage.getItem('jux_teste_ativo')){
    localStorage.setItem('jux_save_antes_teste',localStorage.getItem('jux_save')||'');localStorage.setItem('jux_prog_antes_teste',localStorage.getItem('jux_progresso')||'');
    localStorage.setItem('jux_teste_ativo','novo');}
  // vila.html#invasao?forte (2026-11-21): o link SEMPRE recomeca a invasao do brinde, a partir do save de verdade, com nivel e equipamento fortes
  else if(h==='#invasao'&&/[?&]forte/.test(location.hash)){
    const a=localStorage.getItem('jux_save_antes_teste'),b=localStorage.getItem('jux_prog_antes_teste');
    if(a)localStorage.setItem('jux_save',a);else localStorage.removeItem('jux_save');if(b)localStorage.setItem('jux_progresso',b);
    localStorage.setItem('jux_teste_ativo','novo');}}catch(e){}})();
function carregaJogo(){
  // (demo) save estragado: guarda o original em jux_save_corrompido e tenta a copia de seguranca (jux_save_bak, gravada a cada salvar)
  try{const raw=localStorage.getItem(SAVE_J);if(raw){try{JSON.parse(raw);}catch(e){localStorage.setItem('jux_save_corrompido',raw);const bk=localStorage.getItem('jux_save_bak');if(bk)localStorage.setItem(SAVE_J,bk);else localStorage.removeItem(SAVE_J);}}}catch(e){}
  try{const s=JSON.parse(localStorage.getItem(SAVE_J)||'null');
    if(s&&s.versao){Object.assign(JOGO,s);JOGO.inv=s.inv||{};JOGO.equip=Object.assign(EQ_VAZIO(),s.equip||{});if(JOGO.equip.arma==='aurora')JOGO.equip.arma=null;arrumaEquip();return true;}   // a Aurora Gelida NAO e item: e so o visual da espada do heroi (os status base dela ficam em AURORA)
    const v=JSON.parse(localStorage.getItem('jux_progresso')||'null');   // progresso antigo da batalha
    if(v&&v.nivel){JOGO.nivel=v.nivel|0;JOGO.exp=v.exp|0;}
  }catch(e){}
  return false;
}
// VIDA ENTRE LUTAS (pedido 2026-11-19: 'voltar com a mesma vida da ultima batalha'): JOGO.vida = {jux:{hp,mp}, bino:{hp,mp}}
// (sem registro = cheio). Enche so ao subir de nivel, no santuario de cristal, conversando com a Vovo ou perdendo (a Vovo cuida).
function guardaVida(q,hp,mp){JOGO.vida=JOGO.vida||{};JOGO.vida[q]={hp:Math.max(0,Math.round(hp)),mp:Math.max(0,Math.round(mp))};}
function encheVida(q){if(!JOGO.vida)return;if(q)delete JOGO.vida[q];else JOGO.vida={};}
function vidaAtual(q){const s=q==='bino'?(typeof statusBino==='function'&&JOGO.bino?statusBino(JOGO.bino.nivel):{hp:400,mp:40}):q==='felipe'?(typeof statusFelipe==='function'&&JOGO.felipe?statusFelipe(JOGO.felipe.nivel):{hp:300,mp:50}):statusJux(),v=(JOGO.vida||{})[q];
  return v?{hp:Math.min(v.hp,s.hp),mp:Math.min(v.mp,s.mp),max:s.hp,mmax:s.mp}:{hp:s.hp,mp:s.mp,max:s.hp,mmax:s.mp};}
function salvaJogo(){if(window.LAB_FIXO||window.__importou||window.__semSalvar||window.__morta)return;   // __semSalvar: modo de teste de cena; __morta: o jogo foi aberto em outra aba (esta nao grava por cima)
  const txt=JSON.stringify(JOGO),grava=()=>{const ant=localStorage.getItem(SAVE_J);if(ant&&ant!==txt)localStorage.setItem('jux_save_bak',ant);localStorage.setItem(SAVE_J,txt);localStorage.setItem('jux_progresso',JSON.stringify({nivel:JOGO.nivel,exp:JOGO.exp}));};
  try{grava();}catch(e){   // (demo) armazenamento cheio: apaga as fotos dos pontos da historia (Capitulos), a copia de seguranca, e tenta de novo
    try{for(const k of Object.keys(localStorage))if(k.startsWith('jux_foto_')||k==='jux_save_bak'||k==='jux_save_corrompido')localStorage.removeItem(k);grava();}
    catch(e2){if(!window.__avisouCheio){window.__avisouCheio=true;try{(typeof aviso==='function'?aviso:alert)('Não foi possível salvar: o armazenamento do navegador está cheio.','#ff9a9a');}catch(_){}}}}
  try{if(typeof marcaPontos==='function')marcaPontos();}catch(e){}}   // as fotos dos pontos da historia (saves.js)
function temSave(){try{return !!localStorage.getItem(SAVE_J);}catch(e){return false;}}
function novoJogo(){try{localStorage.removeItem(SAVE_J);localStorage.removeItem('jux_progresso');localStorage.removeItem('jux_abertura_vista');['','_facil','_lenda'].forEach(d=>localStorage.removeItem('jux_corrida_fantasma'+d));}catch(e){}}
const qtd=id=>JOGO.inv[id]||0;
// saves antigos: luvas e botas eram acessorios. Sai do espaco de acessorio e vai para o espaco dele (ocupado: volta para a bolsa)
function arrumaEquip(){const lista=[JOGO.equip,...Object.values(JOGO.equipDe||{})];
  for(const E of lista){for(const k in EQ_VAZIO())if(!(k in E))E[k]=null;
    for(const s of ['acessorio','acessorio2']){const id=E[s],it=id&&ITENS[id];if(!it||it.tipo==='acessorio')continue;
      if(EQUIPAVEL.includes(it.tipo)&&!E[it.tipo])E[it.tipo]=id;else JOGO.inv[id]=(JOGO.inv[id]||0)+1;E[s]=null;}}}
function daItem(id,n){JOGO.inv[id]=qtd(id)+(n||1);}
function tiraItem(id,n){JOGO.inv[id]=Math.max(0,qtd(id)-(n||1));if(!JOGO.inv[id])delete JOGO.inv[id];}

// ---------- ATRIBUTOS (SISTEMA_RPG.md §1)
// base que cresce com o nivel: FOR VIG MAG ESP VEL SOR
// batalha: HP MP ATQ DEF ATQ.M DEF.M VEL + Crítico%, Dano crítico%, Esquiva%, Precisão%
const NOMES_ATRIB={hp:'HP',mp:'MP',atk:'ATQ',def:'DEF',atkm:'ATQ.M',defm:'DEF.M',vel:'VEL',crit:'Crítico',critd:'Dano crít.',esq:'Esquiva',
  for:'FOR',vig:'VIG',mag:'MAG',esp:'ESP',sor:'SOR'};
function baseNivel(n){return {for:10+1.6*(n-1),vig:10+1.4*(n-1),mag:10+1.6*(n-1),esp:10+1.4*(n-1),vel:10+.5*(n-1),sor:10+.4*(n-1)};}
// a Aurora (arma fixa da historia): ATQ 24 e ATQ.M 20. Nao ha refino: outras armas e equipamentos so somam status
const AURORA={atk:24,atkm:20};
function statusJux(nivel,semEquip){
  const n=nivel||JOGO.nivel,b=baseNivel(n);
  const eq={hp:0,mp:0,atk:0,def:0,atkm:0,defm:0,vel:0,sor:0,crit:0,esq:0};
  if(!semEquip){for(const [s] of SLOTS_EQ){const id=JOGO.equip[s];if(id){const bb=bonusItem(id);for(const k in bb)eq[k]=(eq[k]||0)+bb[k];}}const ba=bonusBase('jux');for(const k in ba)eq[k]=(eq[k]||0)+ba[k];}   // com o +N da forja (e da Aurora)
  const f=(!semEquip&&JOGO.buff&&ITENS[JOGO.buff.id])?ITENS[JOGO.buff.id].buff:{};
  const B=(!semEquip&&typeof bonusEcos==='function')?bonusEcos():{pct:{},soma:{},esp:{}},F=B.flat||{};
  const m=k=>1+(f[k]||0)+(B.pct[k]||0);
  const r={
    for:Math.round(b.for),vig:Math.round(b.vig),mag:Math.round(b.mag),esp:Math.round(b.esp),sor:Math.round(b.sor+eq.sor),
    hp:Math.round((200+b.vig*10+eq.hp+(F.hp||0))*m('hp')),
    mp:Math.round((30+b.esp*3+eq.mp+(F.mp||0))*m('mp')),
    atk:Math.round((b.for+AURORA.atk+eq.atk+(F.atk||0))*m('atk')),
    def:Math.round((b.vig+eq.def+(F.def||0))*m('def')),
    atkm:Math.round((b.mag+AURORA.atkm+eq.atkm+(F.atkm||0))*m('atkm')),
    defm:Math.round((b.esp+eq.defm+(F.defm||0))*m('defm')),
    vel:Math.round(b.vel+eq.vel+(B.soma.vel||0)),
  };
  r.crit=Math.min(50,Math.round(5+r.sor/4+eq.crit+(B.soma.crit||0)));
  r.critd=150;
  r.esq=Math.min(50,Math.round(r.sor/6+eq.esq+(B.soma.esq||0)));
  r.esp_=semEquip?B.esp:somaEsp(B.esp,espEquip('jux'));   // + efeitos das pecas da forja (parte 2)
  r.base=statusBase(n);r.comida=f;r.eq=eq;
  return r;
}
// o mesmo sem nada equipado (para comparar e para o laboratorio)
function statusBase(n){const b=baseNivel(n);return {hp:Math.round(200+b.vig*10),mp:Math.round(30+b.esp*3),atk:Math.round(b.for+AURORA.atk),def:Math.round(b.vig),
  atkm:Math.round(b.mag+AURORA.atkm),defm:Math.round(b.esp),vel:Math.round(b.vel),crit:Math.round(5+b.sor/4),critd:150,esq:Math.round(b.sor/6)};}
function nomeArma(){const a=JOGO.equip.arma;return a&&ITENS[a]?nomeIt(a):nomeIt('aurora');}   // o Jux sempre tem a Aurora (com o +N da forja)
// desenho do ícone de um item (sem imagem: frasco, pão, peça de equipamento, gema)
let ICO_IMG=null;
function iconeItem(c,id,x,y,s){
  const IC=window.JUX_ICONES;if(IC&&!ICO_IMG){ICO_IMG=new Image();ICO_IMG.src=IC.atlas;}
  const k_=IC?IC.ordem.indexOf(ITENS[id]&&ITENS[id].base?ITENS[id].base:id):-1;   // comida caprichada: o icone da normal
  if(k_>=0&&ICO_IMG.complete&&ICO_IMG.naturalWidth){c.drawImage(ICO_IMG,k_*IC.t,0,IC.t,IC.t,x-s*.1,y-s*.1,s*1.2,s*1.2);return;}
  const it=ITENS[id]||{tipo:'tesouro',cor:'#fff'},k=s/16;c.save();c.translate(x,y);c.scale(k,k);c.lineWidth=1.2;c.strokeStyle='#0a1830';
  const cor=it.cor||'#fff';
  if(it.tipo==='consumivel'){c.fillStyle='#d8eef8';c.fillRect(6,1,4,3);c.fillStyle=cor;c.beginPath();c.arc(8,10,5,0,6.283);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(5,7,2,2);}
  else if(it.tipo==='comida'){c.fillStyle=cor;c.beginPath();c.ellipse(8,10,7,4.5,0,0,6.283);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.5)';c.fillRect(4,8,4,1.5);}
  else if(it.tipo==='elmo'){c.fillStyle=cor;c.beginPath();c.arc(8,10,6,Math.PI,0);c.lineTo(14,12);c.lineTo(2,12);c.closePath();c.fill();c.stroke();}
  else if(it.tipo==='armadura'){c.fillStyle=cor;c.beginPath();c.moveTo(3,3);c.lineTo(13,3);c.lineTo(14,14);c.lineTo(2,14);c.closePath();c.fill();c.stroke();c.fillStyle='rgba(0,0,0,.25)';c.fillRect(7,3,2,11);}
  else if(it.tipo==='luvas'||it.tipo==='botas'){c.fillStyle=cor;c.fillRect(3,5,10,8);c.strokeRect(3,5,10,8);c.fillRect(it.tipo==='botas'?9:3,11,4,4);}
  else if(it.tipo==='acessorio'){c.strokeStyle=cor;c.lineWidth=2.4;c.beginPath();c.arc(8,9,4.5,0,6.283);c.stroke();c.fillStyle='#fff';c.fillRect(7,3,2,2);}
  else if(id==='fruta'){c.fillStyle='#3f8a4a';c.fillRect(7,1,2,4);for(const [a,b] of [[5,9],[11,9],[8,13]]){c.fillStyle=cor;c.beginPath();c.arc(a,b,3.4,0,6.283);c.fill();c.stroke();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(a-1.6,b-1.8,1.4,1.4);}}
  else if(id==='erva'){c.fillStyle=cor;for(const r of[-.6,0,.6]){c.save();c.translate(8,14);c.rotate(r);c.beginPath();c.ellipse(0,-6,2.6,6,0,0,6.283);c.fill();c.stroke();c.restore();}c.fillStyle='#e8fbff';c.fillRect(7,3,2,2);}
  else if(id==='cachecol'){c.fillStyle=cor;c.beginPath();c.moveTo(2,4);c.quadraticCurveTo(8,9,14,4);c.lineTo(14,7);c.quadraticCurveTo(8,12,4,8);c.lineTo(5,15);c.lineTo(2,15);c.closePath();c.fill();c.stroke();c.fillStyle='#fff3e0';c.fillRect(2,12,3,1.2);c.fillRect(7,8,1.4,2);}
  else if(it.tipo==='arma'||id==='aurora'){c.fillStyle='#bff4ff';c.beginPath();c.moveTo(13,1);c.lineTo(15,3);c.lineTo(6,12);c.lineTo(4,10);c.closePath();c.fill();c.stroke();c.fillStyle='#8a6a4a';c.fillRect(2,11,4,3);}
  else{c.fillStyle=cor;c.beginPath();c.moveTo(8,1);c.lineTo(14,8);c.lineTo(8,15);c.lineTo(2,8);c.closePath();c.fill();c.stroke();}
  c.restore();
}
carregaJogo();
