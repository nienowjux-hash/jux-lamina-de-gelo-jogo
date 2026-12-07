/* ============ MINI-CHEFES: lutas opcionais escondidas nos mapas ============
   Cada mapa tem um chefe opcional: uma presenca vermelha no chao. Conversar abre a fala e a escolha de lutar. Vencer paga EXP, gil e um
   equipamento exclusivo, e o chefe nao volta. Estado: JOGO.chefes = {id:true}; JOGO.chefePend = id (premio a entregar ao voltar ao mapa). */
const MINICHEFES = [
  {id:'bolotao', regiao:'trilha', nome:'Bolotão, o Rei da Neve', tipo:'bolotao', nv:5, hp:5, forca:1.35, exp:7, x:470, y:655, cor:'#9fd8ff', musica:'chefe_bolotao',
   req:() => typeof estadoMissao === 'function' && estadoMissao('amigo_floco') === 'ativa' && typeof pistasFloco === 'function' && pistasFloco() >= 3,
   pre:[['Bolotão','MEU. LAGO.', 0],
     ['Jux','Aquilo é um chapéu de balde?'],
     ['Bino','…Aquilo está olhando para nós.'],
     ['Aurora','Uma Bolota que engoliu um boneco inteiro, Portador. É lenta, mas pesa uma carroça.'],
     ['Bolotão','NINGUÉM. DESLIZA. NO. MEU. GELO.', 0],
     ['Jux','…Eu deslizo, sim.'],
     ['Bolotão','BRUUUUF!', 0]],
   pos:[['Sr. Floco','Eu era… muito maior… e muito mais bravo. Desculpa.', 2],
     ['Jux','Tudo bem. Você só estava cuidando do lago.'],
     ['Sr. Floco','…Posso ficar aqui? Eu gosto do gelo.', 3],
     ['Jux','O lago é seu. Só não me peça para parar de patinar.']],
   rec:{exp:.35, gil:150, item:'amuleto_vida', n:1, txt:'Amuleto da Vida (o coração de gelo), 150 gil e muita EXP'}},
  {id:'capitao', regiao:'garganta1', nome:'Capitão Dente-de-Ferro', tipo:'capitao', nv:7, hp:5.5, forca:1.4, exp:8, x:250, y:167,   // 2026-11-30: no acampamento do trecho 1 novo (garganta1.html)
   cor:'#c9e89a',
   req:() => typeof estadoMissao === 'function' && estadoMissao('machado_halvard') === 'ativa' && typeof pistasCapitao === 'function' && pistasCapitao() >= 3,
   pre:[['Capitão','ALTO! Este é o território do Capitão Dente-de-Ferro! Tributo, ou apanha!', 0],
     ['Jux','Essa cota de malha tem o nome HALVARD gravado por dentro.'],
     ['Capitão','…Nome é só nome. Eu achei, é meu.', 1],
     ['Bino','…O Halvard está vivo. Ele pediu de volta.'],
     ['Capitão','Vivo?! Então… então eu estou usando roupa de gente viva?! Isso é pior!', 1],
     ['Jux','Última chance: devolve ou a gente leva.'],
     ['Capitão','Bando! Ao ataque! …Bando? …Ótimo, estou sozinho. Tudo bem. EU É QUE SOU O BANDO!', 2]],
   pos:[['Capitão','Pode levar… Eu só queria… ser capitão de alguma coisa.', 3],
     ['Jux','Ei. Você pode ser capitão de outra coisa. Sem a roupa dos outros.'],
     ['Capitão','…Eu sei plantar nabo.', 1], ['Bino','…Nabo é bom.']],
   rec:{exp:.45, gil:240, item:'cota_malha', n:1, txt:'Cota de Malha (a do Halvard), 240 gil e muita EXP'}},
  {id:'presa', regiao:'vale1', nome:'Presa-Antiga, o Lobo Ancião', tipo:'presa', nv:8, hp:5.5, forca:1.4, exp:8, x:500, y:311,   // 2026-11-30: na frente da toca do Vale novo (vale1.html)
   cor:'#cfe6ff',
   req:() => typeof estadoMissao === 'function' && estadoMissao('carroca_tombada') === 'ativa' && typeof pistasPresa === 'function' && pistasPresa() >= 3,
   pre:[['✦','Dois olhos se acendem no escuro da toca. Um azul. O outro, branco e cego.'],
     ['Presa-Antiga','…Fraco não entra na minha toca.', 2],
     ['Aurora','Ele é livre, Portador. Não é da Ordem. Ele só protege a toca.'],
     ['Jux','Então a gente só precisa provar que não é ameaça.'],
     ['Bino','…Ou que é ameaça grande demais.'],
     ['Presa-Antiga','A corrente deles não me segurou. Vocês também não vão.', 2],
     ['✦','Nível recomendado: 13. Ele é muito mais forte que os lobos do Vale: treine e volte.']],
   // 2026-12-01: o lobo pensando, a corrente cortada e o bau agora acontecem na finalizacao da luta (final_presa.js); aqui so o depois
   pos:[['✦','Na neve, ao lado do baú do Capitão, ficou um dente enorme do lobo.'],
     ['Bino','…Ele te deu um dente.'], ['Aurora','É respeito, Portador. Entre lobos, não existe presente maior.']],
   rec:{exp:.5, gil:90, item:'presa_anciao', n:1, txt:'Presa do Ancião (acessório: ATQ +8, Crítico +4%), o Baú do Capitão, 90 gil e muita EXP'}},
  // MISSOES DE CACA (PLANO_TATICO.md parte 3, 2026-12-06): so aparece depois de aceitar o cartaz no quadro Procura-se da praca (caca.js).
  // Grukk fica na frente do acampamento goblin da trilha (trilha1), com dois saqueadores; ele e o primeiro (recebe a vida e a forca de chefe).
  {id:'goblin_rei', regiao:'trilha1', nome:'Grukk, o Saqueador-Rei', tipo:'goblin_rei', tipos:['goblin_rei', 'goblin', 'goblin'], nv:7, hp:4.5, forca:1.3, exp:6, x:378, y:346,   // (2026-12-07) em 338,338 ficava colado na palicada, com a sombra em cima das estacas e do cano ('continua ali bugado'): agora no chao livre, na beira da trilha
   cor:'#e0c060', musica:'chefe_grukk', caca:true, desenha:c => desenhaAlfaMapa(c),
   req:() => typeof JOGO === 'object' && (JOGO.cacas || {}).goblin_rei === 'aceita',
   pre:[['Grukk','PARADOS! Quem pisa na trilha do REI paga pedágio de pão!', 0],
     ['Jux','Você é o goblin do cartaz. Dez carroças de pão, Grukk.'],
     ['Grukk','Onze. O cartaz está velho.', 1],
     ['Bino','…Ele está usando um lobo inteiro de capa.'],
     ['Grukk','Rei usa capa. Rei usa coroa. Rei come pão. Bando! Pega eles!', 2]],
   // (2026-12-06) a finalizacao agora e BRUTAL (final_grukk.js): o Grukk morre na luta, entao ele nao fala mais depois dela
   pos:[['✦','O bando do Grukk sumiu entre os pinheiros. Do rei, só sobrou a coroa de ossos, trincada na neve.'],
     ['Bino','…Ainda serve.'],
     ['Jux','Pode ficar com ela. Sem rei, o bando só sabe correr.'],
     ['Bino','…E o pão volta pra vila.']],
   rec:{exp:.4, gil:260, item:'coroa_grukk', n:1, txt:'Coroa de Ossos do Grukk (elmo raro: ATQ +4, DEF +4, SOR +8), 260 gil e muita EXP'}},
  // CACA da Caverna (FICHA_CACA_MORCEGO.md, 2026-12-07): o 3o cartaz. Na beira de gelo do lago subterraneo (caverna1, a direita), canto escondido.
  {id:'morcego_rei', regiao:'caverna1', nome:'Guincho-Branco, o Morcego-Rei', tipo:'morcego_rei', tipos:['morcego_rei'], nv:9, hp:5, forca:1.4, exp:7.5, x:616, y:190,
   cor:'#cfe6ff', musica:'chefe_morcego', fundo:'caverna', caca:true, desenha:c => desenhaAlfaMapa(c),
   req:() => typeof JOGO === 'object' && (JOGO.cacas || {}).morcego_rei === 'aceita',
   pre:[['✦','Lá no alto, uma coisa branca e enorme está pendurada de cabeça para baixo. Ela respira devagar.'],
     ['Bino','…'],
     ['Jux','(Sem barulho. Sem barulho…)'],
     ['✦','Uma pedrinha rola do pé do Bino.'],
     ['Guincho-Branco','KRRRIIIIIIII!', 0],
     ['Jux','…Ótimo, Bino.']],
   pos:[['✦','Da caverna sobe um silêncio que ninguém ouvia há anos. Só a asa branca ficou, presa no gelo.'],
     ['Jux','Vamos antes que acorde outro.'],
     ['Bino','…Tem outro?']],
   rec:{exp:.42, gil:320, item:'asa_guincho', n:1, txt:'Capa de Asa do Guincho-Branco (acessório raro: VEL +6, ESQ +6, DEF +3), 320 gil e muita EXP'}},
  // CACA da Garganta (FICHA_CACA_VESPER.md, 2026-12-07): o 2o cartaz do quadro. Na frente da torre em ruinas do trecho 2, sozinho.
  {id:'vesper', regiao:'garganta2', nome:'Irmão Vesper, o Acólito Renegado', tipo:'vesper', tipos:['vesper'], nv:8, hp:5, forca:1.35, exp:7, x:405, y:255,
   cor:'#c9a6ff', musica:'chefe_vesper', fundo:'garganta_circulo', caca:true, desenha:c => desenhaAlfaMapa(c),
   req:() => typeof JOGO === 'object' && (JOGO.cacas || {}).vesper === 'aceita',
   pre:[['Vesper','…Passos. Sombras novas. Que sorte a minha.', 0],
     ['Jux','Você é o acólito do cartaz. Devolve as sombras do pessoal.'],
     ['Vesper','Devolver? Eu só estou LENDO elas. Este livro tem fome, garoto.', 1],
     ['Bino','…O livro está olhando pra mim.'],
     ['Vesper','Ele gosta de sombras grandes. A sua vai dar um capítulo inteiro!', 2],
     ['Vesper','E você, garoto… cadê a sua? …Você não tem sombra.', 1],
     ['Jux','Já me disseram. Não faz falta.'],
     ['Vesper','Então você eu não leio. Eu RASGO!', 2]],
   pos:[['✦','O tomo caiu fechado na neve. As sombras roubadas voltaram correndo para a Garganta.'],
     ['Jux','A Ordem queria esse livro de volta. Vai ficar querendo.'],
     ['Bino','…Livro pesado. Bom pra bater.']],
   rec:{exp:.42, gil:300, item:'tomo_vesper', n:1, txt:'Tomo Acorrentado de Vesper (acessório raro: ATQ.M +6, DEF.M +6, VEL +3), 300 gil e muita EXP'}},
  // TRILHA DAS CINZAS (Cap. 3, Parte A2, FICHA_CAP3_CINZAS.md): a caverna de lava em cima a esquerda, fora do caminho. Sem pistas:
  // chegar na boca da caverna ja pergunta se entra. Luta com fundo 'ninho' e musica propria (vao no jux_encontro: fundo, musica).
  {id:'mae_salamandra', regiao:'cinzas', nome:'Mãe-Salamandra', tipo:'mae_salamandra', nv:20, hp:5, forca:1.35, exp:7, x:244, y:232, cor:'#ff8a4a',
   fundo:'ninho', musica:'chefe_mae_salamandra', ops:['Entrar','Ainda não'], desenha:c => {if (typeof cinzasCaverna === 'function') cinzasCaverna(c);},
   pre:[['✦','Um bafo quente sai da caverna. O chão está cheio de marcas de garra.'],
     ['Bino','…É grande.'],
     ['✦','Algo grande respira lá dentro… Entrar? (luta opcional e difícil · nível recomendado: 20)']],
   pos:[['✦','A Mãe-Salamandra recua para o fundo do ninho, em cima dos ovos, e fica quieta.'],
     ['Jux','Ela só estava protegendo os filhotes. A gente não volta para incomodar.'],
     ['Bino','…Ela deixou isso.'],
     ['✦','No chão, uma escama enorme, ainda quente, brilhando como brasa.']],
   rec:{exp:.5, gil:300, item:'coracao_brasa', n:1, txt:'Coração de Brasa (acessório: HP +60, ATQ +6, DEF.M +6), 300 gil e muita EXP'}},
];
const chefesRegiao = r => MINICHEFES.filter(c => c.regiao === r);
const chefeFeito = id => !!((JOGO.chefes || {})[id]);
// BOLOTAO NO LAGO GRANDE (trecho 2 do mundo novo, 2026-11-29, "a gente pega o nariz dele no meio do lago e ele aparece"):
// uma cenoura cravada no meio do gelo; puxar o nariz levanta o Bolotao e comeca a luta. Depois o Sr. Floco fica ali.
// trilha2.html#bolotao (teste): poe o Bino no time e deixa o chefe para lutar de novo.
// trilha2.html#bolotao_solo (teste): igual, mas o Bino (e o Felipe) vao para a reserva: so o Jux luta e faz a finalizacao sozinho.
const LAGO2_CEN = {x: 428, y: 282};
function pontosChefes() {for (let i = V.pontos.length - 1; i >= 0; i--) if (V.pontos[i].id.startsWith('chefe_') || V.pontos[i].id === 'floco') V.pontos.splice(i, 1);
  if (REGIAO === 'trilha2') {
    const testeBol = location.hash === '#bolotao' || location.hash === '#bolotao_solo';
    if (testeBol && typeof PROVAS === 'object' && PROVAS.chefe_bolotao && PROVAS.chefe_bolotao.chefe) PROVAS.chefe_bolotao.chefe.hp = 1.6;   // teste: o Bolotao com ~1/3 da vida (luta rapida)
    if (testeBol && !window.__bolHash) {window.__bolHash = true;   // teste (2026-11-29): Jux e Bino no nivel 20 (no minimo), vida cheia e pocoes
      // nivel 20: forte para testar a luta e a finalizacao rapido
      JOGO.nivel = Math.max(20, JOGO.nivel || 1); JOGO.exp = 0; JOGO.bino = Object.assign(JOGO.bino || {}, {ativo: true, entrou2: true, nivel: Math.max(20, (JOGO.bino || {}).nivel || 1)}); JOGO.bino.exp = JOGO.bino.exp || 0;
      if (typeof mandaReserva === 'function' && typeof tiraDaReserva === 'function') {if (location.hash === '#bolotao_solo') {mandaReserva('bino'); mandaReserva('felipe');} else {tiraDaReserva('bino'); tiraDaReserva('felipe');}}
      JOGO.inv = JOGO.inv || {}; for (const [k, n] of [['pocao', 10], ['hipocao', 5], ['eter', 5]]) JOGO.inv[k] = Math.max(JOGO.inv[k] || 0, n); if (typeof encheVida === 'function') encheVida(); if (JOGO.chefes) delete JOGO.chefes.bolotao; if (typeof salvaJogo === 'function') salvaJogo();}
    V.pontos.push(chefeFeito('bolotao') ? {id: 'floco', x: LAGO2_CEN.x, y: LAGO2_CEN.y, r: 40} : {id: 'chefe_bolotao', x: LAGO2_CEN.x, y: LAGO2_CEN.y, r: 30});}
  if (REGIAO === 'trilha' && chefeFeito('bolotao')) V.pontos.push({id: 'floco', x: 470, y: 655, r: 40});
  for (const c of chefesRegiao(REGIAO)) {if (c.id === 'capitao' && chefeFeito(c.id)) V.pontos.push({id: 'capitao', x: c.x, y: c.y, r: 46}); else if (!chefeFeito(c.id) && (!c.req || c.req())) V.pontos.push({id: 'chefe_' + c.id, x: c.x, y: c.y, r: 46});}}
// desenho no mapa: uma sombra e um brilho vermelho pulsando (o chefe escondido), com o nome quando o Jux chega perto
function desenhaChefes() {
  if (REGIAO === 'trilha2') {if (chefeFeito('bolotao')) desenhaFlocoMapa(LAGO2_CEN); else desenhaCenouraGelo(LAGO2_CEN);}
  for (const c of chefesRegiao(REGIAO)) {
    if (c.id === 'capitao') {desenhaCapitaoMapa(c); continue;}
    if (c.id === 'bolotao' && chefeFeito(c.id)) {desenhaFlocoMapa(c); continue;}
    if (c.id === 'presa') {desenhaOlhosToca(c); continue;}
    if (c.desenha) {c.desenha(c); continue;}   // desenho proprio (a caverna de lava das cinzas)
    if (chefeFeito(c.id) || (c.req && !c.req())) continue;
    const p = .6 + .4 * Math.sin(t * 3), d = Math.hypot(hero.x - c.x, hero.y - c.y);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c.x, c.y - 10, 0, c.x, c.y - 10, 46); g.addColorStop(0, `rgba(255,70,50,${.45 * p})`); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 46, c.y - 56, 92, 92);
    ctx.restore();
    ctx.save(); ctx.fillStyle = 'rgba(8,10,30,.55)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 16, 5, 0, 0, 6.283); ctx.fill();
    ctx.font = 'bold 20px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,0,0,.9)'; ctx.strokeText('☠', c.x, c.y - 10 + Math.sin(t * 3) * 2); ctx.fillStyle = '#ff8a7a'; ctx.fillText('☠', c.x, c.y - 10 + Math.sin(t * 3) * 2);
    if (d < 90) {ctx.font = 'bold 11px "Trebuchet MS"'; ctx.strokeText(c.nome, c.x, c.y - 30); ctx.fillStyle = '#fff'; ctx.fillText(c.nome, c.x, c.y - 30);}
    ctx.restore();
  }
}
// a cenoura cravada no gelo (por codigo): um montinho de neve, o nariz laranja inclinado com o talinho verde e um brilho piscando
function desenhaCenouraGelo(c) {
  const x = c.x, y = c.y, d = Math.hypot(hero.x - x, hero.y - y), b = .5 + .5 * Math.sin(t * 3);
  ctx.save();
  ctx.fillStyle = 'rgba(10,20,50,.35)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1, 9, 3, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#e8f2ff'; ctx.beginPath(); ctx.ellipse(x, y - 1, 7, 3.2, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#c2d6f2'; ctx.beginPath(); ctx.ellipse(x + 1.5, y, 5, 1.8, 0, 0, 6.283); ctx.fill();
  ctx.translate(x - 1, y - 2); ctx.rotate(-.5);
  const g = ctx.createLinearGradient(0, 0, 0, -16); g.addColorStop(0, '#d9561a'); g.addColorStop(1, '#ff9a3a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2.6, 0); ctx.lineTo(2.6, 0); ctx.lineTo(.4, -16); ctx.lineTo(-.4, -16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,10,.7)'; ctx.lineWidth = .7; for (const k of [-5, -9, -12.5]) {ctx.beginPath(); ctx.moveTo(-1.6, k); ctx.lineTo(.4, k + .8); ctx.stroke();}
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x + 3, y - 14, 0, x + 3, y - 14, 10 + 4 * b); gl.addColorStop(0, `rgba(255,200,120,${.35 * b})`); gl.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = gl; ctx.fillRect(x - 12, y - 30, 30, 30);
  ctx.fillStyle = `rgba(255,255,255,${.8 * b})`; ctx.fillRect(x + 5, y - 15, 1.4, 1.4); ctx.restore();
  if (d < 70) {ctx.save(); ctx.font = 'bold 11px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,20,.9)'; ctx.strokeText('Cenoura no gelo', x, y - 26); ctx.fillStyle = '#ffd9a8'; ctx.fillText('Cenoura no gelo', x, y - 26); ctx.restore();}
}
// olhos do Lobo Anciao no escuro da toca (por codigo): aparecem quando as 3 pistas foram achadas; piscam devagar.
// O olho esquerdo e branco (cego), o direito azul-gelo. Depois da vitoria, so um bafo frio de vez em quando.
function desenhaOlhosToca(c) {
  if (chefeFeito(c.id) || (c.req && !c.req())) return;
  const [ox, oy] = REGIAO === 'vale1' ? [488, 240] : [727, 500], pisca = (t % 5.2) < .15, a = .75 + .25 * Math.sin(t * 2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 26); g.addColorStop(0, `rgba(140,200,255,${.25 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(ox - 26, oy - 26, 52, 52);
  if (!pisca) {ctx.fillStyle = `rgba(235,240,250,${a})`; ctx.fillRect(ox - 7, oy - 1, 4, 2); ctx.fillStyle = `rgba(150,220,255,${a})`; ctx.fillRect(ox + 3, oy - 1, 4, 2);}
  ctx.restore();
  if (Math.hypot(hero.x - c.x, hero.y - c.y) < 90) {ctx.save(); ctx.font = 'bold 11px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,20,.9)'; const yn = oy - 40; ctx.strokeText(c.nome, ox, yn); ctx.fillStyle = '#cfe6ff'; ctx.fillText(c.nome, ox, yn); ctx.restore();}   // (2026-12-06) o nome em cima da toca: antes ficava bem na frente dos olhos
}
// premio entregue quando se volta ao mapa depois da vitoria
function colheChefe() {
  const id = JOGO.chefePend; if (!id) return; const c = MINICHEFES.find(q => q.id === id); JOGO.chefePend = null; if (!c) return;
  const exp = Math.round(expProx(JOGO.nivel) * c.rec.exp), subiu = typeof ganhaExpMapa === 'function' ? ganhaExpMapa(exp) : false;
  JOGO.gil += c.rec.gil; if (c.rec.item) daItem(c.rec.item, c.rec.n || 1);
  const linhas = c.pos.slice(); linhas.push(['✦', 'Recompensa: ' + c.rec.txt + ' (+' + exp + ' EXP)']);
  // (2026-12-07) o terceiro alfa caçado: avisa do prêmio final do quadro da praça (caca.js, premioFinalCaca)
  if (c.caca && ['goblin_rei', 'vesper', 'morcego_rei'].every(k => chefeFeito(k)) && !((JOGO.cacas || {}).premioFinal)) linhas.push(['✦', 'Todos os alfas do quadro foram caçados! Volte ao Quadro de Caçadas da praça: tem algo esperando por você lá.']);
  fala = {linhas, i: 0, letras: 0, fim: () => {if (subiu) aviso('Subiu para o nível ' + JOGO.nivel + '!', '#7dffa8'); salvaJogo();}};
  salvaJogo();
}

// o Sr. Floco (o Bolotao derrotado) no mapa: a pilha de neve com o chapeu e a cenoura, a beira do lago (tools/cut_floco_mapa.py)
const FLOM = window.JUX_FLOCO || null, FLOMI = new Image(); if (FLOM) FLOMI.src = FLOM.atlas;
function desenhaFlocoMapa(c) {
  if (!FLOM || !FLOMI.complete) return;
  const d = Math.hypot(hero.x - c.x, hero.y - c.y), bob = Math.sin(t * 2) * 1.2;
  ctx.save(); ctx.fillStyle = 'rgba(8,10,30,.4)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 20, 5, 0, 0, 6.283); ctx.fill();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; {const r = FLOM.r || 1; ctx.drawImage(FLOMI, 0, 0, FLOM.w * r, FLOM.h * r, c.x - FLOM.ancora[0], c.y - FLOM.ancora[1] + bob, FLOM.w, FLOM.h);} ctx.restore();   // r: atlas HD
  if (d < 100) {ctx.save(); ctx.font = 'bold 11px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText('Sr. Floco', c.x, c.y - 48); ctx.fillStyle = '#fff'; ctx.fillText('Sr. Floco', c.x, c.y - 48); ctx.restore();}
}
// o Capitao no mapa (sprite do tools/cut_capitao_mapa.py): no covil quando a missao o revela; depois da luta vira mercador no mesmo lugar
const CAPM = window.JUX_CAPITAO || null, CAPMI = new Image(); if (CAPM) CAPMI.src = CAPM.atlas;
function desenhaCapitaoMapa(c) {
  const feito = chefeFeito(c.id); if (!feito && (c.req && !c.req())) return;
  if (!CAPM || !CAPMI.complete) return;
  const q = Math.floor(t * (feito ? 1.6 : 3)) % CAPM.n, esp = hero.x < c.x ? -1 : 1, d = Math.hypot(hero.x - c.x, hero.y - c.y);
  ctx.save(); ctx.fillStyle = 'rgba(8,10,30,.5)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 20, 6, 0, 0, 6.283); ctx.fill();
  if (!feito) {ctx.globalCompositeOperation = 'lighter'; const p = .6 + .4 * Math.sin(t * 3), g = ctx.createRadialGradient(c.x, c.y - 24, 0, c.x, c.y - 24, 52); g.addColorStop(0, `rgba(255,70,50,${.28 * p})`); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 52, c.y - 76, 104, 104); ctx.globalCompositeOperation = 'source-over';}
  ctx.translate(c.x, c.y); ctx.scale(esp, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  {const r = CAPM.r || 1; ctx.drawImage(CAPMI, q * CAPM.w * r, 0, CAPM.w * r, CAPM.h * r, -CAPM.ancora[0], -CAPM.ancora[1], CAPM.w, CAPM.h);} ctx.restore();   // r: atlas HD (tools/cut_capitao_mapa.py)
  if (d < 100) {ctx.save(); ctx.font = 'bold 11px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; const nm = feito ? 'Capitão (mercador)' : c.nome; ctx.strokeText(nm, c.x, c.y - 74); ctx.fillStyle = '#fff'; ctx.fillText(nm, c.x, c.y - 74); ctx.restore();}
}

// o alfa de uma CACA no mapa (caca_mapa.js, tools/cut_caca_mapa.py): parado respirando, virado para o Jux, brilho vermelho embaixo; some depois de vencido
const CACAM = window.JUX_CACA || null, CACAMI = {};
if (CACAM) for (const [n, a] of Object.entries(CACAM.alfas)) CACAMI[n] = Object.assign(new Image(), {src: a.atlas});
function desenhaAlfaMapa(c) {
  if (chefeFeito(c.id) || (c.req && !c.req())) return;
  const A = CACAM && CACAM.alfas[c.tipo], im = CACAMI[c.tipo]; if (!A || !im || !im.complete) return;
  const q = [0, 1, 2, 1][Math.floor(t * 2.4) % 4] % A.n, esp = hero.x < c.x ? -1 : 1, d = Math.hypot(hero.x - c.x, hero.y - c.y), p = .6 + .4 * Math.sin(t * 3);   // respira 0-1-2-1 (o quadro 3 mudava a mao de lugar)
  ctx.save(); ctx.fillStyle = 'rgba(8,10,30,.5)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 18, 5, 0, 0, 6.283); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(c.x, c.y - 20, 0, c.x, c.y - 20, 48); g.addColorStop(0, `rgba(255,70,50,${.26 * p})`); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 48, c.y - 68, 96, 96); ctx.globalCompositeOperation = 'source-over';
  ctx.translate(c.x, c.y); ctx.scale(esp, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const r = A.r || 1; ctx.drawImage(im, q * A.w * r, 0, A.w * r, A.h * r, -A.ancora[0], -A.ancora[1], A.w, A.h); ctx.restore();   // r: atlas em alta resolucao (tools/cut_caca_mapa.py)
  if (d < 100) {ctx.save(); ctx.font = 'bold 11px "Trebuchet MS"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText('☠ ' + c.nome, c.x, c.y - A.h - 6); ctx.fillStyle = '#ffd36a'; ctx.fillText('☠ ' + c.nome, c.x, c.y - A.h - 6); ctx.restore();}
}
