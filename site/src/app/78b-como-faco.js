/* ═══════════ COMO EU FAÇO… (só o mestre) ═══════════
   O mapa diz ONDE cada coisa mora; aqui é COMO se faz, em até três passos, com um botão que abre a aba e aponta
   o botão certo na tela. Nasceu das perguntas do Fenrir ("como é que eu faço isso mesmo?").
   Uma linha nova em COMO já entra na busca. s = o que apontar; pm = aba do Painel do mestre; faz = preparo antes de apontar. */
const COMO = [
  ['Antes da sessão', [
    { q: 'Dar número e nome para a sessão', p: ['Clique no título lá em cima: “Sessão 1 · nome”.', 'Mude o nome. “Começar a próxima” já soma 1 no número.', 'Quer mostrar na tela de todos? Marque a caixinha antes de salvar.'], s: '.ses-bt', b: 'titulo episodio' },
    { q: 'Escrever o jornal', p: ['Escreva a manchete, o texto e ponha uma foto. A prévia do lado mostra como fica.', 'Publicar: a News Coo passa e o jornal cai na tela de todos.'], r: 'jornal', s: '[data-act="jn-pub"]', b: 'noticia news coo' },
    { q: 'Subir imagem, música ou efeito', p: ['No Painel do mestre: imagens ficam em Quadro; música e efeitos, em Som.', 'Dá para subir várias de uma vez.'], r: 'mesa', pm: 'quadro', s: '#mt-mestre [data-act="pm-enviar"]', b: 'mp3 foto arquivo som' },
    { q: 'Montar uma luta e ver se ela é difícil', p: ['Ponha os inimigos. O site diz se é fácil, média, difícil ou mortal.', '“Levar para a luta” já abre o combate com eles.'], r: 'encontro', s: '[data-act="enc-add"]', b: 'encontro inimigo dificuldade' },
    { q: 'Preparar a ilha', p: ['Crie a ilha, os NPCs e o que eles já sabem.', 'O cadeado mostra ou esconde de cada um. Nada aparece antes de você abrir.'], r: 'mundo', s: '[data-act="mu-ilha-nova"]', b: 'lugar npc mapa' },
    { q: 'Atualizar a lore do Escudo', p: ['Escudo de lore › Atualizar a lore. Escolha o arquivo lore_do_mestre.json.', 'Fica só na sua conta: nenhum jogador lê, e não precisa subir o site de novo.'], r: 'escudolore', s: 'label[for="el-arq"]', b: 'historia cenas elenco arco segredo notion obsidian arquivo trocar' },
    { q: 'Deixar um amigo entrar na mesa', p: ['Escreva o e-mail do Google dele e clique em Liberar.', 'Ele entra pelo mesmo link que você usa.'], r: 'ajustes', s: '[data-act="mb-add"]', b: 'jogador novo convite email' }]],
  ['Coisas na tela de todos', [
    { q: 'Apresentar alguém (nome, alcunha, recompensa)', p: ['Painel do mestre › Em cena › Apresentar alguém.', 'Escolha um NPC que já existe ou escreva o nome. “Ver só aqui” testa antes.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="pessoa"]', b: 'npc vilao chegada entrada retrato personagem' },
    { q: 'Fazer um NPC gritar um golpe', p: ['Painel do mestre › Em cena › Golpe de NPC.', 'Escreva o golpe e escolha a marca: fogo, tinta, gelo, corte…'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="golpe"]', b: 'tecnica ataque grito marca vilao' },
    { q: 'Os jogadores gritarem os golpes deles', p: ['Cada um monta os seus em Personagem › Golpes: marca, cor e até 8 nomes.', 'Na Mesa eles viram botões perto dos dados. Usar uma Técnica da ficha também solta.', 'Quer silêncio? Desmarque a caixinha.'], r: 'mesa', pm: 'cena', s: '[data-chg="mo-golpes"]', b: 'golpe tecnica efeito personagem marca' },
    { q: 'Mostrar um cartaz velho, com valor antigo', p: ['Painel do mestre › Em cena › Cartaz de procurado.', 'Marque “Cartaz antigo”: papel gasto, manchado e rasgado. Dá para pregar no mural também.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="cartaz"]', b: 'recompensa procurado antigo velho wanted' },
    { q: 'Entregar uma carta', p: ['Painel do mestre › Em cena › Carta lacrada.', 'Escolha quem recebe. A pessoa quebra o lacre e pode guardar no diário.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="carta"]', b: 'bilhete lacre segredo mensagem' },
    { q: 'Fazer o Den Den Mushi tocar', p: ['Painel do mestre › Em cena › Den Den Mushi.', 'Toca na tela até alguém atender. Quem fala é você.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="denden"]', b: 'ligacao telefone caracol chamada' },
    { q: 'O bando decidir junto', p: ['Painel do mestre › Em cena › Decisão do bando. Escreva a pergunta e as opções.', 'Cada um escolhe em segredo. Você revela tudo de uma vez.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="voto"]', b: 'votacao voto escolha opcoes' },
    { q: 'Brindar, dar intervalo ou fechar com “Continua…”', p: ['Painel do mestre › Em cena. São três botões: Brinde, Intervalo e Continua…', 'No Brinde, marque quem entra. O jogador também pode puxar um, na Mesa, e você solta quando quiser.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="brinde"]', b: 'kanpai pausa descanso fim da sessao sake' },
    { q: 'Tocar um som na hora (canhão, sino, vela…)', p: ['Painel do mestre › Em cena › Sons na hora, lá embaixo.', 'Um toque e todo mundo ouve. Dá para trocar cada um em Som › Som dos avisos.'], r: 'mesa', pm: 'cena', s: '[data-act="bordo-som"]', b: 'efeito sonoro barulho tambor news coo casco madeira' }]],
  ['O navio e as nossas regras', [
    { q: 'Lembrar como ficou uma homebrew nossa', p: ['Colinha do mestre › As nossas homebrews.', 'Cada uma diz para que serve, como funciona e onde fica.'], r: 'colinha', s: '#homebrews h2', b: 'homebrew regra casa moral abordagem frota guerra xp' },
    { q: 'Escolher: só nós ou bando cheio', p: ['Tripulação › Quem faz o quê a bordo › Que bando é esse?', '“Perguntar pro bando na tela” abre a votação. Quando revelar, clique em Vale.'], r: 'tripulacao', s: '.qf-js', b: 'marujo figurante npc protagonista votacao jeito' },
    { q: 'Ver quem cobre cada trabalho e zarpar', p: ['Tripulação › Quem faz o quê a bordo. O que falta aparece primeiro.', 'Cada jogador escolhe o dele. “Zarpar” mostra os postos na tela de todos.'], r: 'tripulacao', s: '#qf', b: 'funcao efetivo leme limpeza vigia cozinha partir viagem' },
    { q: 'Lembrar o que o capitão pode fazer', p: ['Tripulação › Quem faz o quê, no fim: Peso do Mundo e Ordem do Capitão.', 'O capitão usa dali. O descanso longo do grupo devolve os usos.'], r: 'tripulacao', s: '.cp, #qf', b: 'peso do mundo ordem capitao imediato vantagem' },
    { q: 'Abrir uma vaquinha no Cofre', p: ['No Estaleiro, toda peça cara tem “fazer vaquinha”. Ou escreva a meta aqui no Cofre.', 'A barra mostra quem pôs quanto. Quando fechar, dá para mostrar na tela.'], r: 'banco', s: '[data-chg="bc-meta"]', b: 'dinheiro meta juntar banco cofre deposito' },
    { q: 'Mostrar o desenho do navio para eles', p: ['Navio › O navio. A planta é só sua até você mostrar.', '“Mostrar o desenho para todos” abre na tela e libera a planta na aba deles.'], r: 'navio', antes: () => { VIEWS.navio.aba = 'navio'; }, s: '[data-act="pla-revelar"], [data-act="pla-esconder"]', b: 'planta revelar arte folha' },
    { q: 'Construir o navio aos poucos', p: ['Navio › O navio, em “Só você”. São 8 etapas, da quilha à última demão.', 'O botão dourado marca a próxima etapa e mostra na tela de todos.'], r: 'navio', antes: () => { VIEWS.navio.aba = 'navio'; }, s: '[data-act="pla-avancar"], [data-act="pla-etapa"]', b: 'obra etapa construcao quilha casco' },
    { q: 'Batizar o navio', p: ['Navio › O navio › Batizar o navio. Escreva o nome.', 'O nome entra na tela de todos com o navio inteiro.'], r: 'navio', antes: () => { VIEWS.navio.aba = 'navio'; }, s: '[data-act="pla-batizar"], [data-act="pla-revelar"]', b: 'nome batismo' },
    { q: 'Ver quanta gente precisa para navegar', p: ['Navio › Estaleiro › Comparar tamanhos.', 'Mostra os 11 tamanhos, do Bote ao Titã.'], r: 'navio', antes: () => { VIEWS.navio.aba = 'estaleiro'; }, s: '[data-est-det="tam"]', b: 'tamanho tripulantes efetivo comparar' },
    { q: 'Aumentar o navio do bando', p: ['Navio › Estaleiro › Ampliar o navio › Crescer para…', 'Fica com tudo que já tem. Paga a madeira que falta e espera a obra.', 'Não aparece? O navio foi digitado à mão: clique antes em Montar por peças.'], r: 'navio', antes: () => { VIEWS.navio.aba = 'estaleiro'; }, s: '[data-est-det="Ampliar o navio"], [data-act="est-ligar"]', b: 'ampliar crescer reforma tamanho' }]],
  ['Durante a sessão', [
    { q: 'Mostrar uma imagem para todos', p: ['Painel do mestre › Quadro. Clique na imagem: ela aparece no quadro de todo mundo.', '“Esconder” tira.'], r: 'mesa', pm: 'quadro', s: '#mt-mestre .pm-corpo', b: 'cena lugar foto quadro' },
    { q: 'Apontar uma coisa na imagem', p: ['Com uma imagem no quadro, clique no ◎ do canto e depois no lugar.', 'Todo mundo vê a mira por alguns segundos.'], r: 'mesa', s: '#qd-foco-bt', b: 'foco mira destaque' },
    { q: 'Pedir um teste a eles', p: ['Painel do mestre › Em cena. Escolha a perícia e quem rola.', 'Cada um recebe um cartão com o botão de rolar. A CD só aparece se você deixar.'], r: 'mesa', pm: 'cena', s: '[data-act="pt-pedir"]', b: 'percepcao salvaguarda cd rolar' },
    { q: 'Soltar um efeito na tela (tremor, Haki do Rei, rajada…)', p: ['Painel do mestre › Em cena › Efeitos na tela. Um clique e aparece para todos.', 'DON!, Vivre Card, Log Pose e passagem de tempo têm um campo para o texto.'], r: 'mesa', pm: 'cena', s: '[data-act="cn-fx"]', b: 'don vivre card log pose escuridao' },
    { q: 'Passar o tempo', p: ['Painel do mestre › Tempo. +1 h, +8 h ou +1 dia.', 'Com a caixinha marcada, o céu corre na tela de todos.'], r: 'mesa', pm: 'tempo', s: '#mt-mestre [data-act="pm-tempo"]', b: 'relogio dia noite descanso clima' },
    { q: 'Mostrar o nome do arco ou do episódio na tela', p: ['Painel do mestre › Em cena › Título.', 'Escolha o jeito: Mar (episódio), Mapa (arco) ou Faixa preta (momento sério).', '“Ver só aqui” testa antes, com a música.'], r: 'mesa', pm: 'cena', s: '[data-act="mo-abrir"][data-k="titulo"]', b: 'titulo arco episodio' },
    { q: 'Trocar a música do título de episódio', p: ['Painel do mestre › Som › Som dos avisos › Título na tela.', 'Escolha um efeito ou uma trilha. Da trilha toca só o começo, e dá para dizer em que segundo ela entra.', 'Arquivo com “Village Harbor” ou “Minato Mura” no nome entra sozinho.'], r: 'mesa', pm: 'som', s: '#mt-mestre [data-act="pm-subsom"][data-s="avisos"]', b: 'village harbor som arco musica' },
    { q: 'Mandar um recado para todos', p: ['Painel do mestre › Comando › Den Den Mushi. Escreva e clique em Avisar.'], r: 'mesa', pm: 'mesa', s: '#pm-aviso', b: 'aviso denden mensagem' },
    { q: 'Liberar uma aba para os jogadores', p: ['Painel do mestre › Comando › Liberar para os jogadores.', 'Cadeado aberto: eles veem.'], r: 'mesa', pm: 'mesa', s: '#mt-mestre [data-act="pm-liberar"]', b: 'jornal tripulacao cadeado trancar' },
    { q: 'Começar uma luta', p: ['Jogadores entram com um clique. Inimigos: “Inimigo do Manual” ou “Criatura rápida”.', 'Role a iniciativa e clique em Começar combate.'], r: 'combate', s: '[data-act="cb-add-pcs"]', b: 'iniciativa turno batalha' },
    { q: 'Apontar um lugar no mapa de combate', p: ['Dois cliques no mapa: a mira aparece para todo mundo.', 'Os jogadores também podem.'], r: 'tatico', s: '#tt-mapa', b: 'mira mostrar aqui ping' },
    { q: 'Pôr alguém no alto (mastro, telhado) ou marcar o chão', p: ['No Mapa de combate, clique na ficha: a altura está no painel dela.', '“Marca no chão” deixa a rachadura, o queimado ou a tinta do golpe até a luta acabar.'], r: 'tatico', s: '[data-act="tt-modo"][data-m="marca"]', b: 'altura voando cratera rachadura fogo gelo cicatriz' },
    { q: 'Batalha enorme, exército contra exército', p: ['Use quando a pergunta é “quem ganhou essa guerra?” e os jogadores não lutam golpe a golpe.', 'Painel do mestre › Comando › Teste de Guerra. Diga o que cada lado tem.', 'O site rola, soma e mostra o resultado e as perdas para todos.'], r: 'mesa', pm: 'mesa', s: '[data-act="gr-abrir"]', b: 'guerra frota exercito' },
    { q: 'Navio contra navio', p: ['Ponha os navios, arraste no mapa e role a iniciativa.', 'Ligue “Mostrar esta aba para os jogadores”: cada um escolhe um posto e tem um lance por batalha.', 'Rochedo, neblina e redemoinho ficam embaixo do mapa.'], r: 'naval', s: '[data-act="bn-ini"]', b: 'batalha naval canhao lance neblina rochedo' },
    { q: 'Teste de Navegação', p: ['Painel do mestre › Comando. O site acha o navegador e a CD do mar sozinho.', 'Falhou? Vá em Viagem e role o encontro.'], r: 'mesa', pm: 'mesa', s: '[data-act="pm-nav"]', b: 'mar viagem log pose' },
    { q: 'Rolar escondido', p: ['Marque “secreta” antes de rolar. Só você vê.'], r: 'mesa', s: '.ck-mini', b: 'dado segredo' },
    { q: 'Tirar uma dúvida de regra na hora', p: ['Tecla P em qualquer aba. Pergunte do seu jeito.', 'A resposta vem com a página do livro.'], r: 'oraculo', s: '#vista input', b: 'livro regra pergunta' }]],
  ['Depois da luta e no fim', [
    { q: 'Dar XP de uma luta que caiu de improviso', p: ['Em Encontro, confira se “improvisado” está marcado e quem lutou.', 'Registrar vitória: divide só entre quem participou.'], r: 'encontro', s: '[data-act="enc-vitoria"]', b: 'xp barra bonus vitoria' },
    { q: 'Dar XP sem montar o encontro', p: ['Escreva o que foi, o XP total e quem lutou.'], r: 'barra', s: '[data-act="bx-manual"]', b: 'xp mao' },
    { q: 'Fechar o arco: todo mundo sobe de nível', p: ['Confira quem está com a barra cheia (sobe 2).', 'Feche. Cada jogador recebe na tela o que ganha no nível novo.', 'Ele muda o nível na planilha e clica em Atualizar ficha.'], r: 'barra', s: '[data-act="bx-marco"]', b: 'nivel marco upar subir' },
    { q: 'Mudar a recompensa de alguém', p: ['Mude o valor. Publicar cartaz faz ele cair na tela de todos.'], r: 'recompensas', s: '#vista input[type="number"]', b: 'cartaz berries procurado' },
    { q: 'Levar o resumo da sessão para o chat de lore', p: ['“Copiar resumo” junta tudo que o site anotou e as suas notas.'], r: 'diario', s: '[data-act="di-resumo"]', b: 'diario copiar chatgpt' },
    { q: 'Guardar uma cópia de tudo', p: ['Baixa um arquivo com a mesa inteira. Faça de vez em quando.'], r: 'ajustes', s: '[data-act="aj-baixar"]', b: 'backup salvar seguranca' },
    { q: 'Ver a tela do jeito que um jogador vê', p: ['Escolha o jogador. Você vê a aba dele, no modo dele.'], r: 'personagem', s: '[data-act="espiar"]', b: 'espiar ficha jogador' }]]
];
const comoLista = COMO.flatMap(([, l]) => l);
const Holofote = {
  t: null,
  tirar() { clearTimeout(this.t); const e = document.getElementById('holofote'); if (e) e.remove(); },
  em(alvo, txt) {
    this.tirar(); const h = Object.assign(document.createElement('div'), { id: 'holofote', className: 'holofote' }); h.setAttribute('role', 'status'); h.innerHTML = `<i></i><b>${esc(txt || 'É aqui')}</b>`; document.body.appendChild(h);
    const por = () => { if (!h.isConnected) return; const r = alvo.getBoundingClientRect(), v = r.width > 0 && r.bottom > 0 && r.top < innerHeight; h.hidden = !v; if (v) { const m = 8, i = h.firstChild; Object.assign(i.style, { left: r.left - m + 'px', top: r.top - m + 'px', width: r.width + 2 * m + 'px', height: Math.min(r.height, innerHeight) + 2 * m + 'px' }); const b = h.lastChild, baixo = r.bottom + 54 < innerHeight; b.style.left = clamp(r.left, 8, innerWidth - 220) + 'px'; b.style.top = (baixo ? r.bottom + 16 : Math.max(8, r.top - 50)) + 'px'; b.classList.toggle('acima', !baixo); } requestAnimationFrame(por); };
    por(); this.t = setTimeout(() => this.tirar(), 9000);
  }
};
document.addEventListener('pointerdown', () => Holofote.tirar(), true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') Holofote.tirar(); }, true);
async function comoMostrar(c) {
  Holofote.tirar(); if (Modal.aberto()) Modal.fechar(); const espera = t => new Promise(r => setTimeout(r, t));
  if (c.antes) c.antes(); if (c.r && App.rota !== c.r) { App.ir(c.r); await espera(450); } else if (c.antes) { App.render(); await espera(150); }
  const ver = () => $$(c.s).find(x => x.getClientRects().length && !x.closest('[hidden]'));
  if (c.pm) { const j = $('#jan-mestre, .jan:has(#mt-mestre)'); if (j && j.classList.contains('minimizada')) { const b = j.querySelector('[data-act="jan-min"]'); if (b) b.click(); } ACT['mt-aba']({ dataset: { a: c.pm } }); await espera(200); }
  let el = null; for (let i = 0; i < 12 && !el; i++) { $$(c.s).forEach(x => { const d = x.closest('details:not([open])'); if (d) d.open = true; }); el = ver(); if (!el) await espera(180); }
  if (!el) return toast(`A aba é esta. ${c.falta || 'O botão aparece quando houver o que mexer.'}`, { tempo: 6000 });
  el.scrollIntoView({ block: 'center', behavior: 'instant' }); await espera(80); Holofote.em(el, 'É aqui'); return true;
}
ACT['como-ver'] = el => comoMostrar(comoLista[+el.dataset.i]);
/* uma pergunta por linha: só a escolhida abre os passos e o botão (antes eram seis tutoriais abertos de uma vez) */
const comoItem = (c, ab, grupo) => `<details class="mapa-it como-it" name="${grupo}" data-busca="${esc([c.q, c.b, ...c.p].join(' '))}" ${ab ? 'open' : ''}><summary>${esc(c.q)}</summary><ol>${c.p.map(x => `<li>${esc(x)}</li>`).join('')}</ol><button class="bt fino bom" data-act="como-ver" data-i="${comoLista.indexOf(c)}">Me mostra onde</button></details>`;
function comoHTML() { return COMO.map(([g, l]) => `<h3 class="el-sub">${esc(g)}</h3><div class="como-gr">${l.map(c => comoItem(c, false, 'como-pag')).join('')}</div>`).join(''); }
/* a página do mapa ganha o "Como eu faço…" em cima; o resto vira consulta */
(() => { const orig = VIEWS.mapa.render; VIEWS.mapa.titulo = 'Como eu faço…'; VIEWS.mapa.render = function () { const h = orig.apply(this, arguments); if (!souMestre()) return h;
  return h.replace('Onde acho o quê</h1>', 'Como eu faço…</h1>').replace('Quando bater dúvida sobre onde fica alguma coisa. Clique em Ir para abrir a aba.', 'Procure com as suas palavras. “Me mostra onde” abre a aba e aponta o botão. Atalho: tecla H.')
    .replace('placeholder="Buscar (ex.: nome, XP, exaustão, navio)"', 'placeholder="Ex.: título, XP, teste, jornal, passar o tempo"')
    .replace('<h2>Minha dúvida é…</h2>', comoHTML() + '<h2>Minha dúvida é…</h2>'); }; })();
/* tecla H (ou ?): busca rápida por cima de qualquer aba; embaixo, os atalhos do teclado */
const _atalhos = ACT['atalhos'];
ACT['atalhos'] = () => {
  if (!souMestre()) return _atalhos();
  Modal.abrir(`<h2>Como eu faço…</h2><input id="como-q" type="search" placeholder="Ex.: título, XP, teste, jornal, passar o tempo" aria-label="O que você quer fazer"><div id="como-res">${comoRes('')}</div>
    <div class="modal-bts"><button class="bt fino" data-act="como-atalhos">Atalhos do teclado</button><button class="bt fino" data-rota="mapa">Ver a lista toda</button></div>`, { classe: 'larga como-modal', titulo: 'Como eu faço' });
};
ACT['como-atalhos'] = () => _atalhos();
const COMO_COMUNS = ['Dar número e nome para a sessão', 'Pedir um teste a eles', 'Soltar um efeito na tela (tremor, Haki do Rei, rajada…)', 'Mostrar uma imagem para todos', 'Dar XP de uma luta que caiu de improviso', 'Fechar o arco: todo mundo sobe de nível'];
function comoRes(q) {
  /* palavra inteira no título vale mais que pedaço; "votar" também acha "votação" (compara o começo da palavra) */
  const w = sem(q).split(/\s+/).filter(x => x.length > 1 && !/^(de|da|do|para|pro|um|uma|como|eu|na|no|que|em|os|as)$/.test(x)), pal = t => sem(t).split(/[^a-z0-9]+/).filter(Boolean);
  const nota = (L, x, cheio, parte) => L.includes(x) ? cheio : L.some(y => y.startsWith(x)) ? parte : x.length > 4 && L.some(y => y.startsWith(x.slice(0, -1))) ? parte * .7 : 0;
  const l = w.length ? comoLista.map(c => { const T = pal(c.q), B = pal(c.b || ''), P = pal(c.p.join(' ')); return [c, w.reduce((a, x) => { const v = nota(T, x, 5, 3) + nota(B, x, 3, 2) + nota(P, x, 1.5, .8); return a + (v || -2); }, 0)]; }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]) : comoLista.filter(c => COMO_COMUNS.includes(c.q));
  if (!l.length) return '<p class="nota">Não achei. Tente outra palavra, ou pergunte ao livro com a tecla P.</p>';
  return `<div class="como-l">${l.map((c, i) => comoItem(c, w.length && !i, 'como-jan')).join('')}</div>`;   /* procurou: a primeira resposta já vem aberta */
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'como-q') $('#como-res').innerHTML = comoRes(e.target.value); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'como-q') { const b = $('#como-res [data-act="como-ver"]'); if (b) b.click(); } });

/* a janela da sessão também pode mostrar o título na tela de todos */
(() => { const ab = ACT['ses-editar'], ok = ACT['pm-sessao'];
  ACT['ses-editar'] = () => { ab(); const m = document.querySelector('#modal .modal-bts'); if (m && !$('#pm-ses-tela')) m.insertAdjacentHTML('beforebegin', '<label class="check"><input type="checkbox" id="pm-ses-tela"> Mostrar o nome da sessão na tela de todos agora</label>'); };
  ACT['pm-sessao'] = () => { const t = ($('#pm-ses-tela') || {}).checked, nome = ($('#pm-ses-nome') || {}).value, n = ($('#pm-ses-n') || {}).value; ok(); if (t && String(nome || '').trim()) avisar('titulo', nome.trim().slice(0, 60), { sup: 'Sessão ' + n, sub: '' }); }; })();
if (window.__expor) Object.assign(window, { COMO, comoLista, comoMostrar, comoRes });
