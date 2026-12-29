-- A denúncia que calou a conta avisa quem denunciou; o pedido de revisão de quem foi calado entra na mesma tabela (docs/fluxo/online.md).
ALTER TABLE denuncia ADD COLUMN efeito text;                         -- 'silencio' quando a conta ficou um dia sem falar
ALTER TABLE denuncia ADD COLUMN avisada boolean NOT NULL DEFAULT false;
