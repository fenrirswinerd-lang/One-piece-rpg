/* ═══════════ TESTE DE GUERRA (LJ 13.6 · Combates de Tripulação, p. 301–305) ═══════════
   Para batalha grande que os jogadores não lutam direto: cada lado rola 3d20, fica com os 2 maiores e soma o modificador uma vez.
   O site só faz a conta do livro: Comandantes e Influência (p. 303), Palco (p. 303), Exércitos, Frotas e Canhões (p. 304),
   Forças aliadas (+1 dado cada, p. 304), Empate (rola de novo, p. 304), Resultado (p. 305) e Sorte Grande (p. 305).
   Só o mestre abre. O resultado fica com ele até tocar em "Mostrar para a mesa" (aviso 'guerra', para todos).
   Leitura do site (o livro não dá número): "muito próximo" conta como igual quando a diferença é de até 10%.
   Não mexe no efetivo nem na abordagem: as perdas aparecem em número e o mestre decide o que fazer com elas. */
const GR_INF = { '': ['Nenhuma', 0], supernova: ['Supernova', 1], shichibukai: ['Shichibukai', 2], almirante: ['Almirante', 3], frota: ['Almirante de Frota', 3], yonkou: ['Yonkou', 3] };
const GR_ND_NIVEL = [0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22];   // "Níveis Correspondentes" (LJ p. 303), índice = nível
const GR_TAM = ['Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'];
const GR_GRAUS = ['Grande Derrota', 'Derrota', 'Derrota por pouco', 'Vitória por pouco', 'Vitória', 'Grande Vitória'];
const GR_PERDA = [90, 75, 50, 35, 15, 5];   // % de combatentes e navios perdidos em cada grau (LJ p. 305)
/* forças do livro (LJ p. 302): os números são o mínimo esperado; o mestre ajusta */
const GR_FORCAS = [
  ['vila', 'Vila', { comb: 6, ndMed: 0.5, ndCmd: 2, cmd: 'Policial' }],
  ['vila_g', 'Vila grande', { comb: 12, ndMed: 0.5, ndCmd: 2, cmd: 'Policial' }],
  ['cidade', 'Cidade', { comb: 150, ndMed: 2, ndCmd: 8, cmd: 'Tenente-Comandante' }],
  ['cidade_g', 'Cidade grande', { comb: 800, ndMed: 3, ndCmd: 12, cmd: 'Capitão' }],
  ['reino', 'Reino', { muro: true, can: 30, comb: 1000, ndMed: 3, ndCmd: 12, cmd: 'Guarda' }],
  ['reino_g', 'Reino grande', { muro: true, can: 60, comb: 3000, ndMed: 3, ndCmd: 18, cmd: 'Guarda' }],
  ['frota_m', 'Frota da Marinha', { nav: 6, tam: 2, can: 45, comb: 480, ndMed: 3, ndCmd: 14, cmd: 'Comodoro' }],
  ['frota_mg', 'Grande Frota da Marinha', { nav: 10, tam: 4, can: 90, comb: 1400, ndMed: 4, ndCmd: 16, cmd: 'Contra-Almirante' }],
  ['quartel_b', 'Quartel da Marinha (Blues)', { muro: true, can: 15, comb: 800, ndMed: 4, ndCmd: 14, cmd: 'Comodoro' }],
  ['quartel_p', 'Quartel da Marinha (Paradise)', { muro: true, can: 30, comb: 4000, ndMed: 6, ndCmd: 18, cmd: 'Vice-Almirante' }],
  ['quartel_n', 'Quartel da Marinha (Novo Mundo)', { muro: true, can: 50, comb: 4000, ndMed: 7, ndCmd: 18, cmd: 'Vice-Almirante' }],
  ['qg', 'Quartel General da Marinha', { muro: true, can: 50, comb: 6000, ndMed: 7, ndCmd: 22, cmd: 'Almirante de Frota', influ: 'frota' }],
  ['frota_p', 'Frota pirata', { nav: 5, tam: 2, can: 25, comb: 270, ndMed: 3, ndCmd: 12, cmd: 'Capitão' }],
  ['frota_pg', 'Grande Frota pirata', { nav: 8, tam: 3, can: 75, comb: 700, ndMed: 5, ndCmd: 18, cmd: 'Capitão' }],
  ['yonkou_f', 'Yonkou (fora do território)', { nav: 5, tam: 4, can: 50, comb: 400, ndMed: 8, ndCmd: 20, cmd: 'Yonkou', influ: 'yonkou' }],
  ['yonkou_d', 'Yonkou (dentro do território)', { muro: true, can: 100, comb: 4500, ndMed: 8, ndCmd: 20, cmd: 'Yonkou', influ: 'yonkou' }]
];
const grVazio = () => ({ nome: '', ndCmd: 0, quem: '', influ: '', lider: false, muro: false, surpresa: false, comb: 0, ndMed: 0, nav: 0, tam: 2, can: 0, aliados: 0, aj: 0 });
const grN = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : 0; };
const grNdDoNivel = nv => GR_ND_NIVEL[Math.max(0, Math.min(20, Math.round(grN(nv))))] || 0;
const grNivelJ = j => grN((fichaDe(j) || {}).nivel) || 1;
const grFmt = x => (x === 0.5 ? '½' : String(x).replace('.', ','));
const grSinal = v => (v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0');

/* o bando, pelo que o site já sabe: navio + frota do bando que não está fora, efetivo, canhões e o capitão oficial */
function grBando() {
  const f = grVazio(), n = typeof navio === 'function' ? navio() : null;
  const E = typeof nvEfetivo === 'function' ? nvEfetivo() : null, js = M.jogadores || [];
  const fr = typeof frota === 'function' && souMestre() ? frota().filter(x => x.lado === 'bando' && !(typeof frFora === 'function' && frFora(x))).map(x => frNums(x)).filter(Boolean) : [];
  const naus = (n ? [{ tam: n.tamanho, can: nvCanhoes(n) }] : []).concat(fr.map(x => ({ tam: x.m.tamanho, can: x.can || 0 })));
  const cont = {}; naus.forEach(x => { const i = nvPorte(x.tam); if (i >= 0) cont[i] = (cont[i] || 0) + 1; });
  const tam = Object.keys(cont).map(Number).sort((a, b) => cont[b] - cont[a] || b - a)[0];
  const cap = typeof capitaoOficial === 'function' ? capitaoOficial() : null, jc = cap && cap.tipo === 'jogador' ? cap.j : null;
  const nds = js.map(j => grNdDoNivel(grNivelJ(j)));
  Object.assign(f, { nome: n && n.nome && n.nome !== 'Navio sem nome' ? `Bando do ${n.nome}` : 'O bando', comb: E ? E.tot : js.length,
    ndMed: nds.length ? Math.round(nds.reduce((a, x) => a + x, 0) / nds.length * 2) / 2 : 0, nav: naus.length, tam: tam ?? 2,
    can: naus.reduce((a, x) => a + x.can, 0), quem: jc ? jc.uid : '', ndCmd: jc ? grNdDoNivel(grNivelJ(jc)) : 0, doBando: true });
  return f;
}
function grForca(k) { const p = GR_FORCAS.find(x => x[0] === k); if (!p) return null; return Object.assign(grVazio(), p[2], { nome: p[1], preset: k }); }

/* "Igual / Menor que o Dobro / O Dobro ou Mais" (Exércitos e Frotas, LJ p. 304) */
function grQtd(x, y) {
  if (x === y) return { a: 0, b: 0, c: 'igual' };
  const hi = Math.max(x, y), lo = Math.min(x, y);
  if (lo > 0 && hi / lo <= 1.1) return { a: 0, b: 0, c: 'quase igual (até 10%)' };
  const v = lo <= 0 || hi >= 2 * lo ? 3 : 2, c = v === 3 ? 'o dobro ou mais' : 'menos que o dobro';
  return x > y ? { a: v, b: 0, c } : { a: 0, b: v, c };
}
/* "Igual / Maior por 1 a 4 / Maior por 5 ou mais" (Comandantes e ND médio, LJ p. 303–304) */
function grDif(x, y) { const d = Math.abs(x - y), v = d >= 5 ? 2 : d >= 1 ? 1 : 0; return { a: x > y ? v : 0, b: y > x ? v : 0, c: v ? `maior por ${grFmt(d)}` : 'igual' }; }

/* a conta inteira: linhas para a tabela e o modificador de cada lado */
function grMods(A, B) {
  const L = [], linha = (t, pg, r, nota) => { L.push({ t, pg, a: r.a, b: r.b, nota: nota || r.c || '' }); };
  linha('Comandantes (ND)', 'LJ p. 303', grDif(grN(A.ndCmd), grN(B.ndCmd)), `ND ${grFmt(grN(A.ndCmd))} × ND ${grFmt(grN(B.ndCmd))}`);
  const inf = F => { const i = (GR_INF[F.influ] || GR_INF[''])[1], l = F.lider ? 2 : 0; return { v: Math.max(i, l), q: i >= l ? (i ? GR_INF[F.influ][0] : '') : 'Líder presente' }; };
  const ia = inf(A), ib = inf(B);
  linha('Influência ou Líder presente', 'LJ p. 303', { a: ia.v, b: ib.v }, [ia.q, ib.q].some(Boolean) ? `${ia.q || '—'} × ${ib.q || '—'} (não somam: fica o maior)` : 'nenhum');
  linha('Muro', 'LJ p. 303', { a: A.muro ? 5 : 0, b: B.muro ? 5 : 0 }, A.muro || B.muro ? 'quem defende atrás do muro' : '');
  linha('Ataque surpresa', 'LJ p. 303', { a: A.surpresa ? 3 : 0, b: B.surpresa ? 3 : 0 }, A.surpresa || B.surpresa ? 'quem ataca de surpresa' : '');
  const ca = Math.max(0, Math.round(grN(A.comb))), cb = Math.max(0, Math.round(grN(B.comb)));
  linha('Combatentes', 'LJ p. 304', grQtd(ca, cb), `${fmt(ca)} × ${fmt(cb)}`);
  linha('ND médio dos combatentes', 'LJ p. 304', grDif(grN(A.ndMed), grN(B.ndMed)), `ND ${grFmt(grN(A.ndMed))} × ND ${grFmt(grN(B.ndMed))}`);
  /* navios: sem navio nenhum dos dois, não conta; se só um lado tem, o outro conta como 1 (LJ p. 304) */
  const na = Math.max(0, Math.round(grN(A.nav))), nb = Math.max(0, Math.round(grN(B.nav)));
  if (!na && !nb) linha('Navios', 'LJ p. 304', { a: 0, b: 0 }, 'ninguém tem navio');
  else {
    const r = grQtd(Math.max(1, na), Math.max(1, nb)), maisA = r.a > 0, maior = maisA ? A : B, menor = maisA ? B : A, nMenor = maisA ? nb : na;
    let nota = `${na} × ${nb}${!na || !nb ? ' (quem não tem conta como 1)' : ''}`;
    if ((r.a || r.b) && nMenor > 0 && grN(maior.tam) < grN(menor.tam)) {   // a maioria dos navios de quem tem mais é de tamanho menor: bônus reduzido
      const v = (r.a || r.b) === 3 ? 1 : 0; if (maisA) r.a = v; else r.b = v; nota += ` · navios menores: bônus reduzido`; }
    linha('Navios', 'LJ p. 304', r, nota);
  }
  /* canhões: +1 a cada 10; ninguém com 10, só quem tem mais ganha +1 (LJ p. 304) */
  const ka = Math.max(0, Math.round(grN(A.can))), kb = Math.max(0, Math.round(grN(B.can)));
  if (ka < 10 && kb < 10) linha('Canhões', 'LJ p. 304', { a: ka > kb ? 1 : 0, b: kb > ka ? 1 : 0 }, `${ka} × ${kb}${ka !== kb ? ' (ninguém tem 10: só quem tem mais ganha +1)' : ''}`);
  else linha('Canhões', 'LJ p. 304', { a: Math.floor(ka / 10), b: Math.floor(kb / 10) }, `${ka} × ${kb} (+1 a cada 10 que funcionam)`);
  const aa = Math.round(grN(A.aj)), ab = Math.round(grN(B.aj));
  if (aa || ab) linha('Ajuste do mestre', '', { a: aa, b: ab }, '');
  return { L, a: L.reduce((s, x) => s + x.a, 0), b: L.reduce((s, x) => s + x.b, 0) };
}

/* rolar: 3d20 (+1 por força aliada a mais), soma os 2 maiores + modificador; empate rola de novo (LJ p. 304) */
const grD20 = () => { try { const u = new Uint32Array(1); crypto.getRandomValues(u); return 1 + (u[0] % 20); } catch (e) { return 1 + Math.floor(Math.random() * 20); } };
const grTop2 = d => d.slice().sort((x, y) => y - x).slice(0, 2).reduce((s, x) => s + x, 0);
function grRolar(A, B, m, dado = grD20) {
  const empates = []; let r;
  for (let i = 0; i < 50; i++) {
    const da = Array.from({ length: 3 + Math.max(0, Math.min(6, Math.round(grN(A.aliados)))) }, dado), db = Array.from({ length: 3 + Math.max(0, Math.min(6, Math.round(grN(B.aliados)))) }, dado);
    r = { da, db, ta: grTop2(da) + m.a, tb: grTop2(db) + m.b }; if (r.ta !== r.tb) break; empates.push(r);
  }
  return grResultado(r, A, B, empates);
}
/* resultado (LJ p. 305) e Sorte Grande: dois 20 naturais entre os 3 primeiros dados sobem 2 graus; se os dois lados tiverem, ninguém ganha */
function grResultado(r, A, B, empates = []) {
  if (r.ta === r.tb) return { ...r, dif: 0, ga: 2, gb: 2, sorte: '', empates, empate: true, pa: { comb: 0, nav: 0 }, pb: { comb: 0, nav: 0 } };
  const dif = Math.abs(r.ta - r.tb), venceA = r.ta > r.tb, gV = dif <= 5 ? 3 : dif <= 14 ? 4 : 5;
  let ga = venceA ? gV : 5 - gV, gb = 5 - ga;
  const sg = d => d.slice(0, 3).filter(x => x === 20).length >= 2, sa = sg(r.da), sb = sg(r.db);
  let sorte = '';
  if (sa && sb) sorte = 'ambos';
  else if (sa) { ga = Math.min(5, ga + 2); gb = 5 - ga; sorte = 'a'; }
  else if (sb) { gb = Math.min(5, gb + 2); ga = 5 - gb; sorte = 'b'; }
  const perdas = (F, g) => ({ comb: Math.round(Math.max(0, grN(F.comb)) * GR_PERDA[g] / 100), nav: Math.round(Math.max(0, grN(F.nav)) * GR_PERDA[g] / 100) });
  return { ...r, dif, ga, gb, sorte, empates, pa: perdas(A, ga), pb: perdas(B, gb) };
}

/* ───── a janela do mestre ───── */
const GR = { a: null, b: null, res: null };
function grCarregar() {
  if (GR.a) return;
  let s = null; try { s = JSON.parse(lembrar('guerra') || 'null'); } catch (e) { s = null; }
  GR.a = s && s.a ? Object.assign(grVazio(), s.a) : grBando();
  GR.b = s && s.b ? Object.assign(grVazio(), s.b) : grForca('frota_m');
}
const grGuardar = () => lembrar('guerra', JSON.stringify({ a: GR.a, b: GR.b }));

function grLadoHTML(l) {
  const F = GR[l], js = M.jogadores || [], id = k => `gr-${l}-${k}`;
  const num = (k, rot, o = {}) => `<label class="gr-f" for="${id(k)}"><span>${rot}</span><input id="${id(k)}" type="number" inputmode="decimal" data-gr="${l}.${k}" value="${esc(String(F[k] ?? 0))}" min="${o.min ?? 0}" ${o.max != null ? `max="${o.max}"` : ''} step="${o.step || 1}"></label>`;
  const chk = (k, rot, dica) => `<label class="gr-chk" title="${esc(dica)}"><input type="checkbox" data-gr="${l}.${k}" ${F[k] ? 'checked' : ''}> ${rot}</label>`;
  return `<section class="gr-lado gr-${l}" data-lado="${l}">
    <div class="gr-topo"><input class="gr-nome" data-gr="${l}.nome" value="${esc(F.nome || '')}" maxlength="40" placeholder="${l === 'a' ? 'Lado A' : 'Lado B'}" aria-label="Nome do lado ${l.toUpperCase()}">
      <select data-gr-preset="${l}" aria-label="Preencher o lado ${l.toUpperCase()}"><option value="">Preencher com…</option><option value="bando">O bando (do navio e do efetivo)</option>
        <optgroup label="Forças do livro (LJ p. 302)">${GR_FORCAS.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</optgroup></select></div>
    <p class="pm-sub">Comando</p>
    <div class="gr-g">${num('ndCmd', 'ND do comandante', { max: 30 })}
      <label class="gr-f" for="${id('quem')}"><span>Ou um jogador comanda</span><select id="${id('quem')}" data-gr="${l}.quem"><option value="">Ninguém</option>${js.map(j => `<option value="${j.uid}" ${F.quem === j.uid ? 'selected' : ''}>${esc(nomeJ(j))} · nível ${grNivelJ(j)} → ND ${grNdDoNivel(grNivelJ(j))}</option>`).join('')}</select></label>
      <label class="gr-f" for="${id('influ')}"><span>Influência</span><select id="${id('influ')}" data-gr="${l}.influ">${Object.entries(GR_INF).map(([k, [t, v]]) => `<option value="${k}" ${F.influ === k ? 'selected' : ''}>${t}${v ? ' (+' + v + ')' : ''}</option>`).join('')}</select></label></div>
    ${F.quem ? `<p class="nota gr-av">Quem comanda perde o controle direto do personagem até a batalha acabar (LJ p. 303).</p>` : ''}
    <p class="pm-sub">Palco da batalha</p>
    <div class="gr-chks">${chk('lider', 'Líder presente (+2)', 'A autoridade máxima da força está na batalha. Não soma com a Influência: fica o maior.')}${chk('muro', 'Muro (+5)', 'Um grande muro entre as forças, do lado de quem defende.')}${chk('surpresa', 'Ataque surpresa (+3)', 'O outro lado só percebe o ataque quando ele começa.')}</div>
    <p class="pm-sub">Quantidade</p>
    <div class="gr-g">${num('comb', 'Combatentes')}${num('ndMed', 'ND médio deles', { step: 0.5, max: 30 })}${num('nav', 'Navios')}
      <label class="gr-f" for="${id('tam')}"><span>Tamanho da maioria</span><select id="${id('tam')}" data-gr="${l}.tam">${GR_TAM.map((t, i) => `<option value="${i}" ${grN(F.tam) === i ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${num('can', 'Canhões que funcionam')}${num('aliados', 'Forças aliadas a mais', { max: 6 })}${num('aj', 'Ajuste do mestre', { min: -20, max: 20 })}</div>
    ${F.doBando ? `<p class="nota gr-av">Puxado do site: ${fmt(grN(F.comb))} a bordo (confira: nem todo marujo é combatente) e ND médio só dos protagonistas.</p>` : ''}
  </section>`;
}
function grContaHTML() {
  const m = grMods(GR.a, GR.b), na = esc(GR.a.nome || 'Lado A'), nb = esc(GR.b.nome || 'Lado B'), cel = v => `<td class="gr-v ${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v ? grSinal(v) : '·'}</td>`;
  const dA = 3 + Math.max(0, Math.min(6, Math.round(grN(GR.a.aliados)))), dB = 3 + Math.max(0, Math.min(6, Math.round(grN(GR.b.aliados))));
  return `<table class="tab gr-tab"><thead><tr><th>Fator</th><th>${na}</th><th>${nb}</th><th>Por quê</th></tr></thead><tbody>
    ${m.L.map(x => `<tr><td>${x.t}${x.pg ? ` <small>${x.pg}</small>` : ''}</td>${cel(x.a)}${cel(x.b)}<td class="gr-nt">${esc(x.nota)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><th>Modificador</th><th class="gr-v">${grSinal(m.a)}</th><th class="gr-v">${grSinal(m.b)}</th><th class="gr-nt">${dA}d20 × ${dB}d20 · soma os 2 maiores (LJ p. 304)</th></tr></tfoot></table>`;
}
const grDadosHTML = (d, cls = '') => { const k = d.map((x, i) => [x, i]).sort((p, q) => q[0] - p[0]).slice(0, 2).map(p => p[1]);
  return `<span class="gr-dds ${cls}">${d.map((x, i) => `<b class="gr-dd ${k.includes(i) ? 'fica' : 'sai'} ${x === 20 ? 'v20' : x === 1 ? 'v1' : ''} ${i >= 3 ? 'extra' : ''}" style="--i:${i}" title="${i >= 3 ? 'dado de força aliada' : 'd20'}">${x}</b>`).join('')}</span>`; };
function grResHTML() {
  const r = GR.res; if (!r) return '';
  if (r.empate) return '<div class="gr-res"><p class="nota">Empatou muitas vezes seguidas. Pelo livro, rola de novo (LJ p. 304).</p><div class="pm-bts"><button class="bt fino" data-act="gr-rolar">Rolar de novo</button></div></div>';
  const A = r.A, B = r.B, lado = (F, d, t, g, p, l) => `<div class="gr-rl ${g >= 3 ? 'vence' : 'perde'}"><p class="gr-rn">${esc(F.nome || (l === 'a' ? 'Lado A' : 'Lado B'))}</p>
    ${grDadosHTML(d)}<p class="gr-rt">${t}</p><p class="gr-rg">${GR_GRAUS[g]}</p>
    <p class="gr-rp">Perde ${GR_PERDA[g]}%: <b>~${fmt(p.comb)} combatente${p.comb === 1 ? '' : 's'}</b>${grN(F.nav) ? ` e <b>${p.nav} navio${p.nav === 1 ? '' : 's'}</b>` : ''}</p></div>`;
  return `<div class="gr-res" aria-live="polite">
    ${r.empates.length ? `<p class="nota">${r.empates.length === 1 ? 'Deu empate' : `Deu empate ${r.empates.length} vezes`} (${r.empates.map(e => `${e.ta} × ${e.tb}`).join(', ')}): rolou de novo, como manda o livro.</p>` : ''}
    <div class="gr-rls">${lado(A, r.da, r.ta, r.ga, r.pa, 'a')}<div class="gr-rx">×<small>diferença ${r.dif}</small></div>${lado(B, r.db, r.tb, r.gb, r.pb, 'b')}</div>
    ${r.sorte ? `<p class="gr-sorte">${r.sorte === 'ambos' ? 'Os dois lados tiraram Sorte Grande: ninguém se beneficia (LJ p. 305).' : `★ Sorte Grande de <b>${esc((r.sorte === 'a' ? A : B).nome || '')}</b>: dois 20 naturais. O resultado subiu 2 graus (LJ p. 305).`}</p>` : ''}
    <p class="nota">As perdas valem para combatentes e navios. O que isso vira na história (feridos, presos, navio afundado ou tomado) é com você.</p>
    <div class="pm-bts"><button class="bt ouro" data-act="gr-mostrar">${ic('mesa:denden', 32)} Mostrar para a mesa</button><button class="bt fino" data-act="gr-rolar">Rolar de novo</button></div></div>`;
}
function grAbrir() {
  if (!souMestre()) return; grCarregar(); GR.res = null;
  Modal.abrir(`<h2>${ic('navios:canhao', 32)} Teste de Guerra <small>LJ p. 301–305</small> ${hbAjuda('Teste de Guerra')}</h2>
    <p class="nota">Para quando dois exércitos ou frotas se enfrentam e os jogadores não lutam direto. Cada lado rola 3d20, fica com os 2 maiores e soma o modificador. Só você vê até tocar em “Mostrar para a mesa”.</p>
    <div class="gr-lados">${grLadoHTML('a')}<div class="gr-vs" aria-hidden="true">×</div>${grLadoHTML('b')}</div>
    <div class="gr-conta">${grContaHTML()}</div>
    <div class="pm-bts gr-bts"><button class="bt grande ouro" data-act="gr-rolar">${ic('mesa:d20', 32)} Rolar o Teste de Guerra</button></div>
    <div class="gr-saida"></div>`, { classe: 'larga gr-modal', titulo: 'Teste de Guerra', onBind: grLigar });
}
function grLer(el) {
  const [l, k] = String(el.dataset.gr || '').split('.'); if (!GR[l] || !k) return false;
  if (el.type === 'checkbox') GR[l][k] = el.checked;
  else if (k === 'nome' || k === 'influ' || k === 'quem') GR[l][k] = el.value;
  else GR[l][k] = grN(el.value);
  if (k === 'quem' && el.value) { const j = (M.jogadores || []).find(x => x.uid === el.value); if (j) GR[l].ndCmd = grNdDoNivel(grNivelJ(j)); return 'lado'; }
  if (k === 'ndCmd') GR[l].quem = '';
  return true;
}
function grLigar(m) {
  const conta = () => { const c = m.querySelector('.gr-conta'); if (c) c.innerHTML = grContaHTML(); grGuardar();
    if (GR.res) { GR.res = null; const sd = m.querySelector('.gr-saida'), bt = m.querySelector('.gr-bts'); if (sd) sd.innerHTML = '<p class="nota">Você mudou a conta: role de novo.</p>'; if (bt) bt.hidden = false; } };
  const redesenhar = l => { const s = m.querySelector(`.gr-lado[data-lado="${l}"]`); if (s) s.outerHTML = grLadoHTML(l); conta(); };
  m.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.gr && e.target.type !== 'checkbox' && e.target.tagName !== 'SELECT') { grLer(e.target); conta(); } });
  m.addEventListener('change', e => {
    const t = e.target; if (!t.dataset) return;
    if (t.dataset.grPreset) { const l = t.dataset.grPreset, F = t.value === 'bando' ? grBando() : grForca(t.value); if (F) { GR[l] = F; redesenhar(l); } return; }
    if (t.dataset.gr) { const r = grLer(t); if (r === 'lado') redesenhar(t.dataset.gr.split('.')[0]); else conta(); }
  });
}
ACT['gr-abrir'] = () => grAbrir();
ACT['gr-rolar'] = () => {
  if (!souMestre() || !GR.a) return;
  const m = grMods(GR.a, GR.b); GR.res = Object.assign(grRolar(GR.a, GR.b, m), { A: { ...GR.a }, B: { ...GR.b }, ma: m.a, mb: m.b });
  const s = document.querySelector('.gr-modal .gr-saida'); if (s) { s.innerHTML = grResHTML(); s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  const b = document.querySelector('.gr-modal .gr-bts'); if (b) b.hidden = true;
  try { Som.tocar('dado'); } catch (e) {}
};
ACT['gr-mostrar'] = () => {
  const r = GR.res; if (!souMestre() || !r || r.empate) return;
  const lado = (F, d, t, g) => ({ nome: String(F.nome || '').slice(0, 40), d, t, g });
  const fundo = grN(r.A.nav) || grN(r.B.nav) ? 'mar' : 'terra';   // fundos da Leva 5 do GPT
  avisar('guerra', `${r.A.nome || 'Lado A'} × ${r.B.nome || 'Lado B'}`, { a: lado(r.A, r.da, r.ta, r.ga), b: lado(r.B, r.db, r.tb, r.gb), sorte: r.sorte, emp: r.empates.length, fundo })
    .then(() => { Modal.fechar(); toast('Resultado na tela de todo mundo.'); });
};

/* ───── na tela de todos: a faixa do Teste de Guerra ───── */
function grPalcoHTML(a) {
  const d = a.dados || {}, A = d.a || {}, B = d.b || {}, venceA = (A.g ?? 0) >= 3;
  const lado = (X, l) => `<div class="gr-pl ${X.g >= 3 ? 'vence' : 'perde'} gr-pl-${l}"><p class="gr-pn">${esc(X.nome || '')}</p>${grDadosHTML(X.d || [], 'grande')}
    <p class="gr-pt">${X.t ?? ''}</p><p class="gr-pg">${GR_GRAUS[X.g] || ''}</p></div>`;
  const bg = (MANIFEST.images || {})['guerra_' + (d.fundo || 'mar')] ? `style="--gr-bg:url('${img('guerra_' + (d.fundo || 'mar'))}')"` : '';
  return `<div class="cine gr-cine"><div class="cine-barra"></div><div class="cine-meio" ${bg}><div class="gr-pc">
    <p class="cine-sup">Teste de Guerra</p>
    <div class="gr-pls">${lado(A, 'a')}<div class="gr-px" aria-hidden="true">×</div>${lado(B, 'b')}</div>
    ${d.sorte && d.sorte !== 'ambos' ? `<p class="gr-psorte">★ Sorte Grande: ${esc((d.sorte === 'a' ? A : B).nome || '')}</p>` : ''}
    <p class="gr-pv">${esc((venceA ? A : B).nome || '')} vence.</p></div></div><div class="cine-barra"></div></div>`;
}
(() => { const orig = Avisos.mostrar; Avisos.mostrar = function (a) {
  if (!a || a.tipo !== 'guerra') return orig.apply(this, arguments);
  const p = $('#palco'); if (!p) return;
  p.innerHTML = `<div class="palco-in sem-caixa palco-cine"><button class="palco-x" data-act="palco-fechar" aria-label="Fechar">×</button>${grPalcoHTML(a)}</div>`; p.classList.add('on');
  Som2.evento('guerra', 'canhao');
  clearTimeout(this.t); this.t = setTimeout(() => p.classList.remove('on'), 14000);
}; })();
AVISOS_SOM.push(['guerra', 'Teste de Guerra']);

/* Painel do mestre › Comando: o botão fica logo depois do Teste de Navegação */
(() => { const orig = PainelMestre.mesa; PainelMestre.mesa = function () { const h = orig.apply(this, arguments);
  const bt = `<div class="pm-linha"><button class="bt" data-act="gr-abrir">${ic('navios:canhao', 32)} Teste de Guerra</button></div>
    <p class="nota">Batalha grande entre exércitos ou frotas, sem os jogadores lutarem direto. <small>LJ p. 301–305</small></p>`;
  return typeof h === 'string' && h.includes('<p class="pm-sub">Liberar para os jogadores</p>') ? h.replace('<p class="pm-sub">Liberar para os jogadores</p>', bt + '<p class="pm-sub">Liberar para os jogadores</p>') : h + bt; }; })();

/* Escudo do mestre › Batalha naval: cartão com as tabelas, para consultar sem abrir o livro */
(function cartaoGuerra() {
  const s = (window.ESCUDO || []).find(x => x.id === 'naval'); if (!s || s.cartoes.some(c => /Teste de Guerra/.test(c.titulo))) return;
  s.cartoes.push({ titulo: 'Teste de Guerra (combates de tripulação)', fonte: 'LJ p. 301–305', blocos: [
    { t: ['- **Quando:** batalha grande que os jogadores não lutam direto. Só o resultado é narrado.',
      '- **Como:** cada lado rola **3d20**, soma os **2 maiores** e o modificador **uma vez**. Empate: rola de novo.',
      '- **Forças aliadas:** +1 dado para cada força a mais do mesmo lado; o modificador é o da mais forte.',
      '- **Calculadora:** Painel do mestre › Comando › Teste de Guerra.'] },
    { table: [['Fator', 'Bônus'], ['Comandante com ND maior', '+1 (por 1 a 4) · +2 (por 5 ou mais)'], ['Influência', 'Supernova +1 · Shichibukai +2 · Almirante, Almirante de Frota, Yonkou +3'],
      ['Líder presente', '+2 (não soma com Influência: fica o maior)'], ['Muro · Ataque surpresa', '+5 · +3'], ['Mais combatentes · mais navios', '+2 (menos que o dobro) · +3 (o dobro ou mais)'],
      ['ND médio dos combatentes maior', '+1 (por 1 a 4) · +2 (por 5 ou mais)'], ['Canhões', '+1 a cada 10 (ninguém com 10: quem tem mais ganha +1)']] },
    { table: [['Diferença', 'Quem vence perde', 'Quem perde perde'], ['1 a 5', '35% (Vitória por pouco)', '50% (Derrota por pouco)'], ['6 a 14', '15% (Vitória)', '75% (Derrota)'], ['15 ou mais', '5% (Grande Vitória)', '90% (Grande Derrota)']] },
    { t: ['- **Sorte Grande:** dois 20 naturais entre os 3 primeiros dados sobem o resultado 2 graus (e o outro lado fica com o oposto). Se os dois lados tiverem, ninguém ganha.',
      '- **Navios menores:** se a maioria dos navios de quem tem mais é de tamanho menor, o bônus cai para +1 (o dobro ou mais) ou nada.'] }
  ] });
})();

if (window.__expor) Object.assign(window, { GR, grMods, grRolar, grResultado, grBando, grForca, grQtd, grDif, grAbrir });
