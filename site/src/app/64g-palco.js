/* ═══════════ O PALCO: momentos grandes na tela de todos ═══════════
   O mestre solta (Mesa › Painel do mestre › Em cena). Os jogadores também têm o deles: gritar o golpe.
   Rápidos (aparecem e somem): golpe, apresentar alguém, cartaz, continua.
   Que esperam a mesa (ficam até o mestre encerrar): carta lacrada, Den Den Mushi, brinde, decisão do bando, intervalo.
   Estado: mesa/estado.palco = { n, em, on, k, d } — d é texto JSON, para o banco não misturar um momento com o outro.
   O que cada jogador faz fica no registro dele: jogadores/uid.pal = { n, v, em } (levantei o copo, votei, atendi, abri)
   e jogadores/uid.golpe = { n, em, t, m, c }. Não muda nenhuma regra do Firebase.
   Quem desliga "Efeitos na tela" no aparelho vê a versão parada; o que pede resposta sempre aparece. */
const plD = p => { try { return JSON.parse((p && p.d) || '{}'); } catch (e) { return {}; } };
const plAtual = () => { const p = (M.estado || {}).palco; return p && p.on && p.k ? p : null; };
const plVe = d => souMestre() || !Array.isArray(d.para) || !d.para.length || d.para.includes(Eu.uid);
const plGente = () => (M.jogadores || []).filter(j => j.estilo && !j.mestre && (online(j.visto) || j.uid === Eu.uid));
const plResp = (j, p) => j && j.pal && p && j.pal.n === p.n ? j.pal : null;
const plCor = j => (j && j.marca && j.marca.c) || Dado3D.CORES[Dado3D.corDe((j || {}).uid)];
const plFoto = j => fotoCartaz((j && j.foto) || null, nomeJ(j));
const plGravar = (k, d, on = true) => gravarEstado({ palco: { n: novoId(), em: Date.now(), on, k, d: JSON.stringify(d || {}) } });
const plMudar = d => { const p = plAtual(); if (p) return gravarEstado({ palco: { d: JSON.stringify(Object.assign(plD(p), d)) } }); };
const plFim = () => gravarEstado({ palco: { on: false } });
const plResponder = v => { const p = plAtual(); if (!p) return; return gravarEu({ pal: { n: p.n, v, em: Date.now() } }).catch(() => {}); };
/* letras grandes que cabem sempre: quebra em duas linhas quando passa de 15 letras */
const plLinhas = t => { t = String(t || '').trim(); if (t.length <= 15 || !/\s/.test(t)) return [t]; const p = t.split(/\s+/); let m = 1, dif = 1e9; for (let i = 1; i < p.length; i++) { const d = Math.abs(p.slice(0, i).join(' ').length - p.slice(i).join(' ').length); if (d < dif) { dif = d; m = i; } } return [p.slice(0, m).join(' '), p.slice(m).join(' ')]; };

const Palco = {
  n: undefined, chave: '', fila: [], tocando: false, vistoG: Date.now(), sons: null, para: null,
  camada(id = 'palco2') { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.className = id; document.body.appendChild(el); } return el; },

  /* ───── golpe ───── */
  verGolpes() {
    const agora = Date.now(); let max = this.vistoG; const L = [];
    const olha = (g, quem) => { if (g && g.t && g.em > this.vistoG && agora - g.em < 9000) { L.push({ g, quem }); max = Math.max(max, g.em); } };
    (M.jogadoresTodos || M.jogadores || []).forEach(j => olha(j.golpe, j)); olha((M.estado || {}).golpe, null); this.vistoG = max;
    L.sort((a, b) => a.g.em - b.g.em).forEach(x => this.golpe({ t: x.g.t, m: x.g.m, c: x.g.c, sub: x.g.sub, nome: x.quem ? nomeJ(x.quem) : x.g.nome, foto: x.quem ? plFoto(x.quem) : fotoCartaz(plJ(x.g.retj), x.g.nome) }));
  },
  golpe(o) { if (!cnFxLigado()) return toast(`<b>${esc(o.nome || '')}</b>: ${esc(o.t)}!`); this.fila.push(o); this.fila = this.fila.slice(-4); this.prox(); },
  prox() {
    if (this.tocando || !this.fila.length) return; this.tocando = true;
    const o = this.fila.shift(), M_ = MARCAS[o.m] || MARCAS.impacto; this.ult = o; const cor = o.c || M_.cor, C = mcCores(cor), menos = cnMenos(), dur = (menos ? 1.9 : 2.55) + (o.sub ? 1.4 : 0), L = this.camada('fx-tela'), el = document.createElement('div'), escura = mcLuz(cor) < .5, ls = plLinhas(o.t), n = Math.max(...ls.map(x => x.length), 6);
    L.className = 'fx-tela'; el.className = `gp gp-${o.m} ${menos ? 'menos' : ''} ${escura ? 'escura' : ''}`; el.style.cssText = `--c:${mcCss(C.b)};--cl:${mcCss(C.cl)};--br:${mcCss(C.br)};--es:${mcCss(C.es)};--pr:${mcCss(C.pr)};--n:${n};--dur:${dur}s`;
    let i = 0; const letras = t => [...t].map(x => x === ' ' ? ' ' : `<i style="--i:${i++}">${esc(x)}</i>`).join('');
    el.innerHTML = `<div class="gp-veu"></div><div class="gp-faixa gp-f1"><div class="gp-riscos"></div></div><canvas class="gp-cv"></canvas><div class="gp-faixa gp-f2"><div class="gp-ret">${o.foto || ''}</div><div class="gp-tx"><small>${esc(o.nome || '')}</small><b class="${ls.length > 1 ? 'duas' : ''}">${ls.map(x => `<span>${letras(x)}</span>`).join('')}</b>${o.sub ? `<em>${esc(o.sub)}</em>` : ''}</div></div>`;
    L.appendChild(el); carregarArquivos(el); const parar = mcRodar(el.querySelector('.gp-cv'), o.m, cor, dur, menos);
    Sons.tocar(M_.som, { folga: 60 }); Sons.tocar('don', { v: .75, atraso: .12, folga: 60 });
    if (!menos) { const r = document.getElementById('raiz'); try { r && r.animate([0, 7, -6, 5, -3, 2, 0].map(x => ({ transform: `translate(${x}px, ${-x / 2}px)` })), { duration: 340, delay: 190 }); } catch (e) { /* sem animação */ } }
    setTimeout(() => { parar(); el.remove(); this.tocando = false; this.prox(); }, dur * 1000);
  },

  /* ───── momentos do mestre ───── */
  ver() {
    const p0 = (M.estado || {}).palco, p = plAtual();
    if (this.n === undefined) { this.n = p0 ? p0.n : null; if (!p || !CENAS_ESPERA[p.k]) return this.doca(); this.n = null; }   // ao entrar na mesa, só volta o que ainda espera resposta
    if (!p) { if (this.chave) this.limpar(); this.n = p0 ? p0.n : null; return this.doca(); }
    const novo = p.n !== this.n; this.n = p.n;
    if (!CENAS_ESPERA[p.k]) { if (novo && Date.now() - (p.em || 0) < 20000) this.rapida(p.k, plD(p)); return this.doca(); }
    this.espera(p, novo); this.doca();
  },
  rapida(k, d) { const c = CENAS_RAPIDAS[k]; if (!c || !plVe(d)) return; if (!cnFxLigado() && k !== 'pessoa') return; this.limpar(); const el = this.camada(); el.className = 'palco2 on rap pl-' + k + (cnMenos() ? ' menos' : ''); el.innerHTML = c.html(d); carregarArquivos(el); if (c.pronto) c.pronto(el, d); this.chave = 'rap'; clearTimeout(this.t); this.t = setTimeout(() => this.limpar(), c.ms(d)); },
  espera(p, novo) {
    const c = CENAS_ESPERA[p.k], d = plD(p); if (!plVe(d) || (souMestre() && !this.espiar)) { if (this.chave) this.limpar(); return; }
    if (this.fechei === p.n) return; const ch = p.n + '|' + c.chave(p, d); if (ch === this.chave) return; const mesma = this.chave.startsWith(p.n + '|'); this.chave = ch;
    const el = this.camada(); el.className = `palco2 on esp pl-${p.k} ${mesma ? 'ja' : ''} ${cnMenos() ? 'menos' : ''}`; el.innerHTML = c.html(p, d); carregarArquivos(el); if (c.pronto) c.pronto(el, p, d, novo, mesma);
  },
  limpar() { clearTimeout(this.t); clearInterval(this.ti); if (this.para) { this.para(); this.para = null; } if (this.sons) { try { this.sons.pause(); } catch (e) { /* já parou */ } this.sons = null; } this.chave = ''; const el = document.getElementById('palco2'); if (!el) return; el.classList.add('sai'); clearTimeout(this.ts); this.ts = setTimeout(() => { if (!this.chave) { el.className = 'palco2'; el.innerHTML = ''; } }, 260); },
  /* faixa do mestre: o que está esperando e como encerrar, sem tapar a tela dele */
  doca() {
    const el = this.camada('palco-doca'), p = plAtual(); if (!souMestre() || !p || !CENAS_ESPERA[p.k]) { el.className = 'palco-doca'; if (el.innerHTML) el.innerHTML = ''; return; }
    const c = CENAS_ESPERA[p.k], d = plD(p), h = `<b>${ic(c.ic, 32)} ${c.nome}</b><span class="pd-st">${c.estado(p, d)}</span><span class="pd-bts">${c.botoes ? c.botoes(p, d) : ''}<button class="bt fino ${this.espiar ? 'on' : ''}" data-act="pl-espiar">${this.espiar ? 'Parar de ver' : 'Ver como eles'}</button><button class="bt fino ruim" data-act="pl-fim">${c.fim || 'Encerrar'}</button></span>`;
    el.className = 'palco-doca on'; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; carregarArquivos(el); }
  }
};
const plJ = t => { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const plRostos = (js, cls = '') => js.map(j => `<span class="pl-r ${cls}" title="${esc(nomeJ(j))}" style="--rc:${plCor(j)}">${plFoto(j)}</span>`).join('');
const plNomes = js => js.map(j => esc(nomeJ(j))).join(', ');

/* ═════ rápidos ═════ */
const PL_LADO = { neutro: ['Neutro', '#e9cf9a'], bando: ['Do bando', '#ffcf4a'], aliado: ['Aliado', '#6fcf97'], rival: ['Rival', '#ff9a3d'], inimigo: ['Inimigo', '#e2412f'], marinha: ['Marinha', '#5aa7e8'] };
const CENAS_RAPIDAS = {
  pessoa: { ms: d => d.valor ? 8200 : 6800, html(d) {
      const cor = (PL_LADO[d.lado] || PL_LADO.neutro)[1], C = mcCores(cor), ls = plLinhas(d.nome), n = Math.max(...ls.map(x => x.length), 5);
      return `<div class="ps" style="--c:${cor};--es:${mcCss(C.es)};--pr:${mcCss(C.pr)};--n:${n}"><div class="ps-raios"></div><div class="ps-meio"></div>
        <figure class="ps-ret">${fotoCartaz(plJ(d.retj), d.nome)}</figure>
        <div class="ps-tx">${d.linha ? `<p class="ps-li">${esc(d.linha)}</p>` : ''}<h2>${ls.map((x, i) => `<span style="--i:${i}">${esc(x)}</span>`).join('')}</h2>${d.alcunha ? `<p class="ps-alc">${esc(comAspas(d.alcunha))}</p>` : ''}${d.valor ? `<p class="ps-val"><i>฿</i><b data-v="${+d.valor}">0</b></p>` : ''}</div></div>`; },
    pronto(el, d) { Sons.tocar('vento', { v: .5 }); Sons.tocar('don', { atraso: .55 }); if (d.valor) { Sons.tocar('rufo', { atraso: 1.5, v: .8 }); const b = el.querySelector('.ps-val b'), v = +d.valor, t0 = performance.now() + 1500, q = t => { if (!b.isConnected) return; const k = clamp((t - t0) / 1080, 0, 1); b.textContent = fmt(k < 1 ? Math.round(v * k * k / 1e5) * 1e5 : v); if (k < 1) requestAnimationFrame(q); else b.parentElement.classList.add('fim'); }; requestAnimationFrame(q); } } },
  continua: { ms: () => 8600, html: d => `<div class="ct"><div class="ct-iris"></div><div class="ct-tx"><p class="ct-a">Continua…</p>${d.txt ? `<p class="ct-b">${esc(d.txt)}</p>` : ''}<p class="ct-c">Sessão ${sessaoInfo().n} · ${esc(sessaoInfo().nome)}</p></div></div>`, pronto() { Sons.tocar('continua'); } }
};

/* ═════ que esperam a mesa ═════ */
const CENAS_ESPERA = {
  carta: { nome: 'Carta lacrada', ic: 'status:notas', fim: 'Recolher',
    chave: (p, d) => { const m = plResp(eu0(), p), ab = d.todos ? plAbriu(p) : null; return (m || ab ? 'aberta' : 'lacrada') + (Palco.rompi === p.n ? '!' : ''); },
    html(p, d) { const m = plResp(eu0(), p), ab = d.todos ? plAbriu(p) : null, aberta = m || ab || Palco.rompi === p.n;
      if (!aberta) return `<div class="cta"><button class="cta-env" data-act="pl-abrir" aria-label="Quebrar o lacre"><span class="cta-aba"></span><span class="cta-lacre">${ic(d.lacre || 'modos:selo', 64)}</span></button><p class="cta-leg">${d.de ? `De <b>${esc(d.de)}</b>. ` : ''}${d.todos ? 'Uma carta para o bando. Quem abre?' : 'Uma carta só para você.'}</p><button class="bt ouro" data-act="pl-abrir">Quebrar o lacre</button></div>`;
      return `<div class="cta aberta"><article class="cta-papel"><button class="palco-x" data-act="pl-fechar" aria-label="Fechar">×</button><p class="cta-txt">${esc(d.txt || '')}</p>${d.de ? `<p class="cta-as">${esc(d.de)}</p>` : ''}</article>
        <p class="cta-leg">${ab && ab.uid !== Eu.uid ? `<b>${esc(nomeJ(ab))}</b> quebrou o lacre.` : ''}</p><div class="linha-bts">${souMestre() ? '' : `<button class="bt" data-act="pl-guardar">Guardar no meu diário</button>`}<button class="bt fino" data-act="pl-fechar">Fechar</button></div></div>`; },
    pronto(el, p, d, novo) { if (novo) Sons.tocar('lacre', { v: .35 }); },
    estado(p, d) { const js = plGente().filter(j => !d.para || !d.para.length || d.para.includes(j.uid)), ab = js.filter(j => plResp(j, p)); return `${d.para && d.para.length ? 'Para ' + plNomes((M.jogadores || []).filter(j => d.para.includes(j.uid))) : 'Para o bando'}: ${ab.length ? `<b class="bom">aberta por ${plNomes(ab)}</b>` : 'ainda lacrada'}`; } },

  denden: { nome: 'Den Den Mushi', ic: 'mesa:denden', fim: 'Desligar',
    chave: (p, d) => { const a = plAbriu(p); return a ? 'linha' + (d.fala === false ? 'q' : 'f') : 'toca'; },
    html(p, d) { const a = plAbriu(p), de = d.de ? esc(d.de) : 'Número desconhecido';
      return a ? `<div class="dmu linha"><span class="dmu-b">${anim(d.fala === false ? 'denden_toca' : 'denden_fala', 1.8, d.fala === false ? { classe: 'parado' } : { dur: .62 })}</span><div><b>${de}</b><small>${a.uid === Eu.uid ? 'você atendeu' : esc(nomeJ(a)) + ' atendeu'}</small></div><i class="dmu-on"></i><i class="dmu-on"></i><i class="dmu-on"></i></div>`
        : `<div class="dmu toca"><p class="dmu-puru"><span>puru</span><span>puru</span><span>puru…</span></p><span class="dmu-b">${anim('denden_toca', 3.2, { dur: .42 })}</span><p class="dmu-de">${de}</p>${souMestre() ? '' : '<button class="bt grande ouro" data-act="pl-atender">Atender</button>'}</div>`; },
    pronto(el, p, d, novo, mesma) { const a = plAbriu(p); if (Palco.sons) { try { Palco.sons.pause(); } catch (e) { /* já parou */ } Palco.sons = null; } if (!a && Date.now() - p.em < 60000) { Palco.sons = Sons.tocar('denden', { v: .8, loop: true, folga: 0 }); setTimeout(() => { if (Palco.sons && Palco.n === p.n) { Palco.sons.pause(); Palco.sons = null; } }, 30000); } else if (a && mesma) Sons.tocar('gatcha', { v: .7 }); },
    estado: p => { const a = plAbriu(p); return a ? `<b class="bom">${esc(nomeJ(a))} atendeu.</b> Agora é com você.` : 'tocando na tela deles'; },
    botoes: (p, d) => plAbriu(p) ? `<button class="bt fino ${d.fala === false ? '' : 'on'}" data-act="pl-fala">${d.fala === false ? 'Quieto' : 'Falando'}</button>` : '' },

  brinde: { nome: 'Brinde', ic: 'itensop:sake', fim: 'Encerrar',
    chave: (p, d) => (d.fim ? 'fim' : 'erg') + bdGente(d).map(j => plResp(j, p) ? j.uid : '-').join(),
    html(p, d) { const js = bdGente(d), eu_ = plResp(eu0(), p), fim = d.fim || (js.length > 0 && js.every(j => plResp(j, p)));
      return `<div class="bd ${fim ? 'fim' : ''}">${d.de ? `<p class="bd-de">${esc(d.de)} puxou um brinde</p>` : ''}${d.txt ? `<p class="bd-txt">${esc(d.txt)}</p>` : ''}<ul class="bd-l" style="--q:${Math.max(js.length, 1)}">${js.map((j, i) => `<li class="${plResp(j, p) || fim ? 'on' : ''}" style="--i:${i};--rc:${plCor(j)}"><span class="bd-copo"><img src="${img('caneca')}" alt=""></span><span class="pl-r">${plFoto(j)}</span><small>${esc(nomeJ(j))}</small></li>`).join('')}</ul>
        ${fim ? '<p class="bd-kan">KANPAI!</p>' : souMestre() || !js.some(j => j.uid === Eu.uid) ? '' : `<button class="bt grande ouro" data-act="pl-brindar" ${eu_ ? 'disabled' : ''}>${eu_ ? 'Copo no alto!' : 'Erguer o copo'}</button>`}</div>`; },
    pronto(el, p, d, novo) { const js = bdGente(d), fim = d.fim || (js.length > 0 && js.every(j => plResp(j, p))); if (fim && Palco.kan !== p.n) { Palco.kan = p.n; if (Sons.tem('brinde')) Sons.tocar('brinde', { folga: 0 }); else Sons.tocar('don', { v: .6, atraso: .1 }); const bd = el.querySelector('.bd'); if (bd && !cnMenos()) bd.insertAdjacentHTML('beforeend', Array.from({ length: 46 }, () => `<i class="bd-g" style="--x:${(Math.random() * 100 - 50).toFixed(1)}vw;--y:${(-12 - Math.random() * 46).toFixed(1)}vh;--d:${(Math.random() * .18).toFixed(2)}s;--s:${(4 + Math.random() * 9).toFixed(0)}px"></i>`).join('')); clearTimeout(Palco.t); if (!souMestre()) Palco.t = setTimeout(() => { Palco.fechei = p.n; Palco.limpar(); }, 6500); } else if (novo) Sons.tocar('caneca', { v: .5 }); },
    estado: (p, d) => { const js = bdGente(d), q = js.filter(j => plResp(j, p)); return `${q.length} de ${js.length} com o copo no alto`; },
    botoes: (p, d) => d.fim ? '' : `<button class="bt fino ouro" data-act="pl-kanpai">Kanpai já</button>` },

  voto: { nome: 'Decisão do bando', ic: 'trip:rumores', fim: 'Encerrar',
    chave: (p, d) => (d.rev ? 'rev' : 'vota') + (plResp(eu0(), p) || {}).v + (d.rev ? '' : plGente().filter(j => plResp(j, p)).length),
    html(p, d) { const js = plGente(), meu = plResp(eu0(), p), O = d.ops || [], todos = (M.jogadores || []).filter(j => plResp(j, p)), cont = O.map((_, i) => todos.filter(j => plResp(j, p).v === i)), mx = Math.max(...cont.map(x => x.length), 1);
      return `<div class="vt2 ${d.rev ? 'rev' : ''}"><p class="vt2-t">${esc(d.perg || 'O que o bando faz?')}</p><div class="vt2-l">${O.map((o, i) => `<button class="vt2-o ${meu && meu.v === i ? 'on' : ''} ${d.rev && cont[i].length === mx && cont[i].length ? 'ven' : ''}" data-act="pl-votar" data-i="${i}" ${d.rev || souMestre() ? 'disabled' : ''} style="--i:${i}"><b>${esc(o)}</b>${d.det && d.det[i] && !d.rev ? `<small>${esc(d.det[i])}</small>` : ''}${d.rev ? `<span class="vt2-r">${plRostos(cont[i])}</span>` : ''}</button>`).join('')}</div>
        <p class="vt2-n">${d.rev ? (cont.filter(x => x.length === mx).length > 1 ? 'Deu empate. E agora?' : 'O bando decidiu.') : meu ? 'Guardado. Dá pra trocar até o mestre revelar.' : 'Ninguém vê a escolha do outro até o mestre revelar.'}</p>${d.rev ? '<button class="bt fino" data-act="pl-fechar">Fechar</button>' : ''}</div>`; },
    pronto(el, p, d, novo, mesma) { if (d.rev && mesma) { Sons.tocar('don'); } else if (novo) Sons.tocar('sino', { v: .5 }); },
    estado(p, d) { const js = plGente(), q = js.filter(j => plResp(j, p)); if (d.rev) return 'escolhas na tela'; const O = d.ops || []; return `${q.length} de ${js.length} escolheram${q.length ? `. Só você vê: ${O.map((o, i) => { const n = q.filter(j => plResp(j, p).v === i).length; return n ? `${esc(o)} ${n}` : ''; }).filter(Boolean).join(', ')}` : ''}`; },
    botoes: (p, d) => d.rev ? (d.uso === 'jeito' ? ['nos', 'cheio'].map((k, i) => `<button class="bt fino ouro" data-act="qf-vale" data-k="${k}">Vale: ${esc(d.ops[i])}</button>`).join('') : '') : '<button class="bt fino ouro" data-act="pl-revelar">Revelar as escolhas</button>' },

  pausa: { nome: 'Intervalo', ic: 'modos:ampulheta', fim: 'Voltar pra mesa',
    chave: () => Palco.mini ? 'mini' : 'cheio',
    html(p, d) { const js = plGente(); if (Palco.mini) return `<button class="pz-mini" data-act="pl-mini"><span>${ic('modos:ampulheta', 32)}</span><b class="pz-r">--:--</b></button>`;
      const T = MANIFEST.tiras || {}, faixa = k => T[k] ? `url(${ASSETS[T[k].file]})` : 'none';
      return `<div class="pz"><div class="pz-ceu c-${Relogio.cena()}"></div><div class="pz-nuv" style="background-image:${faixa('nuvens')}"></div><div class="pz-mar f" style="background-image:${faixa('ondas_fundo')}"></div>
        <div class="pz-nav">${plNavioPausa()}</div><div class="pz-mar" style="background-image:${faixa('ondas_frente')}"></div>
        <div class="pz-tx"><p class="pz-t">${esc(d.txt || 'Intervalo')}</p><p class="pz-r">--:--</p></div><ul class="pz-g">${js.map((j, i) => `<li style="--i:${i}"><span class="pl-r" style="--rc:${plCor(j)}">${plFoto(j)}</span></li>`).join('')}</ul><button class="bt fino pz-x" data-act="pl-mini">Continuar mexendo no site</button></div>`; },
    pronto(el, p, d) { clearInterval(Palco.ti); const q = () => { const s = Math.max(0, Math.round((d.ate - Date.now()) / 1000)), r = el.querySelector('.pz-r'); if (!r) return clearInterval(Palco.ti); r.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Bora voltar!'; if (!s && Palco.tocouP !== p.n) { Palco.tocouP = p.n; if (Date.now() - d.ate < 5000) Sons.tocar('sino'); } }; q(); Palco.ti = setInterval(q, 500); },
    estado: (p, d) => { const m = Math.ceil((d.ate - Date.now()) / 60000); return m > 0 ? `volta às ${hora(d.ate)}` : 'o tempo acabou'; },
    botoes: () => '<button class="bt fino" data-act="pl-mais5">+5 min</button>' }
};
const eu0 = () => (M.jogadores || []).find(j => j.uid === Eu.uid) || {};
/* quem respondeu primeiro (atendeu, quebrou o lacre) */
const plAbriu = p => (M.jogadores || []).filter(j => plResp(j, p)).sort((a, b) => (a.pal.em || 0) - (b.pal.em || 0))[0] || null;
const plNavioPausa = () => MANIFEST.anims.navio_bando && plaN().rev && plaPronto() ? anim('navio_bando', 2, { dur: 1.5 }) :   // depois do batismo, quem navega é o navio deles
  MANIFEST.anims.navio ? anim('navio', 2.6, { dur: 1.3 }) : ic('mar:navio_pirata', 128);

ACT['pl-fim'] = () => { if (!souMestre()) return; const p = plAtual(); if (p && p.k === 'denden') Sons.tocar('gatcha'); Palco.espiar = false; plFim(); };
ACT['pl-espiar'] = () => { Palco.espiar = !Palco.espiar; if (!Palco.espiar) Palco.limpar(); Palco.fechei = null; Palco.chave = ''; Palco.ver(); };
ACT['pl-fechar'] = () => { const p = plAtual(); Palco.fechei = p ? p.n : null; if (souMestre()) Palco.espiar = false; Palco.limpar(); Palco.doca(); };
ACT['pl-abrir'] = () => { const p = plAtual(); if (!p || Palco.rompi === p.n) return; Palco.rompi = p.n; const e = $('#palco2 .cta-env'); if (e) e.classList.add('rompe'); Sons.tocar('lacre', { folga: 0 }); setTimeout(() => { if (souMestre()) { Palco.chave = ''; Palco.ver(); } else plResponder('abriu'); }, cnMenos() ? 60 : 620); };
ACT['pl-guardar'] = () => { const p = plAtual(); if (!p) return; const d = plD(p); gravarNotas({ diario: [{ id: novoId(), titulo: d.de ? `Carta de ${d.de}` : 'Carta sem nome', txt: d.txt || '', em: Date.now() }, ...(notas().diario || [])] }); toast('Guardada no seu diário (Personagem › Diário).', { tipo: 'bom' }); ACT['pl-fechar'](); };
ACT['pl-atender'] = () => plResponder('atendeu');
ACT['pl-fala'] = () => { const d = plD(plAtual()); plMudar({ fala: d.fala === false }); };
ACT['pl-brindar'] = () => { Sons.tocar('caneca', { v: .4 }); plResponder('copo'); };
ACT['pl-kanpai'] = () => plMudar({ fim: true });
ACT['pl-votar'] = el => plResponder(+el.dataset.i);
ACT['pl-revelar'] = () => plMudar({ rev: true });
ACT['pl-mini'] = () => { Palco.mini = !Palco.mini; Palco.ver(); };
ACT['pl-mais5'] = () => { const d = plD(plAtual()); plMudar({ ate: Math.max(d.ate, Date.now()) + 300000 }); setTimeout(() => { Palco.chave = ''; Palco.ver(); }, 300); };
Mesa.on(ch => { if (!Mesa.aberta) return; if (ch === 'jogadores' || ch === 'estado') { Palco.verGolpes(); Palco.ver(); } });

/* cartaz antigo: o mesmo cartaz, gasto pelo tempo. Vale na tela e no mural */
(() => { const orig = Avisos.mostrar; Avisos.mostrar = function (a) { const r = orig.apply(this, arguments); if (a && a.tipo === 'cartaz') { const p = $('#palco'), z = p && p.querySelector('.cz-grande'); if (z && (a.dados || {}).antigo) { z.classList.add('antigo'); z.insertAdjacentHTML('beforeend', '<i class="cz-gasto" aria-hidden="true"></i>'); } if (z && !((M.estado || {}).sons || {}).recompensa) Sons.tocar((a.dados || {}).antigo ? 'lacre' : 'rufo', { v: .7 }); } return r; }; })();
if (window.__expor) { Object.assign(window, { Palco, CENAS_ESPERA, CENAS_RAPIDAS, plAtual, plD, gravarEstado }); setTimeout(() => Object.assign(window, { gravarEu }), 0); }
