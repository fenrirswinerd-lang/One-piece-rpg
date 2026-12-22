/* ═══════════ QUEM FAZ O QUÊ A BORDO · QUE BANDO É ESSE? · O CAPITÃO ═══════════
   Homebrew "Navios e Profissões" (pedido do Fenrir, 22/12). A regra das funções é do livro (LJ p. 298–300); o jeito do bando é nosso.
   · trip.jeito = 'nos' (só os protagonistas) | 'cheio' (tem marujo morando no navio). Quem escolhe são os jogadores (votação) e o mestre confirma.
   · jogadores/uid.bordo = ['nav', 'vig'] → o que a pessoa cuida. O jogador muda o dele; o mestre muda o de qualquer um.
   · trip.npcs = NPC importante que mora no navio: conta como gente com nome.
   · trip.imediato = uid. jogadores/uid.capi = { peso, ordem } (ou trip.capi, se o capitão for NPC): usos do Peso do Mundo e da Ordem do Capitão. */
const QF_P = { nav: ['Leme e velas', 'navios:timao', 'O navio anda e vira.'], limp: ['Limpeza', 'rostos_pir2:esfregao', 'O criado-de-bordo: esfregão, corda e balde.'], vig: ['Vigia', 'mar:luneta', 'A sentinela lá em cima, dia e noite.'], art: ['Canhões', 'navios:canhao', 'Um artilheiro por canhão.'], polv: ['Pólvora', 'navios:barril', 'O rapaz da pólvora, para o canhão atirar de novo no turno seguinte.'], coz: ['Cozinha', 'itens:panela', 'Um cozinheiro alimenta 50. Cada ajudante, mais 25.'] };
const QF_J = { nos: ['Só nós', 'Cada um cuida de mais de uma coisa. Sem marujo, moral nem abordagem automática.', 'Parece com os Chapéus de Palha'], cheio: ['Bando cheio', 'Tem marujo para completar, e um deles pode virar alguém importante.', 'Parece com os Piratas do Barba Branca'] };
const QF_PROF = [[/carpinteir/i, 'constrói e conserta o navio. Feito por ele: +12 nós e +3 na CR'], [/engenheir/i, 'fortificação, motor, canhão e cômodo especial'], [/navegador/i, 'escolhe a rota e foge de clima e encontro ruim'], [/timoneir/i, 'até 6 Ações de Manobra, e dados que tiram dano do navio'], [/cozinheir/i, 'alimenta 50 pessoas. Precisa do cômodo Cozinha'], [/m[ée]dic/i, 'com a Enfermaria, +5 nos tratamentos'], [/m[úu]sic/i, ''], [/ferreir/i, '']];
const qfJeito = () => (M.trip || {}).jeito || '';
const qfSoNos = () => qfJeito() === 'nos';
const qfProfNav = p => { const x = QF_PROF.find(([r]) => r.test(p || '')); return x ? x[1] : ''; };
const qfPode = uid_ => souMestre() || uid_ === Eu.uid;
const qfRosto = p => `<span class="pl-r" title="${esc(p.nome)}">${fotoCartaz(p.foto, p.nome)}</span>`;
const qfTem = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '';

function qfJeitoHTML() {
  const m = souMestre(), j = qfJeito();
  if (!m) return '';   // para o jogador isto fica no fim: em cima, “Bando cheio” parecia dizer que não falta ninguém
  return `<div class="qf-jeito"><h3>Que bando é esse? ${hbAjuda('Só nós ou bando cheio')}</h3><div class="qf-js">${Object.entries(QF_J).map(([k, [n, d, p]]) => `<button class="${j === k ? 'on' : ''}" data-act="qf-jeito" data-k="${k}" aria-pressed="${j === k}"><b>${n}</b><span>${d}</span><small>${p}</small></button>`).join('')}</div>
    <div class="linha-bts"><button class="bt fino" data-act="qf-perguntar">${ic('trip:rumores', 20)} Perguntar pro bando na tela</button>${j ? '<small class="nota">Dá para mudar quando quiser. O que some fica guardado.</small>' : ''}</div></div>`;
}
/* um posto: o que falta vem escrito antes dos números */
function qfPostoHTML(x, m, so) {
  const [n, i, d] = QF_P[x.k], dMin = Math.max(0, x.min - x.tem), dNec = Math.max(0, x.nec - x.tem), F = x.prot, nomes = mjRostos().filter(r => r.of === x.k).concat(mjRostos().filter(r => r.of !== x.k)).map(r => r.nome);
  const st = dMin ? `falta${dMin > 1 ? 'm' : ''} ${dMin}` : dNec ? (x.tem ? 'no mínimo' : 'dá para ir sem ninguém') : x.folga ? `coberto, com ${x.folga} de folga` : 'coberto';
  return `<li class="qf-p qf-${x.est}"><details><summary><span class="qf-ic">${ic(i, 32)}</span><span class="qf-n"><b>${n}</b><small>${st}</small></span><span class="qf-g">${F.map(qfRosto).join('')}${!so && x.mar ? `<span class="qf-m">${x.mar} marujo${x.mar > 1 ? 's' : ''}</span>` : ''}${!F.length && !(x.mar && !so) ? '<span class="qf-vz">ninguém</span>' : ''}</span></summary>
    <div class="qf-det"><p>${d}</p><p class="qf-nums">Tem <b>${x.tem}</b> · mínimo <b>${x.min}</b> · completo <b>${x.nec}</b></p>${x.est === 'sem' && x.sem ? `<p class="qf-cons">${x.sem}</p>` : x.est === 'min' && x.mn ? `<p class="qf-cons">${x.mn}</p>` : ''}
      ${!so && m ? `<div class="linha-bts"><label class="campo-inline">Marujos <input type="number" min="0" value="${x.mar}" data-chg="tp-efe" data-k="${x.k}" style="width:4.6em"></label>${!F.length && x.mar ? `<label class="campo-inline">Quem responde <input data-chg="tp-resp" data-k="${x.k}" value="${esc(x.resp)}" maxlength="40" list="qf-l-${x.k}" placeholder="nome de um marujo"><datalist id="qf-l-${x.k}">${nomes.map(q => `<option value="${esc(q)}">`).join('')}</datalist></label>` : ''}</div>` : !so && x.resp && !F.length ? `<p>Responde: <b>${esc(x.resp)}</b></p>` : ''}</div></details></li>`;
}
function qfGenteHTML(p, m) {
  const nf = p.fun.length, pode = p.npc ? m : qfPode(p.uid), av = nf >= 3 ? (p.prof ? `Com 3 trabalhos, não usa a profissão de ${p.prof} nesta viagem.` : 'Com 3 trabalhos, não sobra tempo para mais nada.') : nf === 2 ? 'Com 2 trabalhos, não treina nesta viagem.' : '', q = qfProfNav(p.prof);
  return `<li class="qf-q ${p.uid === Eu.uid ? 'eu' : ''}">${qfRosto(p)}<div class="qf-qn"><b>${esc(p.nome)}</b>${p.prof ? `<small>${esc(p.prof)}${q ? `: ${q}` : ''}</small>` : p.npc ? '<small>mora no navio</small>' : ''}</div>
    <div class="qf-cs">${NV_FUN.map(([k]) => `<button class="chip ${p.fun.includes(k) ? 'on' : ''}" ${pode ? `data-act="qf-fun" data-u="${esc(p.uid)}" data-k="${k}" aria-pressed="${p.fun.includes(k)}"` : 'disabled'}>${QF_P[k][0]}</button>`).join('')}</div>
    ${av ? `<p class="qf-av">${av}</p>` : ''}${pode && p.manual ? `<button class="link" data-act="qf-auto" data-u="${esc(p.uid)}">voltar ao da profissão</button>` : ''}${p.npc && m ? `<button class="link" data-act="qf-npc-tirar" data-id="${esc(p.uid.slice(4))}">tirar do navio</button>` : ''}</li>`;
}
function qfHTML() {
  const m = souMestre(), E = nvEfetivo(), so = qfSoNos(), jeito = qfJeitoHTML(), cab = `<h2>${ic('mesa:tripulacao', 32)} Quem faz o quê a bordo ${hbAjuda('Quem faz o quê a bordo')}</h2>`;
  if (!E) return m ? `<section class="pap qf" id="qf">${cab}${jeito}<p class="nota">Escolha um dos dois para o site conferir quem cobre cada trabalho, pelo tamanho do navio (LJ p. 300).</p></section>` : '';
  const ord = { sem: 0, min: 1, ok: 2 }, L = E.L.filter(x => x.nec > 0 || x.tem > 0).map((x, i) => [x, i]).sort((a, b) => ord[a[0].est] - ord[b[0].est] || a[1] - b[1]).map(x => x[0]), sem_ = L.filter(x => x.est === 'sem'), min = L.filter(x => x.est === 'min'), nm = X => qfTem(X.map(x => `<b>${QF_P[x.k][0].toLowerCase()}</b>`));
  const frase = sem_.length ? `Falta gente em ${nm(sem_)}.${so ? ' Quem cobre?' : ''}` : min.length ? `Dá para zarpar no aperto: ${nm(min)} no mínimo.` : 'Tudo coberto. Pode zarpar.';
  return `<section class="pap qf" id="qf">${cab}${jeito}
    <div class="qf-frase ${sem_.length ? 'sem' : min.length ? 'min' : 'ok'}"><p>${frase}</p>${m ? `<span class="linha-bts">${!so && (sem_.length || min.length) ? '<button class="bt fino ouro" data-act="tp-completar">Completar com marujos</button>' : ''}<button class="bt fino" data-act="qf-zarpar">Zarpar: mostrar na tela</button></span>` : ''}</div>
    ${sem_.length || min.length ? '<p class="nota">Com pouca gente, o que ninguém disse que ia fazer fica por fazer (LJ p. 299). Combinem antes de sair.</p>' : ''}
    <ul class="qf-ps">${L.map(x => qfPostoHTML(x, m, so)).join('')}</ul>
    ${E.semCozinha ? `<p class="qf-cons"><b>O navio não tem Cozinha:</b> sem o cômodo, não dá para preparar comida (LJ p. 312). <button class="link" data-act="qf-estaleiro">Ver no Estaleiro</button></p>` : ''}
    <h3>Cada um escolhe o seu <small>até 3 trabalhos por pessoa</small> ${hbAjuda('O que a sua profissão faz no navio')}</h3>
    <ul class="qf-qs">${E.P.map(p => qfGenteHTML(p, m)).join('') || '<li class="nota">Nenhum jogador na mesa ainda.</li>'}</ul>
    ${m ? `<div class="linha-bts"><button class="bt fino" data-act="qf-npc">+ NPC que mora no navio</button>${so ? '' : `<label class="campo-inline">Gente a bordo <input type="number" min="0" value="${E.tot}" data-chg="tp-efe" data-k="tot" style="width:5em"></label><small class="nota">cabem ${E.lot}${E.cheio ? ', <b class="ruim">passou da lotação</b>' : ''} · navio ${esc(navio().tamanho)}</small>`}</div>` : `${so ? '' : `<p class="nota">A bordo: ${E.tot} de ${E.lot} que cabem.</p>`}${qfJeito() ? `<p class="qf-jj">Jeito deste navio: <b>${QF_J[qfJeito()][0].toLowerCase()}</b>. ${QF_J[qfJeito()][1]}</p>` : ''}`}
    ${cpHTML()}</section>`;
}
ACT['qf-estaleiro'] = () => { VIEWS.navio.aba = 'estaleiro'; App.ir('navio'); };
ACT['qf-jeito'] = el => { if (!souMestre()) return; const k = el.dataset.k; DB.gravar('mesa/tripulacao', { jeito: qfJeito() === k ? APAGAR : k }).then(() => { if (qfJeito() !== k) toast(`O bando agora é: <b>${QF_J[k][0]}</b>.`, { tipo: 'bom' }); }); };
ACT['qf-perguntar'] = () => { if (!souMestre()) return; Palco.espiar = false; plGravar('voto', { perg: 'Quem mora neste navio?', ops: ['Só nós', 'Bando cheio'], uso: 'jeito', det: [QF_J.nos[1], QF_J.cheio[1]] }); };
ACT['qf-vale'] = el => { if (!souMestre()) return; DB.gravar('mesa/tripulacao', { jeito: el.dataset.k }).then(() => toast(`Valeu: <b>${QF_J[el.dataset.k][0]}</b>.`, { tipo: 'bom' })); plFim(); };
/* mudar o trabalho de alguém: avisa antes do segundo e do terceiro */
const qfGrava = (uid_, L) => { if (uid_.startsWith('npc:')) return DB.gravar('mesa/tripulacao', { npcs: nvNpcs().map(x => x.id === uid_.slice(4) ? { ...x, fun: L } : x) }); return DB.gravar('jogadores/' + uid_, { bordo: L }); };
ACT['qf-fun'] = el => { const u = el.dataset.u, k = el.dataset.k, p = nvProts().find(x => x.uid === u); if (!p || !(p.npc ? souMestre() : qfPode(u))) return; let L = p.fun.slice(); const falha = e => toast('Não deu para salvar: ' + esc(e.code || e.message), { tipo: 'ruim' });
  if (L.includes(k)) return qfGrava(u, L.filter(x => x !== k)).catch(falha); if (L.length >= 3) return toast(`<b>${esc(p.nome)}</b> já cuida de 3 coisas. O livro não deixa mais (LJ p. 299).`, { tipo: 'ruim' }); L.push(k); const faz = () => qfGrava(u, L).catch(falha), quem = u === Eu.uid ? 'você' : esc(p.nome);
  if (L.length === 3) { const coz = /cozinheir/i.test(p.prof); return confirmar(p.prof ? `Com 3 trabalhos, <b>${quem}</b> não usa a profissão de <b>${esc(p.prof)}</b> nesta viagem.${coz ? ' Quem assume a comida?' : ''} (LJ p. 299)` : `Com 3 trabalhos, não sobra tempo para mais nada. (LJ p. 299)`, faz, { titulo: `${QF_P[k][0]} também?`, ok: 'Assumir mesmo assim' }); }
  if (L.length === 2) return confirmar(`Com 2 trabalhos, <b>${quem}</b> não treina durante a viagem. (LJ p. 299)`, faz, { titulo: `${QF_P[k][0]} também?`, ok: 'Assumir' }); faz(); };
ACT['qf-auto'] = el => { const u = el.dataset.u; if (!qfPode(u)) return; DB.gravar('jogadores/' + u, { bordo: APAGAR }); if (souMestre() && ((M.trip || {}).funJ || {})[u]) DB.gravar('mesa/tripulacao', { funJ: { [u]: APAGAR } }); };
ACT['qf-npc'] = () => { if (!souMestre()) return; MoUI.ret = null; MoUI.uid = ''; Modal.abrir(`<h2>${ic('mesa:npc', 32)} NPC que mora no navio</h2><p class="nota">Alguém com nome, que trabalha como os protagonistas. Continua sendo você quem dá voz a ele.</p><div class="mo-f"><div class="mo-l">${moQuemHTML()}<label>Nome <input id="mo-t" maxlength="40"></label><label>Profissão (opcional) <input id="mo-linha" maxlength="40"></label></div>${moRetHTML()}</div><div class="modal-bts"><button class="bt bom" data-act="qf-npc-ok">Pôr no navio</button></div>`, { classe: 'larga', titulo: 'NPC no navio' }); };
ACT['qf-npc-ok'] = () => { const nome = ($('#mo-t').value || '').trim(), prof = ($('#mo-linha').value || '').trim(); if (!nome) return toast('Escreva o nome.'); Modal.fechar(); DB.gravar('mesa/tripulacao', { npcs: [...nvNpcs(), { id: novoId(), nome, prof, ret: MoUI.ret || 'mesa:npc', fun: [] }].slice(0, 12) }).then(() => toast(`<b>${esc(nome)}</b> mora no navio agora.`, { tipo: 'bom' })); };
ACT['qf-npc-tirar'] = el => souMestre() && DB.gravar('mesa/tripulacao', { npcs: nvNpcs().filter(x => x.id !== el.dataset.id) });

/* ───── o capitão: as duas coisas que todo mundo esquece (LJ p. 298) ───── */
const cpUso = c => Object.assign({ peso: 3, ordem: 0 }, (c && c.tipo === 'jogador' ? (c.j || {}).capi : (M.trip || {}).capi) || {});
const cpGrava = (c, p) => c.tipo === 'jogador' ? DB.gravar('jogadores/' + c.uid, { capi: p }) : DB.gravar('mesa/tripulacao', { capi: p });
const cpMeu = c => c && (souMestre() || (c.tipo === 'jogador' && c.uid === Eu.uid));
const cpImediato = () => { const u = (M.trip || {}).imediato; return u ? nvProts().find(p => p.uid === u) || null : null; };
function cpHTML() {
  const c = capitaoOficial(), m = souMestre(); if (!c) return m ? '<p class="nota">O bando ainda não tem capitão. Quando tiver (Arrumar o bando), aparecem aqui o Peso do Mundo e a Ordem do Capitão.</p>' : '';
  const u = cpUso(c), meu = cpMeu(c), im = cpImediato(), P = nvProts().filter(p => !(c.tipo === 'jogador' && p.uid === c.uid));
  return `<div class="cp"><h3>${ic('modos:capitao', 32)} Capitão ${esc(c.nome)}</h3>
    <div class="cp-l"><div><b>Peso do Mundo</b> <span class="cp-us" role="img" aria-label="${u.peso} de 3 usos">${[1, 2, 3].map(i => `<i class="${i <= u.peso ? 'on' : ''}"></i>`).join('')}</span><p>Repete um ataque, teste ou salvaguarda que falhou e fica com o segundo resultado. Volta no descanso longo.</p>${meu ? `<button class="bt fino" data-act="cp-peso" ${u.peso ? '' : 'disabled'}>Usar</button>` : ''}</div>
    <div><b>Ordem do Capitão</b> <span class="cp-st">${u.ordem > 0 ? `volta em ${u.ordem} descanso${u.ordem > 1 ? 's' : ''} longo${u.ordem > 1 ? 's' : ''}` : 'pronta'}</span><p>Quem ouve tem vantagem por 1 minuto em tudo que for cumprir a ordem.</p>${meu && !(u.ordem > 0) ? `<div class="linha-bts"><input id="cp-ordem" class="cresce" maxlength="44" placeholder="Protejam o navio!" data-enter="cp-ordem"><button class="bt fino ouro" data-act="cp-ordem">Dar a ordem</button></div>` : ''}</div></div>
    ${m ? `<div class="linha-bts"><label class="campo-inline">Imediato <select data-chg="cp-imediato"><option value="">Ninguém ainda</option>${P.map(p => `<option value="${esc(p.uid)}" ${im && im.uid === p.uid ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label><button class="link" data-act="cp-zerar">devolver os usos</button></div>` : ''}${im ? `<p class="nota"><b>${esc(im.nome)}</b> é o imediato: se o capitão estiver fora, usa o Peso do Mundo uma vez por descanso longo.</p>` : ''}</div>`;
}
ACT['cp-peso'] = () => { const c = capitaoOficial(); if (!cpMeu(c)) return; const u = cpUso(c); if (u.peso < 1) return; confirmar('Usar o <b>Peso do Mundo</b>? Repita a jogada que falhou e fique com o segundo resultado.', () => { cpGrava(c, { peso: u.peso - 1, ordem: u.ordem }); cpMostrar(c, 'Peso do Mundo', 'repete a jogada'); }, { titulo: 'Peso do Mundo', ok: 'Usar' }); };
ACT['cp-ordem'] = () => { const c = capitaoOficial(); if (!cpMeu(c)) return; const u = cpUso(c), i = $('#cp-ordem'), t = ((i || {}).value || '').trim(); if (u.ordem > 0) return; if (!t) return toast('Escreva a ordem.'); if (i) { i.value = ''; i.blur(); } const d = rolar('1d8').total; cpGrava(c, { peso: u.peso, ordem: d }); cpMostrar(c, t, 'ordem do capitão: vantagem por 1 minuto para cumprir'); toast(`Ordem dada. Dá para dar outra depois de <b>${d}</b> descanso${d > 1 ? 's' : ''} longo${d > 1 ? 's' : ''} (rolei 1d8).`, { tempo: 6000 }); };
/* a ordem do capitão corta a tela como um golpe, mas em dourado e com o lembrete da regra */
const cpMostrar = (c, t, sub) => { const g = { n: novoId(), em: Date.now(), t: t.slice(0, 44), m: 'luz', c: '#ffcf4a', sub }; return c.tipo === 'jogador' && !souMestre() ? gravarEu({ golpe: g }) : c.tipo === 'jogador' ? DB.gravar('jogadores/' + c.uid, { golpe: g }) : gravarEstado({ golpe: { ...g, nome: c.nome, retj: JSON.stringify(c.retrato || 'retratos:capitao') } }); };
ACT['cp-zerar'] = () => { const c = capitaoOficial(); if (souMestre() && c) cpGrava(c, { peso: 3, ordem: 0 }); };
ACT['cp-imediato'] = el => souMestre() && DB.gravar('mesa/tripulacao', { imediato: el.value || APAGAR });
const cpDescanso = () => { const c = capitaoOficial(); if (!souMestre() || !c) return; const u = cpUso(c); if (u.peso < 3 || u.ordem > 0) cpGrava(c, { peso: 3, ordem: Math.max(0, u.ordem - 1) }); };

/* ───── Zarpar: cada posto e quem está nele, na tela de todos ───── */
ACT['qf-zarpar'] = () => { if (!souMestre()) return; const E = nvEfetivo(); if (!E) return; const so = qfSoNos(); plGravar('zarpar', { nome: navio().nome === 'Navio sem nome' ? '' : navio().nome, L: E.L.filter(x => x.nec > 0 || x.tem > 0).map(x => ({ k: x.k, q: x.prot.map(p => p.uid), m: so ? 0 : x.mar, f: x.est === 'sem' ? 1 : 0 })) }); };
Object.assign(CENAS_RAPIDAS, { zarpar: { ms: () => 9000, html(d) { const P = nvProts(), nosso = plaDeck() !== 't_conves'; return `<div class="zp ${nosso ? 'nosso' : ''}"><div class="zp-ceu c-${Relogio.cena()}"></div>${nosso ? `<div class="zp-navio"><img src="${img('navio_popa')}" alt=""></div><div class="zp-mar"></div>` : ''}<h2>${d.nome ? esc(d.nome) : 'Zarpar'}</h2><ul>${(d.L || []).map((x, i) => { const [n, ic_] = QF_P[x.k] || ['', 'mesa:d20'], g = x.q.map(u => P.find(p => p.uid === u)).filter(Boolean); return `<li style="--i:${i}" class="${x.f ? 'falta' : ''}">${ic(ic_, 64)}<b>${n}</b><span class="zp-g">${g.map(qfRosto).join('')}${g.length === 1 && !x.m ? `<em>${esc(String(g[0].nome).split(' ')[0])}</em>` : ''}${x.m ? `<em>${x.m} marujo${x.m > 1 ? 's' : ''}</em>` : ''}${!g.length && !x.m ? '<em>ninguém</em>' : ''}</span></li>`; }).join('')}</ul></div>`; },
  pronto() { Sons.tocar('vela'); Sons.tocar('sino', { atraso: .5, folga: 0 }); Sons.tocar('agua', { atraso: 1.1, v: .6 }); } } });
if (window.__expor) Object.assign(window, { capitaoOficial, qfHTML, qfJeito, cpUso, cpDescanso, nvNpcs });
