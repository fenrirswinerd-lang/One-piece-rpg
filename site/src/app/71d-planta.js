/* ═══════════ O NAVIO DO BANDO: a planta viva ═══════════
   As folhas do desenho (Leva 9, GPT) viram uma página: cada parte abre uma legenda curta com o que o navio tem de verdade ali.
   · Fica ESCONDIDA até o mestre revelar (mesa/navio.planta.rev). Antes disso o jogador vê a aba Navio de sempre.
   · Construção: 8 etapas que o mestre marca. Cada uma tem o desenho dela (obra_1 a obra_8); o navio pronto fica atrás, bem fraco, no lápis.
   · A cor ainda não foi escolhida: o jogador só vê com cor se o mestre ligar (planta.cores).
   · Por dentro é do bando: os cômodos comprados ganham lugar, e cada jogador põe os objetos dele (jogadores/uid.deco).
   Estado: navio.planta = { rev, et (0 a 8), cores, tx: { parte: { n, t } } } · navio.comodos[i].lug = lugar na folha de dentro · navio.deco = objetos do mestre. */
/* todas as folhas saem do MESMO navio em 3D (docs/NAVIO_3D.md): o que está num lugar numa, está no mesmo lugar nas outras */
const PT_FOLHAS = [
  { k: '0', n: 'Girar', giro: true, w: 1, h: 1 },
  { k: '1', n: 'De fora', img: 'planta_1', w: 1300, h: 1300 },
  { k: '2', n: 'A proa', img: 'planta_2', w: 1200, h: 1295 },
  { k: '3', n: 'O convés', img: 'planta_3', w: 1500, h: 719 },
  { k: '4', n: 'Por dentro', img: 'planta_4', w: 1600, h: 800 }
];
const PT_ETAPAS = [   // nome, frase na tela, som. O desenho de cada uma é obra_1 a obra_8
  ['Quilha', 'A quilha está no chão', 'madeira'], ['Cavernas', 'As costelas do navio estão de pé', 'madeira'], ['Casco e porão', 'O casco fechou', 'casco'], ['Convés', 'O convés está de pé', 'madeira'],
  ['Mastros', 'Os mastros subiram', 'corte'], ['A proa', 'A estrela está na proa', 'proa'], ['A popa', 'A cauda e a lanterna estão no lugar', 'sino'], ['Velas', 'As velas abriram. Ele flutua', 'vela']
];
const PT_LUGARES = [   // os vãos da folha "Por dentro": [chave, nome, x, y, largura, altura]
  ['m1', 'Moradia, na proa', 366, 504, 62, 124], ['m2', 'Moradia, na proa', 437, 524, 104, 110], ['m3', 'Moradia, no meio', 549, 541, 109, 99], ['m4', 'Moradia, no meio', 782, 548, 99, 98],
  ['m5', 'Moradia, na popa', 891, 542, 120, 101], ['m6', 'Moradia, na popa', 1021, 526, 125, 111], ['m7', 'Moradia, na popa', 1155, 503, 115, 133],
  ['p1', 'Porão, na proa', 442, 643, 99, 85], ['p2', 'Porão, no meio', 549, 650, 109, 78], ['p3', 'Porão, no meio', 782, 656, 99, 72], ['p4', 'Porão, na popa', 891, 651, 150, 77], ['p5', 'Porão, na popa', 1051, 646, 186, 82],
  ['c1', 'Cabine, embaixo do timão', 965, 368, 162, 159], ['c2', 'Cabine de trás, com as janelas', 1136, 336, 219, 166]
];
const PT_IC = { capitao: 'modos:capitao', biblioteca: 'tesouro:livro', cela: 'mesa:cadeado', cozinha: 'itens:panela', despensa: 'navios:barril', dormitorio: 'cond2:descanso_longo', enfermaria: 'itens:kit_medico', gerador: 'clima:raio', laboratorio: 'itens:frasco', vigia: 'mar:luneta', refeitorio: 'itensop:carne', maquinas: 'modos:engrenagem', ferramentas: 'tesouro:ferramentas', treino: 'poderes:treino', tesouro: 'tesouro:bau' };
const PT_DECO = ['objetos', 'itens', 'itensop', 'tesouro', 'navios', 'mesa', 'modos', 'trip', 'frutas', 'bichos1', 'bichos2'];
const plaQuem = k => { const E = nvEfetivo(), x = E && E.L.find(y => y.k === k); return x ? x.prot.map(p => esc(p.nome)) : []; };
const plaFrase = (L, um, varios) => L.length ? (L.length === 1 ? um.replace('%', L[0]) : varios.replace('%', L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1])) : '';
/* cada parte: nome, onde fica em cada folha (em % da folha), texto de base, e o que o navio tem ali agora */
const PT_PARTES = [
  ['estrela', 'A estrela da proa', { 1: [14.1, 66.0], 2: [26.6, 61.4], 3: [7.5, 50.0], 4: [8.0, 54.1] }, 'Um bloco só de pedra, com oito pontas. Cada uma tem uma marca diferente entalhada.', () => ''],
  ['ancora', 'Âncora', { 1: [43.7, 76.6], 2: [61.8, 74.1] }, 'Desce pela frente, presa na corrente do cabrestante.', n => { const P = n.pecas || {}; return P.ancora ? (NV.ancora[P.ancora] || {}).n : ''; }],
  ['cabrestante', 'Cabrestante', { 3: [24.4, 50.0], 4: [24.2, 46.9] }, 'A roda de puxar a âncora. Dá para empurrar em seis.', () => ''],
  ['velas', 'Velas e mastros', { 1: [38.6, 41.9], 2: [52.5, 38.0], 3: [34.6, 50.0], 4: [34.1, 50.0] }, 'Panos remendados à mão. Cada remendo tem uma cor.', n => { const P = n.pecas || {}, L = P.mastros || []; return L.length ? L.map(m => (NV.mastro[m] || {}).n).join(', ') + ` · ${n.vel} nós` : ''; }],
  ['gavea', 'Cesto da gávea', { 1: [40.5, 15.3], 2: [51.3, 14.1] }, 'O ponto mais alto do navio. É daqui que se vê a próxima ilha primeiro.', n => [nvTem(n, 'vigia') ? 'Quarto de Vigilância' : '', plaFrase(plaQuem('vig'), '% fica de vigia', '% ficam de vigia')].filter(Boolean).join(' · ')],
  ['costado', 'Casco', { 1: [57.0, 80.5] }, 'Tábua por tábua, com as cintas de ferro segurando.', n => `Casco ${esc(n.tamanho)} de ${esc(n.madeira)} · CR ${n.cr} · BR ${n.br} · ${n.pv}/${n.pvMax} PV`],
  ['entalhes', 'A borda de pedra', { 1: [66.8, 69.2], 2: [79.4, 69.1] }, 'Pedra branca, com ondas talhadas uma a uma, da proa até a popa.', () => ''],
  ['flor', 'Janela redonda', { 1: [53.1, 74.9], 2: [70.3, 73.1] }, 'Uma flor de madeira na frente da moradia.', () => ''],
  ['escotilha', 'Escotilha', { 3: [46.8, 50.0] }, 'Desce para a moradia e, mais embaixo, para o porão.', () => ''],
  ['escadas', 'As duas escadas', { 1: [67.4, 62.2], 2: [76.8, 63.1], 3: [56.8, 77.3], 4: [55.3, 54.3] }, 'Sobem do convés para o timão, uma de cada lado.', () => ''],
  ['timao', 'Timão', { 1: [63.2, 48.3], 2: [67.4, 51.8], 3: [66.9, 50.0], 4: [65.0, 30.8] }, 'No alto da popa, com vista para o convés inteiro.', n => { const P = n.pecas || {}; return [P.leme ? (NV.leme[P.leme] || {}).n : '', plaFrase(plaQuem('nav'), '% no leme', '% se revezam no leme')].filter(Boolean).join(' · '); }],
  ['cartas', 'Mesa de cartas', { 3: [77.3, 37.1] }, 'Atrás do timão. Os cantos de ferro seguram o mapa no vento.', () => ''],
  ['chamine', 'Chaminé', { 1: [76.0, 46.6], 3: [82.6, 60.0], 4: [80.1, 27.8] }, 'Quando sai fumaça, tem comida.', n => [nvTem(n, 'cozinha') ? 'Cozinha montada' : '', plaFrase(plaQuem('coz'), '% cozinha', '% cozinham')].filter(Boolean).join(' · ')],
  ['folhas', 'Janela das folhas', { 1: [85.9, 60.7], 2: [90.1, 63.9] }, 'Pequena demais para quase todo mundo.', () => ''],
  ['cauda', 'A cauda', { 1: [78.6, 40.9], 3: [94.9, 50.0], 4: [91.8, 15.7] }, 'Uma viga quadrada de madeira, entalhada à mão. Sobe da popa, vira e enrola na ponta.', () => ''],
  ['lanterna', 'A lanterna', { 1: [73.8, 43.9], 4: [82.8, 22.4] }, 'Pendurada na ponta da cauda. Acesa, dá para ver de longe.', () => ''],
  ['moradia', 'Moradia', { 4: [24.9, 70.8] }, 'Vazia por enquanto. Quem mora é que arruma.', () => ''],
  ['porao', 'Porão', { 4: [30.7, 85.7] }, 'O fundo do navio. Carga, barril e o que ninguém quer no convés.', () => '']
].map(([k, n, p, t, v]) => ({ k, n, p, t, v }));

const plaN = () => Object.assign({ rev: false, et: 0, cores: false, tx: {} }, navio().planta || {});
const plaPodeCor = P => !!P.cores || souMestre();
const plaCor = P => plaPodeCor(P) && (lembrar('pt-cor') || (P.cores ? '1' : '0')) === '1';
const plaPronto = () => plaN().et >= PT_ETAPAS.length;
const plaVe = () => souMestre() || plaN().rev;
const plaDeco = () => [...(navio().deco || []).map(d => ({ ...d, dono: 'mestre' })), ...(M.jogadores || []).flatMap(j => (Array.isArray(j.deco) ? j.deco : []).map(d => ({ ...d, dono: j.uid })))];
const plaMinhas = () => souMestre() && !Espiar.uid ? navio().deco || [] : Array.isArray(eu().deco) ? eu().deco : [];
const plaGravaDeco = L => souMestre() && !Espiar.uid ? DB.gravar('mesa/navio', { deco: L }) : gravarEu({ deco: L });
const plaMeu = d => souMestre() || d.dono === alvoUid();
const PtUI = { f: lembrar('pt-folha') || '0', p: '', modo: '', esc: null, folhaIc: 'objetos', lug: null };
const plaGravar = (p, txt) => { DB.gravar('mesa/navio', { planta: p }).catch(e => toast('Não deu para salvar: ' + esc(e.code || e.message), { tipo: 'ruim' })); if (txt) DB.novo('mesa/navio/mudancas', { txt, quem: 'Mestre', uid: Eu.uid, em: Date.now() }).catch(() => {}); };

/* a folha que gira: 48 ângulos do mesmo navio, desenhados a partir de um modelo 3D, num arquivo que só baixa quando alguém abre */
const PT_ANG = [['De frente', 0], ['Três quartos', 6], ['De lado', 12], ['Por trás', 21]];
const Giro = {
  q: 6, cor: false, prontas: new Map(), t: 0,
  L() { return (window.GIRO_URL || {})[this.cor ? 'girocor' : 'giro'] || []; },
  puxar(u) { if (!this.prontas.has(u)) this.prontas.set(u, new Promise(ok => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => { this.prontas.delete(u); ok(false); }; i.src = u; })); return this.prontas.get(u); },
  por(q) { const L = this.L(), n = L.length; if (!n) return; this.q = ((q % n) + n) % n; const v = Math.round(this.q) % n, u = L[v], i = $('#pt-giro img'); if (i && i.dataset.v !== u) { i.dataset.v = u; this.puxar(u).then(ok => { if (ok && i.dataset.v === u) i.src = u; }); } $$('.pt-ang [data-q]').forEach(b => { const on = +b.dataset.q === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); },
  ir(q) { const L = this.L(); if (!L.length) return; cancelAnimationFrame(this.t); const n = L.length, d = ((q - this.q) % n + n * 1.5) % n - n / 2; if (cnMenos()) return this.por(q); const de = this.q, t0 = performance.now(), dur = 260 + Math.abs(d) * 38, f = t => { const u = Math.min(1, (t - t0) / dur), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; this.por(de + d * e); if (u < 1) this.t = requestAnimationFrame(f); }; this.t = requestAnimationFrame(f); },
  /* mostra o ângulo de agora na hora e vai buscando os outros, dos vizinhos para os mais longe */
  async abrir() {
    const L = this.L(), n = L.length, e = $('#pt-giro'); if (!e) return; const v = Math.round(this.q) % Math.max(n, 1), diz = () => { const x = $('#pt-giro small'); if (x) x.textContent = 'Não consegui baixar o desenho. Tente de novo daqui a pouco.'; };
    if (!n || !await this.puxar(L[v])) return diz(); e.classList.add('ok'); e.classList.toggle('cor', this.cor); this.por(this.q);
    const ordem = Array.from({ length: n }, (_, k) => (v + (k % 2 ? 1 : -1) * Math.ceil(k / 2) + n) % n); let k = 0; const leva = async () => { while (k < n && $('#pt-giro') && this.L() === L) await this.puxar(L[ordem[k++]]); }; leva(); leva(); leva(); leva();
  }
};
document.addEventListener('pointerdown', ev => { const g = ev.target.closest && ev.target.closest('#pt-giro'); if (!g || ev.button || !Giro.L().length) return; ev.preventDefault(); cancelAnimationFrame(Giro.t); const x0 = ev.clientX, q0 = Giro.q, w = g.clientWidth; g.classList.add('pega'); const mv = e => Giro.por(q0 - (e.clientX - x0) / w * 34), up = () => { g.classList.remove('pega'); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); });
document.addEventListener('keydown', ev => { if (document.activeElement && document.activeElement.id === 'pt-giro' && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); Giro.por(Math.round(Giro.q) + (ev.key === 'ArrowLeft' ? -1 : 1)); } });
ACT['pla-ang'] = el => Giro.ir(+el.dataset.q);
ACT['pla-cor'] = el => { lembrar('pt-cor', el.dataset.v); plaRedesenhar(); };
const plaCorHTML = P => !plaPodeCor(P) ? '' : `<span class="pt-ang-s"></span>${[['0', 'Lápis'], ['1', 'Com cor']].map(([v, n]) => `<button class="chip ${(v === '1') === plaCor(P) ? 'on' : ''}" data-act="pla-cor" data-v="${v}" aria-pressed="${(v === '1') === plaCor(P)}">${n}</button>`).join('')}`;
/* o desenho: no lápis a folha branca some no papel (multiplica); com cor, a figura já vem recortada */
const plaImg = (k, cor, cls = '', alt = '') => `<img class="${cor ? 'pt-cor' : 'pt-tinta'} ${cls}" src="${img(k + (cor ? 'c' : ''))}" alt="${esc(alt)}" draggable="false">`;
/* enquanto constrói, esta folha não gira: mostra em que pé a obra está, com o navio pronto bem fraco por trás */
function plaObraHTML(P) {
  const cor = plaCor(P), e = PT_ETAPAS[P.et - 1];
  return `<div class="pt-folha f0 parada ok" role="img" aria-label="O navio em construção. ${e ? esc(e[1]) : 'Ainda no papel'}." style="--ra:1;aspect-ratio:1">${P.et ? plaImg('obra_' + P.et, cor) : ''}${plaImg('obra_8', false, 'longe')}</div><div class="pt-ang"><span class="pt-ang-t">${P.et} de ${PT_ETAPAS.length}: ${e ? esc(e[0]) : 'só o desenho'}</span>${plaCorHTML(P)}</div>`;
}
function plaGiroHTML(P) {
  if (P.et < PT_ETAPAS.length) return plaObraHTML(P);
  Giro.cor = plaCor(P); setTimeout(() => Giro.abrir(), 0);
  return `<div class="pt-folha f0 ${Giro.cor ? 'cor' : ''}" id="pt-giro" tabindex="0" role="img" aria-label="O navio visto por todos os lados. Arraste ou use as setas para girar." style="--ra:1;aspect-ratio:1"><img class="${Giro.cor ? 'pt-cor' : 'pt-tinta'}" alt="" draggable="false"><small>Abrindo o desenho…</small></div><div class="pt-ang">${PT_ANG.map(([n, q]) => `<button class="chip" data-act="pla-ang" data-q="${q}">${n}</button>`).join('')}${plaCorHTML(P)}</div>`;
}
function plaFolhaHTML(F, n, P) {
  if (F.giro) return plaGiroHTML(P);
  const obra = P.et < PT_ETAPAS.length, dentro = F.k === '4', pins = PT_PARTES.filter(p => p.p[F.k]), falta = dentro ? P.et < 4 : obra;   // por dentro já dá para arrumar quando o convés fecha
  const tinta = plaImg(F.img, !falta && plaCor(P), falta ? 'lapis' : '', `Desenho do navio: ${F.n}`);
  const lugares = !dentro ? '' : PT_LUGARES.map(([k, nome, x, y, w, h]) => { const i = (n.comodos || []).findIndex(c => c.lug === k), c = (n.comodos || [])[i], box = `left:${x / F.w * 100}%;top:${y / F.h * 100}%;width:${w / F.w * 100}%;height:${h / F.h * 100}%`;
    return c ? `<div class="pt-com ${PtUI.modo === 'comodo' ? 'troca' : ''}" style="${box}" ${PtUI.modo === 'comodo' ? `data-act="pla-lugar" data-k="${k}" role="button" tabindex="0"` : ''}><span>${ic(PT_IC[c.tipo] || 'mesa:navio', 32)}</span><b>${esc(c.n)}</b></div>` : PtUI.modo === 'comodo' ? `<button class="pt-vao" style="${box}" data-act="pla-lugar" data-k="${k}" aria-label="${esc(nome)}"></button>` : ''; }).join('');
  const deco = !dentro ? '' : plaDeco().map(d => `<span class="pt-deco ${plaMeu(d) && PtUI.modo === 'deco' ? 'meu' : ''}" data-deco="${esc(d.id)}" data-dono="${esc(d.dono)}" style="left:${+d.x}%;top:${+d.y}%" title="${esc([d.t, d.dono === 'mestre' ? '' : 'de ' + nomeJ((M.jogadores || []).find(j => j.uid === d.dono))].filter(Boolean).join(', '))}">${icFit(d.i)}${d.t ? `<small>${esc(d.t)}</small>` : ''}</span>`).join('');
  return `<div class="pt-folha f${F.k} ${obra ? 'obra' : ''} ${PtUI.modo ? 'modo-' + PtUI.modo : ''}" id="pt-folha" style="--ra:${(F.w) / (F.h)};aspect-ratio:${F.w}/${F.h}">${tinta}${lugares}${deco}
    ${PtUI.modo ? '' : pins.map(p => `<button class="pt-pin ${PtUI.p === p.k ? 'on' : ''}" style="left:${p.p[F.k][0]}%;top:${p.p[F.k][1]}%" data-act="pla-parte" data-k="${p.k}" aria-label="${esc(plaNome(p, P))}"><i></i><span>${esc(plaNome(p, P))}</span></button>`).join('')}</div>${!falta && plaPodeCor(P) ? `<div class="pt-ang">${plaCorHTML(P)}</div>` : ''}`;
}
const plaNome = (p, P) => ((P.tx || {})[p.k] || {}).n || p.n;
const plaTexto = (p, P) => { const t = ((P.tx || {})[p.k] || {}).t; return t == null || t === '' ? p.t : t; };
/* a legenda ao lado: a parte escolhida, ou o convite */
function plaLegHTML(F, n, P) {
  const m = souMestre(), p = PT_PARTES.find(x => x.k === PtUI.p && x.p[F.k]), podeCom = podeMexerNavio(), soltos = (n.comodos || []).filter(c => !c.lug), dentro = F.k === '4';
  if (PtUI.modo === 'deco') { const L = plaMinhas(), F2 = MANIFEST.icons[PtUI.folhaIc] || {}; return `<h3>Arrumar o navio</h3><p>${PtUI.esc ? 'Clique no desenho para pôr. Arraste o que é seu para mudar de lugar.' : 'Escolha um objeto e clique no desenho. Arraste o que é seu para mudar de lugar.'}</p>
      <div class="chips">${PT_DECO.filter(f => MANIFEST.icons[f]).map(f => `<button class="chip ${f === PtUI.folhaIc ? 'on' : ''}" data-act="pla-deco-folha" data-f="${f}">${esc({ objetos: 'Objetos', itens: 'Itens', itensop: 'One Piece', tesouro: 'Tesouro', navios: 'Navio', mesa: 'Mesa', modos: 'Papéis', trip: 'Bando', frutas: 'Frutas', bichos1: 'Bichos', bichos2: 'Bichos do mar' }[f] || f)}</button>`).join('')}</div>
      <div class="pt-ics">${(F2.names || []).map(x => { const r = PtUI.folhaIc + ':' + x; return `<button class="${PtUI.esc === r ? 'on' : ''}" data-act="pla-deco-esc" data-r="${r}" title="${esc(x.replace(/_/g, ' '))}">${ic(r, 32)}</button>`; }).join('')}</div>
      <label class="campo">Escrever embaixo (opcional) <input id="pt-deco-t" maxlength="24" value="${esc(PtUI.t || '')}" placeholder="Rede de cochilo"></label>
      <p class="nota">Você pôs ${L.length} de 16.</p>${L.length ? `<ul class="pt-meus">${L.map(d => `<li>${ic(d.i, 32)}<span>${esc(d.t || d.i.split(':')[1].replace(/_/g, ' '))}</span><button class="bt-ic mini" data-act="pla-deco-tirar" data-id="${esc(d.id)}" aria-label="Tirar">×</button></li>`).join('')}</ul>` : ''}<button class="bt ouro" data-act="pla-modo" data-m="">Pronto</button>`; }
  if (PtUI.modo === 'comodo') return `<h3>Onde fica cada cômodo</h3><p>${PtUI.lug ? 'Agora clique no vão do navio.' : 'Escolha o cômodo e depois o vão.'}</p><ul class="pt-meus">${(n.comodos || []).map((c, i) => `<li class="${PtUI.lug === c.id ? 'on' : ''}">${ic(PT_IC[c.tipo] || 'mesa:navio', 32)}<span>${esc(c.n)}<small>${c.lug ? esc((PT_LUGARES.find(l => l[0] === c.lug) || [])[1] || '') : 'sem lugar'}</small></span><button class="bt fino ${PtUI.lug === c.id ? 'on' : ''}" data-act="pla-lug-esc" data-id="${esc(c.id || '')}" data-i="${i}">Escolher</button></li>`).join('') || '<li>Nenhum cômodo comprado ainda. Eles se compram no Estaleiro.</li>'}</ul><button class="bt ouro" data-act="pla-modo" data-m="">Pronto</button>`;
  const cab = p ? `<h3>${esc(plaNome(p, P))}</h3>${p.v(n) ? `<p class="pt-val">${p.v(n)}</p>` : ''}<p>${esc(plaTexto(p, P))}</p>${m ? `<button class="link" data-act="pla-editar" data-k="${p.k}">Mudar o nome ou o texto</button>` : ''}`
    : `<h3>${esc(n.nome === 'Navio sem nome' ? 'O desenho do navio' : n.nome)}</h3><p>${F.giro ? (P.et < PT_ETAPAS.length ? 'Ele aparece aqui conforme é construído.' : 'Arraste para girar, ou escolha um lado embaixo.') : 'Toque numa parte do desenho.'}</p>`;
  return `${cab}${dentro ? `<div class="pt-dentro">${souMestre() && !Espiar.uid || eu().uid ? `<button class="bt" data-act="pla-modo" data-m="deco">Arrumar por dentro</button>` : ''}${podeCom && (n.comodos || []).length ? `<button class="bt fino" data-act="pla-modo" data-m="comodo">Dar lugar aos cômodos${soltos.length ? ` (${soltos.length})` : ''}</button>` : ''}</div>` : ''}`;
}
function plaMestreHTML(P) {
  const et = P.et, prox = PT_ETAPAS[et], n = navio();
  return `<details class="pt-mestre" data-tog="pt-mestre" ${lembrar('pt-mestre') === '0' ? '' : 'open'}><summary>${ic('modos:capitao', 32)} ${P.rev ? 'Os jogadores já veem o desenho' : '<b>Só você vê este desenho</b>'}</summary>
    <div class="linha-bts">${P.rev ? `<button class="bt fino" data-act="pla-esconder">Esconder dos jogadores</button>` : `<button class="bt ouro" data-act="pla-revelar">Mostrar o desenho para todos</button><button class="bt fino" data-act="pla-ver" data-k="planta">Ver só aqui</button>`}
      <label class="check"><input type="checkbox" data-chg="pla-cores" ${P.cores ? 'checked' : ''}> Os jogadores podem ver com cor <small class="nota">(a cor ainda é proposta)</small></label></div>
    <p class="pm-sub">Construção: ${et} de ${PT_ETAPAS.length}</p>
    <ol class="pt-ets">${PT_ETAPAS.map(([nome], i) => `<li class="${i < et ? 'ok' : i === et ? 'prox' : ''}"><button data-act="pla-etapa" data-v="${i + 1 === et ? i : i + 1}" title="Marcar sem mostrar na tela">${nome}</button></li>`).join('')}</ol>
    <div class="linha-bts">${prox ? `<button class="bt" data-act="pla-avancar">${esc(prox[0])} pronta: mostrar na tela de todos</button><button class="bt fino" data-act="pla-ver" data-k="obra">Ver só aqui</button><button class="bt fino" data-act="pla-etapa" data-v="${PT_ETAPAS.length}">O navio já está pronto</button>` : ''}
      ${!prox || et ? `<button class="bt ${prox ? 'fino' : 'ouro'}" data-act="pla-batizar">Batizar o navio…</button>` : ''}</div>
    <p class="nota">Clicar numa etapa só marca. O batismo mostra o navio inteiro com o nome (${esc(n.nome)}) e troca o convés da Tripulação e o navio do mapa naval.</p></details>`;
}
function plaHTML() {
  if (!plaVe()) return ''; const P = plaN(), n = navio(), F = PT_FOLHAS.find(f => f.k === PtUI.f) || PT_FOLHAS[0], obra = P.et < PT_ETAPAS.length;
  return `<section class="painel-cat pt" id="pt">${souMestre() ? plaMestreHTML(P) : ''}
    <nav class="pt-abas" aria-label="Folhas do desenho">${PT_FOLHAS.map(f => `<button class="aba ${f.k === F.k ? 'on' : ''}" data-act="pla-aba" data-k="${f.k}" aria-pressed="${f.k === F.k}">${f.n}</button>`).join('')}${obra ? `<span class="pt-obra">Em construção: ${P.et ? esc(PT_ETAPAS[P.et - 1][1]).toLowerCase() : 'ainda no papel'}</span>` : ''}</nav>
    <div class="pt-corpo"><div class="pt-mesa">${plaFolhaHTML(F, n, P)}</div><aside class="pt-leg" id="pt-leg">${plaLegHTML(F, n, P)}</aside></div></section>`;
}
const plaRedesenhar = () => { const el = $('#pt'); if (!el) return App.render(); el.outerHTML = plaHTML(); };

ACT['pla-aba'] = el => { PtUI.f = el.dataset.k; PtUI.modo = ''; lembrar('pt-folha', PtUI.f); plaRedesenhar(); };
ACT['pla-parte'] = el => { PtUI.p = PtUI.p === el.dataset.k ? '' : el.dataset.k; plaRedesenhar(); };
ACT['pla-modo'] = el => { PtUI.modo = el.dataset.m || ''; PtUI.lug = null; if (PtUI.modo) PtUI.f = '4'; plaRedesenhar(); };
ACT['pla-deco-folha'] = el => { PtUI.folhaIc = el.dataset.f; PtUI.t = ($('#pt-deco-t') || {}).value || ''; plaRedesenhar(); };
ACT['pla-deco-esc'] = el => { PtUI.esc = PtUI.esc === el.dataset.r ? null : el.dataset.r; PtUI.t = ($('#pt-deco-t') || {}).value || ''; plaRedesenhar(); };
ACT['pla-deco-tirar'] = el => plaGravaDeco(plaMinhas().filter(d => d.id !== el.dataset.id)).then(() => setTimeout(plaRedesenhar, 60));
ACT['pla-lug-esc'] = el => { const n = navio(), c = (n.comodos || [])[+el.dataset.i]; if (!c) return; if (!c.id) { c.id = novoId(); gravarNavio({ comodos: n.comodos }); } PtUI.lug = c.id; plaRedesenhar(); };
ACT['pla-lugar'] = el => { if (!podeMexerNavio()) return; const k = el.dataset.k, n = navio(), L = (n.comodos || []).map(c => ({ ...c })), x = L.find(c => c.id === PtUI.lug), ali = L.find(c => c.lug === k);
  if (!x) { if (ali) { delete ali.lug; return gravarNavio({ comodos: L }, `tirou ${ali.n} do lugar`).then(() => setTimeout(plaRedesenhar, 60)); } return toast('Escolha o cômodo primeiro.'); }
  if (ali && ali !== x) { if (x.lug) ali.lug = x.lug; else delete ali.lug; } x.lug = k; PtUI.lug = null; gravarNavio({ comodos: L }, `pôs ${x.n} em: ${(PT_LUGARES.find(l => l[0] === k) || [])[1]}`).then(() => setTimeout(plaRedesenhar, 60)); };
/* pôr e arrastar objetos */
document.addEventListener('pointerdown', ev => { if (PtUI.modo !== 'deco') return; const f = ev.target.closest && ev.target.closest('#pt-folha'); if (!f || ev.button) return; const r = f.getBoundingClientRect(), pc = e => [clamp((e.clientX - r.left) / r.width * 100, 1.5, 98.5), clamp((e.clientY - r.top) / r.height * 100, 3, 97)], el = ev.target.closest('.pt-deco.meu');
  if (el) { ev.preventDefault(); const id = el.dataset.deco, dono = el.dataset.dono; let p = null; const mv = e => { p = pc(e); el.style.left = p[0] + '%'; el.style.top = p[1] + '%'; }, up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); if (!p) return; const troca = L => L.map(d => d.id === id ? { ...d, x: +p[0].toFixed(1), y: +p[1].toFixed(1) } : d);
      if (dono === 'mestre') DB.gravar('mesa/navio', { deco: troca(navio().deco || []) }); else if (dono === alvoUid()) gravarEu({ deco: troca(eu().deco || []) }); else { const j = (M.jogadores || []).find(x => x.uid === dono); if (j) DB.gravar('jogadores/' + dono, { deco: troca(j.deco || []) }); } }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); return; }
  if (!PtUI.esc) return; const L = plaMinhas(); if (L.length >= 16) return toast('Cabem 16 objetos por pessoa. Tire um para pôr outro.', { tipo: 'ruim' }); const [x, y] = pc(ev), t = (($('#pt-deco-t') || {}).value || '').trim().slice(0, 24); PtUI.t = ''; plaGravaDeco([...L, { id: novoId(), i: PtUI.esc, x: +x.toFixed(1), y: +y.toFixed(1), t }]).then(() => { Sons.tocar('madeira', { v: .35 }); PtUI.esc = null; setTimeout(plaRedesenhar, 60); }); });
/* mestre */
ACT['pla-cores'] = el => plaGravar({ cores: !!el.checked });
ACT['pla-editar'] = el => { if (!souMestre()) return; const p = PT_PARTES.find(x => x.k === el.dataset.k), P = plaN(); if (!p) return; Modal.abrir(`<h2>${esc(p.n)}</h2><label class="campo">Nome <input id="pt-e-n" maxlength="40" value="${esc(plaNome(p, P))}"></label><label class="campo">Texto <textarea id="pt-e-t" rows="4" maxlength="280">${esc(plaTexto(p, P))}</textarea></label><p class="nota">Os jogadores leem isto. Segredo fica fora daqui.</p><div class="modal-bts"><button class="bt fino" data-act="pla-e-volta" data-k="${p.k}">Voltar ao texto de antes</button><button class="bt bom" data-act="pla-e-ok" data-k="${p.k}">Salvar</button></div>`); };
ACT['pla-e-ok'] = el => { plaGravar({ tx: { [el.dataset.k]: { n: $('#pt-e-n').value.trim().slice(0, 40), t: $('#pt-e-t').value.trim().slice(0, 280) } } }); Modal.fechar(); };
ACT['pla-e-volta'] = el => { plaGravar({ tx: { [el.dataset.k]: APAGAR } }); Modal.fechar(); };
ACT['pla-revelar'] = () => { if (!souMestre()) return; confirmar('Mostrar o desenho do navio na tela de todos? Depois disso ele fica na aba Navio dos jogadores.', () => { plaGravar({ rev: true }, 'mostrou o desenho do navio'); if (!((M.estado || {}).liberado || {}).navio) gravarEstado({ liberado: { navio: true } }); plGravar('planta', {}); }, { titulo: 'Mostrar o desenho', ok: 'Mostrar' }); };
ACT['pla-esconder'] = () => souMestre() && plaGravar({ rev: false }, 'guardou o desenho do navio');
ACT['pla-etapa'] = el => souMestre() && plaGravar({ et: clamp(+el.dataset.v, 0, PT_ETAPAS.length) });
ACT['pla-avancar'] = () => { if (!souMestre()) return; const e = plaN().et; if (!PT_ETAPAS[e]) return; plaGravar({ et: e + 1 }, PT_ETAPAS[e][1].toLowerCase()); plGravar('obra', { e }); };
ACT['pla-ver'] = el => Palco.rapida(el.dataset.k, el.dataset.k === 'obra' ? { e: plaN().et } : {});
/* o tamanho se escolhe na entrega: troca a ficha inteira do navio, montado por peças ou não */
const plaTamTxt = t => { const T = TAM_NAVIO[t], N = NV.tam[t]; return T && N ? `${T.pv} PV · até ${N.can} canhões · ${N.com} cômodo(s) · ${nvGenteT(t, 0)}.` : ''; };
const plaTamanho = t => { const n = navio(); if (!TAM_NAVIO[t] || t === n.tamanho) return; if (n.pecas) return nvGravar(x => { x.tamanho = t; }, `mudou o tamanho para ${t}`); return ACT['nv-tam']({ value: t }); };
ACT['pla-b-tam'] = el => { const e = $('#pt-b-tx'); if (e) e.textContent = plaTamTxt(el.value); };
ACT['pla-batizar'] = () => { if (!souMestre()) return; const n = navio(); Modal.abrir(`<h2>${ic('navios:carranca', 32)} Batizar o navio</h2><label class="campo">Nome do navio <input id="pt-b-n" maxlength="36" value="${esc(n.nome === 'Navio sem nome' ? '' : n.nome)}" placeholder="O nome que o bando escolheu"></label><label class="campo">Linha de baixo (opcional) <input id="pt-b-s" maxlength="70" value="${esc((M.trip || {}).nome ? 'O navio do bando ' + (M.trip || {}).nome : '')}"></label><label class="campo">Tamanho <select id="pt-b-t" data-chg="pla-b-tam">${nvTamOpts(n.tamanho)}</select></label><p class="nota" id="pt-b-tx">${plaTamTxt(n.tamanho)}</p><label class="check"><input type="checkbox" id="pt-b-c" ${plaN().cores ? 'checked' : ''}> O desenho ganha cor no meio <small class="nota">(a cor ainda é proposta)</small></label><p class="nota">O desenho se completa na tela e o nome cai por cima. Dura uns 13 segundos.</p><div class="modal-bts"><button class="bt fino" data-act="pla-b-ok" data-so="1">Ver só aqui</button><button class="bt ouro" data-act="pla-b-ok">Batizar na tela de todos</button></div>`, { titulo: 'Batizar o navio' }); };
ACT['pla-b-ok'] = el => { const nome = $('#pt-b-n').value.trim().slice(0, 36), sub = $('#pt-b-s').value.trim().slice(0, 70), tam = $('#pt-b-t').value, cor = $('#pt-b-c').checked; if (!nome) return toast('Escreva o nome do navio.', { tipo: 'ruim' }); Modal.fechar(); if (el.dataset.so) return Palco.rapida('navio', { nome, sub, cor }); plaTamanho(tam); gravarNavio({ nome }, `batizou o navio de ${nome}`); plaGravar({ rev: true, et: PT_ETAPAS.length, cores: cor }); gravarEstado({ liberado: { navio: true } }); plGravar('navio', { nome, sub, cor }); };

/* ───── na tela de todos ───── */
Object.assign(CENAS_RAPIDAS, {
  planta: { ms: () => 9800, html: () => `<div class="nb so-tinta"><div class="nb-papel"><img class="nb-tinta" src="${img('planta_1')}" alt="O desenho do navio"></div><p class="nb-leg">O desenho do navio</p></div>`, pronto() { Sons.tocar('lacre', { v: .5 }); Sons.tocar('tinta', { atraso: .7, v: .6 }); Sons.tocar('revela', { atraso: 1.6, v: .8 }); } },
  obra: { ms: () => 6200, html(d) { const i = PT_ETAPAS[d.e] ? +d.e : 0, e = PT_ETAPAS[i], cor = !!plaN().cores, im = k => `<img src="${img('obra_' + k + (cor ? 'c' : ''))}" alt="">`;
      return `<div class="nb obra"><div class="nb-papel"><div class="nb-obra ${cor ? 'cor' : ''}">${i ? im(i) : ''}<div class="nb-nova">${im(i + 1)}</div><img class="nb-longe" src="${img('obra_8')}" alt=""></div></div><p class="nb-leg">${esc(e[1])}</p></div>`; },
    pronto(el, d) { const e = PT_ETAPAS[d.e] || PT_ETAPAS[0]; Sons.tocar('tinta', { atraso: .5, v: .7 }); Sons.tocar(e[2], { atraso: 1.3, folga: 0 }); Sons.tocar('madeira', { atraso: 1.9, folga: 0, v: .6 }); } },
  navio: { ms: () => 13500, html: d => { const ls = plLinhas(d.nome), n = Math.max(...ls.map(x => x.length), 5); return `<div class="nb batismo" style="--n:${n}"><div class="nb-papel"><img class="nb-tinta" src="${img('planta_2')}" alt="O navio do bando">${d.cor ? `<img class="nb-cor" src="${img('planta_2c')}" alt="">` : ''}</div><div class="nb-mar f"></div><div class="nb-mar"></div><div class="nb-nome">${d.sub ? `<p>${esc(d.sub)}</p>` : ''}<h2>${ls.map(x => `<span>${esc(x)}</span>`).join('')}</h2></div></div>`; },
    pronto() { Sons.tocar('tinta', { atraso: .6, v: .6 }); Sons.tocar('revela', { atraso: 1.9 }); Sons.tocar('vela', { atraso: 5.2 }); Sons.tocar('don', { atraso: 6.3 }); Sons.tocar('sino', { atraso: 6.9, folga: 0 }); Sons.tocar('agua', { atraso: 7.2, v: .7 }); } }
});
/* o convés da Tripulação e o navio do mapa trocam depois do batismo */
const plaDeck = () => { const P = plaN(); if (!P.rev || P.et < PT_ETAPAS.length) return 't_conves'; const h = Relogio.agora().h; return h < 6 || h >= 18 ? 'deck_noite' : 'deck_dia'; };
if (window.__expor) Object.assign(window, { chArtes, plaN, plaHTML, PT_PARTES, PT_ETAPAS, PT_LUGARES, PtUI, plaDeck });
