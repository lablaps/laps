# 0003. Papéis acadêmicos separados das permissões

* Situação: Aceita
* Data: 21/08/2026 (migração V31)
* Idioma: [English](../../adr/0003-academic-roles-separate-from-permissions.md) · Português (Brasil)

## Contexto

A hierarquia acadêmica continha os valores `MANAGER` e `COORDINATOR`, que concediam acesso
administrativo. Um título público funcionava, portanto, também como privilégio de segurança,
e designar alguém para administrar o site alterava a forma como essa pessoa era apresentada
publicamente.

## Decisão

* O `MemberRole` descreve apenas a pessoa: `UNDERGRAD`, `MASTER`, `DOCTORATE`,
  `COLLABORATOR`, `HEAD`.
* As capacidades administrativas são permissões ocultas em `MemberPermission`:
  `MANAGE_PLATFORM` e `ADVISE_PROJECTS`.
* A V31 migrou os membros `MANAGER` e `COORDINATOR` existentes para as permissões
  correspondentes, sem perda de acesso. Os valores legados permanecem no enum, marcados como
  obsoletos, e são recusados em toda gravação.
* A autoridade é `MANAGER` quando o e-mail consta em `LAPS_MANAGER_EMAILS` ou o membro possui
  `MANAGE_PLATFORM`; caso contrário, `MEMBER`.

## Consequências

* A apresentação pública de um membro independe das suas funções administrativas.
* Duas fontes concedem acesso de gestão (lista de e-mails e permissão); ambas devem ser
  revisadas em uma auditoria de acessos.
* Plano detalhado (em inglês): [`superpowers/plans/2026-08-21-member-roles-management-permission.md`](../../superpowers/plans/2026-08-21-member-roles-management-permission.md).
