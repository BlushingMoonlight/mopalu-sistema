# Fluxo: os desvios das estradas do leste

Seis caminhos curtos que saem das estradas. Cada um tem uma pista que se vê da estrada e uma surpresa no fim. É para olhar para o lado valer a pena:
sem missão, sem prazo, sem moeda e sem aviso de que existem. O código é o [`jogo/desvios.js`](../../jogo/desvios.js); a decisão, a DEC-047.

```mermaid
flowchart LR
  estrada[Andar na estrada] -->|vê a pista| trilha[Trilha de 5 a 12 passos] --> fim[A surpresa, no botão A]
  fim -->|a mesma trilha, ou o campo aberto| estrada
  fim -->|sinos, uma vez por dia| coracao[Um coração]
  fim -->|toco oco, uma vez por dia| mochila[(Mochila e álbum)]
```

| Desvio | Onde sai | A pista | A surpresa, de dia | De noite |
| --- | --- | --- | --- | --- |
| Martim-pescador | Estrada dos campos, antes da ponte coberta, para cima | Placa torta com um pássaro, e o trigo pisado | Mergulha sozinho de vez em quando, e também quando chamam; uma vez volta com peixe, a outra de bico vazio | Dorme na estaca |
| Portinha | Trilha dos campos para o bosque, à esquerda | Uma lanterna pendurada na árvore | Ele bate, a porta abre, alguém espia e responde; são quatro respostas | Janela acesa, fumaça e mais duas falas |
| Árvore dos sinos | Estrada da ponte à Vila Velha, para baixo | Dois sininhos numa árvore | Ele senta no toco, e a árvore toca enquanto ele fica | Os vidros brilham |
| Pipa presa | Estrada da vila ao porto, à esquerda | Um pedaço da rabiola numa moita | Puxou, ela dá duas voltas no ar e prende de novo | Igual |
| Toco oco | Estrada do cânion, à esquerda | Um rabo que balança atrás da árvore | O esquilo guardou um achado dos campos ou do bosque: um por dia, igual o dia todo | Só os olhos, e o achado também sai |
| Lagarto | Estrada do cânion, à direita | O rastro da cauda e dos pés | Troca de pé na pedra quente, e os dois dançam | Dorme na pedra |

Com um amigo ao lado, ou a cavalo, a surpresa só responde quando ele olha para ela; do lado, o A é do amigo.

## O que entra e o que sai

- **Lê:** a hora, a estação e o dia. **Grava:** só o que as coisas de uma vez por dia já gravavam (`mu.do`), com `dsinos` e `desquilo`. O jogo salvo não ganha
  campo novo, e o antigo abre igual.
- O achado do toco usa o mesmo sorteio do carrinho de mina das Fundezas e entra na mochila e no álbum pela coleta de sempre.
- Nada vai para o servidor: cada um vê o bicho dele. A posição de quem está ali vai como em qualquer lugar.

## O aplicativo antigo e o novo no mesmo mapa

O servidor não conhece o mapa: confere só os limites e repassa a posição. Quem desenha e barra é cada aplicativo. Por isso:

- **onde se anda não muda.** A peça sólida toma o lugar de uma árvore, moita ou água que já barrava; a trilha, a placa, o toco e a pedra do lagarto se atravessam;
- o chão, os quadros sólidos, o alcance e a coleta do dia são os da 1.4.0, quadro a quadro. Na placa, no toco e na pedra o achado do dia só não aparece. Os lugares do mistério do mês
  também não mudam;
- quem está na 1.4.0 vê o amigo parado ao lado de uma árvore comum, num quadro onde ele também pode ir.

O `testes/mundo.mjs` guarda o número do mapa da 1.4.0 e falha se um quadro mudar. Quem precisar mudar de propósito confere antes as duas versões juntas no mesmo servidor.

## Desvio novo

Uma linha na lista `DESVIOS`, o desenho em `pinta` e o que o A faz em `usa`. As medidas: até 12 passos, a pista a até 4 quadros da boca, a surpresa fora da tela de quem está na estrada
ou quase, e nenhum beco. O teste confere os passos, a pista, a ida e a volta de todos.
