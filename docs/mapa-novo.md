# Como fazer um pedaço novo de mapa

O dono vai pedir mapa novo sempre. Estas são as regras, tiradas de uma pesquisa sobre mapas de jogo e de uma medida do nosso, em 28/12/2026
(DEC-031). Os valores de tempo vêm quase todos de jogos em 3D e de relatos de quem faz jogo: são ponto de partida, não lei.

## Antes de desenhar

Pergunte primeiro se não é melhor encher ou renovar um lugar que já existe. Cada pedaço novo espalha as pessoas: com 20 jogadores espalhados pelo mapa
inteiro, a conta dá menos de meia pessoa por tela; com os mesmos 20 na praça, cinco.

## As regras

1. **Serve na praça.** Ao menos uma coisa achada lá é pedida, usada ou mostrada na praça. Sem isso, não sai.
2. **Algo que chame a cada poucos passos.** De qualquer ponto, a coisa mais próxima com que se mexe fica a menos de 15 segundos a pé.
3. **Cara própria.** Chão, cores, plantas, som e música que não são de nenhum outro lugar. Uma foto sem texto diz onde é.
4. **Um marco que se reconhece** e, ao chegar, o nome na tela.
5. **Um morador**, no padrão dos das ilhas: 19 conversas e duas missões. Ele fica fora da conta das insígnias que já existem.
6. **Convite, não seta.** Da entrada se vê um pedaço do que há; o resto fica escondido.
7. **Um atalho de volta** que sai num lugar conhecido, e um marco de viagem.
8. **Uma novidade por dia**, para haver motivo de voltar.
9. **Nada de encher por encher.** Enfeite de chão não barra a passagem.
10. **Acabamento** (DEC-045). Chão novo entra em `cor` e, se tiver borda, em `beira`, no `mapa.js`: é o que arredonda os cantos. O que tem lâmpada entra em `ACESA`, no `mundo.js`. Confira de dia, de noite e no inverno.

## As medidas

| O quê | Valor |
| --- | --- |
| A tela | cerca de 20 por 22 casas |
| O passo | 3,8 casas por segundo; correndo, 6,4; de bicicleta, 8,5 |
| Uma ilha | perto de 40 por 36 casas, com 350 a 460 casas onde se anda |
| Da chegada à primeira coisa | até 12 casas |
| Largura do caminho | 3 casas ou mais |
| Chão com alguma coisa na tela | 92% ou mais |

## Onde mexer

| Arquivo | O quê |
| --- | --- |
| `jogo/terras.js`, `jogo/ilhas_mapa.js` | O chão, as peças e as regiões |
| `jogo/terras_arte.js`, `jogo/ilhas_arte.js` | Os desenhos |
| `jogo/historias.js`, `jogo/ilhas_textos.js`, `jogo/ilhas_falas.js` | Achados, moradores, missões, lendas e conversas |
| `jogo/mundo.js`, `jogo/ilhas.js` | O que cada coisa faz no A, a coleta do dia e os pedidos da praça |
| `jogo/som.js` | A natureza e a música do lugar |
| `jogo/varal.js` | A cor da bandeira da estante nova |
| `jogo/desvios.js` | Os desvios das estradas, que não mudam onde se anda ([`fluxo/desvios.md`](fluxo/desvios.md)) |

Depois: os textos novos nos 8 arquivos de `idiomas/`; as contagens do [`loja/textos.md`](loja/textos.md); `node scripts/cantos.mjs`, que refaz a lista dos lugares do mistério do mês; o fluxograma em [`fluxo/`](fluxo/LEIA-ME.md); e o `testes/mundo.mjs`. Nada
sólido pode cobrir passo de lenda, missão, bilhete, porta ou lugar do mistério, nem isolar um pedaço do mapa.
