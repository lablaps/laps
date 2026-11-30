# 0006. Registro de auditoria somente de inclusão

* Situação: Aceita
* Data: 15/08/2026 (migração V25)
* Idioma: [English](../../adr/0006-append-only-audit-log.md) · Português (Brasil)

## Contexto

O registro de auditoria guarda redefinições de senha, mudanças de papel e exclusões de
membros. O seu valor depende de ninguém poder alterá-lo depois, inclusive por acesso direto
ao banco.

## Decisão

* A aplicação apenas insere (`AuditService.record`) e lê (`AdminController`) entradas de
  auditoria.
* A V25 ativa e força a segurança por linha, com políticas apenas para `SELECT` e `INSERT`.
* Como um superusuário do PostgreSQL ignora a segurança por linha, e a imagem oficial do
  PostgreSQL cria o usuário da aplicação como superusuário, um gatilho recusa adicionalmente
  qualquer `UPDATE` ou `DELETE`.

## Consequências

* Entradas de auditoria não podem ser corrigidas; uma correção é uma nova entrada.
* A proteção vale tanto no PostgreSQL gerenciado quanto na implantação auto-hospedada com
  Docker Compose.
