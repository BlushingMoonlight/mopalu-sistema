# Decisões

Toda decisão local do Mopalu, da mais nova para a mais antiga. O próximo número entra **no topo**; decisão que muda outra marca a
antiga como "substituída por DEC-NNN". Em assunto transversal, o ADR dos "Padrões da operação" vence a DEC.

Próximo número livre: **DEC-055**.

## DEC-054 — Quem passou por aqui fica 10 minutos na lista, e só no aplicativo

02/01/2027, decisão do dono. Quem saía ou se afastava levava junto a chance de bloquear, denunciar ou pedir amizade. Agora o Menu › Online tem a lista das últimas 20 pessoas vistas de perto, por 10 minutos, o mesmo tempo em que o
servidor ainda tem as últimas falas (DEC-050). A lista mora só na memória do aplicativo e some ao fechar; nada novo é guardado nem mandado. Na praça cheia os nomes se cobriam: agora o do amigo e o de quem está mais perto aparecem
sempre, e os outros só quando cabem. E a página ganhou a cor comum antes de cada cor que muda com o claro e o escuro, para o celular com o navegador antigo não ficar em branco e preto.

## DEC-053 — O começo vai direto ao ovo

02/01/2027, decisão do dono. Antes do ovo havia data, hora e aniversário, e o ovo ficava parado 1 minuto. Agora a data e a hora são as do celular, o aniversário é pedido depois que ele cresce, com "Agora não", e o primeiro ovo
responde ao toque e nasce em 15 segundos. Na primeira fome a tigela pisca, a dica diz o caminho, e o B espera em vez de abrir o relógio. Até ele ter casa, o morador só mostra o sinal do pedido que já dá para entregar. Quem já
jogava não passa por nada disto: o aniversário dele fica como está, e agora dá para mudar em Folha › Nomes. Campos novos no jogo salvo, todos opcionais: `ovo`, `ens` e `bdP`. Aniversário não escolhido é `[0, 0]`.

## DEC-052 — A hora de dormir é de quem joga, e começa em 23h

02/01/2027, decisão do dono. Ele dormia entre 20h e 22h15, conforme a fase, e dormindo não sai de casa: quem só tem a noite para jogar encontrava a cidade fechada. Agora há três horas: Cedo (a tabela de antes), Normal (23h, a de
todos, também de quem já jogava) e Tarde (1h da manhã). Quem dorme mais tarde acorda mais tarde na mesma medida, mas nunca depois das 10h no Normal nem do meio-dia no Tarde, para a manhã não se perder. Como o celular não avisa
das 22h às 8h, a luz esquecida de quem dorme às 22h ou depois apaga sozinha em uma hora e não conta como descuido; antes das 22h vale a regra de sempre. Pelo mesmo motivo, o chamado que
vence das 22h às 8h some sem contar descuido; a fome, a tristeza e a doença continuam, e ele chama de novo. Campo novo no jogo salvo: `dorme`, com 1 de padrão. O servidor não muda.

## DEC-051 — Muitas contas novas não valem por muita gente

01/01/2027. Criar conta não pede nada, e continua assim. Por isso o que é contado no mundo todo passa a olhar a idade da conta e a rede: a sorte das peças raras e o peso do voto pedem 3 dias de conta, como já
era com as lendas; as contas de uma rede dividem 120 tentativas de sorte por dia; e o gasto aos poucos da primeira semana vale também para o pedido de ajuda. Uma rede cria até 60 contas por dia, a cópia
do jogo tem até 200 mil letras (a de quem joga muito fica longe disso) e só algumas sobem ao mesmo tempo. O nome com telefone ou aplicativo de conversa é recusado também na chegada. É tudo no servidor:
quem está no aplicativo de hoje não precisa atualizar. Da rede, só fica um resumo na memória, como nos outros limites.

## DEC-050 — As últimas falas ficam até 10 minutos na memória, e a Política diz todos os prazos

31/12/2026, decisão do dono. Quando a pessoa sai do online, as últimas 20 falas dela ficam só na memória do servidor por até 10 minutos, para uma denúncia feita logo depois chegar com elas. Não vão para o banco sem denúncia, somem
se o servidor reinicia e somem na hora se a conta é apagada. A página de privacidade passa a dizer isso e os prazos que faltavam: a feira, a casa de férias, os pontos do mês, os votos, o mistério e a casa doada. O prazo da casa inscrita no tema foi
acertado para o que o servidor já fazia: quatro semanas depois de o tema acabar.

## DEC-049 — A denúncia tem o limite dela, e todo pedido recusado tem resposta

31/12/2026. A denúncia gastava o mesmo limite dos pedidos de amizade, visita e casamento. Quem tinha acabado de pedir várias coisas, ou denunciava a quarta pessoa em seguida, apertava o botão e nada acontecia: nem denúncia, nem
bloqueio, nem aviso. Agora ela tem um limite só dela, de 12 seguidas e mais uma a cada 6 segundos, e, passando disso, o jogo avisa. O pedido de amizade, a campainha, o pedido de casamento e a revisão também respondem quando não
passam; antes a tela dizia "Pedido enviado." e o pedido não tinha ido. E quem religa antes de a ligação velha cair leva junto as últimas falas e quem viu, para a denúncia não chegar vazia. Para calar alguém, cada conta pesa uma vez. Os textos são os que o jogo já tinha, então vale também
para quem está no aplicativo antigo. Nada novo é guardado.

## DEC-048 — O paredão da montanha barra

31/12/2026. Os paredões da montanha eram só desenho, e ele andava por cima da pedra fora da escada. Agora barram, e de um degrau ao outro só se passa pela escada. Nada deixou de ser alcançável: os 2.009 quadros da montanha fora da pedra são os mesmos, e o `testes/jogo.mjs`
guarda esse número. O jogo salvo não guarda a posição dele na cidade, e, se algo o puser em cima da pedra, ele sai andando. Quem está na 1.4.0 ainda anda por cima dela; o servidor não confere o chão, e quem está na 1.5.0 vê esse amigo num quadro livre ao lado, até ele descer.
O contrário não acontece: o aplicativo novo só fica onde o antigo também pode ficar.

## DEC-047 — Os desvios do leste mudam o que se vê, não onde se anda

31/12/2026. Pedido do dono: nas estradas do leste só se andava reto, e olhar para o lado tem que valer a pena. Entraram seis desvios de até 12 passos, cada um com uma pista na beira da estrada e uma surpresa pequena no fim
([`fluxo/desvios.md`](fluxo/desvios.md)). Nada de moeda, item novo, missão nem tela: a surpresa é boa de rever, e só duas rendem, uma vez por dia: um coração nos sinos e um achado, dos que já existem, no toco oco.
A escolha que vale para os próximos: o aplicativo se instala à mão, então versões diferentes jogam juntas por um bom tempo. Por isso a peça sólida só entra onde já havia algo sólido, e o resto se atravessa. O mapa fica igual ao da 1.4.0 onde importa, ninguém
aparece dentro de uma parede, e o servidor não muda. O preço é não poder abrir passagem nova num desvio; passagem nova é pedaço de mapa, com as regras do [`mapa-novo.md`](mapa-novo.md).

## DEC-046 — Uma festa por mês, do dia 1 ao dia 5, e uma lembrança de cada uma

30/12/2026. Pedido do dono: uma festa por mês num lugar que a cidade já tem. São doze, todas do mundo do jogo, sem data, marca nem religião de ninguém ([`fluxo/festas.md`](fluxo/festas.md)). As escolhas: a janela é a
mesma para todas, no começo do mês, que quase não encosta nas festas do mundo; cada uma é uma barraca, um morador que recebe e cinco coisas para tocar ou pegar, sem tempo contado; e a lembrança é um móvel, pelo mesmo caminho
das coleções. Quem perde não perde nada, porque ela volta todo ano. No ano seguinte, quem já tem a lembrança ganha 60 moedas. Tudo é do aparelho: o servidor, o banco e a página de privacidade não mudam. Mexer no relógio só adianta o
que o tempo traria e não paga duas vezes. O jogo salvo ganha um campo, o `fm`, com valor padrão.

## DEC-045 — O acabamento do mapa: dois chãos se encontram em curva, e nada fica em cima de nada

30/12/2026. Pedido do dono: um ajuste fino em tudo, para o olho mais apurado achar certinho. Mesma cara, mesmas regras e mesmos lugares. O que passa a valer para todo pedaço de mapa: o canto entre dois chãos é uma curva de
degraus, feita uma vez pelo `mapa.js` (`cantos`), com a borda que o quadro já tem; a borda do mapa e a passagem para outra terra não são margem; o deque é uma peça só; árvore e enfeite sólido não nascem na frente do que
se vem ver, nem atrás do toldo de uma banca; o que tem lâmpada acende de noite também na costa e nas ilhas (`ACESA`, no `mundo.js`); no inverno neva nos telhados do leste, e nas ilhas do sul só na Gelada. Redondo e
girado saem em ponto inteiro (`disco` e `girado`), nunca com borda macia. Nas salas, tudo o que está no chão tem sombra, o aviso fica no alto da parede, a seta na beirada diz que há mais para aquele lado, e a loja, às 21 h, fecha só o que é dela.
Saíram do lugar, por estarem em cima de outra coisa: três postes, três placas, um banco, uma moita, um varal, a abertura da cerca do trigal, que não estava na trilha, e a ponte coberta, que estava ao lado do rio. Nenhum lugar deixou de ser alcançado.

## DEC-044 — O acabamento do aparelho e dos menus: um jeito só, e a frase quebra entre as frases

30/12/2026. Pedido do dono: um ajuste fino em tudo, para o olho mais apurado achar certinho. Mesma cara, mesmas regras e mesmos preços; muda o acabamento. O que passa a valer:
a dica embaixo do aparelho quebra entre uma frase e outra, nunca no meio de "A + C"; o que liga e desliga é sempre a chavinha; toda linha que abre algo tem a seta; botão e campo têm um canto só; o nome comprido
vai em duas linhas ou diminui a letra, nunca é espremido; o preço da vitrine tem a faixa dele e não cobre o desenho; e o pedido de texto que não cabe no campo aparece inteiro em cima dele.
Os ícones apagados do visor ficam um pouco mais visíveis, para se saber que existem. As ondas e o botão Cidade passam a ser o mesmo caminho: vão, ou dizem por que não, juntos.
No Android, as barras do sistema seguem o fundo escolhido, o ícone do aviso cabe inteiro no quadro e o aviso comprido abre inteiro. A referência foi a orientação do Android para tela de borda a borda (09/12/2026) e
o alvo de toque de 48 pontos da ajuda de acessibilidade do Google (consultada em 30/12/2026). O jogo salvo não muda.

## DEC-043 — Só se joga pelo aplicativo

30/12/2026. Pedido do dono: ninguém joga sem baixar. O servidor deixa de entregar o jogo: ficam o online, a `/saude`, a `/copia` e a `/privacidade.html` com o que ela carrega, porque a loja pede a página e quem
apagou o aplicativo precisa dela para apagar a conta. A raiz e todo o resto respondem 404, sem página de aviso. A imagem do servidor leva só esses arquivos. Saem o manifesto, os ícones do navegador
e o que o jogo fazia para achar o servidor sem o aplicativo.
Sai também o modo de dois aparelhos com a mesma página aberta, com a cópia fora do aparelho que só ele usava. No aplicativo ele nunca existiu: no ícone das ondas, GAME, PRESENT e VISIT esperavam 45 segundos e sempre
falhavam. Agora o ícone leva direto à cidade, onde os outros jogadores estão. O jogo salvo não perde nada: os amigos, a poção e o presente embrulhado continuam nele, e o presente se desembrulha no caderno.
O online só aceita página do endereço de dentro do aplicativo; a de privacidade só pode apagar a conta. Isso fecha a porta do navegador, não a de um programa feito para imitar o aplicativo: contra ele valem as conferências de sempre (`regras.mjs`).
O aplicativo já leva o jogo inteiro e nunca buscou arquivo dele no servidor: a versão 1.3.3 segue igual, sem instalar de novo. Os testes abrem o jogo por um servidor de arquivos deles, em `testes/`.
**A consequência:** quem não tem Android não joga. E quem jogava no navegador só leva o bichinho para o aplicativo com o código de recuperação que já tenha guardado. Muda a DEC-001 e a DEC-006 no que dizem de o servidor entregar o jogo.

## DEC-042 — Toda casa com porta tem uma sala, e a coisa está dentro dela

30/12/2026. Pedido do dono, para o lançamento: chegar à Casa dos bichos ou a uma loja abria um menu na porta, e ele quer entrar e fazer lá dentro. São 34 portas e 23 desenhos de sala, na praça, na orla, na praia, na montanha, no leste
e nas ilhas ([`fluxo/salas.md`](fluxo/salas.md)). As escolhas: a ação é da coisa (o bicho, a prateleira, a máquina), e o balcão guarda a lista inteira para quem tem pressa; os bichos estão soltos e vivos; as
salas usam os mesmos móveis, paredes e luz das casas; e o que é ao ar livre continua como era. Preço, economia, salvamento e servidor não mudam. O jogo aberto lá dentro devolve à sala, não à rua. Os outros jogadores não aparecem nas
salas, como nas casas: mostrar quem está dentro pediria mudança no servidor e fica para uma decisão à parte.

## DEC-041 — A cobertura jovem, tudo dela à venda, cortina em toda janela e preço de desejo

30/12/2026. Pedido do dono: o apartamento dele luxuoso, mais jovem e mais cheio, com neon e coisas de skate; tudo o que está nele à venda para qualquer um; cortina que sempre abre e fecha; e os preços conferidos.
A direção é uma só: base escura de pedra, nogueira e latão, a cidade à noite no vidro, e poucos acentos vivos. Entraram 32 peças na categoria Estilo cobertura, todas desenhadas para o jogo, sem marca nem personagem de
ninguém (DEC-002). A palavra do neon é "Oba". De noite a cobertura fica à meia-luz, e o neon ilumina na cor dele.
A decoração nova é a de fábrica: quem nunca mexeu num cômodo passa para ela sozinho, e quem mexeu fica com o que fez, com as peças novas nos guardados. O menu "Decoração de fábrica" não faz peça nascer, para não
virar fonte de móvel para vender. A cortina mora no cômodo, não na peça: por isso toda janela tem, a casa doada leva, e a cor é que se compra. A luz dos móveis passou a acender também na sacada, em toda casa.
Nos preços faltavam os itens de desejo, que levam de 1 a 2 meses para quem joga pouco; a conta e a tabela estão no [`fluxo/economia.md`](fluxo/economia.md#os-preços-em-dias-de-jogo).
O servidor confere só a forma da casa, não a lista de móveis: mudou só para deixar passar a cortina fechada. O aplicativo antigo deixa de mostrar a peça que não conhece, e a visita segue normal.

## DEC-040 — O online é sempre ligado

30/12/2026. Pedido do dono, que testou e se perdeu no Menu: o jogador entra direto no online e não escolhe; a única forma de não estar é ficar sem internet. Saem "Entrar no online" e "Sair do
online". Muda a DEC-010 só nisso. A idade continua perguntada, uma vez, numa tela que não fecha sem resposta, porque a lei não deixa presumir nem pular, e as proteções da DEC-030 são a única
exceção: menos de 13 fica fora, de 13 a 17 entra sem contato, e o limite de tempo do responsável vale. Quem tinha saído do online volta na próxima chegada. O que segura a conexão (a conta em
outro aparelho, o nome sem escolha, a conta apagada) espera a próxima ida à cidade ou um toque, para dois aparelhos não se derrubarem e a conta apagada não renascer na mesma hora. Depois do código de
recuperação, o online espera a escolha entre os dois bichinhos, que aparece a cada chegada, e o jogo guardado nunca aumenta a idade. O jogo
que volta do backup do Android também entra, com uma conta nova: a guardada fica como está, e o código a traz. O sinal "Online" ao lado da hora diz que ele está dentro
([`fluxo/online.md`](fluxo/online.md)).

## DEC-039 — O servidor prova sozinho que a cópia do banco volta

29/12/2026. A volta da cópia (DEC-032) só tinha sido provada em teste, e no servidor de verdade não há quem abra o terminal. O serviço passa a provar: põe a última cópia num banco
temporário, `mopalu_prova_` e números, no mesmo Postgres, compara as linhas de **todas** as tabelas com as contadas no mesmo instante da cópia, e apaga. A primeira prova sai cinco minutos depois de ligar; as
outras, de madrugada, a cada 30 dias ou quando muda a versão do banco ou a migração. A falha derruba o `/copia`, e o aviso é o do `copia.yml`. Como o `/copia` é público, ele diz só a data e o tipo da falha; o detalhe fica no log. Três cópias sem nenhuma prova terminada também derrubam o `/copia`. Falta de espaço conta como falha, porque sem
isso ninguém saberia. A prova que cai duas vezes seguidas para até o outro dia, para não derrubar o servidor a cada partida. O usuário do banco no `docker-compose.yml` já pode criar banco, então não há
permissão nem variável nova. A prova não diz que o jogo liga em cima do que voltou: isso continua com o `testes/copia.mjs`.

## DEC-038 — Node 24, com a imagem em versão fixa

29/12/2026. O Node 22 perde o suporte em 30/04/2027. O servidor e as Actions passam ao Node 24, e a imagem do `Dockerfile` leva a versão inteira do Node e do Alpine, em vez de
`22-alpine`, que mudava sozinha a cada montagem. Em troca, a correção de segurança também não entra sozinha: sobe por PR. O `pg_dump` continua o 18, como o banco (DEC-032).

## DEC-037 — O bichinho é "ele" ou "ela", nos 8 idiomas

29/12/2026. Pedido do dono: os textos seguem o sexo do bichinho, para todo mundo. A variante mora no próprio texto, entre colchetes, `[macho|fêmea]`, em cada idioma
que muda, e os 8 arquivos continuam na mesma posição; quem escolhe é só o `lingua.js`. O texto sobre o bichinho de outra pessoa segue o sexo do dela, e o diário guarda o de quem viveu
aquilo. No inglês e no alemão, que diziam "it" e "es", o bichinho passa a ser he ou she, er ou sie. Ovo e sexo desconhecido usam o texto do macho, como antes. Quem joga é
tratado sem gênero. Ficam como estão os nomes de insígnia, os moradores e o que fala do bebê, porque não são o bichinho.

## DEC-036 — O dono joga no modo criativo, e o bichinho dele tem nome e sexo fixos

29/12/2026. Pedido do dono: na conta dele tudo fica no máximo e a moeda não acaba, enquanto os outros jogam normal. Vale pela marca da DEC-035, sem menu
([`fluxo/criativo.md`](fluxo/criativo.md)). As escolhas: ele não precisa dormir, porque energia no máximo é não ter sono; o destino conta como cuidado perfeito; e ele não morre.
No jogo, a velhice só leva por erro de cuidado, então o idoso fica até ele querer casá-lo, que é como a geração passa. A moeda é infinita só para gastar: quem não desconta é o
servidor, pela conta, e o saldo de verdade fica guardado para o dia em que a marca sair. Quem recebe dele recebe o normal, com os limites de todos, e não
há caminho novo para dar moeda. A `DONO_BICHO` dá o nome, que fica reservado, e o sexo, sempre fêmea; vazia, nada é fixo. Muda a DEC-019 só nisto: esse nome é do dono mesmo que outra conta o tenha pego antes.
Os dois nomes podem ser iguais. O nome da conta e o nome verdadeiro do dono não aparecem no jogo, na loja nem neste repositório, fora o bloco de padrões do `CLAUDE.md`.

## DEC-035 — Um aplicativo só, e as coisas de dono vêm da conta

29/12/2026. Pedido do dono: não importa em qual aparelho ele entre, com a conta de dono ele tem as coisas de dono, e o arquivo é o mesmo para todos. Quem diz é
o servidor, a cada entrada, pela variável `DONO`; o aparelho guarda a resposta junto da chave da conta, para valer sem conexão, e a perde com a conta. A marca só abre a
cobertura e os atalhos no próprio aparelho, e o servidor nunca a recebe. Substitui a parte da DEC-029 que criava o aplicativo do dono.

## DEC-034 — No Dokploy, tudo sai do `docker-compose.yml`

29/12/2026. O jogo, o banco e os volumes ficam num arquivo do repositório, e o orquestrador os cria pelo conector do Dokploy, sem o dono clicar: pelo
conector, volume só existe pelo Compose. O banco fica numa rede só dele e do jogo, sem porta aberta nem saída para a internet. A senha e o nome do dono ficam só no
Dokploy. A saúde do contêiner é o `/saude`, e não o `/api/estado`, para o banco parado não tirar do ar o jogo de quem joga sozinho. O Merge não publica
sozinho: o orquestrador manda o Deploy. Muda a DEC-005 no jeito de montar; os limites do jogo são os mesmos.

## DEC-033 — O repositório se chama `mopalu-sistema`

29/12/2026. Pedido do dono: o mesmo padrão de nome dos outros projetos dele. O repositório nasceu de novo com esse nome, num commit só, e o antigo, que tinha o
nome provisório do jogo, sai. Continua um só, com o jogo, o servidor e o aplicativo (DEC-001). Nada do que já está no aparelho de quem joga muda: as
chaves do jogo salvo, o id e a assinatura do aplicativo são os mesmos. No Dokploy os nomes são os do jogo, `mopalu` e `mopalu-`, não o do repositório.

## DEC-032 — A cópia diária do banco fica no servidor, por 9 dias

28/12/2026. O próprio servidor do jogo roda o `pg_dump` uma vez por dia e guarda num volume à parte. A cópia nativa do Dokploy ficou de fora porque só grava num
destino S3, que pediria conta nova; e o repositório é público, então nada do banco passa pelo GitHub. São 9 dias, e não 14, mesmo com a cópia falhando, porque a cópia da máquina na
Hostinger pode durar uns 20: a soma cabe nos 30 dias da `/privacidade.html`. Quem apaga a conta fica anotado, só pelo número e por 30 dias, e a lista vale em
todo banco que o servidor abrir; se não der para anotar, a conta não é apagada e a pessoa vê que não deu. O banco e o `pg_dump` são os dois da versão 18,
porque a volta entre versões diferentes falha. A falha chega por e-mail pelo GitHub Actions, que o dono já recebe. A volta vai sempre para um banco novo, sem tocar no atual, e o `testes/copia.mjs` a
prova em todo PR que mexe no jogo ou no servidor ([`dokploy.md`](dokploy.md#a-cópia-diária-do-banco)).

## DEC-031 — Juntar gente vale mais que mapa novo

28/12/2026. Plano aprovado pelo dono, depois de medir o mapa e comparar com o que faz um mapa dar certo. O mapa já é denso; o que faltava era as
pessoas se encontrarem. Por isso nada cresceu: o evento da praça ganhou um quarto horário, às 19h UTC, bom para a noite da Europa, os mesmos lugares para todos e
uma meta que a turma soma, com prêmio igual para quem ajudou ([`fluxo/evento.md`](fluxo/evento.md)); a praça ganhou um marco; os moradores dela pedem
mais coisas do leste; e os vazios do leste ganharam o que ver. São só quatro horários por dia porque mais espalharia as pessoas de novo. O celular
não avisa do evento: os avisos são dele, não da cidade. Regra para todo pedaço novo de mapa: ao menos uma coisa achada lá tem de servir na praça.

## DEC-030 — Até os 17 anos, o contato nasce desligado

27/12/2026. A idade é perguntada, e não só avisada. Menos de 13 não entra no online; de 13 a 17 passeia sem contato até um responsável liberar, com
senha, na Área do responsável, onde também se limita o tempo. O motivo é o art. 21 do ECA Digital, que manda limitar a interação por padrão até o consentimento
dos pais: o aviso da DEC-010 não bastava. O sinal de idade da Play soma, e vale a faixa que protege mais. Tudo é declarado: não pedimos documento, porque
guardar documento de menor seria um risco maior que o do jogo. O que a lei pede e onde está fica no [`fluxo/online.md`](fluxo/online.md).

## DEC-029 — Tudo à vista: a lista do que fazer e o aplicativo do dono

26/12/2026. Pedido do dono, que não achava no jogo o que já estava pronto. O Menu ganhou "O que fazer", que leva a cada coisa, e existe um aplicativo só do dono,
que abre a cobertura e os atalhos sem depender do servidor; a marca vem da montagem, e o servidor a ignora. Na mesma versão saíram as obras,
a coleção da estação, as salas da chave, o mistério do mês, quem divide o aluguel se vendo lá dentro e os avisos da cidade com o jogo fechado.
Estes são o Android perguntando ao servidor do jogo, de hora em hora: nenhum serviço de terceiro entra. Muda a DEC-027 no que ela diz do aviso de
fora: o convite continua só com o jogo aberto, porque de hora em hora chegaria tarde. A parte do aplicativo do dono foi substituída pela DEC-035.

## DEC-028 — Um mar ao sul, com barca de graça, e casas de aluguel contadas

25/12/2026. Planos aprovados pelo dono. O mundo ganha uma faixa de mar com o Porto do Mundo, seis ilhas e uma ilhota; o Porto do Mundo saiu junto com as
ilhas, e não antes, porque a barca é a mesma. O porto mistura construções de muitos lugares, sem copiar nenhuma de verdade nem dizer que um país é assim.
A barca não custa nada. A casa de aluguel é o gasto grande do jogo: quatro de cada tipo, no mínimo dez dias, fila justa e divisão com amigos em que
ou todos pagam ou ninguém paga. No fim fica a lembrança, nunca uma vantagem que outro não possa ter. Os moradores das ilhas têm 19 conversas cada.

## DEC-027 — Feira pelo servidor, peça rara numerada e escrever só com 18 anos

25/12/2026. Planos aprovados pelo dono. Não há troca direta: tudo passa por uma banca, com 10% que saem da economia e preço máximo por nível. A peça
rara nasce de um sorteio no servidor, tem número e o nome de quem achou, e pode ser vendida; as insígnias não. Os campeonatos são cinco e recomeçam
no dia 1º. A conversa escrita só existe entre dois amigos com 18 anos ou mais, pela palavra deles, com filtro, bloqueio e denúncia; vem ligada
e se desliga com `CHAT_LIVRE=nao`. Substitui a DEC-009. O convite só chega com o jogo aberto, porque aviso de fora exigiria um serviço de terceiro.

## DEC-026 — Bichos sem castigo, país por escolha e festas do mundo inteiro

25/12/2026. Planos aprovados pelo dono. O bicho é companhia: pede comida e carinho uma vez por dia e, sem ninguém, descansa no hotelzinho. O país é
opcional, sem cidade, e pode ser escondido. As festas são as que quase todo mundo conhece, mais uma por país, contada por um morador, sem religião
como regra nem data que só um lugar entenda sem explicação.

## DEC-025 — Vontade de voltar, sem armadilha, e a moeda guardada no servidor

25/12/2026. Planos aprovados pelo dono. As metas são de hoje, da semana e de meses, e faltar nunca tira nada nem zera sequência; não há prêmio por
tempo de tela. A moeda é uma só e se chama moeda. Quem joga online tem o saldo no servidor, com teto do que entra por dia; o dono do jogo não tem
teto. Quem já jogava antes dela recomeça com até 500 moedas, fica com tudo o que comprou e ganha a insígnia de Fundador. O segredo do volume segue dando
moedas, por escolha do dono. Moeda nunca se troca por dinheiro.

## DEC-024 — Uma lista de amigos só, e cada morador com 40 conversas

25/12/2026. Pedido do dono. Moradores e jogadores ficam na mesma lista, igual na cidade e no aparelho; quem o aparelho encontrou de perto aparece
nela. Cada um dos 36 moradores tem 40 falas em `jogo/falas.js`, com a condição em que cabem (hora, clima, estação, roupa, amizade); nenhuma volta
antes de a lista acabar, e as histórias em capítulos vão na ordem. A volta depois de dias fora é recebida com carinho, nunca com cobrança.

## DEC-023 — Som por lugar, cuidados num toque e volta por teletransporte

25/12/2026. Pedido do dono. Cada lugar tem natureza e música próprias, geradas por código, com três volumes. O Select abre os cuidados, e a ficha
fica dentro deles (muda a DEC-016); um coração no canto da tela diz como ele está. A volta para casa se chama teletransporte quântico, com efeito de
um segundo. Cada bairro tem a sua arquitetura e o seu piso, desenhados aqui: sobrados na rua, linhas curvas na orla, pedra na vila.

## DEC-022 — Uma cidade só e um prédio só, com a cobertura do dono

24/12/2026. Pedido do dono: os 200 jogadores no mesmo mundo e no mesmo prédio. Substitui a DEC-007. São 28 andares de 8 portas, com 202 para
jogadores; lotou, nasce outro andar embaixo da cobertura. A porta é uma por conta, no banco, com o nome do jogador à vista de todos. Quem fica 60 dias
sem entrar solta a porta e não perde mais nada. A cobertura é um duplex só do dono, sem preço nem sorteio: é da primeira conta que entra com o nome
da variável `DONO`, e fica com ela mesmo que troque de nome. O elevador particular vai ao terraço, que é dele e de uso de todos: ele abre e fecha.
Para 200 pessoas caberem no celular, cada aparelho recebe só quem está perto, até 40. A Casa da rua continua sendo de cada um: cada jogador vê a sua.
O fluxo: [`fluxo/predio.md`](fluxo/predio.md).

## DEC-021 — O ícone é o rosto do bichinho

23/12/2026. Pedido do dono: sem o aparelho físico, que dava cara de jogo barato. O desenho é um só, em `scripts/icones.mjs`, e vira SVG, PNG,
o vetor do Android e o banner da loja.

## DEC-020 — O tempo bravo pode fazer mal, com aviso

23/12/2026. Pedido do dono. Muda a DEC-003 num ponto: na cidade só o tempo bravo pune, e sempre depois de um aviso com tempo de achar um teto e
de uma seta até ele. Quem fica ao relento perde corações; sem nenhum, desmaia e acorda doente. Nunca morre na hora, e o desmaio não entra na
conta das doenças da fase.

## DEC-019 — O nome do jogador e o do bichinho têm um dono só

23/12/2026. Pedido do dono. De 3 a 10 letras sem acento e números; cada tipo tem a sua lista, então um jogador e um bichinho podem ter o mesmo
nome. A reserva é da conta, no banco, ao entrar no online: antes disso não há conta de quem o nome possa ser. Trocar de nome, a geração
nova e apagar a conta soltam o antigo. Nome curto ou com ponto, de antes desta regra, continua valendo se estiver livre.

## DEC-018 — O mundo cresce para o leste

23/12/2026. Pedido do dono: um mapa muito maior, com coisas para juntar, enigmas, mistérios, missões e lendas. O mapa antigo não muda de lugar;
o novo começa onde a rua acaba, e o chão é desenhado em pedaços. A distância se resolve com os marcos e o balão. Quem abre caminho é
ferramenta ganha em missão, nunca comprada. Nenhuma missão tem prazo e nada do que se coleta estraga.

## DEC-017 — O catálogo de móveis é uma tabela, e tudo se vê antes de comprar

23/12/2026. Pedido do dono, depois de jogar. São oito linhas de móveis e peças avulsas, cada uma em várias cores: a peça é uma linha da tabela em
`jogo/moveis.js` e cada cor é um móvel com o próprio id, que não muda mais, porque o jogo salvo e as visitas dependem dele. Toda loja mostra a
coisa desenhada; o móvel ainda pode ser experimentado em casa, e nada é cobrado se a pessoa desistir. A peça que liga ou regula a luz guarda o
estado no jogo salvo. O lanche das máquinas é um por dia, para não virar fonte de comida sem fim.

## DEC-016 — O menu fica numa folha, e a cidade tem Select e Start

Mudada pela DEC-023: o Select abre os cuidados, e a ficha fica dentro deles.

23/12/2026. Pedido do dono. A tela do aparelho mostra só ele, o botão Cidade e o do menu; idioma, som, pausa, ajuda e o fundo ficam na folha. Na
cidade, o Start abre o menu e o Select abre a ficha dele, onde ele estiver, menos no meio de um jogo. Falar e Frases são um botão só. O fundo
da tela se compra com os pontos do jogo, os mesmos do resto; nenhum custa dinheiro.

## DEC-015 — O nome é Mopalu

23/12/2026. Escolha do dono. O nome provisório de antes lembrava uma doença em vários idiomas e já existia em outro aplicativo. A triagem nas
lojas e na web não achou nada igual; a busca em base de marcas fica com o dono, antes de divulgar. Vale para o jogo, o aplicativo (id
`io.github.blushingmoonlight.mopalu`) e o Dokploy; o nome do repositório é o da DEC-033.

## DEC-014 — O jogo salvo tem uma cópia no aplicativo

23/12/2026. Ela entra no backup do Android, na conta de quem joga, e só volta se o armazenamento da página sumir. Vai
sem a chave da conta do online e volta com o online desligado, para um jogo velho não apagar o mais novo do servidor (desde a DEC-040, volta com uma conta nova, pelo mesmo motivo). Completa a DEC-004. A
`/privacidade.html` conta isso.

## DEC-013 — Os avisos são do próprio celular

23/12/2026. O jogo prevê e o Android agenda, sem servidor nem serviço de terceiro. No máximo 3 por saída, nada das 22h às 8h, e só para quem
disser que quer. Sem alarme exato, para não pedir mais uma permissão: um aviso pode atrasar até cerca de uma hora.

## DEC-012 — O aplicativo de Android é próprio

23/12/2026. Kotlin com WebView, sem casca de terceiro. O jogo vai dentro e é servido por um endereço `https` fixo, que não pode mudar, porque o
jogo salvo depende dele. A internet é só para o online, e só com o servidor do jogo; o endereço entra na montagem, fora do repositório. O id
fica definitivo na primeira publicação na Play.

## DEC-011 — Opinião, falhas e números sem dizer de quem

23/12/2026. "Mandar opinião", o aviso de falha e a contagem de uso vão ao servidor sem conta, sem endereço de rede e sem nenhum número que
ligue um ao outro. A contagem é só um total por dia. Dá para desligar em Opções. O endereço de rede é usado só na memória, contra abuso.

## DEC-010 — O online é uma escolha, a partir dos 13 anos

> Completada pela DEC-030: a idade é perguntada e, até os 17, o contato nasce desligado. O "é uma escolha" foi substituído pela DEC-040: o online é sempre ligado.

23/12/2026. Ninguém entra no online sem tocar em "Entrar no online" e dizer que tem 13 anos ou mais. O jogo sozinho continua inteiro e sem
servidor. Quem tem menos de 18 é avisado de pedir a um
responsável. Motivo: as regras da Play Store para jogo com contato entre pessoas e o ECA Digital (Lei 15.211/2025), que pede interação
limitada por padrão em jogo que criança pode acessar. Regras e privacidade ficam em
`/privacidade.html`, nos 8 idiomas, com o pedido de apagar a conta sem precisar do jogo.

## DEC-009 — O teclado livre nasce desligado

> Substituída pela DEC-027: só entre amigos com 18 anos ou mais, e nunca na rua.

23/12/2026. Entre jogadores, a conversa é por 24 frases prontas e 6 carinhas, traduzidas em cada aparelho. O teclado livre, na praça e só
entre amigos, está pronto e testado, e só liga com `CHAT_LIVRE=sim` no servidor. O filtro barra palavrão, contato e link, e vale no
servidor, não no aparelho. Bloquear e denunciar funcionam desde o começo; três denúncias em um dia calam a conta por
24 horas, e só pesa a de quem esteve com ela, tem conta há mais de um dia e está em outra rede, para ninguém calar os outros com contas falsas. Ligar o teclado é decisão do dono.

## DEC-008 — Na praça só vale o que os dois aceitam

23/12/2026. Visita, casamento e casa doada precisam de amizade e do sim de quem recebe. A casa doada fica guardada no servidor até o sim; sem
resposta em 14 dias, ou com um não, ela volta. Cada um casa no próprio aparelho e tem o próprio bebê. Só a Casa da rua se doa, uma por
semana. O jogo salvo é do aparelho: o servidor não tenta impedir quem muda o próprio jogo, só confere a forma do que vai para os outros.

## DEC-007 — Praças de até 24, com os amigos juntos (substituída por DEC-022)

23/12/2026. O servidor põe a pessoa na praça onde há mais amigos; sem amigo, na mais cheia que ainda tem lugar. Para amigo, a praça estica até
30. As praças vivem só na memória: reiniciar o servidor não perde nada, e os aparelhos voltam sozinhos.

## DEC-006 — O servidor online: Node, WebSocket e Postgres, no mesmo contêiner

> Mudada pela DEC-043: o servidor não entrega mais o jogo.

23/12/2026. O mesmo servidor entrega o jogo e cuida do online, com duas dependências (`ws` e `pg`), de versão fixa. Sem `DATABASE_URL`, o jogo
funciona e o online some do Menu. As migrações de `servidor/sql` rodam sozinhas ao ligar. Um contêiner só: com 300 jogadores simulados ele
usou 2% de um processador e 150 MB. Dividir em dois é assunto para muito mais gente do que isso.

## DEC-005 — O lugar e o limite de máquina no Dokploy

> Mudada pela DEC-034: tudo sai do `docker-compose.yml`, e o Deploy é do orquestrador.

23/12/2026. Projeto próprio no Dokploy, montado pelo `Dockerfile` a cada Merge na `main`, no endereço automático com HTTPS (ADR 0011).
Limite de 256 MB de memória e meio processador, para o jogo nunca tirar máquina de outro projeto. O passo a passo:
[`dokploy.md`](dokploy.md).

## DEC-004 — O jogo salvo fica no aparelho, e o banco é só da parte online

23/12/2026. O jogo salvo é do aparelho. O online usa um Postgres próprio, dentro do projeto do jogo no Dokploy e sem porta pública: aqui não
há n8n para dividir o banco (ADR 0012). A conta é automática, com uma chave no aparelho e um código de recuperação, sem e-mail e sem senha; o
banco guarda só o resumo dos dois. Quem está online manda uma cópia do jogo a cada 5 minutos, para o código trazer o bichinho de volta.

## DEC-003 — O que o jogo é

Decisões do dono, de dezembro de 2026, reunidas aqui:

- só setas, A e B na cidade; intuitivo, sem manual;
- sem batalha e sem castigo na cidade: a horta não murcha, os pedidos esperam (o tempo bravo é a exceção, DEC-020);
- a casa passa para a geração seguinte;
- um mistério leve, sem susto;
- português e mais 7 idiomas;
- primeiro uma versão de teste em APK, depois a Play Store.

## DEC-002 — Obra original

23/12/2026. Ordem do dono: nada de clone. Nome, desenho, som e texto são feitos para este jogo; o gênero, o dos bichinhos
virtuais, é conhecido. Nada daqui cita marca de terceiro; o `scripts/verificar.mjs` barra os nomes da lista dele.

## DEC-001 — Um repositório só, com o jogo e o servidor

> Mudada pela DEC-043: o servidor não entrega mais o jogo. O repositório continua um só.

23/12/2026. O padrão separa `{saas}-website` e `{saas}-sistema`. Aqui os dois ficam juntos, no `-sistema`: o mesmo servidor entrega o jogo e vai cuidar da
parte online, os dois mudam no mesmo PR, e não há n8n nem site à parte. Sem licença: todos os direitos reservados.
