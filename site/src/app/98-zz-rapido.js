/* ═══════════ ABRIR RÁPIDO ═══════════
   Na primeira visita o site fica guardado no aparelho (sw.js). Da segunda em diante a página abre dali, sem esperar a internet, e a conferência de versão corre por trás.
   Só no site publicado: a prévia e o modo de teste não usam. */
const Rapido = {
  mexeu: false, nova: false,
  iniciar() {
    if (!('serviceWorker' in navigator) || !window.SW_URL || (TESTE && !window.__swTeste)) return;
    ['pointerdown', 'keydown'].forEach(n => addEventListener(n, () => { this.mexeu = true; }, { once: true, capture: true }));
    navigator.serviceWorker.addEventListener('message', e => { if ((e.data || {}).tipo === 'versao-nova') this.avisar(); });
    navigator.serviceWorker.register(window.SW_URL).catch(e => console.warn('guardar o site:', e.message));
    if (navigator.serviceWorker.controller) setTimeout(() => navigator.serviceWorker.controller.postMessage({ tipo: 'qual', v: window.VERSAO }), 1500);
    const c = navigator.connection || {}; if (c.saveData || /2g|3g/.test(c.effectiveType || '')) return;
    navigator.serviceWorker.ready.then(r => setTimeout(() => { if (r.active) { const so = L => [...new Set(L)].filter(u => typeof u === 'string' && /^assets\//.test(u)), A = Object.values(window.ASSETS || {}); r.active.postMessage({ tipo: 'adiantar', urls: so(A), manter: so(A.concat(Object.values(window.GIRO_URL || {}).flat())) }); }; }, 9000));
  },
  /* saiu versão nova: se a pessoa acabou de abrir e não tocou em nada, troca sozinho; senão, pergunta */
  avisar() {
    if (this.nova) return; this.nova = true;
    if (!this.mexeu && performance.now() < 12000) return location.reload();
    const b = document.createElement('div'); b.id = 'versao-nova'; b.setAttribute('role', 'status'); b.innerHTML = '<b>O site foi atualizado.</b> <button class="bt fino ouro" data-act="versao-trocar">Usar a versão nova</button><button class="bt fino" data-act="versao-depois">Depois</button>'; document.body.appendChild(b);
  }
};
ACT['versao-trocar'] = () => location.reload();
ACT['versao-depois'] = () => { const e = $('#versao-nova'); if (e) e.remove(); };
Rapido.iniciar();
