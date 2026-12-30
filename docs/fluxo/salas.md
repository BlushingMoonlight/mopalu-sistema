# Fluxo: as salas das casas com porta

Quem chega a uma porta entra num lugar de verdade, e faz lá dentro o que foi fazer (DEC-042). O código é o `jogo/salas.js`; a compra, o preço e as regras são os de sempre.

```mermaid
flowchart TD
  porta[Chegar à porta e apertar A] --> pode{Está aberta agora?}
  pode -- não --> aviso[Diz por quê: a loja abre das 8 às 21 h, a caverna tem a hora dela]
  pode -- sim --> sala[A sala, com ele junto à porta]
  sala -->|andar| perto[Perto de uma coisa: o nome dela aparece] -->|A| faz[Só o que é daquela coisa]
  sala -->|balcão, A| tudo[A lista inteira do lugar, como era na porta]
  faz -->|B, Voltar ou pronto| sala
  tudo --> sala
  faz -->|abre um jogo, a luneta ou o turno de trabalho| fora[A outra tela] -->|acabou| sala
  sala -->|andar para baixo na porta, ou A nela| rua[A rua, em frente ao lugar]
  sala -->|Start, Ir para a rua| rua
```

## Os toques

O caminho de cada coisa, contando só os toques no A depois da porta. A caminhada por dentro leva de 1 a 6 segundos.

| O quê | Antes | Agora |
| --- | --- | --- |
| Ver um bicho, com o preço | 2: porta, bicho na lista | 2: porta, bicho |
| Levar o bicho | 3, e o nome | 3, e o nome |
| Uma comida da loja | 3: porta, Comidas e itens, comida | 3: porta, prateleira, comida |
| Um assunto do catálogo de móveis | 3: porta, Móveis, assunto | 2: porta, mostruário |
| Um jogo do parque | 3: porta, Jogos clássicos, jogo | 2: porta, máquina |
| Um sorvete | 2: porta, sabor | 3: porta, sabor, Comprar |
| O filme do dia | 2 | 2 |
| Uma estante da Casa das Lembranças | 2 | 2 |

## Cada lugar

| Onde | Lugar | O que há dentro |
| --- | --- | --- |
| Praça | Loja | Prateleira de comidas e a de itens, com o que há hoje; roupas nos manequins; fundos da tela na parede; um mostruário para cada assunto dos móveis; balcão |
| Praça | Correio | Balcão, a caixa dele, os escaninhos com os cartões recebidos, as encomendas e a mesa do turno |
| Praça | Agência | Balcão, o arco de flores, a árvore da família na parede e o sofá |
| Praça | Parque de jogos | Uma máquina para cada jogo clássico, a pista da estátua, a largada da corrida, as bicicletas e o balcão |
| Praça | Casa dos bichos | Os seis bichos vivos, cada um no seu canto, com o preço; os acessórios; o balcão |
| Orla | Cine Maré | A tela com o filme do dia, as poltronas, o cartaz e a pipoca |
| Orla | Sorveteria Concha | Um sabor em cada cuba, com o preço, e as mesas |
| Orla | Hotel da Onda | Recepção, sofá, poltronas e as janelas para o mar |
| Bosque | Caverna | Na hora em que abre: os cristais e o brilho do dia |
| Praia | Farol | A escada até o topo e o quadro da maré |
| Montanha | Café e observatório | O balcão com os cinco pratos e a lareira; a luneta e o mapa do céu |
| Leste | Casa das Lembranças | Uma estante para cada coleção, com o que já foi doado; o balcão; a mesa do turno |
| Leste | Ferraria, celeiro, moinho, cabana e farol velho | O que cada uma guarda, com a frase que era da porta. O moinho gira e dá as moedas do dia. Na ferraria, no moinho e no farol velho há mais duas ou três coisas para olhar, só com uma frase |
| Ilhas | As dez casas do canal | Um morador, a bandeira e os móveis do país |
| Ilhas | Casa de chá, iglu, cúpula e as três palafitas | O chá, o chocolate quente, a luneta e a casa de pescador |

Os bichos andam, dormem e olham para quem chega perto. A cor escolhida em "Outra cor" passa a ser a do bicho que está na sala.

## O que continua à porta

| Lugar | Por quê |
| --- | --- |
| Lanchonete, cozinha, quiosque, feira, bancas, bar de bambu e forno | São balcões ao ar livre, sem lado de dentro |
| Banheiro, teleférico, pista de esqui e coreto | Não abrem menu: a ação é na hora |
| Casas da rua, chalés, prédio, tenda, mina e casas de aluguel | Já se entrava nelas. A de morador que dorme ou que ainda não o conhece responde da porta |
| Três casas da Vila Velha | Trancadas: ninguém atende |
| A casa que aparece e some no bosque | É uma lenda, e só se investiga |

## As regras de dentro

São as dos interiores de antes: o tempo bravo não o alcança, Start abre o menu do lugar, os cuidados funcionam, o bebê acompanha e dorme no carrinho, e os outros jogadores não o veem. Quem chega
pelo mapa para em frente à porta; quem vai pelos Primeiros passos, pelo "O que fazer" ou por uma tarefa, na cidade, chega já entrando. Nada novo é salvo. A sala guarda onde ele estava só para a volta de um jogo, da luneta ou do turno; ir para casa,
seguir para outro lugar ou a soneca do bebê esquecem isso.

A porta tem a vez dela: nenhum achado do dia nasce na soleira, e em cima dela o A abre a sala antes de pegar o que está no chão ou falar com quem passa. O bebê não entra no parque, nem à mão nem pelo caminho
guiado. Às 21 h a loja se despede e ele volta para a rua, com o que já comprou: fecha só o menu dela, e um convite do online que esteja na tela continua. Numa sala larga, quando a porta sai da tela, uma seta diz para que lado ela ficou, e outra, na beirada, avisa que há mais sala para lá, até ele ter visto.
