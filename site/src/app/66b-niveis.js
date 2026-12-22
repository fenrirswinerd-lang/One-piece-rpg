/* ═══════════ SUBIU DE NÍVEL: o que o personagem ganha e o que pode escolher ═══════════
   Pedido do Fenrir (21/12/2026): quando o jogador sobe de nível, o site já mostra o que ele ganha e o que pode escolher,
   para ninguém ter que caçar no Docs. Também serve para olhar outros níveis com calma ("ver, lembrar, pesquisar").
   NÃO aplica nada na ficha: só mostra, com o trecho do livro para ler ali mesmo.
   Fontes: LJ 1.3 (p. 13), Pontos de Poder (p. 36), cap. 3 (Estilos, p. 41–112), Treinamento (p. 176),
   Akuma no Mi (p. 194–225). Os itens de cada estilo saem do texto do livro no build (tools/niveis.py → CATALOGO.niveis). */
const NV_PROF = { 5: 3, 9: 4, 13: 5, 17: 6 };   // tabela Avanço de Personagem (LJ p. 13)
const NV_ESTAGIO = { 1: 'Desconhecidos', 5: 'Notoriedade Local', 9: 'Fama Regional', 13: 'Renome na Grand Line', 17: 'Fama Mundial' };
const nvEstagio = n => NV_ESTAGIO[[17, 13, 9, 5, 1].find(k => n >= k)];
const nvProf = n => 2 + [5, 9, 13, 17].filter(k => n >= k).length;
const NIV = { f: null, n: 1, est: null, novo: null, extra: '' };

/* estilos da ficha → ids do catálogo ("Lutador 4/Ninja 1" → [{id:'lutador', nv:4}, {id:'ninja', nv:1}]) */
function nvEstilos(f) {
  const N = (window.CATALOGO || {}).niveis || {}, tot = num(f && f.nivel) || 1, chave = s => sem(s).replace(/[-–]/g, ' ').replace(/\s+/g, ' ');
  const l = estilosDe(f && f.estilo).map(e => { const k = chave(e.estilo), id = Object.keys(N).find(i => k.includes(chave(i)) || k.includes(chave(N[i].nome)));
    return id ? { id, nome: N[id].nome, nv: e.nv, dv: N[id].dv } : null; }).filter(Boolean);
  if (l.length === 1 && !l[0].nv) l[0].nv = tot;
  return l;
}
/* Akuma no Mi: o que chega em cada nível, pelo tipo da fruta e do usuário (LJ p. 194–195, 211–212, 219, 225) */
function nvFruta(f, n) {
  if (!f || !f.temFruta) return [];
  const cat = sem((f.akumaCat || '') + ' ' + (f.akumaTipo || '')), out = [], av = /avanc/.test(cat), mit = /mitic/.test(cat), zoan = /zoan/.test(cat) && !mit;   // a ficha às vezes põe tudo no Tipo ("Paramecia (Avançado)")
  const livro = ((window.CATALOGO || {}).frutas || []).find(x => sem(x.nome) === sem(f.akuma) || sem(f.akuma).includes(sem(x.nome).replace(/ no mi$/, '')));
  const doLivro = (livro && livro.resumo ? livro.resumo.linhas : []).find(r => parseInt(r[0], 10) === n);
  const ex = doLivro ? ` A do livro (${esc(livro.nome)}): ${esc(doLivro[2])}${doLivro[5] && doLivro[5] !== '-' ? `; auxiliar: ${esc(doLivro[5])}` : ''}.` : '';
  if (zoan) { if ([1, 3, 6, 9, 12].includes(n)) out.push({ n: 'Point da Zoan', t: 'Escolha ou crie um Point (transformação parcial da forma híbrida). A Técnica de um Point só vale a partir do nível do grau dela.' + ex, pg: 219, esc: true }); return out; }
  const grau = mit ? { 1: 1, 3: 2, 6: 3, 9: 4, 12: 5 }[n] : { 1: 1, 3: 2, 6: 3, 9: 4, 12: 5, 16: 6, 20: 7 }[n];
  if (grau) {
    const req = mit ? '' : grau === 4 || grau === 5 ? (av ? '' : ' Só para usuário avançado.') : grau >= 6 ? ' Precisa do Estágio Desperto.' : '';
    out.push({ n: `Técnica da fruta de ${grau}º grau`, t: `Você cria a Técnica com o mestre aprovando.${req}${ex}`, pg: mit ? 225 : 194, esc: true });
  }
  const aux = mit ? [6, 12] : av ? [1, 6, 12] : [6];
  if (aux.includes(n)) out.push({ n: 'Técnica Auxiliar da fruta', t: 'Não causa dano direto: condições e efeitos. Você cria com o mestre aprovando.', pg: mit ? 225 : 195, esc: true });
  if (/logia/.test(cat) && n === 6) out.push({ n: 'Intangibilidade completa', t: 'O corpo de elemento passa a funcionar sempre, sem precisar da reação.', pg: 211 });
  return out;
}
/* o que vem com todo nível de personagem */
function nvGerais(f, n, dv) {
  const out = [], con = num(f && f.conMod);
  if (n > 1) out.push({ n: `+1 Dado de Vida${dv ? ' (' + dv + ')' : ''}`, t: `Role e some seu modificador de Constituição${con != null ? ' (' + sg(con) + ')' : ''} aos PV máximos. Se a Constituição ficou par, +1 PV por nível.`, pg: 13 });
  out.push({ n: `Pontos de Poder: ${4 * n} no máximo`, t: `São 4 por nível de personagem${n > 1 ? ' (+4 agora)' : ''}.`, pg: 36 });
  if (NV_PROF[n]) out.push({ n: `Bônus de Proficiência: +${NV_PROF[n]}`, t: 'Vale para ataques, Técnicas, Salvaguardas e perícias em que você é proficiente.', pg: 13 });
  if (n % 2 === 0 && n <= 10) out.push({ n: '+3 Pontos de Treinamento', t: 'Para aprender os treinamentos do capítulo 5. Dá para guardar e juntar.', pg: 176, esc: true });
  return out;
}
function nvItemHTML(x, est, feito) {
  const ops = (x.ops || []).length ? `<p class="nv-ops">Opções: ${x.ops.map(o => esc(o.n)).join(' · ')}</p>` : '', ponto = /pontos de treinamento/i.test(x.n);
  const ler = x.k === 'tec' || x.k === 'aux' ? 'Ver a Técnica do livro' : 'Ler tudo', tag = !x.esc ? '' : feito ? ' <span class="nv-tag novo">já na sua ficha</span>' : ponto ? ' <span class="nv-tag guarda">dá para guardar</span>' : ' <span class="nv-tag">você escolhe</span>';
  const tit = `<b>${esc(x.n)}</b>${x.pai ? ` <small>parte de “${esc(x.pai)}”</small>` : ''}${x.k === 'repete' ? ' <small>de novo</small>' : ''}${tag}`, corpo = `${x.t ? `<p class="nv-t">${esc(x.t)}</p>` : ''}${ops}
    ${est || x.pg ? `<details class="nv-ler" data-n="${esc(x.n)}" data-pai="${esc(x.pai || '')}" data-pg="${x.pg || ''}" data-est="${esc(est || '')}" data-k="${esc(x.k || '')}" data-txt="${esc(x.t || '')}"><summary>${ler}${x.pg ? ` <small>LJ p. ${x.pg}</small>` : ''}</summary><div class="nv-txt"><p class="nota">Abrindo…</p></div></details>` : ''}`;
  return feito && x.esc ? `<li class="nv-it feito"><details><summary class="nv-n">${tit}</summary>${corpo}</details></li>` : `<li class="nv-it ${x.esc && !ponto ? 'esc' : ''}"><p class="nv-n">${tit}</p>${corpo}</li>`;
}
function nvModalHTML() {
  const f = NIV.f, n = NIV.n, N = (window.CATALOGO || {}).niveis || {}, Ls = nvEstilos(f), tot = num(f.nivel) || 1;
  if (!NIV.est || !Ls.some(e => e.id === NIV.est)) NIV.est = (Ls[0] || {}).id || null;
  const E = Ls.find(e => e.id === NIV.est), k = E ? (E.nv || tot) + (n - tot) : null, D = E ? N[E.id] : null;
  const itens = D && k >= 1 && k <= 20 ? D.itens.filter(x => x.nv === k) : [];
  const fr = nvFruta(f, n), ger = nvGerais(f, n, E && E.dv), est = nvEstagio(n), novoEst = n > 1 && NV_ESTAGIO[n];
  const sub = NIV.novo && NIV.novo.para > NIV.novo.de + 1 ? `<p class="nota">Você subiu do nível ${NIV.novo.de} para o ${NIV.novo.para}: use as setas para ver cada nível.</p>` : '';
  return `<h2>${ic('poderes:subir_nivel', 32)} Nível ${n} <small>${n === tot ? 'o seu nível agora' : n > tot ? 'ainda vem' : 'já passou'}</small></h2>
    ${sub}
    <nav class="nv-nav" aria-label="Escolher o nível"><button class="bt fino" data-act="nv-ir" data-n="${n - 1}" ${n <= 1 ? 'disabled' : ''}>◂ Nível ${n - 1}</button>
      <span class="nv-est">Estágio: <b>${esc(est)}</b>${novoEst ? ' <span class="nv-tag novo">começa agora</span>' : ''} <small>LJ p. 13</small></span>
      <button class="bt fino" data-act="nv-ir" data-n="${n + 1}" ${n >= 20 ? 'disabled' : ''}>Nível ${n + 1} ▸</button></nav>
    ${Ls.length > 1 ? `<div class="chips nv-chips">${Ls.map(e => `<button class="chip ${e.id === NIV.est ? 'on' : ''}" data-act="nv-est" data-e="${e.id}">${esc(e.nome)} ${e.nv || ''}</button>`).join('')}</div>
      <p class="nota">Multiestilo: cada nível novo vai para um estilo só. Aqui você vê o que ${esc(E ? E.nome : '')} dá no ${k}º nível dele.</p>` : ''}
    ${typeof fpAnotarHTML === 'function' ? fpAnotarHTML(f, n, E, k, itens, fr) : ''}
    ${D ? `<section class="nv-sec"><h3>${ic('modos:regras', 32)} Do seu estilo: ${esc(D.nome)} <small>${k}º nível${D.exclusivo ? ' · estilo exclusivo 2.1' : ''}</small></h3>
      ${itens.length ? `<ul class="nv-lista">${itens.map(x => nvItemHTML(x, D.exclusivo ? E.id : '', fpFeito(f, n, E, k, x))).join('')}</ul>` : '<p class="nota">Neste nível o estilo não traz característica nova: valem os ganhos de todo nível, logo abaixo.</p>'}</section>`
    : `<p class="nota">Não reconheci o estilo da ficha (“${esc(f.estilo || 'vazio')}”). Os ganhos de todo nível estão abaixo; o do estilo fica no livro, cap. 3.</p>`}
    ${fr.length ? `<section class="nv-sec"><h3>${ic('itensop:akuma_no_mi', 32)} Da Akuma no Mi${f.akuma ? ': ' + esc(f.akuma) : ''}</h3><ul class="nv-lista">${fr.map(x => nvItemHTML(x, '', fpFeito(f, n, E, k, x, true))).join('')}</ul></section>` : ''}
    ${typeof fpFrutaNivel === 'function' ? fpFrutaNivel(n, f) : ''}
    <section class="nv-sec"><h3>${ic('poderes:subir_nivel', 32)} De todo nível</h3><ul class="nv-lista">${ger.map(x => nvItemHTML(x, '')).join('')}</ul></section>
    <p class="nota">Nada aqui muda a sua ficha sozinho. Na dúvida, vale o livro e o mestre.${n === 4 || n === 8 || n === 12 || n === 16 ? ' Multiestilo e Maestrias: LJ p. 113 e 117, se o mestre usar.' : ''}</p>${NIV.extra || ''}`;
}
/* "Ler tudo": o texto do livro (ou do estilo exclusivo, ou a Técnica do catálogo), só quando abre */
function nvTexto(d) {
  const X = (window.CATALOGO || {}).extra || {}, nome = d.n, pai = d.pai, k = d.k;
  if (k === 'tec' || k === 'aux') {
    const nomes = (d.txt.match(/A do livro: (.*?)\. Ou crie/) || [])[1] || '';
    const tecs = nomes.split(' ou ').map(s => s.replace(/\s*\([^)]*\)$/, '').trim()).filter(Boolean);
    const todas = (X.livro || []).concat(X.estilos || []).flatMap(e => (e.blocos || []).filter(b => b.k === 'tec'));
    const h = tecs.map(t => { const b = todas.find(x => sem(x.nome) === sem(t)); if (!b) return '';
      const desc = Array.isArray(b.desc) ? b.desc : (() => { try { return JSON.parse(String(b.desc).replace(/'/g, '"')); } catch (e) { return [String(b.desc || '')]; } })();
      return `<div class="nv-tec"><p><b>${esc(b.nome)}</b> <small>${b.grau ? b.grau + 'º grau · ' : ''}${b.pp} PP · ${esc(b.duracao || '')} · ${esc(b.alcance || '')}</small></p>
        ${b.req ? `<p class="nota">Requisito: ${esc(b.req)}${b.dano ? ' · ' + esc(b.dano) : ''}</p>` : ''}${desc.map(p => `<p>${esc(p)}</p>`).join('')}</div>`; }).join('');
    return Promise.resolve(h || '<p class="nota">Essa Técnica não está no catálogo do site. Veja no livro.</p>');
  }
  if (d.est) {   // estilo exclusivo 2.1: o texto está no catálogo
    const e = (X.estilos || []).find(x => x.id === d.est), b = e && (e.blocos || []).find(x => x.k === 'regra' && sem(x.t) === sem(pai || nome));
    const ps = b ? b.p.filter(p => typeof p === 'string') : [];
    return Promise.resolve(ps.length ? ps.map(p => `<p>${esc(p)}</p>`).join('') : '<p class="nota">Não achei o texto completo.</p>');
  }
  if (!d.pg) return Promise.resolve('');
  if (!window.LIVRO && !window.LIVRO_URL) return Promise.resolve(`<p class="nota">Nesta prévia o texto do livro não vem junto (é grande demais). No site, ele aparece aqui. Página: LJ p. ${+d.pg}.</p>`);
  return livCarregar().then(() => {
    const L = window.LIVRO.LJ, pg = +d.pg, alvo = sem(pai || nome);
    let ps = L.p.filter(x => Math.abs(x[0] - pg) <= 1 && sem(L.tit[x[1]] || '') === alvo);
    if (pai) { const so = ps.filter(x => sem(x[2]).includes(sem(nome))); if (so.length) ps = so; }
    if (!ps.length) ps = L.p.filter(x => x[0] === pg).slice(0, 4);
    return ps.map(x => `<p>${esc(x[2])}</p>`).join('') + `<p><button class="link" data-act="liv-pag" data-s="LJ" data-p="${pg}">Abrir a página ${pg} inteira</button></p>`;
  }, () => '<p class="nota">Não deu para abrir o livro agora.</p>');
}
function nvLigar(m) {
  m.addEventListener('toggle', e => {
    const d = e.target; if (!d.classList || !d.classList.contains('nv-ler') || !d.open || d.dataset.ok) return;
    d.dataset.ok = '1'; nvTexto(d.dataset).then(h => { const c = d.querySelector('.nv-txt'); if (c) c.innerHTML = h; });
  }, true);
}
function nvAbrir(f, n, o = {}) {
  if (!f) return;
  NIV.extra = o.extra || ''; NIV.f = f; NIV.n = Math.max(1, Math.min(20, n || num(f.nivel) || 1)); if (o.est) NIV.est = o.est;
  const desenhar = () => Modal.abrir(nvModalHTML(), { classe: 'larga nv-modal', titulo: 'O que o nível dá', onBind: nvLigar });
  if (window.CATALOGO) return desenhar();
  Modal.abrir('<p class="vazio-li">Abrindo o livro…</p>', { titulo: 'O que o nível dá' });
  catCarregar().then(desenhar, () => Modal.abrir('<p>Não deu para abrir o catálogo agora. Tente de novo daqui a pouco.</p>', { titulo: 'O que o nível dá' }));
}
ACT['nv-ir'] = el => { NIV.n = Math.max(1, Math.min(20, +el.dataset.n)); Modal.abrir(nvModalHTML(), { classe: 'larga nv-modal', titulo: 'O que o nível dá', onBind: nvLigar }); };
ACT['nv-est'] = el => { NIV.est = el.dataset.e; ACT['nv-ir']({ dataset: { n: NIV.n } }); };
ACT['nv-abrir'] = el => { const f = minhaFicha(); if (!f) return toast('Sua ficha ainda não foi lida.'); nvAbrir(f, +el.dataset.n || num(f.nivel)); };

/* ───── o jogador subiu: o cartão aparece uma vez, quando a ficha relida mostra nível maior ───── */
const nvChave = () => 'nv-visto-' + Eu.uid;
function nvGuardar(f) { lembrar(nvChave(), JSON.stringify({ n: num(f.nivel) || 1, e: f.estilo || '', at: (f.attrs || []).map(a => a.v) })); }
function nvConferir() {
  if (!Eu.uid || souMestre()) return;
  const f = minhaFicha(); if (!f || !num(f.nivel)) return;
  let v = null; try { v = JSON.parse(lembrar(nvChave()) || 'null'); } catch (e) { v = null; }
  const n = num(f.nivel);
  if (!v) return nvGuardar(f);   // primeira vez neste aparelho: só anota
  if (n < v.n) return nvGuardar(f);
  if (n > v.n && !document.getElementById('nv-card')) {
    NIV.novo = { de: v.n, para: n, e: v.e, at: v.at };
    const ant = estilosDe(v.e), ag = estilosDe(f.estilo), subiu = ag.find(x => { const a = ant.find(y => sem(y.estilo) === sem(x.estilo)); return !a || (x.nv || 0) > (a.nv || 0); });
    if (subiu && ag.length > 1) { const id = (nvEstilos(f).find(e => sem(e.nome) === sem(subiu.estilo)) || {}).id; if (id) NIV.est = id; }
    const c = Object.assign(document.createElement('div'), { id: 'nv-card', className: 'nv-card' });
    c.setAttribute('role', 'status');
    c.innerHTML = `<div class="nv-cx">${ic('poderes:subir_nivel', 64)}<div class="nv-cc"><p class="nv-ct">Você subiu para o nível ${n}!</p><p>Veja o que ganha, o que pode escolher e o que falta anotar na ficha.</p>
      <div class="linha-bts"><button class="bt ouro" data-act="nv-card-ver">Ver o que ganho</button></div></div><button class="nv-x" data-act="nv-card-x" aria-label="Fechar">×</button></div>`;
    document.body.appendChild(c);
    try { Som.tocar('nivel'); } catch (e) {}
  }
}
ACT['nv-card-ver'] = () => { const f = minhaFicha(), c = document.getElementById('nv-card'); if (c) c.remove(); if (!f) return; nvGuardar(f); nvAbrir(f, NIV.novo ? NIV.novo.para : num(f.nivel)); };
ACT['nv-card-x'] = () => { const f = minhaFicha(), c = document.getElementById('nv-card'); if (c) c.remove(); if (f) nvGuardar(f); NIV.novo = null; };
Mesa.on(ch => { if (ch === 'jogadores') setTimeout(nvConferir, 300); });

/* Ficha do jogador: atalho para o guia (o nível de agora e o que vem no próximo) */
(() => { const orig = JOG.ficha; JOG.ficha = function (j, f) { const h = orig.apply(this, arguments); if (!f || !num(f.nivel)) return h;
  const n = num(f.nivel), bar = `<div class="nv-barra">${ic('poderes:subir_nivel', 32)}<span>Nível ${n} · ${esc(nvEstagio(n))}</span>
    <button class="bt fino" data-act="nv-abrir" data-n="${n}">O que o nível ${n} me deu</button>${n < 20 ? `<button class="bt fino" data-act="nv-abrir" data-n="${n + 1}">O que vem no ${n + 1}</button>` : ''}</div>`;
  return h.replace(/(<p class="nota" id="jg-status">[\s\S]*?<\/p>)/, '$1' + bar); }; })();

/* Grupo do mestre: o aviso "subiu de nível" abre o mesmo guia, com o estilo de cada um */
ACT['pc-subiu'] = el => { const p = pcPorId(el.dataset.id); if (!p || !p.subiu) return;
  NIV.novo = { de: +p.subiu.de, para: +p.subiu.para }; NIV.est = null;
  nvAbrir(p.sheet, +p.subiu.para, { extra: `<p class="nota">${esc(nomePC(p))} subiu do nível ${p.subiu.de} para o ${p.subiu.para}. Quem anota é o jogador, na ficha do Docs; o site só avisa e relê.</p>
    <div class="linha-bts"><button class="bt bom" data-act="pc-subiu-ok" data-id="${p.id}">Já vi</button></div>` }); };

if (window.__expor) Object.assign(window, { NIV, nvEstilos, nvFruta, nvGerais, nvAbrir, nvConferir, nvModalHTML, minhaFicha, gravarEu, lembrar, catCarregar, Eu, S, Store });
