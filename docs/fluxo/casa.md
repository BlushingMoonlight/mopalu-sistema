# Fluxo: a casa viva

Os bichos, a horta da parede, a janela com cortina, a cobertura, a porta enfeitada, o país e as festas (DEC-026 e DEC-041). Nada aqui tem prazo que castigue.

## Os bichos

```mermaid
flowchart TD
  loja[Entra na Casa dos bichos, ao sul da rua] --> ve[Chega perto de um bicho e aperta A] -->|já tem casa e moedas| nome[Escolhe a cor e o nome] --> mora[Mora com ele]
  mora -->|uma vez por dia: comida e carinho| feliz[Feliz] --> ajuda[Faz a sua parte]
  mora -->|3 dias sem ninguém| hotel[Hotelzinho, descansado] -->|a próxima comida| mora
  ajuda --> gato[Gato: um achado por manhã]
  ajuda --> cao[Cachorro: no passeio, até 3 achados por dia]
  ajuda --> coelho[Coelho: a horta cresce mais rápido]
  ajuda --> papagaio[Papagaio: diz a hora do evento]
  ajuda --> peixes[Peixinhos: alegria]
  ajuda --> cavalo[Cavalo: monta ao ar livre no leste]
```

A sala da Casa dos bichos está em [`salas.md`](salas.md). Um de cada tipo, com acessório. Nenhum adoece, foge ou morre. Quem visita a casa vê os bichos dela, menos o cavalo.

## A horta da parede

Seis vasos na parede da sacada, com as mesmas sementes e regras da horta da praça. A água da sacada vale para os dois.

## A janela e a cortina

```mermaid
flowchart LR
  perto[Chegar perto da janela e apertar A] --> muda{A cortina está aberta?}
  menu[Menu da casa, Cortinas: o cômodo onde ele está] --> muda
  muda -- sim --> fecha[Fecha: esconde a vista e o sol] --> guarda[(Fica no cômodo, no jogo salvo)]
  muda -- não --> abre[Abre: a cidade, com a hora e o tempo de agora] --> guarda
  guarda --> visita[Quem visita vê como o dono deixou]
  compra[Cortina de janela, no catálogo: 10 cores] -->|posta na janela| veste[A janela inteira fica nessa cor]
```

Vale em toda casa. O menu serve para a janela que tem móvel na frente. Sem nada guardado, a cortina está aberta. Quem só visita não mexe nela.

## A cobertura

```mermaid
flowchart TD
  muda[O dono se muda para a cobertura] --> nova[Vem mobiliada, uma vez só]
  antiga[Já morava nela com a decoração antiga] --> mexeu{Mexeu no cômodo?}
  mexeu -- não --> troca[O cômodo passa para a decoração nova, sozinho]
  mexeu -- sim --> fica[Fica como ele deixou; as peças novas vão para os guardados]
  troca --> guarda[As peças antigas ficam guardadas]
  menu[Menu da casa, Decoração de fábrica] --> volta[Volta a decoração que veio, só com as peças que ainda são dele]
  catalogo[Catálogo, Estilo cobertura] -->|qualquer jogador| casa[Vai em qualquer casa]
```

Tudo o que está nela se compra no catálogo. As paredes e os pisos dela também entraram em Parede e piso, de graça como os outros. O que é do prédio não se vende: o
vidro do teto ao rodapé, o rodapé e o filete de luz, a parede e o piso da cozinha, a escada, o elevador particular, a horta e as divisórias. A sala e a cozinha contam como dois cômodos na hora de
ver se ele mexeu. A Sala de jogos, o Jardim de inverno e a Sala de banho entram com a decoração dela quando a
obra fica pronta; quem já tinha uma delas como a obra deixou passa para a nova. No hall da escada cabe móvel só embaixo, longe da escada e do elevador.

Cada peça usa o que os móveis já faziam: sentar, deitar, ligar, regular a luz, tocar, lanchar, trocar de roupa. A novidade é a mini rampa: ele anda de skate sete segundos e desce sozinho.

## O país, o passaporte e a porta

```mermaid
flowchart LR
  pergunta[De onde você é? Uma vez] -->|quem quiser| pais[País] --> bandeira[Bandeira na porta, na ficha e em móveis]
  visita[Visitar a casa de alguém de lá] --> carimbo[Carimbo e 30 moedas] --> passaporte[Passaporte]
  porta[Enfeitar a porta] --> todos[Capacho, guirlanda, adesivos e insígnia: todos veem]
```

Só o país, nunca a cidade, e dá para esconder depois. Os moradores também têm país.

## As festas

| Tipo | Quando | O que há |
| --- | --- | --- |
| Do mundo todo | Natal, Ano-Novo, Carnaval, Páscoa e Dia das Bruxas | A cidade enfeitada e seis achados por dia; na primeira vez em cada ano, um móvel |
| De um país | 21 datas pelo ano | Um morador conta a história e dá um varal com as cores de lá |

O calendário fica no mural. A festa perdida volta no ano seguinte.
