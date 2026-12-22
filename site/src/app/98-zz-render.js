/* ═══════════ desenho seguro, que não atrapalha quem está usando ═══════════
   1) Um campo que perde o foco dispara "change" enquanto a tela está sendo trocada, e isso pedia outro desenho no meio do
      primeiro (o navegador reclamava no console). O segundo pedido espera o primeiro acabar e desenha de novo.
   2) A vida de um jogador mudava e a aba inteira do mestre era refeita: comia o texto que ele estava digitando, fechava o que
      estava aberto e a Mesa piscava. Agora, quando a mudança vem de fora: se o desenho novo é igual, nem mexe; se mudou, o campo
      em uso volta com o texto e o cursor, e o que estava aberto continua aberto. Na Mesa só as peças se atualizam. */
const _renderSeguro = App.render;
const Campo = {
  texto: el => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|file|color)$/.test(el.type))),
  q: el => el.tagName.toLowerCase() + ['data-chg', 'data-k', 'data-id', 'data-u', 'data-i', 'name'].filter(a => el.hasAttribute(a)).map(a => `[${a}="${CSS.escape(el.getAttribute(a))}"]`).join(''),
  pega() {
    const v = $('#vista'), el = document.activeElement; if (!v || !v.contains(el) || App._hr !== App.rota || !this.texto(el)) return null;
    const enviado = el.dataset.env != null && el.dataset.env === el.value, q = this.q(el);   // Enter já mandou este texto: o campo pode voltar vazio
    let s = null; try { s = [el.selectionStart, el.selectionEnd]; } catch (e) { /* campo numérico */ }
    return { el, id: el.id, q, n: $$(q, v).indexOf(el), val: el.value, sujo: !enviado && el.value !== el.defaultValue, s, mudou: false };
  },
  volta(c) {
    const el = c.id ? document.getElementById(c.id) : $$(c.q, $('#vista'))[c.n]; if (!el || !this.texto(el)) return false;
    if (c.sujo) { el.value = c.val; el.dataset.sujo = '1'; }
    if (document.activeElement !== el) el.focus({ preventScroll: true });
    if (c.s && c.s[0] != null) try { el.setSelectionRange(c.s[0], c.s[1]); } catch (e) { /* campo numérico */ }
    return true;
  }
};
/* enquanto a tela troca, o "change" do campo que sai fica guardado: se o campo voltar, a pessoa ainda está escrevendo */
['change', 'focusout'].forEach(t => document.addEventListener(t, e => {
  const c = App._campo; if (c && e.target === c.el) { e.stopImmediatePropagation(); if (t === 'change') c.mudou = true; return; }
  const el = e.target; if (!el || !el.dataset || !el.dataset.sujo) return;
  delete el.dataset.sujo; if (t === 'focusout' && el.isConnected) el.dispatchEvent(new Event('change', { bubbles: true }));
}, true));
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && Campo.texto(e.target)) e.target.dataset.env = e.target.value; }, true);
/* o que estava aberto e a posição das listas (só quando a mudança veio de fora) */
const abertos = { chave: (d, i) => i + '|' + ((d.querySelector('summary') || {}).textContent || '').slice(0, 40),
  pega: v => ({ d: new Map($$('details', v).map((d, i) => [abertos.chave(d, i), d.open])), r: $$('*', v).filter(e => e.scrollTop > 4 && e.scrollHeight > e.clientHeight + 4).map(e => [Campo.q(e) + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).map(CSS.escape).join('.') : ''), e.scrollTop]) }),
  volta: (v, x) => { $$('details', v).forEach((d, i) => { const o = x.d.get(abertos.chave(d, i)); if (o != null && o !== d.open) d.open = o; }); x.r.forEach(([q, t]) => { try { const e = v.querySelector(q); if (e) e.scrollTop = t; } catch (e) { /* seletor estranho */ } }); } };

App.render = function (o) {
  if (App._desenhando) { App._deNovo = true; return; }
  const v = $('#vista'), V = VIEWS[App.rota], leve = o && o.leve, mesma = v && V && App._hr === App.rota && v.firstElementChild;
  if (mesma && App.rota === 'mesa' && $('#mt-quadro') && (leve || App._fora)) { if (!App._fora) { TelaMesa.todo(); DadoCentral.ver(); Roda.desenhar(); } return App.topo(); }
  if (mesma && App._fora && !(Mesa.aberta && !liberado(App.rota)) && ((V.fora && V.fora() === false) || V.render() === App._h)) return App.topo();   // V.fora: a aba sabe atualizar só um pedaço
  const c = mesma ? Campo.pega() : null, ab = mesma && App._fora ? abertos.pega(v) : null;
  App._desenhando = true; App._campo = c;
  try { return _renderSeguro.apply(this, arguments); }
  finally {
    App._desenhando = false; App._campo = null;
    if (ab) abertos.volta($('#vista'), ab);
    if (c && !Campo.volta(c) && (c.mudou || c.sujo) && c.el.dataset.chg && ACT[c.el.dataset.chg]) ACT[c.el.dataset.chg](c.el);   // o campo não existe mais: guarda o que foi escrito
    if (App._deNovo) { App._deNovo = false; App.render(); }
  }
};
