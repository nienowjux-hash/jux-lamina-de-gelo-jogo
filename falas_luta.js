/* FALAS NA LUTA (2026-11-29). Nos golpes: so a VOZ do nome do golpe (o balao nao combinou: "deixa so o som").
   banner() do batalha.html chama falaGolpe(): quem esta agindo (G.falante) fala o nome do golpe.
   Na finalizacao do Bolotao (final_bolotao.js): falaLuta() = voz + uma LEGENDA discreta embaixo, no meio da tela.
   Vozes: assets/voz (ROTEIRO_VOZ_GOLPES.md); so tocam as listadas em VOZ_PRONTAS. */
'use strict';
(function () {
  // arquivos de voz ja gravados (nome do golpe -> arquivo em assets/voz, sem extensao). Vazio ate chegarem as gravacoes.
  const VOZ_GOLPES = {
    'Lâmina Glacial': 'golpe_jux_lamina_glacial',
    'Tempestade de Gelo': 'golpe_jux_tempestade_gelo',
    'Dança Glacial': 'golpe_jux_danca_glacial',
    'Escudo de Cristal': 'golpe_jux_escudo_cristal',
    'Nevasca Eterna': 'golpe_jux_nevasca_eterna',
    'Prisão de Gelo': 'golpe_jux_prisao_gelo',
    'Espelho Glacial': 'golpe_jux_espelho_glacial',
    'Chuva de Estalactites': 'golpe_jux_estalactites',
    'Coração do Inverno': 'golpe_jux_coracao_inverno',
    'Aurora Boreal': 'golpe_jux_aurora_boreal',
    'Lâmina Zero Kelvin': 'golpe_jux_zero_kelvin',
    'Lança Boreal': 'golpe_jux_lanca_boreal',
    'Golpe de Marreta': 'golpe_bino_golpe_marreta',
    'Provocar': 'golpe_bino_provocar',
    'Quebra-Crânio': 'golpe_bino_quebra_cranio',
    'Muralha': 'golpe_bino_muralha',
    'Grito de Guerra': 'golpe_bino_grito_guerra',
    'Onda de Choque': 'golpe_bino_onda_choque',
    'Armadura de Pedra': 'golpe_bino_armadura_pedra',
    'Marreta Giratória': 'golpe_bino_marreta_giratoria',
    'Investida de Aríete': 'golpe_bino_investida_ariete',
    'Sangue de Pedra': 'golpe_bino_sangue_pedra',
    'Flecha Certeira': 'golpe_felipe_flecha_certeira',
    'Soneca': 'golpe_felipe_soneca',
    'Flecha Dupla': 'golpe_felipe_flecha_dupla',
    'Olho de Falcão': 'golpe_felipe_olho_falcao',
    'Rajada': 'golpe_felipe_rajada',
    'Flecha de Ninar': 'golpe_felipe_flecha_ninar',
    'Corrente de Ar': 'golpe_felipe_corrente_ar',
    'Chuva de Flechas': 'golpe_felipe_chuva_flechas',
    'Flecha Perfurante': 'golpe_felipe_flecha_perfurante',
    'Brisa Leve': 'golpe_felipe_brisa_leve',
    'Olho do Furacão': 'golpe_felipe_olho_furacao',
    'Flecha do Céu': 'golpe_felipe_flecha_ceu',
    'Tempestade do Sul': 'golpe_felipe_tempestade_sul',
    'Rolo Compressor': 'golpe_bolotao_rolo',
    'Avalanche de Neve': 'golpe_bolotao_avalanche',
    'Abraço Gelado': 'golpe_bolotao_abraco',
    'Bola de Neve': 'golpe_bolotao_bola',
    'Corrente do Tomo': 'golpe_vesper_corrente', 'Página Negra': 'golpe_vesper_pagina', 'Roubo de Sombra': 'golpe_vesper_sombra'};   // Vesper: vozes geradas pelo usuario (2026-12-07)   // ROTEIRO_VOZ_GOLPES.md
  // falas com voz ja gravada (nomes dos arquivos em assets/voz); so toca as que estao aqui (sem pedir arquivo que nao existe)
  // vozes ja gravadas (assets/voz): entram aqui quando o arquivo chega
  const VOZ_PRONTAS = new Set(['fin_mor_1_jux', 'fin_mor_2_bino', 'fin_ves_1_vesper', 'fin_ves_2_vesper', 'fin_ves_3_vesper', 'fin_ves_4_vesper', 'fin_ves_5_bino', 'fin_ves_6_jux', 'golpe_vesper_corrente', 'golpe_vesper_pagina', 'golpe_vesper_sombra', 'fin_gru_3_jux', 'fin_gru_4_bino', 'fin_gru_1_grukk', 'fin_gru_2_grukk', 'fin_gru_g1_grukk', 'fin_gru_g2_grukk', 'fin_osk_2_jux', 'fin_osk_3_jux', 'fin_osk_5_jux', 'fin_osk_6_bino', 'fin_osk_7_bino', 'fin_bor_1_borin', 'sombra_borin_abre', 'sombra_borin_meio', 'fin_ing_1_ingrid', 'fin_ing_2_jux', 'fin_ing_3_bino', 'fin_ing_g1_ingrid', 'fin_ing_4_jux', 'fin_ing_5_ingrid', 'sombra_ingrid_abre', 'sombra_ingrid_meio', 'fin_bor_2_bino', 'fin_bor_3_jux', 'fin_bor_4_jux', 'fin_bor_6_bino', 'fin_bor_5_borin', 'fin_bor_g1_borin', 'fin_osk_1_oskar', 'fin_osk_4_oskar', 'fin_osk_g1_oskar', 'fin_osk_g2_oskar', 
    'fin_sko_1_skoll', 'fin_sko_2_skoll', 'fin_ign_1_ignarok', 'fin_ign_5_ignarok', 'fin_ign_2_jux', 'fin_ign_3_bino', 'fin_ign_4_jux', 'fin_ign_6_jux', 'fin_pre_1_presa', 'fin_pre_2_presa', 'fin_pre_3_bino', 'fin_pre_4_jux', 'fin_pre_5_jux', 'fin_pre_6_jux', 'fin_pre_7_jux', 'fin_pre_8_bino', 'fin_cap_1_capitao', 'fin_cap_4_capitao', 'fin_cap_6_capitao', 'fin_cap_8_capitao', 'fin_cap_9_capitao', 'fin_cap_2_jux','fin_cap_g1_puxa', 'fin_cap_g2_voa', 'fin_cap_g3_cai', 'fin_cap_g4_gelo', 'fin_cap_3_bino', 'fin_cap_5_bino', 'fin_cap_7_jux',
    'fin_fen_1_fenrir', 'fin_fen_2_jux', 'fin_fen_3_bino', 'fin_fen_4_jux', 'fin_fen_5_fenrir', 'fin_fen_6_jux', 'fin_fen_7_bino',
    'fin_bol_10_bino', 'fin_bol_1_bolotao', 'fin_bol_2_jux', 'fin_bol_2b_jux', 'fin_bol_3_bino', 'fin_bol_4_jux', 'fin_bol_5_jux', 'fin_bol_6_bolotao', 'fin_bol_7_bino', 'fin_bol_8_jux', 'fin_bol_9_jux', 'golpe_bino_armadura_pedra', 'golpe_bino_golpe_marreta', 'golpe_bino_grito_guerra', 'golpe_bino_investida_ariete', 'golpe_bino_marreta_giratoria', 'golpe_bino_muralha', 'golpe_bino_onda_choque', 'golpe_bino_provocar', 'golpe_bino_quebra_cranio', 'golpe_bino_sangue_pedra', 'golpe_bolotao_abraco', 'golpe_bolotao_avalanche', 'golpe_bolotao_bola', 'golpe_bolotao_rolo', 'golpe_felipe_brisa_leve', 'golpe_felipe_chuva_flechas', 'golpe_felipe_corrente_ar', 'golpe_felipe_flecha_certeira', 'golpe_felipe_flecha_ceu', 'golpe_felipe_flecha_dupla', 'golpe_felipe_flecha_ninar', 'golpe_felipe_flecha_perfurante', 'golpe_felipe_olho_falcao', 'golpe_felipe_olho_furacao', 'golpe_felipe_rajada', 'golpe_felipe_soneca', 'golpe_felipe_tempestade_sul', 'golpe_jux_aurora_boreal', 'golpe_jux_coracao_inverno', 'golpe_jux_danca_glacial', 'golpe_jux_escudo_cristal', 'golpe_jux_espelho_glacial', 'golpe_jux_estalactites', 'golpe_jux_lamina_glacial', 'golpe_jux_lanca_boreal', 'golpe_jux_nevasca_eterna', 'golpe_jux_prisao_gelo', 'golpe_jux_tempestade_gelo', 'golpe_jux_zero_kelvin']);
  const ext = (() => {try {return new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.mp3';} catch (e) {return '.mp3';}})();
  const vozes = {};
  function tocaVoz(arq) {if (!arq) return; try {   // a voz segue os efeitos sonoros (nao a musica: desligar a musica nao cala as falas)
    const a = vozes[arq] || (vozes[arq] = new Audio('assets/voz/' + arq + ext)); a.currentTime = 0; a.volume = .95; a.play().catch(() => {});} catch (e) {}}
  // FALAS = LEGENDA DISCRETA ("as frases da finalizacao de um jeito mais sutil"): uma linha embaixo, no meio da tela, com o
  // nome de quem fala na cor dele, sobre uma faixa escura que some nas pontas. Uma fala por vez; entra subindo de leve e apaga.
  const COR_QUEM = {jux: '#8fe9ff', bino: '#ffb27a', felipe: '#a8f0a0'};
  const NOME_QUEM = {jux: 'Jux', bino: 'Bino', felipe: 'Felipe'};
  let leg = null;
  window.falaLuta = (a, txt, ms, op) => {if (!a || !txt) return;
    const quem = a.quem ? NOME_QUEM[a.quem] || a.quem : (a.name || 'Bolotão').split(',')[0].replace(/\s*\(.*$/, ''), cor = a.quem ? COR_QUEM[a.quem] || '#fff' : '#9fd8ff';
    leg = {quem, cor, txt, t: 0, ms: ms || Math.min(3400, 1400 + txt.length * 45)};
    if (op && op.voz && VOZ_PRONTAS.has(op.voz)) tocaVoz(op.voz);};
  // nome do golpe: so a VOZ, e so o que e golpe de verdade (nao Defender, Pocao, item, aviso, narracao...)
  const NAO = /^(Defender|Poção|Fugir|Fugiu!|Analisar|Crítico pronto|Marcado|Chamar as Filhotes|Lágrima roxa)$|^(A|As|O|Os|Não) |fraco a|libera no nível|FASE BÔNUS|apareceu|fugiu|Devolveu|uiva|^Finalização/i;
  window.falaGolpe = t => {const G0 = typeof G === 'object' ? G : null; if (!G0 || !G0.falante || !t || NAO.test(t)) return;
    if (G0.acao && /^(item_|potion|guard|scan)/.test(G0.acao) && G0.falante.quem) return;
    const a = G0.falante; if (a.dead || a.hp <= 0) return;
    let nome = t.includes(':') ? t.split(':').pop().trim() : t; nome = nome.replace(/[!.…]+$/, '');
    const arq = VOZ_GOLPES[nome]; if (arq && VOZ_PRONTAS.has(arq)) tocaVoz(arq);};
  // so a voz, sem legenda (gemidos, gritinhos de esforco)
  window.vozLuta = arq => {if (VOZ_PRONTAS.has(arq)) tocaVoz(arq);};
  // (2026-12-06, 'a voz ficou atrasada') carrega as vozes de uma cena ANTES dela: o primeiro play nao espera mais o arquivo baixar
  window.preVozLuta = lista => {for (const arq of lista) if (VOZ_PRONTAS.has(arq) && !vozes[arq]) try {const a = new Audio('assets/voz/' + arq + ext); a.preload = 'auto'; a.load(); vozes[arq] = a;} catch (e) {}};
  window.limpaFalas = () => {leg = null;};
  window.desenhaFalas = () => {};   // (os baloes no campo sairam; a legenda e desenhada na tela: desenhaLegendaLuta)
  window.desenhaLegendaLuta = (c, dt) => {if (!leg) return; dt = Math.min(.05, dt || .016); leg.t += dt * 1000; if (leg.t > leg.ms) {leg = null; return;}
    const Wt = typeof W === 'number' ? W : c.canvas.width, Ht = typeof H === 'number' ? H : c.canvas.height;
    const ent = Math.min(1, leg.t / 220), sai = Math.min(1, (leg.ms - leg.t) / 300), a = Math.min(ent, sai), y = Ht - 112 + (1 - ent) * 6;
    c.save(); c.globalAlpha = a;
    c.font = 'italic 600 17px "Trebuchet MS", sans-serif'; const tw = c.measureText(leg.txt).width;
    const larg = tw + 170, x0 = Wt / 2 - larg / 2;
    const g = c.createLinearGradient(x0, 0, x0 + larg, 0); g.addColorStop(0, 'rgba(4,8,22,0)'); g.addColorStop(.2, 'rgba(4,8,22,.62)'); g.addColorStop(.8, 'rgba(4,8,22,.62)'); g.addColorStop(1, 'rgba(4,8,22,0)');
    c.fillStyle = g; c.fillRect(x0, y - 26, larg, 50);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 4;
    c.font = '700 13px "Trebuchet MS", sans-serif'; c.fillStyle = leg.cor; c.fillText(leg.quem, Wt / 2, y - 12);
    c.font = 'italic 600 17px "Trebuchet MS", sans-serif'; c.fillStyle = '#f2f6ff'; c.fillText(leg.txt, Wt / 2, y + 8);
    c.restore();};
})();
