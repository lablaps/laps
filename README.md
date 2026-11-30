<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="laps-signal-lab/src/assets/laps-logo1.png">
    <source media="(prefers-color-scheme: light)" srcset="laps-signal-lab/src/assets/laps-logo.png">
    <img src="laps-signal-lab/src/assets/laps-logo1.png" alt="Signals Acquistion & Processing Laboratory" width="50%">
  </picture>
</p>
<h1 align="center">
<strong>Laboratório de Aquisição e Processamento de Sinais</strong>
</h1>
Plataforma de software do laboratório: site público, portal de membros e Central de Comando.
@ Universidade Estadual do Maranhão

**Documentação completa:** [Português (Brasil)](docs/pt-br/README.md) · [English](docs/README.md)

## Sumário

* [Visão geral](#visão-geral)
* [Funcionalidades](#funcionalidades)
* [Arquitetura](#arquitetura)
* [Stack tecnológica](#stack-tecnológica)
* [Estrutura do projeto](#estrutura-do-projeto)
* [Primeiros passos](#primeiros-passos)
* [Documentação da API](#documentação-da-api)
* [Esquema do banco de dados](#esquema-do-banco-de-dados)
* [Autenticação e segurança](#autenticação-e-segurança)
* [Testes](#testes)
* [Roteiro](#roteiro)
* [Contribuição](#contribuição)
* [Licença](#licença)

## Visão geral

A plataforma apresenta o laboratório ao público (equipe, projetos, publicações e notícias),
oferece a cada membro um portal para manter o próprio perfil e dá à coordenação uma Central
de Comando para gerir membros e conteúdo. A interface é escrita em português, com traduções
para inglês e francês.

| Aspecto | Situação atual |
|---|---|
| Endereço previsto | `lapslab.com.br`, para frontend e backend ([ADR 0010](docs/pt-br/adr/0010-single-domain-lapslab.md)) |
| Em produção | Apenas o frontend compilado, como arquivos estáticos na Vercel |
| Backend | Ainda não implantado ([Implantação](docs/pt-br/deployment.md)) |
| Dados pessoais | Registros de membros sujeitos à LGPD (Lei nº 13.709/2018) |

## Funcionalidades

**Site público**

* Equipe organizada por papel acadêmico, com perfil individual: interesses de pesquisa,
  publicações, prêmios e bolsas; a rede de colaboração é uma visão secundária.
* Projetos, notícias por categoria (prêmio, bolsa, nacional, internacional), prêmios e bolsas,
  intercâmbio, sobre o laboratório e contato.
* Publicações de cada membro no seu perfil; a API oferece, além disso, busca por texto,
  período, membro, tipo e presença de DOI.

**Portal do membro**

* Edição do perfil, das áreas e interesses de pesquisa, dos links e da visibilidade de cada
  contato.
* Foto de perfil, troca de senha e verificação do e-mail por código.
* Submissão de publicações à moderação; vínculo a projetos e criação de projetos com
  orientador.

**Central de Comando**

* Cadastro de membros e convites, papéis acadêmicos com histórico e concessão de acesso de
  gestão.
* Redefinição de senha com senha temporária e revogação das sessões.
* Publicações com vínculos de autoria e moderação de submissões; projetos e participantes;
  notícias.
* Registro de auditoria das ações administrativas.

## Arquitetura

Um único artefato implantável: a API Spring Boot também serve a aplicação de página única
compilada ([ADR 0001](docs/pt-br/adr/0001-single-deployable-monolith.md)). Os dois podem
também ser implantados separadamente, como hoje, com o frontend na Vercel
([ADR 0008](docs/pt-br/adr/0008-static-frontend-on-vercel.md)).

```mermaid
flowchart LR
    user["<b>Visitante, membro<br/>ou administrador</b>"]
    spa["<b>Aplicação de página única</b><br/>React 19"]
    api["<b>API</b><br/>Spring Boot 3.5, Java 21"]
    db[("<b>PostgreSQL 16</b>")]
    ext["<b>Serviços externos opcionais</b><br/>Cloudinary<br/>Brevo ou Resend<br/>MyMemory"]

    user -- "HTTPS" --> spa
    spa -- "JSON, cookie de sessão" --> api
    api -- "JDBC" --> db
    api -- "HTTPS" --> ext

    classDef person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class user person
    class spa,api,db container
    class ext external
```

Descrição completa: [arquitetura em arc42](docs/pt-br/architecture/README.md) e
[diagramas C4](docs/pt-br/architecture/c4-model.md).

## Stack tecnológica

| Camada | Tecnologias |
|---|---|
| Backend | Java 21, Spring Boot 3.5 (Web, Data JPA, Security, Validation, Actuator), JJWT, Lombok |
| Dados | PostgreSQL 16, Flyway, Hibernate (`ddl-auto: validate`) |
| Frontend | React 19, TypeScript 5.8, Vite 7, TanStack Router, Start e Query, Tailwind CSS 4, shadcn/ui e Radix, react-hook-form e Zod |
| Visualização | Recharts, d3-force, Framer Motion |
| Integrações | Cloudinary (mídia), Brevo ou Resend (e-mail), MyMemory (tradução) |
| Testes | JUnit 5, Mockito, AssertJ, H2 |
| Implantação | Docker e Docker Compose, Render (blueprint), Vercel (frontend estático), GitHub Actions |

## Estrutura do projeto

```
laps/
├── laps-api/            API Spring Boot; também serve o frontend compilado
├── laps-signal-lab/     Aplicação de página única em React
├── docs/                Documentação em inglês; docs/pt-br/ em português
├── tasks/               Planejamento de trabalho
├── Dockerfile           Build em três estágios: frontend, Maven, execução
├── docker-compose.yml   Aplicação e PostgreSQL, para uso local ou próprio
├── render.yaml          Blueprint do Render
└── vercel.json          Publicação do frontend estático na Vercel
```

## Primeiros passos

```bash
cp .env.example .env          # preencha as variáveis
docker compose up --build -d  # aplicação em http://localhost:8080
```

O modo de desenvolvimento, com recarga automática, e a criação do primeiro administrador estão
em [Primeiros passos](docs/pt-br/getting-started.md).

## Documentação da API

API REST sob `/api/v1`, em JSON, com sessão em cookie.

| Grupo | Caminhos | Acesso |
|---|---|---|
| Leituras públicas | `/members`, `/projects`, `/publications`, `/areas`, `/professor`, `/graph`, `/news` | Anônimo |
| Autenticação e convites | `/auth/**`, `/invites/**` | Anônimo, com prova de trabalho |
| Portal do membro | `/me/**` | Membro |
| Central de Comando | `/admin/**` | Administrador |

Lista completa dos endpoints, formato de erros e paginação:
[Referência da API](docs/pt-br/api-reference.md).

## Esquema do banco de dados

PostgreSQL 16 com 17 tabelas, criadas e evoluídas por 35 migrações Flyway
([ADR 0004](docs/pt-br/adr/0004-flyway-owns-the-schema.md)). A tabela `member` é o centro do
modelo; publicações, projetos, áreas de pesquisa e notícias se ligam a ela por tabelas de
associação. Diagramas entidade e relacionamento, domínios de valores e inventário de dados
pessoais: [Esquema do banco de dados](docs/pt-br/database-schema.md).

## Autenticação e segurança

* Sessão em cookie `HttpOnly`, `Secure` e `SameSite=Lax`, com JWT de uma hora e versão que
  permite revogar todas as sessões ([ADR 0002](docs/pt-br/adr/0002-session-cookie-and-versioned-jwt.md)).
* Papel acadêmico separado das permissões de gestão; a autoridade é recalculada a partir do
  banco a cada requisição ([ADR 0003](docs/pt-br/adr/0003-academic-roles-separate-from-permissions.md)).
* Prova de trabalho, limites de requisição por IP e por conta, e orçamento de envio de
  e-mails ([ADR 0009](docs/pt-br/adr/0009-authentication-abuse-controls.md)).
* Senhas e códigos com BCrypt; tokens de convite com SHA-256.
* Registro de auditoria que o banco só permite ampliar ([ADR 0006](docs/pt-br/adr/0006-append-only-audit-log.md)).

Vulnerabilidades devem ser relatadas conforme o [`SECURITY.md`](SECURITY.md), nunca por issue
pública.

## Testes

O backend tem 177 testes automatizados, que não exigem banco de dados:

```bash
cd laps-api && mvn -Dskip.frontend=true test
```

O frontend é verificado por checagem de tipos, lint e build. Ainda não há integração
contínua para testes. Cobertura, lacunas e situação atual: [Testes](docs/pt-br/testing.md).

## Roteiro

O [Roteiro](docs/pt-br/roadmap.md) organiza a evolução da plataforma em três horizontes:

1. **Estabilizar e implantar:** correções de segurança, integração contínua e implantação do
   backend sob `lapslab.com.br`.
2. **Concluir o trabalho planejado:** página da equipe, ingresso a partir do e-mail,
   Google Acadêmico, limpeza de legado e atualização para o Spring Boot 4.
3. **Direções de crescimento:** trajetória acadêmica e orientação, metadados bibliográficos
   por DOI e ORCID, relatórios institucionais, governança de dados pessoais e acessibilidade.

O roteiro também reúne os princípios que orientam o trabalho de futuros desenvolvedores.

## Contribuição

Alterações chegam à `main` por branch e pull request revisado; todo push na `main` publica o
frontend. Fluxo, convenções de código e de documentação: [Contribuição](docs/pt-br/contributing.md).

## Licença

O repositório ainda não declara uma licença. Sem licença explícita, os direitos autorais
permanecem reservados aos autores, e o código não pode ser reutilizado por terceiros. A
escolha de uma licença cabe à coordenação do laboratório, em acordo com a UEMA.
