# Descrição da Arquitetura

**Idioma:** [English](../../architecture/README.md) · Português (Brasil) · [Índice da documentação](../README.md)

Este documento descreve a arquitetura da plataforma LAPS segundo o modelo
[arc42](https://arc42.org). As seções 1 a 4 apresentam o panorama geral. As seções 5 a 8
descrevem a estrutura e o comportamento em nível crescente de detalhe. As seções 9 a 12
registram decisões, requisitos de qualidade, riscos e terminologia. Os diagramas citados ao
longo do texto estão no [modelo C4](c4-model.md).

## Sumário

1. [Introdução e objetivos](#1-introdução-e-objetivos)
2. [Restrições](#2-restrições)
3. [Contexto e escopo](#3-contexto-e-escopo)
4. [Estratégia de solução](#4-estratégia-de-solução)
5. [Visão de blocos de construção](#5-visão-de-blocos-de-construção)
6. [Visão de execução](#6-visão-de-execução)
7. [Visão de implantação](#7-visão-de-implantação)
8. [Conceitos transversais](#8-conceitos-transversais)
9. [Decisões arquiteturais](#9-decisões-arquiteturais)
10. [Requisitos de qualidade](#10-requisitos-de-qualidade)
11. [Riscos e dívida técnica](#11-riscos-e-dívida-técnica)
12. [Glossário](#12-glossário)

## 1. Introdução e objetivos

### 1.1 Propósito

O LAPS (Laboratório de Aquisição e Processamento de Sinais) é um laboratório de pesquisa da
Universidade Estadual do Maranhão. A plataforma apresenta o laboratório publicamente e apoia
a sua administração interna. Ela possui três áreas funcionais:

| Área | Propósito |
|---|---|
| Site público | Apresenta membros, áreas de pesquisa, projetos, publicações, notícias, prêmios e bolsas, intercâmbio e parceiros institucionais |
| Portal do membro | Permite que cada membro mantenha o próprio perfil, interesses de pesquisa, publicações e participação em projetos |
| Central de Comando | Permite que administradores gerenciem membros, convites, credenciais, publicações, projetos e notícias, e consultem o registro de auditoria |

### 1.2 Objetivos de qualidade

| Prioridade | Objetivo de qualidade | Motivação |
|---|---|---|
| 1 | **Confidencialidade e integridade dos dados dos membros** | A plataforma armazena dados pessoais sujeitos à LGPD; ações administrativas devem ser rastreáveis |
| 2 | **Manutenibilidade por mantenedores sucessivos** | Os mantenedores são estudantes que se sucedem; o código deve explicar o próprio raciocínio |
| 3 | **Operação de baixo custo** | O laboratório não dispõe de orçamento de operação; o sistema deve funcionar em infraestrutura gratuita ou institucional e tolerar a ausência de serviços externos |
| 4 | **Credibilidade como grupo de pesquisa** | O site público deve apresentar pessoas e suas pesquisas, não métricas de volume |

### 1.3 Partes interessadas

| Parte interessada | Expectativa |
|---|---|
| Coordenação e orientadores | Apresentação pública fiel; compreensão clara do tratamento de dados |
| Membros | Controle sobre o próprio perfil público |
| Administradores | Gestão eficiente de membros e conteúdo |
| Mantenedores | Um sistema que possam executar, compreender e alterar com segurança |
| Visitantes | Informação acessível em português, inglês ou francês |

## 2. Restrições

| Tipo | Restrição |
|---|---|
| Técnica | Java 21 e Spring Boot 3.5 no backend; React 19 no frontend; PostgreSQL como único banco de dados |
| Técnica | Hospedagem em serviços gratuitos ou servidores institucionais |
| Organizacional | Um único mantenedor ativo; a continuidade depende da documentação e dos comentários no código |
| Legal | Os dados dos membros são dados pessoais nos termos da LGPD (Lei nº 13.709/2018) |
| Convenções | Interface primeiro em português, com traduções em EN e FR; apenas tema claro; nenhum travessão nos textos da interface |

## 3. Contexto e escopo

### 3.1 Contexto de negócio

Ver o [diagrama de contexto do sistema](c4-model.md#nível-1-contexto-do-sistema).

| Parceiro | Entrada para a plataforma | Saída da plataforma |
|---|---|---|
| Visitante | Navegação, busca | Páginas públicas em três idiomas |
| Membro | Dados de perfil, publicações, vínculos com projetos | Portal pessoal |
| Administrador | Alterações de membros, convites, notícias | Central de Comando, trilha de auditoria |
| Provedor de e-mail | Situação de entrega | Códigos de verificação de e-mail |
| Cloudinary | URLs de mídia | Fotos enviadas |
| MyMemory | Traduções | Biografias e textos de projetos no idioma original |

### 3.2 Contexto técnico

Toda interação utiliza HTTPS. O frontend chama a API REST em `/api/v1` com corpos JSON e um
cookie de sessão HTTP-only. A API acessa o PostgreSQL via JDBC e os serviços externos por
meio das suas APIs HTTPS.

## 4. Estratégia de solução

| Objetivo | Abordagem |
|---|---|
| Operação simples | Um único artefato implantável, capaz de servir a API e o frontend compilado em conjunto ([ADR 0001](../adr/0001-single-deployable-monolith.md)) |
| Confidencialidade dos dados | Token de sessão em cookie HTTP-only, autoridade recalculada a partir do banco a cada requisição, tokens invalidados na troca de senha ([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md)) |
| Menor privilégio | Papel acadêmico público separado das permissões internas ([ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)) |
| Rastreabilidade | Registro de auditoria que o próprio banco torna somente de inclusão ([ADR 0006](../adr/0006-append-only-audit-log.md)) |
| Resistência a abuso | Prova de trabalho, limite de requisições por duas chaves e orçamento de e-mails nos fluxos de autenticação ([ADR 0009](../adr/0009-authentication-abuse-controls.md)) |
| Resiliência de baixo custo | Toda integração externa possui alternativa local ([ADR 0005](../adr/0005-degrade-external-integrations.md)) |
| Evolução segura | Migrações de esquema versionadas; o ORM apenas valida ([ADR 0004](../adr/0004-flyway-owns-the-schema.md)) |

## 5. Visão de blocos de construção

### 5.1 Nível 1: contêineres

| Contêiner | Tecnologia | Responsabilidade | Código |
|---|---|---|---|
| Aplicação de página única | React 19, TanStack Router e Start, Vite 7, Tailwind 4 | Interface do usuário | `laps-signal-lab/` |
| Aplicação da API | Spring Boot 3.5.16, Java 21 | API REST, segurança, regras de negócio | `laps-api/` |
| Banco de dados | PostgreSQL 16 | Estado persistente | `laps-api/src/main/resources/db/migration/` |

Diagrama: [contêineres](c4-model.md#nível-2-contêineres).

### 5.2 Nível 2: componentes da API

A API é organizada por assunto, com um pacote Java por assunto em `br.uema.laps`.

| Pacote | Responsabilidade |
|---|---|
| `member` | Membros, papéis acadêmicos, visão pública do perfil |
| `project`, `publication`, `area`, `professor` | Conteúdo de pesquisa |
| `news` | Notícias, incluindo prêmios e bolsas |
| `portal` | Autoatendimento do membro autenticado |
| `admin` | Central de Comando |
| `invite` | Convites para novos membros |
| `security` | Autenticação, sessão, permissões, limites de requisição |
| `audit`, `roletracking` | Registro de auditoria e histórico de papéis |
| `media`, `email`, `translate` | Adaptadores para serviços externos |
| `graph` | Dados da rede de colaboração |
| `config`, `web` | Configuração e entrega do frontend compilado |

As entidades persistentes são `Member`, `Project`, `Publication`, `ResearchArea`,
`Professor`, `MemberProject`, `News`, `RoleHistory`, `InviteToken` e `AuditLog`.

A API REST divide-se em três grupos:

| Grupo | Prefixo | Acesso |
|---|---|---|
| Público | `/api/v1/members`, `/projects`, `/publications`, `/areas`, `/professor`, `/graph`, `/news` | Anônimo; dados de membros filtrados por `MemberPublicView` |
| Portal | `/api/v1/me/**` | Qualquer membro autenticado, apenas sobre os próprios dados |
| Administrativo | `/api/v1/admin/**` | Membros com acesso de gestão |

A autenticação fica em `/api/v1/auth` e os convites em `/api/v1/invites`. Ambos são atendidos
por uma cadeia de filtros separada, que admite requisições anônimas. As mídias enviadas, em
`/uploads/**`, são públicas.

Diagrama: [componentes da API](c4-model.md#nível-3-componentes-da-aplicação-da-api).

### 5.3 Nível 2: frontend

Cada arquivo em `laps-signal-lab/src/routes/` corresponde a uma página. O
`src/lib/api.ts` é o cliente tipado da API.

| Rota | Página |
|---|---|
| `/` | Início |
| `/team`, `/team/$uuid` | Equipe e perfil público do membro |
| `/noticias`, `/premios-e-bolsas` | Notícias; prêmios e bolsas |
| `/projects`, `/exchange` | Projetos; intercâmbio |
| `/aboutus`, `/contact` | Sobre; contato |
| `/login`, `/join/$token` | Entrada; cadastro por convite |
| `/portal` | Portal do membro |
| `/admin` | Central de Comando |

Dois endereços redirecionam: `/news` para `/noticias`, e o antigo `/impactos` para
`/premios-e-bolsas`.

## 6. Visão de execução

### 6.1 Entrada no sistema

```mermaid
sequenceDiagram
    participant B as Navegador (SPA)
    participant A as API
    participant D as Banco de dados
    B->>A: GET /api/v1/auth/challenge
    A-->>B: desafio de prova de trabalho
    B->>B: resolve o desafio
    B->>A: POST /api/v1/auth/login (e-mail, senha, solução)
    A->>A: verifica a solução e os limites de requisição
    A->>D: carrega o membro e verifica o hash BCrypt
    A-->>B: Set-Cookie: JWT de sessão (HttpOnly, SameSite=Lax)
    Note over B,A: a cada requisição seguinte
    B->>A: requisição com cookie
    A->>D: carrega o membro, compara a versão de autenticação, resolve a autoridade
    A-->>B: resposta
```

Um membro cuja conta ainda não tem senha a define por meio de
`POST /api/v1/auth/set-password`. O endpoint responde da mesma forma, exista ou não a conta,
de modo que não pode ser usado para descobrir membros.

### 6.2 Cadastro por convite

```mermaid
sequenceDiagram
    participant Ad as Administrador
    participant A as API
    participant D as Banco de dados
    participant N as Novo membro
    Ad->>A: POST /api/v1/admin/invites
    A->>D: armazena o hash SHA-256 do token de convite
    A-->>Ad: link de convite com o token
    Ad-->>N: compartilha o link
    N->>A: GET /api/v1/invites/{token}
    A-->>N: dados do convite
    N->>A: POST /api/v1/invites/{token}/register (com prova de trabalho)
    A->>D: cria o membro e consome o convite
    A-->>N: cookie de sessão
```

### 6.3 Troca de senha

Uma troca de senha pelo membro, ou uma redefinição por um administrador, incrementa a versão
de autenticação do membro. Todo token emitido antes da alteração carrega a versão anterior e
é recusado pelo filtro de requisições.

## 7. Visão de implantação

### 7.1 Implantação atual

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| V["Vercel<br/>arquivos estáticos de<br/>laps-signal-lab/dist/client"]
    G[Branch main no GitHub] -->|workflow vercel.yml| V
```

Apenas o frontend está em produção. O backend ainda não possui host de produção; ver
[Implantação](../deployment.md).

### 7.2 Implantação prevista

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| V["Vercel: lapslab.com.br<br/>frontend dist/client"]
    U -->|HTTPS, cookie de sessão| P["Proxy reverso<br/>host do backend sob lapslab.com.br"]
    P --> A["Contêiner laps-app<br/>API Spring Boot"]
    A --> D[(PostgreSQL 16)]
    A --> M[Volume de mídia ou Cloudinary]
```

O backend é utilizado como está: a mesma imagem Docker, em um servidor institucional via
Docker Compose ou no Render via `render.yaml`. A escolha do host está em aberto
([ADR 0008](../adr/0008-static-frontend-on-vercel.md)); as duas partes são servidas sob
`lapslab.com.br` ([ADR 0010](../adr/0010-single-domain-lapslab.md)).

## 8. Conceitos transversais

**Autenticação e autorização.** A sessão é um JWT assinado em um cookie HTTP-only, válido
por uma hora por padrão (`LAPS_JWT_TTL`). O token carrega o identificador do membro e uma
versão de autenticação. A autoridade do membro (`MEMBER` ou `MANAGER`) nunca é lida do token;
ela é resolvida a cada requisição a partir de `LAPS_MANAGER_EMAILS` e da permissão
`MANAGE_PLATFORM` do membro.

**Papéis acadêmicos e permissões.** O papel público (`UNDERGRAD`, `MASTER`, `DOCTORATE`,
`COLLABORATOR`, `HEAD`) descreve a pessoa. As permissões internas (`MANAGE_PLATFORM`,
`ADVISE_PROJECTS`) descrevem o que ela pode fazer. Os papéis legados `MANAGER` e
`COORDINATOR` foram migrados na V31 e não podem mais ser atribuídos.

**Cabeçalhos de segurança.** A API define uma Content Security Policy (`default-src 'self'`,
`connect-src 'self'`, `frame-ancestors 'none'`), uma política de referência e uma política de
permissões. Eles protegem as páginas apenas quando a API as serve; um frontend hospedado
separadamente precisa declará-los por conta própria
([Implantação](../deployment.md#2-conexão-entre-frontend-e-backend)).

**Armazenamento de credenciais.** Senhas e códigos de verificação por e-mail são protegidos
com BCrypt (custo 12). Tokens de convite, longos e aleatórios, com SHA-256. A diferença é
deliberada e está documentada em `TokenHashing`.

**Identidade.** O endereço de e-mail identifica o membro. O banco garante a unicidade sem
distinção de maiúsculas (V29).

**Persistência.** O Flyway aplica as migrações versionadas na inicialização; o Hibernate
apenas valida o esquema. Cada migração começa com um cabeçalho em prosa que explica a sua
intenção e as suas consequências.

**Tratamento de erros.** Os erros são lançados como `ResponseStatusException` e
apresentados pelo `GlobalExceptionHandler`.

**Internacionalização.** Os textos da interface são escritos em português, com traduções
para inglês e francês. O MyMemory traduz automaticamente três tipos de conteúdo para os
demais idiomas: biografias informadas no cadastro por convite, biografias em português
salvas no portal ou na Central de Comando sem versão em inglês ou francês, e o título e a
descrição de projetos criados no portal. Quando a tradução não está disponível, o texto
original é mantido.

**Mídia.** As fotos são armazenadas no Cloudinary quando configurado; caso contrário, no
diretório local de mídia.

**Testes.** Os testes do backend usam JUnit 5, Mockito e AssertJ sem iniciar o Spring, com
exceção de um teste de fumaça do contexto. Cada teste possui um `@DisplayName` redigido como
um comportamento.

**Comentários no código.** Os comentários explicam por que um bloco existe e qual falha ele
evita.

## 9. Decisões arquiteturais

As decisões estão registradas como [Registros de Decisões Arquiteturais](../adr/README.md).

| ADR | Decisão | Situação |
|---|---|---|
| [0001](../adr/0001-single-deployable-monolith.md) | Monólito com artefato único | Aceita |
| [0002](../adr/0002-session-cookie-and-versioned-jwt.md) | Cookie de sessão com JWT versionado | Aceita |
| [0003](../adr/0003-academic-roles-separate-from-permissions.md) | Papéis acadêmicos separados das permissões | Aceita |
| [0004](../adr/0004-flyway-owns-the-schema.md) | O Flyway controla o esquema | Aceita |
| [0005](../adr/0005-degrade-external-integrations.md) | Integrações externas degradam em vez de falhar | Aceita |
| [0006](../adr/0006-append-only-audit-log.md) | Registro de auditoria somente de inclusão | Aceita |
| [0007](../adr/0007-news-replaces-impacts.md) | Notícias substituem o módulo de Impactos | Aceita |
| [0008](../adr/0008-static-frontend-on-vercel.md) | Frontend estático na Vercel, backend como está | Aceita, host do backend em aberto |
| [0009](../adr/0009-authentication-abuse-controls.md) | Controles contra abuso na autenticação | Aceita |
| [0010](../adr/0010-single-domain-lapslab.md) | Domínio único: lapslab.com.br | Aceita |

## 10. Requisitos de qualidade

| Qualidade | Cenário | Resposta esperada |
|---|---|---|
| Confidencialidade | O acesso de gestão de um administrador é revogado | A requisição seguinte desse membro é tratada como de um membro comum |
| Confidencialidade | Um membro troca a senha | Todas as outras sessões desse membro deixam de funcionar |
| Integridade | Alguém com acesso de proprietário ao banco tenta editar uma entrada de auditoria | O banco recusa a alteração |
| Resistência a abuso | Um script testa muitas senhas para uma conta | As requisições são bloqueadas por IP e por conta após o limite configurado (padrão de 10 por minuto) |
| Resistência a abuso | Um script solicita muitos e-mails de verificação | O envio é limitado a um a cada 60 segundos, 5 por conta por dia e 200 por dia no total |
| Operabilidade | O provedor de e-mail não está configurado | Os códigos de verificação são exibidos na tela e o fluxo se conclui |
| Manutenibilidade | Um novo mantenedor prepara o projeto | Ambiente local funcional seguindo os [Primeiros passos](../getting-started.md) |

## 11. Riscos e dívida técnica

| Item | Tipo | Impacto | Mitigação |
|---|---|---|---|
| Backend não implantado | Risco | As páginas de dados em produção não carregam conteúdo | Definir um host e conectar o frontend ([Implantação](../deployment.md)) |
| Cookie `SameSite=Lax` com frontend e backend em sites diferentes | Risco | O login falha se os dois hosts não estiverem no mesmo site | Ambos servidos sob `lapslab.com.br` ([ADR 0010](../adr/0010-single-domain-lapslab.md)); verificar na implantação |
| A V29 interrompe a inicialização se dois e-mails diferirem apenas em maiúsculas | Risco | A primeira implantação sobre dados existentes pode falhar | Executar antes a consulta de triagem da V29 |
| Cabeçalhos de segurança ausentes no frontend hospedado na Vercel | Risco | As páginas são servidas sem Content Security Policy nem proteção contra enquadramento | Declarar os cabeçalhos no `vercel.json`, com `connect-src` incluindo o endereço do backend |
| `GET /api/v1/export` é liberado anonimamente, mas nenhum endpoint o implementa | Risco | Um endpoint de exportação criado no futuro seria público por padrão | Remover a regra, ou revisá-la quando tal endpoint for criado |
| Proteção da auditoria em PostgreSQL auto-hospedado | Risco | O superusuário criado pela imagem oficial ignora a segurança por linha | O gatilho da V25 também bloqueia o superusuário |
| `laps-signal-lab/Dockerfile` (imagem nginx) copia `dist/` em vez de `dist/client` | Dívida | A imagem não serviria a aplicação; nenhum pipeline a utiliza | Corrigir ou remover |
| O lint aponta 589 erros, em sua maioria de formatação | Dívida | A etapa de lint não pode servir de critério para integração | Commit de formatação e, em seguida, correção do restante |
| Ausência de integração contínua para testes | Dívida | Regressões podem chegar à `main` | Adicionar um workflow de testes |
| Perda de mídia no plano gratuito do Render | Risco | Fotos perdidas a cada implantação sem o Cloudinary | Configurar o Cloudinary ou armazenamento persistente |
| `LAPS_TRUSTED_PROXY_HOPS` não verificado atrás de um proxy | Risco | Um cliente poderia esgotar o limite de login de todos | Verificar contra a cadeia real de proxies |
| Spring Boot 3.5 é a última linha 3.x | Dívida | Futura atualização para 4.x | Planejar a atualização |
| `/news` é encaminhada pelo `SpaController`, mas não é liberada no `SecurityConfig` | Defeito | Na implantação em imagem única, um visitante anônimo recebe 401 em `/news` (confirmado em 30/11/2026); a implantação na Vercel não é afetada | Incluir a rota na lista liberada, com um teste que solicite anonimamente cada rota da interface ([Testes](../testing.md#4-lacunas)) |
| Nenhum teste automatizado executa as migrações nem valida o mapeamento contra o PostgreSQL | Risco | Uma migração com falha ou uma divergência de mapeamento só apareceria na implantação; uma execução manual em 30/11/2026 foi bem-sucedida | Um teste ou job de CI que inicie a aplicação contra um PostgreSQL vazio ([Testes](../testing.md#4-lacunas)) |
| O registro de auditoria grava o conteúdo das requisições, que pode incluir dados pessoais, em uma tabela que proíbe exclusões | Risco | Um pedido de eliminação de dados pessoais com base na LGPD não pode ser atendido integralmente | Decidir como conciliar a eliminação com a integridade da auditoria ([Roteiro](../roadmap.md#44-governança-de-dados-pessoais-lgpd)) |
| `tasks/todo.md` defasado em relação ao código | Dívida | Documentos de planejamento informam progresso incorreto | Atualizar após a sequência de documentação |

## 12. Glossário

| Termo | Significado |
|---|---|
| Central de Comando | O console administrativo em `/admin` |
| Portal | A área de autoatendimento do membro em `/portal` |
| Papel acadêmico | Posição pública do membro: graduando, mestrando, doutorando, colaborador, coordenação |
| Permissão | Capacidade interna: `MANAGE_PLATFORM` ou `ADVISE_PROJECTS` |
| Autoridade | Nível de segurança resolvido a cada requisição: `MEMBER` ou `MANAGER` |
| Versão de autenticação | Contador armazenado por membro; incrementado para invalidar sessões anteriores |
| Prova de trabalho | Pequeno cálculo que o navegador resolve antes de requisições sensíveis, para encarecer o abuso automatizado |
| Prêmios e Bolsas | Prêmios e bolsas, publicados como notícias com etiquetas |
| SPA | Aplicação de página única, o frontend em React |
| LGPD | Lei Geral de Proteção de Dados Pessoais |

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
