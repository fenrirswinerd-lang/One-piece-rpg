/* ═══════════ EM CENA: fala de NPC, efeitos de tela e cenário do quadro ═══════════
   Tudo nasce no Painel do mestre (aba "Em cena" e aba "Quadro") e aparece para todos, em qualquer aba do site.
   Inspirado nos "Theatre Inserts" das mesas virtuais (retrato do NPC entrando na tela com a fala), com cara de anime.
   · fala: retrato grande + nome + a fala que o MESTRE escreveu (o site não inventa fala nenhuma). Pode vir pelo Den Den Mushi.
   · efeitos: Tremor, Haki do Rei, Clarão, Rajada e Escuridão; cenas curtas com texto: Palavra, Passou o tempo, Log Pose e Vivre Card (gerais ou que aparecem muito na obra).
   · foco: o mestre aponta um lugar do quadro e o resto escurece. Cada pessoa pode desligar no próprio aparelho;
     quem pede menos movimento no sistema vê a versão parada.
   · cenário: o fundo do quadro quando nada está sendo mostrado (artes do site ou imagens enviadas), com o clima por cima.
   Estado (mesa/estado): fala {n, em, on, nome, retj, txt, modo, fixa}, fx {n, em, k, txt}, escuro (bool), cenario {k, nome, clima}.
   O retrato vai como texto JSON (retj) porque o banco mistura objetos ao gravar: assim um retrato antigo nunca sobra no novo. */

const CN_FX = [   // efeito vale se serve para qualquer cena ou se aparece várias vezes na obra (Haki do Rei: vários usam).
  // O que é de um personagem só (a rachadura do Barba Branca) saiu. Efeito com a cara de um personagem fica para depois, ligado a uma rolagem dele.
  ['tremor', 'Tremor', 'A tela de todo mundo treme: explosão, pancada, terremoto, navio batendo.'],
  ['haki', 'Haki do Rei', 'Uma onda escura com raios passa pela tela de todos.'],
  ['clarao', 'Clarão', 'Tudo fica branco por um instante: explosão, raio, revelação.'],
  ['rajada', 'Rajada', 'Riscos de vento cortam as bordas: ventania, corrida, golpe rápido.']
];
/* cenas curtas: o mestre escreve e solta. [chave, nome, o que faz, exemplo no campo, máximo, botões] */
const CN_CURTAS = [
  ['don', 'Palavra', 'Uma palavra gigante na tela.', 'DON!, BOOM, CRASH', 12, [['don', 'Soltar']]],
  ['tempo', 'Passou o tempo', 'O sol cruza a tela e a lua sobe (de noite, o contrário).', 'Três horas depois', 40, [['tempo', 'Soltar']]],
  ['logpose', 'Log Pose', 'A agulha gira e trava no rumo novo.', 'nome do destino', 40, [['logpose', 'Soltar']]],
  ['vivre', 'Vivre Card', 'O papel anda para o lado da pessoa. Queimando, ele encolhe.', 'de quem é', 24, [['vivre', 'Andando'], ['vivre_q', 'Queimando']]]
];
const CN_TEMPOS = ['Mais tarde', 'Três horas depois', 'Ao anoitecer', 'Naquela noite', 'No dia seguinte', 'Três dias depois', 'Uma semana depois', 'Enquanto isso'];
const CN_DUR = { tremor: 1300, haki: 2100, don: 1900, clarao: 900, rajada: 1500, tempo: 4300, logpose: 4400, vivre: 5200, vivre_q: 6400 };
const CN_CENAS = [
  ['Casca Branca', [['casca_chegada', 'Casca Branca vista do mar'], ['casca_escadaria', 'Pé da grande escadaria'], ['casca_vila', 'Vila em cima da casca'], ['casca_base', 'Base da Marinha']]],
  ['No mar', [['h_amanhecer', 'Amanhecer no mar'], ['h_tarde', 'Mar à tarde'], ['h_por_do_sol', 'Pôr do sol no mar'], ['h_noite', 'Mar à noite'], ['h_calmaria', 'Calmaria'], ['h_neblina', 'Neblina'], ['h_tempestade', 'Tempestade'], ['h_neve', 'Mar com neve'], ['conves', 'Convés à noite'], ['cat_viagem', 'Leme ao pôr do sol'], ['cat_combate', 'Convés em batalha']]],
  ['No navio', [['t_cabine', 'Cabine do capitão'], ['t_conves', 'Convés em festa'], ['t_porao', 'Porão'], ['t_quarto', 'Quarto'], ['cat_tripulacao', 'Cozinha do navio'], ['cat_bordo', 'Salão do capitão'], ['cat_treino', 'Treino no convés'], ['cat_arquivos', 'Porão de carga'], ['t_mesa', 'Mesa do mapa']]],
  ['Em terra', [['t_login', 'Porto ao pôr do sol'], ['cat_mural', 'Praça do porto'], ['cat_loja', 'Mercado'], ['cat_recompensas', 'Escritório da Marinha'], ['cat_jornal', 'Gráfica do jornal'], ['cat_guia', 'Biblioteca'], ['t_biblioteca', 'Biblioteca na árvore'], ['cat_catalogo', 'Sala do colecionador'], ['cat_tesouro', 'Caverna do tesouro'], ['cat_mundo', 'Sala de mapas'], ['t_estudo', 'Estudo']]],
  ['Oficinas', [['p_ferreiro', 'Forja'], ['p_medico', 'Enfermaria'], ['p_cozinheiro', 'Cozinha'], ['p_carpinteiro', 'Carpintaria'], ['p_navegador', 'Sala do navegador'], ['p_cientista', 'Laboratório'], ['p_farmaceutico', 'Botica'], ['p_musico', 'Palco do músico'], ['p_contrabandista', 'Esconderijo'], ['p_arqueologo', 'Ruínas']]]
];
const cnRotulo = k => { for (const [, L] of CN_CENAS) { const x = L.find(c => c[0] === k); if (x) return x[1]; } return k; };
const cnRet = f => { try { return f && f.retj ? JSON.parse(f.retj) : null; } catch (e) { return null; } };
const cnFxLigado = () => lembrar('fx-' + (Eu.uid || 'anon')) !== '0';
const cnMenos = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const cnDur = f => f.fixa ? Infinity : Math.min(22000, Math.max(6500, 4500 + String(f.txt || '').length * 60));

const Cena = {
  falaN: undefined, fxN: undefined, timer: null, tipo: null, livreRet: null,
  camada(id, cls) {
    let el = document.getElementById(id);
    if (!el) { el = document.createElement('div'); el.id = id; el.className = cls; el.setAttribute('aria-hidden', id === 'fala-npc' ? 'false' : 'true'); document.body.appendChild(el); }
    return el;
  },
  ver() {
    const e = M.estado || {};
    /* fala */
    const f = null;   // fala de NPC desligada (21/12)
    if (!f || !f.on) { if (f && this.falaN !== undefined && f.n === this.falaN) this.esconderFala(); this.falaN = f ? f.n : null; }
    else if (f.n !== this.falaN) {
      this.falaN = f.n;
      const resta = (f.em || 0) + cnDur(f) - Date.now();
      if (resta > 1500) this.mostrarFala(f, resta);
    }
    /* efeito de uma vez */
    const x = e.fx;
    if (x && x.n !== this.fxN) { const primeira = this.fxN === undefined; this.fxN = x.n; if (!primeira && Date.now() - (x.em || 0) < 9000) this.efeito(x.k, x.txt); }
    else if (!x && this.fxN === undefined) this.fxN = null;
    /* escuridão (fica até o mestre tirar) */
    const esc_ = this.camada('fx-escuro', 'fx-escuro');
    esc_.classList.toggle('on', !!e.escuro && cnFxLigado());
  },

  /* ───── fala de NPC ───── */
  mostrarFala(f, resta) {
    const el = this.camada('fala-npc', 'fala-npc'), ret = cnRet(f), dd = f.modo === 'denden';
    clearTimeout(this.timer); clearInterval(this.tipo);
    const retrato = ret ? retratoHTML(ret, f.nome, 192) : retratoHTML(null, f.nome, 192);
    const novo = MANIFEST.anims.denden_toca && MANIFEST.anims.denden_fala;   // Den Den Mushi da Leva 4 (GPT): toca, depois fala
    const ddHTML = dd ? `<span class="fala-dd">${novo ? anim('denden_toca', 1.4, { dur: 0.5 }) : MANIFEST.anims.denden ? anim('denden', 1.5, { dur: 1.4 }) : ic('mesa:denden', 96)}</span>` : '';
    el.className = 'fala-npc' + (dd ? ' via-dd' : '');
    el.innerHTML = `<div class="fala-caixa" role="status" aria-live="polite">
      <div class="fala-ret">${retrato}${ddHTML}</div>
      <div class="fala-corpo"><p class="fala-nome">${esc(f.nome || '???')}${dd ? '<small>pelo Den Den Mushi</small>' : ''}</p>
        <p class="fala-txt" data-txt="${esc(f.txt || '')}">${dd ? '<span class="fala-puru">purupuru… purupuru…</span>' : ''}</p></div>
      <button class="fala-x" data-act="fala-fechar" aria-label="Fechar a fala só para mim">×</button></div>`;
    carregarArquivos(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const ddEl = () => el.querySelector('.fala-dd');
    const comecar = () => {
      if (dd && novo && ddEl()) ddEl().innerHTML = anim('denden_fala', 1.4, { dur: 0.7 });
      this.digitar(el.querySelector('.fala-txt'), f.txt || '', () => { if (dd && novo && ddEl()) ddEl().innerHTML = anim('denden_fala', 1.4, { classe: 'parado' }); });
    };
    if (dd) { this.somDenden(); setTimeout(comecar, cnMenos() ? 300 : 1500); } else { this.somFala(); setTimeout(comecar, 250); }
    if (isFinite(resta)) this.timer = setTimeout(() => this.esconderFala(), resta);
  },
  digitar(p, txt, fim) {
    if (!p) return; clearInterval(this.tipo);
    if (!txt) { p.innerHTML = ''; p.hidden = true; if (fim) setTimeout(fim, 1600); return; }
    p.hidden = false;
    if (cnMenos()) { p.textContent = txt; if (fim) fim(); return; }
    let i = 0; p.textContent = ''; p.classList.add('digitando');
    this.tipo = setInterval(() => { i += txt[i] === ' ' ? 2 : 1; p.textContent = txt.slice(0, i); if (i >= txt.length) { clearInterval(this.tipo); p.classList.remove('digitando'); if (fim) fim(); } }, 26);
  },
  esconderFala() {
    clearTimeout(this.timer); clearInterval(this.tipo);
    const el = document.getElementById('fala-npc'); if (!el) return;
    el.classList.remove('on'); setTimeout(() => { if (!el.classList.contains('on')) el.innerHTML = ''; }, 400);
  },
  somFala() { const id = ((M.estado || {}).sons || {}).fala; if (id && (M.arquivos || []).some(a => a.id === id)) return Som2.efeito(id); if (!Som.ok()) return; Som.tom(523, 0, 0.09, 'square', 0.035); Som.tom(784, 0, 0.12, 'square', 0.03, 0.07); },
  somDenden() {
    const id = ((M.estado || {}).sons || {}).fala_denden; if (id && (M.arquivos || []).some(a => a.id === id)) return Som2.efeito(id);
    if (!Som.ok()) return;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) Som.tom(i % 2 ? 1040 : 1320, 0, 0.06, 'square', 0.04, r * 0.75 + i * 0.07);   // purupuru
  },

  /* ───── efeitos de tela ───── */
  efeito(k, txt) {
    if (!cnFxLigado()) return;
    const L = this.camada('fx-tela', 'fx-tela'), menos = cnMenos(), d = document.createElement('div');
    d.className = 'fx fx-' + k + (menos ? ' menos' : '');
    const linhas = (n, cor) => `<svg class="fx-rachas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, () => {
      const cx = 50 + (Math.random() - 0.5) * 18, cy = 50 + (Math.random() - 0.5) * 14, ang = Math.random() * Math.PI * 2; let x = cx, y = cy, pts = `${x},${y}`;
      for (let s = 0; s < 6; s++) { const a = ang + (Math.random() - 0.5) * 0.9, r = 5 + Math.random() * 9; x += Math.cos(a) * r; y += Math.sin(a) * r; pts += ` ${x.toFixed(1)},${y.toFixed(1)}`; }
      return `<polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="0.55" vector-effect="non-scaling-stroke" stroke-linejoin="miter"/>`; }).join('')}</svg>`;
    if (k === 'haki') d.innerHTML = `<div class="fx-onda"></div><div class="fx-anel a1"></div><div class="fx-anel a2"></div><div class="fx-anel a3"></div>${linhas(9, '#1a0505')}`;
    if (k === 'don') d.innerHTML = `<div class="fx-linhas"></div><p class="fx-don">${esc((txt || 'DON!').slice(0, 12))}</p>`;
    if (!CN_DUR[k]) return;   // efeito que saiu: ignora
    const T_ = String(txt || '').trim().slice(0, 40), al = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
    if (k === 'rajada') d.innerHTML = Array.from({ length: 48 }, () => `<i style="top:${(Math.random() < 0.5 ? Math.random() * 34 : 66 + Math.random() * 34).toFixed(1)}%;width:${al(18, 62)}vw;height:${2 + 2 * Math.floor(Math.random() * 4)}px;animation-delay:${al(0, 0.75)}s;animation-duration:${al(0.3, 0.6)}s"></i>`).join('');
    if (k === 'tempo') {
      const h = Relogio.agora().h, noite = h < 6 || h >= 18, muito = /dia|seman|m[eê]s|ano/i.test(T_);
            const D = ['h_amanhecer', 'h_tarde', 'h_por_do_sol', 'h_noite'], i0 = noite ? 3 : h < 9 ? 0 : 1, n = muito ? 5 : 3, C = Array.from({ length: n }, (_, i) => D[(i0 + i) % 4]);   // o mar do site, do jeito que está agora até mais tarde
      d.innerHTML = `<div class="fx-ceu">${C.map((c, i) => `<i class="c-${c}" style="animation-delay:${(i * 3 / n).toFixed(2)}s"></i>`).join('')}</div><div class="fx-ponteiro"></div><p class="fx-faixa">${esc(T_ || 'Mais tarde')}</p>`;
    }
    if (k === 'logpose') {
      const A = MANIFEST.anims, z = innerWidth < 700 ? 3 : 4; if (!A.logpose_gira) return;
      d.innerHTML = `<div class="fx-obj"><span class="fx-lp">${anim('logpose_gira', z, { dur: 0.42 })}</span></div><p class="fx-faixa tarde">${T_ ? 'Rumo a ' + esc(T_) : 'O rumo travou'}</p>`;
      setTimeout(() => { const s = d.querySelector('.fx-lp'); if (s) { s.innerHTML = anim('logpose_trava', z, { dur: 0.9 }); s.classList.add('travou'); if (Som.ok()) { Som.tom(1180, 0, 0.07, 'square', 0.07); Som.tom(1570, 0, 0.16, 'square', 0.06, 0.09); } } }, menos ? 300 : 1700);
    }
    if (k === 'vivre' || k === 'vivre_q') {
      const q = k === 'vivre_q', z = innerWidth < 700 ? 4 : 6; if (!MANIFEST.anims.vivre_anda) return;
      d.innerHTML = `<div class="fx-obj"><span class="fx-vv">${anim(q ? 'vivre_queima' : 'vivre_anda', z, { dur: q ? 0.5 : 0.7 })}${T_ ? `<b style="--n:${Math.max(4, T_.length)}">${esc(T_)}</b>` : ''}</span>${q ? Array.from({ length: 12 }, () => `<i class="fx-brasa" style="left:${al(38, 62)}%;animation-delay:${al(0, 4.4)}s"></i>`).join('') : ''}</div>`;
    }
    L.appendChild(d);
    const tempo = CN_DUR[k];
    setTimeout(() => d.remove(), tempo + 100);
    if (!menos && (k === 'tremor' || k === 'haki' || k === 'don')) {
      const r = document.getElementById('raiz'), f = k === 'tremor' ? 9 : k === 'haki' ? 4 : 6, n = k === 'tremor' ? 14 : 6, quadros = [];
      for (let i = 0; i < n; i++) { const a = f * (1 - i / n); quadros.push({ transform: `translate(${((i % 2 ? 1 : -1) * a * (0.6 + Math.random() * 0.4)).toFixed(1)}px, ${((Math.random() - 0.5) * a).toFixed(1)}px)` }); }
      quadros.push({ transform: 'translate(0,0)' });
      try { if (r) r.animate(quadros, { duration: k === 'tremor' ? 1200 : 600, easing: 'linear', delay: k === 'don' ? 120 : 0 }); } catch (e) { /* sem animação */ }
    }
    this.somFx(k);
  },
  somFx(k) {
    const id = ((M.estado || {}).sons || {})['fx_' + k]; if (id && (M.arquivos || []).some(a => a.id === id)) return Som2.efeito(id);
    if (!Som.ok()) return;
    if (k === 'tremor') { Som.ruido(1.3, 70, 0.6, 0, 0.6); Som.tom(55, 30, 1.3, 'sine', 0.45); Som.ruido(0.25, 900, 0.18, 0.1, 2); }
    if (k === 'haki') { Som.tom(140, 35, 1.6, 'sawtooth', 0.08); Som.tom(70, 30, 1.6, 'sine', 0.4); Som.ruido(0.9, 260, 0.25, 0.05, 0.8); }
    if (k === 'don') { Som.tom(90, 40, 0.7, 'sine', 0.55); Som.ruido(0.35, 380, 0.4, 0, 1); }
    if (k === 'clarao') { Som.ruido(0.6, 2200, 0.28, 0, 0.6); Som.tom(70, 35, 0.8, 'sine', 0.35, 0.05); }
    if (k === 'rajada') { Som.ruido(1.1, 1500, 0.22, 0, 0.7); Som.ruido(0.6, 700, 0.18, 0.35, 0.9); }
    if (k === 'tempo') { [392, 523, 659, 784].forEach((f, i) => Som.tom(f, 0, 0.5, 'triangle', 0.05, 0.25 + i * 0.32)); }
    if (k === 'logpose') { for (let i = 0; i < 9; i++) Som.tom(620 + (i % 2) * 90, 0, 0.03, 'square', 0.035, i * 0.18); }
    if (k === 'vivre') { for (let i = 0; i < 5; i++) Som.ruido(0.1, 3200, 0.05, 0.2 + i * 0.7, 1.4); }
    if (k === 'vivre_q') { for (let i = 0; i < 14; i++) Som.ruido(0.05 + Math.random() * 0.08, 900 + Math.random() * 2600, 0.09, 0.1 + i * 0.36 + Math.random() * 0.2, 1.8); Som.tom(196, 98, 3.4, 'sine', 0.06, 0.6); }
  }
};

/* ───── o fundo do quadro: cenário escolhido pelo mestre, com clima por cima ───── */
TelaMesa.quadro = function () {
  const el = $('#mt-img'); if (!el) return;
  const e = M.estado || {}, im = e.imagem, cen = !im && e.cenario && e.cenario.k ? e.cenario : null;
  const chave = im ? 'im:' + im.arq : cen ? 'cen:' + cen.k + '|' + (cen.nome || '') : 'nada';
  cnClimaQuadro(!!cen && cen.clima !== false); setTimeout(() => Foco.ver(), 0);
  if (el.dataset.k === chave) return; el.dataset.k = chave;
  const si = sessaoInfo();
  if (im) el.innerHTML = `<img data-arq="${esc(im.arq)}" alt="${esc(im.legenda || 'Imagem do mestre')}">${im.legenda ? `<p class="mt-leg">${esc(im.legenda)}</p>` : ''}`;
  else if (cen) {
    const [tipo, id] = [cen.k.slice(0, cen.k.indexOf(':')), cen.k.slice(cen.k.indexOf(':') + 1)];
    el.innerHTML = `<div class="mt-vazio mt-cen ${tipo === 'img' ? 'c-' + esc(id) : ''}">${tipo === 'arq' ? `<img class="mt-cen-img" data-arq="${esc(id)}" alt="">` : ''}
      <p class="mt-cen-nome">${ic('mesa:mapa', 32)}<span>${esc(cen.nome || (tipo === 'img' ? cnRotulo(id) : 'Cenário'))}</span></p></div>`;
  } else el.innerHTML = `<div class="mt-vazio c-t_mesa"><div>${si.icone ? iconeHTML(si.icone, 96) : ic('ilhas:vila', 96)}<p class="mt-ses">Sessão ${si.n} · ${esc(si.nome)}</p><p>Aguardando o mestre mostrar alguma coisa…</p></div></div>`;
  carregarArquivos(el);
};
function cnClimaQuadro(ligado) {
  const q = $('#mt-quadro'); if (!q) return;
  let c = q.querySelector('.q-clima'); if (!c) { c = document.createElement('div'); c.className = 'q-clima'; c.setAttribute('aria-hidden', 'true'); const img = q.querySelector('#mt-img'); if (img) img.after(c); else q.prepend(c); }
  const r = Relogio.agora(), cena = Relogio.cena(), luz = cena === 'h_noite' ? 'noite' : cena === 'h_por_do_sol' ? 'tarde' : cena === 'h_amanhecer' ? 'aurora' : '';
  const cls = ligado ? ['q-clima', 'cl-' + r.clima, luz && 'luz-' + luz].filter(Boolean).join(' ') : 'q-clima';
  if (c.className !== cls) c.className = cls;
}

/* ───── Painel do mestre: aba "Em cena" ───── */
function cnNpcs() {
  const L = [];
  try { mundoS().npcs.forEach(n => L.push({ v: 'm:' + n.id, nome: n.nome || 'NPC', ret: n.retrato || 'mesa:npc', grupo: 'Mundo' })); } catch (e) { /* sem mundo ainda */ }
  try { pdms(S()).forEach(p => L.push({ v: 'p:' + p.id, nome: nomePC(p), ret: (p.live && p.live.retrato) || 'mesa:npc', grupo: 'Fichas do mestre' })); } catch (e) { /* sem fichas */ }
  return L;
}
const cnRecentes = () => { try { return JSON.parse(lembrar('cn-recentes') || '[]'); } catch (e) { return []; } };
PainelMestre.cena = function (e) {
  /* 21/12: a fala de NPC na tela saiu (quem dá voz aos NPCs é o Fenrir, narrando). Ficam efeitos, escuridão, palavra e pedir teste. */
  return `<p class="pm-sub">${ic('modos:capitao', 20)} Efeito na tela de todos</p>
    <div class="cn-fx">${CN_FX.map(([k, t, d]) => `<button class="bt fino cn-fx-b fxb-${k}" data-act="cn-fx" data-k="${k}" title="${esc(d)}">${esc(t)}</button>`).join('')}
      <button class="bt fino ${e.escuro ? 'on' : ''}" data-act="cn-escuro" title="Escurece as bordas da tela de todos até você desligar">${e.escuro ? 'Escuridão: ligada' : 'Escuridão'}</button></div>
    <p class="pm-sub">Cena curta <small class="nota">escreva e solte</small></p>
    <datalist id="cn-tempos">${CN_TEMPOS.map(x => `<option value="${x}">`).join('')}</datalist>
    <div class="cn-curtas">${CN_CURTAS.map(([k, n, d, ex, mx, bts]) => `<label for="cn-t-${k}" title="${esc(d)}">${n}</label><input id="cn-t-${k}" data-cntx="${k}" maxlength="${mx}" placeholder="${esc(ex)}" value="${esc(cnTx()[k] || '')}" ${k === 'tempo' ? 'list="cn-tempos"' : ''}><span>${bts.map(([f, tt]) => `<button class="bt fino" data-act="cn-fx" data-k="${f}" data-t="${k}" title="${esc(d)}">${tt}</button>`).join('')}</span>`).join('')}</div>
    <p class="nota">Cada jogador pode desligar os efeitos no próprio aparelho.</p>
    ${typeof pedidoPainelHTML === 'function' ? pedidoPainelHTML(e) : ''}`;
};
const cnTx = () => Cena.txs || (Cena.txs = (() => { try { return JSON.parse(lembrar('cn-txs') || '{}'); } catch (e) { return {}; } })());
document.addEventListener('input', ev => { const k = ev.target && ev.target.dataset && ev.target.dataset.cntx; if (k) { cnTx()[k] = ev.target.value; lembrar('cn-txs', JSON.stringify(cnTx())); } });
const cnRedesenhar = () => { const a = document.activeElement; if (a && a.blur) a.blur(); PainelMestre.desenhar(); };
ACT['cn-npc'] = el => { Cena.sel = el.value; Cena.nome = null; cnRedesenhar(); };
ACT['cn-nome'] = el => { Cena.nome = el.value; };
ACT['cn-fixa'] = el => { Cena.fixa = el.checked; };
ACT['cn-modo'] = el => { Cena.modo = el.dataset.m; cnRedesenhar(); };
ACT['cn-rec'] = el => { Cena.sel = el.dataset.v; Cena.nome = el.dataset.n; cnRedesenhar(); };
ACT['cn-ret'] = () => escolherIcone(['npcs', ...FOLHAS_ROSTOS, 'especies', 'especies2', 'retratos', 'bestiario'], ref => { Cena.livreRet = ref; cnRedesenhar(); });
document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'cn-txt') Cena.txtRasc = ev.target.value; });
ACT['cn-falar'] = () => {
  if (!souMestre()) return;
  const L = cnNpcs(), sel = ($('#cn-npc') || {}).value || 'livre', atual = L.find(x => x.v === sel);
  const nome = (($('#cn-nome') || {}).value || '').trim() || (atual ? atual.nome : '');
  if (!nome) return toast('Escreva o nome de quem fala.');
  const ret = sel === 'livre' ? Cena.livreRet : atual && atual.ret, txt = (($('#cn-txt') || {}).value || '').trim();
  gravarEstado({ fala: { n: novoId(), em: Date.now(), on: true, nome, retj: JSON.stringify(ret || null), txt, modo: Cena.modo || 'voz', fixa: !!Cena.fixa } }).then(cnRedesenhar);
  const rec = [{ v: sel, nome }, ...cnRecentes().filter(r => !(r.v === sel && r.nome === nome))].slice(0, 8); lembrar('cn-recentes', JSON.stringify(rec));
  const t = $('#cn-txt'); if (t) t.value = '';
  Cena.nome = null; Cena.txtRasc = '';
  toast(`${esc(nome)} está falando na tela de todos.`, { tipo: 'bom' });
};
ACT['cn-calar'] = () => gravarEstado({ fala: { on: false } }).then(cnRedesenhar);
ACT['fala-fechar'] = () => Cena.esconderFala();
const cnSoltar = (k, txt = '') => gravarEstado({ fx: { n: novoId(), em: Date.now(), k, txt } });
ACT['cn-fx'] = el => { if (!souMestre()) return; const k = el.dataset.k, c = el.dataset.t; cnSoltar(k, c ? String(cnTx()[c] || '').trim() || (c === 'don' ? 'DON!' : '') : ''); };
ACT['cn-escuro'] = () => { if (!souMestre()) return; gravarEstado({ escuro: !(M.estado || {}).escuro }).then(cnRedesenhar); };

/* o relógio adiantado pelos botões pode mostrar a passagem do tempo para todos */
(() => {
  const orig = PainelMestre.tempo, av = ACT['pm-tempo'], TX = { 60: 'Uma hora depois', 480: 'Oito horas depois', 1440: 'No dia seguinte' };
  PainelMestre.tempo = function (e) { return orig.call(this, e).replace('<div class="pm-linha"><label>Dia', `<label class="check cn-vertempo"><input type="checkbox" data-chg="cn-vertempo" ${lembrar('cn-vertempo') !== '0' ? 'checked' : ''}> +1 h, +8 h e +1 dia mostram o tempo passando na tela de todos</label><div class="pm-linha"><label>Dia`); };
  ACT['pm-tempo'] = el => { const m = +el.dataset.m; if (TX[m] && lembrar('cn-vertempo') !== '0') { const h = Relogio.agora(); cnSoltar('tempo', m === 480 && h.h >= 18 ? 'Na manhã seguinte' : TX[m]); setTimeout(() => av(el), 900); } else av(el); };
  ACT['cn-vertempo'] = el => { lembrar('cn-vertempo', el.checked ? '1' : '0'); };
})();

/* ───── foco: o mestre aponta um lugar do quadro e o resto escurece para todos ───── */
const Foco = {
  chave() { const e = M.estado || {}; return e.imagem ? 'im:' + e.imagem.arq : e.cenario && e.cenario.k ? 'cen:' + e.cenario.k : 'nada'; },
  caixa(q) {   // retângulo da imagem dentro do quadro (ela pode sobrar dos lados)
    const im = q.querySelector('#mt-img > img'), W = q.clientWidth, H = q.clientHeight; if (!im || !im.naturalWidth) return [0, 0, W, H];
    const k = Math.min(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; return [(W - w) / 2, (H - h) / 2, w, h];
  },
  ver() {
    const q = $('#mt-quadro'); if (!q) return; const f = (M.estado || {}).foco, on = !!(f && f.on && f.k === this.chave()); let el = q.querySelector('.q-foco');
    if (!on) { if (el) el.classList.remove('on'); } else {
      if (!el) { el = document.createElement('div'); el.className = 'q-foco'; el.setAttribute('aria-hidden', 'true'); (q.querySelector('.q-clima') || q.querySelector('#mt-img')).after(el); }
      const [x, y, w, h] = this.caixa(q); el.style.setProperty('--fx', (x + f.x * w).toFixed(1) + 'px'); el.style.setProperty('--fy', (y + f.y * h).toFixed(1) + 'px'); el.style.setProperty('--fr', (Math.min(q.clientWidth, q.clientHeight) * 0.17).toFixed(1) + 'px'); el.offsetWidth; el.classList.add('on');
    }
    const b = $('#qd-foco-bt'); if (b) { b.setAttribute('aria-pressed', String(on || !!this.mira)); b.title = on ? 'Tirar o foco' : 'Foco: aponte um lugar do quadro e o resto escurece para todos'; }
    q.classList.toggle('mira', !!this.mira);
  }
};
ACT['qd-foco'] = () => {
  if (!souMestre()) return; const f = (M.estado || {}).foco;
  if (f && f.on && f.k === Foco.chave()) { Foco.mira = false; return gravarEstado({ foco: { on: false } }).then(() => Foco.ver()); }
  Foco.mira = !Foco.mira; Foco.ver(); if (Foco.mira) toast('Clique no lugar do quadro que todos devem olhar.');
};
document.addEventListener('click', ev => {
  if (!Foco.mira) return; const q = ev.target.closest && ev.target.closest('#mt-quadro'); if (!q || ev.target.closest('.mt-ferr, .mt-reac, button')) return;
  ev.preventDefault(); ev.stopPropagation(); const r = q.getBoundingClientRect(), [x, y, w, h] = Foco.caixa(q), px = (ev.clientX - r.left - q.clientLeft - x) / w, py = (ev.clientY - r.top - q.clientTop - y) / h;
  Foco.mira = false; gravarEstado({ foco: { n: novoId(), on: true, k: Foco.chave(), x: +clamp(px, 0, 1).toFixed(4), y: +clamp(py, 0, 1).toFixed(4) } }).then(() => Foco.ver());
}, true);
window.addEventListener('resize', () => { if (App.rota === 'mesa') Foco.ver(); });
document.addEventListener('load', ev => { if (ev.target && ev.target.closest && ev.target.closest('#mt-img')) Foco.ver(); }, true);

/* ───── aba Quadro: o cenário ───── */
(() => {
  const orig = PainelMestre.quadro;
  PainelMestre.quadro = function (e) {
    const cen = e.cenario, L = arqs('imagem'), aberto = lembrar('cn-cen-aberto') === '1';
    return orig.call(this, e) + `<details class="cn-cen" ${aberto ? 'open' : ''} data-tog="cn-cen-aberto"><summary>${ic('mesa:mapa', 20)} Cenário do quadro${cen && cen.k ? `: <b>${esc(cen.nome || '')}</b>` : ''}</summary>
      <p class="nota">Fica no fundo do quadro de todos quando nada está sendo mostrado. Bom para dizer onde vocês estão.</p>
      ${cen && cen.k ? `<div class="pm-bts"><label class="check"><input type="checkbox" data-chg="cn-cen-clima" ${cen.clima !== false ? 'checked' : ''}> chuva, neblina e noite por cima (pelo relógio)</label><button class="bt fino" data-act="cn-cen-tirar">Tirar o cenário</button></div>` : ''}
      ${L.length ? `<p class="pm-sub">Suas imagens</p><div class="cn-ths">${L.map(a => `<button class="cn-th ${cen && cen.k === 'arq:' + a.id ? 'on' : ''}" data-act="cn-cen" data-k="arq:${a.id}" data-n="${esc(a.nome || '')}" title="${esc(a.nome || '')}"><img data-arq="${a.id}" alt=""></button>`).join('')}</div>` : ''}
      ${CN_CENAS.map(([g, itens]) => `<p class="pm-sub">${esc(g)}</p><div class="cn-ths">${itens.filter(([k]) => (MANIFEST.images || {})[k]).map(([k, t]) => `<button class="cn-th c-${k} ${cen && cen.k === 'img:' + k ? 'on' : ''}" data-act="cn-cen" data-k="img:${k}" data-n="${esc(t)}" title="${esc(t)}"><span>${esc(t)}</span></button>`).join('')}</div>`).join('')}
    </details>`;
  };
})();
ACT['cn-cen'] = el => {
  if (!souMestre()) return; const k = el.dataset.k, nome = (el.dataset.n || '').replace(/\.(png|jpe?g|webp|gif)$/i, '');
  gravarEstado({ cenario: { k, nome, clima: !/^img:t_|^img:p_|^img:cat_(tripulacao|bordo|arquivos|jornal|guia|catalogo|mundo|recompensas|tesouro)/.test(k) } });
};
ACT['cn-cen-tirar'] = () => gravarEstado({ cenario: APAGAR });
ACT['cn-cen-clima'] = el => gravarEstado({ cenario: { clima: !!el.checked } });
/* só o clique da pessoa conta: abrir porque a tela mandou (faltou gente no navio) não vira gosto dela */
document.addEventListener('click', ev => { const sm = ev.target.closest && ev.target.closest('summary'), d = sm && sm.parentElement; if (d && d.dataset.tog) setTimeout(() => lembrar(d.dataset.tog, d.open ? '1' : '0'), 0); });

/* ───── ajustes de cada aparelho: desligar os efeitos ───── */
(() => {
  const orig = TelaMesa.som;
  TelaMesa.som = function () {
    orig.apply(this, arguments);
    const box = $('#mt-som .som-aparelho'); if (!box || box.querySelector('[data-chg="fx-lig"]')) return;
    const l = document.createElement('label'); l.className = 'check';
    l.innerHTML = `<input type="checkbox" data-chg="fx-lig" ${cnFxLigado() ? 'checked' : ''}> Efeitos na tela <small class="nota">(tremor, Haki do Rei, passagem de tempo, Log Pose e os outros que o mestre solta)</small>`;
    const ref = box.querySelector('[data-chg="reac-lig"]'); if (ref && ref.closest('label')) ref.closest('label').after(l); else box.prepend(l);
  };
})();
ACT['fx-lig'] = el => { lembrar('fx-' + (Eu.uid || 'anon'), el.checked ? '1' : '0'); Cena.ver(); };

AVISOS_SOM.push(['fx_tremor', 'Efeito: Tremor'], ['fx_haki', 'Efeito: Haki do Rei'], ['fx_don', 'Efeito: Palavra na tela'], ['fx_clarao', 'Efeito: Clarão'], ['fx_rajada', 'Efeito: Rajada'], ['fx_tempo', 'Efeito: Passou o tempo'], ['fx_logpose', 'Efeito: Log Pose'], ['fx_vivre', 'Efeito: Vivre Card'], ['fx_vivre_q', 'Efeito: Vivre Card queimando']);
Mesa.on(ch => { if (ch === 'estado' && Mesa.aberta) { Cena.ver(); if (App.rota === 'mesa') TelaMesa.quadro(); } });
if (window.__expor) Object.assign(window, { Foco, Cena, cnNpcs, CN_CENAS });
