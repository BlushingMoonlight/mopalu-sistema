# As respostas dos formulários da Play Store

Prontas para copiar no Play Console, na ordem em que ele pede. Valem para o jogo de hoje: mudou a coleta, o online ou o conteúdo, muda aqui no mesmo PR.
Os textos da página estão em [`textos.md`](textos.md) e as imagens em `telas/`, `icone-512.png` e `banner-1024x500.png`. Se o formulário tiver uma pergunta que
não está aqui, a regra é responder pelo que o jogo faz.

## Dados do aplicativo

| Campo | Resposta |
| --- | --- |
| Nome | Mopalu: Pixel Pet Town (inglês), Mopalu: Bichinho e Cidade (português) |
| Idioma padrão | Inglês (Estados Unidos) |
| Aplicativo ou jogo | Jogo, categoria Simulação |
| Grátis ou pago | Grátis |
| Política de privacidade | O endereço do servidor com `/privacidade.html` no fim |
| Página para apagar a conta | A mesma |
| Anúncios | Não |
| Acesso ao aplicativo | Tudo aberto, sem senha. A cidade pede só a idade, na primeira vez |
| Público-alvo | 13 a 15, 16 a 17 e 18 ou mais |
| Atrai crianças sem querer? | Sim, pode atrair pelo desenho. O online não abre para menores de 13, e até os 17 o contato nasce desligado |
| Notícias, governo, finanças, saúde | Não |
| Identificador de publicidade | Não usa |

## Segurança dos dados

Coleta dados: **sim**. O uso e as falhas vão de todos, sem dizer de quem, e se desligam em Opções; o resto, de quem tem 13 anos ou mais e vai à cidade com internet, que é onde o online liga sozinho, ou de quem manda opinião. Compartilha com terceiros: **não**. Criptografia no caminho: **sim**. Dá para pedir para apagar: **sim**.

| Tipo, no formulário | O que é no jogo | Obrigatório? | Para quê |
| --- | --- | --- | --- |
| Informações pessoais › IDs de usuário | O nome de jogador, o código da conta, os amigos e os bloqueios | Obrigatório | Funcionamento, gestão da conta |
| Informações pessoais › Outras | O país, se a pessoa contar, a faixa de idade escolhida, a senha embaralhada do responsável e o tempo de online do dia | Obrigatório (o país é opcional) | Funcionamento |
| Mensagens › Outras mensagens no app | O pedido de revisão de quem foi calado, as cartas de frases prontas, as palavras escritas entre adultos, e as últimas 20 falas de quem é denunciado | Opcional | Funcionamento, segurança |
| Atividade › Interações no app | A cópia do jogo salvo, as moedas, os pontos e quantas vezes cada parte é usada | Obrigatório | Funcionamento, análise |
| Atividade › Outro conteúdo do usuário | A casa doada ou inscrita no tema, e o texto de "Mandar opinião" | Opcional | Funcionamento |
| Informações e desempenho › Registros de falhas | O texto do erro e a versão, sem dizer de quem | Opcional | Análise |

Não coleta localização, contato, foto, arquivo, histórico de navegação nem código do aparelho. A resposta da loja sobre a idade não se guarda nem se envia: ela só pode baixar a faixa escolhida.

## Classificação de conteúdo (IARC)

Categoria: **jogo**. A nota de cada país sai das respostas.

| Pergunta | Resposta |
| --- | --- |
| Violência | Não. Não há luta nem arma |
| Morte ou medo | O bichinho pode morrer de velhice ou por descuido, no aparelho, e vira estrela. Sem sangue nem cena forte |
| Sexo, nudez, linguagem ofensiva | Não |
| Drogas, álcool, fumo | Referência leve: o terraço tem um bar, e dá para pagar uma bebida. Ninguém aparece bêbado e nada disso dá vantagem |
| Apostas ou simulação delas | Não |
| Itens aleatórios comprados com dinheiro | Não. Não há compra nenhuma. Peças raras saem por sorteio, de graça |
| Compras no app | Não |
| Os usuários interagem? | Sim: frases prontas, cartas, visitas e troca de itens do jogo; escrita livre só entre dois amigos com 18 anos ou mais |
| Dá para bloquear e denunciar? | Sim |
| Conteúdo de usuário moderado? | Sim: filtro, silêncio de um dia com três denúncias, e uma pessoa olha |
| Mostra a localização a outros? | Não |

## Declaração de conteúdo de jogadores e proteção infantil

- Regras claras em `/privacidade.html`, nos 8 idiomas; bloquear e denunciar na ficha de cada pessoa; revisão para quem foi calado.
- Quem cuida: a [consulta das denúncias](../cuidar-da-cidade.md).
- Contato para segurança infantil: o e-mail da conta de desenvolvedor. Não vai para o repositório.

## O teste de 14 dias

Convite para os testadores, em inglês e português:

```
Hi! Thanks for testing Mopalu. Please join the test with the link, install the game and keep it installed for 14 days. Play a little on most days if you can. Tell me what confused you, what broke and which lines sound wrong: Menu, Options, Send feedback. Thank you!
```

```
Oi! Obrigado por testar o Mopalu. Entre no teste pelo link, instale o jogo e deixe instalado por 14 dias. Jogue um pouco na maioria dos dias, se puder. Conte o que confundiu, o que quebrou e quais frases soam erradas: Menu, Opções, Mandar opinião. Obrigado!
```

O pedido de produção pergunta como o teste foi. As respostas dependem do que os testadores disserem: guarde quantos entraram, quantos ficaram os 14 dias, o que
reclamaram e o que mudou por causa disso.

## As telas

`node scripts/telas.mjs` refaz as oito de cada idioma, em 1080 x 1920. O banner e o ícone saem do `node scripts/icones.mjs`.
