# Fluxo: o encontro na praça

Quatro vezes por dia, por 30 minutos, há um evento na praça, e o que cada pessoa faz soma para todos (DEC-031). O código é o `encontro.js`; a
soma e o prêmio são do `servidor/evento.mjs`.

## Do aviso ao prêmio

```mermaid
flowchart TD
  aviso[10 minutos antes: o aviso, em qualquer lugar da cidade] --> hora[7h, 15h, 19h e 23h UTC: começa]
  hora --> onde{Ele está na praça ou na praia?}
  onde -- não --> menu[Menu, Ir para o evento] --> praca
  onde -- sim --> praca[A praça, com a barra da turma]
  praca --> ajuda[Faz a coisa do dia] --> soma[(A soma da turma)]
  soma --> meta{Chegou a 8 por pessoa que ajuda?}
  meta -- não --> ajuda
  meta -- sim --> premio[60 moedas para cada um que ajudou, e confete]
  meta -->|acabou o tempo| nada[Nada se perde]
  menu -.->|depois| volta[Menu, Voltar para onde estava]
```

| Dia | Evento | O que soma |
| --- | --- | --- |
| Domingo | Concurso de pesca | Cada peixe do lago |
| Segunda | Chuva de estrelas | Cada estrela |
| Terça | Caça ao tesouro | Cada baú |
| Quarta | Mutirão da árvore | Cada regada, também depois da rega do dia |
| Quinta | Dia dos balões | Cada balão |
| Sexta | Show de música | Cada dança no palco |
| Sábado | Feira | Arrumar a mesa; levar alguma coisa vale por dois |

Estrelas, baús e balões nascem nos mesmos lugares para todo mundo, e cada um pega os seus. A partir da 1.5.0 eles desviam dos lugares das
festas do mês, então quem está na 1.4.0 pode ver alguns em outro lugar. Isso não muda a soma: o servidor conta quantos, não onde.

## Quem soma

| | Com o online | Sozinho |
| --- | --- | --- |
| A meta | 8 por pessoa; de quem saiu ou parou há 3 minutos, só o que ele fez | 8 |
| A soma | De todos, até 24 por pessoa | Dele, e de um morador de vez em quando |
| Quem paga | O servidor, uma vez por conta e por evento; fica no extrato. Vale também para quem caiu e voltou durante o evento | O aparelho, se nada daquele evento foi para o servidor |

Quem chega depois da meta e ajuda também ganha. Quem tem contato desligado participa: a soma não leva nome nem frase. O servidor só conta
ajuda de quem ele vê na praça ou na praia.

## Quem recebe

Na primeira vez do dia na praça, a Bia, ou o morador acordado mais perto, vem até ele e diz uma frase: o evento de agora, o próximo, se faltam menos de
quatro horas, a festa do mês, ou quem procura alguma coisa.
