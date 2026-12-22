/* ═══════════ OS TRÊS MODOS CUMPREM O QUE PROMETEM ═══════════
   Timão: a conta é da pessoa; só aparece o que é complicado de lembrar (0 PV, morte, sem PP).
   Log Pose: avisa o importante e, quando uma condição mexe na rolagem, pergunta antes.
   Engrenagem: aplica sozinho e lembra condição, peso e descanso. */
const juntaModo = (a, b) => !a ? (b || '') : !b ? a : a === b ? a : '';   // vantagem e desvantagem na mesma jogada se anulam (LJ p. 258)
/* o que as condições e a exaustão fazem com esta rolagem (ataque: LJ p. 269–273; o resto já estava em ajusteAuto) */
function ajusteRolagem(t, attr, per) {
  if (t !== 'atk' && t !== 'atkt') return ajusteAuto(t === 'ini' || t === 'attr' ? 'teste' : t, attr, per);
  const L = eu().vivo || {}, cs = nomesCond(L.conds), ruim = (t === 'atk' ? DESV_COMUM : DESV_ATK).filter(n => cs.has(n)), exa = (EXA[L.exa || 0] || [0, 0])[1] || 0;
  return { modo: juntaModo(ruim.length ? 'desv' : '', cs.has('Invisível') ? 'vant' : ''), pen: exa, motivo: ruim.concat(cs.has('Invisível') ? ['Invisível'] : [], exa ? [`exaustão ${L.exa} (${sg(exa)})`] : []).join(', ') };
}
let mdFazer = null;
function comModo(aj, rot, fazer) {
  const est = meuEstilo(), nada = { modo: '', pen: 0, motivo: '' };
  if (est === 'engrenagem') return fazer(aj);
  if (est === 'timao' || (!aj.modo && !aj.pen)) return fazer(nada);
  mdFazer = com => { mdFazer = null; Modal.fechar(); fazer(com ? aj : nada); };
  const ef = [aj.modo === 'desv' ? 'desvantagem' : aj.modo === 'vant' ? 'vantagem' : '', aj.pen ? `${sg(aj.pen)} no total` : ''].filter(Boolean).join(' e ');
  Modal.abrir(`<h2>${esc(rot)}</h2><p><b>${esc(aj.motivo)}</b> mexe nesta rolagem: <b>${ef}</b>.</p>
    <div class="linha-bts"><button class="bt bom" data-act="md-rolar" data-com="1">Rolar com ${ef.startsWith('desv') ? 'desvantagem' : ef.startsWith('vant') ? 'vantagem' : 'a penalidade'}</button><button class="bt" data-act="md-rolar">Rolar sem</button></div>
    <p class="nota">Na dúvida, pergunte ao mestre. No modo Engrenagem o site aplica sozinho.</p>`, { titulo: rot });
}
ACT['md-rolar'] = el => { if (mdFazer) mdFazer(!!el.dataset.com); };

/* ataques da ficha: arma, técnica do estilo e técnica da fruta */
const danoExpr = t => { const m = String(t || '').match(/(\d*)\s*d\s*(\d+)(\s*[+-]\s*\d+)?/i); return m ? `${m[1] || 1}d${m[2]}${(m[3] || '').replace(/\s/g, '')}` : ''; };
function ataquesChips(f) {
  const chip = (t, nome, b) => `<button class="chip md-atk" data-act="rl-ficha" data-t="${t}" data-p="${esc(nome)}" data-b="${num(b) || 0}">${ic(t === 'atk' ? 'tesouro:espada' : 'poderes:corte_voador', 32)} ${esc(nome)} ${sg(num(b) || 0)}</button>`;
  const l = (f.armas || []).filter(a => a.nome && num(a.bonus) != null).slice(0, 4).map(a => { const d = danoExpr(a.dano); return chip('atk', a.nome, a.bonus) + (d ? `<button class="chip" data-act="md-dano" data-expr="${d}" data-n="${esc(a.nome)}" title="O dano que está escrito na sua ficha">dano ${d}</button>` : ''); });
  if (num(f.estiloAtk) != null) l.push(chip('atkt', 'Técnica do estilo', f.estiloAtk));
  if (f.temFruta && num(f.akumaAtk) != null) l.push(chip('atkt', 'Técnica da fruta', f.akumaAtk));
  return l.length ? `<div class="chips md-atks">${l.join('')}</div>` : '';
}
ACT['md-dano'] = el => rolarPublico(el.dataset.expr, `Dano: ${el.dataset.n}`, { tipo: 'dano' });

/* os avisos de cada modo (texto de uma linha; some sozinho quando deixa de valer) */
function avisosDoModo() {
  const est = meuEstilo(), f = minhaFicha(), L = meuVivo() || {}, out = []; if (!f) return out;
  const pvMax = f.pv ? num(f.pv.max) : null, pv = num(L.pv), pp = num(L.pp), ppMax = f.pp ? num(f.pp.max) : null;
  if (L.morto) return [{ i: 'cond1:inconsciente', t: 'Morto', d: 'Se foi engano, fale com o mestre.', c: 'ruim' }];
  if (pv != null && pv <= 0) out.push({ i: 'cond1:inconsciente', t: 'Caído e inconsciente', d: 'Qualquer cura acorda.', c: 'ruim' });
  if (ppMax && pp != null && pp <= 0) out.push({ i: 'cond2:sobrecarga', t: 'Sem PP', d: 'Técnica de combate só por Sobrecarga: exaustão igual ao grau.', c: 'ruim' });
  if (est === 'timao') return out;
  if (pvMax && pv > 0 && pv <= pvMax / 4) out.push({ i: 'status:vida', t: 'PV baixo', d: `${pv} de ${pvMax}.`, c: 'ruim' });
  const C = cargaDe(f), peso = pesoCarregado(inv()); if (C.max && peso > C.max) out.push({ i: 'status:carga', t: 'Peso demais', d: `${kgTxt(peso)} de ${kgTxt(C.max)} kg. Deixe algo no navio.` });
  if (est !== 'engrenagem') return out;
  (L.conds || []).forEach(c => { const x = CONDI[c.n]; if (x) out.push({ i: x.i, t: c.n + (c.rod ? ` (${c.rod} rod.)` : ''), d: x.r, n: c.n, cond: 1 }); });
  if (L.exa) out.push({ i: 'cond2:sobrecarga', t: `Exaustão ${L.exa}`, d: L.exa >= 6 ? "Desmaio." : `${sg(EXA[L.exa][1])} nas rolagens de d20 e −${String(EXA[L.exa][2]).replace('.', ',')} m de deslocamento.`, cond: 1 });
  const dv = Object.values(L.hd || {}).reduce((a, x) => a + (num(x) || 0), 0), luta = M.combate && M.combate.ativo;
  if (!luta && pvMax && pv > 0 && pv < pvMax / 2 && dv) out.push({ i: 'cond2:descanso_curto', t: 'Machucado', d: `Num descanso curto dá para gastar ${dv === 1 ? 'seu último Dado de Vida' : `até ${dv} Dados de Vida`}.` });
  return out;
}
function avisosModoHTML(semCond) {
  const l = avisosDoModo().filter(x => !semCond || !x.cond).slice(0, 5); if (!l.length) return '';
  return `<ul class="md-av" aria-label="Avisos do seu modo">${l.map(x => `<li class="${x.c || ''}" ${x.n ? `role="button" tabindex="0" data-act="cond-info" data-n="${esc(x.n)}"` : ''}>${ic(x.i, 32)}<span><b>${esc(x.t)}</b> ${esc(x.d)}</span></li>`).join('')}</ul>`;
}
if (window.__expor) Object.assign(window, { juntaModo, ajusteRolagem, avisosDoModo, danoExpr, eu, meuVivo, Sessao, ESTILOS });
