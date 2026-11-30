# Esquema do Banco de Dados

**Idioma:** [English](../database-schema.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

A plataforma armazena os seus dados no PostgreSQL 16, em 17 tabelas do esquema `public`. O
Flyway é o responsável pelo esquema, por meio de 35 migrações versionadas, e o Hibernate
apenas valida o mapeamento na inicialização ([ADR 0004](adr/0004-flyway-owns-the-schema.md)).
A tabela `member` é o centro do modelo: quase todas as demais se referem a ela. Esta página
descreve o esquema tal como as migrações o deixam, agrupado por assunto.

**Verificação.** Em 30/11/2026, a aplicação foi iniciada contra um banco PostgreSQL 16.14
vazio: o Flyway aplicou as 35 migrações sem erro, o Hibernate validou o mapeamento contra o
esquema resultante e o endpoint de saúde respondeu. As tabelas, chaves e restrições abaixo
foram lidas desse banco.

## 1. Pessoas, acesso e registros

```mermaid
erDiagram
    member {
        uuid id PK
        varchar slug UK
        varchar full_name
        varchar email UK "única sem distinção de caixa"
        varchar member_role
        varchar status
        bigint auth_version
        timestamp deleted_at
    }
    member_permission {
        uuid member_id PK, FK
        varchar permission PK
        uuid granted_by FK
    }
    role_history {
        bigint id PK
        uuid member_id FK
        varchar member_role
        date started_at
        date ended_at
        uuid recorded_by FK
    }
    invite_tokens {
        uuid id PK
        varchar token_hash UK
        varchar role
        timestamptz expires_at
        uuid created_by FK
        uuid used_by FK
    }
    audit_log {
        bigint id PK
        uuid actor_member_id FK
        varchar action
        varchar entity_type
        timestamp occurred_at
    }
    research_area {
        smallint id PK
        varchar slug UK
    }
    member_area {
        uuid member_id PK, FK
        smallint area_id PK, FK
        boolean is_primary
    }

    member ||--o{ member_permission : "detém"
    member ||--o{ role_history : "possui"
    member ||--o{ invite_tokens : "cria"
    member |o--o{ audit_log : "atua em"
    member ||--o{ member_area : "atua na área"
    research_area ||--o{ member_area : "agrupa"
```

| Tabela | Conteúdo | Observações |
|---|---|---|
| `member` | Uma linha por pessoa: identidade, papel acadêmico, perfil público, links de contato com indicadores de visibilidade por link, credenciais | Exclusão lógica por `deleted_at`. `email` é único, inclusive sem distinção de maiúsculas e minúsculas (V29). Incrementar `auth_version` invalida todas as sessões ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)). |
| `member_permission` | Capacidades ocultas: `MANAGE_PLATFORM`, `ADVISE_PROJECTS` | Separadas do papel acadêmico público ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)) |
| `role_history` | Cada período em que um membro ocupou um papel acadêmico | Um período em aberto (`ended_at` nulo) só é permitido para papel atribuível |
| `invite_tokens` | Convites emitidos na Central de Comando | Apenas o hash SHA-256 do token é armazenado |
| `audit_log` | Ações administrativas | Somente inclusão: a segurança em nível de linha permite apenas inserção e consulta, e gatilhos rejeitam atualização e exclusão ([ADR 0006](adr/0006-append-only-audit-log.md)) |
| `research_area` | Áreas de pesquisa, com nomes em PT, EN e FR e uma cor de exibição | Carregadas pela V2 |
| `member_area` | Áreas de cada membro, uma delas marcada como principal | |
| `professor` | Perfil institucional do coordenador do laboratório | Linha única, carregada pela V3; sem relações |

## 2. Conteúdo de pesquisa e notícias

```mermaid
erDiagram
    member {
        uuid id PK
    }
    project {
        uuid id PK
        varchar slug UK
        varchar status
        smallint year
        jsonb tags
    }
    member_project {
        uuid project_id PK, FK
        uuid member_id PK, FK
        varchar role
        varchar contribution
    }
    publication {
        uuid id PK
        text title
        smallint year
        varchar type
        varchar status
        varchar approval_status
        uuid submitted_by FK
        uuid reviewed_by FK
    }
    authorship {
        uuid publication_id FK
        uuid member_id FK "nulo para autores externos"
        varchar external_author_name
        smallint author_order
    }
    research_area {
        smallint id PK
    }
    project_area {
        uuid project_id PK, FK
        smallint area_id PK, FK
    }
    publication_area {
        uuid publication_id PK, FK
        smallint area_id PK, FK
    }
    news {
        uuid id PK
        varchar title_pt
        date published_on
        jsonb tags
    }
    news_category {
        uuid news_id PK, FK
        varchar category PK
    }
    news_member {
        uuid news_id PK, FK
        integer position PK
        uuid member_id FK
    }

    member ||--o{ member_project : "participa"
    project ||--o{ member_project : "possui"
    project ||--o{ project_area : "classificado em"
    research_area ||--o{ project_area : ""
    publication ||--o{ authorship : "possui"
    member |o--o{ authorship : "é autor"
    member |o--o{ publication : "submete, revisa"
    publication ||--o{ publication_area : "classificado em"
    research_area ||--o{ publication_area : ""
    news ||--o{ news_category : "categorizada"
    news ||--o{ news_member : "menciona"
    member ||--o{ news_member : "aparece em"
```

| Tabela | Conteúdo | Observações |
|---|---|---|
| `project` | Projetos de pesquisa, com título e descrição em PT, EN e FR | `slug` é único |
| `member_project` | Participação de membros em projetos | `role` é `LEAD`, `CO_LEAD` ou `RESEARCHER` |
| `project_area` | Áreas de cada projeto | |
| `publication` | Publicações e a sua situação de moderação | `approval_status` é `PENDING`, `APPROVED` ou `REJECTED`; submissões feitas pelo portal começam pendentes |
| `authorship` | Autores ordenados de cada publicação, membros ou externos | Sem chave primária; as linhas são gravadas por consultas nativas em `PublicationRepository` |
| `publication_area` | Áreas de cada publicação | |
| `news` | Notícias com título e subtítulo em três idiomas, imagem, link opcional e etiquetas livres | No máximo 12 etiquetas, armazenadas como vetor JSON ([ADR 0007](adr/0007-news-replaces-impacts.md)) |
| `news_category` | Categorias de cada notícia: `AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL` | |
| `news_member` | Membros associados a uma notícia, na ordem de exibição | |

## 3. Domínios de valores

Algumas colunas são restritas por restrições `CHECK` no banco; outras, apenas por
enumerações Java na aplicação.

| Coluna | Valores | Garantido por |
|---|---|---|
| `member.member_role`, períodos em aberto de `role_history`, `invite_tokens` não utilizados | `UNDERGRAD`, `MASTER`, `DOCTORATE`, `COLLABORATOR`, `HEAD` | Banco |
| `member_permission.permission` | `MANAGE_PLATFORM`, `ADVISE_PROJECTS` | Banco |
| `publication.approval_status` | `PENDING`, `APPROVED`, `REJECTED` | Banco |
| `news_category.category` | `AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL` | Banco |
| `member.joined_semester`, `member.joined_month` | Formatos `AAAA.1` ou `AAAA.2`, e `AAAA-MM` | Banco |
| `member.exchange_state` | Sigla de estado brasileiro, apenas quando `exchange_country` é `BR` | Banco |
| `member.status` | `ACTIVE`, `COMPLETED`, `INACTIVE` | Aplicação |
| `member.undergrad_program` | `COMPUTER_ENGINEERING`, `ARTIFICIAL_INTELLIGENCE` | Aplicação |
| `project.status` | `ACTIVE`, `COMPLETED` | Aplicação |
| `publication.type` | `JOURNAL`, `CONFERENCE`, `DISSERTATION`, `THESIS` | Aplicação |
| `publication.status` | `PUBLISHED`, `IN_PROGRESS`, `COMPLETED` | Aplicação |

Os papéis legados `MANAGER` e `COORDINATOR` ainda existem na enumeração Java para que linhas
antigas possam ser lidas, mas a V31 os migrou e o banco não os aceita mais.

## 4. Comportamento na exclusão

Os membros são excluídos logicamente, de modo que as suas linhas permanecem. Se uma linha de
membro for removida fisicamente, o banco propaga a remoção para `member_area`,
`member_permission`, `member_project`, `news_member` e `role_history`, e anula a referência
em `authorship`, `publication` e `audit_log`. As referências de `invite_tokens`,
`member_permission.granted_by` e `role_history.recorded_by` não têm regra de exclusão e,
por isso, impedem a remoção de um membro que tenha emitido convites, concedido permissões ou
registrado mudanças de papel.

## 5. Dados pessoais

A tabela `member` contém dados pessoais sujeitos à LGPD: nome, e-mail de acesso e de
contato, foto, biografias, links de perfil, curso, país e estado de intercâmbio, data de
ingresso e hashes de credenciais. Indicadores de visibilidade (`show_email`,
`show_linkedin` e outros) controlam quais contatos a API pública retorna. A coluna
`audit_log.payload_json` pode registrar valores alterados. A documentação institucional
sobre dados pessoais, prevista para a terceira fase, parte deste inventário.

## 6. Convenções de migração

* As migrações ficam em `laps-api/src/main/resources/db/migration` e são nomeadas `V<n>__<descricao>.sql`.
* Uma migração aplicada nunca é editada; toda mudança é uma nova migração.
* Cada migração começa com um cabeçalho em prosa que expõe a intenção e as consequências.
* As migrações V2 a V5 e V13 carregam dados iniciais: áreas de pesquisa, o coordenador, membros, publicações e biografias.
* Antes da primeira implantação sobre dados existentes, execute a consulta de triagem da V29, que encontra e-mails que diferem apenas em maiúsculas e minúsculas.

## Próximos documentos

[Referência da API](api-reference.md) · [Arquitetura: blocos de construção](architecture/README.md#5-visão-de-blocos-de-construção)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
