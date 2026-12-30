# Fluxo: o que há para descobrir

A lista que leva a cada coisa do jogo, as obras, a coleção da estação, as salas da chave e o mistério do mês (DEC-029). O código é o
`novidades.js`; o mistério também mora no `servidor/feira.mjs`.

## A lista

```mermaid
flowchart TD
  menu[Menu, O que fazer] --> grupo[Casa e prédio, Bichos e coleções, Trabalho e moedas, Terras do leste, Mar do sul, Casas de aluguel]
  grupo --> tela[Abre a tela da coisa] & anda{É um lugar?}
  anda -- já conhece --> guia[Ele vai andando]
  anda -- só com a conta do dono --> salto[Chega de um salto]
```

Quem joga só vê na lista os lugares do leste e do mar que já conheceu. Para todos, a cobertura (do dono) e o terraço abrem direto, pelo elevador.

## A conta do dono

O aplicativo e a página são iguais para todos (DEC-035). A cada entrada no online, o servidor diz se aquela conta é a do dono, pela variável `DONO`
([`predio.md`](predio.md#o-dono-da-cobertura)). Se é, o aparelho oferece a cobertura, abre as salas da chave sem o nível 3 e leva a qualquer lugar de um salto. Ele também joga no [modo criativo](criativo.md).

```mermaid
flowchart LR
  entra[Entra no online] --> diz{É a conta do dono?}
  diz -- sim --> marca[(Marca junto da chave da conta)] --> abre[Cobertura e atalhos, também sem conexão]
  diz -- não --> tira[Tira a marca; quem morava na cobertura ganha um apartamento]
  sai[A conta foi apagada, trocada por outra ou aberta em outro aparelho] --> tira
```

Sem conexão vale a última resposta que o servidor deu neste aparelho. Ficar sem internet não tira nada, porque a conta continua nele. A marca não vai para o backup do
Android nem para a cópia do jogo. Quem mexer no próprio aparelho para se dizer dono ganha só o que é daquele aparelho, sem conexão: ao entrar, o servidor
desmente, e a marca nunca é mandada a ele.

## As obras

```mermaid
flowchart LR
  casa[Aumentar a casa] --> atelie[Ateliê, na hora] --> obra{Qual obra?}
  obra --> jogos[Sala de jogos: 5000] & estufa[Jardim de inverno: 10000] & spa[Sala de banho: 20000]
  jogos & estufa & spa -->|uma de cada vez| amanha[Pronta no dia seguinte, já com tudo dentro]
```

Com obra em andamento não dá para doar a casa. A obra acompanha a casa: quem visita vê, e quem recebe a casa doada recebe junto.

## A coleção da estação

Seis coisas por estação. Três nascem por dia na praça e na praia, no mesmo lugar para todos, e passar por cima recolhe. Com as seis vem um móvel que
só essa coleção dá: Barquinho de verão, Árvore de outono, Trenó de sala ou Cerejeira de sala. Mudou a estação, começa outra; o que já se ganhou fica.

## As salas da chave

No nível 3 de cada emprego ele ganha a chave de uma sala: Camarote do bar, Convés da peixaria, Estufa secreta, Sótão do correio, Salão dos
moradores e Reserva do museu. Dentro há um presente por dia.

## O mistério do mês

```mermaid
flowchart TD
  mes[Dia 1º: o servidor enterra uma coisa nas terras do leste] --> cava[Cavar onde ele está: até 5 vezes por dia]
  cava -->|longe| pista[Frio, morno, quente ou queimando, e para que lado] --> cava
  cava -->|em cima| pri{Foi o primeiro?}
  pri -- sim --> unica[200 moedas, insígnia e uma peça que é a única do mundo]
  pri -- não --> resto[200 moedas e insígnia]
```

O lugar nunca vai para o aparelho: só a pista. Só leva a peça quem tem conta há 3 dias ou mais; antes disso, achar
vale as 200 moedas, e a peça continua lá para o próximo. Todos veem o nome de jogador de quem ficou com ela. Se as peças únicas acabarem, o primeiro ganha uma das
que existem em dez.
