/* ═══════════ TRIPULAÇÃO ═══════════
   É aqui que cada um vê como estão os companheiros. Em cima, o convés com o bando de pé, cada um com a vida embaixo
   do nome (a mesma regra dos lugares da Mesa: todos veem a barra, o número só o dono e o mestre). Depois, uma lembrança
   por vez e só os textos que já existem: painel vazio não aparece para o jogador. */
const TP_TXT = [['mundo', 'Como o mundo vê o bando', 'trip:notoriedade', 'O que os jornais e a Marinha dizem.'], ['sabem', 'O que vocês sabem', 'trip:rumores', 'Pistas, rumores, informações.'], ['aliados', 'Aliados', 'trip:aliados', 'Quem ajuda.'],
  ['inimigos', 'Inimigos', 'trip:inimigos', 'Quem caça vocês.'], ['marinha', 'Marinha e Governo', 'trip:marinha', 'O que a Marinha e o Governo Mundial fazem sobre vocês.'], ['territorio', 'Território e navio', 'trip:territorio', 'Navio, base, ilhas protegidas.']];
const tpGente = () => (M.jogadores || []).filter(j => j.estilo && !j.mestre);
/* a vida de cada um, em palavra e em barra */
function tpVida(j) {
  const f = fichaDe(j), max = f && f.pv ? num(f.pv.max) : 0, L = j.vivo || {}; if (!max) return { k: 'sem', t: 'sem dados', pct: 0, n: '' };
  const pv = L.pv == null ? max : Math.min(num(L.pv), max), pct = clamp(pv / max, 0, 1), ve = souMestre() || j.uid === Eu.uid;
  const [k, t] = L.morto ? ['caido', 'Morto'] : pv <= 0 ? ['caido', 'Caído'] : pct <= .25 ? ['ruim', 'Muito ferido'] : pct < 1 ? [pct <= .5 ? 'meio' : 'bom', 'Ferido'] : ['bom', 'Inteiro']; return { k, t, pct, n: ve ? `${Math.max(0, pv)}/${max}` : '' };
}
function tpGenteHTML() {
  const t = M.trip || {}, cap = capitaoOficial();
  const foto = j => j.foto && j.foto.ic && !j.foto.arq && !j.foto.url ? (icFit(j.foto.ic, 'retrato') || fotoJ(j, 96)) : fotoJ(j, 96);
  const l = tpGente().map(j => { const f = fichaDe(j), v = tpVida(j), c = cap && cap.tipo === 'jogador' && cap.uid === j.uid;
    return `<li class="tb-p v-${v.k} ${c ? 'cap' : ''} ${j.uid === Eu.uid ? 'eu' : ''} ${online(j.visto) || j.uid === Eu.uid ? '' : 'fora'}"><span class="tb-fw"><span class="tb-f">${foto(j)}</span><i class="tb-mol" aria-hidden="true"></i></span>
      <div class="tb-pl"><b>${esc(nomeJ(j))}</b><small>${c ? 'Capitão' : ''}${c && f && f.profissao ? ' · ' : ''}${esc((f && f.profissao) || (c ? '' : 'sem profissão'))}</small>
        <span class="tb-pv" role="img" aria-label="Vida: ${v.t}"><i style="width:${Math.round(v.pct * 100)}%"></i></span><em>${v.t}${v.n ? ` <b>${v.n}</b>` : ''}</em></div></li>`; });
  if (cap && cap.tipo === 'npc') l.unshift(`<li class="tb-p npc cap"><span class="tb-fw"><span class="tb-f">${icFit('retratos:capitao', 'retrato') || ic('retratos:capitao', 96)}</span><i class="tb-mol" aria-hidden="true"></i></span><div class="tb-pl"><b>${esc(cap.nome)}</b><small>Capitão</small></div></li>`);
  return l.join('') || '<li class="tb-vazio">O convés está vazio. Quem entrar na mesa aparece aqui.</li>';
}
/* uma lembrança por vez: a última mudança da moral e os feitos dos marujos com rosto */
function tpLembrancas() {
  const L = []; if (cvRec('marcante')) mjRostos().forEach(r => (r.feitos || []).slice().reverse().forEach(x => L.push({ quem: r.nome, of: mjFun(r.of)[2], txt: x, rosto: r.rosto || 'retratos:pirata_novato' })));
  if (cvRec('moral') && (M.trip || {}).moralPq) L.unshift({ quem: 'No convés', of: `moral ${cvMoralT(cvMoral()).toLowerCase()}`, txt: String(M.trip.moralPq).replace(/^[+−]\d+\s·\s/, '').replace(/^./, c => c.toUpperCase()), rosto: 'mesa:tripulacao' });
  return L;
}
function tpLembrancaHTML() {
  const L = tpLembrancas(); if (!L.length) return ''; const i = ((VIEWS.tripulacao.lem || 0) % L.length + L.length) % L.length, x = L[i];
  return `<section class="tb-lem" aria-live="polite"><span class="tb-lem-r">${iconeHTML(x.rosto, 64)}</span><div><h2>Do convés, para lembrar</h2><p>${esc(x.txt)}</p><small>${esc(x.quem)}, ${esc(x.of)}</small></div>
    ${L.length > 1 ? `<nav><button class="bt-ic" data-act="tp-lem" data-d="-1" aria-label="Anterior">‹</button><small>${i + 1} de ${L.length}</small><button class="bt-ic" data-act="tp-lem" data-d="1" aria-label="Próxima">›</button></nav>` : ''}</section>`;
}
ACT['tp-lem'] = el => { VIEWS.tripulacao.lem = (VIEWS.tripulacao.lem || 0) + +el.dataset.d; const q = $('.tb-lem'); if (q) q.outerHTML = tpLembrancaHTML(); carregarArquivos($('#vista')); };
VIEWS.tripulacao = {
  titulo: 'Tripulação', icone: 'mesa:tripulacao', chaves: ['trip', 'jogadores', 'recompensas', 'estado', 'navio'],
  /* a vida muda o tempo todo: só o convés redesenha. O resto da aba só quando entra gente, muda profissão ou o texto */
  chave() { const c = capitaoOficial(); return JSON.stringify([tpGente().map(j => [j.uid, nomeJ(j), (fichaDe(j) || {}).profissao, (M.recompensas || {})[j.uid], j.bordo || 0, j.capi || 0]), c && [c.tipo, c.nome, c.uid]]); },
  ao(ch) { this.ch = ch;
    if (ch === 'estado') { const d = plaDeck(); if (d === this.deck0) return false; }
    if (ch === 'jogadores') { const g = $('.tb-gente'); if (g && this.k0 === this.chave()) { const h = tpGenteHTML(); if (h !== this.h0) { this.h0 = h; g.innerHTML = h; carregarArquivos(g); } return false; } }
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#vista').contains(a)) { this.pendente = true; return false; }
  },
  /* v34 tinha um erro aqui: mexer na moral, nos textos ou nas funções não aparecia até sair da aba. Agora só o que é de jogador (vida) atualiza um pedaço; o resto redesenha */
  fora() { const ch = this.ch; if ((ch && !/^(jogadores|estado)$/.test(ch)) || this.deck0 !== plaDeck()) return; const r = this.ao('jogadores'); this.ch = ''; return r; },
  render() {
    Roda.css(); this.deck0 = plaDeck(); this.k0 = this.chave(); this.h0 = tpGenteHTML();
    const t = M.trip || {}, tot = recompensaTotal(), m = souMestre(), js = tpGente(), cap = capitaoOficial(), sel = (k, v) => ((t.capitao || {}).tipo === k && (k === 'npc' || t.capitao.uid === v) ? 'selected' : '');
    const cena = `<section class="tb-cena ${plaDeck() === 't_conves' ? '' : 'nosso'}" style="--fundo:url('${img(plaDeck())}')"><header class="tb-topo"><span class="tb-jolly">${t.jolly ? iconeHTML(t.jolly, 96) : anim('bandeira', 1.4)}</span>
        <div class="tb-nome"><h1>${esc(t.nome || 'Bando ainda sem nome')}</h1></div>
        <div class="tb-rec"><small>Recompensa<br>total</small><b>฿ ${fmt(tot)}</b></div></header><ul class="tb-gente">${this.h0}</ul></section>`;
    const txts = TP_TXT.filter(([k]) => m || String(t[k] || '').trim()), resumo = String(t.resumo || '').trim();
    const editar = m ? `<details class="pap tb-ed" ${t.nome && cap ? '' : 'open'}><summary>Arrumar o bando <small>nome, bandeira, capitão, recompensa extra</small></summary>
        <div class="pm-linha"><label class="cresce">Nome do bando <input class="tp-nome" value="${esc(t.nome || '')}" placeholder="Nome do bando" data-chg="tp-campo" data-k="nome"></label><button class="bt fino" data-act="tp-jolly">${t.jolly ? 'Trocar' : 'Enviar'} Jolly Roger</button>${t.jolly ? '<button class="bt fino" data-act="tp-jolly-tirar">Tirar</button>' : ''}</div>
        <div class="pm-linha"><label>Capitão <select id="tp-cap"><option value="">Ainda não tem</option>${js.map(j => `<option value="j:${j.uid}" ${sel('jogador', j.uid)}>${esc(nomeJ(j))}</option>`).join('')}<option value="npc" ${sel('npc')}>Um NPC…</option></select></label>
          <input id="tp-cap-nome" placeholder="Nome do NPC" value="${(t.capitao || {}).tipo === 'npc' ? esc(t.capitao.nome || '') : ''}" maxlength="30"><button class="bt fino" data-act="tp-cap">Salvar capitão</button>
          <label>Recompensa extra ฿ <input type="number" value="${num(t.extra) || 0}" data-chg="tp-campo" data-k="extra" style="width:9em"></label></div>
        <p class="nota">Este é o capitão de verdade: é dele o diário do capitão. Quem só pega o leme de passagem você escolhe na Mesa, em Painel do mestre › Comando.</p>
        <label class="campo">Resumo do bando<textarea rows="2" data-chg="tp-campo" data-k="resumo" placeholder="Quem são, de onde vieram, o que querem.">${esc(t.resumo || '')}</textarea></label></details>` : '';
    return `<div class="trip-v">${cena}${editar}${!m && resumo ? `<section class="pap tb-res"><p class="pre">${esc(resumo)}</p></section>` : ''}${tpLembrancaHTML()}
      ${txts.length ? `<div class="trip-grade">${txts.map(([k, n, i, ph]) => `<section class="pap tb-tx ${String(t[k] || '').trim() ? '' : 'vazio'}"><h2>${ic(i, 32)} ${n}</h2>${m ? `<textarea rows="${k === 'sabem' ? 4 : 2}" data-chg="tp-campo" data-k="${k}" placeholder="${ph} Vazio: eles não veem este quadro.">${esc(t[k] || '')}</textarea>` : `<p class="pre">${esc(t[k])}</p>`}</section>`).join('')}</div>` : '<p class="nota">Aliados, inimigos e o que o mundo fala de vocês aparecem aqui conforme a história andar.</p>'}</div>`;
  }
};
if (window.__expor) Object.assign(window, { tpVida, tpLembrancas, tpGenteHTML });
