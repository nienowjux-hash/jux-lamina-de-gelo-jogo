// MISSOES DE CACA (PLANO_TATICO.md parte 3, 2026-12-06): o quadro "Procura-se" da praca (ref/caca/quadro_procura.png ->
// assets/caca/quadro_procura.png, tools/cut_caca_mapa.py). Ler o quadro mostra os cartazes; aceitar um cartaz faz o alfa aparecer
// no mapa dele (MINICHEFES em chefes.js, com req JOGO.cacas[id] === 'aceita'). Vencer paga o premio (colheChefe) e o cartaz fica "CAÇADO".
'use strict';
// (2026-12-06, 'o quadro de caçadas tá bugado') antes ficava colado no pilar de pedra e no banco e era desenhado por cima de tudo:
// agora fica no chao livre na frente do banco, com colisao e na ordem de profundidade dos bonecos (cacaDesenhos -> lista npcs)
const CACA_PONTO = {praca: {x: 160, y: 218, r: 30}};   // x,y = pe do poste do quadro (2026-12-06: no chao aberto entre a barraca, a lanterna e o banco; em 262 os galhos da arvore sem folhas passavam por cima)
// so aparece depois que o Bino entra no time (pedido 2026-12-06)
const cacaLiberada = () => typeof JOGO === 'object' && !!(JOGO.bino && JOGO.bino.ativo)
  && !((typeof ataque2 === 'function' && ataque2()) || (typeof emAtaque === 'function' && emAtaque()));   // na vila em ataque o quadro some
const CACA_BLOQ = P => [P.x - 30, P.y - 8, P.x + 30, P.y + 3];
const CACAS = [
  {id: 'goblin_rei', nome: 'Grukk, o Saqueador-Rei', onde: 'Trilha da Floresta, no acampamento goblin', nv: 7,
   premio: 'Coroa de Ossos do Grukk (elmo raro) e 260 gil', txt: 'Roubou onze carroças de pão da trilha. Usa um lobo branco de capa.'},
  {id: 'vesper', nome: 'Irmão Vesper, o Acólito Renegado', onde: 'Garganta Gelada, na frente da torre em ruínas', nv: 8,
   premio: 'Tomo Acorrentado de Vesper (acessório raro) e 300 gil', txt: 'Fugiu da Ordem do Eclipse com um livro proibido acorrentado. Quem passa perto dele perde a sombra por três dias.'},
  {id: 'morcego_rei', nome: 'Guincho-Branco, o Morcego-Rei', onde: 'Caverna do Lobo, na beira do lago de gelo', nv: 9,
   premio: 'Capa de Asa do Guincho-Branco (acessório raro) e 320 gil', txt: 'Do tamanho de um urso, cego e branco. Caça pelo som: derrubou três caçadores só com o grito. Vá em silêncio.'},
];
const cacaEstado = id => (typeof chefeFeito === 'function' && chefeFeito(id)) ? 'feita' : ((JOGO.cacas || {})[id] === 'aceita' ? 'aceita' : 'nova');
let cacaLivreFeito = false;
const cacaIv = setInterval(() => {
  if (typeof V !== 'object' || !V.pontos || typeof REGIAO === 'undefined' || typeof livre !== 'function') return;
  const P = CACA_PONTO[REGIAO]; if (!P) {clearInterval(cacaIv); return;}
  if (typeof NOMES === 'object') NOMES.caca = 'Quadro de Caçadas';
  if (!cacaLivreFeito) {   // colisao do quadro (o pe e o poste): por cima do livre() do mapa
    const livre0 = livre; cacaLivreFeito = true;
    livre = function (x, y) { if (cacaLiberada()) { const [a, b, c, d] = CACA_BLOQ(P); if (x + 6 >= a && x - 6 <= c && y + 2 >= b && y - 4 <= d) return false; } return livre0(x, y); };
  }
  const tem = V.pontos.findIndex(p => p.id === 'caca');
  if (cacaLiberada() && tem < 0) V.pontos.push({id: 'caca', x: P.x, y: P.y, r: P.r});
  if (!cacaLiberada() && tem >= 0) V.pontos.splice(tem, 1);
}, 300);
// (2026-12-07) PRÊMIO FINAL DO QUADRO: quem caçar os três alfas da demo ganha o título Caçador-Mor, a Insígnia do Caçador-Mor e 500 gil
// (lista fixa: cartazes novos dos próximos capítulos não 'desfazem' o prêmio)
const CACA_TRIO = ['goblin_rei', 'vesper', 'morcego_rei'];
const cacaTrioFeito = () => CACA_TRIO.every(id => cacaEstado(id) === 'feita');
function premioFinalCaca() {JOGO.cacas.premioFinal = true; if (typeof daItem === 'function') daItem('insignia_caca', 1); JOGO.gil = (JOGO.gil || 0) + 500;
  JOGO.titulos = JOGO.titulos || {}; JOGO.titulos.quadro_caca = 'Caçador-Mor'; try {salvaJogo();} catch (e) {}
  if (typeof som === 'function' && typeof SOM === 'object') som(SOM.ui_vez, .8);}
function abreCaca() {
  JOGO.cacas = JOGO.cacas || {};
  if (cacaTrioFeito() && !JOGO.cacas.premioFinal) {   // a primeira vez no quadro depois do terceiro alfa
    fala = {linhas: [['✦', 'Os três cartazes estão riscados com um X bem grande. Embaixo deles, alguém pregou um envelope com o seu nome.'],
      ['Jux', 'É pra mim?'],
      ['✦', 'Dentro: 500 gil e uma insígnia de prata com três presas cruzadas. Um bilhete: “Ao Caçador-Mor de Invernália. A vila dorme tranquila.”'],
      ['Bino', '…Combina com você.'],
      ['Jux', 'Combina com nós dois. Você que fazia o barulho.'],
      ['✦', 'Você ganhou o título CAÇADOR-MOR, a Insígnia do Caçador-Mor (ATQ +5, SOR +10, Crítico +2%) e 500 gil!']], i: 0, letras: 0,
      fim: () => {premioFinalCaca(); setTimeout(menuCaca, 0);}};
    return;}
  const linhas = [['✦', 'Um quadro de madeira com cartazes pregados. Em cima, gravado à faca: PROCURA-SE. Recompensa para quem trouxer a paz de volta.']];
  if (!(JOGO.cacas || {}).visto) linhas.push(['Bino', '…Monstro grande. Prêmio grande.'], ['Jux', 'Tradução do Bino: vamos.']);
  JOGO.cacas = JOGO.cacas || {}; JOGO.cacas.visto = true;
  fala = {linhas, i: 0, letras: 0, fim: () => setTimeout(menuCaca, 0)};
}
function menuCaca() {   // (2026-12-07, verificador de layout) lista com o nome curto e subtitulo curto: o painel das escolhas tem 380 px; o nome inteiro sai no cartaz
  const rot = {nova: '', aceita: '  (aceita)', feita: '  ✔ CAÇADO'};
  const ops = CACAS.map(c => '☠ ' + c.nome.split(',')[0] + ' · Nv ' + c.nv + rot[cacaEstado(c.id)]).concat(['Fechar']);
  const sub = (JOGO.cacas || {}).premioFinal ? '★ Caçador-Mor · Novos cartazes em breve.' : 'Cace os três alfas e ganhe um prêmio. (' + CACA_TRIO.filter(id => cacaEstado(id) === 'feita').length + '/3)';
  UI.escolha = {id: 'caca', titulo: ['QUADRO DE CAÇADAS', sub], ops, sel: 0, acao: i => {
    UI.escolha = null; const c = CACAS[i]; if (!c) return;
    const st = cacaEstado(c.id);
    if (st === 'feita') {fala = {linhas: [['✦', c.nome + ': CAÇADO. Alguém riscou o cartaz com um X bem grande.']], i: 0, letras: 0, fim: () => setTimeout(menuCaca, 0)}; return;}
    if (st === 'aceita') {fala = {linhas: [['✦', c.txt], ['✦', 'Onde: ' + c.onde + '.'], ['✦', 'Recompensa: ' + c.premio + '.']], i: 0, letras: 0, fim: () => setTimeout(menuCaca, 0)}; return;}
    fala = {linhas: [['✦', 'PROCURA-SE: ' + c.nome + '. ' + c.txt], ['✦', 'Visto por último: ' + c.onde + '. Nível recomendado: ' + c.nv + '.'], ['✦', 'Recompensa: ' + c.premio + '.']], i: 0, letras: 0,
      fim: () => setTimeout(() => {
        UI.escolha = {id: 'caca_aceita', ops: ['Aceitar a caçada', 'Agora não'], sel: 0, acao: k => {
          UI.escolha = null; if (k !== 0) return;
          JOGO.cacas[c.id] = 'aceita'; try {salvaJogo();} catch (e) {}
          if (typeof som === 'function' && typeof SOM === 'object') som(SOM.ui_vez, .6);
          fala = {linhas: [['Jux', 'Arranquei o cartaz. ' + c.nome.split(',')[0] + ', aí vamos nós.'], ['Bino', '…Eu levo o pão de volta.'],
            ['✦', 'Caçada aceita! Ele agora está esperando: ' + c.onde + '.']], i: 0, letras: 0};
        }};
        if (typeof som === 'function' && typeof SOM === 'object') som(SOM.ui_vez, .5);
      }, 0)};
  }};
  if (typeof som === 'function' && typeof SOM === 'object') som(SOM.ui_vez, .5);
}
// o quadro desenhado na praca; um "!" dourado pulando quando tem cartaz novo
const CACA_IMG = window.JUX_CACA ? Object.assign(new Image(), {src: JUX_CACA.quadro.src}) : null;
const CACA_H = 82;
function cacaDesenhos() {   // o quadro entra na lista dos bonecos, ordenado pelo pe (o Jux passa na frente e atras)
  const P = CACA_PONTO[REGIAO]; if (!P || !cacaLiberada() || !CACA_IMG || !CACA_IMG.complete || !CACA_IMG.naturalWidth) return [];
  return [[P.y, () => {
    const h = CACA_H, w = h * CACA_IMG.naturalWidth / CACA_IMG.naturalHeight;
    ctx.save(); ctx.fillStyle = 'rgba(8,12,30,.32)'; ctx.beginPath(); ctx.ellipse(P.x, P.y + 1, w * .42, 4.5, 0, 0, 6.283); ctx.fill();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(CACA_IMG, P.x - w / 2, P.y + 3 - h, w, h); ctx.restore();
  }]];
}
// (2026-12-06) o nome colado no telhado do quadro (antes flutuava em cima do banco) e o "!" acima dele
function cacaRotulo(P) {
  const topo = P.y + 3 - CACA_H; ctx.save(); ctx.textAlign = 'center'; ctx.lineWidth = 3;
  if (CACAS.some(c => cacaEstado(c.id) === 'nova')) {
    const y = topo - 2 + Math.sin(performance.now() / 220) * 2;
    ctx.font = 'bold 15px "Trebuchet MS"'; ctx.strokeStyle = 'rgba(40,20,0,.9)'; ctx.strokeText('!', P.x, y); ctx.fillStyle = '#ffd36a'; ctx.fillText('!', P.x, y);
  }
  if (typeof hero === 'object' && Math.hypot(hero.x - P.x, hero.y - P.y) < 80) {
    const yt = topo + 12; ctx.font = 'bold 9px "Trebuchet MS"'; ctx.strokeStyle = 'rgba(0,0,0,.85)';
    ctx.strokeText('Quadro de Caçadas', P.x, yt); ctx.fillStyle = '#ffe9b0'; ctx.fillText('Quadro de Caçadas', P.x, yt);
  }
  ctx.restore();
}
function desenhaCacaMundo() {}
// o nome e o "!" saem DEPOIS das frentes do mapa (vila_motor.js chama cacaRotuloAr): antes o quadro e a arvore cobriam o nome
function cacaRotuloAr() {const P = CACA_PONTO[REGIAO]; if (P && cacaLiberada() && CACA_IMG && CACA_IMG.complete) cacaRotulo(P);}
