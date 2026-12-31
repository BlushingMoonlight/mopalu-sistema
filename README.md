# mopalu-sistema

O Mopalu: um bichinho virtual em pixel art que mora num aparelho 3D e sai para passear numa cidade com praça, praia e
montanha. É um aplicativo de Android, em 8 idiomas, e só se joga nele: no navegador, não (DEC-043). Aqui moram o jogo, o aplicativo e o servidor
do online, num repositório só (DEC-001 e DEC-033).

Chegou agora para continuar o projeto? Leia este arquivo e depois o [`docs/continuar.md`](docs/continuar.md).

## Como funciona

- **O aparelho:** três botões, dez ícones, seis jogos e o ciclo de vida completo, do ovo à geração seguinte.
- **A cidade:** setas, A e B. Casa própria, moradores, cuidados, jogos, pesca, horta, praia, montanha, as terras do leste e as ilhas do mar do sul, com missões, lendas e enigmas.
- **O jogo salvo** fica no próprio aparelho. Sozinho, todos na cidade são moradores do próprio jogo.
- **Online**, sempre ligado para quem tem internet e 13 anos ou mais: até 200 jogadores na mesma cidade e no mesmo prédio, amigos, frases prontas, visitas, cartas, casamento e a casa doada. Sem e-mail e
  sem senha: a conta é uma chave no aparelho, com um código de recuperação.
- **O servidor** cuida do online quando tem banco (`DATABASE_URL`), responde `ok` em `/saude` e entrega uma página só, a `/privacidade.html`. O jogo não sai dele: a raiz e o resto respondem 404.
- **O aplicativo de Android** traz o jogo inteiro dentro, funciona sem internet e avisa quando ele precisa de você.
- **Nada de fora:** o three.js e as letras vão junto com o jogo; a política de segurança da página barra qualquer outro endereço.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `jogo/` | A página (`index.html`) e os arquivos do jogo, sem etapa de montagem. A lista está em [Dentro de `jogo/`](#dentro-de-jogo) |
| `jogo/fontes/`, `jogo/vendor/` | As letras (licença OFL, junto) e o three.js r160 (licença MIT, junto) |
| `idiomas/` | Os textos: `pt.json` é a lista; os outros 7 seguem a mesma ordem. `[ele\|ela]` é o que muda com o sexo do bichinho. O `jogo/textos.js` sai deles, pelo `scripts/textos.mjs` |
| `servidor/` | O servidor. A lista está em [Dentro de `servidor/`](#dentro-de-servidor) |
| `android/` | O aplicativo: a tela, a cópia do jogo salvo, os avisos e o sinal de idade ([`docs/aplicativo.md`](docs/aplicativo.md)) |
| `scripts/` | O que confere e o que monta arquivos ([Scripts](#scripts)) |
| `testes/` | Os testes ([Testar](#testar)) |
| `video/` | O que filma o vídeo de divulgação a partir do próprio jogo ([`video/LEIA-ME.md`](video/LEIA-ME.md)). Não entra no jogo, no servidor nem no aplicativo |
| `docs/` | Os documentos ([Documentos](#documentos)) |
| `.github/` | As Actions, o Dependabot e o modelo de pull request |

Na raiz ficam só o que as ferramentas procuram ali: `docker-compose.yml` e `.env.exemplo` (o servidor, o banco e a
cópia no Dokploy, e as variáveis que ele pede), `Dockerfile` e `.dockerignore` (a imagem do servidor), `package.json` e
`package-lock.json`, `.gitignore`, `CLAUDE.md` (as regras de quem trabalha aqui com o Claude), `SECURITY.md` e este arquivo.

### Dentro de `jogo/`

`game.js` é o aparelho e o ciclo de vida; `art.js` e `d3.js`, os desenhos e o aparelho 3D; `praca.js` e
`praca2.js`, a cidade; `mapa.js`, o mapa; `predio.js`, `casa.js`, `lar.js` e `terraco.js`, o prédio e a casa; `cuidar.js`, os cuidados;
`vida.js`, o crescer, o casar e a despedida; `jogos.js`, os seis jogos; `praia.js` e `montanha.js`, as duas áreas; `terras.js`, `mundo.js`, `historias.js` e `enigmas.js`, o leste; `desvios.js`, os caminhos curtos das estradas de lá; `ilhas*.js`, o mar do sul e as casas de aluguel; `encontro.js`, o evento da praça em conjunto; `varal.js`, as bandeiras das estantes; `terras_arte.js` e `lendas_arte.js`, os desenhos do leste e das lendas; `tempo.js`, o tempo bravo; `nome.js`, os nomes; `tenda.js`, a
loja de fora; `rede.js`, o online; `luz.js`, `musica.js` e `som.js`, a luz e o som; `amigos.js` e `falas.js`, os amigos e as conversas; `economia.js` e `trabalho.js`, as tarefas, o nível, a conta e os empregos; `lingua.js` e `textos.js`, os idiomas;
`aparelho.js`, a ponte com o aplicativo; `loja.js` e `moveis.js`, as lojas e o catálogo de móveis; `salas.js`, as lojas e casas por dentro; `painel.js`, o menu e a ficha; `fundos.js`, o fundo da tela; `bichos.js`,
os animais de casa; `datas.js` e `paises.js`, as festas do mundo e os países; `festas.js`, a festa de cada mês; `feira.js`, as bancas entre jogadores; `novidades.js`, o que há para descobrir; `privacidade.html` e
`privacidade.js`, a página de privacidade, a única que o servidor também entrega. O que cada parte lê e grava está em [`docs/fluxo/`](docs/fluxo/LEIA-ME.md).

### Dentro de `servidor/`

`servidor.mjs` liga tudo e entrega a página de privacidade; `online.mjs` cuida do online; `regras.mjs` confere tudo o que chega; `cofre.mjs`, `feira.mjs`, `aluguel.mjs` e
`evento.mjs` cuidam das moedas, dos negócios, das casas de férias e da meta da praça; `banco.mjs` liga o banco e roda as migrações de `sql/`;
`copia.mjs` faz a cópia diária do banco e a volta; `cantos.mjs` é a lista, montada pelo `scripts/cantos.mjs`, dos lugares do mistério do mês.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Liga o servidor em `http://localhost:3000`. Sem banco, o online fica desligado |
| `node scripts/verificar.mjs` | A conferência leve: sintaxe, textos, traduções, nada de fora, marcas, segredos e versão |
| `node scripts/textos.mjs` | Monta o `jogo/textos.js` a partir de `idiomas/` |
| `node scripts/cantos.mjs` | Refaz os lugares do mistério do mês, depois de mudar o mapa |
| `node scripts/icones.mjs` | Monta os ícones do Android e o ícone e o banner da loja |
| `node scripts/telas.mjs` | Tira as telas da página da loja |

Os três últimos abrem o jogo no Chromium, como os testes, por um servidor de arquivos só deles (`testes/arquivos.mjs`).

## Testar

```
npm ci
npx playwright install chromium                  # ou NAVEGADOR=/caminho/do/chrome
export BANCO_TESTE=postgres://postgres@127.0.0.1:5432/postgres
node scripts/verificar.mjs                       # segundos
npm run teste                                    # uns 8 minutos, tudo
SO=lendas node testes/mundo.mjs                  # só os casos com aquele pedaço de nome (vale também no jogo.mjs)
```

O Postgres de teste é um qualquer, vazio (a CI usa o 18, como o servidor). Com Docker:
`docker run -d -p 5432:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:18`; sem Docker, `initdb` e `pg_ctl` numa pasta temporária. O
`testes/copia.mjs` usa também o `pg_dump`, na mesma versão desse Postgres. **Se aparecer "Sem BANCO_TESTE", o online não foi testado**, mesmo que
o comando termine sem erro.

| Arquivo | O que prova |
| --- | --- |
| `testes/servidor.mjs` | O servidor entrega a página de privacidade inteira, e nada do jogo |
| `testes/online.mjs`, `testes/feira.mjs` | O online e os negócios, com jogadores simulados |
| `testes/copia.mjs` | A cópia do banco é feita e volta inteira, e o servidor prova isso sozinho |
| `testes/jogo.mjs`, `testes/mundo.mjs` | O jogo no Chromium: o aparelho, a cidade, o leste e as ilhas |
| `testes/salas.mjs` | As lojas e casas por dentro: entrar, alcançar tudo, comprar, sair, salvar e recarregar |
| `testes/jogo_online.mjs` | Dois aparelhos, um vendo o outro, com o jogo no endereço de dentro do aplicativo e o servidor de verdade |
| `testes/apoio.mjs` | O que os testes têm em comum |
| `testes/arquivos.mjs` | A pasta `jogo/` aberta num navegador deste computador, só para os testes, as fotografias e o vídeo |

## Actions

| Arquivo | Quando roda | O que faz | Segredos |
| --- | --- | --- | --- |
| `conferir.yml` | Todo PR, ou à mão | A conferência leve e o servidor respondendo | Nenhum |
| `testar.yml` | PR que mexe no jogo, no servidor ou na imagem, fora do rascunho; ou à mão | Todos os outros testes, e o `docker-compose.yml` ligado inteiro, com o banco e a cópia | Nenhum |
| `aplicativo.yml` | PR que mexe em `android/`, fora do rascunho | Os testes, o lint e a versão de teste | Nenhum |
| `aplicativo.yml` | À mão | A versão final do aplicativo | Opcionais, para sair assinada: `MOPALU_KEYSTORE_BASE64`, `MOPALU_KEYSTORE_SENHA`, `MOPALU_ALIAS` e `MOPALU_SERVIDOR` ([`docs/aplicativo.md`](docs/aplicativo.md)) |
| `copia.yml` | Todo dia, ou à mão | Pergunta ao servidor se a cópia do banco está em dia e se a volta dela foi provada | `ENDERECO`; sem ele, não faz nada ([`docs/dokploy.md`](docs/dokploy.md)) |
| `limpeza-unica.yml` | À mão, só na `main`, uma vez | Apaga os ramos já juntados ou de PR fechado (`scripts/limpar_ramos.mjs`); os dois arquivos saem num PR depois de rodar | Nenhum |

O Dependabot só abre PR de segurança. O que se liga à mão num repositório novo está em [`docs/continuar.md`](docs/continuar.md#o-que-se-liga-à-mão-no-github).

## Publicar e desfazer

- **O servidor:** está no Dokploy ([`docs/dokploy.md`](docs/dokploy.md)), e o orquestrador manda o
  Deploy depois de cada Merge que mexe nele ou na página de privacidade. O jogo novo só chega a quem joga pelo aplicativo novo. Para desfazer, reverta o PR no GitHub (botão **Revert**), faça o Merge da reversão e outro Deploy.
- **O banco:** as migrações de `servidor/sql/` rodam sozinhas ao ligar, uma vez cada. Reverter o PR não desfaz uma migração; o que volta o banco é
  a [cópia diária](docs/dokploy.md#a-cópia-diária-do-banco).
- **O aplicativo:** cada versão se monta e se assina à parte ([`docs/aplicativo.md`](docs/aplicativo.md)). O celular não aceita voltar para uma versão
  menor: para desfazer, sai uma versão nova, com número maior.

## Documentos

| Documento | O que tem |
| --- | --- |
| [`docs/continuar.md`](docs/continuar.md) | Como o projeto é tocado, como entregar uma versão e o que não está no repositório |
| [`docs/decisoes.md`](docs/decisoes.md) | Todas as decisões, numeradas |
| [`docs/fluxo/`](docs/fluxo/LEIA-ME.md) | O que cada parte do jogo faz, lê e grava, sem visual |
| [`docs/mapa-novo.md`](docs/mapa-novo.md) | As regras e as medidas para fazer um pedaço novo de mapa |
| [`docs/aplicativo.md`](docs/aplicativo.md) | O aplicativo de Android: montar, assinar e instalar |
| [`docs/dokploy.md`](docs/dokploy.md) | Pôr o servidor no ar, a cópia do banco e o que fazer quando algo dá errado |
| [`docs/cuidar-da-cidade.md`](docs/cuidar-da-cidade.md) | As consultas de quem cuida do online: denúncias, contas, opiniões e falhas |
| [`docs/loja/`](docs/loja/textos.md) | Os posts e a página da loja, as [respostas dos formulários](docs/loja/formularios.md), o ícone, o banner e as telas |

## Padrões

Este projeto segue os "Padrões da operação", um documento do dono (ver o bloco no topo do `CLAUDE.md`).

## Direitos

Todos os direitos reservados. O código é público para leitura; não há licença de uso. As letras e o three.js têm as licenças
deles, nas pastas onde estão.
