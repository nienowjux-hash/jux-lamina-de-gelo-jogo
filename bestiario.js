/* ============ BESTIARIO: matar inimigos preenche a ficha e paga premios ============
   JOGO.besta = {tipo: abates}; JOGO.bestaMarco = {tipo: marcos ja pagos}. A ficha se revela aos poucos:
   1 abate = nome e elemento; 5 = fraquezas e resistencias; 12 = o que ele deixa cair. Marcos de abates pagam EXP, gil, item e titulo. */
const BESTIARIO = [
  {id:'lobo', nome:'Lobo da Geada', el:'Gelo', fraco:'Fogo', resiste:'Gelo', drops:'Pelagem de Lobo, Poção (raro: Cristal)', cor:'#bfe3ff',
   desc:'Caça em bando e obedece a quem o chama de noite. Os de olhos roxos já não fogem de ninguém.',
   marcos:[[10,{exp:.1,gil:60,txt:'10% de um nível e 60 gil'}],[30,{exp:.2,item:'hipocao',n:1,txt:'20% de um nível e uma Hi-Poção'}],[75,{exp:.4,item:'minerio',n:3,titulo:'Caçador de Lobos',txt:'40% de um nível, 3 Minérios e o título Caçador de Lobos'}]]},
  {id:'bolota', nome:'Bolota', el:'Gelo', fraco:'Fogo e Raio', resiste:'Gelo e golpes físicos', drops:'Geleia de Neve, Poção (raro: Éter)', cor:'#cfeaff',
   desc:'Uma bola de neve com raiva. Ninguém sabe quem a ensinou a ficar com raiva.',
   marcos:[[10,{exp:.1,gil:50,txt:'10% de um nível e 50 gil'}],[30,{exp:.2,item:'eter',n:2,txt:'20% de um nível e 2 Éteres'}],[75,{exp:.4,item:'cristal',n:2,titulo:'Derretedor',txt:'40% de um nível, 2 Cristais e o título Derretedor'}]]},
  {id:'goblin', nome:'Goblin Saqueador', el:'Nenhum', fraco:'Gelo', resiste:'Nada', drops:'Antídoto, Pão de Mel (raro: Anel do Goblin)', cor:'#b8e8a0',
   desc:'Rouba gil com a Mão Leve. Fugiu de alguém e se achou rico.',
   marcos:[[10,{exp:.1,gil:80,txt:'10% de um nível e 80 gil'}],[30,{exp:.2,item:'antidoto',n:3,txt:'20% de um nível e 3 Antídotos'}],[75,{exp:.4,gil:400,titulo:'Cobrador de Goblins',txt:'40% de um nível, 400 gil e o título Cobrador de Goblins'}]]},
  {id:'acolito', nome:'Acólito do Eclipse', el:'Trevas', fraco:'Luz', resiste:'Trevas', drops:'Éter (raro: Cristal, Hi-Poção)', cor:'#c9a6ff',
   desc:'Encapuzado do sol negro. Não sente medo. Quando cai, só o manto fica.',
   marcos:[[5,{exp:.15,gil:150,txt:'15% de um nível e 150 gil'}],[15,{exp:.3,item:'fenix',n:1,txt:'30% de um nível e uma Pena de Fênix'}],[40,{exp:.5,item:'elixir',n:1,titulo:'Quebra-Eclipse',txt:'50% de um nível, um Elixir e o título Quebra-Eclipse'}]]},
  // o grande inimigo do Cap. 2 (o chefe e as lutas contam juntos: benta soma ignarok e ignarok_chefe)
  {id:'ignarok', nome:'Ignarok', el:'Fogo', fraco:'Gelo e Água', resiste:'Fogo (absorve)', drops:'Poção, Minério, Brasa de Ignarok (raro: Éter, Cristal, Pena de Fênix)', cor:'#ff9a5a',
   desc:'Um gigante de magma que a Ordem acorda debaixo da terra. Quer o Cristal de Invernália e derrete tudo no caminho.',
   marcos:[[1,{exp:.2,gil:200,txt:'20% de um nível e 200 gil'}],[5,{exp:.3,item:'brasa',n:3,txt:'30% de um nível e 3 Brasas de Ignarok'}],[15,{exp:.5,item:'elixir',n:1,titulo:'Apaga-Vulcão',txt:'50% de um nível, um Elixir e o título Apaga-Vulcão'}]]},
  // bichos do rio (Cap. 3, FICHA_CAP3_RIO.md)
  {id:'piranha', nome:'Piranha de Geada', el:'Gelo', fraco:'Fogo, Raio, Terra', resiste:'Gelo', drops:'Poção', cor:'#9fe8ff',
   desc:'Dentes de gelo e mau humor. Nunca vem sozinha: o cardume salta do rio de três em três.',
   marcos:[[10,{exp:.1,gil:100,txt:'10% de um nível e 100 gil'}],[30,{exp:.25,item:'hipocao',n:2,txt:'25% de um nível e 2 Hi-Poções'}]]},
  {id:'agua_viva', nome:'Água-viva do Degelo', el:'Água', fraco:'Terra', resiste:'Raio', drops:'Éter, Cristal de Gelo', cor:'#bfe8ff',
   desc:'Flutua sobre o rio com uma coroa de gelo derretendo. O Choque paralisa e o Clarão cega quem olha.',
   marcos:[[8,{exp:.12,gil:120,txt:'12% de um nível e 120 gil'}],[25,{exp:.25,item:'eter',n:2,txt:'25% de um nível e 2 Éteres'}]]},
  {id:'lontra', nome:'Lontra Ladra', el:'Nenhum', fraco:'Gelo', resiste:'Nada', drops:'Poção, Hi-Poção', cor:'#e0b080',
   desc:'Rouba um item da bolsa e mergulha na vez seguinte. Derrote-a antes e ela devolve, resmungando.',
   marcos:[[5,{exp:.1,gil:200,txt:'10% de um nível e 200 gil'}],[20,{exp:.25,item:'fenix',n:1,txt:'25% de um nível e uma Pena de Fênix'}]]},
  {id:'caranguejo', nome:'Caranguejo-Pedra', el:'Terra', fraco:'Raio', resiste:'Terra', drops:'Minério, Cristal de Gelo', cor:'#c98a5a',
   desc:'A carapaça é uma rocha de verdade. Fechado nela quase não sente nada: encha a barra de Quebra e ele leva o dobro.',
   marcos:[[5,{exp:.12,gil:150,txt:'12% de um nível e 150 gil'}],[20,{exp:.3,item:'elixir',n:1,txt:'30% de um nível e um Elixir'}]]},
  // bichos das aguas quentes (trecho 3 do rio)
  {id:'enguia', nome:'Enguia de Brasa', el:'Fogo', fraco:'Gelo, Água', resiste:'Fogo', drops:'Brasa de Ignarok, Poção', cor:'#ff8a3c',
   desc:'Escamas de rocha preta com magma nas frestas. A chicotada deixa Queimadura: um Remédio resolve.',
   marcos:[[8,{exp:.12,gil:150,txt:'12% de um nível e 150 gil'}],[25,{exp:.25,item:'remedio',n:2,txt:'25% de um nível e 2 Remédios'}]]},
  {id:'sapo_fervente', nome:'Sapo-Fervente', el:'Fogo', fraco:'Gelo', resiste:'Fogo', drops:'Hi-Poção, Remédio', cor:'#ff6a4a',
   desc:'Incha e, a cada três vezes, cospe água fervendo em todo mundo. Mau humor permanente.',
   marcos:[[6,{exp:.12,gil:150,txt:'12% de um nível e 150 gil'}],[20,{exp:.25,item:'hipocao',n:3,txt:'25% de um nível e 3 Hi-Poções'}]]},
  {id:'caramujo', nome:'Caramujo de Basalto', el:'Terra', fraco:'Raio, Gelo', resiste:'Terra, Fogo', drops:'Minério, Brasa de Ignarok', cor:'#9a8aa8',
   desc:'Fecha-se na casca de rocha vulcânica e quase não sente nada. O Jato de Vapor deixa Lento.',
   marcos:[[6,{exp:.12,gil:150,txt:'12% de um nível e 150 gil'}],[20,{exp:.3,item:'elixir',n:1,txt:'30% de um nível e um Elixir'}]]},
  {id:'morcego', nome:'Morcego de Vapor', el:'Trevas', fraco:'Gelo, Luz', resiste:'Trevas', drops:'Éter', cor:'#c0606a',
   desc:'Voa no vapor do rio. O rasante corta e o Sugar Energia rouba MP.',
   marcos:[[10,{exp:.1,gil:120,txt:'10% de um nível e 120 gil'}],[30,{exp:.25,item:'eter',n:3,txt:'25% de um nível e 3 Éteres'}]]},
  // trilha das cinzas (Cap. 3, Parte A2, FICHA_CAP3_CINZAS.md)
  {id:'salamandra', nome:'Salamandra de Cinza', el:'Fogo', fraco:'Gelo, Água', resiste:'Fogo', drops:'Brasa de Ignarok, Remédio, Poção', cor:'#ff7a3a',
   desc:'Lagarto de rocha com lava nas frestas. Cospe brasa (Queimadura) e depois se esconde no vapor: até a vez seguinte dela, metade dos golpes erra.',
   marcos:[[8,{exp:.12,gil:160,txt:'12% de um nível e 160 gil'}],[25,{exp:.25,item:'remedio',n:2,txt:'25% de um nível e 2 Remédios'}]]},
  {id:'fuligem', nome:'Fuligem', el:'Fogo', fraco:'Vento, Gelo', resiste:'Trevas', drops:'Colírio, Poção, Brasa de Ignarok', cor:'#b0a0a0',
   desc:'A "Bolota" do fogo: uma bolinha de fuligem com chama na cabeça. Anda em dupla, espirra fumaça (Cego) e, apertada, foge sem deixar nada.',
   marcos:[[10,{exp:.1,gil:150,txt:'10% de um nível e 150 gil'}],[30,{exp:.25,item:'colirio',n:3,txt:'25% de um nível e 3 Colírios'}]]},
  {id:'forjado', nome:'Forjado', el:'Trevas', fraco:'Gelo, golpes pesados (Bino)', resiste:'Físico, Trevas', drops:'Minério, Hi-Poção, Cristal', cor:'#b08ad8',
   desc:'Armadura vazia feita nas forjas e movida pelo Eclipse. Blindada até a primeira Quebra; a marreta do Bino enche a barra rápido e entra de verdade.',
   marcos:[[5,{exp:.15,gil:200,txt:'15% de um nível e 200 gil'}],[20,{exp:.3,item:'elixir',n:1,txt:'30% de um nível e um Elixir'}]]},
  {id:'mae_salamandra', nome:'Mãe-Salamandra', el:'Fogo', fraco:'Gelo', resiste:'Fogo', drops:'Brasa de Ignarok, Hi-Poção, Éter, Pena de Fênix', cor:'#ff8a3c',
   desc:'A mãe de todas as salamandras, no ninho de lava fora da trilha. Chama as filhotes e solta a Onda de Brasa em todos. Abaixo da metade a pele racha e a lava a deixa mais forte e rápida.',
   marcos:[[1,{titulo:'Domador de Brasas',txt:'o título Domador de Brasas'}]]},
  {id:'serpente', nome:'Serpente do Degelo', el:'Água', fraco:'Fogo, Terra', resiste:'Água, Gelo (até o degelo)', drops:'Hi-Poção, Éter, Pena de Fênix', cor:'#7fd6f5',
   desc:'Chefe do rio. Prendeu a Tartarok no gelo. Na água quente as placas de gelo derretem: fica mais rápida e forte, mas perde a resistência ao gelo.',
   marcos:[[1,{exp:.5,item:'elixir',n:1,txt:'50% de um nível e um Elixir'}]]},
  {id:'sombra_oskar', nome:'Sombra do Oskar', el:'Trevas', fraco:'Luz', resiste:'Trevas', drops:'Nenhum', cor:'#d6a6ff',
   desc:'O lenhador da praça, consumido pela Ordem. Bate a Tora do Medo no chão chorando. Vencido, desmaia e volta a ser gente.',marcos:[]},
  {id:'sombra_borin', nome:'Sombra do Borin', el:'Trevas', fraco:'Luz', resiste:'Trevas', drops:'Nenhum', cor:'#d6a6ff',
   desc:'O ferreiro, consumido pela Ordem. O martelo de sombra faz a terra tremer. Vencido, desmaia e volta a ser gente.',marcos:[]},
  {id:'sombra_ingrid', nome:'Sombra da Ingrid', el:'Trevas', fraco:'Luz', resiste:'Trevas', drops:'Nenhum', cor:'#d6a6ff',
   desc:'A cozinheira, consumida pela Ordem. A Sopa Amarga envenena e a Lágrima roxa cura os acólitos. Vencida, desmaia e volta a ser gente.',marcos:[]},
  {id:'morcego_rei', nome:'Guincho-Branco, o Morcego-Rei', el:'Gelo', fraco:'Vento e Luz', resiste:'Gelo', drops:'Hi-Poção, Éter, Cristal', cor:'#cfe6ff',
   desc:'Um morcego do tamanho de um urso, cego e branco de velho. Dorme pendurado no teto da Caverna do Lobo e caça pelo som. Até os lobos marcados evitam o canto dele.',
   marcos:[[1,{exp:.2,gil:230,txt:'20% de um nível e 230 gil'}]]},
  {id:'vesper', nome:'Irmão Vesper, o Acólito Renegado', el:'Trevas', fraco:'Luz e Gelo', resiste:'Trevas', drops:'Éter, Hi-Poção, Cristal', cor:'#c9a6ff',
   desc:'Fugiu da Ordem do Eclipse com um tomo proibido preso numa corrente. Rouba a sombra de quem passa pela Garganta. A própria Ordem quer ele de volta.',
   marcos:[[1,{exp:.2,gil:220,txt:'20% de um nível e 220 gil'}]]},
  {id:'goblin_rei', nome:'Grukk, o Saqueador-Rei', el:'Nenhum', fraco:'Gelo', resiste:'Nada', drops:'Hi-Poção, Pão de Mel, Éter', cor:'#e0c060',
   desc:'O rei dos goblins saqueadores, procurado no quadro da praça. Usa a pele de um lobo branco como capa e uma coroa de ossos. Rouba pão de todas as carroças da trilha.',
   marcos:[[1,{exp:.2,gil:200,txt:'20% de um nível e 200 gil'}]]},
  {id:'capitao', nome:'Capitão Dente-de-Ferro', el:'Nenhum', fraco:'Gelo', resiste:'Nada', drops:'Hi-Poção, Antídoto, Poção', cor:'#c9e89a',
   desc:'Um goblin enorme que se declarou capitão e vestiu as coisas de um homem que achava morto. Tem mais medo da Ordem do que de qualquer herói.',
   marcos:[[1,{exp:.2,gil:300,titulo:'Cobrador do Capitão',txt:'20% de um nível, 300 gil e o título Cobrador do Capitão'}]]},
  {id:'bolotao', nome:'Bolotão, o Rei da Neve', el:'Gelo', fraco:'Barra de Quebra (sem fraqueza elemental)', resiste:'Gelo', drops:'Geleia de Neve, Poção, Éter, Cristal', cor:'#9fd8ff',
   desc:'O Sr. Floco, um boneco de neve do Tico, que uma Bolota engoliu. Defende o lago congelado de quem patina nele. Por baixo da raiva, ainda é um boneco querido.',
   marcos:[[1,{titulo:'Amigo do Floco',txt:'o título Amigo do Floco'}]]},
  {id:'presa', nome:'Presa-Antiga, o Lobo Ancião', el:'Gelo', fraco:'Barra de Quebra (o Bino enche rápido)', resiste:'Gelo', drops:'Pelagem de Lobo, Hi-Poção, Éter', cor:'#cfe6ff',
   desc:'O lobo mais velho do Vale. Cego de um olho, livre de corrente. A Ordem tentou prendê-lo e ele mordeu a corrente até partir. Só protege a toca e os filhotes.',
   marcos:[[1,{titulo:'Respeitado pelo Ancião',txt:'o título Respeitado pelo Ancião'}]]},
  {id:'skoll', nome:'Skoll, o Alfa', el:'Gelo', fraco:'Fogo e Luz', resiste:'Gelo', drops:'Pelagem do Alfa', cor:'#9fe8ff',
   desc:'O lobo preso nas correntes da Ordem. Ele não queria lutar.',
   marcos:[[1,{exp:.3,gil:500,titulo:'Libertador do Alfa',txt:'30% de um nível, 500 gil e o título Libertador do Alfa'}]]},
];
const BESTA_CHEFES = new Set(['skoll', 'presa', 'bolotao', 'capitao', 'goblin_rei', 'vesper', 'morcego_rei', 'serpente', 'mae_salamandra', 'fenrir_prova', 'sombra_oskar', 'sombra_borin', 'sombra_ingrid']);   // lutas unicas
const benta = id => ((JOGO.besta || {})[id] || 0) + (id === 'ignarok' ? ((JOGO.besta || {}).ignarok_chefe || 0) : 0);
const bestaVisivel = () => BESTIARIO.filter(b => benta(b.id) > 0);
const titulosBesta = () => Object.values(JOGO.titulos || {});
// paga os marcos que ja foram alcancados (chamado ao abrir o mapa e o menu)
function colheBestiario() {
  JOGO.bestaMarco = JOGO.bestaMarco || {}; JOGO.titulos = JOGO.titulos || {}; let algo = false;
  for (const b of BESTIARIO) {
    const feitos = JOGO.bestaMarco[b.id] || 0;
    for (let i = feitos; i < b.marcos.length; i++) {
      const [n, r] = b.marcos[i]; if (benta(b.id) < n) break;
      JOGO.bestaMarco[b.id] = i + 1; algo = true;
      const exp = typeof ganhaExpMapa === 'function' ? Math.round(expProx(JOGO.nivel) * (r.exp || 0)) : 0;
      if (exp) ganhaExpMapa(exp); if (r.gil) JOGO.gil += r.gil; if (r.item) daItem(r.item, r.n || 1); if (r.titulo) JOGO.titulos[b.id] = r.titulo;
      aviso('Bestiário: ' + b.nome + ' ' + n + (n === 1 ? ' abate' : ' abates') + (r.titulo ? ' · título ' + r.titulo : '') + '!', b.cor);
    }
  }
  if (algo) salvaJogo();
}
// DESENHO E ONDE VIVE (PLANO_ATIVIDADES.md parte 2, 2026-12-05): a ficha mostra o inimigo ANIMADO com a mesma folha da luta
// (inimigos_sprites.js, carregado so quando o Bestiario abre: no site as imagens ficam em m/ e baixam uma a uma), onde ele vive e a
// peca rara que ele pode soltar (RAROS_INIMIGO em jogo.js; o nome so aparece depois que ela cair uma vez).
const VIVE_BESTA = {
  lobo: 'Trilha, Garganta, Vale, Caverna e Pico', bolota: 'Trilha, Garganta e Vale', goblin: 'Trilha, Garganta, Vale e Caverna',
  acolito: 'Trilha, Garganta, Caverna e Pico (depois que a Ordem aparece)', ignarok: 'Invernália: a fenda do altar, na noite do ataque (Capítulo 2)', skoll: 'Caverna: a câmara do Alfa (chefe)', presa: 'Vale dos Lobos: a toca (chefe)',
  bolotao: 'Trilha: o lago congelado (chefe)', capitao: 'Garganta: o acampamento (chefe)', goblin_rei: 'Trilha: procurado no quadro da praça (caça)', vesper: 'Garganta: procurado no quadro da praça (caça)', morcego_rei: 'Caverna do Lobo: procurado no quadro da praça (caça)',
  sombra_oskar: 'Invernália, na noite do ataque', sombra_borin: 'Invernália, na noite do ataque', sombra_ingrid: 'Invernália, na noite do ataque',
  piranha: 'O rio (Capítulo 3)', agua_viva: 'O rio (Capítulo 3)', lontra: 'O rio (Capítulo 3)', caranguejo: 'O rio (Capítulo 3)', enguia: 'O rio (Capítulo 3)',
  sapo_fervente: 'O rio (Capítulo 3)', caramujo: 'O rio (Capítulo 3)', morcego: 'O rio (Capítulo 3)', serpente: 'O rio (chefe, Capítulo 3)',
  salamandra: 'Trilha das Cinzas (Capítulo 3)', fuligem: 'Trilha das Cinzas (Capítulo 3)', forjado: 'Trilha das Cinzas (Capítulo 3)', mae_salamandra: 'Trilha das Cinzas (chefe, Capítulo 3)',
};
let BESTA_PEDIU = false; const BESTA_IMG = {};
function bestaFolha(id) {
  if (!window.JUX_INIM) {if (!BESTA_PEDIU) {BESTA_PEDIU = true; const s = document.createElement('script'); s.src = 'inimigos_sprites.js?v=cc1'; document.head.appendChild(s);} return null;}
  const I = window.JUX_INIM[id]; if (!I) return null;
  if (!BESTA_IMG[id]) {BESTA_IMG[id] = new Image(); BESTA_IMG[id].src = I.atlas;}
  return BESTA_IMG[id].complete && BESTA_IMG[id].naturalWidth ? [I, BESTA_IMG[id]] : null;
}
// o inimigo parado (quadros 0-3), centrado e no maior tamanho que cabe na caixa
function desenhaBesta(id, x, y, bw, bh) {
  ctx.save(); ctx.fillStyle = 'rgba(20,34,70,.75)'; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 8); ctx.fill();
  const F = bestaFolha(id);
  if (F) {const [I, im] = F, s = Math.min((bw - 12) / I.w, (bh - 10) / I.h), q = Math.floor(performance.now() / 200) % 4, c = I.cols || 1e9, r = I.r || 1;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(im, (q % c) * I.w * r, Math.floor(q / c) * I.h * r, I.w * r, I.h * r, x + (bw - I.w * s) / 2, y + bh - 5 - I.h * s, I.w * s, I.h * s);}
  else texto('…', x + bw / 2, y + bh / 2 + 6, 18, '#5a6688', 'center');
  ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(143,220,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 8); ctx.stroke(); ctx.restore();
}
function desenhaBestiario(cx, cy, w, h, y) {
  colheBestiario();
  const l = BESTIARIO; if (UI.sel >= l.length) UI.sel = 0;
  const ab = l.filter(b => benta(b.id) > 0).length;
  // os titulos podem passar da largura do painel (com todos sao 9): corta com … (cada um tambem aparece nos Marcos da ficha do bicho)
  {const tt = titulosBesta(); cortaTxt('Bestiário  ' + ab + '/' + l.length + ' descobertos' + (tt.length ? '  ·  Títulos (' + tt.length + '): ' + tt.join(', ') : ''), cx, cy - 4, 14, '#9fe8ff', w - 48);}
  // rolagem (2026-11-20): se o bestiario crescer alem da janela, a lista anda com o cursor
  const N = Math.max(3, Math.floor((y + h - 34 - (cy + 10)) / 40)), top = Math.max(0, Math.min(UI.sel - N + 2, l.length - N));
  if (l.length > N) {texto('▲', cx + 294, cy + 28, 15, top > 0 ? '#7fd6f5' : '#3a4a6a', 'center'); texto('▼', cx + 294, cy + 10 + N * 40 - 14, 15, top + N < l.length ? '#7fd6f5' : '#3a4a6a', 'center');}
  l.forEach((b, i) => {
    if (i < top || i >= top + N) return;
    const yy = cy + 10 + (i - top) * 40, k = benta(b.id), on = i === UI.sel;
    linhaSel(cx, yy, 280, 36, on); textoCabe(k ? b.nome : '? ? ?', cx + 22, yy + 24, 15, k ? '#fff' : '#5a6688', k ? 212 : 250);   // (2026-12-07) nome comprido (Irmão Vesper, o Acólito Renegado) encolhe um pouco para não ficar embaixo do ×N
    if (k) texto('×' + k, cx + 270, yy + 24, 13, '#ffe27a', 'right');
    ZONAS.push([cx, yy, cx + 280, yy + 36, () => {UI.sel = i;}]);
  });
  const b = l[UI.sel], k = benta(b.id), x2 = cx + 310, ww = w - 360; let yy = cy + 16;
  if (!k) {texto('? ? ?', x2, yy + 14, 24, '#5a6688'); texto('Derrote este inimigo para registrá-lo no bestiário.', x2, yy + 50, 14, '#9fb3d9'); return;}
  // desenho a esquerda, nome / abates / elemento / onde vive ao lado
  desenhaBesta(b.id, x2, yy - 6, 150, 112); const xt = x2 + 164, wt = ww - 164;
  textoCabe(b.nome, xt, yy + 14, 22, b.cor, wt); texto('Abates: ' + k, xt, yy + 40, 15, '#ffe27a'); textoCabe('Elemento: ' + b.el, xt, yy + 62, 15, '#c8d8f0', wt);
  // 'Vive em' em ate 2 linhas de 13 px (2026-12-05: o do Acolito, numa linha so, caia para 9 px e ainda passava do painel)
  if (VIVE_BESTA[b.id]) {const s = 'Vive em: ' + VIVE_BESTA[b.id]; ctx.font = 'bold 13px "Trebuchet MS"'; let l1 = '', resto = '';
    for (const p of s.split(' ')) {if (!resto && ctx.measureText(l1 + p).width <= wt) l1 += p + ' '; else resto += p + ' ';}
    if (!resto) texto(l1, xt, yy + 86, 13, '#9fe8ff'); else {texto(l1, xt, yy + 80, 13, '#9fe8ff'); textoCabe(resto.trim(), xt, yy + 97, 13, '#9fe8ff', wt);}}
  yy += 124;
  const quebra = (s, tam, cor) => {ctx.font = `bold ${tam}px "Trebuchet MS"`; let lin = ''; for (const p of s.split(' ')) {if (ctx.measureText(lin + p).width > ww) {texto(lin, x2, yy, tam, cor); yy += tam + 6; lin = '';} lin += p + ' ';} if (lin) {texto(lin, x2, yy, tam, cor); yy += tam + 6;}};
  quebra(b.desc, 14, '#e8f6ff'); yy += 8;
  // (2026-12-06, 'os chefes nao tem como ter mais de 1 abate, entao o bestiario nao faz sentido') chefe se revela inteiro no 1o abate
  const chefe = BESTA_CHEFES.has(b.id), kF = chefe && k >= 1 ? 99 : k;
  if (kF >= 5) {texto('Fraco a: ' + b.fraco, x2, yy, 15, '#7dffa8'); yy += 22; texto('Resiste a: ' + b.resiste, x2, yy, 15, '#ff9a9a'); yy += 28;} else {texto('Fraquezas: mais ' + (5 - k) + ' abate(s) para revelar', x2, yy, 14, '#5a6688'); yy += 28;}
  if (kF >= 12) {textoCabe((chefe ? 'Deixou cair: ' : 'Deixa cair: ') + b.drops, x2, yy, 14, '#ffd36a', ww); yy += 24;} else {texto('Drops: mais ' + (12 - k) + ' abate(s) para revelar', x2, yy, 14, '#5a6688'); yy += 24;}
  {const R = typeof RAROS_INIMIGO === 'object' && RAROS_INIMIGO[b.id];
    if (R && ITENS[R[0]]) {const achou = (JOGO.raros || {})[R[0]] || qtd(R[0]); textoCabe('Peça rara: ' + (achou ? '★ ' + ITENS[R[0]].nome : chefe && k >= 1 ? '★ ? ? ? (não caiu nessa luta)' : '★ ? ? ? (ainda não caiu)'), x2, yy, 14, achou ? '#ffd36a' : '#8a7a4a', ww); yy += 24;}}
  yy += 4;
  texto('Marcos', x2, yy, 15, '#9fe8ff'); yy += 22;
  const pagos = (JOGO.bestaMarco || {})[b.id] || 0;
  b.marcos.forEach(([n, r], i) => {const ok = i < pagos; textoCabe((ok ? '✔ ' : '☐ ') + n + (n === 1 ? ' abate' : ' abates') + ': ' + (ok || i === pagos ? r.txt : '???'), x2, yy, 13, ok ? '#7dffa8' : '#c8d8f0', ww); yy += 20;});
}
