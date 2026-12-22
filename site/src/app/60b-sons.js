/* ═══════════ SONS DA MESA ═══════════
   Quem manda: 1) o som que o mestre escolheu em Som dos avisos; 2) um arquivo da mesa com o nome certo ("denden.mp3", "canhao.mp3"…);
   3) os sons feitos por computador que vêm no site (window.SONS), que começam DESLIGADOS: o Fenrir achou esquisitos. Sem nenhum, silêncio.
   Nada toca de novo ao recarregar: quem chama é sempre um acontecimento novo. */
const SOM_NOME = {   // chave: [nome para salvar o arquivo, jeitos de reconhecer, do melhor para o pior]
  titulo: ['village harbour', /village|harbou?r/, /minato[\s_-]*mura/], texto: ['recado', /recado|snail|caramujo/], denden: ['denden', /den.?den|mushi|puru/, /snail|caramujo/], canhao: ['canhao', /canh[aã]o|cannon/, /explos/], don: ['don', /\bdon+\b/, /impact/],
  jornal: ['news coo', /news.?coo|gaivota|seagull|jornal/], recompensa: ['cartaz', /cartaz|wanted|bounty|recompensa/], tesouro: ['tesouro', /tesouro|treasure/], liberado: ['liberado', /liberado|unlock/], ilha: ['ilha', /\bilha\b/], mar: ['mar', /tempestade|storm/], npc: ['encontro', /encontro/], loja: ['loja', /\bloja\b/], chegada: ['chegada', /chegada/],
  brinde: ['brinde', /brinde|kanpai|cheers/], caneca: ['caneca', /\bcaneca\b|\bmug\b/], continua: ['continua', /continu/], lacre: ['carta', /\bcarta\b|lacre|envelope/], sino: ['sino', /\bsino\b|\bbell\b/], moeda: ['moeda', /moeda|coin|dinheiro|money/], critico: ['critico', /cr[ií]tico|critical/], rufo: ['tambor', /tambor|rufo|drum/],
  casco: ['casco', /casco|hull|batida/], madeira: ['madeira', /madeira|wood/], vela: ['vela', /\bvelas?\b|\bsail/], agua: ['onda', /\bondas?\b|wave|[aá]gua|splash/], vento: ['vento', /vento|wind/], proa: ['proa', /\bproa\b/], revela: ['revela', /revela|reveal/],
  impacto: ['impacto', /impacto|soco|punch/], tinta: ['tinta', /tinta|\bink\b/], fogo: ['fogo', /fogo|\bfire\b|chama/], gelo: ['gelo', /\bgelo\b|\bice\b/], raio: ['raio', /\braio|trov[aã]o|thunder|lightning/], corte: ['corte', /\bcorte\b|slash|espada|sword/], sombra: ['sombra', /sombra|shadow/], luz: ['luz', /\bluz\b|light\b/], areia: ['areia', /areia|\bsand\b/], flor: ['flores', /\bflor/], gatcha: ['desligou', /desligou|gatcha/],
  fx_tremor: ['tremor', /tremor|terremoto|quake/], fx_haki: ['haki', /haki/], fx_clarao: ['clarao', /clar[aã]o|flash/], fx_rajada: ['rajada', /rajada|whoosh/], guerra: ['guerra', /\bguerra\b|\bwar\b/]
};
const Sons = {
  ult: {},
  /** o arquivo da mesa que vale para este som: o escolhido, ou o que tem o nome certo. 'nada' = o mestre quer silêncio */
  meu(n) {
    if (n === 'news_coo') n = 'jornal';
    const e = ((M.estado || {}).sons || {})[n], L = (M.arquivos || []).filter(a => a.cat === 'sfx' || a.cat === 'trilha'); if (e === 'nada') return 'nada'; if (e) { const a = L.find(x => x.id === e); if (a) return a; }
    for (const r of (SOM_NOME[n] || []).slice(1)) { const t = L.filter(a => r.test(String(a.nome || '').toLowerCase())), a = t.find(x => x.cat === 'sfx') || (n === 'titulo' || n === 'continua' ? t[0] : null); if (a) return a; }
    return null;
  },
  feitos: () => !!(M.estado || {}).sonsSite,
  tem(n) { const a = this.meu(n); return a === 'nada' ? false : !!a || (this.feitos() && !!(window.SONS || {})[n]); },
  /** v = volume de 0 a 1 em cima do volume de efeitos da pessoa; folga = ms mínimos entre dois iguais. Devolve { pause } */
  tocar(n, { v = 1, folga = 140, atraso = 0, loop = false } = {}) {
    const a = this.meu(n); if (a === 'nada' || !Som.ok() || Som2.mudo) return null; const u = a ? null : this.feitos() ? (window.SONS || {})[n] : null; if (!a && !u) return null;
    const t = Date.now(); if (t - (this.ult[n] || 0) < folga) return null; this.ult[n] = t;
    const r = { fora: false, som: null, pause() { this.fora = true; if (this.som) this.som.pause(); } };
    setTimeout(async () => { const src = u || await Arquivos.url(a.id); if (!src || r.fora) return; const s = r.som = Som2.registrar(new Audio(src)); s.volume = clamp((Som2.vol.e ?? .8) * (a ? Math.max(v, .8) : v), 0, 1); s.loop = loop; s.play().catch(() => {});
      if (!loop && a) s.addEventListener('timeupdate', () => { if (s.currentTime > (a.cat === 'trilha' ? 6 : 12)) { const x = s.volume - .12; if (x <= 0) s.pause(); else s.volume = x; } }); }, atraso * 1000);
    return r;
  }
};
/* os sons que o site já tocava com bipe passam a usar o arquivo, quando existe um com o mesmo papel */
(() => {
  const TROCA = { canhao: ['canhao', 900], moeda: ['moeda', 160], sino: ['sino', 700], critico: ['critico', 300] }, orig = Som.tocar;
  Som.tocar = function (nome) { const x = TROCA[nome]; if (x && Sons.tem(x[0]) && this.ok()) { Sons.tocar(x[0], { folga: x[1] }); return; } return orig.apply(this, arguments); };
})();
/* chegou edição nova: a gaivota grita (só quem está com a mesa aberta na hora) */
(() => { const orig = Som2.evento; Som2.evento = function (nome, padrao) {
  if (nome === 'jornal' && !Sons.meu('jornal') && Sons.feitos()) { Sons.tocar('news_coo', { v: .9 }); return; }
  if (nome !== 'titulo') { const a = Sons.meu(nome); if (a === 'nada') return; if (a) { Sons.tocar(nome); return; } }
  return orig.apply(this, arguments); }; })();
if (window.__expor) Object.assign(window, { Sons });
