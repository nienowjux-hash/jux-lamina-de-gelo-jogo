/* ============ DESCOBERTAS: explorar rende EXP, historia e recompensa ============
   Cada mapa tem marcos (ruinas, restos de acampamento, vistas, rastros). Chegar perto pela 1a vez abre uma fala (Jux, Bino, Aurora)
   e paga EXP (8% do nivel atual = ~1,5 luta). Achar TODOS os marcos do mapa paga um premio extra. Estado: JOGO.desc = [ids]. */
const DESCOBERTAS = [
  // ---- Trilha dos Pinheiros
  {id:'d_t_lanternas', regiao:'trilha', x:722, y:190, r:60, nome:'Lanternas do portão',
   fala:[['Jux','As lanternas azuis do portão ainda acesas. Alguém as mantém todos os dias.'],['Aurora','Os caçadores de Invernália, Portador. Eles acendem para os que não voltaram.']]},
  {id:'d_t_ponte', regiao:'trilha', x:800, y:395, r:55, nome:'Marcas sob a ponte',
   fala:[['Jux','Garras. Fundas. Na madeira da ponte e na pedra embaixo dela.'],['Bino','…Lobo grande. Passou aqui faz pouco.'],['Jux','Você sabe ler pegadas?'],['Bino','Sei ler fome.']]},
  {id:'d_t_lago', regiao:'trilha', x:560, y:640, r:70, nome:'Margem do lago congelado',
   fala:[['Jux','O gelo do lago é grosso e liso. Dá para patinar.'],['Aurora','Não é uma boa ideia, Portador.'],['Jux','Nunca é. É por isso que eu faço.']]},
  {id:'d_t_tronco', regiao:'trilha', x:300, y:745, r:60, nome:'Tronco do caçador',
   fala:[['Jux','Um tronco com marcas de machado e um nome riscado: HALVARD.'],['Aurora','Ele cortava lenha aqui… e seguiu trilha adentro. A última pista antes de ele sumir.']]},
  {id:'d_t_pedras', regiao:'trilha', x:1120, y:545, r:65, nome:'Pedras do santuário',
   fala:[['Jux','As pedras em volta do cristal têm runas antigas, quase apagadas.'],['Aurora','Palavras de proteção. Alguém as escreveu há muito tempo para manter o mal longe.']]},
  // pistas da missao "O amigo de neve do Tico" (CHEFE_BOLOTAO.md): so existem com a missao ativa e nao entram na contagem nem no premio da regiao
  {id:'d_t_chapeu', regiao:'trilha', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:360, y:700, r:60, nome:'Chapéu de balde',
   fala:[['Jux','Um chapéu de balde enferrujado, amassado, caído de lado perto do tronco.'],['Aurora','Quem usa um balde na cabeça, Portador, não tem cabeça de verdade. É um chapéu de boneco.'],['Jux','O Tico descreveu exatamente esse chapéu. Com orgulho.']]},
  {id:'d_t_rastro', regiao:'trilha', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:620, y:705, r:55, nome:'Rastro redondo',
   fala:[['Jux','Um sulco fundo e redondo na neve, de uma coisa muito grande rolando. Ele desce para o lago.'],['Bino','…Pesado.'],['Jux','Um boneco de neve não deveria deixar um rastro de carroça.']]},
  {id:'d_t_cenoura', regiao:'trilha', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:800, y:560, r:55, nome:'Cenoura no gelo',
   fala:[['Jux','Uma cenoura cravada no meio do gelo. Só dá para chegar aqui patinando.'],['Aurora','Ele deixou o nariz para trás, Portador. Ou o nariz fugiu dele.'],['Jux','Pista três. O dono disso está no lago.']]},
  // mundo novo (robo da demo, 2026-12-05): as pistas do Sr. Floco so existiam na trilha ANTIGA (fechada) -> a missao nao terminava.
  // Mesmos ids, agora na Trilha 1 (perto do caminho) e na margem do lago da Trilha 2 (o nariz do Bolotao continua no meio do lago).
  {id:'d_t_chapeu', regiao:'trilha1', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:280, y:450, r:45, nome:'Chapéu de balde',
   fala:[['Jux','Um chapéu de balde enferrujado, amassado, caído de lado na beira do caminho.'],['Aurora','Quem usa um balde na cabeça, Portador, não tem cabeça de verdade. É um chapéu de boneco.'],['Jux','O Tico descreveu exatamente esse chapéu. Com orgulho.']]},
  {id:'d_t_rastro', regiao:'trilha2', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:140, y:195, r:45, nome:'Rastro redondo',
   fala:[['Jux','Um sulco fundo e redondo na neve, de uma coisa muito grande rolando. Ele desce para o lago.'],['Bino','…Pesado.'],['Jux','Um boneco de neve não deveria deixar um rastro de carroça.']]},
  {id:'d_t_cenoura', regiao:'trilha2', extra:true, req:() => estadoMissao('amigo_floco') === 'ativa', x:95, y:300, r:45, nome:'Braço de galho',
   fala:[['Jux','Um galho seco fincado na margem, com uma luva de lã velha na ponta.'],['Aurora','Um braço de boneco, Portador. Arrancado e largado aqui.'],['Jux','Pista três. O resto do Sr. Floco está no lago.']]},
  // ---- Garganta Gelada
  {id:'d_g_arco', regiao:'garganta1', x:439, y:156, r:40, nome:'O arco do sol negro',
   fala:[['Jux','Uma bandeira preta com um sol negro, rasgada ao meio. A Ordem passou por aqui.'],['Bino','…Ela já foi tirada daquele poste. Alguém a pendurou de novo.']]},
  {id:'d_g_diario', regiao:'garganta1', x:175, y:205, r:40, nome:'Diário do Halvard',
   fala:[['Jux','Um diário de couro cravado numa tora. A letra é torta e firme.'],['Jux','"Dia 4: os lobos não fogem mais. Eles obedecem. Alguém os chama de noite."'],['Bino','…O Halvard escrevia assim. Eu o vi escrevendo.'],['Aurora','Guarde isso, Portador. Prova de que ele sabia do que estava vindo.']]},
  {id:'d_g_rastro', regiao:'garganta1', x:233, y:344, r:40, nome:'Rastro de ferro',
   fala:[['Jux','Pegadas largas e fundas, de botas com sola de ferro. Saem do acampamento do caçador e vão para o fundo da garganta.'],['Bino','…Muito peso. Não é um lobo.'],['Aurora','Um goblin, Portador. Um que anda como se fosse dono do lugar.']]},
  {id:'d_g_bandeira', regiao:'garganta1', x:289, y:133, r:35, nome:'Bandeirinha de osso',
   fala:[['Jux','Uma bandeirinha de pano e osso, com um dente de ferro pintado no meio.'],['Bino','…Marca de bando.'],['Jux','Um bando de goblins que fugiu de alguém e agora quer ter um nome. Eu entendo.']]},
  {id:'d_g_ponte', regiao:'garganta1', x:550, y:311, r:40, nome:'Ponte do rio congelado',
   fala:[['Jux','Uma ponte de pedra e madeira sobre um rio que parou no tempo.'],['Aurora','O rio congelou de uma vez só, Portador. Em uma única noite. Isso não é inverno.']]},
  {id:'d_g_torre', regiao:'garganta2', x:333, y:206, r:40, nome:'Torre de vigia em ruínas',
   fala:[['Jux','A torre está meio caída. Do alto, dava para ver a trilha inteira.'],['Bino','…A Ordem vigiava a trilha. Desde o começo.'],['Jux','Então não é perseguição. É um plano.']]},
  {id:'d_g_ritual', regiao:'garganta2', x:606, y:280, r:45, nome:'Círculo do ritual',
   fala:[['Jux','Um sol negro riscado no chão. Correntes soltas. Cristais roxos apagados.'],['Aurora','Eles prendiam algo aqui, Portador. E o drenavam.'],['Bino','…O lobo.'],['Jux','Ele não era só um monstro. Era uma bateria.']]},
  {id:'d_g_caverna', regiao:'garganta2', x:770, y:470, r:45, nome:'Boca da caverna do lobo',
   fala:[['Jux','Dentes de gelo, correntes grossas e uma luz azul fraca lá dentro.'],['Aurora','É aqui, Portador. Mas ainda não. Fique mais forte.']]},
  // ---- Caverna do lobo
  {id:'d_c_garras', regiao:'caverna1', x:170, y:395, r:45, nome:'Túnel das correntes',
   fala:[['Jux','Correntes da Ordem presas na rocha e marcas de garras fundas no gelo.'],['Bino','…Ele tentou fugir. Muitas vezes.'],['Aurora','A Ordem não queria um prisioneiro, Portador. Queria uma fonte de poder.']]},
  {id:'d_c_ossos', regiao:'caverna2', x:650, y:185, r:45, nome:'O nicho dos ossos',
   fala:[['Jux','Ossos antigos atrás dos cristais. Grandes. De lobo.'],['Aurora','Outros vieram antes dele, Portador. Nenhum saiu.'],['Jux','Então a gente vai ser o primeiro grupo a sair com estilo.']]},
  {id:'d_c_acamp', regiao:'caverna1', x:175, y:165, r:55, nome:'Acampamento da Ordem',
   fala:[['Jux','Um acampamento abandonado: estandarte do sol negro, tocha apagada, fogueira fria.'],['Bino','…Saíram com pressa.'],['Aurora','Os vigias da Ordem. Fugiram quando ouviram a gente chegando.']]},
  // ---- Vale dos Lobos
  {id:'d_v_carroca', regiao:'vale1', extra:true, req:() => estadoMissao('carroca_tombada') === 'ativa', x:242, y:300, r:40, nome:'A carroça do Capitão',
   fala:[['Jux','Uma carroça tombada, caixotes abertos e nabo espalhado na neve. É a do Capitão.'],['Bino','…Arrastaram o baú.'],['Jux','Um rastro fundo na neve. Pesado. Indo para o meio do vale.']]},
  {id:'d_v_pegadas', regiao:'vale1', extra:true, req:() => estadoMissao('carroca_tombada') === 'ativa', x:261, y:356, r:40, nome:'Pegadas gigantes',
   fala:[['Jux','Pegadas de lobo do tamanho da minha cabeça. Uma das patas arrasta: ele manca.'],['Aurora','Um lobo muito velho, Portador. E muito grande.']]},
  {id:'d_v_corrente', regiao:'vale1', extra:true, req:() => estadoMissao('carroca_tombada') === 'ativa', x:517, y:300, r:40, nome:'Elo de corrente roxa',
   fala:[['Jux','Um elo de corrente roxa, mordido ao meio. Marca da Ordem.'],['Aurora','Tentaram acorrentar alguma coisa aqui, Portador. Ela arrebentou a corrente com os dentes.'],['Bino','…Na toca.']]},
  {id:'d_v_toca', regiao:'vale1', x:483, y:289, r:45, nome:'A toca dos lobos',
   fala:[['Jux','Uma toca funda, costelas enormes na neve e pegadas do tamanho do meu escudo.'],['Bino','…Alfa.'],['Aurora','Os lobos daqui não têm olhos roxos, Portador. Estes são livres. E famintos.']]},
  {id:'d_p_acamp', regiao:'pico1', x:167, y:306, r:40, nome:'O acampamento dos caçadores',
   fala:[['Jux','Barraca rasgada, lanças fincadas, fogueira fria. Ninguém volta aqui faz tempo.'],['Aurora','Caçadores vinham ao Pico atrás do lobo antigo, Portador. Poucos desceram.'],['Jux','Ótimo. Adoro lugares com estatística ruim.']]},
  {id:'d_p_cranio', regiao:'pico2', x:389, y:168, r:60, nome:'O crânio gigante',
   fala:[['Jux','Isso é um crânio. De lobo. Do tamanho de uma casa.'],['Aurora','Um lobo de antes dos homens, Portador. O lobo antigo que vive aqui guarda os ossos do próprio ancestral.'],['Jux','Então não é um lugar de luta. É um túmulo. Vou falar baixo.']]},
  {id:'d_v_moinho', regiao:'vale2', x:600, y:300, r:45, nome:'O moinho congelado',
   fala:[['Jux','Um moinho com a roda presa no gelo. Alguém morava aqui e saiu com pressa.'],['Aurora','Os lobos tomaram o vale depois que a Ordem passou, Portador.'],['Jux','Então a Ordem nem precisou expulsar ninguém. Mandou os lobos fazerem isso.']]},
];
const PREMIO_DESC = {trilha:{gil:80, item:'hipocao', n:2, txt:'80 gil e 2 Hi-Poções'}, garganta:{gil:120, item:'fenix', n:1, txt:'120 gil e uma Pena de Fênix'}, vale:{gil:100, item:'eter', n:2, txt:'100 gil e 2 Éteres'}, caverna:{gil:150, item:'hipocao', n:2, txt:'150 gil e 2 Hi-Poções'}, pico:{gil:80, item:'elixir', n:1, txt:'80 gil e um Elixir'}};
// PRÊMIO DE EXPLORAR NO MUNDO NOVO (PLANO_FORJA.md parte 3, 2026-12-05): os trechos novos (garganta1/2...) nao batiam com PREMIO_DESC
// (nomes antigos) e achar tudo nao pagava nada. Agora: achar TODAS as descobertas de uma ZONA (os trechos juntos) da uma PEÇA RARA.
// Continente novo = zonas novas aqui. Vale tambem para quem ja tinha achado tudo antes (premioZonaPendente ao abrir o mapa).
const ZONAS_DESC = {
  trilha:   {trechos:['trilha1','trilha2','trilha3'], de:'da', nome:'Trilha dos Pinheiros', gil:80,  item:'hipocao', n:2},
  garganta: {trechos:['garganta1','garganta2'],       de:'da', nome:'Garganta Gelada',      gil:120, item:'manto_nevoa', n:1},
  vale:     {trechos:['vale1','vale2'],               de:'do', nome:'Vale dos Lobos',       gil:100, item:'botas_vale', n:1},
  caverna:  {trechos:['caverna1','caverna2'],         de:'da', nome:'Caverna',              gil:150, item:'anel_aurora', n:1},
  pico:     {trechos:['pico1','pico2'],               de:'do', nome:'Pico do Uivo',         gil:80,  item:'elmo_uivo', n:1},
};
const zonaDe = r => Object.keys(ZONAS_DESC).find(z => ZONAS_DESC[z].trechos.includes(r));
function zonaCompleta(z) {const Z = ZONAS_DESC[z], l = DESCOBERTAS.filter(d => Z.trechos.includes(d.regiao) && !d.extra); return l.length > 0 && l.every(d => (JOGO.desc || []).includes(d.id));}
function premioZona(z) {
  if (!z || !zonaCompleta(z) || (JOGO.premiosDesc || []).includes(z)) return false;
  const Z = ZONAS_DESC[z], it = ITENS[Z.item]; (JOGO.premiosDesc = JOGO.premiosDesc || []).push(z); JOGO.gil += Z.gil; daItem(Z.item, Z.n);
  som(SOM.ui_vez, .9); aviso('Todas as descobertas ' + Z.de + ' ' + Z.nome + '! ' + Z.gil + ' gil e ' + (it && it.rara ? '★ ' + it.nome : Z.n + 'x ' + (it ? it.nome : Z.item)), '#ffe27a'); return true;
}
let premioZonaVisto = false;
function premioZonaPendente() {if (premioZonaVisto || typeof JOGO !== 'object') return; premioZonaVisto = true; if (premioZona(zonaDe(REGIAO))) salvaJogo();}
const descRegiao = r => DESCOBERTAS.filter(d => d.regiao === r && !d.extra);
const descAtivas = r => DESCOBERTAS.filter(d => d.regiao === r && (!d.req || d.req()));
const descFeitas = r => descRegiao(r).filter(d => (JOGO.desc || []).includes(d.id)).length;
// EXP fora da luta (marcos, missoes): sobe de nivel igual a luta
function ganhaExpMapa(x) {
  x = Math.max(1, Math.round(x)); JOGO.exp = (JOGO.exp || 0) + x; let subiu = false;
  while (JOGO.nivel < NIVEL_MAX_J && JOGO.exp >= expProx(JOGO.nivel)) {JOGO.exp -= expProx(JOGO.nivel); JOGO.nivel++; subiu = true;}
  if (JOGO.nivel >= NIVEL_MAX_J) JOGO.exp = 0;
  return subiu;
}
function passoDescobertas() {
  if (typeof fala !== 'undefined' && fala || typeof uiAberto === 'function' && uiAberto() || typeof ab !== 'undefined' && ab.on || (typeof transicao !== 'undefined' && transicao)) return;
  premioZonaPendente();
  for (const d of descAtivas(REGIAO)) {
    if ((JOGO.desc || []).includes(d.id) || Math.hypot(hero.x - d.x, hero.y - d.y) > d.r) continue;
    (JOGO.desc = JOGO.desc || []).push(d.id);
    const exp = Math.round(expProx(JOGO.nivel) * .08), subiu = ganhaExpMapa(exp), feitas = descFeitas(REGIAO), tot = descRegiao(REGIAO).length;
    const linhas = d.fala.slice(); linhas.push(['✦', 'Descoberta: ' + d.nome + ' (+' + exp + ' EXP)' + (d.extra ? '' : ' · ' + feitas + '/' + tot)]);
    const completo = !d.extra && feitas === tot && PREMIO_DESC[REGIAO];
    fala = {linhas, i: 0, letras: 0, fim: () => {
      if (typeof pontosChefes === 'function') pontosChefes();
      if (subiu) aviso('Subiu para o nível ' + JOGO.nivel + '!', '#7dffa8');
      if (completo) {const p = PREMIO_DESC[REGIAO]; JOGO.gil += p.gil; daItem(p.item, p.n); som(SOM.ui_vez, .9); aviso('Todas as descobertas! ' + p.txt, '#ffe27a');}
      else premioZona(zonaDe(REGIAO));   // mundo novo: a zona inteira (os trechos juntos) da a peca rara
      salvaJogo();
    }};
    som(SOM.ui_vez, .6); salvaJogo(); return;
  }
}
