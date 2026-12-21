/* ═══════════ ENQUANTO VOCÊ ESTEVE FORA ═══════════
   Ideia do Codex (Obsidian, nota "Mesa One Piece - Site", 20/12/2026), avaliada e feita pelo Claude:
   quem sai da aba (foi no Discord, no banheiro, na cozinha) e volta depois de 1 minuto ou mais vê um resumo curto
   do que aconteceu na mesa. Só o que já é público: rolagens, avisos, falas, efeitos, cenário, imagem e relógio.
   Nada vai para o banco: cada aparelho anota sozinho enquanto a aba está escondida. */
const Fora = {
  saida: 0, itens: [], snap: null,
  foto() { const e = M.estado || {}; return { aviso: e.aviso && e.aviso.n, fala: e.fala && e.fala.on ? e.fala.n : null, fx: e.fx && e.fx.n, min: e.relogio && e.relogio.min, cen: e.cenario && e.cenario.k, img: e.imagem && e.imagem.arq, ped: e.pedido && e.pedido.on ? e.pedido.n : null }; },
  sair() { this.saida = Date.now(); this.itens = []; this.snap = this.foto(); this.min0 = this.snap.min; },
  anotar() {
    if (!this.saida || !this.snap) return;
    const e = M.estado || {}, s = this.snap, agora = this.foto(), add = t => { if (!this.itens.includes(t)) this.itens.push(t); };
    if (agora.aviso && agora.aviso !== s.aviso && e.aviso) {
      const a = e.aviso, d = a.dados || {};
      add(a.tipo === 'titulo' ? `Título na tela: <b>${esc(a.txt)}</b>` : a.tipo === 'chegada' ? `Chegaram em <b>${esc(a.txt)}</b>` : a.tipo === 'cartaz' ? `Cartaz de procurado: <b>${esc(d.nome || '')}</b>` : a.tipo === 'guerra' && d.a && d.b ? `Teste de Guerra: <b>${esc(d.a.nome || '')}</b> ${d.a.t} × ${d.b.t} <b>${esc(d.b.nome || '')}</b> (${esc(((d.a.g >= 3 ? d.a : d.b).nome) || '')} venceu)` : `Aviso: ${esc(String(a.txt || '').slice(0, 90))}`);
    }
    if (agora.fala && agora.fala !== s.fala && e.fala) add(`<b>${esc(e.fala.nome || '???')}</b> falou${e.fala.txt ? `: “${esc(String(e.fala.txt).slice(0, 90))}${String(e.fala.txt).length > 90 ? '…' : ''}”` : ''}`);
    if (agora.fx && agora.fx !== s.fx && e.fx) add(`Efeito na tela: <b>${esc({ tremor: 'Tremor', haki: 'Haki do Rei', don: e.fx.txt || 'DON!', clarao: 'Clarão' }[e.fx.k] || e.fx.k)}</b>`);
    if (agora.cen !== s.cen && e.cenario && e.cenario.k) add(`O quadro mudou de cenário: <b>${esc(e.cenario.nome || '')}</b>`);
    if (agora.img && agora.img !== s.img) add('O mestre mostrou uma imagem no quadro');
    if (agora.ped && agora.ped !== s.ped && e.pedido) add(`O mestre pediu um teste: <b>${esc(ptRotulo(e.pedido))}</b>`);
    this.snap = { ...s, ...Object.fromEntries(Object.entries(agora).filter(([k, v]) => v != null)) };
  },
  voltar() {
    const fora = Date.now() - this.saida; if (!this.saida) return;
    const rol = (M.rolagens || []).filter(r => (r.em || 0) > this.saida && r.uid !== Eu.uid).sort((a, b) => a.em - b.em)
      .map(r => `${esc(r.nome || '?')} rolou${r.rot ? ' ' + esc(r.rot) : ''}: <b>${r.total}</b>`);
    const min1 = ((M.estado || {}).relogio || {}).min, dm = min1 != null && this.min0 != null ? min1 - this.min0 : 0;
    const L = [...this.itens, ...(dm > 0 ? [`O relógio andou ${dm >= 60 ? Math.round(dm / 6) / 10 + ' h' : dm + ' min'}`] : []), ...rol];
    this.saida = 0; this.itens = []; this.snap = null;
    if (fora < 60000 || !L.length || !Mesa.aberta) return;
    let el = document.getElementById('vf-c'); if (el) el.remove();
    el = Object.assign(document.createElement('div'), { id: 'vf-c', className: 'vf-c' });
    const min = Math.round(fora / 60000);
    el.innerHTML = `<div class="vf-cx" role="status"><p class="vf-tit">${ic('mesa:ampulheta', 32) || ic('modos:dia_noite', 32)} Enquanto você esteve fora <small>(${min} min)</small></p>
      <ul>${L.slice(-6).map(t => `<li>${t}</li>`).join('')}</ul>${L.length > 6 ? `<p class="nota">e mais ${L.length - 6}. O resto está no Histórico.</p>` : ''}
      <button class="vf-x" data-act="vf-fechar" aria-label="Fechar">×</button></div>`;
    document.body.appendChild(el);
    setTimeout(() => { const x = document.getElementById('vf-c'); if (x === el) x.remove(); }, 20000);
  }
};
document.addEventListener('visibilitychange', () => { if (!Mesa.aberta) return; if (document.hidden) Fora.sair(); else Fora.voltar(); });
Mesa.on(ch => { if (ch === 'estado' && document.hidden) Fora.anotar(); });
ACT['vf-fechar'] = () => { const x = document.getElementById('vf-c'); if (x) x.remove(); };
if (window.__expor) Object.assign(window, { Fora });
