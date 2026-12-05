/* ELEMENTO DE CADA HEROI (2026-11-29, "no Status: o elemento de cada um, contra quem tem vantagem, desvantagem e de
   quem toma mais dano, para montar a equipe conforme o chefe").
   - ELEM_HEROI: o elemento dos golpes de cada um (Jux: magias de Gelo; Bino: habilidades de Terra; Felipe: flechas de Vento).
   - REACAO_HEROI: quanto cada heroi recebe dos golpes inimigos de cada elemento (1,3 = toma 30% a mais; 0,7 = 30% a menos).
     A batalha usa (batalha.html, golpe de inimigo no time).
   - resumoElemento(q): as linhas do Status (vila_menu.js), tiradas da tabela de inimigos (elementos_dados.js / combate.js). */
'use strict';
const ELEM_HEROI = {jux: 'gelo', bino: 'terra', felipe: 'vento'};
const REACAO_HEROI = {jux: {fogo: 1.3, gelo: .7}, bino: {agua: 1.3, terra: .7}, felipe: {gelo: 1.3, vento: .7}};
const NOME_ELEM = {gelo: 'Gelo', vento: 'Vento', terra: 'Terra', raio: 'Raio', agua: 'Água', fogo: 'Fogo', luz: 'Luz', trevas: 'Trevas'};
const COR_ELEM = {gelo: '#8fe9ff', vento: '#a8f0a0', terra: '#e0b07a', raio: '#ffe27a', agua: '#7fbfff', fogo: '#ff9a5a', luz: '#fff3b0', trevas: '#c8a0ff'};
const ATAQUE_EL = {jux: 'magias', bino: 'habilidades', felipe: 'flechas'};
function multElemHeroi(q, el) {const R = REACAO_HEROI[q]; return el && R && R[el] ? R[el] : 1;}
// inimigos: no mapa vem do elementos_dados.js; na luta, direto do combate.js
function listaInimigosEl() {
  if (Array.isArray(window.ELEM_INIM)) return window.ELEM_INIM;
  if (typeof TIPOS_INIMIGO === 'object') return Object.entries(TIPOS_INIMIGO).map(([tipo, T]) => ({tipo, nome: T.nome, el: T.el, reacao: T.reacao || {}}));
  return [];}
const curtoInim = n => n.split(',')[0].trim();
function resumoElemento(q) {
  const el = ELEM_HEROI[q]; if (!el) return null;
  // por ELEMENTO do inimigo: a media de quanto os inimigos daquele elemento sentem o golpe do heroi
  const soma = {}, n = {};
  for (const i of listaInimigosEl()) {if (!i.el) continue; soma[i.el] = (soma[i.el] || 0) + (i.reacao[el] !== undefined ? i.reacao[el] : 1); n[i.el] = (n[i.el] || 0) + 1;}
  const med = k => soma[k] / n[k], ord = ['fogo', 'agua', 'gelo', 'terra', 'vento', 'raio', 'luz', 'trevas'].filter(k => n[k]);
  const R = REACAO_HEROI[q] || {}, pct = k => Math.round(Math.abs(R[k] - 1) * 100) + '%';
  return {el, nome: NOME_ELEM[el], cor: COR_ELEM[el], ataque: ATAQUE_EL[q],
    forte: ord.filter(k => med(k) >= 1.2).map(k => NOME_ELEM[k]), fraco: ord.filter(k => med(k) < 1).map(k => NOME_ELEM[k]),
    mais: Object.keys(R).filter(k => R[k] > 1).map(k => NOME_ELEM[k] + ' (+' + pct(k) + ')').join(', '),
    menos: Object.keys(R).filter(k => R[k] < 1).map(k => NOME_ELEM[k] + ' (−' + pct(k) + ')').join(', ')};}
