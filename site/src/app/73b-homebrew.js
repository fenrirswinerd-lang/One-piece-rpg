/* ═══════════ AS NOSSAS HOMEBREWS ═══════════
   O Fenrir esquece como cada uma ficou. Um lugar só, sempre na mesma ordem: para que serve, como funciona, um exemplo, onde fica.
   O PDF "Nossas homebrews" sai desta mesma lista (docs/pdf_homebrew.js), então mudou aqui, muda lá.
   selo: mesa = regra combinada · livro = do livro, o site só faz a conta · proposta = número ainda por aprovar. rec = chave em Recursos do convés. */
const HB = [
  { g: 'Personagens', t: 'Nível e XP', ic: 'poderes:subir_nivel', selo: 'mesa', r: 'barra',
    para: 'Subir de nível pela história, sem somar XP toda sessão.',
    como: ['Fechou um arco ou mini-arco, ou fez um grande feito: <b>+1 nível para todos</b>.', 'Luta que você planejou <b>não dá XP</b>: o nível dela está guardado no fim do arco.', 'Luta que caiu de improviso dá XP. Some os inimigos, <b>divida por quem lutou</b>, e cada um põe na própria barra.', 'Barra cheia vale <b>+1 nível extra</b> no fim do arco. O máximo é 2 níveis por arco.'],
    tab: [['Nível atual', '3º', '4º', '5º', '6º', '7º', '8º', '9º', '10º'], ['Barra cheia', '1.800', '3.800', '7.500', '9.000', '11.000', '14.000', '16.000', '21.000']],
    ex: 'Um Rei dos Mares de 700 XP aparece sem estar planejado e 2 jogadores lutam: 350 para cada. No nível 3 a barra pede 1.800, então cada um encheu uns 19%.', onde: 'Barra de Bônus. A vitória se registra em Encontro.', pg: 'Marco: GN p. 120–121' },
  { g: 'Personagens', t: 'Combinados soltos', ic: 'modos:anotar', selo: 'mesa', r: 'escudo',
    para: 'As decisões pequenas que evitam discussão na hora.',
    como: ['<b>Haki do Rei</b> desperta por atitude e decisão do personagem. Nunca é prêmio automático.', '<b>Kits de profissão:</b> com 1 kit já dá para usar. Se o dado pedir mais do que tem, gasta o que sobrou.', '<b>Técnica que exige outra ativa</b> (como a ROOM): o desconto de PP já está no custo impresso.', '<b>Subiu de nível?</b> O site avisa o que a pessoa ganha e o que pode escolher. Quem muda a ficha é ela.'],
    onde: 'Escudo › Regras da nossa mesa.', pg: '' },
  { g: 'Personagens', t: 'Caçadores de recompensa', ic: 'trip:cacadores', selo: 'proposta', r: 'recompensas',
    para: 'A fama cobrar um preço. Quanto maior a recompensa somada do bando, mais gente vem atrás.',
    como: ['Ao chegar numa ilha, ou uma vez por viagem, role <b>1d20 em segredo</b>.', 'Tirou o número da faixa ou menos: tem caçador por perto. Quem ele é e quando aparece, você decide.', 'O livro só diz que caçadores e Marinha apertam. Os números abaixo são nossos e mudam em Recompensas.'],
    tab: [['Recompensa do bando', 'qualquer', '฿ 10 mi', '฿ 50 mi', '฿ 100 mi', '฿ 300 mi', '฿ 1 bi'], ['Aparecem com', '1–2', '1–4', '1–6', '1–8', '1–11', '1–14']],
    ex: 'O bando soma ฿ 60 milhões. No d20 saiu 5: caiu na faixa de 1 a 6, então tem caçador na ilha.', onde: 'Recompensas › Caçadores de recompensa.', pg: 'Base: LJ p. 300–301' },
  { g: 'Personagens', t: 'Trabalhar numa ilha', ic: 'itensop:beli_moedas', selo: 'proposta', r: 'escudo',
    para: 'Médico, cozinheiro ou ferreiro ganhar um dinheiro no tempo livre.',
    como: ['Teste da profissão <b>CD 15</b>.', 'Passou: <b>฿ 10.000 × nível</b>. Passou por 5 ou mais: o dobro. Falhou: pagou só o próprio sustento.', 'Desconte o material que gastou.'],
    ex: 'Nível 4, tirou 21: passou por 6. São ฿ 40.000 × 2 = ฿ 80.000.', onde: 'Escudo › Profissões.', pg: 'Base: LJ p. 244–245 e 279' },
  { g: 'Tripulação', t: 'Quem faz o navio andar', ic: 'mesa:tripulacao', selo: 'livro', r: 'tripulacao',
    para: 'Saber se tem gente suficiente a bordo e o que acontece quando falta.',
    como: ['O navio pede gente por função: leme, limpeza, vigia, canhões, pólvora e cozinha. Quanto maior, mais gente.', '<b>O protagonista vem primeiro.</b> O navegador navega, o cozinheiro cozinha. O marujo só completa o que falta e nunca toma o lugar dele.', 'Cada pessoa faz até 3 funções. Com 2, não treina na viagem. Com 3, não exerce a profissão.', 'Um cozinheiro alimenta 50 pessoas. Cada ajudante, mais 25.', 'Faltou gente? O site <b>só avisa</b>. Quem aplica é você.'],
    tab: [['Faltou em', 'Só o mínimo', 'Abaixo do mínimo'], ['Leme', 'desvantagem e sem manobra', 'o navio não navega'], ['Limpeza', 'andar custa o dobro', 'a cada 4 dias, Constituição CD 18 ou adoece'], ['Vigia', 'surpresa se falhar Percepção CD 18', 'roubo e ataque-surpresa']],
    onde: 'Tripulação › Funções e efetivo.', pg: 'LJ p. 299–300' },
  { g: 'Tripulação', t: 'Moral do convés', ic: 'mesa:tripulacao', selo: 'mesa', rec: 'moral', r: 'tripulacao',
    para: 'Mostrar o ânimo dos marujos. Em One Piece, vontade vale tanto quanto número.',
    como: ['Vai de <b>0 a 10</b> e começa em 5. Você sobe ou desce 1 e escreve o motivo: festa, fome, vitória.', 'Todo mundo vê o marcador.', 'Só mexe nas rolagens que o site faz pela tripulação: a abordagem e a rota fixa. <b>Nunca nos testes dos jogadores.</b>'],
    tab: [['Moral', '0', '1', '2', '3 a 6', '7', '8', '9', '10'], ['Na rolagem', '−3', '−2', '−1', '0', '+1', '+2', '+3', '+4']],
    ex: 'Moral 10 dá +4, o mesmo que ter o triplo de gente.', onde: 'Tripulação › Recursos do convés.', pg: '' },
  { g: 'Tripulação', t: 'Marujo que vira gente', ic: 'mesa:denden', selo: 'mesa', rec: 'marcante', r: 'tripulacao',
    para: 'Um figurante ganhar nome, rosto e história aos poucos.',
    como: ['Marujo é número, sem ficha. “Quem é esse marujo?” sorteia nome, função e um jeito.', 'Gostou dele? <b>Fixar</b> e ele passa a ter rosto no convés.', 'Depois de uma abordagem ou missão, você pode dar um <b>feito</b> a ele: uma frase com estrela, até 6.', 'Feito não dá bônus. É memória.'],
    onde: 'Tripulação › Rostos do convés.', pg: '' },
  { g: 'Navio', t: 'Banco do bando', ic: 'itensop:beli_moedas', selo: 'mesa', r: 'banco',
    para: 'Um cofre só do bando, separado do bolso de cada um.',
    como: ['O jogador põe quanto quiser. Para tirar, ou para comprar peça do navio, ele <b>pede</b> e você aprova.', 'Tudo fica anotado com nome e motivo.'],
    onde: 'Banco do bando. Os pedidos aparecem para você no topo.', pg: '' },
  { g: 'Navio', t: 'Frota e rota fixa', ic: 'navios:galeao', selo: 'mesa', rec: 'rota', r: 'frota',
    para: 'Outros navios do bando trabalharem fora da cena, estilo Black Flag.',
    como: ['Cada navio da frota é uma linha: nome, modelo, comandante e um traço. Sem ficha.', '<b>Missão:</b> sai por alguns dias e volta com dinheiro. <b>Rota fixa:</b> repete a missão sozinho.', 'Na volta, 1d20 (a moral soma na rota fixa). 20 natural dobra o ganho. Número baixo corta pela metade e machuca o navio.', 'O tempo anda com o relógio da Mesa. O que ele traz espera você guardar no Banco.'],
    tab: [['Rota', 'Ganho', 'Dá ruim com', 'Dano no navio'], ['Calma', 'normal', '1', '10%'], ['Arriscada', 'o dobro', '1 a 5', '25%'], ['Perigosa', 'quatro vezes', '1 a 9', '50%']],
    ex: 'Um navio Médio rende ฿ 60.000 por dia na rota calma. Cinco dias na arriscada: 60.000 × 5 × 2 = ฿ 600.000.', onde: 'Frota.', pg: '' },
  { g: 'Navio', t: 'Tamanhos de navio', ic: 'navios:galeao', selo: 'proposta', r: 'navio',
    curto: 'Mais opções de tamanho, e o navio crescer.',
    para: 'Ter opção entre um tamanho e outro do livro, e deixar o navio crescer junto com o bando.',
    como: ['O livro tem 5 tamanhos. Pusemos mais 6: <b>Bote, Caravela, Brigue, Galeão, Capitânia e Titã</b>.', 'A regra é uma só: ele fica <b>no meio dos dois vizinhos do livro</b>, arredondando para cima, e segue as exigências do maior (leme, âncora, motor). O Bote é metade do Pequeno. O Titã é um Colossal e meio.', '<b>Crescer para…</b> aumenta o navio que vocês já têm. Paga só a madeira que falta e espera os dias da obra. Nome, arte, cômodos, canhões e história continuam.'],
    navios: true, onde: 'Navio › Estaleiro › Comparar tamanhos e Ampliar o navio.', pg: 'Base: LJ p. 300, 309 e 320' },
  { g: 'Batalha no mar', t: 'Canhão pela lateral e mastro quebrado', ic: 'navios:canhao', selo: 'mesa', r: 'naval',
    para: 'Posição importar. O navio precisa virar de lado para atirar.',
    como: ['O canhão <b>só atira pela lateral</b>. O arpão atira para qualquer lado. Dá para desligar no topo da batalha.', 'Sem mastro, a velocidade máxima cai <b>pela metade</b>.'],
    onde: 'Batalha naval.', pg: 'O livro deixa com o Narrador: LJ p. 314–317' },
  { g: 'Batalha no mar', t: 'Postos e lance', ic: 'navios:timao', selo: 'mesa', r: 'naval',
    para: 'Todo jogador ter o que fazer na batalha, e a ideia dele pesar.',
    como: ['Cada um escolhe um <b>posto</b>: leme, canhões, Homem das Armas, reparos, proteger, vigia ou convés. Quem está nos canhões rola o tiro.', '<b>Lance</b> (novo): uma vez por batalha, o jogador escreve uma frase do que o personagem faz.', 'Você lê e narra. Se quiser, dá um empurrão: vantagem no próximo tiro, +3 na CR até a vez do navio, ou +6 nós. “Só narrar” também vale.'],
    onde: 'Batalha naval, com “Mostrar para os jogadores” ligado.', pg: 'Proteger e Homem das Armas: LJ p. 299 e 314' },
  { g: 'Batalha no mar', t: 'Mar do combate e a decisão deles', ic: 'mar:luneta', selo: 'proposta', r: 'naval',
    para: 'O lugar da batalha e o medo do inimigo entrarem na cena.',
    como: ['<b>Rochedo</b> tapa o tiro. <b>Neblina</b> no caminho dá desvantagem. <b>Redemoinho</b> tira 6 nós e gira quem termina a vez dentro.', 'Você põe no mapa e arrasta.', 'Com metade do casco ou menos, o site pergunta: <b>eles lutam, fogem ou se rendem?</b> Quem decide é você, e o “Agir sozinho” obedece.'],
    onde: 'Batalha naval, embaixo do mapa e no painel do navio inimigo.', pg: '' },
  { g: 'Batalha no mar', t: 'Abordagem', ic: 'navios:barril', selo: 'mesa', rec: 'abordagem', r: 'naval',
    curto: 'Resolver a briga dos marujos sem rolar um por um.',
    para: 'Resolver a briga <b>dos marujos</b> no convés sem rolar um por um. Os protagonistas e o capitão inimigo lutam no Combate, como sempre.',
    como: ['Cada rodada, <b>1d20 por lado</b> mais os bônus. O maior vence.', 'Quem perdeu a rodada perde 10% da gente, mais 3% por ponto de diferença (até 45%). Quem ganhou perde 6%, menos 1% por ponto.', 'Acaba quando um lado cai para um quarto do que começou, ou quando você encerrar.', 'Venceu: dá para tomar o navio para a frota e guardar o saque.'],
    tab: [['Nossos', 'Deles'], ['+2 com o dobro de gente, +4 com o triplo', 'o mesmo'], ['a moral do convés', 'comuns +2, veteranos +4, elite +6'], ['+1 por protagonista no convés, até +5', '']],
    ex: 'Nós 18, eles 11: diferença 7. Eles perdem 10% + 21% = 31% dos marujos. Nós não perdemos ninguém.', onde: 'Batalha naval › Abordar, com os navios colados.', pg: '' },
  { g: 'Guerra', t: 'Teste de Guerra', ic: 'navios:canhao', selo: 'livro', r: 'mesa', pm: 'mesa',
    curto: 'Decidir uma batalha grande demais para jogar.',
    para: 'Decidir uma batalha <b>grande demais para jogar</b>, em que os jogadores não estão lutando cada golpe. Exército contra exército, frota contra frota, ilha invadida.',
    como: ['<b>Use quando</b> a pergunta é “quem ganhou essa guerra?”. A frota aliada segura a Marinha enquanto o bando invade o castelo, por exemplo.', '<b>Não use</b> para a luta dos personagens (isso é Combate) nem para dois navios trocando tiro (isso é Batalha naval).', 'Cada lado rola <b>3d20 e fica com os 2 maiores</b>. Soma o que tem de vantagem: comandante mais forte, mais gente, navios, canhões, muro, surpresa.', 'A diferença diz o tamanho da vitória e quantos cada lado perdeu. O site faz a conta, você conta a história.', 'Força aliada dá mais 1 dado. Dois 20 naturais sobem o resultado em 2 graus.'],
    tab: [['Diferença', 'Quem venceu perde', 'Quem perdeu perde'], ['até 5 (por pouco)', '35%', '50%'], ['6 a 14', '15%', '75%'], ['15 ou mais (grande)', '5%', '90%']],
    ex: 'O bando com 300 aliados contra 600 marinheiros. Totais 31 a 27: vitória por pouco. Os aliados perdem 105 pessoas e a Marinha, 300.', onde: 'Painel do mestre › Comando › Teste de Guerra.', pg: 'LJ p. 301–305. Só o “quase igual até 10%” é leitura nossa.' }
];
const HB_SELO = { mesa: 'da mesa', livro: 'do livro', proposta: 'proposta' };
const HB_ABERTO = ['Os números dos tamanhos novos de navio e o preço de cada um.', 'Os efeitos do lance, do rochedo, da neblina e do redemoinho.', 'A tabela dos caçadores de recompensa.', 'O dinheiro de um dia de trabalho na ilha.', 'Teste de Guerra: “quase igual” vale até 10% de diferença?', 'A ROOM some se a usuária desmaiar?', 'Uso Alternativo (Paramecia): só técnicas da fruta ou também do estilo?', 'Qual atributo define a CD de cada Akuma no Mi?'];
const hbEstado = h => h.rec ? (cvRec(h.rec) ? '<span class="tag bom">desbloqueado</span>' : '<span class="tag">bloqueado</span>') : '';
const hbTab = t => `<div class="hb-tab"><table class="tab"><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function homebrewHTML() {
  const gs = [...new Set(HB.map(h => h.g))];
  return `<article class="pap col-bloco hb" id="homebrews"><h2>${ic('mesa:pergaminho', 32) || ic('modos:anotar', 32)} As nossas homebrews</h2>
    <p class="nota">Como cada uma ficou. <span class="col-tag">da mesa</span> já combinado · <span class="col-tag hb-livro">do livro</span> o site só faz a conta · <span class="col-tag hb-proposta">proposta</span> o número ainda é seu para mudar.</p>
    ${gs.map(g => `<h3 class="hb-g">${g}</h3>${HB.filter(h => h.g === g).map(h => `<details class="hb-i" data-tog="hb-${jnNum(h.t)}" ${lembrar('hb-' + jnNum(h.t)) === '1' ? 'open' : ''}><summary>${ic(h.ic, 32)}<span><b>${h.t}</b><small>${h.para}</small></span><span class="col-tag hb-${h.selo}">${HB_SELO[h.selo]}</span>${hbEstado(h)}</summary>
      <ul>${h.como.map(x => `<li>${x}</li>`).join('')}</ul>${h.tab ? hbTab(h.tab) : ''}${h.ex ? `<p class="hb-ex"><b>Exemplo.</b> ${h.ex}</p>` : ''}
      <p class="nota">${h.onde}${h.pg ? ` <small>${h.pg}</small>` : ''} <button class="link" data-act="hb-ir" data-t="${esc(h.t)}">abrir</button></p></details>`).join('')}`).join('')}
    <h3 class="hb-g">Falta você decidir</h3><ul class="lista">${HB_ABERTO.map(x => `<li>${x}</li>`).join('')}</ul></article>`;
}
ACT['hb-ir'] = el => { const h = HB.find(x => x.t === el.dataset.t); if (!h) return; if (h.t === 'Teste de Guerra') return ACT['gr-abrir'](el); App.ir(h.r); };
if (window.__expor) Object.assign(window, { HB, HB_SELO, HB_ABERTO, __ic: ic });
