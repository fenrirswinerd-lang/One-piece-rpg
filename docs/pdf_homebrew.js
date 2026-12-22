/* Gera "Nossas homebrews" em PDF a partir da mesma lista que o site usa (site/src/app/73b-homebrew.js).
   uso: servir site/dist em localhost:8123 e rodar: node docs/pdf_homebrew.js saida.pdf */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
const F = path.join(__dirname, '../site/assets/fonts/'), f64 = n => 'data:font/woff2;base64,' + fs.readFileSync(F + n).toString('base64'), saida = process.argv[2] || 'homebrews.pdf';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 3 });
  await p.addInitScript(() => { window.__expor = true; }); await p.goto('http://localhost:8123/previa_livro.html'); await p.waitForTimeout(2500);
  const D = await p.evaluate(() => ({ HB, HB_SELO, HB_ABERTO, tam: NV_TAMS.map(t => { const c = nvCalc(nvDeModelo(t)), g = nvGente(t, c.can); return [t, !['Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'].includes(t), g.nav[0], g.nec, g.cabe, c.pvMax, c.vel, c.canMax, NV.modelo[t].p / 1e6]; }) }));
  /* os ícones em pixel art, recortados da própria folha */
  const png = {}; for (const r of new Set(D.HB.map(h => h.ic))) {
    await p.evaluate(r => { document.body.innerHTML = '<div id="x" style="display:inline-block;width:32px;height:32px"></div>'; document.documentElement.style.background = document.body.style.background = '#ffffff'; document.body.className = ''; document.body.id = 'nada'; document.querySelector('#x').innerHTML = window.__ic(r, 32); }, r);
    png[r] = 'data:image/png;base64,' + (await (await p.$('#x')).screenshot()).toString('base64'); }
  const tab = (t, cls = '') => `<table class="${cls}"><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const slug = t => 'h' + D.HB.findIndex(h => h.t === t), gs = [...new Set(D.HB.map(h => h.g))];
  const navios = tab([['Tamanho', 'Leme', 'Bem tocado', 'Cabem', 'PV', 'Nós', 'Canhões', 'Preço'], ...D.tam.map(l => [`<b>${l[0]}</b>${l[1] ? ' <i class="n">nosso</i>' : ''}`, l[2], l[3], l[4], l[5], l[6], 'até ' + l[7], `฿ ${l[8]} mi`])], 'num') + '<p class="pe"><b>Leme</b> é o mínimo de gente para o navio andar. <b>Bem tocado</b> cobre leme, limpeza, vigia, cozinha e os canhões do modelo pronto. O protagonista conta.</p>';
  const item = h => `<section class="i" id="${slug(h.t)}"><header><img src="${png[h.ic]}" alt=""><h3>${h.t}</h3><span class="s ${h.selo}">${D.HB_SELO[h.selo]}</span></header><p class="para">${h.para}</p><ul>${h.como.map(x => `<li>${x}</li>`).join('')}</ul>${h.tab ? tab(h.tab, h.tab[0].length > 6 ? 'num' : '') : ''}${h.navios ? navios : ''}${h.ex ? `<p class="ex"><b>Exemplo.</b> ${h.ex}</p>` : ''}<p class="pe"><b>No site:</b> ${h.onde}${h.pg ? ` <b>Livro:</b> ${h.pg}` : ''}</p></section>`;
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Nossas homebrews · Mesa One Piece</title><style>
  @font-face{font-family:J;src:url(${f64('jersey-10-latin-400-normal.woff2')})}@font-face{font-family:A;src:url(${f64('atkinson-hyperlegible-latin-400-normal.woff2')})}@font-face{font-family:A;font-weight:700;src:url(${f64('atkinson-hyperlegible-latin-700-normal.woff2')})}@font-face{font-family:B;src:url(${f64('beli-pixel.woff2')});unicode-range:U+0E3F}
  @page{size:A4;margin:16mm 17mm 17mm}*{box-sizing:border-box}html{background:#fff}body{margin:0;font:11pt/1.48 B,A,sans-serif;color:#23170c}
  h1{font:400 46pt/.9 J;margin:0 0 3mm;color:#8f1d14}h2{font:400 27pt/1 J;color:#8f1d14;margin:9mm 0 0;padding-bottom:1.5mm;border-bottom:1.2pt solid #23170c;break-after:avoid}h3{font:400 20pt/1 J;margin:0;flex:1}
  .lead{font-size:12.5pt;margin:0 0 3mm}.i{break-inside:avoid;padding:5mm 0 1mm}.i header{padding-right:.6mm;display:flex;align-items:center;gap:3mm;break-after:avoid}.i img{width:9mm;height:9mm;image-rendering:pixelated}
  .para{margin:1.5mm 0 2mm;font-size:12pt}ul{margin:0 0 2.5mm;padding-left:5.5mm}li{margin:0 0 1.1mm;padding-left:1mm}p{margin:0 0 2mm}
  .s{font:700 9pt/1 A;padding:1.3mm 2.4mm;border:1pt solid #23170c}.s.livro{background:#2d5f7c;color:#fff;border-color:#2d5f7c}.s.proposta{background:#f2c14e;border-color:#f2c14e}
  table{border-collapse:collapse;margin:1mm 0 3mm;width:100%;font-size:10.5pt;break-inside:avoid}th,td{text-align:left;padding:1.3mm 2.2mm;border-bottom:.5pt solid #b79d74;vertical-align:top}th{font-weight:700;border-bottom:1.2pt solid #23170c}.num td:not(:first-child),.num th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}
  .n{font-style:normal;font-size:9pt;color:#7a5200}.ex{background:#f7ecd4;padding:2.2mm 3.2mm}.pe{font-size:10pt;color:#4d3b28}
  .ind{break-inside:auto}.ind tr{break-inside:avoid}.ind .g{break-after:avoid}.ind td{padding:1.15mm 2.2mm}.ind a{color:inherit;text-decoration:none;font-weight:700}.ind .g td{font:400 15pt/1 J;color:#8f1d14;padding-top:2.4mm;border-bottom:1pt solid #23170c}.ind .s{font-size:8.5pt;padding:.9mm 1.8mm;white-space:nowrap;display:inline-block}
  .ab li{margin-bottom:2mm}</style>
  <h1>Nossas homebrews</h1><p class="lead">Como ficou cada regra que a gente criou para a mesa de One Piece. É para o mestre bater o olho e lembrar.</p>
  <p><span class="s mesa">da mesa</span> já combinado &nbsp; <span class="s livro">do livro</span> o site só faz a conta &nbsp; <span class="s proposta">proposta</span> falta você aprovar o número</p>
  <table class="ind"><tbody>${gs.map(g => `<tr class="g"><td colspan="3">${g}</td></tr>${D.HB.filter(h => h.g === g).map(h => `<tr><td style="width:47mm"><a href="#${slug(h.t)}">${h.t}</a></td><td>${h.curto || h.para}</td><td><span class="s ${h.selo}">${D.HB_SELO[h.selo]}</span></td></tr>`).join('')}`).join('')}</tbody></table>
  ${gs.map((g, i) => `<h2${i ? '' : ' style="break-before:page;margin-top:0"'}>${g}</h2>${D.HB.filter(h => h.g === g).map(item).join('')}`).join('')}
  <h2>Falta você decidir</h2><ul class="ab" style="margin-top:4mm">${D.HB_ABERTO.map(x => `<li>${x}</li>`).join('')}</ul></html>`;
  const q = await b.newPage(); await q.setContent(html); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(400);
  await q.pdf({ path: saida, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true, displayHeaderFooter: true, headerTemplate: '<i></i>', footerTemplate: '<div style="width:100%;padding:0 17mm;font:8pt sans-serif;color:#5a4732;display:flex;justify-content:space-between"><span>Mesa One Piece · v34 · só para o mestre</span><span class="pageNumber"></span></div>' });
  await b.close(); console.log(saida);
})();
