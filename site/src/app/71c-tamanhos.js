/* ═══════════ TAMANHOS DA NOSSA MESA (regra da casa) ═══════════
   O livro tem cinco tamanhos de navio. O Fenrir pediu mais opções. A regra é uma só, para não precisar decorar:
   o tamanho novo fica NO MEIO dos dois do livro (arredonda para cima) e segue as exigências do maior deles.
     Bote (metade do Pequeno) · Pequeno · CARAVELA · Médio · BRIGUE · Grande · GALEÃO · Enorme · CAPITÂNIA · Colossal · TITÃ (um Colossal e meio)
   Também mora aqui: a gente que cada tamanho pede, a tabela de comparar e a obra de ampliar o navio que o bando já tem. */
const NV_MESA = ['Bote', 'Caravela', 'Brigue', 'Galeão', 'Capitânia', 'Titã'];
const NV_TAMS = ['Bote', 'Pequeno', 'Caravela', 'Médio', 'Brigue', 'Grande', 'Galeão', 'Enorme', 'Capitânia', 'Colossal', 'Titã'];
const NV_PORTE = { Pequeno: 0, Médio: 1, Grande: 2, Enorme: 3, Colossal: 4, Bote: 0, Caravela: 1, Brigue: 2, Galeão: 3, Capitânia: 4, Titã: 4 };
/* de qual tamanho do livro ele segue as exigências (leme, âncora, motor): 0 Pequeno … 4 Colossal */
function nvPorte(t) { return NV_PORTE[t] ?? 0; }
(() => {
  const mix = (a, b, x) => typeof a === 'number' ? Math.ceil(a + (b - a) * x) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], x)) : Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], x)]));
  const zero = o => typeof o === 'number' ? 0 : Array.isArray(o) ? o.map(zero) : Object.fromEntries(Object.keys(o).map(k => [k, zero(o[k])]));
  const novo = (n, a, b, x) => { NV.tam[n] = mix(a ? NV.tam[a] : zero(NV.tam[b]), NV.tam[b], x); NV.efe[n] = mix(a ? NV.efe[a] : zero(NV.efe[b]), NV.efe[b], x); };
  novo('Caravela', 'Pequeno', 'Médio', 0.5); novo('Brigue', 'Médio', 'Grande', 0.5); novo('Galeão', 'Grande', 'Enorme', 0.5); novo('Capitânia', 'Enorme', 'Colossal', 0.5);
  novo('Bote', null, 'Pequeno', 0.5); novo('Titã', null, 'Colossal', 1.5);
  NV.efe.Bote = { nav: [1, 1], limp: [0, 1], vig: [0, 1] };   // num bote, uma pessoa só já navega
  NV.tam['Titã'].mast = [3, 4];
  const M_ = NV.modelo, novos = {
    Bote: { p: 5e6, mad: 'Cedro', mastros: ['simples'], leme: 'tora', ancora: 'normal', armas: [] },
    Caravela: { p: 25e6, mad: 'Carvalho', mastros: ['composto', 'simples'], leme: 'tora', ancora: 'normal', armas: [['Canhão Comum', 2]] },
    Brigue: { p: 45e6, mad: 'Carvalho', mastros: ['multiplo', 'composto'], leme: 'circular', ancora: 'normal', armas: [['Canhão Comum', 4]] },
    Galeão: { p: 125e6, mad: 'Cerejeira', mastros: ['multiplo', 'multiplo', 'composto'], leme: 'circular', ancora: 'robusta', armas: [['Canhão Aprimorado', 6]] },
    Capitânia: { p: 175e6, mad: 'Cerejeira', mastros: ['multiplo', 'multiplo', 'multiplo'], leme: 'circular', ancora: 'robusta', motor: 'vapor', armas: [['Canhão Aprimorado', 10]] },
    Titã: { p: 280e6, mad: 'Cerejeira', fort: 'aco', mastros: ['multiplo', 'multiplo', 'multiplo', 'multiplo'], leme: 'circular', ancora: 'robusta', motor: 'combustao', armas: [['Canhão Aprimorado', 18]] } };
  const velho = { ...M_ }; Object.keys(M_).forEach(k => delete M_[k]);
  NV_TAMS.forEach(t => { M_[t] = velho[t] || { ...novos[t], mesa: true }; }); Object.keys(velho).forEach(k => { if (!M_[k]) M_[k] = velho[k]; });
  const T = { ...TAM_NAVIO }; Object.keys(TAM_NAVIO).forEach(k => delete TAM_NAVIO[k]);
  NV_TAMS.forEach(t => { if (T[t]) { TAM_NAVIO[t] = T[t]; return; } const c = nvCalc(nvDeModelo(t)), e = NV.efe[t].nav;
    TAM_NAVIO[t] = { cr: c.cr, pv: c.pvMax, vel: c.vel, can: c.can, trip: `${e[0]} para navegar · ${e[1]} necessários` }; });
})();
/* quanta gente: no leme, e a tripulação toda (com um artilheiro por canhão, um rapaz da pólvora por canhão e a cozinha) */
function nvGente(tam, can = 0) {
  const e = NV.efe[tam] || NV.efe.Pequeno, soma = i => e.nav[i] + e.limp[i] + e.vig[i], coz = t => Math.max(1, Math.ceil(t / 50)), a = soma(0) + can, b = soma(1) + 2 * can;
  return { nav: e.nav, min: a + (a > 1 ? coz(a) : 0), nec: b + coz(b), cabe: (NV.tam[tam] || NV.tam.Pequeno).trip };
}
const nvGenteT = (tam, can) => { const g = nvGente(tam, can); return `navega com ${g.nav[0]} · bem tocado com ${g.nec} · cabem ${g.cabe}`; };
const nvTamOpts = sel => NV_TAMS.map(t => `<option value="${t}" ${t === sel ? 'selected' : ''}>${t}${NV_MESA.includes(t) ? ' (da mesa)' : ''}</option>`).join('');
/* ampliar: o mesmo navio cresce. Paga só a madeira (e a fortificação) que falta, e a obra leva os dias que faltam */
function nvAmpliar(n, T) {
  const i = NV_TAMS.indexOf(n.tamanho), Md = NV.madeira[n.madeira] || NV.madeira.Cedro, P = n.pecas || {}; if (i < 0 || !n.pecas) return [];
  return NV_TAMS.slice(i + 1, i + 5).map(t => { const N = NV.tam[t], c = (N.mad - T.mad) * Md.p + (P.fort && NV.fort[P.fort] ? (N.fort - T.fort) * NV.fort[P.fort].p : 0), porte = nvPorte(t), pede = [];
    if ((P.mastros || []).length < N.mast[0]) pede.push(`${N.mast[0]} mastros`); if (porte >= 2 && P.leme !== 'circular') pede.push('Leme Circular'); if (porte >= 3 && P.ancora !== 'robusta') pede.push('Âncora Robusta');
    return ['tam:' + t, `Crescer para ${t}`, `Fica com nome, arte, cômodos, canhões e história. PV ${T.pv} → ${N.pv} · cômodos ${T.com} → ${N.com} · canhões até ${N.can} · pesa −${N.peso} nós (hoje −${T.peso}).${pede.length ? ` Depois vai pedir: ${pede.join(', ')}.` : ''}`,
      { c, t: Math.max(3, N.dias - T.dias) * 1440, ac: { t: 'tam', v: t }, pag: 'da mesa', obs: nvGenteT(t, nvCanhoes(n)), blq: (n.obras || []).some(o => o.ac && o.ac.t === 'tam') ? 'Já tem uma ampliação em andamento.' : '' }]; });
}
/* a tabela que responde "quanta gente precisa para navegar?" */
function nvTabelaTam(n) {
  return `<details class="est-g nv-cmp" data-est-det="tam" ${NVUI.det.tam ? 'open' : ''}><summary>Comparar tamanhos <small>quanta gente cada navio pede</small> ${hbAjuda('Tamanhos de navio')}</summary>
    <div class="nv-cmp-r"><table class="tab"><thead><tr><th>Tamanho</th><th>Para navegar</th><th>Bem tocado</th><th>Cabem</th><th>PV</th><th>Canhões</th><th>Cômodos</th><th>Navio pronto</th><th>Peça por peça</th></tr></thead><tbody>
    ${NV_TAMS.map(t => { const T = NV.tam[t], m = NV.modelo[t], g = nvGente(t, m.armas.reduce((a, [, q]) => a + q, 0)); return `<tr class="${t === n.tamanho ? 'on' : ''}"><td><b>${t}</b>${NV_MESA.includes(t) ? '<small>da mesa</small>' : ''}${t === n.tamanho ? '<small class="aqui">o de vocês</small>' : ''}</td><td><b>${g.nav[0]}</b> <small>sem aperto: ${g.nav[1]}</small></td><td>${g.nec}</td><td>${g.cabe}</td><td>${T.pv}</td><td>até ${T.can}</td><td>${T.com}</td><td><b>${nvB(m.p)}</b></td><td>${nvB(Math.round(nvCalc(nvDeModelo(t)).valor / 1e4) * 1e4)}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="nota"><b>Para navegar</b>: só o leme e as velas. Com o mínimo o navio anda, mas sem manobra e com desvantagem. <b>Bem tocado</b>: leme, limpeza, vigia, cozinha e gente para os canhões do modelo pronto. O protagonista conta. <b>Navio pronto</b> é o preço do modelo fechado, como o livro cobra. <b>Peça por peça</b> é a soma do que vem nele. Os tamanhos “da mesa” ficam no meio dos dois vizinhos do livro (LJ p. 300, 309 e 320).</p></details>`;
}
if (window.__expor) Object.assign(window, { NV, NV_TAMS, NV_PORTE, TAM_NAVIO, nvGente, nvCalc, nvDeModelo, nvAmpliar, nvPorte, nvOfertas, nvGravar, nvAplica });
