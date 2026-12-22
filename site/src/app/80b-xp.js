/* ═══════════ XP EM DUAS PERGUNTAS, FIM DE ARCO PARA TODOS ═══════════
   A regra da mesa é curta, mas o Fenrir esquece entre uma sessão e outra. Aqui ela vira duas perguntas e uma conta
   com o grupo dele de agora. O mesmo quadro aparece no Bônus do arco e na Colinha.
   Fechou o arco: cada jogador recebe na tela dele de que nível para que nível vai, com o guia do que ganha. */
function xpExemplo(s) {
  const achar = n => MON().find(m => m.nome === n), a = achar('Cabo'), b = achar('Soldado de 1ª Classe'), xa = a ? a.xp : 200, xb = b ? b.xp : 100;   // Manual dos Inimigos p. 2
  const pcs = pcsMesa(s), n = pcs.length || 2, nv = pcs.length ? num(pcs[0].sheet.nivel) || 3 : 3, tam = tamBarra(s, nv), cada = Math.round((xa + xb) / n); return { xa, xb, tot: xa + xb, n, nv, tam, cada, pc: Math.max(1, Math.round(100 * cada / tam)) };
}
function xpExplicaHTML(s) {
  const x = xpExemplo(s);
  return `<section class="xp-ex"><h2>${ic('poderes:subir_nivel', 32)} O XP em duas perguntas</h2>
    <div class="xf"><div class="xf-c xf-p"><b>Você já tinha planejado essa luta?</b></div>
      <div class="xf-r"><div class="xf-c"><i>Sim</i><p><strong>Não dá XP.</strong> O nível dela já está guardado no fim do arco.</p><small>combinado da mesa</small></div>
        <div class="xf-c"><i>Não, caiu de improviso</i><p>Some o XP dos inimigos e <strong>divida por quem lutou</strong>. Vai para a barra de cada um.</p><small>GN p. 45 e 120</small></div></div>
      <div class="xf-c xf-f"><b>Acabou o arco?</b><p>Todo mundo ganha <strong>+1 nível</strong>. Quem encheu a barra ganha <strong>+1 extra</strong>. Nunca passa de 2 por arco.</p><small>combinado da mesa</small></div></div>
    <div class="xp-conta"><p><b>Conta de exemplo com o seu grupo</b> (${x.n} jogador${x.n > 1 ? 'es' : ''}, nível ${x.nv}): um Cabo (${x.xa}) e um Soldado de 1ª Classe (${x.xb}), de improviso.</p>
      <p class="xp-linha"><span>${fmt(x.tot)} XP</span><i>÷ ${x.n}</i><span>${fmt(x.cada)} para cada</span><i>de</i><span>${fmt(x.tam)} da barra</span></p>
      <div class="barra xp"><i style="width:${Math.min(100, x.pc)}%"></i></div><p class="nota">Enche ${x.pc}% da barra. O site faz essa conta: na aba <b>Encontro</b>, deixe marcado “Encontro improvisado”, marque quem lutou e toque em <b>Registrar vitória</b>.</p></div></section>`;
}
/* no Bônus do arco: o quadro logo no topo; dá para fechar depois que decorar */
(() => { const orig = VIEWS.barra.render; VIEWS.barra.render = function () {
  const ab = lembrar('xp-ex') !== '0', h = orig.apply(this, arguments);
  return h.replace('<div class="bx-pcs">', `<details class="xp-det" ${ab ? 'open' : ''} data-tog="xp-ex"><summary>Como o XP funciona</summary>${xpExplicaHTML(S())}</details><div class="bx-pcs">`); }; })();

/* mudar o nome do arco não perde mais o XP já registrado: os registros vão junto */
ACT['bx-arco'] = el => { const novo = el.value.trim() || 'Arco sem nome', velho = S().xp.arco; if (novo === velho) return;
  Store.set(s => { s.xp.registros.forEach(r => { if (r.arco === velho) r.arco = novo; }); Object.keys(s.xp.ajustes).forEach(k => { if (k.startsWith(velho + '|')) { s.xp.ajustes[novo + k.slice(velho.length)] = s.xp.ajustes[k]; delete s.xp.ajustes[k]; } }); s.xp.arco = novo; }, null); };
/* XP à mão: escolhe quem participou */
ACT['bx-manual'] = () => { const pcs = pcsMesa(S()); Modal.abrir(`<h2>Registrar XP à mão</h2><label class="campo">O que foi<input id="bxm-d" placeholder="ex.: briga no porto"></label>
  <label class="campo">XP total dos inimigos (sem multiplicador)<input id="bxm-x" type="number" inputmode="numeric" min="1"></label>
  <p class="campo">Quem lutou</p><div class="chips bxm-q">${pcs.map(p => `<label class="chip"><input type="checkbox" value="${esc(p.id)}" checked> ${esc(nomePC(p))}</label>`).join('') || '<span class="nota">Nenhuma ficha conectada.</span>'}</div>
  <p class="nota">O total é dividido só entre os marcados.</p><button class="bt bom" data-act="bx-manual-ok">Registrar</button>`, { titulo: 'Registrar XP' }); };
ACT['bx-manual-ok'] = () => { const x = parseInt($('#bxm-x').value, 10), quem = $$('.bxm-q input:checked').map(i => i.value); if (!(x > 0)) return toast('Digite o XP.'); if (!quem.length) return toast('Marque quem lutou.');
  Store.set(s => { s.xp.registros.push({ id: uid(), arco: s.xp.arco, desc: $('#bxm-d').value.trim() || 'Encontro', xp: x, jogadores: quem, t: Date.now() }); }, `XP registrado: ${x}`); Modal.fechar(); Som.tocar('moeda'); };

/* ───── fim de arco: avisa cada jogador ───── */
(() => { const abre = ACT['bx-marco'], ok = ACT['bx-marco-ok'];
  ACT['bx-marco'] = () => { abre(); const b = document.querySelector('[data-act="bx-marco-ok"]'); if (b) b.insertAdjacentHTML('beforebegin', '<label class="check"><input type="checkbox" id="mc-mostra" checked> Mostrar na tela de todos, com o que cada um ganha</label>'); };
  ACT['bx-marco-ok'] = () => { const s = S(), m = $('#mc-mostra'), mostra = !m || m.checked, arco = s.xp.arco, L = pcsMesa(s).map(p => { const de = num(p.sheet.nivel) || 1; return { uid: p.uid || p.id, nome: nomePC(p), de, para: Math.min(20, de + (xpNoArco(s, p.id) >= tamBarra(s, de) ? 2 : 1)) }; });
    ok(); if (mostra && L.length) { const l = JSON.stringify(L); gravarEstado({ marco: { n: novoId(), em: Date.now(), arco, l } }); avisar('marco', arco, { l }); } };
})();
const mcLe = l => { try { return JSON.parse(l || '[]'); } catch (e) { return []; } };
function mcPalco(a) {   // o bando no convés, no fim da tarde: a arte inteira (3:2), com o grupo no chão escuro
  const L = mcLe((a.dados || {}).l); return `<div class="aviso-marco fa ${img('fim_arco') ? '' : 'sem'}" style="--fundo:url('${img('fim_arco') || ''}')"><header><h2>${ic('poderes:subir_nivel', 48)}Fim do arco</h2><p class="mc-arco">${esc(a.txt || '')}</p></header>
    <ul>${L.map((x, i) => { const j = (M.jogadores || []).find(q => q.uid === x.uid); return `<li style="--i:${i}"><span class="fa-r">${fotoCartaz(j ? j.foto : null, x.nome)}</span><div><b>${esc(x.nome)}</b><span class="fa-n">Nível <i>${x.de}</i><strong>${x.para}</strong></span>${x.para - x.de > 1 ? '<small>barra cheia: 2 de uma vez</small>' : ''}</div></li>`; }).join('')}</ul></div>`;
}
function mcConferir() {   // o cartão do próprio jogador, fica até ele ver (mesmo se entrou depois)
  if (!Eu.uid || souMestre()) return; const k = (M.estado || {}).marco; if (!k || !k.n || lembrar('marco-visto-' + Eu.uid) === k.n || document.getElementById('mc-card')) return;
  if (document.querySelector('.palco.on .aviso-marco, #palco.on .aviso-marco')) return void setTimeout(mcConferir, 1200);   // primeiro o bando inteiro; o recado de cada um só depois que a lista some
  const f = minhaFicha(), x = mcLe(k.l).find(q => q.uid === Eu.uid); if (!f || !x || (num(f.nivel) || 1) >= x.para || Date.now() - (k.em || 0) > 45 * 864e5) return;
  const c = Object.assign(document.createElement('div'), { id: 'mc-card', className: 'nv-card' }); c.setAttribute('role', 'status');
  c.innerHTML = `<div class="nv-cx">${ic('poderes:subir_nivel', 64)}<div class="nv-cc"><p class="nv-ct">Fim do arco: você vai para o nível ${x.para}!</p><p>${x.para - x.de > 1 ? 'Sua barra estava cheia: são 2 níveis. ' : ''}Veja o que ganha antes de mexer na ficha. Depois mude o nível no Docs e clique em Atualizar ficha.</p>
    <div class="linha-bts"><button class="bt ouro" data-act="mc-ver" data-de="${x.de}" data-para="${x.para}">Ver o que ganho</button></div></div><button class="nv-x" data-act="mc-x" aria-label="Fechar">×</button></div>`;
  document.body.appendChild(c);
}
const mcVisto = () => { const k = (M.estado || {}).marco, c = document.getElementById('mc-card'); if (c) c.remove(); if (k) lembrar('marco-visto-' + Eu.uid, k.n); };
ACT['mc-x'] = mcVisto;
ACT['mc-ver'] = el => { const f = minhaFicha(); mcVisto(); if (!f) return; NIV.novo = { de: +el.dataset.de, para: +el.dataset.para, at: (f.attrs || []).map(a => a.v) }; nvAbrir(f, +el.dataset.de + 1); };
Mesa.on(ch => { if (ch === 'estado' || ch === 'jogadores') setTimeout(mcConferir, 500); });
if (window.__expor) Object.assign(window, { xpExemplo, mcConferir, pcsMesa, xpNoArco, tamBarra });
