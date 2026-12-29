# Cuidar da cidade

Para o dono: as consultas de quem cuida do online. No Dokploy, abra o projeto `mopalu` › o serviço `mopalu` › o **Terminal** do contêiner `mopalu-banco`.

Primeiro, entrar no banco:

```
psql -U mopalu -d mopalu
```

As denúncias dos últimos 7 dias, das contas mais denunciadas para as menos:

```
SELECT contra, count(DISTINCT de) AS pessoas, string_agg(DISTINCT motivo, ', ') AS motivos, max(criada) AS ultima, (array_agg(falas ORDER BY criada DESC))[1] AS falas FROM denuncia WHERE motivo <> 'revisao' AND criada > now() - interval '7 days' GROUP BY contra ORDER BY pessoas DESC LIMIT 20;
```

Os pedidos de revisão de quem ficou calado, com o que a pessoa escreveu:

```
SELECT contra AS conta, criada, falas->>0 AS pedido FROM denuncia WHERE motivo = 'revisao' AND criada > now() - interval '30 days' ORDER BY criada DESC;
```

Os números do semestre, para publicar:

```
SELECT motivo, count(*) AS total, count(*) FILTER (WHERE efeito = 'silencio') AS com_silencio FROM denuncia WHERE motivo <> 'revisao' AND criada > now() - interval '180 days' GROUP BY motivo ORDER BY total DESC;
```

Calar uma conta por 30 dias (troque `CONTA` pelo código da coluna `contra`):

```
UPDATE conta SET silencio_ate = now() + interval '30 days' WHERE id = 'CONTA';
```

Vale na próxima vez que a pessoa entrar. Depois, para quem denunciou ficar sabendo:

```
UPDATE denuncia SET efeito = 'silencio' WHERE contra = 'CONTA' AND motivo <> 'revisao' AND criada > now() - interval '7 days';
```

Devolver a fala:

```
UPDATE conta SET silencio_ate = NULL WHERE id = 'CONTA';
```

Apagar uma conta de vez, com tudo o que é dela (não tem volta):

```
DELETE FROM conta WHERE id = 'CONTA';
```

Se era a conta do dono, **reinicie o jogo logo depois** (no Dokploy, um Deploy do serviço): o servidor guarda o dono na memória, e até religar ninguém recebe a cobertura. Depois,
vira o dono a primeira conta que entrar com o nome da `DONO`; siga a ordem segura do [`dokploy.md`](dokploy.md#quem-entra-primeiro-com-o-nome-da-dono-vira-o-dono). Apagar pelo jogo, em
Minha conta, não precisa reiniciar.

Quem mora no prédio, do alto para baixo, e a última vez que entrou:

```
SELECT p.andar, p.porta + 1 AS porta, c.eu->>'j' AS jogador, c.vista::date AS entrou FROM porta p JOIN conta c ON c.id = p.conta ORDER BY p.andar DESC, p.porta;
```

As opiniões mais novas:

```
SELECT criada::date AS dia, idioma, texto FROM opiniao ORDER BY id DESC LIMIT 30;
```

As falhas que mais acontecem:

```
SELECT vezes, versao, ultima::date AS ultima, left(texto, 200) AS texto FROM falha ORDER BY vezes DESC LIMIT 20;
```

O uso por dia:

```
SELECT dia, evento, vezes FROM uso WHERE dia > current_date - 14 ORDER BY dia DESC, vezes DESC;
```

## A conta do dono

Quem é o dono agora, quando a conta nasceu e quando entrou pela última vez. Se não for a conta certa, apague-a e reinicie o jogo, como acima:

```
SELECT c.id, k.nome, c.eu->>'n' AS bichinho, c.criada, c.vista FROM cobertura k JOIN conta c ON c.id = k.conta;
```
