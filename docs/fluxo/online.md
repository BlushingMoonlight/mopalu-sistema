# Fluxo: o online

Outros jogadores na cidade, que é uma só para todos. O online é sempre ligado (DEC-040): quem chega à cidade com internet já está nele, e não há botão de entrar nem de
sair. Fora ficam só quem está sem internet e quem tem menos de 13 anos. O sinal verde "Online", ao lado da hora, diz que ele está dentro.

## Chegar

```mermaid
flowchart TD
  toca[Toca em Cidade] --> tem{O servidor responde?}
  tem -- não --> so[Joga sozinho, sem aviso de erro] -->|tenta de novo sozinho, também no meio do passeio| tem
  tem -- sim --> sabe{Já disse a idade?}
  sabe -- não --> idade[Uma tela só: o que os outros veem, e a idade. Nada vem marcado, e não fecha sem resposta]
  idade -->|Regras e privacidade| regras[Abre a página do servidor, no navegador] --> idade
  idade -->|18 ou mais| conta
  idade -->|13 a 17| aviso[Aviso: sem contato, e onde o responsável libera] --> conta
  idade -->|menos de 13| fora[Joga sozinho; a pergunta não volta]
  idade -->|a loja diz uma faixa menor| menor[Vale a menor]
  sabe -- 13 ou mais --> conta[Conta automática: chave no aparelho] --> nomes{Os dois nomes estão livres?}
  sabe -- menos de 13 --> fora
  nomes -- não --> outro[A tela do nome] --> nomes
  outro -->|Agora não| espera
  nomes -- sim, ficam reservados --> vaga{Há lugar entre os 200?}
  vaga -- não --> fila[Joga sozinho e tenta de novo sozinho] --> vaga
  vaga -- sim --> praca[A cidade]
  praca -->|voltar ao aparelho| sai[Sai da cidade e manda a cópia do jogo] --> toca
  praca -->|a conexão cai| so
  praca -->|a conta abriu em outro aparelho, ou foi apagada| espera[Joga sozinho até a próxima ida à cidade]
  espera --> toca
```

São duas escolhas na primeira vez (Cidade e a idade, que se marca com a seta e confirma no A) e uma nas outras; antes eram seis e uma. A pergunta vem antes das boas-vindas e de qualquer outra tela, e vale também para o recém-nascido. Se o servidor
só responder no meio do passeio, ela espera ele parar na rua, sem menu aberto. A Casa, embaixo da tela, volta ao aparelho sem responder; na próxima chegada ela está lá. Quem jogava antes da
versão 1.3.3 e já tinha dito a idade entra direto, mesmo que tivesse saído do online.

## O que segura o online

Nenhum destes tenta de novo em laço. O motivo fica no jogo salvo e aparece no Menu › Online.

| O que houve | O que acontece | Como volta |
| --- | --- | --- |
| A conta abriu em outro aparelho | O primeiro sai e não disputa | Menu › Online › "Jogar online aqui", ou a próxima ida à cidade. Aí é o outro que sai |
| O nome tem dono e a pessoa desistiu de escolher | Joga sozinho | Menu › Online › "Escolher outro nome", ou a próxima ida |
| A conta foi apagada | Nenhuma nasce enquanto ele fica na cidade | Na próxima ida nasce outra, vazia |
| Usou um código e não escolheu o bichinho | Joga sozinho, e a cópia guardada fica como está | A escolha aparece sozinha a cada chegada, e em Menu › Online › "Escolher". Só escolher liga o online. A conta que este aparelho tinha antes continua guardada. Se nunca gerou código, solta os nomes, para o bichinho daqui ficar com o dele; se gerou, ou se é a do dono do jogo, mantém, e a tela do nome pede outro |
| Acabou o tempo do responsável | Sai do online até amanhã | Sozinho, no outro dia |
| Menos de 13 anos | Joga sozinho | Área do responsável › "Trocar a idade" |

O código de recuperação não aumenta a idade: ao trazer o bichinho guardado, vale a menor faixa entre a deste aparelho, a do jogo guardado e a da loja. Se a menor é a daqui, fica também o responsável daqui.

O passeio que ele faz sozinho (Opções › "Sair sozinho") não toma a conta do outro aparelho (o servidor recusa, e ele tenta de novo mais tarde), não cria outra depois de apagar e não abre a pergunta: isso espera a pessoa pegar as setas.

## Com outra pessoa

```mermaid
flowchart LR
  perto[Perto de alguém, A] --> perfil[A ficha dela]
  lista[Menu › Online › Quem passou por aqui] --> perfil
  perfil --> oi[Cumprimentar e frases prontas]
  perfil --> amizade[Pedir amizade] -->|a outra aceita| amigo[Amigos]
  amigo --> visita[Tocar a campainha] -->|o dono abre| casa[Os dois na casa dele]
  amigo --> carta[Carta, com presente da mochila] --> guardada[(Espera quem está fora)]
  amigo --> casar[Pedido de casamento] -->|a outra aceita| festa[Cada um tem a festa e o bebê no seu aparelho]
  amigo --> doar[Doar a Casa da rua] -->|a outra aceita| mora[Ela se muda, com os móveis]
  doar -->|não, ou 14 dias| devolve[A casa volta]
  amigo --> chama[Chamar para cá] -->|Tô indo!| junto[Os dois no mesmo lugar]
  amigo --> onde[Onde ele está?] --> lugar[Diz onde ele está; na rua, leva até lá]
  amigo --> escreve[Escrever para ele] -->|só se os dois têm 18 anos ou mais| fala[Uma frase livre, que só ele lê]
  perfil --> bloqueia[Bloquear ou denunciar] --> some[Um some para o outro]
```

Pedido que não passa (amizade, campainha, casamento, revisão ou denúncia em excesso) sempre tem resposta na tela. A denúncia tem um limite só dela (DEC-049).

"Quem passou por aqui" guarda as últimas 20 pessoas que ele viu de perto, por 10 minutos, menos os amigos, que já têm a lista deles. Abre a ficha de sempre: dá para bloquear ou denunciar quem já saiu, e pedir amizade a quem ainda está na cidade.
Não diz por onde a pessoa anda nem quando volta. Fica só na memória do aplicativo e some ao fechar; o servidor não sabe da lista.

Na praça cheia, o nome do amigo e o de quem está mais perto aparecem sempre; os outros, só quando cabem sem cobrir ninguém.

## Com menos de 18 anos

```mermaid
flowchart TD
  menor[De 13 a 17: passeia, sem contato] --> area[Área do responsável]
  area --> senha{A senha dele}
  senha -->|primeira vez: cria| painel[Painel]
  senha -->|certa| painel
  senha -->|esqueceu| zera[O contato desliga e a área fecha por 24 horas] --> area
  painel --> contato[Liga ou desliga o contato]
  painel --> tempo[Limite por dia: 30 min, 1 h, 2 h ou nenhum] -->|acabou| so[Sai do online até amanhã]
  painel --> hoje[Vê quanto tempo de online ele teve hoje]
  painel --> idade[Troca a idade]
```

Sem contato, ele vê a cidade e os outros o veem passar, mas não manda nem recebe frase, carinha, pedido de amizade, carta, visita, convite ou casa, e não
se inscreve no tema da semana. A feira e a fila do aluguel, que são só de coisas do jogo, continuam. Quem confere é o servidor. As cartas que
chegaram antes esperam. Escrever com as próprias palavras nunca abre antes dos 18.

### O que a lei pede e como o jogo atende

Leitura de 27/12/2026 da Lei 15.211/2025 (ECA Digital), do Decreto 12.880/2026 e da Lei 14.852/2024, art. 16. Não é parecer jurídico.

| A lei | No jogo |
| --- | --- |
| Interação limitada por padrão, até o responsável consentir (art. 21) | O contato nasce desligado até os 17 anos |
| Receber o sinal de idade da loja (art. 14) | O aplicativo pergunta à Play e vale a faixa que protege mais. Fora da Play não há sinal |
| Supervisão: tempo de uso, contato, saber que está ativa (arts. 17 e 18) | Área do responsável; o Menu › Online mostra ao jogador se o contato está ligado |
| Caixa de recompensa paga proibida (art. 20) | Não há compra nenhuma, nem com dinheiro nem com moeda, de item sorteado |
| Denúncia, retorno a quem denunciou e revisão (Lei 14.852, art. 16, I a III) | Os três existem |
| Regras claras em português (art. 16, V e VIII) | `/privacidade.html`, no idioma da pessoa |
| Números das denúncias em público (art. 16, IV) | Quem cuida publica a cada semestre; a consulta pronta está em [`cuidar-da-cidade.md`](../cuidar-da-cidade.md) |

O ponto fraco: a idade e o responsável são declarados, sem documento, e o dia do limite é o do relógio do celular. É uma escolha (DEC-030): guardar documento de menor seria um risco maior que o do jogo.

## O que passa e o que fica

| O quê | Quem vê | O servidor guarda |
| --- | --- | --- |
| Nome do jogador; nome, sexo, forma e roupa do bichinho | Quem está na cidade e os amigos | A última versão |
| A porta dele no prédio, com o nome do jogador | Todos na cidade, mesmo com ele fora | Até ele se mudar ou ficar 60 dias sem entrar ([`predio.md`](predio.md)) |
| Onde ele está | Quem está perto, na rua, no saguão, no corredor ou no terraço; os amigos podem perguntar | Não |
| Frases e carinhas; palavras escritas só entre amigos com 18 anos ou mais | Quem está perto ou na casa; a escrita, só o amigo | As últimas 20 falas, só na memória do servidor, até 10 minutos depois de a pessoa sair; no banco, só as de quem é denunciado |
| A casa por dentro | Quem o dono deixa entrar | Só a casa doada, até ela ser aceita |
| Cartas | Quem recebe | Até 30 dias depois de lida |
| O país, se a pessoa contou, os enfeites da porta e o bicho que passeia junto | Quem está perto, os amigos e quem passa pela porta | A última versão |
| O nível e a insígnia escolhida | Quem está perto, os amigos e, a insígnia, na porta | A última versão |
| As moedas ([`economia.md`](economia.md)) | Ninguém | O saldo, e por 60 dias o que o servidor pagou ou cobrou |
| Bancas, pedidos, peças raras, pontos do mês, votos e a casa do tema ([`feira.md`](feira.md)) | Todos no online | Até fechar; negócio feito, 60 dias; pontos e votos, 3 meses; casa do tema, 4 semanas |
| A casa alugada, com quem ele divide, e a fila de espera ([`ilhas.md`](ilhas.md)) | Quem está de férias e onde: todos no online; com quem divide: os da casa; a fila: só quantos esperam | O aluguel, até 60 dias depois do fim; a fila, até a vez passar |
| As cavadas do mistério do mês e as lendas resolvidas ([`novidades.md`](novidades.md)) | O nome de quem achou primeiro: todos no online | As cavadas, 2 meses; quem achou, 13 meses; as lendas, com a conta |
| Se a pessoa aceitou escrever, com 18 anos ou mais | Ninguém | Até ela mudar |
| A faixa de idade, a senha embaralhada do responsável e o tempo de hoje | Ninguém | Só dentro da cópia do jogo |
| O pedido de revisão de quem foi calado | Quem cuida | 180 dias |
| Amigos e bloqueios | Os dois | Até desfazer |
| A cópia do jogo | Ninguém | A última, para o código de recuperação |
| A cópia diária do banco | Ninguém | 9 dias, dentro do servidor ([`../dokploy.md`](../dokploy.md)) |
| O número da conta apagada | Ninguém | 30 dias, para ela não voltar com uma cópia do banco |

## Limites

20 cartas por dia, 3 para a mesma pessoa e um presente por amigo; uma casa doada por semana; 100 amigos; 3 visitas ao mesmo tempo. Quem abre a
conta em outro aparelho sai do primeiro. Uma rede cria até 20 contas por hora e 60 por dia; a cópia do jogo tem até 200 mil letras, e poucas sobem ao mesmo
tempo: a que não couber vai na próxima vez. O nome não leva telefone nem nome de aplicativo de conversa, e quem confere é também o servidor. Conta parada há 18 meses é apagada.

## Minha conta

Quem está calado acha aqui o Pedir revisão, uma vez por dia. Ver o código de recuperação (cada código novo cancela o anterior), usar um código para trazer o bichinho guardado e apagar a conta. Apagar
também funciona em `/privacidade.html`, só com o código.
