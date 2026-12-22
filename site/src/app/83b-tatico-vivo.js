/* ═══════════ MAPA DE COMBATE: O QUE DEIXA A LUTA VIVA ═══════════
   Quatro coisas pequenas (ideias do Claude, afinadas pelo GPT na Leva 9), sem mexer na grade, no alcance nem nos retratos:
   · caído: uma faixa rasgada com seta para baixo na base do retrato. O rosto continua visível.
   · altura: mastro, telhado, buraco. A etiqueta só aparece em quem está escolhido; quem está no alto fica com sombra maior.
   · luz da hora e do clima do Quadro, só nas bordas.
   · marca no chão: um estrago de golpe, por baixo das fichas. A última troca a anterior; "fixar" guarda até a luta acabar.
   E apontar: dois cliques num lugar mostram uma mira para todo mundo por alguns segundos (mestre e jogadores). */
const TT_ONDE = ['Mastro', 'Gávea', 'Telhado', 'Varanda', 'Escada', 'Voando', 'Buraco', 'Debaixo d’água'];
const ttAltT = k => `${k.onde ? k.onde + ' ' : ''}${k.alt > 0 ? '+' : '−'}${String(Math.abs(k.alt)).replace('.', ',')} m`;
const ttAltHTML = k => `<div class="linha-bts tt-altp"><b>Altura</b><button class="bt fino" data-act="tt-alt" data-id="${esc(k.id)}" data-d="-1.5" aria-label="Descer 1,5 m">−</button><span class="tt-altv">${k.alt ? `${k.alt > 0 ? '+' : '−'}${String(Math.abs(k.alt)).replace('.', ',')} m` : 'no chão'}</span><button class="bt fino" data-act="tt-alt" data-id="${esc(k.id)}" data-d="1.5" aria-label="Subir 1,5 m">+</button>
  ${k.alt ? `<input data-chg="tt-onde" data-id="${esc(k.id)}" value="${esc(k.onde || '')}" list="tt-ondes" maxlength="16" placeholder="Onde? (mastro…)" style="width:9.5em" aria-label="Onde está"><datalist id="tt-ondes">${TT_ONDE.map(x => `<option value="${x}">`).join('')}</datalist><button class="link" data-act="tt-alt" data-id="${esc(k.id)}" data-d="0">voltar ao chão</button>` : ''}</div>`;
ACT['tt-alt'] = el => ttMuda(t => { const p = t.tk[el.dataset.id]; if (!p) return; const d = +el.dataset.d; p.alt = d ? clamp((p.alt || 0) + d, -60, 90) : 0; if (!p.alt) { delete p.alt; delete p.onde; } }, true);
ACT['tt-onde'] = el => ttMuda(t => { const p = t.tk[el.dataset.id]; if (p) p.onde = el.value.trim().slice(0, 16); }, true);

/* ───── luz nas bordas ───── */
const ttLuzCls = () => { const r = Relogio.agora(); return `luz-${r.h < 5 || r.h >= 19 ? 'noite' : r.h < 7 ? 'aurora' : r.h >= 17 ? 'tarde' : 'dia'} cl-${r.clima}`; };
const ttLuzHTML = () => `<div class="tt-luz ${ttLuzCls()}" aria-hidden="true"></div>`;
Mesa.on(ch => { if (ch !== 'estado' || App.rota !== 'tatico') return; const e = $('.tt-luz'); if (e) e.className = 'tt-luz ' + ttLuzCls(); });
ACT['tt-luz'] = el => ttMuda(t => { t.luz = !!el.checked; }, true);

/* ───── marca no chão (desenhada na hora, em pixel) ───── */
const TT_CIC = { rachadura: ['Rachadura', '#2a1c12'], queimado: ['Queimado', '#e2641c'], corte: ['Corte', '#2a1c12'], respingo: ['Respingo', '#1c1830'], gelo: ['Gelo', '#a9dcf2'] };
const TT_DEGOLPE = { impacto: 'rachadura', corte: 'corte', tinta: 'respingo', fogo: 'queimado', gelo: 'gelo', raio: 'queimado', agua: 'respingo', vento: 'corte', areia: 'rachadura', sombra: 'respingo', luz: 'queimado', flor: 'respingo', fumaca: 'queimado', veneno: 'respingo' };
TT.cic = { k: 'rachadura', c: '', tam: 3, fixa: false }; TT.miras = [];
const ttCicCache = {};
function ttCicatriz(k, cor, sem_) {
  const ch = k + cor + sem_; if (ttCicCache[ch]) return ttCicCache[ch];
  const N = 48, cv = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = cv.getContext('2d'), m = N / 2; let sd = 7 + sem_ * 97 + k.length * 13; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, hex = cor || TT_CIC[k][1], [cr, cg, cb] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), tom = (q, a = 1) => `rgba(${[cr, cg, cb].map(v => Math.round(clamp(q < 1 ? v * q : v + (255 - v) * (q - 1), 0, 255))).join(',')},${a})`;
  const mancha = (r, fn, on = 7) => { const f = Array.from({ length: on }, (_, i) => [R() * 6.28, (.05 + R() * .07) * (i < 2 ? .8 : 1)]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x - m + .5, dy = y - m + .5, a = Math.atan2(dy, dx), q = f.reduce((s, [p, amp], i) => s + Math.sin(a * (i + 3) + p) * amp, 1), d = Math.hypot(dx, dy) / (r * q); if (d < 1) fn(x, y, d); } };
  const risco = (x, y, a, comp, esc_, clara, gr) => { let w = gr; for (let i = 0; i < comp; i++) { if (R() < .3) a += (R() - .5) * 1.1; x += Math.cos(a); y += Math.sin(a); w = Math.max(1, gr * (1 - i / comp)); px(x, y + 1, clara, Math.ceil(w), Math.ceil(w)); px(x, y, esc_, Math.ceil(w), Math.ceil(w)); if (gr > 1 && R() < .1) risco(x, y, a + (R() < .5 ? -.8 : .8), comp * .35, esc_, clara, 1); } };
  if (k === 'rachadura') { mancha(7, (x, y, d) => px(x, y, d > .72 ? 'rgba(20,12,8,.55)' : 'rgba(14,8,6,.86)')); const n = 8; for (let i = 0; i < n; i++) risco(m, m, i / n * 6.28 + (R() - .5) * .5, 15 + R() * 8, 'rgba(18,10,7,.9)', 'rgba(255,240,205,.32)', 3); for (let i = 0; i < 16; i++) { const a = R() * 6.28, r = 8 + R() * 13; px(m + Math.cos(a) * r, m + Math.sin(a) * r, i % 3 ? 'rgba(40,26,18,.8)' : 'rgba(255,238,205,.5)', 1 + (R() < .3), 1); } }
  else if (k === 'queimado') { mancha(21, (x, y, d) => { if (d > .55 && R() < (d - .55) * 1.9) return; px(x, y, `rgba(${d < .4 ? '12,8,6' : '30,18,12'},${(.9 - d * .45).toFixed(2)})`); }); for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 14; px(m + Math.cos(a) * r, m + Math.sin(a) * r, i % 3 ? tom(1, .95) : tom(1.5), 1, 1); } }
  else if (k === 'corte') { const a = -.62, L = 21; for (let i = -L; i <= L; i++) { const w = Math.max(1, 5 * (1 - (i / L) ** 2)), x = m + Math.cos(a) * i, y = m + Math.sin(a) * i; px(x, y - w / 2 - 1, 'rgba(255,240,210,.45)', 1, 1); px(x, y - w / 2, 'rgba(14,8,6,.9)', 1, Math.ceil(w)); px(x, y + w / 2, 'rgba(58,36,22,.7)', 1, 1); } for (let i = 0; i < 14; i++) { const t = (R() - .5) * 2 * L, o = (R() - .5) * 13; px(m + Math.cos(a) * t - Math.sin(a) * o, m + Math.sin(a) * t + Math.cos(a) * o, 'rgba(40,26,18,.75)', 1 + (R() < .4), 1); } }
  else if (k === 'gelo') { mancha(20, (x, y, d) => px(x, y, d > .86 ? tom(1.75, .9) : R() < .1 ? tom(1.6, .8) : tom(1.15, .62))); for (let i = 0; i < 6; i++) risco(m, m, i * 1.05 + R() * .5, 12 + R() * 6, tom(1.9, .95), tom(.62, .55), 2); for (let i = 0; i < 9; i++) { const a = R() * 6.28, r = 12 + R() * 7, x = m + Math.cos(a) * r, y = m + Math.sin(a) * r, h = 3 + R() * 4; px(x, y - h, tom(1.9), 1, h); px(x + 1, y - h + 1, tom(.8), 1, h - 1); } }
  else { mancha(12, (x, y, d) => px(x, y, d > .84 ? tom(.55, .95) : tom(1, .92)), 8); for (let i = 0; i < 20; i++) { const a = R() * 6.28, r = 12 + R() * 10, s = r > 18 ? 1 : 1 + Math.round(R() * 2); px(m + Math.cos(a) * r, m + Math.sin(a) * r, tom(.8, .9), s, s); if (i < 7) risco(m + Math.cos(a) * 9, m + Math.sin(a) * 9, a, 5 + R() * 6, tom(.9, .9), tom(.9, .9), 2); } px(m - 5, m - 6, tom(1.6, .8), 4, 1); px(m - 6, m - 5, tom(1.6, .8), 1, 2); }
  return (ttCicCache[ch] = cv.toDataURL());
}
const ttCicHTML = V => (V.cic || []).filter(c => TT_CIC[c.k]).map(c => `<img class="tt-cic" alt="" draggable="false" src="${ttCicatriz(c.k, /^#[0-9a-f]{6}$/i.test(c.c || '') ? c.c : '', String(c.id).charCodeAt(String(c.id).length - 1) % 4)}" style="left:${(c.x / V.larg * 100).toFixed(3)}%;top:${(c.y / V.alt * 100).toFixed(3)}%;width:${(c.tam / V.larg * 100).toFixed(3)}%">`).join('');
function ttMarcaPainel(t) {
  const c = TT.cic, u = Palco.ult, k = u && TT_DEGOLPE[u.m], L = t.cic || [];
  return `<div class="chips">${Object.entries(TT_CIC).map(([x, [n]]) => `<button class="chip ${c.k === x ? 'on' : ''}" data-act="tt-cic" data-k="${x}">${n}</button>`).join('')}</div>
    ${u && k ? `<button class="bt fino ouro" data-act="tt-cic-ult">Do último golpe: ${esc(String(u.t).slice(0, 26))}</button>` : ''}
    <div class="linha-bts"><label class="campo-inline">Tamanho <select data-chg="tt-cic-op" data-k="tam">${[2, 3, 4, 6].map(n => `<option value="${n}" ${c.tam === n ? 'selected' : ''}>${ttM(n)}</option>`).join('')}</select></label>
      ${/respingo|queimado|gelo/.test(c.k) ? `<label class="campo-inline">Cor <input type="color" value="${c.c || TT_CIC[c.k][1]}" data-chg="tt-cic-op" data-k="c" aria-label="Cor da marca"></label>` : ''}
      <label class="check"><input type="checkbox" data-chg="tt-cic-op" data-k="fixa" ${c.fixa ? 'checked' : ''}> fixar até a luta acabar</label></div>
    <p class="nota">Clique no mapa onde o golpe pegou. É só visual: não vira terreno nem área. A próxima marca troca esta, a não ser que esteja fixada.</p>${L.length ? '<button class="bt fino" data-act="tt-cic-limpar">Limpar o chão</button>' : ''}`;
}
ACT['tt-cic'] = el => { TT.cic.k = el.dataset.k; TT.cic.c = ''; App.render(); };
ACT['tt-cic-ult'] = () => { const u = Palco.ult; if (!u) return; TT.cic.k = TT_DEGOLPE[u.m] || 'rachadura'; TT.cic.c = /respingo|gelo|queimado/.test(TT.cic.k) ? u.c || MARCAS[u.m].cor : ''; App.render(); toast('Agora clique no lugar do mapa.'); };
ACT['tt-cic-op'] = el => { const k = el.dataset.k; TT.cic[k] = k === 'fixa' ? el.checked : k === 'tam' ? +el.value || 3 : el.value; };
ACT['tt-cic-limpar'] = () => ttMuda(t => { t.cic = []; }, true);
function ttMarcar(p) { const c = TT.cic; ttMuda(t => { t.cic = [...(t.cic || []).filter(x => x.fixa), { id: uid(), k: c.k, c: c.c || '', tam: c.tam, fixa: !!c.fixa, x: Math.round(p.x * 2) / 2, y: Math.round(p.y * 2) / 2 }].slice(-9); }, true); }

/* ───── apontar: dois cliques ───── */
const ttMirasHTML = (W, H) => TT.miras.filter(m => Date.now() - m.t0 < 4500).map(m => `<div class="tt-mira" style="left:${(m.x / W * 100).toFixed(2)}%;top:${(m.y / H * 100).toFixed(2)}%;--c:${esc(m.cor)};animation-delay:-${((Date.now() - m.t0) / 1000).toFixed(2)}s"><i></i><b>${esc(m.nome)}</b></div>`).join('');
function ttMira(m) { const mapa = $('#tt-mapa'); TT.miras = TT.miras.filter(x => Date.now() - x.t0 < 4500); TT.miras.push({ ...m, t0: Date.now() }); if (App.rota !== 'tatico' || !mapa) return; $$('.tt-mira', mapa).forEach(e => e.remove()); mapa.insertAdjacentHTML('beforeend', ttMirasHTML(+mapa.dataset.w, +mapa.dataset.h)); setTimeout(() => $$('.tt-mira').forEach(e => { if (!TT.miras.some(x => Date.now() - x.t0 < 4400)) e.remove(); }), 4700); }
document.addEventListener('dblclick', ev => { if (!ev.target.closest || !ev.target.closest('#tt-mapa') || (souMestre() && !/mover|regua/.test(TT.modo))) return; const p = ttPonto(ev); if (!p) return; const m = { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, em: Date.now() }; ev.preventDefault();
  if (souMestre()) { ttMira({ ...m, nome: 'Mestre', cor: '#ffd23f' }); if (tt().on) gravarEstado({ ttMira: m }); } else gravarEu({ ttMira: m }); });
const TtMiraVista = {};
Mesa.on(ch => { if (!Mesa.aberta || (ch !== 'jogadores' && ch !== 'estado')) return; const ve = (id, m, nome, cor) => { if (!m || !m.em || TtMiraVista[id] === m.em) return; const nova = TtMiraVista[id] !== undefined || Date.now() - m.em < 4000; TtMiraVista[id] = m.em; if (nova && Math.abs(Date.now() - m.em) < 15000) ttMira({ x: num(m.x) || 0, y: num(m.y) || 0, nome, cor }); };
  if (ch === 'jogadores') (M.jogadores || []).forEach(j => ve(j.uid, j.ttMira, nomeJ(j), plCor(j))); else if (!souMestre()) ve('mestre', (M.estado || {}).ttMira, 'Mestre', '#ffd23f'); });
if (window.__expor) Object.assign(window, { ttCicatriz, ttMarcar, ttDist, TT, ttMuda, ttMira });
