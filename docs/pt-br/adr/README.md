# Registros de Decisões Arquiteturais

**Idioma:** [English](../../adr/README.md) · Português (Brasil) · [Descrição da arquitetura](../architecture/README.md)

Cada registro apresenta uma decisão arquitetural, o contexto que a motivou e as suas
consequências. Os registros não são editados após a aceitação; uma mudança de decisão é um
novo registro que substitui o anterior. As datas provêm do histórico do repositório.

| ADR | Título | Situação | Data |
|---|---|---|---|
| [0001](0001-single-deployable-monolith.md) | Monólito com artefato único | Aceita | 24/05/2026 |
| [0002](0002-session-cookie-and-versioned-jwt.md) | Cookie de sessão com JWT versionado | Aceita | 14/11/2026 |
| [0003](0003-academic-roles-separate-from-permissions.md) | Papéis acadêmicos separados das permissões | Aceita | 21/08/2026 |
| [0004](0004-flyway-owns-the-schema.md) | O Flyway controla o esquema | Aceita | 24/05/2026 |
| [0005](0005-degrade-external-integrations.md) | Integrações externas degradam em vez de falhar | Aceita | 24/05/2026 |
| [0006](0006-append-only-audit-log.md) | Registro de auditoria somente de inclusão | Aceita | 15/08/2026 |
| [0007](0007-news-replaces-impacts.md) | Notícias substituem o módulo de Impactos | Aceita | 14/11/2026 |
| [0008](0008-static-frontend-on-vercel.md) | Frontend estático na Vercel, backend como está | Aceita, host do backend em aberto | 23/11/2026 |
| [0009](0009-authentication-abuse-controls.md) | Controles contra abuso na autenticação | Aceita | 15/08/2026 |
| [0010](0010-single-domain-lapslab.md) | Domínio único: lapslab.com.br | Aceita | 30/11/2026 |

## Modelo

```markdown
# NNNN. Título

* Situação: Proposta | Aceita | Substituída por NNNN
* Data: AAAA-MM-DD

## Contexto
## Decisão
## Consequências
```
