# Modelo C4

**Idioma:** [English](../../architecture/c4-model.md) · Português (Brasil) · [Descrição da arquitetura](README.md)

Esta página apresenta a plataforma nos três primeiros níveis do
[modelo C4](https://c4model.com): contexto do sistema, contêineres e componentes. Cada
diagrama é seguido de um breve guia de leitura. A descrição narrativa de cada elemento está
na [descrição da arquitetura em arc42](README.md).

**Notação.** Os diagramas seguem as convenções do C4 e são desenhados como fluxogramas
Mermaid, renderizados diretamente pelo GitHub. A sintaxe C4 própria do Mermaid não foi usada:
ela é experimental, e o seu posicionamento automático sobrepõe rótulos neste nível de
detalhe.

| Elemento | Representação |
|---|---|
| Pessoa | Caixa azul-escura |
| Sistema de software descrito | Caixa azul |
| Contêiner | Caixa azul-média; cilindro para banco de dados |
| Componente | Caixa azul-clara |
| Sistema externo | Caixa cinza |
| Fronteira de sistema ou contêiner | Contorno tracejado |

Cada caixa informa o nome do elemento, o seu tipo entre colchetes e, quando útil, a
tecnologia e a responsabilidade. Cada seta informa a interação e, entre colchetes, o
protocolo.

## Nível 1: Contexto do sistema

Quem utiliza a plataforma e de quais sistemas externos ela depende.

```mermaid
flowchart TB
    visitor["<b>Visitante</b><br/>[Pessoa]<br/>Futuros alunos, pesquisadores,<br/>parceiros institucionais"]
    member["<b>Membro do laboratório</b><br/>[Pessoa]<br/>Graduando, mestrando, doutorando,<br/>colaborador, coordenação"]
    admin["<b>Administrador</b><br/>[Pessoa]<br/>Membro com acesso de gestão<br/>à Central de Comando"]
    laps["<b>Plataforma LAPS</b><br/>[Sistema de software]<br/>Site público, portal de membros<br/>e Central de Comando"]
    cloudinary["<b>Cloudinary</b><br/>[Sistema externo]<br/>Armazenamento e entrega de mídia"]
    email["<b>Brevo ou Resend</b><br/>[Sistema externo]<br/>E-mail transacional"]
    translate["<b>MyMemory</b><br/>[Sistema externo]<br/>Tradução automática<br/>entre PT, EN e FR"]

    visitor -- "Consulta as páginas públicas<br/>[HTTPS]" --> laps
    member -- "Mantém o próprio perfil<br/>[HTTPS]" --> laps
    admin -- "Gerencia membros e conteúdo<br/>[HTTPS]" --> laps
    laps -- "Armazena fotos<br/>[HTTPS, opcional]" --> cloudinary
    laps -- "Envia códigos de verificação<br/>[HTTPS, opcional]" --> email
    laps -- "Traduz biografias<br/>e textos de projetos<br/>[HTTPS, opcional]" --> translate

    classDef person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class visitor,member,admin person
    class laps system
    class cloudinary,email,translate external
```

**Guia de leitura.** Três papéis humanos compartilham um único sistema. Os três sistemas
externos são opcionais: quando um deles não está configurado, a plataforma continua
funcionando com comportamento reduzido ([ADR 0005](../adr/0005-degrade-external-integrations.md)).

## Nível 2: Contêineres

As unidades implantáveis e executáveis que compõem a plataforma.

```mermaid
flowchart TB
    user["<b>Visitante, membro ou administrador</b><br/>[Pessoa]"]

    subgraph laps["Plataforma LAPS (sistema de software)"]
        spa["<b>Aplicação de página única</b><br/>[Contêiner: React 19]<br/>Interface em PT, EN e FR,<br/>compilada para arquivos estáticos em dist/client"]
        api["<b>Aplicação da API</b><br/>[Contêiner: Spring Boot 3.5, Java 21]<br/>API REST em /api/v1: autenticação,<br/>autorização, regras de negócio"]
        db[("<b>Banco de dados</b><br/>[Contêiner: PostgreSQL 16]<br/>Esquema gerido pelo Flyway")]
        media["<b>Diretório de mídia</b><br/>[Contêiner: sistema de arquivos]<br/>Fotos, quando o Cloudinary<br/>não está configurado"]
    end

    ext["<b>Serviços externos</b><br/>[Sistemas externos]<br/>Cloudinary, Brevo ou Resend, MyMemory"]

    user -- "Utiliza<br/>[HTTPS]" --> spa
    spa -- "Chama<br/>[JSON sobre HTTPS, cookie de sessão]" --> api
    api -- "Lê e grava<br/>[JDBC]" --> db
    api -- "Grava arquivos" --> media
    api -- "Chama<br/>[HTTPS]" --> ext

    classDef person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class user person
    class spa,api,db,media container
    class ext external
    style laps fill:none,stroke:#888888,stroke-dasharray:6 4
```

**Guia de leitura.** A aplicação de página única e a API são contêineres distintos. Podem ser
empacotadas em uma única imagem ([ADR 0001](../adr/0001-single-deployable-monolith.md)) ou
implantadas separadamente ([ADR 0008](../adr/0008-static-frontend-on-vercel.md)). No momento
desta redação, apenas a aplicação de página única está implantada.

## Nível 3: Componentes da aplicação da API

Os principais componentes da API, agrupados por pacote Java em `br.uema.laps`.

```mermaid
flowchart TB
    spa["<b>Aplicação de página única</b><br/>[Contêiner: React 19]"]

    subgraph api["Aplicação da API (contêiner: Spring Boot 3.5)"]
        security["<b>Cadeia de filtros de segurança</b><br/>[Componente: security, config]<br/>Prova de trabalho, limites de requisição,<br/>cookie JWT, autoridade resolvida a cada requisição"]
        public["<b>API pública de leitura</b><br/>[Componente: member, project, publication,<br/>area, professor, graph, news]<br/>Leituras anônimas; dados de membros<br/>filtrados por MemberPublicView"]
        portal["<b>API do portal</b><br/>[Componente: portal, media]<br/>Autoatendimento em /api/v1/me"]
        console["<b>API administrativa</b><br/>[Componente: admin, invite, news]<br/>Central de Comando em /api/v1/admin"]
        audit["<b>Auditoria e histórico de papéis</b><br/>[Componente: audit, roletracking]<br/>Registro de auditoria somente de inclusão,<br/>histórico de papéis acadêmicos"]
        integrations["<b>Integrações</b><br/>[Componente: media, email, translate]<br/>Adaptadores com alternativas locais"]
    end

    db[("<b>Banco de dados</b><br/>[Contêiner: PostgreSQL 16]")]

    spa -- "Toda requisição<br/>[JSON, cookie de sessão]" --> security
    security -- "Anônima" --> public
    security -- "MEMBER ou MANAGER" --> portal
    security -- "Apenas MANAGER" --> console
    console -- "Registra alterações" --> audit
    portal -- "Utiliza" --> integrations
    console -- "Utiliza" --> integrations
    public -- "Lê" --> db
    portal -- "Lê e grava" --> db
    console -- "Lê e grava" --> db
    audit -- "Apenas insere" --> db

    classDef container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef component fill:#85bbf0,stroke:#5d82a8,color:#000000
    class spa,db container
    class security,public,portal,console,audit,integrations component
    style api fill:none,stroke:#888888,stroke-dasharray:6 4
```

**Guia de leitura.** Toda requisição passa pela cadeia de filtros de segurança. Ela
identifica o membro pelo cookie de sessão e recalcula a sua autoridade a partir do banco a
cada requisição ([ADR 0002](../adr/0002-session-cookie-and-versioned-jwt.md),
[ADR 0003](../adr/0003-academic-roles-separate-from-permissions.md)). Alterações
administrativas, como redefinições de senha e mudanças de papel, são gravadas no registro de
auditoria, que o banco só permite ampliar ([ADR 0006](../adr/0006-append-only-audit-log.md)).
A entrada no sistema e o cadastro por convite são tratados por uma cadeia de filtros
separada e permissiva, descrita na [visão de execução](README.md#6-visão-de-execução).

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
