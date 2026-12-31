# Como continuar este projeto em outra sessão

Para quem chega sem ter visto nada. Leia nesta ordem: o [`CLAUDE.md`](../CLAUDE.md), o [`README.md`](../README.md), este arquivo, o [`fluxo/`](fluxo/LEIA-ME.md) e as
[`decisoes.md`](decisoes.md). O que falta fazer mora só no documento **Lista de tarefas**
(Google Docs do dono), na parte "Mopalu"; as regras de todos os projetos, no **Padrões da operação**. Os dois têm "(uso exclusivo de IA)" no nome. Sem
acesso ao Drive, dá para trabalhar: peça ao dono a parte "Mopalu" da lista, e diga no fim o que muda nela. A ordem do que falta até a loja
também está lá.

## Como o dono trabalha neste projeto

- O orquestrador é o mesmo dos outros projetos. É ele que escreve na lista e faz o Merge, com a CI verde.
- Só se joga pelo aplicativo de Android (DEC-043). Ele joga no celular e vai pedindo mudanças. O pedido vira um PR, uma versão nova e um APK assinado, que ele instala por cima da anterior.
- O arquivo só vai para ele no fim, com tudo o que pediu, e com o que conferir no aparelho de verdade.
- A arte, os sons e os nomes são originais (DEC-002). A imagem do jogo é o bichinho, não o aparelho físico (DEC-021).
- Detalhe de tela conta: nada quebrado em duas linhas, cortado na borda ou escondido pela barra do sistema, em nenhum dos 8 idiomas.

## Testar

Os comandos, o Postgres de teste e o que cada teste prova estão no [`README.md`](../README.md#testar). O jogo se abre no computador só para os testes, pelo `testes/arquivos.mjs`, em `/#lab`, que expõe
`__mopalu`; o `testes/apoio.mjs` tem os atalhos (`abrir`, `cidade`, `jogo`). `CAPTURAS=pasta` guarda fotos das telas. O bichinho dorme de noite: teste
que o leva à cidade fixa a hora.

## Texto novo

Nasce em português no código. O `verificar.mjs` diz o que falta; ponha no fim dos 8 arquivos de `idiomas/`, na mesma posição, e rode
`node scripts/textos.mjs`. Parte variável vira `{0}`.

O bichinho pode ser fêmea (DEC-037). O que muda com o sexo vai entre colchetes, `[ele|ela]`, em cada idioma em que muda: "Está cansad[o|a].", "[He|She]'s tired.". No código fica o
texto do macho. Prefira a frase que serve para os dois. Se o "ele" não é o bichinho, a conferência pede a posição do texto no `idiomas/ele-e-outro.json`. Texto sobre o bichinho de outra
pessoa passa pelo `MopaluDe(sexo, texto)`. Adjetivo sem pronome a conferência não vê: confira nos 8.

## Entregar uma versão

1. Suba a versão em `package.json`, `package-lock.json` (duas vezes), no `VER` do `jogo/rede.js` e nas duas linhas do `android/gradle.properties`.
2. PR em português, revisor independente, CI verde (`conferir`, `testar` e, se mexeu em `android/`, `montar`), Merge.
3. Monte o APK assinado, como no [`aplicativo.md`](aplicativo.md). O arquivo é um só, para todos. Confira com o `apksigner verify --print-certs` se a impressão da chave
   (SHA-256) começa por `f28f4251`. Com outra chave, o celular recusa a atualização e o dono perderia o jogo salvo.

Na nuvem do Claude, o SDK do Android se instala com o `sdkmanager` (`platforms;android-36`, `build-tools;36.0.0`). Se o Maven Central for
recusado, use um espelho num arquivo de inicialização do Gradle (`-I`), fora do repositório.

## Pedaço novo de mapa

O dono pede sempre. As regras, as medidas e os arquivos estão em [`mapa-novo.md`](mapa-novo.md).

## O servidor no ar

O servidor está no ar desde 29/12/2026, com a cópia do banco ligada e a conta definitiva do dono criada. O endereço nunca entra no repositório. Quem o põe no ar de novo é o orquestrador, pelo
[`dokploy.md`](dokploy.md). Depois de um Deploy, ou num servidor novo:

1. Confira `/saude`, `/privacidade.html` e `/api/estado` (`"online":true`). A raiz responde 404: o jogo não sai do servidor.
2. Teste o online com contas de nomes inventados e **apague essas contas no fim**. Nunca use o nome de jogador do dono: num banco novo, a cobertura fica com a
   primeira conta que entra com ele. No servidor de hoje, nenhuma conta de teste.
3. Confira a cópia diária do banco (DEC-032): `/copia` responde `em dia; volta provada em` e a data, uns 10 minutos depois de ligar (DEC-039). Em Actions, rode à mão a "Cópia do banco em dia": ela fica verde.
   A volta o servidor prova sozinho; à mão, só para pôr uma cópia em uso, pelo [`dokploy.md`](dokploy.md#a-cópia-diária-do-banco).
4. Monte o APK com o endereço ([`aplicativo.md`](aplicativo.md)): é o mesmo para o dono e para todos.
5. Só num banco novo: o dono instala, começa do zero (o furo de reset, atrás do aparelho, apaga tudo; instalar por cima não apaga) e cria a conta definitiva, a primeira da cidade. Ele guarda o código de
   recuperação. Só depois o arquivo e o endereço vão para mais alguém.

## O que se liga à mão no GitHub

O código não leva os ajustes do repositório. Num repositório novo, em **Settings**:

1. **Advanced Security** (ou Code security): ligue Private vulnerability reporting, que o [`SECURITY.md`](../SECURITY.md) usa, Dependabot alerts, Dependabot
   security updates, Secret Protection e Push protection.
2. **Rules › Rulesets:** uma regra para a `main` que exige pull request e a conferência `conferir`, e que barra force push e apagar a `main`. Não exija
   `testar` nem `montar`: eles só rodam quando o PR mexe no que testam, e o PR de documento ficaria preso.
3. **Actions › General:** Workflow permissions em leitura (Read repository contents).
4. **Secrets and variables › Actions:** nenhum é preciso para a CI. O `ENDERECO` é o do servidor, para a "Cópia do banco em dia" ([`dokploy.md`](dokploy.md#o-que-sobra-à-mão)); os da
   assinatura, só se a versão final for montada por ali ([`aplicativo.md`](aplicativo.md#assinar)).

## O que não está no repositório, e por quê

| O quê | Por quê | Onde está |
| --- | --- | --- |
| A chave que assina o aplicativo e a senha dela | O repositório é público | Com o dono, fora do GitHub, no documento "Padrões da operação". A sessão que for montar o APK a pega lá, com o ok dele; o caminho da linha `keystore` do `assinatura.properties` se ajusta à pasta nova |
| A senha do banco | O mesmo | Na aba Environment do serviço, no Dokploy ([`dokploy.md`](dokploy.md)) |
| O endereço do servidor | O mesmo | No Dokploy, na aba Domains do serviço ([`dokploy.md`](dokploy.md)) |
| Os APK e o vídeo prontos | São resultado, e pesados | Saem do código: [`aplicativo.md`](aplicativo.md) e [`../video/`](../video/LEIA-ME.md) |

Os textos dos posts e da loja estão em [`loja/textos.md`](loja/textos.md); as respostas dos formulários da Play Store, em [`loja/formularios.md`](loja/formularios.md).
