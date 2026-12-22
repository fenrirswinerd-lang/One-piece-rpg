/* ═══════════ MOMENTOS: os botões do mestre para o Palco ═══════════
   Painel do mestre › Em cena. Cada botão abre uma janelinha curta: preenche, vê só aqui, mostra para todos. */
const MO = [   // [chave, nome, ícone, o que faz]
  ['titulo', 'Título', 'modos:lore_pdf', 'Nome do arco ou do episódio, com a música do título.'],
  ['pessoa', 'Apresentar alguém', 'mesa:npc', 'Retrato grande, nome e alcunha, como quando alguém aparece no anime.'],
  ['cartaz', 'Cartaz de procurado', 'modos:cartaz', 'O cartaz cai na tela. Dá pra ser um cartaz velho, com um valor antigo.'],
  ['golpe', 'Golpe de NPC', 'poderes:corte_voador', 'O nome do golpe corta a tela com o retrato de quem usou.'],
  ['carta', 'Carta lacrada', 'status:notas', 'Chega para uma pessoa ou para o bando. Quem recebe quebra o lacre.'],
  ['denden', 'Den Den Mushi', 'mesa:denden', 'Toca na tela até alguém atender. Quem fala é você.'],
  ['voto', 'Decisão do bando', 'trip:rumores', 'Cada um escolhe em segredo e você revela tudo junto.'],
  ['brinde', 'Brinde', 'itensop:sake', 'Para qualquer comemoração: vitória, gente nova, despedida. Um jogador também pode puxar.'],
  ['pausa', 'Intervalo', 'modos:ampulheta', 'Tela de descanso com contagem para voltar.'],
  ['continua', 'Continua…', 'modos:selo', 'Fecha a sessão com a tela escurecendo.']
];
const MoUI = { ret: null, d: {} };
/* de onde vem a pessoa: jogador, NPC do mundo, ficha do mestre, ou livre */
function moGente() {
  const L = (M.jogadores || []).filter(j => j.estilo && !j.mestre).map(j => { const f = fichaDe(j) || {}; return { v: 'j:' + j.uid, g: 'Bando', nome: nomeJ(j), alcunha: alcunhaJ(j), linha: f.profissao || '', valor: (M.recompensas || {})[j.uid] ?? num(f.recompensa) ?? 0, ret: j.foto || null, lado: 'bando' }; });
  try { mundoS().npcs.forEach(n => L.push({ v: 'm:' + n.id, g: 'Mundo', nome: n.nome || 'NPC', alcunha: '', linha: n.papel || '', valor: 0, ret: n.retrato || 'mesa:npc' })); } catch (e) { /* sem mundo ainda */ }
  try { pdms(S()).forEach(p => L.push({ v: 'p:' + p.id, g: 'Fichas do mestre', nome: nomePC(p), alcunha: (p.sheet || {}).alcunha || '', linha: (p.sheet || {}).tripulacao || (p.sheet || {}).profissao || '', valor: num((p.sheet || {}).recompensa) || 0, ret: (p.live && p.live.retrato) || 'mesa:npc' })); } catch (e) { /* sem fichas */ }
  try { muralDe().filter(x => !x.uid).forEach(x => L.push({ v: 'c:' + x.id, g: 'Cartazes do mural', nome: x.nome, alcunha: x.alcunha || '', linha: '', valor: num(x.valor) || 0, ret: x.ret || 'npcs:recruta', antigo: x.antigo })); } catch (e) { /* sem mural */ }
  return L;
}
const moQuemHTML = () => { const L = moGente(), gs = [...new Set(L.map(x => x.g))]; return `<label>Quem é <select data-chg="mo-quem"><option value="">Outra pessoa (escrever)</option>${gs.map(g => `<optgroup label="${g}">${L.filter(x => x.g === g).map(x => `<option value="${esc(x.v)}">${esc(x.nome)}</option>`).join('')}</optgroup>`).join('')}</select></label>`; };
const moRetHTML = () => `<div class="mo-ret"><span class="pl-r" id="mo-ret">${fotoCartaz(MoUI.ret, 'foto')}</span><button class="bt fino" data-act="mo-ret-ic">Escolher retrato</button><button class="bt fino" data-act="mo-ret-up">Enviar imagem</button></div>`;
const moMarcaHTML = (k, cor) => `<div class="gl-m" id="mo-marcas">${MARCA_ORDEM.map(m => `<button type="button" class="gl-mb mk-${m} ${k === m ? 'on' : ''}" data-act="gl-marca" data-k="${m}" title="${esc(MARCAS[m].d)}"><canvas></canvas><span>${MARCAS[m].n}</span></button>`).join('')}</div>
  <div class="gl-cor"><label>Cor <input type="color" id="gl-cor" value="${esc(cor || MARCAS[k || 'impacto'].cor)}" data-chg="gl-cor"></label><button class="bt fino" type="button" data-act="gl-cor-pad">Cor da marca</button></div>`;
/* as miniaturas são o próprio efeito, parado */
function moMinis(raizEl) { $$('.gl-mb', raizEl).forEach(b => { const on = b.classList.contains('on'), k = b.dataset.k; mcRodar(b.querySelector('canvas'), k, on ? ($('#gl-cor') || {}).value : MARCAS[k].cor, 2.4, true); }); }
const moForm = {
  titulo: () => { const arco = ((S().xp || {}).arco || '').trim(), si = sessaoInfo(); return `<label>Título <input id="mo-t" maxlength="60" value="${esc(arco || si.nome)}" autofocus></label><div class="mo-l"><label>Em cima <input id="mo-sup" maxlength="30" value="Sessão ${si.n}"></label><label>Embaixo (opcional) <input id="mo-sub" maxlength="80"></label></div><div class="tl-esc" role="radiogroup" aria-label="Jeito do título">${Object.entries(TL_EST).map(([k, [n, d]], i) => `<label class="check"><input type="radio" name="mo-est" value="${k}" ${i ? '' : 'checked'}> <span><b>${n}</b> <small>${d}</small></span></label>`).join('')}</div><p class="nota">A música do título e o segundo em que ela começa ficam em Som › Som dos avisos.</p>`; },
  pessoa: () => `<div class="mo-l">${moQuemHTML()}<label>Nome <input id="mo-t" maxlength="40"></label></div><div class="mo-l"><label>Alcunha <input id="mo-alc" maxlength="40" placeholder="Mão de Ferro"></label><label>Quem é, numa linha <input id="mo-linha" maxlength="60" placeholder="Capitão da base de Casca Branca"></label></div>
    <div class="mo-l"><label>Recompensa ฿ (0 não mostra) <input id="mo-valor" type="number" min="0" step="1000000" value="0"></label><label>Cor <select id="mo-lado">${Object.entries(PL_LADO).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>${moRetHTML()}`,
  cartaz: () => `<div class="mo-l">${moQuemHTML()}<label>Nome <input id="mo-t" maxlength="40"></label></div><div class="mo-l"><label>Alcunha <input id="mo-alc" maxlength="40"></label><label>Recompensa ฿ <input id="mo-valor" type="number" min="0" step="1000000" value="0"></label></div>${moRetHTML()}
    <label class="check"><input type="checkbox" id="mo-antigo"> Cartaz antigo <small class="nota">(papel gasto, manchado e rasgado: a recompensa que está nele é de anos atrás)</small></label><label class="check"><input type="checkbox" id="mo-mural"> Pregar também no mural de procurados</label>`,
  golpe: () => `<div class="mo-l">${moQuemHTML()}<label>Nome de quem usa <input id="mo-alc" maxlength="40"></label></div><label>Golpe <input id="mo-t" maxlength="44" placeholder="Nome do golpe"></label>${moRetHTML()}${moMarcaHTML(MoUI.d.m || 'impacto', MoUI.d.c)}`,
  carta: () => `<label>O que está escrito <textarea id="mo-t" rows="6" maxlength="1800" autofocus></textarea></label><div class="mo-l"><label>Assinado por (opcional) <input id="mo-de" maxlength="50"></label><label>Desenho do lacre <span class="mo-ret"><button class="bt fino" id="mo-lacre" data-act="mo-lacre">${ic(MoUI.d.lacre || 'modos:selo', 32)} Trocar</button></span></label></div>${moParaHTML('Quem recebe')}<p class="nota">Para uma pessoa só: ela lê sozinha e pode guardar no diário. Para o bando: quem quebrar o lacre abre para todos.</p>`,
  denden: () => `<label>Quem está ligando <input id="mo-t" maxlength="40" placeholder="Número desconhecido" autofocus></label>${moParaHTML('Na tela de quem toca')}<p class="nota">Toca até alguém atender. Aí o caramujo fica no canto, e é você quem fala.</p>`,
  voto: () => `<label>Pergunta <input id="mo-t" maxlength="110" placeholder="Entregar o mapa?" autofocus></label><div class="mo-l">${[0, 1, 2, 3, 4].map(i => `<label>Opção ${i + 1}${i > 1 ? ' (se quiser)' : ''} <input id="mo-o${i}" maxlength="50" value="${['Sim', 'Não'][i] || ''}"></label>`).join('')}</div>`,
  brinde: () => `<label>A que vocês brindam (opcional) <input id="mo-t" maxlength="90" placeholder="Ao novo companheiro!" autofocus></label>${bdQuemHTML()}<p class="nota">Quem você marcar ganha um copo. Quando o último erguer, sai o Kanpai. Quem ficou de fora só assiste.</p>`,
  pausa: () => `<div class="mo-l"><label>Minutos <input id="mo-min" type="number" min="1" max="60" value="10" autofocus></label><label>Texto <input id="mo-t" maxlength="40" value="Intervalo"></label></div>`,
  continua: () => `<label>O que vem depois (opcional) <input id="mo-t" maxlength="90" placeholder="Próximo destino: nome da ilha" autofocus></label>`
};
const moParaHTML = t => { const js = (M.jogadores || []).filter(j => j.estilo && !j.mestre); return `<fieldset class="mo-quem"><legend>${t}</legend><label class="check"><input type="radio" name="mo-para" value="" checked> O bando todo</label>${js.map(j => `<label class="check"><input type="radio" name="mo-para" value="${esc(j.uid)}"> ${esc(nomeJ(j))}</label>`).join('')}</fieldset>`; };
/* lê o formulário aberto e devolve o que mostrar */
function moLer(k) {
  const v = id => (($('#' + id) || {}).value || '').trim(), t = v('mo-t'), para = ((document.querySelector('input[name="mo-para"]:checked') || {}).value || ''), ret = MoUI.ret ? JSON.stringify(MoUI.ret) : '';
  const falta = m => { toast(m, { tipo: 'ruim' }); return null; };
  if (k === 'titulo') return t ? { av: ['titulo', t, { sup: v('mo-sup'), sub: v('mo-sub'), est: ($('[name="mo-est"]:checked') || {}).value || 'mar' }] } : falta('Escreva o título.');
  if (k === 'pessoa') return t ? { k, d: { nome: t, alcunha: v('mo-alc'), linha: v('mo-linha'), valor: Math.max(0, num(v('mo-valor')) || 0), lado: v('mo-lado'), retj: ret } } : falta('Escreva o nome.');
  if (k === 'cartaz') return t ? { av: ['cartaz', '', { nome: t, alcunha: v('mo-alc'), valor: Math.max(0, num(v('mo-valor')) || 0), ret: MoUI.ret || 'npcs:recruta', antigo: !!($('#mo-antigo') || {}).checked, uid: MoUI.uid || '' }], mural: !!($('#mo-mural') || {}).checked } : falta('Escreva o nome do cartaz.');
  if (k === 'golpe') return t ? { golpe: { n: novoId(), em: Date.now(), t, m: MoUI.d.m || 'impacto', c: v('gl-cor'), nome: v('mo-alc') || '???', retj: ret } } : falta('Escreva o nome do golpe.');
  if (k === 'carta') return t ? { k, d: { txt: t, de: v('mo-de'), lacre: MoUI.d.lacre || 'modos:selo', para: para ? [para] : [], todos: !para } } : falta('Escreva a carta.');
  if (k === 'denden') return { k, d: { de: t, para: para ? [para] : [] } };
  if (k === 'voto') { const ops = [0, 1, 2, 3, 4].map(i => v('mo-o' + i)).filter(Boolean); return ops.length > 1 ? { k, d: { perg: t, ops } } : falta('Dê pelo menos duas opções.'); }
  if (k === 'pausa') return { k, d: { txt: t, ate: Date.now() + clamp(num(v('mo-min')) || 10, 1, 60) * 60000 } };
  if (k === 'brinde') { const quem = bdLer(); return quem.length ? { k, d: { txt: t, quem } } : falta('Marque quem brinda.'); }
  return { k, d: { txt: t } };
}
ACT['mo-abrir'] = el => { if (!souMestre()) return; const k = el.dataset.k, x = MO.find(y => y[0] === k); if (!x) return; MoUI.k = k; MoUI.ret = null; MoUI.uid = '';
  Modal.abrir(`<h2>${ic(x[2], 32)} ${x[1]}</h2><p class="nota">${x[3]}</p><div class="mo-f">${moForm[k]()}</div><div class="modal-bts"><button class="bt fino" data-act="mo-ver">Ver só aqui</button><button class="bt ouro" data-act="mo-ir">Mostrar para todos</button></div>`, { classe: 'larga', titulo: x[1], onBind: m => { carregarArquivos(m); moMinis(m); } }); };
ACT['mo-quem'] = el => { const x = moGente().find(y => y.v === el.value), poe = (id, v) => { const c = $('#' + id); if (c) c.value = v; }; MoUI.ret = x ? x.ret : null; MoUI.uid = x && x.v.startsWith('j:') ? x.v.slice(2) : '';
  if (x) { if (MoUI.k === 'golpe') poe('mo-alc', x.nome); else { poe('mo-t', x.nome); poe('mo-alc', x.alcunha); poe('mo-linha', x.linha); poe('mo-valor', x.valor || 0); if (x.lado) poe('mo-lado', x.lado); const a = $('#mo-antigo'); if (a) a.checked = !!x.antigo; } } moRetNovo(); };
const moRetNovo = () => { const r = $('#mo-ret'); if (r) { r.innerHTML = fotoCartaz(MoUI.ret, 'foto'); carregarArquivos(r); } };
/* escolher ícone ou imagem fecha a janela: guarda o que já foi escrito e reabre igual */
const moGuardar = () => { const m = $('#modal .mo-f'); if (!m) return null; return $$('input, select, textarea', m).map(i => [i.id || i.name + '=' + i.value, i.type === 'checkbox' || i.type === 'radio' ? i.checked : i.value]); };
const moVoltar = (k, L) => { const r = MoUI.ret, u = MoUI.uid; ACT['mo-abrir']({ dataset: { k } }); MoUI.ret = r; MoUI.uid = u; $$('#modal .mo-f input, #modal .mo-f select, #modal .mo-f textarea').forEach(i => { const x = (L || []).find(y => y[0] === (i.id || i.name + '=' + i.value)); if (x) { if (typeof x[1] === 'boolean') i.checked = x[1]; else i.value = x[1]; } }); moRetNovo(); moMinis($('#modal')); };
ACT['mo-ret-ic'] = () => { const k = MoUI.k, L = moGuardar(); escolherIcone(['npcs', 'retratos', ...FOLHAS_ROSTOS, 'especies', 'especies2', 'bestiario'], ref => { MoUI.ret = ref; moVoltar(k, L); }); };
ACT['mo-ret-up'] = () => { const k = MoUI.k, L = moGuardar(); escolherArquivos('image/*', false, async fs => { const [a] = await enviarArquivos(fs, 'imagem'); if (a) { MoUI.ret = { arq: a.id }; moVoltar(k, L); } }); };
ACT['mo-lacre'] = () => { const k = MoUI.k, L = moGuardar(); escolherIcone(['modos', 'trip', 'tesouro', 'mar', 'navios'], ref => { MoUI.d.lacre = ref; moVoltar(k, L); }); };
ACT['mo-ver'] = () => { const x = moLer(MoUI.k); if (!x) return; Modal.fechar(); if (x.av) return Avisos.mostrar({ tipo: x.av[0], txt: x.av[1], dados: x.av[2] }); if (x.golpe) return Palco.golpe({ t: x.golpe.t, m: x.golpe.m, c: x.golpe.c, nome: x.golpe.nome, foto: fotoCartaz(plJ(x.golpe.retj), x.golpe.nome) });
  if (CENAS_RAPIDAS[x.k]) return Palco.rapida(x.k, x.d); const p = { n: 'previa' + Date.now(), em: Date.now(), k: x.k, d: JSON.stringify(x.d) }, c = CENAS_ESPERA[x.k], el = Palco.camada(); Palco.limpar(); Palco.chave = 'previa'; el.className = `palco2 on esp pl-${x.k}`; el.innerHTML = c.html(p, x.d); if (c.pronto) c.pronto(el, p, x.d, true, false); el.insertAdjacentHTML('beforeend', '<button class="palco-x" data-act="mo-fim-previa" aria-label="Fechar a prévia" style="position:fixed;top:14px;right:14px;pointer-events:auto">×</button>'); };
ACT['mo-fim-previa'] = () => Palco.limpar();
ACT['mo-ir'] = async () => { const k = MoUI.k, x = moLer(k); if (!x) return; Modal.fechar();
  if (x.av) await avisar(...x.av); else if (x.golpe) await gravarEstado({ golpe: x.golpe }); else { Palco.espiar = false; await plGravar(x.k, x.d); }
  if (x.mural) { const d = x.av[2]; if (d.uid) pregarJogador(d.uid, d.valor); else gravarMural([...muralDe().filter(y => !(y.nome === d.nome && !!y.antigo === d.antigo && !y.uid)), { id: novoId(), nome: d.nome, alcunha: d.alcunha, valor: d.valor, ret: d.ret, antigo: d.antigo || undefined, em: Date.now() }]); }
  toast(`<b>${esc(MO.find(y => y[0] === k)[1])}</b> na tela de todos.`, { tipo: 'bom' }); };
/* aba Em cena: momentos em cima, efeitos e cenas curtas embaixo */
(() => { const orig = PainelMestre.cena; PainelMestre.cena = function (e) {
  return `<p class="pm-sub">${ic('modos:capitao', 20)} Momentos <small class="nota">escolha, preencha e solte</small></p><div class="mo-g">${MO.map(([k, n, i, d]) => `<button class="mo-b" data-act="mo-abrir" data-k="${k}" title="${esc(d)}">${ic(i, 32)}<span>${n}</span></button>`).join('')}</div>
    <label class="check"><input type="checkbox" data-chg="mo-golpes" ${e.golpesOff ? '' : 'checked'}> Os jogadores podem gritar os golpes na tela</label>` + orig.call(this, e); }; })();
ACT['mo-golpes'] = el => gravarEstado({ golpesOff: el.checked ? APAGAR : true });
/* o Título na tela saiu de Comando e veio para cá: lá fica só o caminho */
(() => { const orig = PainelMestre.mesa; PainelMestre.mesa = function (e) { return orig.call(this, e).replace(titPainelHTML(), `<p class="pm-sub">Título na tela</p><p class="nota">Agora fica em <b>Em cena</b>, junto dos outros momentos. <button class="link" data-act="mt-aba" data-a="cena">Abrir Em cena</button></p>`); }; })();
AVISOS_SOM.push(['don', 'Batida dos nomes e golpes'], ['lacre', 'Lacre quebrando'], ['denden', 'Den Den Mushi tocando'], ['brinde', 'Brinde (Kanpai)'], ['caneca', 'Caneca do brinde'], ['continua', 'Continua…'], ['canhao', 'Canhão'], ['sino', 'Sino'], ['moeda', 'Dinheiro']);

if (window.__expor) Object.assign(window, { moLer, moGente, MoUI });

/* ───── sons na hora: um toque e todo mundo ouve (os do GPT e os do site; cada um pode ser trocado em Som › Som dos avisos) ───── */
const BORDO_SONS = [['sino', 'Sino', 'mesa:sino'], ['canhao', 'Canhão', 'navios:canhao'], ['casco', 'Batida no casco', 'mar:navio_pirata'], ['madeira', 'Madeira rachando', 'navios:mastro'], ['vela', 'Vela abrindo', 'navios:vela'], ['agua', 'Onda', 'mar:maremoto'], ['vento', 'Vento', 'clima:vento'], ['news_coo', 'News Coo', 'modos:newscoo'], ['rufo', 'Tambor', 'mesa:gramofone'], ['don', 'DON!', 'modos:selo'], ['proa', 'Proa do navio', 'navios:carranca']];
ACT['bordo-som'] = el => { if (souMestre() && BORDO_SONS.some(x => x[0] === el.dataset.k)) gravarEstado({ bordoSom: { n: novoId(), k: el.dataset.k, em: Date.now() } }); };
const BordoSom = { n: null };
Mesa.on(ch => { if (ch !== 'estado' || !Mesa.aberta) return; const x = (M.estado || {}).bordoSom, n = x ? x.n : ''; if (BordoSom.n === null) { BordoSom.n = n; return; } if (!n || n === BordoSom.n) return; BordoSom.n = n; if (Math.abs(Date.now() - (x.em || 0)) < 20000 && BORDO_SONS.some(y => y[0] === x.k)) Sons.tocar(x.k, { folga: 0 }); });
(() => { const orig = PainelMestre.cena; PainelMestre.cena = function (e) {
  return orig.call(this, e) + `<details class="pm-hora" data-tog="pm-sons" ${lembrar('pm-sons') === '1' ? 'open' : ''}><summary>Sons na hora <small>um toque e todo mundo ouve</small></summary><div class="chips">${BORDO_SONS.filter(x => Sons.tem(x[0])).length ? '' : '<small class="nota">Nenhum com som ainda. Mande os seus em Som › Som dos avisos.</small>'}${BORDO_SONS.filter(x => Sons.tem(x[0])).map(([k, n, i]) => `<button class="chip" data-act="bordo-som" data-k="${k}">${temIc(i) ? ic(i, 20) + ' ' : ''}${n}</button>`).join('')}</div></details>`; }; })();
AVISOS_SOM.push(['casco', 'Batida no casco'], ['madeira', 'Madeira rachando'], ['vela', 'Vela abrindo'], ['news_coo', 'News Coo'], ['proa', 'Proa do navio']);
