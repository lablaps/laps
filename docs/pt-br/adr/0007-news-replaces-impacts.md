# 0007. Notícias substituem o módulo de Impactos

* Situação: Aceita
* Data: 14/11/2026 (migrações V34 e V35)
* Idioma: [English](../../adr/0007-news-replaces-impacts.md) · Português (Brasil)

## Contexto

O módulo de Impactos permitia que cada membro publicasse registros datados de bolsas,
prêmios e contribuições. A reformulação do perfil público buscou apresentar as pessoas e as
suas pesquisas, e não volumes de atividade, e prêmios e bolsas eram mais bem comunicados pelo
laboratório como notícias.

## Decisão

* As notícias são publicadas apenas por administradores, com imagem, etiquetas, título,
  subtítulo, pessoas associadas e link externo opcional.
* Prêmios e bolsas são notícias com etiquetas de tipo, exibidas em "Prêmios e Bolsas".
* A API e a tabela de Impactos são removidas por completo (V35), sem migração dos registros.

## Consequências

* Os membros deixam de publicar esses registros por conta própria.
* A especificação anterior é mantida como registro histórico em
  [`archive/impacts-api.md`](../../archive/impacts-api.md).
