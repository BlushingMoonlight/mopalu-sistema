# Pôr no ar pelo Dokploy

Quem põe no ar é o orquestrador, pelo conector do Dokploy (v0.32.1), a partir do [`docker-compose.yml`](../docker-compose.yml) da raiz. O dono não precisa clicar em
nada até a parte [O que sobra à mão](#o-que-sobra-à-mão). O endereço gerado e a senha do banco não vão para nenhum arquivo daqui.

| No Compose | O que é |
| --- | --- |
| `mopalu-jogo` | O servidor do online e a página de privacidade, montados do `Dockerfile`; o jogo não vai nele (DEC-043): 256 MB no máximo, 64 MB reservados e meio processador. Sem porta aberta no servidor |
| `mopalu-banco` | O `postgres:18`, que só o jogo alcança: 512 MB no máximo, 128 MB reservados. A cópia diária só vale com essa versão |
| volume `mopalu-dados` | Os dados do banco |
| volume `mopalu-copias` | A cópia diária do banco, em `/copias` |

O Dokploy põe o nome interno do serviço na frente dos volumes: apagar o serviço e criar outro começa com um banco vazio.

## O que o orquestrador faz

1. Confere se já existe um projeto `mopalu`. Se não existe, cria.
2. Dentro dele, cria um serviço do tipo **Compose** (Docker Compose, não Stack), com o nome `mopalu`, e a origem **Git**: o endereço público
   `https://github.com/BlushingMoonlight/mopalu-sistema.git`, a branch `main` e o Compose Path `./docker-compose.yml`. No conector, o caminho vai sem o
   `./` do começo: `docker-compose.yml`.
3. Em **Environment**, põe as variáveis do [`.env.exemplo`](../.env.exemplo). `BANCO_SENHA` é uma senha nova, comprida, só com letras e números. `DONO` é o nome de
   jogador do dono no Mopalu, que dá a ele a cobertura do prédio e o [modo criativo](fluxo/criativo.md): pergunte a ele. `DONO_BICHO` é o nome do bichinho
   dele, de 3 a 10 letras e números, que fica reservado; vazia, não há nome fixo.
4. Gera o domínio e o cria no serviço `mopalu-jogo`, porta `3000`, com **HTTPS** e certificado **Let's Encrypt**. O domínio só vale depois de um Deploy.
5. Manda o **Deploy** e acompanha até o fim. O banco se monta sozinho na primeira vez, e o jogo espera por ele.
6. Confere: `/saude` responde `ok`; `/privacidade.html` abre; a raiz responde `Não encontrado`, que é o certo, porque só se joga pelo aplicativo; `/api/estado` mostra `"online":true`; `/copia` mostra `em dia; volta ainda não provada` e, uns 10 minutos depois, `em dia; volta provada em` e a data.

**A cada Merge que mexe no servidor, na página de privacidade e no que ela carrega (`textos.js`, `lingua.js` e as letras), no `Dockerfile` ou no `docker-compose.yml`,** o orquestrador manda outro Deploy: com a origem Git pública, o GitHub não avisa o
Dokploy sozinho. A `BANCO_SENHA` só vale na primeira vez que o banco liga: mudar depois, só ali, desliga o online.

A conversa escrita só existe entre amigos com 18 anos ou mais; para desligar, a variável é `CHAT_LIVRE=nao` (DEC-027).

## O que sobra à mão

Para o dono, uma vez só:

1. No GitHub, em **Settings › Secrets and variables › Actions**, toque em **New repository secret**: nome `ENDERECO` e, no valor, o endereço do servidor.
   É o que faz chegar um e-mail se a cópia do banco falhar.
2. Espere o aplicativo final, feito com o endereço (veja [`aplicativo.md`](aplicativo.md)). Nele, com o mesmo nome de jogador da variável `DONO`, entre
   na cidade, onde o online liga sozinho depois da idade, **antes de passar o endereço a alguém**: a cobertura fica com a primeira conta que entra com o nome. Aparece "A cobertura é sua!", os atalhos de dono abrem, as moedas viram ∞ e o bichinho fica com o nome da `DONO_BICHO`, qualquer que fosse o dele. Guarde o código em Minha conta: com ele, outro aparelho entra na mesma conta, com tudo de dono.

### Quem entra primeiro com o nome da `DONO` vira o dono

E o dono tem a cobertura e moeda sem fim. Por isso, uma destas duas ordens:

1. **O dono entra antes de todos.** O Deploy já vai com `DONO` e `DONO_BICHO`, e o endereço só é passado a alguém depois de aparecer "A cobertura é sua!".
2. **O nome é reservado antes.** O primeiro Deploy vai com a `DONO` vazia. O dono entra no online com o nome de jogador dele, que fica reservado para a conta. Só então o orquestrador
   preenche `DONO` e `DONO_BICHO`, faz outro Deploy, e o dono entra de novo. Quem tentar o nome no meio não entra. Serve quando o endereço já é conhecido.

Na dúvida se alguém passou na frente, a consulta está em [`cuidar-da-cidade.md`](cuidar-da-cidade.md#a-conta-do-dono).

## A cópia diária do banco

O próprio servidor do jogo faz uma cópia por dia, na primeira hora do dia (horário de Brasília), e guarda as dos últimos 9 dias no volume `mopalu-copias`,
separado do banco. Ela nunca sai do servidor. A que faltou é feita assim que ele liga, e a que falhou, de novo em uma hora. Todo dia, às 9h23, o
GitHub pergunta em `/copia` se há cópia boa e nova e se a volta dela deu certo; se não, ou se o servidor está fora do ar, a rotina "Cópia do banco em dia" falha e o GitHub manda o e-mail de falha.
A cópia protege do defeito e do dedo errado. Se a máquina inteira se perder, vale a cópia do servidor na Hostinger.
O GitHub desliga essa pergunta diária quando o repositório passa 60 dias sem mudança nenhuma, e a cópia continua sem ninguém conferir. Para religar: **Actions › Cópia do banco em dia › Enable workflow**.

**A prova da volta (DEC-039).** O servidor confere sozinho se a cópia serve: põe a mais nova num banco temporário, `mopalu_prova_` e números, compara as linhas de todas as
tabelas com as da hora da cópia e apaga o temporário. O banco do jogo não é tocado.

- **Quando:** cinco minutos depois de ligar, se nenhuma prova deu certo ainda; depois, entre 3h e 6h (Brasília), a cada 30 dias ou quando muda a versão do banco ou a migração. A que falhou tenta de novo a
  cada dia e a cada Deploy. Com mais de 20 pessoas na cidade, espera.
- **Espaço:** precisa de duas vezes o tamanho do banco mais 1 GB livres. Ele mede o disco do volume `mopalu-copias`, que é o mesmo do banco enquanto os dois volumes estiverem nesta máquina.
- **Queda no meio:** o temporário que sobrou sai quando o servidor liga. Depois de duas quedas seguidas, a prova para até o outro dia.

**Para voltar uma cópia.** Tudo o que se jogou no online depois dela se perde: contas novas, moedas, cartas, negócios. O banco de agora não é apagado nem mexido:

1. No serviço `mopalu`, abra o **Terminal** do contêiner `mopalu-jogo` (`/bin/sh`) e veja as cópias que existem:

   ```
   node servidor/copia.mjs
   ```

2. Ponha a mais nova num banco à parte; para outra, escreva a data dela no fim, como `2026-12-31`:

   ```
   node servidor/copia.mjs voltar
   ```

   Ele diz quantas contas voltaram e o nome do banco novo, `mopalu_volta_` e números. Quem apagou a conta não volta, nem se apagar
   enquanto você faz estes passos: o servidor confere a lista dos apagados toda vez que liga e de hora em hora.
3. Em **Environment**, escreva esse nome na `BANCO_NOME`. Salve e toque em **Deploy**.
4. Confira `/api/estado` e o jogo, no aplicativo. Deu errado? Deixe a `BANCO_NOME` como estava (vazia, na primeira vez) e faça o Deploy. O que se jogou no banco que voltou fica nele.
5. Deu certo: no **Terminal** do contêiner `mopalu-banco`, apague o antigo, para não sobrar dado de jogador fora do prazo (troque `mopalu` depois de `DATABASE` se o antigo tiver outro nome):

   ```
   psql -U mopalu -d postgres -c 'DROP DATABASE mopalu'
   ```

**Se a volta for da máquina inteira, pela cópia da Hostinger:** a lista dos apagados volta velha junto, e quem apagou a conta depois daquele dia reaparece.

1. Antes, se o servidor ainda abre, no **Terminal** do `mopalu-jogo`, guarde o que aparecer (são só números de conta e datas):

   ```
   cat /copias/apagadas.txt
   ```

2. Depois da volta, no mesmo lugar, cole o que guardou no lugar de `COLE AQUI`, com as aspas, e faça o **Deploy**: essas contas saem ao ligar.

   ```
   echo 'COLE AQUI' >> /copias/apagadas.txt
   ```

3. Não deu para guardar a lista? Avise, onde o jogo foi divulgado, o dia para o qual ele voltou: quem apagou a conta depois disso precisa apagar de novo, em `/privacidade.html`, com o código de recuperação.

## Se algo der errado

- **Chegou o e-mail "Cópia do banco em dia" com falha:** abra o endereço com `/copia` no fim. `em dia` quer dizer que já passou. `sem cópia nova`: os **Logs** do jogo
  dizem o motivo; os mais comuns são o volume em `/copias` ter saído do `docker-compose.yml` e o banco não ser o `postgres:18`.
  `a volta da cópia falhou em` traz a data e o tipo da falha, e os **Logs** do jogo dizem o detalhe; "falta espaço" se resolve liberando disco, e "a cópia não abriu" quer dizer cópia estragada: a de amanhã é conferida de novo.
  `a volta da cópia nunca chega a ser provada`: há três cópias e nenhuma prova terminou; o motivo comum é ter sempre mais de 20 pessoas na hora dela. Reinicie o jogo numa hora vazia.
- **O Deploy falhou:** a aba **Deployments** mostra o motivo.
- **`/saude` responde, mas `/api/estado` mostra `"online":false`:** a `BANCO_SENHA` ou a `BANCO_NOME` mudou, ou o banco está parado; os **Logs** do jogo dizem qual.
  Ele tenta de novo sozinho.
- **A cobertura não apareceu:** o `DONO` está diferente do seu nome de jogador (Folha › Nomes mostra qual é). Corrija, salve e faça o Deploy.
- **`/saude` dá erro 404 ou 502** (na raiz, o 404 é o normal): o domínio não está no serviço `mopalu-jogo` com a porta `3000`, ou faltou o Deploy depois de criá-lo.
- **A versão nova veio com defeito:** o conserto é reverter o PR no GitHub, fazer o Merge e mandar outro Deploy.
