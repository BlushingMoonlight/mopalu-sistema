# O aplicativo de Android

O jogo da pasta `jogo/` dentro de um aplicativo próprio, em `android/`: Kotlin puro, sem casca de terceiro. É o único jeito de jogar (DEC-043). O jogo é copiado na
montagem e servido de dentro do aplicativo por um endereço `https` fixo, por isso funciona sem internet e o jogo salvo não muda de
lugar. As permissões são cinco: internet e saber se há rede, só para o online, avisar, reagendar os avisos depois que o celular reinicia e vibrar.

## O que ele busca no servidor

Nenhum arquivo do jogo. Só o online: `/api/...` e a ligação `/online`, que o servidor aceita desta origem e de nenhuma outra página, a pergunta dos avisos (`GET /api/novo`) e a
`/privacidade.html`, que abre no navegador da pessoa e, de lá, só sabe apagar a conta pelo código.

## O que ele faz além do jogo

| O quê | Como |
| --- | --- |
| Jogo salvo | Fica no armazenamento da página do jogo. Ao sair e a cada minuto, vai também para um arquivo do aplicativo, que entra no backup do Android e só volta se o armazenamento da página sumir |
| Avisos | Ao sair, o jogo simula as próximas 48 horas numa cópia e entrega até 3 avisos, com 45 minutos entre um e outro. O Android agenda, cancela ao abrir e não toca das 22h às 8h |
| Avisos da cidade | Com o online ligado e o jogo fechado, uma tarefa do Android pergunta em `GET /api/novo` quantas cartas, pedidos de amizade, vendas e vagas há (`Longe.kt`). O Android escolhe a hora, de 60 em 60 minutos ou mais; até 3 avisos por dia, e nunca das 22h às 8h |
| Sinal de idade | Quando a pergunta da idade aparece, na primeira chegada à cidade, o jogo pede e o aplicativo pergunta à Play Store a faixa de idade (`Idade.kt`, Play Age Signals). A Play pode mostrar a pergunta dela sobre compartilhar. O jogo recebe só um número: 12 (menor de 13), 13 (de 13 a 17), 18 (adulto) ou 0 (sem sinal: não compartilhou, falta verificar a idade na Play, deu erro, passou de 10 segundos sem resposta ou o aplicativo não veio da Play). Faixa que mistura idades vale a mais nova. O `Idade.kt` entrega o número ao jogo e não guarda nem envia nada |
| Botão Voltar | É o B na cidade e o C no aparelho. Sem nada para fechar, avisa e sai no segundo toque |
| Tela | O céu e o morro vão até as bordas; o jogo fica no espaço livre das barras, do recorte da câmera e do teclado. O jogo diz as duas cores do fundo em uso, o aplicativo as guarda para a próxima abertura, e os ícones da barra de cima ficam claros sobre um céu escuro |
| Queda da página | Se o Android matar a página por falta de memória, ela abre de novo do ponto salvo |

A conversa entre os dois lados é o `jogo/aparelho.js`, que nos testes, fora do aplicativo, não faz nada.

## Montar

Precisa do Java 21 e do SDK do Android (a variável `ANDROID_HOME` aponta para ele).

```
cd android
./gradlew testDebugUnitTest lintDebug assembleDebug   # a versão de teste, em app/build/outputs/apk/debug/
./gradlew assembleRelease bundleRelease               # a final: APK para instalar, AAB para a Play
```

O APK final sai em `app/build/outputs/apk/release/app-release.apk`, e o AAB em `app/build/outputs/bundle/release/app-release.aab`.

A versão de teste tem outro id (termina em `.teste`) e convive com a final no mesmo celular. O nome, o id e a versão moram só no
`android/gradle.properties`; a cada entrega, suba os dois números da versão. Mudou o desenho do ícone: `node scripts/icones.mjs`.

## Assinar

A chave **nunca** entra no repositório. Quem perder a chave não consegue mais atualizar o aplicativo instalado: guarde uma cópia fora
do computador. O Gradle procura, nesta ordem:

1. as variáveis de ambiente `MOPALU_KEYSTORE` (o caminho do arquivo), `MOPALU_KEYSTORE_SENHA`, `MOPALU_ALIAS` e, se for outra,
   `MOPALU_CHAVE_SENHA`;
2. o arquivo `android/assinatura.properties`, que o git ignora, com `keystore`, `keystore_senha`, `alias` e `chave_senha`. O caminho da chave parte
   de `android/`, ou é inteiro. Um exemplo inventado, com a linha do endereço, explicada abaixo:

   ```
   keystore=/pasta/fora/do/repositorio/chave.p12
   keystore_senha=troque-aqui
   alias=mopalu
   servidor=https://jogo.example
   ```

No GitHub, a versão assinada sai em Actions › Aplicativo de Android › Run workflow, com os segredos `MOPALU_KEYSTORE_BASE64` (o arquivo da
chave em base64), `MOPALU_KEYSTORE_SENHA` e `MOPALU_ALIAS`. O resultado fica 14 dias em Artifacts, que qualquer
pessoa com conta no GitHub pode baixar: rode só na hora de publicar.

## O endereço do servidor

O online precisa saber onde está o servidor. O endereço não entra no repositório: vai na linha `servidor` do `android/assinatura.properties`
ou na variável `MOPALU_SERVIDOR` (no GitHub, o segredo de mesmo nome), com `https://` e sem barra no fim. Sem ele, o Menu não mostra o Online e o
resto funciona igual. O aplicativo só fala com esse endereço.

## Um aplicativo só

O arquivo é igual para todos, também para o dono. As coisas de dono vêm da conta: em qualquer aparelho, quem entra no online com a conta que o servidor
reconhece como a do dono tem a cobertura e os atalhos ([`fluxo/novidades.md`](fluxo/novidades.md#a-conta-do-dono)).

## Instalar no celular

1. Abra o arquivo `.apk` no próprio celular.
2. Se o Android pedir, permita instalar por aquele aplicativo e volte.
3. Toque em Instalar. Para atualizar, é só abrir o APK novo por cima: o jogo salvo continua.

## A loja

O ícone (512×512) e o banner (1024×500) estão em [`loja/`](loja/). A Play exige hoje o alvo Android 16 (API 36), que é o deste projeto.
