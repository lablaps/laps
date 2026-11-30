# Documentação da Plataforma LAPS

**Idioma:** [English](../README.md) · Português (Brasil)

Esta documentação descreve a plataforma de software do LAPS (Laboratório de Aquisição e
Processamento de Sinais) da Universidade Estadual do Maranhão: o site público, o portal de
membros e a Central de Comando.

## Visão geral

| Aspecto | Situação atual |
|---|---|
| Arquitetura | Artefato único: uma API Spring Boot 3.5 (Java 21) que também serve uma aplicação de página única em React 19 |
| Dados | PostgreSQL 16, esquema versionado pelo Flyway (35 migrações) |
| Produção | Apenas o frontend compilado (`laps-signal-lab/dist/client`) está publicado, como arquivos estáticos na Vercel. O backend ainda não foi implantado. |
| Idiomas | Interface em português, com traduções para inglês e francês |
| Dados pessoais | Os registros de membros estão sujeitos à LGPD (Lei nº 13.709/2018) |

## Percursos de leitura

Os documentos estão ordenados do geral para o específico. Aprofunde-se apenas até onde a sua
função exigir.

| Leitor | Comece por | Em seguida |
|---|---|---|
| Orientador, leitor institucional | [Visão da arquitetura](architecture/README.md#1-introdução-e-objetivos) | [Decisões arquiteturais](adr/README.md), [Roteiro](roadmap.md) |
| Mantenedor, desenvolvedor | [Primeiros passos](getting-started.md) | [Arquitetura](architecture/README.md), [Referência da API](api-reference.md), [Esquema do banco de dados](database-schema.md), [Testes](testing.md), [Contribuição](contributing.md) |
| Operador | [Implantação](deployment.md) | [Riscos e dívida técnica](architecture/README.md#11-riscos-e-dívida-técnica) |

## Estrutura

```
docs/pt-br/
├── README.md              Este índice
├── getting-started.md     Ambiente local e verificação
├── deployment.md          Situação da produção e caminhos de implantação
├── api-reference.md       Endpoints, erros e paginação
├── database-schema.md     Tabelas, relações e domínios de valores
├── testing.md             Suíte de testes, verificações e lacunas
├── contributing.md        Fluxo de trabalho e convenções
├── roadmap.md             Horizontes e direções para o trabalho futuro
├── architecture/
│   ├── README.md          Descrição da arquitetura (arc42)
│   └── c4-model.md        Diagramas C4: contexto, contêineres, componentes
└── adr/                   Registros de decisões arquiteturais
```

Os documentos históricos ([`../archive/`](../archive/)) e os planos de implementação
([`../superpowers/`](../superpowers/)) existem em uma só versão e não são traduzidos.

## Documentos relacionados

* [`SECURITY.md`](../../SECURITY.md): política de relato de vulnerabilidades (em inglês)
* [`CLAUDE.md`](../../CLAUDE.md): resumo técnico para agentes de IA (em inglês)
* [`laps-signal-lab/DESIGN.md`](../../laps-signal-lab/DESIGN.md): diretrizes visuais (em inglês)

## Manutenção

Cada afirmação técnica destes documentos foi conferida contra o código-fonte no commit
indicado ao final de cada página. Uma mudança de comportamento descrita em um documento deve
atualizá-lo, nos dois idiomas, na mesma alteração.
