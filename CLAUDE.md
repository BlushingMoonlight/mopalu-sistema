# CLAUDE.md — mopalu-sistema

<!-- bloco-padroes v17 — início (cópia do documento Padrões da operação; não editar à mão) -->
Este repositório segue o documento **Padrões da operação** (Google Docs do Jean), a fonte única das regras. Este bloco basta para trabalhar, mesmo sem acesso ao Drive.
**Em conflito entre este bloco e o conteúdo local abaixo, o bloco vence** (ex.: fluxo, PR, revisão, merge).

- **Fluxograma primeiro:** toda feature nova **ou mudança de comportamento** passa pelo fluxograma antes do design. Depois: pesquisa → protótipo em HTML → código. O fluxograma é fluxo/dados/conexões/toques, não visual.
- **Git é a única via de escrita em produção;** MCP é leitura/rascunho. O que está no ar no n8n e no banco sai do repositório, pela publicação no Merge.
- **Tudo por PR em português, com revisor independente; nunca push na `main`.** Quem dá o merge é o **orquestrador** (a sessão do Claude que coordena o trabalho), com a CI verde; PR que apaga dado em produção precisa do ok do Jean antes. Esta sessão abre o PR e para; não mergeia. Se for um agente aberto pelo orquestrador, não abre subagentes, e a revisão fica com ele. Vários programadores podem rodar ao mesmo tempo: quando o prompt reservar números (SQL, DEC, trava), use só os seus.
- **Alinhamento perfeito:** o PR escreve a doc no estado de **depois do merge** ("saiu", "concluída", nunca "aberto" sobre si mesmo); o último PR de um trabalho fecha tudo; Issues e índice são atualizados logo depois do merge.
- **Transversal é ADR; local é DEC; ADR vence DEC.** ADR é a decisão que vale para todos os projetos e mora no documento ("ADR 00NN" é o item desse número lá); DEC é a deste repositório. A sessão que não abre o documento entrega no resultado o texto da ADR nova.
- **Banco:** mora no projeto de cada um no Dokploy, no Postgres do modelo "n8n with Postgres", num banco separado do banco do n8n, sem porta pública nem Adminer. **Sem Supabase.** Mudança de banco só por plano aprovado — não migre nem adapte por conta própria.
- **Uma lista só:** tudo o que falta, de todos os projetos (inclusive o que o Jean faz à mão), mora só no documento **Lista de tarefas** (Google Docs do Jean); nenhum arquivo nem Issue guarda pendência, só detalhe e histórico. Só o orquestrador escreve nela. A sessão que não abre o Drive não escreve em lista nenhuma: termina o resultado com "O que o Jean faz à mão" (só o obrigatório, passo a passo) e com o que ficou pendente, e o orquestrador passa para a lista.
- **GitHub Actions econômico:** todo workflow de PR com `concurrency` e `cancel-in-progress` (a publicação e a cópia não cancelam), `timeout-minutes`, `paths` nos testes pesados (os de tela só quando mexe em tela; PR só de `docs/` roda só a conferência leve), o leve antes do pesado, cache, só `ubuntu-latest` e rotina agendada no mínimo necessário. Numa pilha de PRs, o teste pesado roda só no topo (base `main`, fora de rascunho).
- **Começo, meio e fim:** todo prompt diz quando está pronto; chegou lá, pare e responda. Achado miúdo (frase velha, contagem, comentário, teste pequeno) se corrige no próprio PR ou é descartado; só vai para as Pendências do PR, e daí para a Lista de tarefas, o que importa: defeito de verdade, cliente, dinheiro, segurança, dado de terceiro, lei ou decisão do Jean. Nada novo começa enquanto a lista tiver item aberto desses, fora cliente, dinheiro ou pedido do Jean por nome. No máximo 3 itens por prompt e teto duro de 1 hora: perto disso, abra o PR com o que está pronto, liste o que faltou e pare; uma rodada de revisor por PR e só os testes do que mudou; o cliente esperando vem antes da melhoria; abra o PR e pare, sem esperar a CI longa.
- **Recurso compartilhado: pare e pergunte.** A VPS da Hostinger e o Dokploy são de todos os projetos; dentro deles, cada projeto tem o seu n8n, banco e Evolution, sem nada dividido entre projetos (um projeto só fala com outro pela API dele). A "Central RXSync" é o painel admin do RXSync e **fica**.
<!-- bloco-padroes v17 — fim -->

## Específico deste projeto

Chegou agora? Leia o [`docs/continuar.md`](docs/continuar.md).

O Mopalu é um bichinho virtual com uma cidade para passear. Um repositório só, com o jogo e o servidor dele (DEC-001).

- **Público:** nada de nome, telefone, e-mail, token, senha, chave nem endereço de servidor. Exemplo é inventado.
- **Obra original (DEC-002):** nenhum nome, desenho, som, tela ou texto de marca de terceiro, nem para comparar. O
  `scripts/verificar.mjs` barra os nomes da lista dele; o resto é do revisor.
- **O que o jogo é (DEC-003):** só setas, A e B; sem manual, sem batalha, sem castigo na cidade, sem e-mail nem senha. Mudança que
  fere isso é decisão do dono.
- **Todo texto do jogo nasce em português** e entra nos 8 arquivos de `idiomas/`, na mesma posição. Depois rode
  `node scripts/textos.mjs`, que monta o `jogo/textos.js`.
- **Jogo salvo não se perde:** campo novo tem valor padrão no `Z()` do `jogo/praca.js`; o teste apaga cada campo e confere.
- **Sem dependência** no jogo (fora o three.js, guardado aqui) e só `ws` e `pg` no servidor (DEC-006). O jogo não pede nada de fora.
- **O servidor não acredita no aparelho:** tudo o que chega passa pelo `servidor/regras.mjs` antes de ir para outra pessoa ou para o banco. Dado
  novo guardado muda também a `jogo/privacidade.html`, no mesmo PR.
- **Banco:** migração nova é arquivo novo em `servidor/sql/`, numerado; arquivo que já entrou não muda.
- Mudou o comportamento: atualize o `docs/fluxo/` no mesmo PR. Decisão local entra no topo do `docs/decisoes.md`.
- Antes do push: `npm ci`, `node scripts/verificar.mjs` e, se mexeu em jogo, servidor ou imagem, `npm run teste` (o online
  precisa de um Postgres de teste em `BANCO_TESTE`).
