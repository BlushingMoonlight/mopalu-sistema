# Fluxo: a economia e a vida de morador

De onde a moeda vem, para onde vai e o que faz a pessoa querer voltar amanhã, sem castigo para quem não volta (DEC-025).

## O dia

```mermaid
flowchart TD
  manha[Primeira vez no dia] --> tres[3 tarefas sorteadas, só as que ele consegue fazer]
  tres -->|cada uma feita| m40[+40 moedas]
  m40 -->|as três| bonus[+60 moedas e um dia na conta das insígnias]
  tres -->|não fez| nada[Nada se perde; amanhã vêm outras]
  hoje[Menu, Hoje] --> tres
  hoje --> trabalho[Trabalhar: 6 empregos, 2 turnos por dia]
  hoje --> conta[Conta de luz e água]
  hoje --> insignias[Insígnias: a escolhida aparece na porta e na ficha]
```

## Os pedidos dos moradores da praça

```mermaid
flowchart TD
  dia[Todo dia, até 4 pedidos abertos] --> marco{Já acendeu um marco?}
  marco -- não --> um[1 em 5 é do leste: só o que se alcança a pé, valor até 29]
  marco -- sim --> dois[2 em 5 são do leste ou das ilhas, valor até 45, só de onde ele já consegue ir]
  um --> fala[Falar com quem pediu]
  dois --> fala
  fala -->|não tem| onde[Diz o nome da região onde se acha]
  fala -->|tem| premio[60 a 90 moedas; se for achado do leste, no mínimo o valor dele mais 50]
```

Onde ele consegue ir: o pântano, com as botas; as ruínas, com a picareta; as Fundezas, com a lanterna e a picareta; cada ilha, depois da primeira
visita. O que só existe nas casas de aluguel nunca é pedido. Um pedido cuja estação passou sai da lista depois de três dias. Até ele
ter casa, só aparece o sinal de quem pediu algo que ele já tem na mochila (DEC-053).

## Trabalho

| Emprego | Onde | O que se faz |
| --- | --- | --- |
| Bar do terraço | Prédio | A seta serve o pedido |
| Peixaria | Quiosque da praia | O A pesa o peixe na hora certa |
| Jardim | Canteiros ao sul da praça | Andar e cuidar: mato, água, lixo |
| Correio | Correio | A seta manda a carta para a sacola do selo |
| Recepção | Prédio | Guardar os andares e repetir |
| Casa das Lembranças | Vila Velha | Achar a peça igual na estante |

Um turno dura menos de um minuto e paga conforme o acerto, até 120 moedas no nível 1; o segundo do dia paga 60%. Quem erra quase tudo não gasta o
turno. São cinco níveis (0, 3, 8, 16 e 30 turnos), cada um com 12% a mais; no segundo vem o uniforme
e, no terceiro, a chave de uma sala ([`novidades.md`](novidades.md)). Bebê e criança não trabalham.

## Casa

```mermaid
flowchart LR
  segunda[Segunda-feira] --> chega[A conta chega: cômodos e aparelhos] -->|3 dias| venc{Pagou?}
  venc -- sim --> dia[Conta no prazo, para a insígnia]
  venc -- não --> fraca[Luz fraca e aparelhos desligados] -->|paga| volta[Volta na hora]
  po[A poeira sobe um pouco por dia] --> varre[Chegar perto e apertar A] 
  ajuda[Contratar um morador por um dia] --> varre
  ajuda --> pet[Os bichos comem e ganham carinho]
  solar[Painel solar] -->|metade, para sempre| chega
```

A conta nunca acumula: enquanto há uma por pagar, não chega outra. Ninguém perde casa, móvel ou bicho por dívida.

## Os preços, em dias de jogo

O que entra num dia, pelas regras de hoje:

| De onde | Comum: 20 a 30 minutos | Dedicado: 1 hora ou mais |
| --- | --- | --- |
| As 3 tarefas do dia, com o bônus | 180 | 180 |
| Dois turnos de trabalho | 155 (nível 1, 70% de acerto) | 250 (nível 4 ou 5, 90%) |
| Pedidos dos moradores, 60 a 90 cada | 75 (um) | 300 (os quatro) |
| Pesca e rede, perto de 12 por captura | 60 (5) | 300 (25) |
| Praia, horta, árvore, jogos, evento e leste | 60 | 280 |
| Conta da semana, comida e sementes | menos 30 | menos 60 |
| **Fica, arredondado** | **500** | **1.250** |

É conta de mesa, com os números do código, e não medida de jogadores de verdade. O teto do servidor (3.000 por dia) fica bem acima.

| Faixa | Preço | Comum | Dedicado | Exemplos |
| --- | --- | --- | --- | --- |
| Do dia | até 500 | no mesmo dia | no mesmo dia | Skate na parede 140, Cortina de janela 180, Neon de raio 260 |
| Peça boa | 500 a 2.500 | 1 a 5 dias | 1 ou 2 dias | Mesa de mármore 900, Toca-discos de luxo 1.650, Sofá modular 2.400 |
| Peça de luxo | 2.500 a 7.200 | 5 a 15 dias | 2 a 6 dias | Closet iluminado 2.600, Aquário gigante 4.200, Lareira de vidro 7.200 |
| Conjunto | 2.200 a 10.000, somando | 5 a 20 dias | 2 a 8 dias | Uma linha inteira, com as 17 peças: 2.000 a 3.400. Sofá, mesa, tapete, arco, neon e skates da cobertura: 6.570 |
| Item de desejo | 15.000 a 30.000 | 1 a 2 meses | 12 a 24 dias | Mini rampa 15.000, Boneco de arte 16.000, Estátua dourada 18.000, Banheira de borda infinita 22.000, Planetário 30.000 |

As obras seguem a mesma régua: 5.000, 10.000 e 20.000. Montar a cobertura inteira, peça por peça, passa de 200.000: é para a vida toda.

Na DEC-041 a conferência achou um buraco só: o catálogo parava em 8.000, então nenhum móvel levava mais de 16 dias. Subiram o Planetário (de 8.000) e a Estátua dourada da Coleção de luxo (de
6.500), e as peças da cobertura encheram o resto. Os outros preços não mudaram. Quem já tinha as duas continua com elas, sem pagar nem receber. Não abre venda cara: na feira, o preço de um móvel comum tem
o teto do nível de quem vende (200 mais 200 por nível), que não olha o catálogo.

## Nível e insígnias

Toda moeda ganha conta para o nível, e nada tira. Cada nível novo dá um prêmio pequeno. As insígnias são de quem conquistou: não se compram, não
se vendem e não passam para outra pessoa.

## A moeda no servidor

```mermaid
flowchart TD
  entra[Entra no online] --> tem{Já tem cofre?}
  tem -- não --> cria[Cria com o que há no aparelho, até 10.000]
  tem -- sim --> junta[Vale o saldo do servidor, mais o que mudou desde a última vez]
  cria --> joga[Joga]
  junta --> joga
  joga -->|a cada poucos segundos, se mudou| manda[Manda só a diferença, com número] --> teto{Cabe no teto do dia?}
  teto -- sim --> soma[Soma ou desconta] --> joga
  teto -- não --> corta[Entra até o teto] --> joga
```

O teto é de 3.000 por dia, e guarda até 10 dias de folga para quem joga sem internet; o dono do jogo não tem teto e não gasta ([`criativo.md`](criativo.md)). O número do acerto impede que ele
valha duas vezes quando a conexão cai. Sem online, a moeda fica só no aparelho.
