// CONVERSAS DO GRUPO ANDANDO (PLANO_TATICO.md parte 4, 2026-12-06): de vez em quando, enquanto o Jux anda por uma area,
// o grupo troca umas falas curtas sobre o lugar, num quadrinho no canto de baixo (retrato + nome + fala), sem parar o jogo.
// Cada conversa toca UMA vez (JOGO.conversas). So entra quem ja esta no grupo: Bino (JOGO.bino.ativo), Felipe (JOGO.felipe),
// Aurora (a espada, depois de pega). O Bino fala pouco; o Felipe e preguicoso e muito esperto; a Aurora e antiga e seria.
'use strict';
const CONVERSAS = [
  // a vila
  {id: 'v_praca', onde: ['praca'], quem: ['jux', 'aurora'], l: [['jux', 'Essa árvore no meio da praça… ela parece mais velha que a própria vila.'], ['aurora', 'E é. Ela já estava aqui quando a primeira casa foi erguida.'], ['jux', 'Ótimo. Até as árvores daqui têm história pra contar.']]},
  {id: 'v_praca_b', onde: ['praca'], quem: ['jux', 'bino'], l: [['jux', 'Bino, você sempre come na barraca da Ingrid?'], ['bino', '…Todo dia.'], ['jux', 'Isso explica o tamanho.'], ['bino', '…Hmpf.']]},
  {id: 'v_forja', onde: ['forja'], quem: ['jux', 'bino'], l: [['jux', 'O Borin martela isso aqui desde que horas?'], ['bino', '…Desde antes do sol.'], ['jux', 'E ele ainda ri sozinho. Eu queria esse ânimo.']]},
  {id: 'v_casas', onde: ['casas'], quem: ['jux', 'aurora'], l: [['jux', 'Janela acesa, fumaça na chaminé… dá vontade de bater e pedir um chá.'], ['aurora', 'Você ainda não aprendeu a ficar parado, Portador.'], ['jux', 'Eu fico parado. Só não fico parado e com fome.']]},
  {id: 'v_portao', onde: ['portao'], quem: ['jux', 'bino'], l: [['jux', 'Daqui pra fora, é só neve e coisa que quer me morder.'], ['bino', '…Eu vou na frente.'], ['jux', 'Você sempre diz isso. E sempre vai mesmo.']]},
  {id: 'v_chiq', onde: ['chiqueiro'], quem: ['jux', 'aurora'], l: [['jux', 'Esse porco me olha como se soubesse de alguma coisa.'], ['aurora', 'Talvez saiba.'], ['jux', '…Não me assusta assim, Aurora.']]},
  // a trilha
  {id: 't1', onde: ['trilha1'], quem: ['jux', 'aurora'], l: [['aurora', 'Pegadas de lobo. Frescas.'], ['jux', 'Como você sabe que são frescas?'], ['aurora', 'Porque a neve ainda não as cobriu. Olhe para baixo de vez em quando.']]},
  {id: 't1_b', onde: ['trilha1'], quem: ['jux', 'bino'], l: [['jux', 'Bino, você já se perdeu nessa trilha?'], ['bino', '…Uma vez. Criança.'], ['jux', 'E aí?'], ['bino', '…A Vovó achou. Com a bengala.']]},
  {id: 't2', onde: ['trilha2'], quem: ['jux', 'aurora'], l: [['jux', 'Um lago congelado. Será que dá pra pescar aqui?'], ['aurora', 'Dá. Mas o peixe grande mora no fundo, e é paciente.'], ['jux', 'Paciência. Logo o que eu menos tenho.']]},
  {id: 't3', onde: ['trilha3'], quem: ['jux', 'aurora'], l: [['aurora', 'Esse santuário é dos antigos. Eles conversavam com o gelo.'], ['jux', 'E o gelo respondia?'], ['aurora', 'Responde até hoje. Você está segurando a resposta.']]},
  // garganta, vale, pico, caverna
  {id: 'g1', onde: ['garganta1', 'garganta2'], quem: ['jux', 'bino'], l: [['jux', 'Esses paredões me dão a sensação de que alguém está olhando lá de cima.'], ['bino', '…Está.'], ['jux', 'Era pra você dizer que não, Bino.']]},
  {id: 'g2', onde: ['garganta2'], quem: ['jux', 'aurora'], l: [['jux', 'Uma torre aqui no meio do nada. Quem constrói uma torre no meio do nada?'], ['aurora', 'Quem quer ver o inimigo chegar antes de ser visto.'], ['jux', 'Faz sentido. Odeio quando faz sentido.']]},
  {id: 'va1', onde: ['vale1', 'vale2'], quem: ['jux', 'aurora'], l: [['aurora', 'O Vale dos Lobos. Ande devagar, eles escutam longe.'], ['jux', 'Eu ando devagar. É a minha barriga que faz barulho.']]},
  {id: 'va2', onde: ['vale2'], quem: ['jux', 'bino'], l: [['jux', 'Um moinho girando sozinho no meio do vale. Bonito e assustador.'], ['bino', '…O vento.'], ['jux', 'Eu sei que é o vento, Bino. Deixa eu ter medo em paz.']]},
  {id: 'p1', onde: ['pico1', 'pico2'], quem: ['jux', 'bino'], l: [['jux', 'Esse vento quer me arrancar a cara.'], ['bino', '…Fica atrás de mim.'], ['jux', 'Tá vendo? É por isso que você é meu melhor amigo.']]},
  {id: 'p2', onde: ['pico1', 'pico2'], quem: ['jux', 'aurora'], l: [['aurora', 'Lá de cima dá para ver a vila inteira.'], ['jux', 'E dá pra ver a chaminé da Vovó. Ela deve estar fazendo sopa.'], ['aurora', 'Você pensa muito em comida, Portador.'], ['jux', 'Eu penso em casa. A comida vem junto.']]},
  {id: 'c1', onde: ['caverna1', 'caverna2'], quem: ['jux', 'bino'], l: [['jux', 'Escuro, úmido e com cheiro de bicho. Lugar perfeito.'], ['bino', '…Perfeito?'], ['jux', 'Pra sair correndo, Bino. Perfeito pra sair correndo.']]},
  // capitulo 3 (com o Felipe)
  {id: 'f_rio', onde: ['rio'], quem: ['jux', 'felipe'], l: [['jux', 'Felipe, você vai remar ou vai só olhar a paisagem?'], ['felipe', 'Eu calculei. Se eu remar, a gente chega dois minutos antes.'], ['jux', 'E?'], ['felipe', 'E não vale a pena.']]},
  {id: 'f_cinzas', onde: ['cinzas'], quem: ['jux', 'felipe'], l: [['jux', 'Cinza caindo do céu. Isso é bom ou ruim?'], ['felipe', 'Vulcão perto. Vento sul. Daqui a uma hora vai piorar.'], ['jux', 'Como você sabe disso tudo?'], ['felipe', 'Eu presto atenção. Dá menos trabalho do que correr depois.']]},
  {id: 'f_bras', onde: ['brasaria'], quem: ['jux', 'felipe', 'bino'], l: [['jux', 'Uma cidade inteira de fogo. Minha espada de gelo tá com medo.'], ['bino', '…Calor.'], ['felipe', 'Cinquenta e dois graus perto das forjas. Eu medi com o dedo.'], ['jux', 'Ninguém mede temperatura com o dedo, Felipe.'], ['felipe', 'Eu meço. Doeu.']]},
];
const CONV_LUGAR = ['praca', 'casas', 'forja', 'chiqueiro', 'portao', 'trilha1', 'trilha2', 'trilha3', 'garganta1', 'garganta2', 'vale1', 'vale2', 'pico1', 'pico2', 'caverna1', 'caverna2', 'rio', 'cinzas', 'brasaria'];
const CONV_NOME = {jux: 'Jux', bino: 'Bino', felipe: 'Felipe', aurora: 'Aurora'};
const CV = {anda: 0, espera: 40 + Math.random() * 30, atual: null, i: 0, t: 0, ult: 0};
function convTem(q) {
  try {
    if (q === 'jux') return true;
    if (q === 'bino') return !!(JOGO.bino && JOGO.bino.ativo);
    if (q === 'felipe') return !!JOGO.felipe;
    if (q === 'aurora') return !!(typeof hero === 'object' && hero.espada);
  } catch (e) {}
  return false;
}
function convLivre() {
  return !(typeof fala !== 'undefined' && fala) && !(typeof uiAberto === 'function' && uiAberto()) && !(typeof ab === 'object' && ab.on) &&
    !(typeof VISTA !== 'undefined' && VISTA) && !(typeof PM === 'object' && PM.on) && !(typeof FIM_DEMO === 'object' && FIM_DEMO.on) && !window.__tut;
}
function convPasso(dt) {
  if (!CV.atual) {
    if (typeof REGIAO === 'undefined' || !CONV_LUGAR.includes(REGIAO) || !convLivre() || window.__semSalvar && !window.__convTeste) return;
    if (typeof hero === 'object' && hero.anda) CV.anda += dt;
    if (CV.anda < CV.espera) return;
    const vistos = (JOGO.conversas = JOGO.conversas || {});
    const c = CONVERSAS.find(k => k.onde.includes(REGIAO) && !vistos[k.id] && k.quem.every(convTem));
    CV.anda = 0; CV.espera = 70 + Math.random() * 50;
    if (!c) return;
    vistos[c.id] = true; CV.atual = c; CV.i = 0; CV.t = 0;
    try {if (typeof som === 'function') som(SOM.ui_mover, .25);} catch (e) {}
    return;
  }
  if (!convLivre()) return;   // uma fala abriu (moradores, menu): a conversa espera
  CV.t += dt; const [, txt] = CV.atual.l[CV.i], dur = Math.max(2.6, 1.2 + txt.length * .055);
  if (CV.t > dur) {CV.i++; CV.t = 0; if (CV.i >= CV.atual.l.length) {CV.atual = null; try {salvaJogo();} catch (e) {}}}
}
function desenhaConversa() {
  const ag = performance.now(), dt = Math.min(.1, (ag - (CV.ult || ag)) / 1000); CV.ult = ag;
  convPasso(dt);
  if (!CV.atual || !convLivre()) return;
  const [q, txt] = CV.atual.l[CV.i], dur = Math.max(2.6, 1.2 + txt.length * .055);
  const a = Math.min(1, CV.t / .25, (dur - CV.t) / .3), x = 14, y = (typeof H === 'number' ? H : 540) - 104, w = 350, h = 64;
  ctx.save(); ctx.globalAlpha = Math.max(0, a);
  ctx.fillStyle = 'rgba(6,14,30,.78)'; ctx.strokeStyle = 'rgba(127,214,245,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill(); ctx.stroke();
  const R = typeof RET === 'object' && RET[q], im = typeof RETI === 'object' && RETI[q];
  ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, 48, 48, 7); ctx.clip(); ctx.fillStyle = '#16233a'; ctx.fillRect(x + 8, y + 8, 48, 48);
  if (R && im && im.complete && im.naturalWidth) {const s = Math.min(R.w, R.h); ctx.drawImage(im, (R.w - s) / 2, 0, s, s, x + 8, y + 8, 48, 48);}
  ctx.restore();
  ctx.textAlign = 'left'; ctx.font = 'bold 13px "Trebuchet MS"'; ctx.fillStyle = q === 'aurora' ? '#9fffe0' : q === 'bino' ? '#ff9a8a' : q === 'felipe' ? '#b8ffa0' : '#9fd8ff';
  ctx.fillText(CONV_NOME[q] || q, x + 66, y + 22);
  ctx.font = '13px "Trebuchet MS"'; ctx.fillStyle = '#eef6ff';
  let lin = '', yy = y + 41; const max = w - 78;
  for (const p of txt.split(' ')) {const tt = lin ? lin + ' ' + p : p; if (lin && ctx.measureText(tt).width > max) {ctx.fillText(lin, x + 66, yy); yy += 16; lin = p;} else lin = tt;}
  if (lin) ctx.fillText(lin, x + 66, yy);
  ctx.restore();
}
