/* ═══════════ OS GOLPES DE CADA UM ═══════════
   jogadores/uid.marca = { m, c, usar } · jogadores/uid.golpes = [{ id, t, m?, c?, at? }] (os favoritos). at = 'est' | 'fru' → rola o ataque junto. */
const glMarca = () => Object.assign({ m: 'impacto', c: '', usar: true }, eu().marca || {});
const glFav = () => Array.isArray(eu().golpes) ? eu().golpes : [];
const glPode = () => !((M.estado || {}).golpesOff) && (!souMestre() || !!Espiar.uid);
let glUlt = 0;
function gritar(t, m, c) {
  t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 44); if (!t || !glPode()) return false; const agora = Date.now(); if (agora - glUlt < 2500) return false; glUlt = agora; const mk = glMarca();
  gravarEu({ golpe: { n: novoId(), em: agora, t, m: m || mk.m, c: c || mk.c || MARCAS[m || mk.m].cor } }).catch(() => {}); return true;
}
const glTecs = f => f ? [...(f.cartoesEstilo || []).map(t => ({ t: t.nome, at: 'est' })), ...(f.temFruta ? (f.cartoesAkuma || []) : []).map(t => ({ t: t.nome, at: 'fru' }))].filter(x => x.t && String(x.t).trim()) : [];
JOG.golpes = function (j, f) {
  const mk = glMarca(), T = glTecs(f), F = glFav(), fora = T.filter(t => !F.some(x => x.t === t.t));
  return `<section class="jg-sec"><h2>${ic('poderes:corte_voador', 32)} Golpes</h2><p>Grite o golpe e ele corta a tela de todo mundo, com o seu rosto e a sua marca.${(M.estado || {}).golpesOff ? ' <b class="ruim">O mestre desligou por enquanto.</b>' : ''}</p>
    <h3>A sua marca</h3>${moMarcaHTML(mk.m, mk.c || MARCAS[mk.m].cor)}
    <div class="linha-bts"><button class="bt fino" data-act="gl-testar">Ver só aqui</button><label class="check"><input type="checkbox" data-chg="gl-usar" ${mk.usar !== false ? 'checked' : ''}> Mostrar sozinho quando eu usar uma técnica da ficha</label></div>
    <h3>Meus golpes <small>aparecem na Mesa, perto dos dados</small></h3>
    ${F.length ? `<ul class="gl-l">${F.map(x => { const k = x.m || mk.m; return `<li style="border-left:10px solid ${esc(x.c || (x.m ? MARCAS[k].cor : mk.c || MARCAS[k].cor))}"><b>${esc(x.t)}</b><label>Marca <select data-chg="gl-fav-m" data-id="${esc(x.id)}"><option value="">a minha</option>${MARCA_ORDEM.map(m => `<option value="${m}" ${x.m === m ? 'selected' : ''}>${MARCAS[m].n}</option>`).join('')}</select></label>${f ? `<label>Rola <select data-chg="gl-fav-at" data-id="${esc(x.id)}"><option value="">nada</option>${num(f.estiloAtk) != null ? `<option value="est" ${x.at === 'est' ? 'selected' : ''}>ataque do estilo ${sg(num(f.estiloAtk) || 0)}</option>` : ''}${f.temFruta && num(f.akumaAtk) != null ? `<option value="fru" ${x.at === 'fru' ? 'selected' : ''}>ataque da fruta ${sg(num(f.akumaAtk) || 0)}</option>` : ''}</select></label>` : ''}<button class="bt fino ouro" data-act="gl-gritar" data-id="${esc(x.id)}">Gritar</button><button class="bt-ic mini" data-act="gl-tirar" data-id="${esc(x.id)}" aria-label="Tirar ${esc(x.t)}">×</button></li>`; }).join('')}</ul>` : '<p class="nota">Nenhum ainda. Escolha da ficha ou escreva o seu.</p>'}
    ${F.length < 8 ? `<div class="linha-bts"><input id="gl-novo" class="cresce" maxlength="44" placeholder="Nome do golpe" data-enter="gl-add"><button class="bt" data-act="gl-add">Adicionar</button></div>${fora.length ? `<p class="nota">Da sua ficha:</p><div class="chips">${fora.slice(0, 24).map(t => `<button class="chip" data-act="gl-add" data-t="${esc(t.t)}" data-at="${t.at}">+ ${esc(t.t)}</button>`).join('')}</div>` : ''}` : '<p class="nota">Cabem 8 golpes. Tire um para pôr outro.</p>'}</section>`;
};
(() => { const v = VIEWS.personagem, orig = v.render; v.render = function () {
  const era = this.aba === 'golpes'; let h = orig.call(this); if (era) this.aba = 'golpes';
  h = h.replace('</button></nav>\n      <div class="jg-corpo">', `</button><button role="tab" aria-selected="${era}" class="aba ${era ? 'on' : ''}" data-act="jg-aba" data-a="golpes">${ic('poderes:corte_voador', 32)}<span>Golpes</span></button></nav>\n      <div class="jg-corpo">`);
  if (era) { const i = h.indexOf('<div class="jg-corpo">'); h = h.slice(0, i).replace('class="aba on" data-act="jg-aba" data-a="ficha"', 'class="aba " data-act="jg-aba" data-a="ficha"').replace('aria-selected="true" class="aba " data-act="jg-aba" data-a="ficha"', 'aria-selected="false" class="aba " data-act="jg-aba" data-a="ficha"') + `<div class="jg-corpo">${JOG.golpes(eu(), minhaFicha())}</div></div>`; setTimeout(() => { const s = $('#vista'); if (s && $('#mo-marcas', s)) moMinis(s); }, 0); }
  return h; }; })();
const glSalvar = p => gravarEu({ marca: Object.assign(glMarca(), p) });
ACT['gl-marca'] = el => { const k = el.dataset.k, modal = !!el.closest('#modal'), cx = el.closest('#mo-marcas'), c = $('#gl-cor'); if (cx) $$('.gl-mb', cx).forEach(b => b.classList.toggle('on', b === el)); if (c) c.value = MARCAS[k].cor; if (modal) { MoUI.d.m = k; MoUI.d.c = MARCAS[k].cor; moMinis($('#modal')); } else glSalvar({ m: k, c: MARCAS[k].cor }); };
ACT['gl-cor'] = el => { if (el.closest('#modal')) { MoUI.d.c = el.value; moMinis($('#modal')); } else glSalvar({ c: el.value }); };
ACT['gl-cor-pad'] = el => { const modal = !!el.closest('#modal'), k = modal ? MoUI.d.m || 'impacto' : glMarca().m, c = $('#gl-cor'); if (c) c.value = MARCAS[k].cor; if (modal) { MoUI.d.c = MARCAS[k].cor; moMinis($('#modal')); } else glSalvar({ c: MARCAS[k].cor }); };
ACT['gl-usar'] = el => glSalvar({ usar: !!el.checked });
ACT['gl-testar'] = () => { const mk = glMarca(), x = glFav()[0]; Palco.golpe({ t: x ? x.t : 'Nome do Golpe', m: mk.m, c: mk.c || MARCAS[mk.m].cor, nome: nomeJ(eu()), foto: plFoto(eu()) }); };
ACT['gl-add'] = el => { const F = glFav(), c = $('#gl-novo'), t = (el.dataset.t || (c || {}).value || '').trim().slice(0, 44); if (!t) return toast('Escreva o nome do golpe.'); if (F.length >= 8) return toast('Cabem 8 golpes. Tire um para pôr outro.', { tipo: 'ruim' }); if (c) { c.value = ''; c.blur(); } gravarEu({ golpes: [...F, { id: novoId(), t, m: '', c: '', at: el.dataset.at || '' }] }); };
ACT['gl-tirar'] = el => gravarEu({ golpes: glFav().filter(x => x.id !== el.dataset.id) });
ACT['gl-fav-m'] = el => { const v = el.value, id = el.dataset.id; el.blur(); gravarEu({ golpes: glFav().map(x => x.id === id ? { ...x, m: v, c: v ? MARCAS[v].cor : '' } : x) }); };
ACT['gl-fav-at'] = el => { const v = el.value, id = el.dataset.id; el.blur(); gravarEu({ golpes: glFav().map(x => x.id === id ? { ...x, at: v } : x) }); };
ACT['gl-gritar'] = el => { const x = glFav().find(y => y.id === el.dataset.id); if (!x) return; if (!glPode()) return toast('O mestre desligou os golpes na tela por enquanto.');
  const foi = gritar(x.t, x.m, x.c), f = minhaFicha(); if (!foi) return; if (x.at && f && el.dataset.rola !== '0') { const b = num(x.at === 'fru' ? f.akumaAtk : f.estiloAtk); if (b != null) comModo(ajusteRolagem('atkt', '', ''), x.t, aj => setTimeout(() => rolarPublico(`d20${sg(b + (aj.pen || 0))}`, x.t, { modo: aj.modo, forcarD20: true, tipo: 'ataque', motivo: aj.motivo }), cnFxLigado() ? 1700 : 0)); } };
/* usar a técnica pela ficha já grita, se a pessoa quiser */
(() => { const orig = ACT['jg-tec']; ACT['jg-tec'] = function (el) { const antes = JSON.stringify([(meuVivo() || {}).pp, (meuVivo() || {}).exa]), nome = el.dataset.nome, r = orig.apply(this, arguments); if (glMarca().usar === false || !glPode()) return r;
  let n = 0; const t = setInterval(() => { const v = meuVivo() || {}; if (JSON.stringify([v.pp, v.exa]) !== antes) { clearInterval(t); gritar(nome, (glFav().find(x => x.t === nome) || {}).m, (glFav().find(x => x.t === nome) || {}).c); } else if (++n > 75) clearInterval(t); }, 200); return r; }; })();
/* na Mesa, perto dos dados: os favoritos a um clique */
(() => { const orig = TelaMesa.rolar; TelaMesa.rolar = function () { orig.apply(this, arguments); const el = $('#mt-rolar'); if (!el || souMestre() || !glPode()) return; const F = glFav(), mk = glMarca(); if (!eu().uid) return;
  el.insertAdjacentHTML('beforeend', `<div class="chips gl-mesa">${F.map(x => { const k = x.m || mk.m; return `<button class="chip gl-chip" style="--gc:${esc(x.c || (x.m ? MARCAS[k].cor : mk.c || MARCAS[k].cor))}" data-act="gl-gritar" data-id="${esc(x.id)}" title="Gritar o golpe${x.at ? ' e rolar o ataque' : ''}">${esc(x.t)}!</button>`; }).join('')}${F.length ? '' : `<button class="chip" data-act="gl-abrir">${ic('poderes:corte_voador', 20)} Escolher meus golpes</button>`}</div>`); }; })();
ACT['gl-abrir'] = () => { VIEWS.personagem.aba = 'golpes'; lembrar('aba-j', 'golpes'); App.ir('personagem'); };
Mesa.on(ch => { if (ch === 'jogadores' && Mesa.aberta && App.rota === 'mesa' && !souMestre()) { const k = JSON.stringify([glFav(), glMarca()]); if (TelaMesa._gl !== k) { TelaMesa._gl = k; const a = document.activeElement; if (!(a && a.closest && a.closest('#mt-rolar') && /INPUT|SELECT/.test(a.tagName))) TelaMesa.rolar(); } } });
if (window.__expor) Object.assign(window, { gritar, glFav, glMarca });
