/* ═══════════ A FICHA DO DOCS MAIS PERTO ═══════════
   1) O que mudou: a cada releitura, o site compara com a leitura anterior e lista a diferença.
   2) O que anotar: ao subir de nível, mostra em que aba e célula da ficha 2.0 vai cada coisa e confere o que já está lá.
      Na ficha modelo, PV, PP, Proficiência, Dados de Vida e Pontos de Treinamento são fórmulas: mudam sozinhos com o nível (Valores, G7).
   3) A planilha de verdade dentro do site (é o Google dentro de um quadro, com a conta da própria pessoa) ou numa janela ao lado.
   4) O PDF da Akuma no Mi: o site separa as Técnicas por grau e mostra a certa na subida de nível. Só o dono e o mestre leem. */
const FP_ATR = { FOR: 'Força', DES: 'Destreza', CON: 'Constituição', SAB: 'Sabedoria', PRE: 'Presença', VON: 'Vontade' };
const FP_NV = { 1: 1, 2: 3, 3: 6, 4: 9, 5: 12, 6: 16, 7: 20 };   // grau → nível (LJ p. 194)
const fpTxt = v => v == null || v === '' ? '—' : typeof v === 'number' ? fmt(v) : String(v);

/* ───── 1) o que mudou ───── */
function fichaMudou(a, b) {
  if (!a || !b) return []; const L = [];
  const n = (t, x, y) => { if ((num(x) ?? null) !== (num(y) ?? null)) L.push({ t, a: fpTxt(num(x)), b: fpTxt(num(y)) }); }, s = (t, x, y) => { if (sem(x || '') !== sem(y || '')) L.push({ t, a: fpTxt(x), b: fpTxt(y) }); };
  const l = (t, x, y) => { const X = (x || []).filter(Boolean), Y = (y || []).filter(Boolean), kx = X.map(sem), ky = Y.map(sem); Y.forEach((v, i) => { if (!kx.includes(ky[i])) L.push({ t, novo: v }); }); X.forEach((v, i) => { if (!ky.includes(kx[i])) L.push({ t, saiu: v }); }); };
  n('Nível', a.nivel, b.nivel); n('PV máximo', (a.pv || {}).max, (b.pv || {}).max); n('PP máximo', (a.pp || {}).max, (b.pp || {}).max); n('CR', a.cr, b.cr); n('Proficiência', a.prof, b.prof);
  (b.attrs || []).forEach(y => { const x = (a.attrs || []).find(q => q.n === y.n); if (x) { n(FP_ATR[y.n] || y.n, x.v, y.v); if (!!x.prof !== !!y.prof) L.push(y.prof ? { t: 'Salvaguarda treinada', novo: FP_ATR[y.n] } : { t: 'Salvaguarda treinada', saiu: FP_ATR[y.n] }); } });
  s('Estilo de luta', a.estilo, b.estilo); s('Espécie', a.especie, b.especie); s('Profissão', a.profissao, b.profissao); s('Graduação', a.graduacao, b.graduacao); s('Akuma no Mi', a.akuma, b.akuma); s('Alcunha', a.alcunha, b.alcunha);
  const tec = f => [...(f.tecEstilo || []), ...(f.tecAkuma || [])].flatMap(x => [x.combate, x.auxiliar]), per = f => (f.pericias || []).filter(p => p.prof).map(p => p.n);
  l('Técnica', tec(a), tec(b)); l('Característica', [...(a.caracteristicas || []), ...(a.hb || [])], [...(b.caracteristicas || []), ...(b.hb || [])]); l('Poder da fruta', a.poderes, b.poderes); l('Perícia treinada', per(a), per(b));
  l('Arma', (a.armas || []).map(x => x.nome), (b.armas || []).map(x => x.nome)); l('Item', (a.itens || []).map(x => x.nome), (b.itens || []).map(x => x.nome)); l('Traço', a.tracos, b.tracos); l('Singularidade', a.singularidades, b.singularidades); l('Defeito', a.defeitos, b.defeitos);
  n('Dinheiro (฿)', a.dinheiro, b.dinheiro); n('Recompensa (฿)', a.recompensa, b.recompensa); n('Treinamento gasto', a.ptGastos, b.ptGastos); n('Pontos de Haki', (a.haki || {}).pa, (b.haki || {}).pa); s('Estágio de Haki', (a.haki || {}).estagio, (b.haki || {}).estagio);
  return L.slice(0, 60);
}
const fpChave = () => 'jg-mudou-' + alvoUid();
const fpLeUlt = () => { try { return JSON.parse(lembrar(fpChave()) || 'null'); } catch (e) { return null; } };
function fpMudouHTML() {
  const u = fpLeUlt(); if (!u) return ''; const q = new Date(u.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  if (!u.L.length) return `<p class="nota fp-nada">Na última leitura (${q}) nada tinha mudado na planilha.</p>`;
  return `<details class="fp-mudou" open><summary>O que mudou na última leitura <b>${u.L.length}</b> <small>${q}</small></summary><ul>${u.L.map(x => `<li class="${x.novo ? 'novo' : x.saiu ? 'saiu' : ''}"><span>${esc(x.t)}</span>${x.novo ? `<b>+ ${esc(x.novo)}</b>` : x.saiu ? `<b>− ${esc(x.saiu)}</b>` : `<i>${esc(x.a)}</i> → <b>${esc(x.b)}</b>`}</li>`).join('')}</ul></details>`;
}

/* ───── 2) o que anotar neste nível, e o que já está na ficha ───── */
function fpAnotar(f, n, E, k, itens, fr) {
  const tot = num(f.nivel) || 1, L = [], tudo = [...(f.caracteristicas || []), ...(f.hb || []), ...(f.poderes || []), ...(f.singularidades || [])].map(sem);
  const tem = nome => { const a = sem(nome).replace(/\([^)]*\)/g, '').trim(); return tudo.some(b => b.includes(a) || (b.length > 5 && a.includes(b))); };
  const cel = (lista, g, aux) => { const r = (lista || []).find(x => x.grau === g); return !!(r && (aux ? r.auxiliar : r.combate)); };
  L.push({ t: `Nível ${n}`, o: 'Valores, G7', ok: tot >= n });
  itens.forEach(x => {
    const g = +((x.n.match(/(\d)º grau/i) || [])[1] || 0);
    if (/aumento no valor de atributo/i.test(x.n)) { const v = NIV.novo && NIV.novo.at; L.push({ t: 'Aumento de atributo', o: 'Valores, G15 a T19', ok: v ? (f.attrs || []).some((a, i) => num(a.v) !== num(v[i])) : null }); }
    else if (x.k === 'tec' && g) L.push({ t: x.n, o: `Estilo de Combate, Q${4 + g} (e o cartão dela embaixo)`, ok: cel(f.tecEstilo, g) });
    else if (x.k === 'aux') { const li = { 1: 1, 6: 3, 12: 5 }[k]; L.push({ t: 'Técnica Auxiliar do estilo', o: li ? `Estilo de Combate, X${4 + li}` : 'Estilo de Combate, coluna X', ok: li ? cel(f.tecEstilo, li, true) : null }); }
    else if (x.k !== 'parte') L.push({ t: x.n, o: 'Estilo de Combate, Características (B21 a B34)', ok: tem(x.n), copia: x.n });
  });
  fr.forEach(x => {
    const g = +((x.n.match(/(\d)º grau/i) || [])[1] || 0);
    if (g) L.push({ t: x.n, o: `Akuma no Mi, Q${4 + g} (e o cartão dela embaixo)`, ok: cel(f.tecAkuma, g) });
    else if (/auxiliar/i.test(x.n)) { const li = { 1: 1, 6: 3, 12: 5 }[n]; L.push({ t: x.n, o: li ? `Akuma no Mi, X${4 + li}` : 'Akuma no Mi, coluna X', ok: li ? cel(f.tecAkuma, li, true) : null }); }
    else L.push({ t: x.n, o: 'Akuma no Mi, coluna B', ok: null });
  });
  if (n % 2 === 0 && n <= 10) { const livre = num(f.pt) != null ? num(f.pt) - (num(f.ptGastos) || 0) : null; L.push({ t: livre > 0 ? `Pontos de Treinamento: ${livre} livre${livre > 1 ? 's' : ''}` : 'Pontos de Treinamento', o: 'Personalização e Inventário, Treinamentos. Dá para guardar', ok: livre != null && livre <= 0 ? true : null, guarda: livre > 0 ? livre : 0 }); }
  return L;
}
/* este item já está na ficha? (usado no guia do nível: escolha feita fica recolhida) */
const fpFeito = (f, n, E, k, x, fruta) => n <= (num(f.nivel) || 1) && (fpAnotar(f, n, E, k, fruta ? [] : [x], fruta ? [x] : [])[1] || {}).ok === true;
function fpAnotarHTML(f, n, E, k, itens, fr) {
  const tot = num(f.nivel) || 1, L = fpAnotar(f, n, E, k, itens, fr), ja = n <= tot, falta = L.filter(x => x.ok === false).length, livre = (L.find(x => x.guarda) || {}).guarda || 0, est = x => !ja ? '' : x.ok === true ? 'ok' : x.ok === false ? 'falta' : x.guarda ? 'guarda' : 'ver';
  const M_ = { ok: ['✓', 'já está'], falta: ['○', 'falta'], guarda: ['+', 'dá para guardar'], ver: ['·', 'o site não consegue conferir este'], '': ['·', ''] }, exp = `Mudou o nível em <b>Valores, G7</b>, a ficha já calcula sozinha: PV, PP, Proficiência, Dados de Vida e Pontos de Treinamento.`;
  return `<details class="fp-anotar" ${ja ? 'open' : ''}><summary>${ic('modos:regras', 32)} ${ja ? `${falta ? `Na sua ficha do Docs <b>falta${falta > 1 ? 'm' : ''} ${falta}</b>` : `<b class="ok">Obrigatório concluído</b>`}${livre ? ` <span class="fp-livre">${livre} ponto${livre > 1 ? 's' : ''} livre${livre > 1 ? 's' : ''}</span>` : ''}` : 'O que você vai escrever na ficha'}</summary>
    ${falta || !ja ? `<p class="nota">${exp} O resto é com você:</p>` : `<details class="fp-exp"><summary>O que a ficha calcula sozinha</summary><p class="nota">${exp}</p></details>`}
    <ul>${L.map(x => `<li class="${est(x)}"><span class="fp-m" aria-label="${M_[est(x)][1]}" title="${M_[est(x)][1]}">${M_[est(x)][0]}</span><div><b>${esc(x.t)}</b><small>${esc(x.o)}${est(x) === 'ver' ? ' (confira você: daqui eu não consigo ver)' : ''}</small></div>${x.copia && x.ok === false ? `<button class="bt fino" data-act="fp-copiar" data-t="${esc(x.copia)}">Copiar o nome</button>` : ''}</li>`).join('')}</ul>
    ${fpMeu(f) ? `<div class="linha-bts">${fpBts()}<button class="bt bom fino" data-act="jg-atualizar">Reler a ficha</button></div>` : ''}</details>`;
}
const fpMeu = f => !!f && (!souMestre() || alvoUid() !== Eu.uid) && !!(eu() || {}).fichaJson;   // no Grupo do mestre a ficha é de outra pessoa
ACT['fp-copiar'] = el => { const t = el.dataset.t; try { navigator.clipboard.writeText(t).then(() => toast(`Copiado: ${esc(t)}`, { tipo: 'bom' }), () => toast('Não consegui copiar.')); } catch (e) { toast('Não consegui copiar.'); } };

/* ───── 3) a planilha de verdade, dentro do site ou ao lado ───── */
const fpUrl = (extra = '') => { const l = (eu() || {}).link || '', id = idDoLink(l), g = (l.match(/[#&?]gid=(\d+)/) || [])[1]; return id ? `https://docs.google.com/spreadsheets/d/${id}/edit${extra}${g ? '#gid=' + g : ''}` : null; };
const fpBts = () => fpUrl() ? `<button class="bt fino" data-act="fp-dentro">Abrir a planilha aqui</button><button class="bt fino" data-act="fp-lado">Abrir numa janela ao lado</button>` : '';
ACT['fp-lado'] = () => { const u = fpUrl(); if (!u) return toast('Cole o link da planilha primeiro.'); const w = Math.round(screen.availWidth * 0.52); window.open(u, 'ficha-docs', `popup=yes,width=${w},height=${screen.availHeight},left=${screen.availWidth - w},top=0`); };
ACT['fp-dentro'] = () => {
  const u = fpUrl('?rm=minimal'); if (!u) return toast('Cole o link da planilha primeiro.'); let d = $('#fp-dock'); if (d) { d.remove(); if (d.dataset.u === u) return; }
  d = Object.assign(document.createElement('aside'), { id: 'fp-dock', className: 'fp-dock' }); d.dataset.u = u; d.setAttribute('aria-label', 'Planilha da ficha');
  d.innerHTML = `<header>${ic('modos:regras', 32)}<b>Sua planilha</b><button class="bt bom fino" data-act="jg-atualizar">Reler a ficha</button><button class="bt fino" data-act="fp-larga">Largura toda</button><button class="bt-ic mini" data-act="fp-fechar" aria-label="Fechar a planilha">×</button></header>
    <iframe src="${esc(u)}" title="Planilha da ficha no Google" allow="clipboard-read; clipboard-write"></iframe>
    <p class="nota">É a planilha de verdade: o que você escreve aqui fica salvo no Google. Depois clique em <b>Reler a ficha</b>. Apareceu em branco ou só para ler? Entre na sua conta Google neste navegador ou use <button class="link" data-act="fp-lado">a janela ao lado</button>.</p>`;
  document.body.appendChild(d); Modal.fechar();
};
ACT['fp-larga'] = el => { const d = $('#fp-dock'); if (d) el.textContent = d.classList.toggle('larga') ? 'Metade da tela' : 'Largura toda'; };
ACT['fp-fechar'] = () => { const d = $('#fp-dock'); if (d) d.remove(); };

/* ───── 4) o PDF da Akuma no Mi ───── */
function frutaDoPdf(pgs) {   // modelo 2.0 das frutas: "1º" / "Grau" / NOME / texto / "2" / "Pontos de Poder" / Duração…
  const L = []; pgs.forEach((ls, i) => ls.forEach((t, k) => { if (!(k === 0 && /^\d{1,3}$/.test(t))) L.push({ p: i + 1, t: t.trim() }); }));
  const up = t => t.length > 2 && t === t.toUpperCase() && /[A-ZÀ-Ú]{2}/.test(t), nome = (L.find(x => /\bno mi\b/i.test(x.t)) || {}).t || '', secs = [], tecs = [], tab = []; let cur = null;
  const junta = ls => ls.reduce((o, t) => { const u = o[o.length - 1]; if (u && !/[.!?:;”"]$/.test(u)) o[o.length - 1] = u + ' ' + t; else if (u && !/^[A-ZÀ-Ú“"\d+•-]/.test(t)) o[o.length - 1] = u + ' ' + t; else o.push(t); return o; }, []);
  for (let i = 0; i < L.length; i++) {
    const t = L[i].t, t1 = (L[i + 1] || {}).t || '', t2 = (L[i + 2] || {}).t || ''; let m;
    if ((m = t.match(/^(\d+)º (\d)º Grau (.+)$/i))) { tab.push({ nv: +m[1], g: +m[2], r: m[3] }); continue; }
    if ((m = t.match(/^(\d)º$/)) && /^grau$/i.test(t1)) { cur = { g: +m[1], n: t2, p: L[i].p, d: [] }; tecs.push(cur); i += 2; continue; }
    if ((m = t.match(/^(\d)º\s*grau$/i)) && up(t1)) { cur = { g: +m[1], n: t1, p: L[i].p, d: [] }; tecs.push(cur); i += 1; continue; }
    if (/^t[ée]cnica$/i.test(t) && /^auxiliar$/i.test(t1)) { cur = { g: 0, n: t2, p: L[i].p, d: [] }; tecs.push(cur); i += 2; continue; }
    if (up(t) && /^t[ée]cnicas?\b/i.test(t)) { cur = null; continue; }
    if (up(t) && /^(aspectos? inatos?|manifesta|estágio|desperto|despertar|forma|points?\b|regras?|limita|fraquezas?)/i.test(t)) { cur = { t, p: L[i].p, l: [] }; secs.push(cur); continue; }
    if (!cur) continue;
    if (cur.l) { cur.l.push(t); continue; }
    if (/^\d{1,2}$/.test(t) && /^pontos? de poder/i.test(t1)) { cur.pp = +t; i++; continue; }
    if (cur.pp != null && (m = t.match(/^(Duração|Alcance|Requisitos?|Dano|Ataque Combinado)\s+(.+)$/))) { cur[/^dura/i.test(m[1]) ? 'dur' : /^alc/i.test(m[1]) ? 'alc' : /^req/i.test(m[1]) ? 'req' : /^dano/i.test(m[1]) ? 'dano' : 'comb'] = m[2]; cur.fim = 1; continue; }
    if (cur.fim) { continue; }
    cur.d.push(t);
  }
  tecs.forEach(x => { const q0 = x.n.match(/\s*\([^)]*partir do (\d+)º n[ií]vel\)/i); if (q0) x.n = x.n.replace(q0[0], ''); x.d = junta(x.d); delete x.fim; const r = tab.find(q => x.g ? q.g === x.g : sem(q.r).includes(sem(x.n))); x.nv = q0 ? +q0[1] : r ? r.nv : x.g ? FP_NV[x.g] : null; if (x.n === x.n.toUpperCase()) x.n = x.n.toLowerCase().replace(/(^|[\s\-(:])([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase()); });
  secs.forEach(x => { x.l = junta(x.l); x.t = x.t.charAt(0) + x.t.slice(1).toLowerCase(); });
  /* Zoan: em alguns níveis vem um Point, que está na tabela e explicado num parágrafo */
  const pts = tab.map(r => ({ nv: r.nv, n: (r.r.match(/^([^\d-]*?point[^\d-]*?)(?=\s+[-\d]|$)/i) || [])[1] })).filter(x => x.n).map(x => { const k = sem(x.n), ps = secs.flatMap(q => q.l), i = ps.findIndex(q => sem(q).startsWith(k)); let d = []; if (i >= 0) { d = [ps[i]]; for (let j = i + 1; j < ps.length && !/^[^:.]{3,40}point\b/i.test(ps[j]) && d.length < 8; j++) d.push(ps[j]); } return { ...x, d }; });
  return { nome, secs, tecs, pts };
}
const fpFruta = () => { const p = notas().fruta; if (!p) return null; if (FP.id !== p.arq) { FP.id = p.arq; try { FP.j = JSON.parse(p.j || 'null'); } catch (e) { FP.j = null; } } return { ...p, j: FP.j }; };
const FP = { id: null, j: null };
const fpTecHTML = x => `<div class="nv-tec"><p><b>${esc(x.n)}</b> <small>${x.g ? x.g + 'º grau' : 'auxiliar'}${x.nv ? ` · nível ${x.nv}` : ''}${x.pp != null ? ` · ${x.pp} PP` : ''} · p. ${x.p}</small></p>${x.d.map(p => `<p>${esc(p)}</p>`).join('')}<p class="nota">${[['Duração', x.dur], ['Alcance', x.alc], ['Requisito', x.req], ['Dano', x.dano], ['Ataque Combinado', x.comb]].filter(q => q[1]).map(([a, b]) => `${a}: ${esc(b)}`).join(' · ')}</p></div>`;
function fpFrutaNivel(n, f) {
  if (!fpMeu(f) || !f.temFruta) return ''; const p = fpFruta(); if (!p) return `<p class="nota fp-semfruta">Tem o PDF da sua fruta? <button class="link" data-act="fp-fruta-env">Ligue aqui</button> e a Técnica de cada nível aparece nesta tela.</p>`;
  const T = p.j ? p.j.tecs.filter(x => x.nv === n) : [], Q = p.j ? (p.j.pts || []).filter(x => x.nv === n) : [];
  return `<section class="nv-sec fp-doPdf"><h3>${ic('itensop:akuma_no_mi', 32)} No PDF da sua fruta</h3>${Q.map(x => `<div class="nv-tec"><p><b>${esc(x.n)}</b> <small>Point · nível ${x.nv}</small></p>${x.d.map(q => `<p>${esc(q)}</p>`).join('')}</div>`).join('')}${T.map(fpTecHTML).join('')}${T.length || Q.length ? '' : `<p class="nota">O PDF não traz nada novo neste nível.</p>`}<p><button class="link" data-act="fp-fruta-ler">Ler a fruta inteira</button></p></section>`;
}
ACT['fp-fruta-env'] = () => escolherArquivos('application/pdf,.pdf', false, async fs => {
  const t = toast('Lendo o PDF da fruta…', { tempo: 60000 });
  try {
    const r = await lerPdf(fs[0]), j = frutaDoPdf(r.pgs || []), velho = notas().fruta, [info] = await enviarArquivos(fs, 'pdf'); if (t) t.remove(); if (!info) return;
    await gravarNotas({ fruta: { arq: info.id, nome: info.nome, em: Date.now(), paginas: r.paginas, j: JSON.stringify(j).slice(0, 380000) } }); FP.id = null;
    if (velho && velho.arq && velho.arq !== info.id) Arquivos.apagar(velho.arq).catch(() => {});
    toast(j.tecs.length ? `Fruta ligada: ${j.tecs.length} Técnicas encontradas.` : 'PDF ligado. Não reconheci as Técnicas, mas dá para abrir e ler.', { tipo: 'bom', tempo: 7000 }); if ($('.nv-modal')) ACT['nv-ir']({ dataset: { n: NIV.n } });
  } catch (e) { if (t) t.remove(); toast(esc(e.message || 'Falhou ao ler o PDF.'), { tipo: 'ruim', tempo: 8000 }); }
});
ACT['fp-fruta-ler'] = () => {
  const p = fpFruta(), f = minhaFicha(), nv = num(f && f.nivel) || 1; if (!p) return; const j = p.j || { secs: [], tecs: [] }, ord = [...j.tecs].sort((a, b) => (a.nv || 99) - (b.nv || 99));
  Modal.abrir(`<h2>${ic('itensop:akuma_no_mi', 32)} ${esc(j.nome || p.nome)}</h2><p class="nota">${esc(p.nome)} · ${p.paginas} página${p.paginas > 1 ? 's' : ''}. Só você e o mestre leem.</p>
    <div class="linha-bts"><button class="bt fino" data-act="fp-fruta-pdf">Abrir o PDF</button><button class="bt fino" data-act="fp-fruta-env">Trocar o PDF</button><button class="bt fino ruim" data-act="fp-fruta-tirar">Desligar</button></div>
    ${j.secs.map(s => `<details class="nv-ler"><summary>${esc(s.t)}</summary><div class="nv-txt">${s.l.map(x => `<p>${esc(x)}</p>`).join('')}</div></details>`).join('')}
    ${ord.length ? `<h3>Técnicas</h3>${ord.map(x => `<details class="nv-ler ${x.nv && x.nv > nv ? 'ainda' : ''}"><summary>${esc(x.n)} <small>${x.g ? x.g + 'º grau' : 'auxiliar'}${x.nv ? ` · nível ${x.nv}${x.nv > nv ? ', ainda vem' : ''}` : ''}</small></summary><div class="nv-txt">${fpTecHTML(x)}</div></details>`).join('')}` : '<p class="nota">Não reconheci as Técnicas neste PDF. Use “Abrir o PDF”.</p>'}`, { classe: 'larga nv-modal', titulo: 'Sua Akuma no Mi' });
};
ACT['fp-fruta-pdf'] = async () => { const p = notas().fruta; if (!p) return; const u = await Arquivos.url(p.arq); if (u) window.open(u, '_blank'); else toast('Não achei o PDF no banco.', { tipo: 'ruim' }); };
ACT['fp-fruta-tirar'] = () => confirmar('Desligar o PDF da fruta? O arquivo sai do site.', async () => { const p = notas().fruta; await gravarNotas({ fruta: APAGAR }); FP.id = null; Modal.fechar(); if (p && p.arq) Arquivos.apagar(p.arq).catch(() => {}); }, { perigo: true });

/* ───── na aba Ficha do jogador ───── */
(() => {
  const orig = JOG.ficha;
  JOG.ficha = function (j, f) {
    const h = orig.apply(this, arguments); if (!f) return h; const p = f.temFruta ? fpFruta() : null;
    const cx = `<div class="fp-cx"><div class="linha-bts">${fpBts()}${f.temFruta ? (p ? `<button class="bt fino" data-act="fp-fruta-ler">${ic('itensop:akuma_no_mi', 20)} Ler a minha fruta</button>` : `<button class="bt fino" data-act="fp-fruta-env">${ic('itensop:akuma_no_mi', 20)} Ligar o PDF da fruta</button>`) : ''}</div>${fpMudouHTML()}</div>`;
    return h.includes('class="nv-barra"') ? h.replace(/(<div class="nv-barra">[\s\S]*?<\/div>)/, '$1' + cx) : h.replace(/(<p class="nota" id="jg-status">[\s\S]*?<\/p>)/, '$1' + cx);
  };
})();
if (window.__expor) Object.assign(window, { fichaMudou, fpAnotar, frutaDoPdf, fpFruta, notas, lerPdf, salvarFicha, parseFicha, ACT_: ACT });
