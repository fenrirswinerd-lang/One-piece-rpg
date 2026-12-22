/* ═══════════ AS NOSSAS HOMEBREWS ═══════════
   O Fenrir esquece como cada uma ficou. Um lugar só, sempre no mesmo molde:
   uma frase que explica · até três passos · um momento da obra que mostra a regra acontecendo · exemplo · onde fica.
   O PDF "Nossas homebrews" sai desta mesma lista (docs/pdf_homebrew.js), então mudou aqui, muda lá.
   selo: mesa = regra combinada · livro = do livro, o site só faz a conta · proposta = número ainda por aprovar.
   antes = nome antigo (a busca ainda acha) · rec = chave em Regras do convés · obra = [capítulo, o que acontece] · j = a versão curta que o jogador lê no "?".
   Os textos de seis delas são do GPT (Leva 9), ajustados. */
const HB = [
  { g: 'Personagens', t: 'Bônus do arco (XP)', antes: 'Nível e XP, Barra de Bônus', ic: 'poderes:subir_nivel', selo: 'mesa', r: 'barra',
    curto: 'Arco fechado dá nível. Improviso enche a barra.',
    para: 'A história dá um nível ao grupo, e o improviso pode render mais um a quem participou.',
    como: ['Fechou arco, mini-arco ou fez um grande feito: <b>+1 nível pra todos</b>. A luta que você planejou já está paga aí.', 'Pintou uma luta de improviso? Em <b>Encontro</b>, marque só quem lutou e registre a vitória. O site divide o XP e põe na barra de cada um.', 'Quando o arco fecha, quem encheu a própria barra ganha <b>+1 extra</b>. O teto é 2 níveis por arco, contando o primeiro.'],
    obra: ['388', 'Blueno percebe que o Luffy aprendeu a usar o Soru. É isso que alguém leva de uma luta.'],
    tab: [['Nível atual', '3º', '4º', '5º', '6º', '7º', '8º', '9º', '10º'], ['Barra cheia', '1.800', '3.800', '7.500', '9.000', '11.000', '14.000', '16.000', '21.000']],
    ex: 'Um Rei dos Mares de 700 XP aparece sem estar planejado e 2 jogadores lutam: 350 pra cada. No nível 3 a barra pede 1.800, então cada um encheu uns 19%.', onde: 'Bônus do arco. A vitória se registra em Encontro.', pg: 'Marco: GN p. 120–121',
    j: ['Fechou um arco: todo mundo sobe 1 nível.', 'Luta que ninguém esperava enche a sua barra. Barra cheia no fim do arco vale mais 1 nível.'] },
  { g: 'Personagens', t: 'Combinados soltos', ic: 'modos:anotar', selo: 'mesa', r: 'escudo',
    curto: 'As decisões pequenas que evitam discussão.',
    para: 'As decisões pequenas que evitam discussão na hora.',
    como: ['<b>Haki do Rei</b> desperta por atitude e decisão do personagem. Nunca é prêmio automático.', '<b>Kits de profissão:</b> com 1 kit já dá para usar. Se o dado pedir mais do que tem, gasta o que sobrou.', '<b>Técnica que só funciona com outra ativa:</b> o desconto de PP já está no custo impresso.', '<b>Subiu de nível?</b> O site avisa o que a pessoa ganha e o que pode escolher. Quem muda a ficha é ela.'],
    onde: 'Escudo › Regras da nossa mesa.', pg: '' },
  { g: 'Personagens', t: 'Caçadores de recompensa', ic: 'trip:cacadores', selo: 'proposta', r: 'recompensas',
    curto: 'Cabeça mais cara, mais gente atrás.',
    para: 'Quanto mais vale a cabeça do bando, mais gente vem buscar.',
    como: ['Ao chegar numa ilha, ou uma vez por viagem, role <b>1d20 em segredo</b>.', 'Tirou o número da faixa ou menos: tem caçador por perto. Quem ele é e quando aparece, você decide.', 'O livro só diz que caçadores e Marinha apertam. Os números são nossos e mudam em Recompensas.'],
    obra: ['498', 'Em Sabaody, os caçadores já falam dos 300 milhões do Luffy.'],
    tab: [['Recompensa do bando', 'qualquer', '฿ 10 mi', '฿ 50 mi', '฿ 100 mi', '฿ 300 mi', '฿ 1 bi'], ['Aparecem com', '1–2', '1–4', '1–6', '1–8', '1–11', '1–14']],
    ex: 'O bando soma ฿ 60 milhões. No d20 saiu 5: caiu na faixa de 1 a 6, então tem caçador na ilha.', onde: 'Recompensas › Caçadores de recompensa.', pg: 'Base: LJ p. 300–301' },
  { g: 'Personagens', t: 'Trabalhar numa ilha', ic: 'itensop:beli_moedas', selo: 'proposta', r: 'escudo',
    curto: 'No tempo livre, a profissão também paga.',
    para: 'No tempo livre, a profissão também paga.',
    como: ['Teste da profissão <b>CD 15</b>.', 'Passou: <b>฿ 10.000 × nível</b>. Passou por 5 ou mais: o dobro. Falhou: pagou só o próprio sustento.', 'Desconte o material que gastou.'],
    obra: ['43', 'O Luffy estraga o Baratie e o Zeff cobra em trabalho: um ano de serviço.'],
    ex: 'Nível 4, tirou 21: passou por 6. São ฿ 40.000 × 2 = ฿ 80.000.', onde: 'Escudo › Profissões.', pg: 'Base: LJ p. 244–245 e 279' },

  { g: 'Navios e Profissões', t: 'Só nós ou bando cheio', ic: 'trip:nakama', selo: 'proposta', r: 'tripulacao',
    curto: 'Quem mora no navio, só vocês ou mais gente.',
    para: 'Os jogadores escolhem se o navio anda só com os protagonistas ou se tem mais gente morando nele.',
    como: ['Pergunte: <b>“quem vocês querem chamar quando faltar alguém na vigia?”</b> Um de vocês cobrindo o turno, ou um marujo que está crescendo a bordo?', '<b>Só nós:</b> cada um cuida de mais de uma coisa. Somem os marujos, a moral e a abordagem automática. Abordar narrando continua valendo.', '<b>Bando cheio:</b> o marujo completa o que falta, e um dia pode virar personagem importante. Não tem a ver com o tamanho do navio, e dá para mudar no próximo porto.'],
    obra: ['106 e 434', 'Perto de Whisky Peak a Nami precisa de cada um do bando para segurar o rumo. No navio do Barba Branca, o Marco cuida até de quem tem pouca experiência.'],
    onde: 'Tripulação › Que bando é esse?', pg: 'Pouca gente: LJ p. 299',
    j: ['Só nós: cada um cuida de mais de uma coisa a bordo.', 'Bando cheio: tem marujo para completar, e vocês conhecem gente nova no caminho.', 'Vocês votam, e dá para mudar de ideia no próximo porto.'] },
  { g: 'Navios e Profissões', t: 'Quem faz o quê a bordo', antes: 'Funções e efetivo, Quem faz o navio andar', ic: 'mesa:tripulacao', selo: 'livro', r: 'tripulacao',
    curto: 'Cada trabalho do navio precisa de um nome.',
    para: 'Antes de zarpar, cada trabalho do navio precisa de um nome.',
    como: ['O navio pede gente no leme, na limpeza, na vigia, nos canhões, na pólvora e na cozinha. Quanto maior, mais gente.', '<b>O protagonista vem primeiro.</b> O navegador navega, o cozinheiro cozinha. O marujo só completa o que falta.', 'Cada pessoa faz até 3 trabalhos, e só 1 de comando. <b>Com 2, não treina na viagem. Com 3, não usa a profissão.</b> Faltou gente? O site avisa, e quem aplica é você.'],
    obra: ['106', 'O tempo enlouquece, e o bando inteiro corre para cumprir as ordens da Nami.'],
    tab: [['Faltou em', 'Só o mínimo', 'Abaixo do mínimo'], ['Leme', 'desvantagem e sem manobra', 'o navio não navega'], ['Limpeza', 'andar custa o dobro', 'a cada 4 dias, Constituição CD 18 ou adoece'], ['Vigia', 'surpresa se falhar Percepção CD 18', 'roubo e ataque-surpresa'], ['Cozinha', '1 cozinheiro alimenta 50; cada ajudante, mais 25', 'quem sobra fica sem comer']],
    onde: 'Tripulação › Quem faz o quê a bordo.', pg: 'LJ p. 299–300',
    j: ['Escolha o que o seu personagem cuida no navio.', 'Com 2 trabalhos, ele não treina na viagem. Com 3, não usa a profissão.'] },
  { g: 'Navios e Profissões', t: 'O que a sua profissão faz no navio', ic: 'navios:reparo', selo: 'livro', r: 'tripulacao',
    curto: 'O que cada um sabe muda o navio.',
    para: 'Profissão é o que a pessoa sabe. Trabalho a bordo é o que ela faz naquela viagem.',
    como: ['A profissão muda o navio mesmo sem ninguém escalado: é ela que abre a construção, o motor ou a enfermaria.', 'O <b>capitão</b> tem duas coisas que todo mundo esquece: <b>Peso do Mundo</b> (repetir um ataque, teste ou salvaguarda que falhou, 3 usos por descanso longo) e <b>Ordem do Capitão</b> (quem ouve tem vantagem por 1 minuto para cumprir a ordem).', 'Se o capitão estiver fora, o <b>imediato</b> pode usar o Peso do Mundo uma vez por descanso longo.'],
    obra: ['436', 'O navio novo aparece pronto, e o bando quer levar junto o carpinteiro que construiu.'],
    tab: [['Profissão', 'No navio', 'Livro'], ['Carpinteiro', 'constrói e conserta. Navio feito por ele tem +12 nós e +3 na CR', 'LJ p. 140'], ['Engenheiro', 'fortificação, motor, canhão e cômodo especial', 'LJ p. 145 e 309–311'], ['Navegador', 'escolhe a rota e foge de clima e encontro ruim', 'LJ p. 156'], ['Timoneiro', 'até 6 Ações de Manobra, e dados que tiram dano do navio', 'LJ p. 158'], ['Cozinheiro', 'alimenta 50 pessoas. Precisa do cômodo Cozinha', 'LJ p. 300'], ['Médico', 'a Enfermaria dá +5 nos tratamentos', 'LJ p. 312'], ['Homem das Armas', '+3 nos tiros de canhão', 'LJ p. 299']],
    onde: 'Tripulação › Quem faz o quê a bordo, no nome de cada um.', pg: 'LJ p. 140–158 e 298–300',
    j: ['O que você sabe muda o navio mesmo sem você estar escalado: quem constrói, quem acha a rota, quem cuida da comida.', 'O capitão tem o Peso do Mundo (repetir uma jogada que falhou, 3 vezes por descanso longo) e a Ordem do Capitão (vantagem por 1 minuto para cumprir).'] },
  { g: 'Navios e Profissões', t: 'Comprar, construir e esperar', antes: 'Estaleiro', ic: 'prof:carpinteiro', selo: 'livro', r: 'navio',
    curto: 'Comprar é na hora. Construir leva dias.',
    para: 'Comprar é na hora. Construir custa menos, leva dias e precisa de quem saiba fazer.',
    como: ['Todo mundo põe dinheiro no <b>Cofre do bando</b>. Alguém pede a peça no Estaleiro e você aprova.', 'A obra anda com o <b>relógio da Mesa</b>: um mastro leva 1 dia, uma cozinha 3, um navio Médio 18. Cada ajudante tira 10% do tempo.', 'Cômodo tem despesa por semana. Sem pagar, ele para de dar benefício.'],
    obra: ['323 em diante', 'Em Water 7 o bando troca o ouro por 300 milhões para consertar o Merry, e os carpinteiros dizem que a quilha não tem conserto.'],
    onde: 'Navio › Estaleiro.', pg: 'LJ p. 308–322',
    j: ['Ponha dinheiro no Cofre, peça a peça no Estaleiro e o mestre aprova.', 'Comprar é na hora. Construir é mais barato e leva dias no relógio da Mesa.'] },
  { g: 'Navios e Profissões', t: 'Tamanhos de navio', ic: 'navios:galeao', selo: 'proposta', r: 'navio',
    curto: 'Mais opções de tamanho, e o navio crescer.',
    para: 'Entre um tamanho e outro do livro tem mais um, e o navio que vocês já têm pode crescer.',
    como: ['O livro tem 5 tamanhos. Pusemos mais 6: <b>Bote, Caravela, Brigue, Galeão, Capitânia e Titã</b>.', 'A regra é uma só: ele fica <b>no meio dos dois vizinhos do livro</b>, arredondando para cima, e segue as exigências do maior (leme, âncora, motor). O Bote é metade do Pequeno. O Titã é um Colossal e meio.', '<b>Crescer para…</b> aumenta o navio que vocês já têm. Paga só a madeira que falta e espera os dias da obra. Nome, arte, cômodos, canhões e história continuam.'],
    obra: ['41 e 436', 'O bando começa numa caravela, o Merry, e no 436 ganha um navio bem maior.'],
    navios: true, onde: 'Navio › Estaleiro › Comparar tamanhos e Ampliar o navio.', pg: 'Base: LJ p. 300, 309 e 320' },
  { g: 'Navios e Profissões', t: 'Cofre do bando', antes: 'Banco do bando', ic: 'itensop:beli_moedas', selo: 'mesa', r: 'banco',
    curto: 'O dinheiro do bando, fora do bolso de cada um.',
    para: 'Um dinheiro só do bando, separado do bolso de cada um.',
    como: ['O jogador põe quanto quiser. Para tirar, ou para comprar peça do navio, ele <b>pede</b> e você aprova.', '<b>Vaquinha:</b> escreva uma meta e um valor. Todo mundo vê a barra encher e quem já pôs quanto.', 'Tudo fica anotado com nome e motivo.'],
    obra: ['323 em diante', 'O ouro de Skypiea vira 300 milhões para o bando todo, e o que fazer com ele vira assunto de todo mundo.'],
    onde: 'Cofre do bando. Os pedidos aparecem para você no topo.', pg: '',
    j: ['Ponha quanto quiser. Para tirar ou comprar algo, você pede e o mestre aprova.', 'Quando tem vaquinha, a barra mostra quanto falta e quem já pôs.'] },
  { g: 'Navios e Profissões', t: 'Moral do convés', ic: 'mesa:tripulacao', selo: 'mesa', rec: 'moral', r: 'tripulacao',
    curto: 'O ânimo dos marujos pesa na briga e na viagem.',
    para: 'O ânimo da tripulação pesa quando os marujos brigam ou viajam por conta própria.',
    como: ['Começa em <b>5 de 10</b>. Quando algo mexer com o convés, você sobe ou desce 1 e anota por quê.', 'Na <b>abordagem</b> e na <b>rota fixa</b>, o site soma o ajuste da tabela.', 'Os dados dos jogadores ficam como estão. Moral 10 já dá aos marujos o mesmo que ter o triplo de gente.'],
    obra: ['563', 'As tripulações acham que foram vendidas. O Barba Branca quebra o gelo, abre uma saída e recupera a confiança delas. A quantidade de gente é a mesma.'],
    tab: [['Moral', '0', '1', '2', '3 a 6', '7', '8', '9', '10'], ['Na rolagem', '−3', '−2', '−1', '0', '+1', '+2', '+3', '+4']],
    onde: 'Tripulação › Regras do convés.', pg: '',
    j: ['É o ânimo dos marujos, de 0 a 10. Festa sobe, fome desce.', 'Só mexe na abordagem e nas viagens da frota. Nos seus dados, não.'] },
  { g: 'Navios e Profissões', t: 'Marujo que vira gente', ic: 'mesa:denden', selo: 'mesa', rec: 'marcante', r: 'tripulacao',
    curto: 'Um figurante ganha nome, rosto e história.',
    para: 'Um figurante ganha nome, rosto e história aos poucos.',
    como: ['Marujo é número, sem ficha. <b>“Quem é esse marujo?”</b> sorteia nome, função e um jeito.', 'Gostou dele? <b>Fixar</b>, e ele passa a ter rosto no convés.', 'Depois de uma abordagem ou missão, dê um <b>feito</b> a ele: uma frase com estrela, até 6. Feito não dá bônus. É memória.'],
    obra: ['2', 'O Coby era só um garoto que limpava o navio da Alvida.'],
    onde: 'Tripulação › Rostos do convés.', pg: '',
    j: ['Gostou de um marujo? Fale com ele. O mestre pode dar nome, rosto e história.', 'Cada feito dele vira uma estrela no convés.'] },
  { g: 'Navios e Profissões', t: 'Frota e rota fixa', ic: 'navios:galeao', selo: 'mesa', rec: 'rota', r: 'frota',
    curto: 'Mandar navio em viagem, uma vez ou repetindo.',
    para: 'Missão é mandar um navio fazer uma viagem. Rota fixa é mandar repetir até você chamar de volta.',
    como: ['Em <b>Frota</b>, escolha o navio, o risco, os dias e se ele vai repetir.', 'Avance o relógio da Mesa. Cada volta tem 1d20, e só a rota fixa soma a moral. 20 natural dobra o ganho. Resultado ruim corta pela metade e avaria o casco.', 'O dinheiro fica esperando em Frota até você guardar no Cofre.'],
    obra: ['800', 'Sete capitães formam a Grande Frota do Chapéu de Palha e cada um segue com o próprio navio. Repetir viagem e render Berries é nosso.'],
    tab: [['Rota', 'Ganho', 'Dá ruim com', 'Dano no navio'], ['Calma', 'normal', '1', '10%'], ['Arriscada', 'o dobro', '1 a 5', '25%'], ['Perigosa', 'quatro vezes', '1 a 9', '50%']],
    ex: 'Um navio Médio rende ฿ 60.000 por dia na rota calma. Cinco dias na arriscada: 60.000 × 5 × 2 = ฿ 600.000.', onde: 'Frota.', pg: '' },

  { g: 'Batalha no mar', t: 'Canhão pela lateral e mastro quebrado', ic: 'navios:canhao', selo: 'mesa', r: 'naval',
    curto: 'O navio precisa virar de lado para atirar.',
    para: 'Posição importa: o navio precisa virar de lado para atirar.',
    como: ['O canhão <b>só atira pela lateral</b>. O arpão atira para qualquer lado. Dá para desligar no topo da batalha.', 'Sem mastro, a velocidade máxima cai <b>pela metade</b>.'],
    obra: ['102 em diante', 'Na entrada da Grand Line o Merry atira de frente no Laboon, perde a figura de proa, e logo depois o Luffy ainda arranca o mastro.'],
    onde: 'Batalha naval.', pg: 'O livro deixa com o Narrador: LJ p. 314–317' },
  { g: 'Batalha no mar', t: 'Postos e lance', ic: 'navios:timao', selo: 'mesa', r: 'naval',
    curto: 'O que você faz a bordo, e uma ideia por batalha.',
    para: 'Posto é o que você faz a bordo. Lance é aquela ideia que você quer tentar, uma vez por batalha.',
    como: ['Ligue <b>Mostrar para os jogadores</b>. Cada um assume um posto: leme, canhões, Homem das Armas, reparos, proteger, vigia ou convés. Quem cuida do canhão rola o tiro.', 'Uma vez por batalha, cada jogador manda uma frase com o <b>lance</b> dele.', 'Você só narra, ou dá um empurrão (em teste): vantagem no próximo tiro, +3 na CR até a vez do navio, ou +6 nós.'],
    obra: ['881', 'O Jinbe está no leme, pede o vento à Nami e leva o Sunny por dentro da onda. Pilotar é o posto. Usar aquele espaço na onda é o lance.'],
    onde: 'Batalha naval, com “Mostrar para os jogadores” ligado.', pg: 'Proteger e Homem das Armas: LJ p. 299 e 314',
    j: ['Escolha um posto: é o que você faz na batalha.', 'O lance é uma ideia sua, uma vez por batalha. Escreva em uma frase e o mestre decide o que acontece.'] },
  { g: 'Batalha no mar', t: 'Mar do combate e a decisão deles', ic: 'mar:luneta', selo: 'proposta', r: 'naval',
    curto: 'Rochedo, neblina e o medo do inimigo.',
    para: 'O lugar da batalha e o medo do inimigo também entram na cena.',
    como: ['Ponha no mapa e arraste: <b>Rochedo</b> tapa o tiro. <b>Neblina</b> no caminho dá desvantagem. <b>Redemoinho</b> tira 6 nós e gira quem termina a vez dentro.', 'Com metade do casco ou menos, o site pergunta: <b>eles lutam, fogem ou se rendem?</b>', 'Quem decide é você, e o “Agir sozinho” obedece.'],
    onde: 'Batalha naval, embaixo do mapa e no painel do navio inimigo.', pg: '' },
  { g: 'Batalha no mar', t: 'Abordagem', ic: 'navios:barril', selo: 'mesa', rec: 'abordagem', r: 'naval',
    curto: 'Os marujos brigam em grupo, sem rolar um por um.',
    para: 'Encostou um navio no outro: os marujos se resolvem em grupo, e os duelos com nome ficam no Combate.',
    como: ['Em <b>Abordar</b>, confira quantos marujos há de cada lado e quem do bando está no convés.', '<b>Rodada do convés:</b> 1d20 por lado mais os bônus. O maior vence. Quem perdeu a rodada perde 10% da gente, mais 3% por ponto de diferença (até 45%). Quem ganhou perde 6%, menos 1% por ponto.', 'Acaba quando um lado cai para um quarto do que começou, ou quando você encerrar. Venceu: dá para tomar o navio e guardar o saque. O capitão deles ainda pode estar de pé.'],
    obra: ['53', 'Os homens do Krieg avançam para tomar o Baratie e os cozinheiros defendem o restaurante.'],
    tab: [['Nossos', 'Deles'], ['+2 com o dobro de gente, +4 com o triplo', 'o mesmo'], ['a moral do convés', 'comuns +2, veteranos +4, elite +6'], ['+1 por protagonista no convés, até +5', '']],
    ex: 'Nós 18, eles 11: diferença 7. Eles perdem 10% + 21% = 31% dos marujos. Nós não perdemos ninguém.', onde: 'Batalha naval › Abordar, com os navios colados.', pg: '' },
  { g: 'Guerra', t: 'Teste de Guerra', ic: 'navios:canhao', selo: 'livro', r: 'mesa', pm: 'mesa',
    curto: 'Batalha grande demais para jogar.',
    para: 'Se a pergunta é “enquanto o bando luta aqui, quem ganha a guerra lá fora?”, é Teste de Guerra.',
    como: ['Ponha as forças de cada lado e marque as vantagens: comandante mais forte, mais gente, navios, canhões, muralha, surpresa.', 'Cada lado rola <b>3d20 e fica com os 2 maiores</b>, mais o maior modificador. Força aliada dá mais 1 dado. Empatou, rola de novo.', 'A diferença diz o tamanho da vitória e quantos cada lado perdeu. O site faz a conta, você conta a história.'],
    obra: ['551', 'As 43 tripulações aliadas chegam a Marineford. O teste resolve os exércitos enquanto a mesa acompanha os protagonistas de perto.'],
    tab: [['Diferença', 'Quem venceu perde', 'Quem perdeu perde'], ['até 5 (por pouco)', '35%', '50%'], ['6 a 14', '15%', '75%'], ['15 ou mais (grande)', '5%', '90%']],
    ex: 'O bando com 300 aliados contra 600 marinheiros. Totais 31 a 27: vitória por pouco. Os aliados perdem 105 pessoas e a Marinha, 300.', onde: 'Painel do mestre › Comando › Teste de Guerra. Luta dos personagens é Combate. Dois navios trocando tiro é Batalha naval.', pg: 'LJ p. 301–305. Só o “quase igual até 10%” é leitura nossa.' }
];
const HB_SELO = { mesa: 'da mesa', livro: 'do livro', proposta: 'proposta' };
const HB_ABERTO = ['Os tamanhos novos de navio e o preço de cada um. Agora batem com a conta do livro.', 'Só nós ou bando cheio: o que some e o que fica em cada jeito.', 'Os efeitos do lance, do rochedo, da neblina e do redemoinho.', 'A tabela dos caçadores de recompensa.', 'O dinheiro de um dia de trabalho na ilha.', 'Teste de Guerra: “quase igual” vale até 10% de diferença?', 'Efeito de Akuma no Mi que fica no lugar some se a pessoa desmaiar?', 'Uso Alternativo (Paramecia): só técnicas da fruta ou também do estilo?', 'Qual atributo define a CD de cada Akuma no Mi?'];
const hbEstado = h => h.rec ? (cvRec(h.rec) ? '<span class="tag bom">desbloqueado</span>' : '<span class="tag">bloqueado</span>') : '';
const hbTab = t => `<div class="hb-tab"><table class="tab"><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* a ficha de uma homebrew: a mesma na Colinha, na janelinha do "?" e (com outra roupa) no PDF */
const hbObra = h => h.obra ? `<p class="hb-obra">${ic('modos:lore_pdf', 32)}<span><b>Na obra, cap. ${h.obra[0]}.</b> ${h.obra[1]}</span></p>` : '';
const hbCorpo = h => `<ol class="hb-passos">${h.como.map(x => `<li>${x}</li>`).join('')}</ol>${h.tab ? hbTab(h.tab) : ''}${hbObra(h)}${h.ex ? `<p class="hb-ex"><b>Exemplo.</b> ${h.ex}</p>` : ''}<p class="nota">${h.onde}${h.pg ? ` <small>${h.pg}</small>` : ''} <button class="link" data-act="hb-ir" data-t="${esc(h.t)}">abrir</button></p>`;
const hbAcha = t => HB.find(h => h.t === t) || HB.find(h => (h.antes || '').split(', ').includes(t));
/* o "?" ao lado das coisas: explica aquela regra ali mesmo, sem sair da tela. O jogador vê a versão dele, quando existe */
const hbAjuda = t => { const h = hbAcha(t); return !h || (!souMestre() && !h.j) ? '' : `<button class="hb-q" data-act="hb-ajuda" data-t="${esc(h.t)}" title="Como funciona: ${esc(h.t)}" aria-label="Como funciona: ${esc(h.t)}">?</button>`; };
ACT['hb-ajuda'] = el => { const h = hbAcha(el.dataset.t); if (!h) return; const m = souMestre(), jan = el.closest('#modal, .modal');
  if (jan) { const ab = jan.querySelector('.hb-dentro'); if (ab) return ab.remove(); return el.closest('h1, h2, h3, p, div').insertAdjacentHTML('afterend', `<div class="hb-dentro"><p class="hb-frase">${h.para}</p><ol class="hb-passos">${(m ? h.como : h.j || h.como).map(x => `<li>${x}</li>`).join('')}</ol></div>`); }   /* já está numa janela: explica ali mesmo, sem fechar o que ele estava fazendo */
  Modal.abrir(`<h2>${ic(h.ic, 32)} ${h.t}</h2><p class="hb-frase">${m || !h.j ? h.para : h.para.replace(/você/g, 'o mestre')}</p>${m ? hbCorpo(h) : `<ol class="hb-passos">${h.j.map(x => `<li>${x}</li>`).join('')}</ol>${hbObra(h)}`}<div class="modal-bts"><button class="bt" data-act="modal-fechar">Entendi</button></div>`, { classe: 'larga', titulo: h.t }); };
function homebrewHTML() {
  const gs = [...new Set(HB.map(h => h.g))], q = sem(HbUI.q);
  const casa = h => !q || sem([h.t, h.antes, h.para, h.curto, h.como.join(' '), h.onde].join(' ')).includes(q), n = HB.filter(casa).length;
  return `<article class="pap col-bloco hb" id="homebrews"><h2>${ic('mesa:pergaminho', 32) || ic('modos:anotar', 32)} As nossas homebrews</h2>
    <p class="nota">Uma frase, até três passos e um momento da obra. <span class="col-tag">da mesa</span> já combinado · <span class="col-tag hb-livro">do livro</span> o site só faz a conta · <span class="col-tag hb-proposta">proposta</span> o número ainda é seu para mudar.</p>
    <input id="hb-busca" type="search" placeholder="Procurar (o nome antigo também acha)" value="${esc(HbUI.q)}" aria-label="Procurar homebrew">
    <div id="hb-lista">${hbLista(gs, casa)}</div>${n ? '' : ''}
    <h3 class="hb-g">Falta você decidir</h3><ul class="lista">${HB_ABERTO.map(x => `<li>${x}</li>`).join('')}</ul></article>`;
}
const HbUI = { q: '' };
const hbLista = (gs, casa) => gs.map(g => { const L = HB.filter(h => h.g === g && casa(h)); return L.length ? `<h3 class="hb-g">${g}</h3>${L.map(h => `<details class="hb-i" data-tog="hb-${jnNum(h.t)}" ${HbUI.q || lembrar('hb-' + jnNum(h.t)) === '1' ? 'open' : ''}><summary>${ic(h.ic, 32)}<span><b>${h.t}</b><small>${h.para}</small></span><span class="col-tag hb-${h.selo}">${HB_SELO[h.selo]}</span>${hbEstado(h)}</summary>${hbCorpo(h)}</details>`).join('')}` : ''; }).join('') || '<p class="nota">Nada com esse nome.</p>';
document.addEventListener('input', ev => { if (!ev.target || ev.target.id !== 'hb-busca') return; HbUI.q = ev.target.value; const q = sem(HbUI.q), el = $('#hb-lista'); if (el) el.innerHTML = hbLista([...new Set(HB.map(h => h.g))], h => !q || sem([h.t, h.antes, h.para, h.curto, h.como.join(' '), h.onde].join(' ')).includes(q)); });
ACT['hb-ir'] = el => { const h = HB.find(x => x.t === el.dataset.t); if (!h) return; Modal.fechar(); if (h.t === 'Teste de Guerra') return ACT['gr-abrir'](el); if (h.r === 'navio') { VIEWS.navio.aba = 'estaleiro'; } App.ir(h.r); };
if (window.__expor) Object.assign(window, { HB, HB_SELO, HB_ABERTO, __ic: ic });
