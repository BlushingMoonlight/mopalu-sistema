# Fluxo: as festas do mês

Doze festas do Mopalu, uma por mês, sempre do dia 1 ao dia 5, num lugar que a cidade já tem (DEC-046). O código é o `festas.js`. As festas do mundo, de
datas de verdade, continuam no `datas.js`.

## Do aviso à lembrança

```mermaid
flowchart TD
  dia{Dia 1 a 5, no relógio do aparelho?} -- não --> nada[A cidade de sempre]
  dia -- sim --> monta[A barraca e as cinco coisas aparecem, e o morador da festa fica ao lado dela, de dia e de noite]
  sabe[Menu, A festa do mês; o mural; quem recebe na praça; Festas do mundo] --> ir[Ir até lá: ele vai andando, ou as setas levam]
  monta --> ir
  ir --> fala[A no morador ou na barraca: o que fazer e quantas faltam]
  ir --> faz{A coisa se toca ou se pega?}
  faz -->|toca| a[Setas até perto e A] --> guarda[(Feita: fica acesa até a festa acabar)]
  faz -->|pega| passa[Passar por cima, só com as setas] --> guarda
  guarda -->|menos de cinco| ir
  guarda -->|as cinco| tem{Ele tem a lembrança desta festa?}
  tem -- não --> lemb[Ganha o móvel, que vai para os guardados] --> ano[Volta no ano que vem]
  tem -- sim --> paga[60 moedas, uma vez por ano] --> ano
  ir -->|acabou o dia 5| nada
```

O B fecha qualquer janela. Nada tem tempo contado, nada se perde e nada se compra: quem não foi, ou parou no meio, tem a mesma festa no ano seguinte.

## As doze

| Mês | Festa | Onde | Quem recebe | O que se faz, cinco vezes | A lembrança |
| --- | --- | --- | --- | --- | --- |
| Janeiro | dos Sininhos | Montanha, ao lado dos sinos | Pema | A: tocar o sino | Sininhos da montanha |
| Fevereiro | dos Castelos | Praia, perto do castelo | Kai | A: pôr a bandeira | Castelo na bandeja |
| Março | dos Vasinhos | Praça, no jardim do sul | Lulu | A: dizer oi ao vaso | Regador florido |
| Abril | das Poças | Rua das casas | Nana | Pular na poça | Porta guarda-chuvas |
| Maio | do Panelão | Praça, perto da fonte | Gigi | Pegar o legume | Caldeirão da turma |
| Junho | das Luzes do Lago | Lago da praça | Momo | A: acender | Lanterna do lago |
| Julho | dos Cata-ventos | Montanha, perto do mirante | Inti | A: soltar o cata-vento | Cata-vento de sala |
| Agosto | dos Barquinhos | Píer da praia | Mara | A: pôr a vela | Barquinho de papel |
| Setembro | das Notas | Praça, em frente ao palco | Lola | Pegar a nota | Palquinho de notas |
| Outubro | dos Cestos Cheios | Praça, entre a mesa do sábado e a horta | Zuzu | A: encher o cesto | Cesta da colheita |
| Novembro | das Histórias | Praça, perto da árvore da turma | Bia | A: abrir o livro | Livrão de histórias |
| Dezembro | dos Desejos | Praça, em volta da fonte | Nico | A: amarrar a fita | Pote de desejos |

Nenhuma fala da estação, porque o mês é o mesmo nos dois lados do mundo e a estação não é.

Os nomes são do jogo, nos 8 idiomas: nenhum é o de uma festa que existe de verdade.

## O que o botão A faz

1. **O que está na frente dele vem primeiro:** a coisa da festa, já feita ou não, a barraca e quem recebe.
2. Se há outra coisa da cidade na frente (banco, fonte, árvore, placa, bicicleta), um amigo por perto, ou ele está a cavalo, a festa não responde pelo lado.
3. Do lado, responde quem recebe e, depois, a coisa que ainda falta fazer. A que já foi feita só responde de frente.

O "Ir até lá" para num quadro ao lado de quem recebe, nunca atrás de um telhado, e ele termina virado para o morador: o A já abre a conversa.

## O que lê e o que grava

| Lê | Grava, em `fm`, no jogo salvo |
| --- | --- |
| O dia do aparelho; os móveis que ele tem | `k`, a festa em curso; `a`, o que já fez nela; `g`, o último ano em que cada uma ficou pronta |

A lembrança entra nos móveis (`fur`), como as da estação e as das festas do mundo, e não se vende. Nada disso vai pela rede nem ao servidor: cada um faz a sua, e quem está
ao lado no online vê a cidade do aparelho dele.

**O relógio:** adiantar mostra a festa do outro mês, com a mesma lembrança que o tempo traria. Voltar deixa brincar de novo, sem pagar: as 60 moedas só vêm num ano maior que o
último pago. O teto de moedas por dia do servidor continua valendo.

## O que muda em volta, enquanto dura

- A barraca fica longe da mesa do evento de sábado, que continua à vista e ao alcance.
- A barraca e o que se toca são sólidos, e nenhum fecha passagem. Acabou a festa, o chão volta.
- O morador da festa conta como acordado. Se ele sai para passear junto, volta depois.
- Os achados do dia, a coleção da estação e os do evento não nascem nos lugares das festas, o ano inteiro.
- No mural, a festa ocupa a linha de quem dançou na fonte ontem.

## Para acrescentar ou trocar uma

Uma linha na lista `FM`: o morador, os lugares, a fala, o que o A faz, o som, as cores, o desenho da coisa (`O`) e o móvel (`moveis.js`). Depois, os textos nos 8 idiomas. O teste
das doze festas (`testes/jogo.mjs`) confere que dá para chegar a cada coisa, e o do botão A, que nada fica atrás de um telhado nem em cima da mesa.
