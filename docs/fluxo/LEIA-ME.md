# Fluxo: o esqueleto do Mopalu

O que o jogo faz, de onde cada parte nasce e para onde vai, sem nada de visual. Mudou o comportamento, muda aqui no mesmo PR.

## O caminho principal

```mermaid
flowchart TD
  abrir[Abrir o aplicativo] --> salvo{Tem jogo salvo?}
  salvo -- não --> jogador[Nome do jogador; a data e a hora são as do celular] --> ovo[Ovo]
  salvo -- sim --> passou[Conta o tempo que passou] --> aparelho
  ovo --> nome[Nasce e ganha nome] --> aparelho[Aparelho]
  aparelho <-->|botão Cidade, ou o ícone das ondas, e botão Casa| cidade[Cidade]
  aparelho --> cuidar[Comer, banheiro, remédio, luz, disciplina]
  aparelho --> jogos[Seis jogos, loja, senha do dia]
  cidade --> praca[Praça e rua]
  cidade --> casa[Casa, prédio e terraço]
  cidade --> praia[Praia e ilha]
  cidade --> montanha[Montanha, termas e mina]
  cidade --> leste[Terras do leste e Fundezas] -->|barca| sul[Mar do sul]
  aparelho -->|botão do menu| folha[Folha: fundo, idioma, hora de dormir, som, pausa, data e hora, avisos no celular, senha do dia, nomes e aniversário, ajuda, a praça, os 52 personagens]
  cidade -->|Start| menu[Menu]
  cidade -->|Select, ou o A quando ele precisa e não há nada por perto| cuidados[Cuidar dele] --> ficha[Ficha dele]
  menu --> ficha
  menu --> fazer[O que fazer: leva a cada coisa]
  menu --> hoje[Hoje: tarefas, trabalho, conta e insígnias]
  menu --> amigos[Amigos: moradores e jogadores]
  aparelho -->|caderno, FRIEND| amigos
  cidade -->|Casa, Teletransporte quântico| casa
  folha --> salvar
  cuidar --> salvar[(Salvo no aparelho)]
  jogos --> salvar
  cidade --> salvar
  cidade -->|com internet, sozinho| online[Outros jogadores: online.md]
```

## A vida

```mermaid
flowchart LR
  ovo[Ovo] --> bebe[Bebê] --> crianca[Criança] --> jovem[Jovem] --> adulto[Adulto] --> idoso[Idoso]
  adulto -->|casamenteira, agência ou amizade| casa[Casamento] --> filho[Bebê da família]
  filho -->|depois de um dia, à meia-noite| adeus[Os pais se despedem] --> nome[Nome do filho] --> bebe
  idoso --> fim[Despedida] --> novo[Ovo novo]
  crianca -.->|sem cuidado| fim
  jovem -.->|sem cuidado| fim
  adulto -.->|sem cuidado| fim
  idoso -.->|sem cuidado| fim
```

Crescer, casar, nascer e se despedir acontecem onde ele estiver: no aparelho ou na cidade. Se houver um jogo aberto na cidade, a
cena espera ele acabar. A casa, os móveis, os pontos e os amigos passam para a geração seguinte.

### Os primeiros minutos

```mermaid
flowchart TD
  b[B, na primeira tela] --> jogador[Nome do jogador] --> ovo[Ovo: nasce em 15 segundos, e cada toque adianta 1] --> nome[Nome do bichinho]
  nome --> fome[Com fome: a tigela pisca e a dica diz A até a tigela e depois B] --> comeu[Comeu: a ajuda acaba]
  comeu --> cresce[Vira criança] --> festa{Que dia você faz aniversário?}
  festa -- Guardar --> guarda[(Salvo no aparelho)]
  festa -- Agora não --> depois[Fica em Folha › Nomes]
  comeu --> cidade[Cidade: boas-vindas e a seta até a casa] --> casa[Ganha a casa] --> pedidos[Os pedidos dos moradores aparecem]
```

Vale só para quem começa do zero. O ovo seguinte leva 1 minuto, como sempre. A data e a hora continuam em Folha › Acertar data e hora.

### A hora de dormir

```mermaid
flowchart TD
  folha[Folha › Hora de dormir] --> escolha
  opcoes[Cidade: Menu › Opções › Hora de dormir, um toque troca] --> escolha
  escolha[Cedo, Normal ou Tarde] --> guarda[(Salvo no aparelho)] --> acordado{A hora nova é de ele estar acordado?}
  acordado -- sim --> levanta[Levanta na hora]
  acordado -- não --> noite
  guarda --> noite[Chega a hora: boceja meia hora antes e dorme] --> luz{Apagou a luz?}
  luz -- sim --> manha[Acorda]
  luz -- não --> dez{Ele dorme às 22h ou depois?}
  dez -- sim --> sozinha[Uma hora depois a luz apaga sozinha, sem contar descuido] --> manha
  dez -- não --> descuido[Uma hora depois conta um descuido] --> manha
```

| Escolha | Dorme | Acorda |
| --- | --- | --- |
| Cedo | Entre 20h e 22h15, conforme a fase | Entre 7h e 10h |
| Normal, a de quem não escolheu | 23h | Entre 9h e 10h |
| Tarde | 1h da manhã | Entre 11h e meio-dia |

Da folha são três toques (menu, Hora de dormir, a escolha). Bebê cochila como sempre, e a conta de dono não dorme. Dormindo, a dica diz até que horas. Quem já jogava passa para o Normal: se ele estava dormindo
na hora de atualizar, continua até a manhã, e a novidade aparece uma vez na tela do aparelho. Nada disso sai do aparelho.

Das 22h às 8h o celular não avisa. Por isso, nas três escolhas, o chamado que vence nessas horas some sem contar descuido, e a fome e a tristeza continuam: se ainda precisar, ele chama de novo.

## Cada parte

| Parte | Entra por | Lê | Grava | Sai para |
| --- | --- | --- | --- | --- |
| Aparelho (`game.js`) | Abrir o aplicativo | O jogo salvo e a hora do aparelho | O estado inteiro | Cidade |
| Cidade (`praca.js`, `praca2.js`, `mapa.js`) | Botão Cidade; dormindo, só se tiver casa, bebê ou família | Hora, clima e estação | Lugar, mochila, amizades, álbum | Aparelho, pelo botão Casa |
| Prédio (`predio.js`): [`predio.md`](predio.md) | A porta do prédio, na rua | As portas de todos, pelo online | A porta dele | Corredor, casa, terraço ou rua |
| Casa (`casa.js`, `lar.js`, `terraco.js`) | A Cora, no prédio; depois, o botão Casa | Móveis e pontos | A casa escolhida e a arrumação | Rua ou aparelho |
| Cuidados (`cuidar.js`) | Menu › Cuidar | Fome, peso, saúde, sono | Os mesmos medidores do aparelho | Onde ele estava |
| Jogos (`jogos.js`) | Parque de jogos | Peso e saúde | Pontos, felicidade, peso, recorde | Onde ele estava |
| Praia (`praia.js`) | O caminho ao sul da rua | Hora e maré | Achados, conchas, notas | Rua ou, pelo teleférico, montanha |
| Montanha (`montanha.js`) | O teleférico | Hora e estação | Achados, cabras, recordes | Praia, pelo teleférico |
| Leste (`mundo.js`, `terras.js`, `historias.js`, `enigmas.js`) | A rua da praça, para o leste | Hora, clima, o que ele já achou e fez | Caderno (missões, lendas, bilhetes, selos), mochila, estantes, passagens abertas | Rua, pelo caminho, por um marco ou pelo balão |
| Desvios das estradas do leste (`desvios.js`): [`desvios.md`](desvios.md) | Uma pista na beira da estrada | Hora, estação, dia | O achado do dia do toco e o coração dos sinos | A mesma estrada |
| Mar do sul e aluguel (`ilhas.js`): [`ilhas.md`](ilhas.md) | A barca, no Porto quebrado; a porta das casas de férias | O que ele já visitou e achou, as moedas, as vagas do servidor | Achados, missões, lendas, estantes, aluguel, lembranças | Terra firme, pela barca |
| Tempo bravo (`tempo.js`) | De tempos em tempos, na cidade | Estação, hora, lugar e o teto mais perto | Pontos; se ele desmaia, a doença | Onde ele estava ou perto de casa |
| Nomes (`nome.js`) | O começo do jogo, o nascimento, Folha › Nomes, ou o online, se o nome tem dono | O servidor, quando há | O nome do jogador e o do bichinho | Onde estava |
| Vida (`vida.js`) | O tempo, a casamenteira, a agência | Fase, idade, amizade | Família e geração | Onde ele estava |
| Aplicativo (`aparelho.js`, `android/`) | Abrir o aplicativo | O estado do jogo, para prever | A cópia e os avisos | Android |
| Online (`rede.js`) | Sozinho, ao chegar à cidade com internet, com 13 anos ou mais; o resto no Menu › Online | Os outros jogadores | Amigos, cartas, portas do prédio e casas, no servidor | A cidade |
| Amigos e conversas (`amigos.js`, `falas.js`, `ilhas_falas.js`) | Menu › Amigos, Online › Amigos ou o caderno do aparelho; a conversa, perto do morador | Amizades, hora, clima, estação, roupa, pesca, dias de ausência, o que já foi ouvido | As conversas ouvidas e o último dia em que ele veio | O morador (leva até ele) ou a ficha do jogador |
| Economia (`economia.js`, `trabalho.js`): [`economia.md`](economia.md) | Menu › Hoje, o mural, a casa | O que ele já pescou, colheu, conversou e trabalhou; os cômodos e aparelhos | Moedas, nível, insígnias, turnos, conta e poeira | O lugar da tarefa ou do turno |
| Bichos, país, porta e festas (`bichos.js`, `paises.js`, `datas.js`): [`casa.md`](casa.md) | A Casa dos bichos, o Menu, a porta, o mural | O dia, o país, os cuidados | Bichos, carimbos, enfeites, achados da festa | A casa, a rua ou a porta |
| Feira, ajuda, raros, campeões, tema e convites (`feira.js`): [`feira.md`](feira.md) | As bancas ao pé do prédio, Menu › Online, o mural, a ficha do amigo | O que o servidor guarda | Móveis, mochila, moedas, votos | Onde ele estava, ou onde o amigo está |
| Festas do mês (`festas.js`): [`festas.md`](festas.md) | Do dia 1 ao 5, no lugar da festa; de longe, o Menu | O dia do aparelho, os móveis que ele tem | O que já fez na festa, a lembrança, o ano em que acabou | Onde ele está |
| Encontro na praça (`encontro.js`): [`evento.md`](evento.md) | A hora do evento, na praça; de longe, o Menu | O dia, o que a turma já somou, no servidor | O que ele ajudou e o prêmio, a mesa do sábado | A praça, ou onde ele estava antes |
| Modo criativo do dono (`game.js`, `rede.js`, `cofre.mjs`): [`criativo.md`](criativo.md) | Nada: é automático na conta do dono | A marca que o servidor manda | Os medidores no máximo; o saldo guardado não muda ao gastar | Onde ele estava |
| O que fazer, obras, coleção da estação, salas da chave e mistério (`novidades.js`): [`novidades.md`](novidades.md) | Menu › O que fazer | O que ele já conhece, o dia, a estação, o nível nos empregos, o servidor | Obras, coleção, presentes das salas, moedas | A tela ou o lugar escolhido |
| Som da cidade (`som.js`, `musica.js`) | Andar pela cidade; Opções › Som | Lugar, hora, clima, chão e os três volumes. De noite, cada lugar aberto toca a própria música mais lenta e com menos notas; a praça, a rua, o lago da praça e a Ilha das Estrelas tocam a da noite. Escurecer não corta a música: a próxima já vem trocada | Os volumes de música, natureza e efeitos | Nada |
| Varal da praça (`varal.js`) | Nada: é enfeite, ao lado do mural | As estantes completas da Casa das Lembranças | Nada | Nada |
| Orla (`praca.js`) | O cinema, a sorveteria e o hotel, acima do calçadão | O filme do dia, os pontos | O filme visto, a comida comprada | Rua |
| Menu e ficha (`painel.js`) | Start; Select, pelos Cuidados | Os medidores, os talentos e o álbum | Nada | Cuidados, álbum ou onde ele estava |
| Salas (`salas.js`): [`salas.md`](salas.md) | A porta de cada loja, serviço e casa que não é moradia | O que é de cada lugar | Nada próprio: cada coisa grava o que já gravava | A rua, em frente à porta |
| Lojas (`loja.js`, `moveis.js`) | A sala da loja, ou Casa › Comprar móveis | Pontos e o que ele já tem | Pontos, móveis, roupas e itens | A casa, com a peça na mão |
| Folha do aparelho (`index.html`, `game.js`) | O botão do menu | O estado do jogo | Som, pausa, data e hora, hora de dormir, avisos, aniversário e a senha do dia | O aparelho |
| Fundos (`fundos.js`) | Folha › Fundo da tela; na cidade, a loja ou as Opções | Pontos | O fundo em uso e os comprados | Atrás do aparelho |
| Idiomas (`lingua.js`) | Folha › Idioma; na cidade, as Opções | `textos.js` | O idioma escolhido | Toda a tela |

## As terras do leste

```mermaid
flowchart TD
  rua[Rua da praça] -->|portão de galhos, com placa| campos[Campos dourados] --> bosque[Bosque dos Sussurros]
  campos -->|com as botas| pantano[Pântano da Névoa]
  campos -->|ponte| vila[Vila Velha] --> costa[Costa Quebrada]
  vila -->|com a picareta| ruinas[Ruínas do Rei] -->|com a lanterna| fundezas[Fundezas]
  costa -->|barca| sul[Porto do Mundo e as ilhas]
  vila --> canion[Cânion Vermelho]
  vila --> ventos[Campo dos Ventos]
  bosque --> lago[Lago Espelho]
  fundezas -->|com os oito selos| rei[Porta do Rei]
  marcoP[Marco da praça, perto da fonte] -->|só para marco já aceso| campos
```

```mermaid
flowchart LR
  anda[Andar e coletar] --> mochila[(Mochila)]
  mochila -->|doar| museu[Casa das Lembranças] -->|estante completa| muda[Um móvel, e algo muda no mundo]
  morador[Falar com quem mora lá] --> missao[Missão] -->|entregar| premio[Pontos, móvel ou ferramenta] --> abre[Uma passagem nova]
  marco[Primeiro marco aceso] --> quadro[Quadro de recados, também no mural da praça] -->|entregar| mochila
  muda --> varal[Uma bandeira no varal da praça]
  gente[Falar com qualquer morador] --> lenda[Lenda] --> pistas[Pistas, cada uma no seu lugar e na sua hora] --> fim[É verdade ou era invenção]
  altar[Altar] -->|enigma resolvido| selo[Selo]
  anda -->|de vez em quando| bilhete[Bilhete] --> caixa[Caixa enterrada]
```

Missão, lenda, bilhete e selo ficam no Caderno, que também leva até o próximo passo. Nada tem prazo. O marco aceso leva a outro marco.
Os três recados do dia são os mesmos na Vila Velha e no mural da praça: entregue num lugar, vale no outro.

A Tilda, no bosque, e o Aldo, no lago, têm conversas e missões como os outros, mas ficam fora da conta das insígnias. A Tilda só fala das
corujinhas a quem já resolveu a lenda do carvalho.
O marco da praça já nasce aceso, não conta na lista dos que faltam e leva aos que ele acendeu; quem usa no meio de uma volta de bicicleta desiste dela.

Até o primeiro marco aceso, uma vez por dia, a galinha da Rosana espera do lado da praça e foge pelo portão para os campos quando ele chega perto.
É o único convite: sem seta e sem texto.

| Lugar | O que há para mexer | Quantas vezes rende |
| --- | --- | --- |
| Fundezas | Cogumelo gigante, que acende com ele por perto; harpa de pedra; banca vazia, com uma história por dia da semana | Sempre |
| Fundezas | Carrinho de mina, com um achado dali; nascente, com um coração | Uma vez por dia |
| Cânion | Oásis | Sempre |
| Costa Quebrada | Piscina natural, com banho rápido; bebê espera crescer | O coração, uma vez por dia |

Nas Fundezas, uma trilha de cogumelos acesos liga os cinco. Enfeite de chão não barra o caminho, e a coleta do dia não nasce em cima dele.

## O tempo bravo

```mermaid
flowchart TD
  calmo[Tempo calmo] -->|18 a 33 minutos de cidade; na primeira vez, 7 a 11| aviso[Aviso de 45 segundos, com a seta até o teto mais perto]
  aviso --> bravo{Está debaixo de um teto?}
  bravo -- sim --> passa[Passa, e ele ganha pontos]
  bravo -- não --> perde[Perde um coração a cada 6 a 10 segundos]
  perde -->|chega a um teto| passa
  perde -->|cinco corações| desmaia[Desmaia: acorda perto de casa, doente] --> remedio[Remédio]
```

Vale como teto estar encostado em qualquer construção, dentro de casa ou nas Fundezas; no calorão, também a sombra de uma árvore.
Com um menu, o mapa, a folha, um enigma, a pesca ou um jogo à frente, a contagem espera. Não começa com bebê, doente, dormindo, de barco, em evento nem longe demais de um teto. O desmaio não
conta como erro de cuidado; a doença sem remédio segue a regra de sempre.

## Comprar um móvel

```mermaid
flowchart TD
  loja[Mostruário ou balcão da loja, ou o catálogo em casa] --> linha[Uma linha ou um assunto] --> peca[A peça: cores, tamanho, ligada e apagada]
  peca -->|Comprar| paga{Tem pontos?}
  paga -- não --> peca
  paga -- sim --> onde{Colocar agora?}
  onde -- sim --> casa[Escolhe o lugar em casa]
  onde -- não --> guardado[(Móveis guardados)] --> casa
  peca -->|Experimentar em casa| prova[Escolhe o lugar, sem pagar]
  prova -->|B, desiste| peca
  prova -->|A, num lugar que cabe| paga2{Comprar?}
  paga2 -- sim --> fica[Fica ali]
  paga2 -- não --> prova
```

Em casa, o A usa a peça: senta, deita, liga, toca, joga ou desce um nível da luz. O Painel de luz muda a força e a cor da luz do cômodo
inteiro. Dois Teletransportes levam de um para o outro.

## No aplicativo de Android

```mermaid
flowchart TD
  abrir[Abrir o aplicativo] --> some[Cancela os avisos] --> tem{O armazenamento da página está lá?}
  tem -- sim --> jogo[Jogo]
  tem -- não --> copia[(Cópia no aplicativo)] --> jogo
  jogo -->|ele já nasceu, uma vez só| quer{Quer avisos?}
  quer -- Quero --> permissao[O Android pede a permissão] --> jogo
  quer -- Agora não --> jogo
  jogo -->|sair, e a cada minuto| guarda[Salva a cópia e simula as próximas 48 horas] --> plano[Até 3 avisos]
  guarda --> copia
  plano --> hora{Entre 8h e 22h?}
  hora -- sim --> toca[Aviso] --> abrir
  hora -- não --> manha[Espera as 8h; o do sono é descartado] --> toca
```

Com 13 anos ou mais e conta, o aplicativo também pergunta ao servidor, mais ou menos de hora em hora e com o jogo fechado, se chegou carta, pedido de
amizade, venda ou a vez dele numa casa de aluguel. São até três avisos desses por dia, também nunca das 22h às 8h, e o texto não diz de quem.

Os outros avisos são: fome, tristeza, doença, sono e crescimento. O liga e desliga fica na folha, em "Avisos no celular", e na cidade, em Opções. O botão Voltar fecha a folha; depois é o B
na cidade e o C no aparelho; sem nada para fechar, avisa, e o segundo toque sai. Em pausa, antes de nascer e depois da despedida não há
aviso.

O segredo do volume: 15 toques seguidos no volume para baixo e uma pausa dão 1000 pontos; se seguir até 20, em vez dos pontos, ele se cura e
todas as barras vão ao máximo. Segurar o botão conta um toque só, e o volume muda como sempre.

## O que sai do aparelho

Sozinho: só os números de uso e as falhas, sem dizer de quem (dá para desligar), e a opinião que a pessoa escreve. Online: o que está em
[`online.md`](online.md). A lista para quem joga é a `/privacidade.html`.

A pergunta com o jogo fechado leva só a chave da conta. O aplicativo só fala com o servidor do jogo, e montado sem o endereço dele nada sai. A cópia do jogo salvo entra no backup do
próprio Android, na conta de quem joga, se a pessoa usa esse backup. Ela vai sem a chave da conta do online e entra na
cidade com uma conta nova; o código de recuperação traz a antiga.

## A bancada de testes

Nos testes, com `#lab` no fim do endereço, aparecem a bancada (avançar o tempo, ganhar pontos, mudar a hora e o clima) e a troca de personagem pela
galeria. Sem isso, nenhuma das duas existe para quem joga, porque elas mexem no jogo salvo.
