/* ═══════════ PEDIR TESTE: o mestre pede, cada jogador rola com a própria ficha num clique ═══════════
   Regras do livro (LJ 2.1):
   · Teste de Atributo (p. 259): d20 + modificador do atributo (+ perícia).
   · Teste Passivo (p. 260): 10 + os modificadores; vantagem +5, desvantagem −5. O mestre vê a passiva de cada um sem pedir nada.
   · Testes em Grupo (p. 261): todos rolam; se pelo menos metade passar, o grupo passa.
   Estado (mesa/estado): pedido {n, em, on, k ('per'|'salv'|'attr'|'ini'), nome, attr, cd, cdVer, grupo, secreto, quemj}.
   Resposta de cada jogador: jogadores/{uid}.pedido {n, total, nat, dados, bonus, modo, mao, em} (só o próprio jogador grava). */

const PT_ATTRS = [['FOR', 'Força'], ['DES', 'Destreza'], ['CON', 'Constituição'], ['SAB', 'Sabedoria'], ['PRE', 'Presença'], ['VON', 'Vontade']];
const ptOpcoes = () => [
  ['Perícias', Object.keys(PER_ATTR).sort((a, b) => a.localeCompare(b, 'pt')).map(n => ['per:' + n, `${n} (${PER_ATTR[n]})`])],
  ['Salvaguardas', PT_ATTRS.map(([a, n]) => ['salv:' + a, `Salvaguarda de ${n}`])],
  ['Atributo puro', PT_ATTRS.map(([a, n]) => ['attr:' + a, `Teste de ${n}`])],
  ['Combate', [['ini:DES', 'Iniciativa']]]
];
/* bônus do jogador para o teste, pela ficha (o mesmo que os botões de "Rolar pela ficha" usam) */
function ptBonus(j, p) {
  const f = fichaDe(j); if (!f) return null;
  if (p.k === 'per') { const x = (f.pericias || []).find(q => q.n === p.nome); return x ? num(x.v) || 0 : attrMod(f, PER_ATTR[p.nome] || p.attr); }
  if (p.k === 'salv') { const a = (f.attrs || []).find(q => q.n === p.attr); return a ? num(a.salv ?? a.m) || 0 : 0; }
  if (p.k === 'ini') return num(f.desMod ?? attrMod(f, 'DES')) || 0;
  return attrMod(f, p.attr);
}
const ptQuem = p => { try { return JSON.parse(p.quemj || '[]'); } catch (e) { return []; } };
const ptPraMim = p => { const q = ptQuem(p); return !q.length || q.includes(Eu.uid); };
const ptRotulo = p => p.k === 'per' ? `${p.nome} (${p.attr})` : p.k === 'salv' ? `Salvaguarda de ${(PT_ATTRS.find(a => a[0] === p.attr) || [, p.attr])[1]}` : p.k === 'ini' ? 'Iniciativa' : `Teste de ${(PT_ATTRS.find(a => a[0] === p.attr) || [, p.attr])[1]}`;

/* ───── o cartão do jogador ───── */
const Pedido = {
  ver() {
    const p = (M.estado || {}).pedido, el = document.getElementById('pedido-j');
    if (souMestre() || !p || !p.on || !ptPraMim(p) || !Mesa.aberta) { if (el) el.remove(); return; }
    const meu = (eu().pedido || {}), feito = meu.n === p.n;
    const c = el || Object.assign(document.createElement('div'), { id: 'pedido-j', className: 'pedido-j' });
    if (!el) document.body.appendChild(c);
    const chave = p.n + (feito ? ':' + meu.total : ''); if (c.dataset.k === chave) return; c.dataset.k = chave;
    const b = ptBonus(eu(), p), bTxt = b == null ? '' : sg(b);
    c.innerHTML = `<div class="pedido-c ${feito ? 'feito' : ''}" role="alertdialog" aria-label="O mestre pede um teste">
      ${MANIFEST.anims.dado2 ? anim('dado2', 1) : ic('mesa:d20', 64)}
      <div class="pedido-corpo"><p class="pedido-tit">O mestre pede: <b>${esc(ptRotulo(p))}</b>${p.cd && p.cdVer ? ` <span class="pedido-cd">CD ${p.cd}</span>` : ''}</p>
      ${feito ? `<p class="pedido-ok">Enviado: <b>${meu.total}</b>${p.secreto ? ' (fora do registro de dados)' : ''}</p>`
        : `<div class="pedido-bts"><button class="bt bom grande" data-act="pt-rolar">Rolar d20${bTxt}</button>
          <span class="pedido-mao"><input id="pt-mao" inputmode="numeric" maxlength="3" placeholder="—" aria-label="Rolei na mão: total"><button class="bt fino" data-act="pt-mao">Rolei na mão</button></span></div>
          <p class="nota">${b == null ? 'Sem ficha ligada: o site rola só o d20. ' : 'O bônus vem da sua ficha. '}${p.secreto ? 'O resultado não aparece no registro de dados da mesa.' : 'Todo mundo vê a rolagem.'}</p>`}</div>
      ${feito ? '' : '<button class="pedido-x" data-act="pt-fechar" aria-label="Esconder">×</button>'}</div>`;
    if (feito) setTimeout(() => { const x = document.getElementById('pedido-j'); if (x && x.dataset.k === chave) x.remove(); }, 4000);
  },
  async responder(total, extra = {}) {
    const p = (M.estado || {}).pedido; if (!p || !p.on) return;
    const reg = { n: p.n, total, em: Date.now(), ...extra };
    try { await gravarEu({ pedido: { nat: APAGAR, dados: APAGAR, modo: APAGAR, mao: APAGAR, bonus: APAGAR, ...reg } }); } catch (e) { return; }
    if (!p.secreto) await publicarRolagem({ expr: extra.mao ? 'na mão' : `d20${extra.bonus ? sg(extra.bonus).replace('−', '-') : ''}`, rot: `${ptRotulo(p)} · pedido do mestre`, total, dados: extra.dados || [], nat: extra.nat ?? null, modo: extra.modo || '', bonus: extra.bonus || 0, tipo: 'pedido', motivo: extra.motivo || '' });
    else { Som.tocar('dado'); toast(`Seu resultado foi para o mestre: <b>${total}</b>`, { tipo: 'bom' }); }
  }
};
ACT['pt-rolar'] = () => {
  const p = (M.estado || {}).pedido; if (!p) return;
  let bonus = ptBonus(eu(), p) || 0, modo = '', motivo = '';
  if ((eu().estilo || Eu.estilo) === 'engrenagem') { const aj = ajusteAuto(p.k === 'ini' || p.k === 'attr' ? 'teste' : p.k, p.attr, p.nome); modo = aj.modo; bonus += aj.pen; motivo = aj.motivo; }
  const r = d20(bonus, modo);
  Pedido.responder(r.total, { nat: r.nat, dados: r.rolagens, bonus, modo: r.modo || '', motivo });
};
ACT['pt-mao'] = () => { const v = parseInt((($('#pt-mao') || {}).value || '').trim(), 10); if (!isFinite(v)) return toast('Escreva o total que você tirou.'); Pedido.responder(v, { mao: true }); };
ACT['pt-fechar'] = () => { const el = document.getElementById('pedido-j'); if (el) el.remove(); };

/* ───── o lado do mestre (dentro da aba "Em cena") ───── */
const ptJogadores = () => (M.jogadores || []).filter(j => !j.mestre && j.uid && j.uid !== Eu.uid);
function pedidoPainelHTML(e) {
  const p = e.pedido, aberto = p && p.on, sel = PT.sel || 'per:Percepção';
  const [k, x] = [sel.split(':')[0], sel.slice(sel.indexOf(':') + 1)], alvo = aberto ? p : { k, nome: k === 'per' ? x : '', attr: k === 'per' ? PER_ATTR[x] : x };
  const J = ptJogadores(), quem = aberto ? ptQuem(p) : (PT.quem || []);
  const linhas = J.map(j => {
    const b = ptBonus(j, alvo), pas = b == null ? null : 10 + b, r = aberto && j.pedido && j.pedido.n === p.n ? j.pedido : null, vai = !quem.length || quem.includes(j.uid);
    const ok = r && ptCd(p) ? r.total >= ptCd(p) : null;
    return `<tr class="${vai ? '' : 'fora'}"><td><button class="chip ${vai ? 'on' : ''}" data-act="pt-quem" data-u="${esc(j.uid)}" ${aberto ? 'disabled' : ''} title="${aberto ? '' : 'Tocar para tirar ou pôr no pedido'}">${esc(nomeJ(j))}</button></td>
      <td>${b == null ? '<small>sem ficha</small>' : sg(b)}</td><td title="Passiva = 10 + bônus (LJ p. 260)">${pas == null ? '—' : pas}</td>
      <td>${!aberto || !vai ? '' : r ? `<b class="${ok === true ? 'bom' : ok === false ? 'ruim' : ''}">${r.total}</b>${r.nat === 20 ? ' ★' : r.nat === 1 ? ' ✗' : ''}${r.mao ? ' <small>na mão</small>' : ''}` : '<small>aguardando…</small>'}</td></tr>`;
  }).join('');
  const resp = aberto ? J.filter(j => (!quem.length || quem.includes(j.uid)) && j.pedido && j.pedido.n === p.n) : [], tot = aberto ? J.filter(j => !quem.length || quem.includes(j.uid)).length : 0;
  const passou = p && ptCd(p) ? resp.filter(j => j.pedido.total >= ptCd(p)).length : 0;
  const grupo = aberto && p.grupo && ptCd(p) && resp.length === tot && tot ? `<p class="pt-grupo ${passou * 2 >= tot ? 'bom' : 'ruim'}">Teste em grupo: <b>${passou * 2 >= tot ? 'o grupo passa' : 'o grupo falha'}</b> (${passou} de ${tot} passaram; precisa de pelo menos metade · LJ p. 261)</p>` : '';
  return `<div class="pt-bloco"><p class="pm-sub">${ic('mesa:d20', 20)} Pedir teste</p>
    ${aberto ? `<p class="pt-aberto">Pedido aberto: <b>${esc(ptRotulo(p))}</b>${ptCd(p) ? ` · CD ${ptCd(p)}${p.cdVer ? '' : ' (escondida, só no seu aparelho)'}` : ''}${p.secreto ? ' · secreto' : ''} <span class="nota">${resp.length} de ${tot} responderam</span></p>`
      : `<div class="pt-form"><select id="pt-sel" data-chg="pt-sel" aria-label="Qual teste">${ptOpcoes().map(([g, L]) => `<optgroup label="${esc(g)}">${L.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select>
        <label class="pt-cd">CD <input id="pt-cd" inputmode="numeric" maxlength="2" placeholder="—" value="${esc(PT.cd || '')}" data-chg="pt-cd"></label></div>
        <div class="cn-linha"><label class="check"><input type="checkbox" id="pt-cdver" ${PT.cdVer ? 'checked' : ''} data-chg="pt-opt" data-o="cdVer"> mostrar a CD</label>
          <label class="check"><input type="checkbox" ${PT.grupo ? 'checked' : ''} data-chg="pt-opt" data-o="grupo"> teste em grupo</label>
          <label class="check"><input type="checkbox" ${PT.secreto ? 'checked' : ''} data-chg="pt-opt" data-o="secreto"> secreto (o resultado não vai para o registro de dados)</label></div>`}
    ${J.length ? `<table class="pt-tab"><thead><tr><th>Quem</th><th>Bônus</th><th>Passiva</th><th>${aberto ? 'Resultado' : ''}</th></tr></thead><tbody>${linhas}</tbody></table>` : '<p class="nota">Nenhum jogador entrou ainda.</p>'}
    ${grupo}
    <div class="pm-bts">${aberto ? `<button class="bt" data-act="pt-encerrar">Encerrar o pedido</button>` : `<button class="bt bom" data-act="pt-pedir" ${J.length ? '' : 'disabled'}>${ic('mesa:d20', 32)} Pedir agora</button>`}</div>
    <p class="nota">A passiva (10 + bônus, LJ p. 260) serve para testes que você não quer que eles percebam.</p></div>`;
}
/* jogador entrou, respondeu ou só deu sinal de vida: troca só o bloco do pedido, e só se mudou alguma coisa.
   (Redesenhar o painel todo a cada sinal de vida fazia um clique do mestre cair no botão velho e se perder.) */
function ptAtualizarBloco() {
  const b = document.querySelector('#mt-mestre .pt-bloco'), a = document.activeElement;
  if (!b || (a && b.contains(a) && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) return;
  const h = pedidoPainelHTML(M.estado || {}), t = document.createElement('div'); t.innerHTML = h;
  const novo = t.firstElementChild; if (novo && novo.innerHTML !== b.innerHTML) b.replaceWith(novo);
}
const PT = { sel: null, cd: '', cdVer: false, grupo: false, secreto: false, quem: [] };
/* CD escondida: não vai para mesa/estado (todo mundo lê); fica guardada só no aparelho do mestre, pelo número do pedido */
const ptCd = p => { if (!p) return 0; if (p.cd) return p.cd; if (!souMestre()) return 0; try { return +(JSON.parse(lembrar('pt-cds') || '{}')[p.n] || 0); } catch (e) { return 0; } };
const ptRedesenhar = () => { const a = document.activeElement; if (a && a.blur) a.blur(); PainelMestre.desenhar(); };
ACT['pt-sel'] = el => { PT.sel = el.value; ptRedesenhar(); };
ACT['pt-cd'] = el => { PT.cd = el.value.replace(/\D/g, '').slice(0, 2); };
ACT['pt-opt'] = el => { PT[el.dataset.o] = el.checked; };
ACT['pt-quem'] = el => { const u = el.dataset.u, J = ptJogadores().map(j => j.uid); let q = PT.quem.length ? [...PT.quem] : [...J]; q = q.includes(u) ? q.filter(x => x !== u) : [...q, u]; PT.quem = q.length === J.length ? [] : q; ptRedesenhar(); };
ACT['pt-pedir'] = () => {
  if (!souMestre()) return;
  const sel = (($('#pt-sel') || {}).value) || PT.sel || 'per:Percepção', k = sel.split(':')[0], x = sel.slice(sel.indexOf(':') + 1), cd = parseInt((($('#pt-cd') || {}).value || PT.cd || ''), 10) || 0;
  const n = novoId();
  if (cd && !PT.cdVer) { let m = {}; try { m = JSON.parse(lembrar('pt-cds') || '{}'); } catch (e) {} m[n] = cd; lembrar('pt-cds', JSON.stringify(Object.fromEntries(Object.entries(m).slice(-30)))); }
  const p = { n, em: Date.now(), on: true, k, nome: k === 'per' ? x : '', attr: k === 'per' ? PER_ATTR[x] : x, cd: PT.cdVer ? cd : 0, cdVer: !!PT.cdVer, grupo: !!PT.grupo, secreto: !!PT.secreto, quemj: JSON.stringify(PT.quem || []) };
  gravarEstado({ pedido: p }).then(ptRedesenhar); toast(`Pedido enviado: <b>${esc(ptRotulo(p))}</b>.`, { tipo: 'bom' });
};
ACT['pt-encerrar'] = () => gravarEstado({ pedido: { on: false } }).then(ptRedesenhar);

Mesa.on(ch => {
  if (!Mesa.aberta) return;
  if (ch === 'estado' || ch === 'jogadores') Pedido.ver();
  if (ch === 'jogadores' && souMestre() && TelaMesa.abaM === 'cena') ptAtualizarBloco();
});
if (window.__expor) Object.assign(window, { Pedido, ptBonus, pedidoPainelHTML });
