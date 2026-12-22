/* ═══════════ TÍTULO NA TELA, EM TRÊS JEITOS (v35) ═══════════
   mar   · episódio: uma onda cobre a tela, recua, e o nome aparece sobre o céu da hora do jogo. No fim a onda leva embora.
   mapa  · arco: o pergaminho desenrola, a rota é traçada até o X e o nome é escrito a tinta.
   preto · cena séria: só as faixas pretas e as letras, como era.
   O estilo vem em dados.est; sem ele, "Arco…" vira mapa e o resto vira mar. A música continua sendo a do aviso "Título na tela". */
const TL_EST = { mar: ['Mar', 'episódio: a onda passa e o nome fica'], mapa: ['Mapa', 'arco: a rota é traçada até o X'], preto: ['Faixa preta', 'momento sério, sem enfeite'] };
const TL_TEMPO = { mar: 9600, mapa: 9800, preto: 9000 };
const tlEst = d => TL_EST[(d || {}).est] ? d.est : /^\s*arco/i.test((d || {}).sup || '') ? 'mapa' : 'mar';
/* a rota no mapa: tracinhos de pixel em cima de uma curva, um depois do outro */
let _tlRota = null;
function tlRota() {
  if (_tlRota) return _tlRota; const P = [], out = []; let d = 0, a = null;
  [[104, 212, 150, 240, 205, 230, 258, 222], [258, 222, 300, 213, 334, 203, 374, 206], [374, 206, 446, 208, 454, 130, 426, 90]].forEach(([x0, y0, x1, y1, x2, y2, x3, y3]) => { for (let i = 0; i < 70; i++) { const t = i / 70, u = 1 - t, m = (p, q, r, s) => u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s; P.push([m(x0, x1, x2, x3), m(y0, y1, y2, y3)]); } });
  P.forEach(p => { if (a) d += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; if (d >= 9 || !out.length) { d = 0; out.push(p.map(Math.round)); } }); return (_tlRota = out);
}
function tlHTML(a) {
  const d = a.dados || {}, est = tlEst(d), ls = plLinhas(a.txt || ''), n = Math.max(6, ...ls.map(x => x.length)), menos = cnMenos(); let i = 0;
  const letras = t => t.split(/\s+/).map(p => `<span class="tl-p">${[...p].map(x => `<i style="--i:${i++}">${esc(x)}</i>`).join('')}</span>`).join(' '), nome = ls.map(l => `<span class="tl-l">${letras(l)}</span>`).join('');
  if (est === 'mar') return `<div class="tl tl-mar ${menos ? 'menos' : ''}" style="--n:${n}"><div class="tl-fundo"><div class="tl-ceu c-${Relogio.cena()}"></div><div class="tl-agua f"></div><div class="tl-agua"></div></div>
      <div class="tl-tx">${d.sup ? `<p class="tl-sup"><span>${esc(d.sup)}</span></p>` : ''}<h2>${nome}</h2>${d.sub ? `<p class="tl-sub">${esc(d.sub)}</p>` : ''}</div><div class="tl-onda" aria-hidden="true"></div></div>`;
  return `<div class="tl tl-mapa ${menos ? 'menos' : ''}" style="--n:${n}"><div class="tl-fundo tl-mesa"></div><div class="tl-rola"><div class="tl-papel">
      <img class="tl-carta" src="${img('mapa_titulo')}" alt=""><svg viewBox="0 0 480 252" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${tlRota().map(([x, y], i) => `<rect class="tl-tr" style="--i:${i}" x="${x - 2}" y="${y - 1}" width="5" height="3"/>`).join('')}<g class="tl-x">${[...Array(13).keys()].map(i => `<rect x="${412 + i}" y="${66 + i}" width="4" height="4"/><rect x="${424 - i}" y="${66 + i}" width="4" height="4"/>`).join('')}</g></svg>
      <div class="tl-tx">${d.sup ? `<p class="tl-sup">${esc(d.sup)}</p>` : ''}<h2>${nome}</h2>${d.sub ? `<p class="tl-sub">${esc(d.sub)}</p>` : ''}</div></div><b class="tl-rolo e"></b><b class="tl-rolo d"></b></div></div>`;
}
function tlSons(est) { if (est === 'mar') { Sons.tocar('agua', { v: .8 }); Sons.tocar('agua', { atraso: 8.5, v: .7, folga: 0 }); } else if (est === 'mapa') { Sons.tocar('revela', { v: .5 }); Sons.tocar('tinta', { atraso: 1.7, v: .5 }); Sons.tocar('lacre', { atraso: 4.1, v: .8 }); } }
if (window.__expor) Object.assign(window, { tlEst, tlHTML });
