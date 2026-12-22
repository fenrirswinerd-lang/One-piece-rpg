/* ═══════════ SONS DO SITE ═══════════
   Efeitos curtos e originais que já vêm no site (window.SONS). Nenhum é música de anime nem som de terceiro.
   Ordem de quem manda: 1) o som que o mestre escolheu em Som dos avisos; 2) o arquivo do site; 3) o bipe sintético de antes.
   Nada toca de novo ao recarregar: quem chama é sempre um acontecimento novo. */
const Sons = {
  ult: {},
  tem: n => !!(window.SONS || {})[n],
  /** toca um som do site. v = volume de 0 a 1 em cima do volume de efeitos da pessoa; folga = ms mínimos entre dois iguais */
  tocar(n, { v = 1, folga = 140, atraso = 0, loop = false } = {}) {
    const meu = ((M.estado || {}).sons || {})[n];
    if (meu && (M.arquivos || []).some(a => a.id === meu)) { Som2.efeito(meu); return null; }
    const u = (window.SONS || {})[n]; if (!u || !Som.ok() || Som2.mudo) return null;
    const t = Date.now(); if (t - (this.ult[n] || 0) < folga) return null; this.ult[n] = t;
    const a = Som2.registrar(new Audio(u)); a.volume = clamp((Som2.vol.e ?? .8) * v, 0, 1); a.loop = loop;
    const ja = () => a.play().catch(() => {}); if (atraso) setTimeout(ja, atraso * 1000); else ja();
    return a;
  },
  /* baixa os pequenos com calma, depois que a mesa abriu (ficam no cache do navegador) */
  preparar() { if (this.pronto) return; this.pronto = true; setTimeout(() => Object.values(window.SONS || {}).reduce((p, u) => p.then(() => fetch(u).then(r => r.blob()).catch(() => {})), Promise.resolve()), 9000); }
};
/* os sons que o site já tocava com bipe passam a usar o arquivo, quando existe um com o mesmo papel */
(() => {
  const TROCA = { canhao: ['canhao', 900], moeda: ['moeda', 160], sino: ['sino', 700], critico: ['critico', 300] }, orig = Som.tocar;
  Som.tocar = function (nome) { const x = TROCA[nome]; if (x && Sons.tem(x[0]) && this.ok()) { Sons.tocar(x[0], { folga: x[1] }); return; } return orig.apply(this, arguments); };
})();
/* chegou edição nova: a gaivota grita (só quem está com a mesa aberta na hora) */
(() => { const orig = Som2.evento; Som2.evento = function (nome, padrao) {
  if (nome === 'jornal' && !((M.estado || {}).sons || {}).jornal && Sons.tem('news_coo')) { Sons.tocar('news_coo', { v: .9 }); return; }
  return orig.apply(this, arguments); }; })();
Mesa.on(ch => { if (ch === 'estado' && Mesa.aberta) Sons.preparar(); });
if (window.__expor) Object.assign(window, { Sons });
