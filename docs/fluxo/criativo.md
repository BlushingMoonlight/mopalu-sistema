# Fluxo: o modo criativo do dono

Só na conta do dono do jogo, o bichinho está sempre bem e a moeda não acaba (DEC-036). É automático: não há menu, chave nem aviso. Para todos os outros nada muda.

## De onde vem

```mermaid
flowchart LR
  entra[Entra no online] --> diz{O servidor: é a conta do dono?}
  diz -- sim --> marca[(Marca e nome do bichinho, junto da chave da conta)] --> cri[Modo criativo, também sem conexão]
  diz -- não --> normal[Jogo normal]
  cri -->|DONO trocada, conta apagada, trocada ou aberta em outro aparelho| normal
```

A marca é a mesma da cobertura ([`novidades.md`](novidades.md#a-conta-do-dono)). O aparelho nunca a manda ao servidor.

## O que muda

| O quê | Na conta do dono |
| --- | --- |
| Fome, alegria, treino, saúde e limpeza | Sempre no máximo, também no tempo com o jogo fechado |
| Banheiro, cárie, doença, chamada, bronca e elogio | Não acontecem, nem com o bebê da família, e o Android não avisa de cuidado. O aviso de que cresceu continua |
| Sono | Não precisa dormir: passeia a qualquer hora |
| Comer e brincar | Funcionam sempre, mesmo de barriga cheia |
| Morte | Não acontece. Idoso, fica até casar, se o dono quiser |
| Crescer, casar e a nova geração | Iguais. A forma sai como a de quem foi cuidado sem nenhum erro |
| Tempo bravo na cidade | Conta como protegido em qualquer lugar: não perde coração nem desmaia |
| Pó, conta de luz e água, bichos e horta | Em dia sozinhos |
| Moeda | Mostra ∞. Nada desconta e nada é recusado por falta de saldo |

O que é contado continua contado para ele: peça rara, vagas de aluguel, bancas, presente por dia, lugar na mochila. Nível e placar somam só o que ele faz.

## A moeda

```mermaid
flowchart TD
  compra[Compra ou paga] --> onde{Quem cobra?}
  onde -->|o aparelho: loja, viagem, conta| marca{Tem a marca?} -- sim --> livre[Leva, e o saldo guardado não muda]
  onde -->|o servidor: feira, pedido, aluguel| conta{A conta é a do dono?} -- sim --> zero[Não desconta; o extrato guarda uma linha com zero]
  marca -- não --> cobra[Cobra como sempre]
  conta -- não --> cobra
  zero --> outro[Quem vendeu ou ajudou recebe o normal, uma vez]
```

O servidor não acredita no aparelho. Quem forjar a marca continua com o saldo do servidor, que cobra tudo o que é entre jogadores e desfaz a marca na entrada. O vendedor recebe com os
mesmos limites de preço, de bancas e de taxa de qualquer venda. O pedido de ajuda que o dono fecha sem ninguém ajudar não devolve nada, porque nada foi
cobrado. A obra começada de graça também não devolve moeda quando a casa é doada. O que ele ganha entra no saldo guardado, que vai no máximo a 99.999 como o de todos.

## O nome e o sexo do bichinho

Com a variável `DONO_BICHO`, o bichinho do dono tem sempre aquele nome e é sempre fêmea, em todas as gerações; no online, casa só com macho, como toda fêmea. O nome fica reservado:

```mermaid
flowchart TD
  quer[Alguém quer o nome reservado] --> quem{É o dono, ou quem está com o nome de jogador dele antes de haver dono?}
  quem -- sim --> dele[Pode usar]
  quem -- não --> outro[Já tem dono: escolhe outro]
  marca[O servidor reconhece o dono] --> acerta[Nome e sexo do bichinho de agora, e do bebê a caminho, são acertados] --> ovo[Daí em diante, nasce fêmea e já com o nome]
```

O jogador e o bichinho têm listas separadas (DEC-019), então a `DONO` e a `DONO_BICHO` podem ser o mesmo nome. A ficha e a lista de amigos mostram então um só. O nome de
jogador não dá para guardar antes: a primeira conta que entra com ele é a do dono.

Idade, forma, casa e casamento em andamento ficam como estão. Se outra conta já usava o nome, o dono fica com ele, e ela escolhe outro na próxima entrada. Sem a
`DONO` ou sem a `DONO_BICHO`, não há nome fixo, sexo fixo nem reserva.

## Perder a marca

O jogo volta ao normal dali em diante: os medidores começam cheios, e o saldo é o que o servidor tem guardado, sem dívida. O que ele comprou fica. O bichinho
continua com o nome, a não ser que ele seja de outro dono: aí o jogo pede um novo.
