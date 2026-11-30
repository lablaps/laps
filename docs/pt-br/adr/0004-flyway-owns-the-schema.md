# 0004. O Flyway controla o esquema

* Situação: Aceita
* Data: 24/05/2026 (migração V1)
* Idioma: [English](../../adr/0004-flyway-owns-the-schema.md) · Português (Brasil)

## Contexto

Permitir que o ORM crie ou altere tabelas produz esquemas que divergem entre ambientes e
alterações que não podem ser revisadas.

## Decisão

Toda alteração de esquema é uma migração SQL versionada em
`laps-api/src/main/resources/db/migration/`, aplicada pelo Flyway na inicialização. O
Hibernate opera com `ddl-auto: validate` e se recusa a iniciar se as entidades e o esquema
divergirem. Cada migração começa com um cabeçalho em prosa que explica a sua intenção e as
suas consequências.

## Consequências

* O histórico do esquema é revisável e idêntico em todos os ambientes (35 migrações até o
  momento).
* Toda alteração de entidade exige uma migração.
* Uma migração que falha interrompe a aplicação; isso é intencional (ver V29).
