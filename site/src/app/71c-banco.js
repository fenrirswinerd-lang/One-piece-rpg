/* ═══════════ BANCO DO BANDO ═══════════
   Os jogadores depositam parte dos Berries da Carteira (Inventário) no cofre do bando. Do cofre saem as compras do navio e os gastos da tripulação.
   Sem mexer nas regras do Firebase:
   · o depósito e os pedidos de cada jogador ficam no documento dele (jogadores/{uid}.banco = { dep: [...], ped: [...] });
   · as saídas e entradas do mestre ficam em mesa/banco (só o mestre escreve): { base, mov: [{ id, v, txt, em, quem }], meta: { n, v } }.
   Saldo = base + movimentos do mestre + todos os depósitos. O jogador pede; o mestre aprova. */
const banco = () => Object.assign({ base: 0, mov: [], meta: null }, M.banco || {});
const bancoDeps = () => (M.jogadoresTodos || []).flatMap(j => (((j.banco || {}).dep) || []).map(d => ({ ...d, uid: j.uid, quem: nomeJ(j) })));
const bancoPeds = () => (M.jogadoresTodos || []).flatMap(j => (((j.banco || {}).ped) || []).map(p => ({ ...p, uid: j.uid, quem: nomeJ(j) }))).sort((a, b) => (a.em || 0) - (b.em || 0));
function bancoSaldo() { const b = banco(); return nvN(b.base) + (b.mov || []).reduce((a, x) => a + nvN(x.v), 0) + bancoDeps().reduce((a, d) => a + nvN(d.v), 0); }
/* movimento do mestre (entrada +, saída −). Guarda os 120 últimos; os mais velhos entram na base */
async function bancoMov(v, txt, quem) {
  if (!souMestre() || !v) return; const b = banco(); const mov = [{ id: novoId(), v: Math.round(v), txt: String(txt || '').slice(0, 90), em: Date.now(), quem: quem || 'Mestre' }, ...(b.mov || [])]; let base = nvN(b.base);
  while (mov.length > 120) base += nvN(mov.pop().v);
  M.banco = Object.assign({}, M.banco, { mov, base });   // já vale aqui, para duas compras seguidas não usarem o saldo velho
  try { await DB.gravar('mesa/banco', { mov, base, em: Date.now() }); } catch (e) { toast('Não deu para salvar no banco: ' + esc(e.code || e.message), { tipo: 'ruim' }); }
}
/* ───── vaquinha: uma meta com barra, e quem pôs quanto desde que ela começou ─────
   mesa/banco.meta = { n, v, em, ok }. As partes saem dos depósitos de cada um depois de "em"; o resto já estava no cofre. */
const vaquinha = () => { const m = banco().meta; return m && nvN(m.v) > 0 ? m : null; };
function vqPartes(meta) {
  const saldo = Math.max(0, bancoSaldo()), por = {}; bancoDeps().forEach(d => { if ((d.em || 0) >= (meta.em || 0)) por[d.uid] = (por[d.uid] || 0) + nvN(d.v); });
  let P = Object.keys(por).map(u => ({ j: (M.jogadoresTodos || []).find(x => x.uid === u), v: por[u] })).filter(x => x.j && x.v > 0); const tot = P.reduce((a, x) => a + x.v, 0), q = tot > saldo ? saldo / tot : 1;   /* se já gastaram parte, todo mundo encolhe por igual */
  P = P.map(x => ({ ...x, v: Math.round(x.v * q) })).sort((a, b) => b.v - a.v); return { saldo, P, resto: Math.max(0, saldo - P.reduce((a, x) => a + x.v, 0)) };
}
function vaquinhaHTML(curta) {
  const meta = vaquinha(); if (!meta) return ''; const { saldo, P, resto } = vqPartes(meta), tot = Math.max(meta.v, 1), falta = Math.max(0, meta.v - saldo), l = v => Math.min(100, 100 * v / Math.max(tot, saldo));
  return `<div class="vq ${falta ? '' : 'cheia'}"><p class="vq-t"><b>${esc(meta.n || 'Vaquinha')}</b><span>${falta ? `falta${falta === 1 ? '' : 'm'} <strong>${nvB(falta)}</strong> de ${nvB(meta.v)}` : `<strong>deu!</strong> ${nvB(meta.v)}`}</span></p>
    <div class="vq-b" role="img" aria-label="${Math.min(100, Math.round(100 * saldo / tot))}% da vaquinha">${resto ? `<i class="vq-r" style="width:${l(resto)}%" title="Já estava no cofre: ${nvB(resto)}"></i>` : ''}${P.map(x => `<i style="width:${l(x.v)}%;background-color:${plCor(x.j)}" title="${esc(nomeJ(x.j))}: ${nvB(x.v)}"></i>`).join('')}</div>
    ${curta ? '' : `<ul class="vq-l">${P.map(x => `<li style="--rc:${plCor(x.j)}">${plRostos([x.j])}<span><b>${esc(nomeJ(x.j))}</b>${nvB(x.v)}</span></li>`).join('')}${resto ? `<li class="vq-ja"><span class="pl-r">${ic('tesouro:bau', 32)}</span><span><b>Já no cofre</b>${nvB(resto)}</span></li>` : ''}${!P.length && !resto ? '<li class="nota">Ninguém pôs nada ainda. Quem começa?</li>' : ''}</ul>`}</div>`;
}
const vqComeca = (n, v) => DB.gravar('mesa/banco', { meta: { n: String(n).slice(0, 60), v: Math.max(0, Math.round(nvN(v))), em: Date.now(), ok: false } });
ACT['bc-vaquinha'] = el => { const o = nvOfertas(navio()).find(x => x.k === el.dataset.k); if (!o) return; const v = el.dataset.m === 'c' ? o.c : o.p, nome = o.n; if (!(v > 0)) return;
  if (souMestre()) return confirmar(`Abrir a vaquinha <b>${esc(nome)}</b>, de <b>${nvB(v)}</b>?${vaquinha() ? ` Ela troca a de agora (${esc(vaquinha().n)}). O dinheiro continua no cofre.` : ''}`, () => vqComeca(nome, v).then(() => toast('Vaquinha aberta. A barra aparece no Cofre para todo mundo.', { tipo: 'bom' })), { titulo: 'Vaquinha', ok: 'Abrir' });
  if (!temCarteira()) return; const meus = (((eu().banco || {}).ped) || []); if (meus.length >= 8) return toast('Você já tem 8 pedidos esperando o mestre.', { tipo: 'ruim' });
  gravarEu({ banco: { ped: [...meus, { id: novoId(), tipo: 'meta', nome: nome.slice(0, 80), v, em: Date.now() }] } }).then(() => toast('Ideia de vaquinha enviada para o mestre.', { tipo: 'bom' })); };
ACT['bc-vq-fim'] = () => souMestre() && DB.gravar('mesa/banco', { meta: { n: '', v: 0, ok: false } });
ACT['bc-vq-mostrar'] = () => { const m = vaquinha(); if (!souMestre() || !m) return; const { P, resto } = vqPartes(m); plGravar('fechou', { n: m.n, v: m.v, P: P.map(x => ({ u: x.j.uid, v: x.v })), r: resto }); };
/* a vaquinha fechou, na tela de todos: o baú enche e cada um aparece com o que pôs */
Object.assign(CENAS_RAPIDAS, { fechou: { ms: () => 8000, html(d) { const P = (d.P || []).map(x => ({ j: (M.jogadoresTodos || []).find(q => q.uid === x.u), v: x.v })).filter(x => x.j);
    return `<div class="fv"><div class="fv-raios"></div><div class="fv-chuva" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37 + 7) % 100}%;--d:${(.25 + (i * 53 % 100) / 38).toFixed(2)}s;--t:${(.75 + (i * 29 % 60) / 100).toFixed(2)}s">${ic(i % 5 ? 'tesouro:moeda' : 'tesouro:moedas', 32)}</i>`).join('')}</div>
      <div class="fv-bau">${ic('trip:tesouro', 192)}</div><div class="fv-tx"><p>A vaquinha fechou!</p><h2>${esc(d.n || 'Deu certo')}</h2><p class="fv-v">฿ ${fmt(d.v)}</p></div>
      <ul class="fv-q">${P.map((x, i) => `<li style="--i:${i}">${plRostos([x.j])}<b>${esc(nomeJ(x.j))}</b><span>${nvB(x.v)}</span></li>`).join('')}</ul></div>`; },
  pronto() { [0, .35, .8, 1.3, 1.9].forEach((t, i) => Sons.tocar('moeda', { atraso: t, folga: 0, v: 1 - i * .12 })); Sons.tocar('revela', { atraso: .5, folga: 0 }); } } });
const bancoData = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + hora(t);
const minhaCarteira = () => { const i = inv(), f = fichaDe(eu()); return i.beli ?? (f ? num(f.dinheiro) : 0) ?? 0; };
const temCarteira = () => !!eu().uid && (!souMestre() || !!Espiar.uid);

/* pedidos em aberto (aparece no Banco e no Navio) */
function bancoPedidosHTML(onde) {
  const P = bancoPeds(), m = souMestre(); if (!P.length) return '';
  return `<section class="painel-cat bc-peds"><h2>${ic('status:notas', 32)} Pedidos do bando <small>${P.length} esperando o mestre</small></h2><ul class="nv-l">${P.map(p => `<li><b>${esc(p.nome)}</b>
    <small>${p.tipo === 'navio' ? (p.m === 'c' ? 'construir' : 'comprar') : p.tipo === 'meta' ? 'abrir uma vaquinha' : 'gasto do bando'} · ${nvB(p.v)} · pedido de ${esc(p.quem)}</small>
    <span class="nv-bts">${m ? `<button class="bt bom fino" data-act="bc-aprovar" data-uid="${esc(p.uid)}" data-id="${esc(p.id)}">Aprovar</button><button class="bt fino" data-act="bc-recusar" data-uid="${esc(p.uid)}" data-id="${esc(p.id)}">Recusar</button>`
      : p.uid === alvoUid() ? `<button class="bt fino" data-act="bc-cancelar" data-id="${esc(p.id)}">Cancelar</button>` : ''}</span></li>`).join('')}</ul>
    ${m && onde === 'navio' ? '' : m ? '<p class="nota">Aprovar tira o valor do cofre. Se for peça do navio, ela já entra no navio (ou na fila de obras).</p>' : ''}</section>`;
}
const bancoTiraPed = (uid, id) => { const j = (M.jogadoresTodos || []).find(x => x.uid === uid); if (!j) return Promise.resolve(); return DB.gravar('jogadores/' + uid, { banco: { ped: (((j.banco || {}).ped) || []).filter(p => p.id !== id) } }); };
ACT['bc-aprovar'] = async el => { if (!souMestre()) return; const p = bancoPeds().find(x => x.uid === el.dataset.uid && x.id === el.dataset.id); if (!p) return;
  if (p.tipo === 'meta') { await vqComeca(p.nome, p.v); toast(`Vaquinha aberta: <b>${esc(p.nome)}</b>.`, { tipo: 'bom' }); return bancoTiraPed(p.uid, p.id); }
  if (p.tipo === 'navio') { const o = nvOfertas(navio()).find(x => x.k === p.k); if (!o) return toast('Essa peça não existe mais no estaleiro. Recuse o pedido.', { tipo: 'ruim' });
    if (o.blq) return toast(`Não dá para aprovar agora: ${esc(o.blq)}`, { tipo: 'ruim', tempo: 6000 });
    if (!(await nvFechar(o, p.m === 'c' ? 'c' : 'p', p.quem))) return;
  } else { if (bancoSaldo() < p.v) return toast(`O cofre tem ${nvB(bancoSaldo())}. Faltam ${nvB(p.v - bancoSaldo())}.`, { tipo: 'ruim' }); await bancoMov(-p.v, p.nome, p.quem); toast(`Gasto aprovado: ${esc(p.nome)}.`, { tipo: 'bom' }); Som.tocar('moeda'); }
  bancoTiraPed(p.uid, p.id); };
ACT['bc-recusar'] = el => { if (!souMestre()) return; bancoTiraPed(el.dataset.uid, el.dataset.id).then(() => toast('Pedido recusado.')); };
ACT['bc-cancelar'] = el => gravarEu({ banco: { ped: (((eu().banco || {}).ped) || []).filter(p => p.id !== el.dataset.id) } }).then(() => toast('Pedido cancelado.'));
/* jogador: depositar da carteira */
ACT['bc-pct'] = el => { const c = $('#bc-valor'); if (c) c.value = Math.floor(minhaCarteira() * (+el.dataset.p) / 100); };
ACT['bc-depositar'] = () => { if (!temCarteira()) return; const v = Math.round(nvN(($('#bc-valor') || {}).value)), atual = minhaCarteira();
  if (v <= 0) return toast('Escreva quanto quer depositar.');
  if (v > atual) return toast(`Sua carteira tem ${nvB(atual)}. Não dá para depositar ${nvB(v)}.`, { tipo: 'ruim' });
  confirmar(`Depositar <b>${nvB(v)}</b> no cofre do bando?<br>Sai da sua carteira e passa a ser do bando.`, () => { const i = inv(); i.beli = atual - v; i.log = [{ em: Date.now(), v: -v, txt: 'Depósito no cofre do bando' }, ...(i.log || [])].slice(0, 80);
    let dep = [...(((eu().banco || {}).dep) || []), { id: novoId(), v, em: Date.now() }];
    if (dep.length > 60) { const velhos = dep.slice(0, dep.length - 40); dep = [{ id: 'antigos', v: velhos.reduce((a, d) => a + nvN(d.v), 0), em: velhos[velhos.length - 1].em, txt: 'depósitos antigos' }, ...dep.slice(dep.length - 40)]; }
    gravarEu({ inv: limpo(i), banco: { dep } }).then(() => { toast(`${nvB(v)} no cofre do bando.`, { tipo: 'bom' }); Som.tocar('moeda'); }); }, { ok: 'Depositar' }); };
/* jogador: pedir um gasto do bando (contratar gente, comida, conserto…) */
ACT['bc-pedir'] = () => { if (!temCarteira()) return; const v = Math.round(nvN(($('#bc-p-valor') || {}).value)), txt = (($('#bc-p-motivo') || {}).value || '').trim(), meus = (((eu().banco || {}).ped) || []);
  if (v <= 0 || !txt) return toast('Escreva o valor e para que é.');
  if (meus.length >= 8) return toast('Você já tem 8 pedidos esperando o mestre.', { tipo: 'ruim' });
  gravarEu({ banco: { ped: [...meus, { id: novoId(), tipo: 'gasto', nome: txt.slice(0, 80), v, em: Date.now() }] } }).then(() => toast('Pedido enviado. O mestre aprova ou recusa.', { tipo: 'bom' })); };
/* mestre: entrada e saída à mão, meta */
ACT['bc-mov'] = el => { if (!souMestre()) return; const v = Math.round(nvN(($('#bc-m-valor') || {}).value)), txt = (($('#bc-m-motivo') || {}).value || '').trim(), s = +el.dataset.s;
  if (v <= 0) return toast('Escreva o valor.'); if (s < 0 && bancoSaldo() < v) return toast(`O cofre só tem ${nvB(bancoSaldo())}.`, { tipo: 'ruim' });
  bancoMov(s * v, txt || (s > 0 ? 'Entrada' : 'Saída')).then(() => { toast(`${s > 0 ? 'Entrou' : 'Saiu'} ${nvB(v)}.`, { tipo: s > 0 ? 'bom' : '' }); Som.tocar('moeda'); }); };
ACT['bc-meta'] = el => { if (!souMestre()) return; const a = banco().meta || {}, m = { n: a.n || '', v: nvN(a.v), em: a.em || Date.now(), ok: false }; if (el.dataset.k === 'v') { m.v = Math.max(0, Math.round(nvN(el.value))); if (!nvN(a.v)) m.em = Date.now(); } else m.n = el.value.trim().slice(0, 60); DB.gravar('mesa/banco', { meta: m }); };

VIEWS.banco = {
  titulo: 'Cofre do bando', icone: 'itensop:beli_moedas', chaves: ['banco', 'jogadores', 'navio', 'estado'], cena: 'cat_tesouro',
  ao(ch) { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#vista').contains(a)) return false; },
  render() {
    const b = banco(), m = souMestre(), saldo = bancoSaldo(), deps = bancoDeps(), meta = vaquinha(), n = navio(), desp = nvDespesa(n), atras = nvDespAtrasada(n);
    const porJog = {}; deps.forEach(d => { porJog[d.uid] = porJog[d.uid] || { quem: d.quem, v: 0 }; porJog[d.uid].v += nvN(d.v); });
    const hist = [...deps.map(d => ({ em: d.em, v: d.v, txt: d.txt ? `${d.quem}: ${d.txt}` : `Depósito de ${d.quem}` })), ...(b.mov || []).map(x => ({ em: x.em, v: x.v, txt: x.txt + (x.quem && x.quem !== 'Mestre' ? ` (pedido de ${x.quem})` : '') }))].sort((x, y) => (y.em || 0) - (x.em || 0)).slice(0, 40);
    const cart = temCarteira() ? minhaCarteira() : 0;
    return `<div class="banco-v"><h1>${ic('itensop:beli_moedas', 64)}Cofre do bando ${hbAjuda('Cofre do bando')}</h1>
      <section class="painel-cat bc-cofre">${ic('tesouro:bau', 128) || ic('itensop:beli_moedas', 128)}<div class="cresce"><p class="rot">No cofre</p><p class="bc-saldo">฿ ${fmt(saldo)}</p>
        ${vaquinhaHTML()}${m && meta ? `<div class="linha-bts">${saldo >= meta.v ? '<button class="bt ouro fino" data-act="bc-vq-mostrar">Mostrar na tela que fechou</button>' : ''}<button class="link" data-act="bc-vq-fim">encerrar a vaquinha</button></div>` : ''}
        <p class="nota">Daqui saem as peças do navio (Navio › Estaleiro) e os gastos do bando. ${m ? '' : 'Você deposita e pede; o mestre aprova a saída.'}</p></div></section>
      ${temCarteira() ? `<div class="nv-grade"><section class="painel-cat"><h2>${ic('itensop:beli_notas', 32)} Depositar</h2><p>Sua carteira: <b>${nvB(cart)}</b></p>
          <div class="linha-bts"><input id="bc-valor" type="number" min="0" step="1000" placeholder="Valor ฿" style="width:9em" data-enter="bc-depositar">${[10, 25, 50].map(p => `<button class="bt fino" data-act="bc-pct" data-p="${p}">${p}%</button>`).join('')}<button class="bt ouro" data-act="bc-depositar">Depositar</button></div>
          <p class="nota">Sai da Carteira do seu Inventário e fica anotado nos seus gastos.</p></section>
        <section class="painel-cat"><h2>${ic('status:notas', 32)} Pedir um gasto</h2>
          <div class="linha-bts"><input id="bc-p-valor" type="number" min="0" step="1000" placeholder="Valor ฿" style="width:9em"><input id="bc-p-motivo" class="cresce" placeholder="Para quê? (contratar um cozinheiro, comida, pólvora…)" maxlength="80"><button class="bt" data-act="bc-pedir">Pedir</button></div>
          <p class="nota">Peça do navio se pede na aba Navio, no Estaleiro.</p></section></div>` : ''}
      ${bancoPedidosHTML('banco')}
      ${m ? `<section class="painel-cat"><h2>${ic('modos:capitao', 32)} Mestre: entrada e saída</h2>
        <div class="linha-bts"><input id="bc-m-valor" type="number" min="0" step="1000" placeholder="Valor ฿" style="width:9em"><input id="bc-m-motivo" class="cresce" placeholder="Motivo (saque do navio mercante, contratação, suborno…)" maxlength="80">
          <button class="bt bom fino" data-act="bc-mov" data-s="1">Entrou</button><button class="bt ruim fino" data-act="bc-mov" data-s="-1">Saiu</button></div>
        <div class="linha-bts"><label class="campo-inline">Vaquinha para <input value="${esc((b.meta || {}).n || '')}" data-chg="bc-meta" data-k="n" placeholder="Ex.: casco de Carvalho" maxlength="60"></label>
          <label class="campo-inline">฿ <input type="number" min="0" value="${nvN((b.meta || {}).v) || ''}" data-chg="bc-meta" data-k="v" style="width:10em" placeholder="0"></label></div>
        <p class="nota">Os jogadores só veem esta aba depois que você liberar “Cofre do bando” (Painel do mestre › Comando). A vaquinha aparece como barra para todos, com quem já pôs quanto. No Estaleiro, cada peça tem “fazer vaquinha”.</p></section>` : ''}
      ${desp ? `<p class="est-efe ${atras ? '' : 'calmo'}"><b>Despesas dos cômodos:</b> ${nvB(desp)} por semana. ${atras ? `Atrasado desde o dia ${n.desp.ate}.` : n.desp && n.desp.ate ? `Pago até o dia ${n.desp.ate}.` : ''} <button class="link" data-rota="navio">Ver no Navio</button></p>` : ''}
      <div class="nv-grade"><section class="painel-cat"><h2>${ic('mesa:tripulacao', 32)} Quem já depositou</h2>
          ${Object.keys(porJog).length ? `<ul class="nv-l">${Object.values(porJog).sort((x, y) => y.v - x.v).map(x => `<li><b>${esc(x.quem)}</b><span class="nv-bts">${nvB(x.v)}</span></li>`).join('')}</ul>` : '<p class="nota">Ninguém depositou ainda.</p>'}</section>
        <section class="painel-cat"><h2>${ic('modos:anotar', 32)} Entradas e saídas</h2>
          ${hist.length ? `<ol class="inv-log bc-hist">${hist.map(l => `<li><span class="${l.v < 0 ? 'ruim' : 'bom'}">${l.v < 0 ? '−' : '+'}฿ ${fmt(Math.abs(l.v))}</span> ${esc(l.txt)} <small>${bancoData(l.em)}</small></li>`).join('')}</ol>` : '<p class="nota">O cofre está vazio e sem história.</p>'}</section></div>
    </div>`;
  }
};
/* a aba entra no menu: trancada para os jogadores até o mestre liberar; para o mestre fica junto de Tripulação e Navio */
TRANCAVEIS.banco = 'Cofre do bando';
OCULTAS.push('banco');
(() => { const jog = NAV.jogador[0][1]; if (!jog.includes('banco')) jog.splice(jog.indexOf('navio') + 1, 0, 'banco'); })();
(() => { const abrir = Mesa.abrir; Mesa.abrir = function () { const r = abrir.apply(this, arguments); this.ouvir('mesa/banco', 'banco'); return r; }; })();
/* o mestre é avisado quando chega pedido novo; todo mundo ouve a moeda quando alguém põe dinheiro; a vaquinha que fecha avisa uma vez */
const BancoVisto = { ids: null, dep: null };
Mesa.on(ch => { if (!Mesa.aberta || (ch !== 'jogadores' && ch !== 'banco')) return; const D = bancoDeps();
  if (BancoVisto.dep) D.filter(d => !BancoVisto.dep.has(d.id) && d.uid !== Eu.uid && Date.now() - (d.em || 0) < 60000 && (souMestre() || liberado('banco'))).forEach(d => { Sons.tocar('moeda'); toast(`${ic('tesouro:moedas', 32)} <b>${esc(d.quem)}</b> pôs ${nvB(d.v)} no cofre.`, { tempo: 5000 }); });
  BancoVisto.dep = new Set(D.map(d => d.id)); if (!souMestre()) return;
  const P = bancoPeds(); if (BancoVisto.ids) P.filter(p => !BancoVisto.ids.has(p.id)).forEach(p => toast(`${ic('itensop:beli_moedas', 32)} <b>${esc(p.quem)}</b> pediu: ${esc(p.nome)} (${nvB(p.v)}). Veja em Cofre do bando.`, { tempo: 7000 }));
  BancoVisto.ids = new Set(P.map(p => p.id));
  const v = vaquinha(); if (v && !v.ok && bancoSaldo() >= v.v) { M.banco = { ...M.banco, meta: { ...v, ok: true } }; DB.gravar('mesa/banco', { meta: { ok: true } }); toast(`${ic('trip:tesouro', 32)} A vaquinha <b>${esc(v.n || '')}</b> fechou! <button class="bt fino ouro" data-act="bc-vq-mostrar">Mostrar na tela</button>`, { tipo: 'bom', tempo: 14000 }); } });
if (window.__expor) Object.assign(window, { bancoSaldo, bancoMov, banco, vaquinha, vqPartes, vqComeca });
