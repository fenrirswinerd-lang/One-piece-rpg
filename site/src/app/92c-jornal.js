/* ═══════════ jornal da News Coo: a página se ajeita à foto e ao tamanho da notícia ═══════════
   A notícia do mestre é a única coisa que dá para ler. O resto da folha é letrinha impressa de mentira,
   para o papel nunca parecer vazio. Notícia curta e sem foto chega com o jornal dobrado. */
const JN = { rasc: null, t: null };
const JN_LUG = [['auto', 'Automático, conforme a foto'], ['topo', 'Foto em cima'], ['baixo', 'Foto embaixo'], ['lado', 'Foto do lado'], ['dobrado', 'Jornal dobrado, só a notícia']];
const JN_SEC = ['Previsão do mar', 'Classificados', 'Preço do peixe', 'Rotas do dia', 'Cartas dos leitores', 'Receita da semana', 'Achados e perdidos', 'Chegadas no porto'];
const JN_FIG = ['mar:navio_pirata', 'itensop:beli_moedas', 'mesa:denden', 'ilhas:vila', 'modos:newscoo'];
const jnNum = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const jnLe = () => { try { return JSON.parse(lembrar('jn-rasc') || '{}') || {}; } catch (e) { return {}; } };
const jnRasc = () => JN.rasc || (JN.rasc = Object.assign({ titulo: '', txt: '', img: '', pix: 1, lay: 'auto' }, jnLe()));
const jnGuarda = () => lembrar('jn-rasc', JSON.stringify(JN.rasc || {}));
/* onde a foto cai: o mestre escolhe, ou a página decide pela proporção da imagem */
function jnLugar(n, r, ed) {
  const v = { c1: 'lado', c2: 'lado', c3: 'lado', meio: 'auto' }[n.lay] || n.lay || 'auto', longo = String(n.txt || '').length;
  if (v === 'dobrado') return 'dobrado';
  if (!n.img) return longo < 420 ? 'dobrado' : 'semfoto';
  if (v !== 'auto') return v;
  if (r && r < 1.18) return 'lado';
  return (+ed || 0) % 2 ? 'topo' : 'baixo';
}
function jnFolha(n, o = {}) {
  const ed = o.ed || n.ed || 1, sem = jnNum(n.titulo + ed), lug = o.dobra ? 'dobrado' : jnLugar(n, +n.r || 0, ed), tit = String(n.titulo || '').trim() || 'Manchete', tam = tit.length <= 18 ? 1 : tit.length <= 34 ? 2 : tit.length <= 58 ? 3 : 4;
  const ps = String(n.txt || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
  const col = k => { const sec = JN_SEC[(sem + k * 3) % JN_SEC.length], fig = k === sem % 3 ? JN_FIG[sem % JN_FIG.length] : ''; return `<div class="jr-col"><b>${sec}</b>${fig ? `<span class="jr-fig">${ic(fig, 64)}</span>` : ''}<i style="--y:${-(sem >> k) % 26 * 10}px"></i></div>`; };
  return `<article class="jr${o.palco ? ' no-palco' : ''}" lang="pt-BR" data-lay="${lug}" data-auto="${!o.dobra && (!n.lay || n.lay === 'auto' || n.lay === 'meio') ? 1 : 0}" data-ed="${ed}" data-lado="${sem % 2 ? 'd' : 'e'}" data-curto="${ps.join('').length < 200 ? 1 : 0}">
    <header class="jr-cab"><b class="jr-fita">Jornal da Economia Mundial</b><p class="jr-sub"><span>${esc(n.dia || '')}</span><span>Edição nº ${ed}</span><span>100 berries</span></p></header>
    <h2 class="jr-man t${tam}">${esc(tit)}</h2>
    <div class="jr-mat">${n.img ? `<figure class="jr-foto"${+n.r ? ` style="--r:${(+n.r).toFixed(3)}"` : ''}><img class="jn-foto" data-arq="${esc(n.img)}" data-pix="${+n.pix || 0}" alt="Foto da notícia"></figure>` : ''}
      <div class="jr-txt">${ps.length ? ps.map(p => `<p>${esc(p)}</p>`).join('') : (o.previa ? '<p class="nota">A notícia aparece aqui.</p>' : '')}<i class="jr-tapa" aria-hidden="true"></i></div></div>
    <div class="jr-resto" aria-hidden="true">${[0, 1, 2].map(col).join('')}</div></article>`;
}
/* quando a foto chega, a página confere a proporção e o quanto de texto cabe do lado */
function jnAjustar(raiz) {
  if (!raiz) return;
  raiz.querySelectorAll('.jr').forEach(j => {
    const im = j.querySelector('img.jn-foto');
    const arruma = () => {
      if (im && im.naturalWidth) {
        const r = im.naturalWidth / im.naturalHeight; im.closest('.jr-foto').style.setProperty('--r', r.toFixed(3));
        if (j.dataset.auto === '1') j.dataset.lay = jnLugar({ img: 1, lay: 'auto' }, r, +j.dataset.ed);
      }
      if (j.dataset.lay === 'lado' || (j.dataset.lay === 'dobrado' && im)) {                    // texto curto: letrinha completa a coluna; comprido: dá a volta na foto
        j.dataset.volta = '0'; const f = j.querySelector('.jr-foto'), t = j.querySelector('.jr-txt'); if (!f || !t) return;
        const alt = [...t.children].filter(x => x.tagName === 'P').reduce((s, p) => s + p.offsetHeight, 0); j.dataset.volta = alt > f.offsetHeight + 30 ? '1' : '0';
      }
    };
    if (im) { im.addEventListener('load', arruma); if (im.complete && im.naturalWidth) arruma(); } else arruma();
  });
  pixelarJornal(raiz);
}
VIEWS.jornal = {
  titulo: 'Jornal', icone: 'modos:newscoo', chaves: ['jornal'],
  render() {
    const L = M.jornal || [], R = jnRasc(), N = L.length;
    setTimeout(() => { const v = $('#vista'); carregarArquivos(v); jnAjustar(v); if (souMestre()) jnPrevia(); }, 40);
    return `<div class="jornal-v"><h1>${MANIFEST.anims.newscoo ? anim('newscoo', 1) : ic('modos:newscoo', 64)}Jornal da Economia Mundial</h1>
      ${souMestre() ? `<section class="pap jornal-novo"><div class="jn-form"><h2>${R.id ? 'Corrigir a notícia' : 'Escrever a notícia'}</h2>
        <input id="jn-tit" placeholder="Manchete" aria-label="Manchete" maxlength="90" value="${esc(R.titulo)}" data-jn="titulo"><textarea id="jn-txt" rows="8" placeholder="Notícia. Cada linha nova vira um parágrafo." aria-label="Notícia" data-jn="txt">${esc(R.txt)}</textarea>
        <label class="campo-inline">Foto <select id="jn-img" data-jn="img"><option value="">Sem foto</option>${arqs('imagem').map(a => `<option value="${a.id}" ${a.id === R.img ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select><button class="bt fino" data-act="jn-enviar">Enviar foto</button></label>
        <label class="campo-inline">Lugar da foto <select id="jn-lay" data-jn="lay">${JN_LUG.map(([k, t]) => `<option value="${k}" ${k === R.lay ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="campo-inline">Pixelar <select id="jn-pix" data-jn="pix">${['Já é pixel art', 'Um pouco', 'Bastante'].map((t, i) => `<option value="${i}" ${i === +R.pix ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <div class="linha-bts"><button class="bt bom" data-act="jn-pub">${ic('modos:newscoo', 32)} ${R.id ? 'Salvar a correção' : 'Mandar pela News Coo'}</button>${R.id ? '<button class="bt fino" data-act="jn-cancela">Cancelar</button>' : ''}</div>
        <p class="nota">Só a sua notícia dá para ler. O resto da folha é letrinha de enfeite, e a página muda conforme a foto.</p></div>
        <div class="jn-previa" id="jn-previa" aria-label="Como vai ficar"></div></section>` : ''}
      ${N ? `<div class="jn-hoje">${jnFolha(L[0], { ed: L[0].ed || N })}${jnBts(L[0])}</div>
        ${N > 1 ? `<section class="jn-velhas"><h2>Edições anteriores</h2><div class="jn-grade">${L.slice(1).map((n, i) => `<button class="jn-mini" data-act="jn-abrir" data-id="${n.id}" data-ed="${n.ed || N - 1 - i}">${n.img ? `<img data-arq="${esc(n.img)}" alt="">` : `<i class="jr-letra"></i>`}<b>${esc(n.titulo)}</b><small>${esc(n.dia || '')} · nº ${n.ed || N - 1 - i}</small></button>`).join('')}</div></section>` : ''}`
        : '<p class="nota">Nenhuma notícia chegou ainda.</p>'}</div>`;
  }
};
const jnBts = n => souMestre() ? `<p class="linha-bts jn-bts"><button class="bt fino" data-act="jn-editar" data-id="${n.id}">Corrigir</button><button class="bt fino" data-act="jn-mostrar" data-id="${n.id}">Mostrar na tela de todos</button><button class="bt fino ruim" data-act="jn-tirar" data-id="${n.id}">Apagar</button></p>` : '';
function jnPrevia() {
  const cx = $('#jn-previa'); if (!cx) return; const R = jnRasc();
  if (!R.titulo && !R.txt && !R.img) { cx.innerHTML = '<p class="nota jn-vazia">Escreva a manchete e a página aparece aqui, do jeito que os jogadores vão ver.</p>'; return; }
  cx.innerHTML = jnFolha({ ...R, dia: `Dia ${Relogio.agora().dia}` }, { ed: R.ed || (M.jornal || []).length + 1, previa: true }); carregarArquivos(cx); jnAjustar(cx);
}
document.addEventListener('input', e => { const k = e.target && e.target.dataset && e.target.dataset.jn; if (!k) return; jnRasc()[k] = k === 'pix' ? +e.target.value : e.target.value; jnGuarda(); clearTimeout(JN.t); JN.t = setTimeout(jnPrevia, 220); });
/* a proporção da foto vai junto com a notícia: assim a página já nasce certa para todo mundo */
const jnProp = () => { const im = $('#jn-previa img.jn-foto'); return im && im.naturalWidth ? +(im.naturalWidth / im.naturalHeight).toFixed(3) : null; };
const jnAviso = n => avisar('jornal', n.titulo, { n: { titulo: n.titulo, txt: String(n.txt || '').slice(0, 900), img: n.img || null, pix: +n.pix || 0, r: n.r || null, lay: n.lay || 'auto', dia: n.dia || '', ed: n.ed || 1 } });
ACT['jn-pub'] = async () => {
  const R = jnRasc(), titulo = R.titulo.trim(); if (!titulo) return toast('Escreva a manchete.');
  const base = { titulo, txt: R.txt.trim(), img: R.img || null, pix: +R.pix || 0, lay: R.lay || 'auto', r: R.img ? jnProp() : null };
  if (R.id) { await DB.gravar('mesa/jornal/noticias/' + R.id, base); toast('Notícia corrigida.', { tipo: 'bom' }); }
  else { const n = { ...base, em: Date.now(), dia: `Dia ${Relogio.agora().dia}`, ed: (M.jornal || []).reduce((m, x) => Math.max(m, +x.ed || 0), (M.jornal || []).length) + 1 }; await DB.novo('mesa/jornal/noticias', n); jnAviso(n); toast('A News Coo levou a notícia.', { tipo: 'bom' }); }
  JN.rasc = { titulo: '', txt: '', img: '', pix: R.pix, lay: 'auto' }; jnGuarda(); App.render();
};
ACT['jn-editar'] = el => { const n = (M.jornal || []).find(x => x.id === el.dataset.id); if (!n) return; Modal.fechar(); JN.rasc = { id: n.id, ed: n.ed, titulo: n.titulo || '', txt: n.txt || '', img: n.img || '', pix: +n.pix || 0, lay: JN_LUG.some(l => l[0] === n.lay) ? n.lay : 'auto' }; jnGuarda(); App.render(); const c = $('.jornal-novo'); if (c) c.scrollIntoView({ block: 'start' }); };
ACT['jn-cancela'] = () => { JN.rasc = { titulo: '', txt: '', img: '', pix: 1, lay: 'auto' }; jnGuarda(); App.render(); };
ACT['jn-mostrar'] = el => { const n = (M.jornal || []).find(x => x.id === el.dataset.id); if (n) jnAviso({ ...n, ed: n.ed || (M.jornal || []).length - (M.jornal || []).indexOf(n) }); };
ACT['jn-abrir'] = el => { const n = (M.jornal || []).find(x => x.id === el.dataset.id); if (!n) return; Modal.abrir(`<div class="jn-lendo">${jnFolha(n, { ed: +el.dataset.ed })}${jnBts(n)}</div>`, { classe: 'm-jornal', titulo: n.titulo, onBind: r => { carregarArquivos(r); jnAjustar(r); } }); };
ACT['jn-tirar'] = el => confirmar('Apagar esta notícia?', () => { Modal.fechar(); DB.apagar('mesa/jornal/noticias/' + el.dataset.id); }, { perigo: true });
ACT['jn-enviar'] = () => escolherArquivos('image/*', false, async fs => {
  const [a] = await enviarArquivos(fs, 'imagem');
  if (a) { jnRasc().img = a.id; jnGuarda(); App.render(); toast('Foto enviada. Já está na notícia.', { tipo: 'bom' }); }
});
/* a chegada: a sombra da News Coo passa, o jornal cai e abre dobrado na tela de todo mundo */
function jnChegada(d) {
  const A = MANIFEST.anims || {};
  return `<div class="jn-chega">${A.newscoo_sombra ? `<span class="jn-sombra" aria-hidden="true">${anim('newscoo_sombra', 4, { dur: .5 })}</span>` : ''}${A.jornal_cai ? `<span class="jn-cai" aria-hidden="true">${anim('jornal_cai', 2, { dur: .4 })}</span>` : ''}
    <div class="jn-abre">${jnFolha(d.n, { palco: true, dobra: true })}<p class="linha-bts"><a class="bt fino" href="#jornal" data-act="palco-fechar">Abrir no Jornal</a></p></div></div>`;
}
if (window.__expor) Object.assign(window, { JN, jnFolha, jnAjustar, jnLugar, jnPrevia, jnAviso, DB, enviarArquivos });
