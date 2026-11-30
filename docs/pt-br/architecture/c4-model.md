# Modelo C4

**Idioma:** [English](../../architecture/c4-model.md) · Português (Brasil) · [Descrição da arquitetura](README.md)

Esta página apresenta a plataforma nos três primeiros níveis do
[modelo C4](https://c4model.com): contexto do sistema, contêineres e componentes. Cada
diagrama é seguido de um breve guia de leitura. A descrição narrativa de cada elemento está
na [descrição da arquitetura em arc42](README.md).

Os diagramas usam a sintaxe C4 do Mermaid, renderizada diretamente pelo GitHub.

## Nível 1: Contexto do sistema

Quem utiliza a plataforma e de quais sistemas externos ela depende.

```mermaid
C4Context
    title Contexto do sistema: plataforma LAPS

    Person(visitor, "Visitante", "Leitor público: futuros alunos, pesquisadores, parceiros institucionais")
    Person(member, "Membro do laboratório", "Graduando, mestrando, doutorando, colaborador, coordenação")
    Person(admin, "Administrador", "Membro com acesso de gestão à Central de Comando")

    System(laps, "Plataforma LAPS", "Site público, portal de membros e Central de Comando")

    System_Ext(cloudinary, "Cloudinary", "Armazenamento e entrega de mídia")
    System_Ext(email, "Brevo ou Resend", "E-mail transacional")
    System_Ext(translate, "MyMemory", "Tradução automática PT para EN e FR")

    Rel(visitor, laps, "Consulta equipe, projetos, publicações, notícias", "HTTPS")
    Rel(member, laps, "Mantém o próprio perfil e contribuições", "HTTPS")
    Rel(admin, laps, "Gerencia membros, convites, publicações, notícias", "HTTPS")
    Rel(laps, cloudinary, "Armazena fotos", "HTTPS, opcional")
    Rel(laps, email, "Envia códigos de verificação", "HTTPS, opcional")
    Rel(laps, translate, "Traduz textos", "HTTPS, opcional")
```

**Guia de leitura.** Três papéis humanos compartilham um único sistema. Os três sistemas
externos são opcionais: quando um deles não está configurado, a plataforma continua
funcionando com comportamento reduzido ([ADR 0005](../adr/0005-degrade-external-integrations.md)).

## Nível 2: Contêineres

As unidades implantáveis e executáveis que compõem a plataforma.

```mermaid
C4Container
    title Contêineres: plataforma LAPS

    Person(user, "Visitante, membro ou administrador")

    System_Boundary(laps, "Plataforma LAPS") {
        Container(spa, "Aplicação de página única", "React 19, TanStack Router, Vite 7", "Interface em PT, EN e FR. Compilada para arquivos estáticos em dist/client")
        Container(api, "Aplicação da API", "Spring Boot 3.5, Java 21", "API REST em /api/v1. Autenticação, autorização, regras de negócio. Pode também servir a SPA compilada")
        ContainerDb(db, "Banco de dados", "PostgreSQL 16", "Membros, projetos, publicações, notícias, convites, auditoria. Esquema gerido pelo Flyway")
        Container(media, "Diretório de mídia", "Sistema de arquivos local", "Fotos enviadas quando o Cloudinary não está configurado")
    }

    System_Ext(ext, "Serviços externos", "Cloudinary, Brevo ou Resend, MyMemory")

    Rel(user, spa, "Utiliza", "HTTPS")
    Rel(spa, api, "Chama", "JSON sobre HTTPS, cookie de sessão")
    Rel(api, db, "Lê e grava", "JDBC")
    Rel(api, media, "Grava arquivos")
    Rel(api, ext, "Chama", "HTTPS")
```

**Guia de leitura.** A SPA e a API são contêineres distintos, que podem ser empacotados em
uma única imagem ([ADR 0001](../adr/0001-single-deployable-monolith.md)) ou implantados
separadamente ([ADR 0008](../adr/0008-static-frontend-on-vercel.md)). Hoje apenas a SPA está
implantada.

## Nível 3: Componentes da aplicação da API

Os principais componentes da API, agrupados por pacote Java em `br.uema.laps`.

```mermaid
C4Component
    title Componentes: aplicação da API

    Container(spa, "Aplicação de página única", "React")
    ContainerDb(db, "Banco de dados", "PostgreSQL")

    Container_Boundary(api, "Aplicação da API") {
        Component(public, "API pública de leitura", "member, project, publication, area, graph, news", "Leituras sem autenticação; dados de membros filtrados por MemberPublicView")
        Component(portal, "API do portal", "portal, media", "Autoatendimento em /api/v1/me para o membro autenticado")
        Component(console, "API administrativa", "admin, invite, news", "Central de Comando em /api/v1/admin")
        Component(security, "Segurança", "security, config", "Login, prova de trabalho, limites de requisição, cookie JWT, autoridade por requisição")
        Component(audit, "Auditoria e histórico de papéis", "audit, roletracking", "Registro de auditoria somente de inclusão e histórico de papéis acadêmicos")
        Component(integrations, "Integrações", "media, email, translate", "Adaptadores com alternativas locais")
    }

    Rel(spa, public, "GET", "JSON")
    Rel(spa, portal, "Chama", "JSON, cookie")
    Rel(spa, console, "Chama", "JSON, cookie")
    Rel(security, portal, "Autentica")
    Rel(security, console, "Autoriza MANAGER")
    Rel(console, audit, "Registra alterações")
    Rel(public, db, "Lê")
    Rel(portal, db, "Lê e grava")
    Rel(console, db, "Lê e grava")
    Rel(audit, db, "Apenas insere")
    Rel(portal, integrations, "Utiliza")
    Rel(console, integrations, "Utiliza")
```

**Guia de leitura.** Toda requisição passa pelo componente de segurança, que identifica o
membro pelo cookie de sessão e recalcula a sua autoridade a partir do banco a cada requisição
([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md),
[ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)). Alterações
administrativas, como redefinições de senha e mudanças de papel, são gravadas no registro de
auditoria, que o banco só permite ampliar ([ADR 0006](../adr/0006-append-only-audit-log.md)).

*Conferido contra o commit `fc0730fb` (30/11/2026).*
