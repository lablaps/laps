# LAPS

**Laboratório de Aquisição e Processamento de Sinais**, Universidade Estadual do Maranhão.

Este repositório contém a plataforma de software do laboratório: o site público, o portal de
membros e a Central de Comando. A plataforma é composta por uma API Spring Boot 3.5 (Java 21)
e uma aplicação de página única em React 19, com dados em PostgreSQL.

## Documentação

| Idioma | Índice |
|---|---|
| Português (Brasil) | [docs/pt-br/README.md](docs/pt-br/README.md) |
| English | [docs/README.md](docs/README.md) |

Pontos de entrada principais:

| Tema | Português | English |
|---|---|---|
| Primeiros passos | [getting-started.md](docs/pt-br/getting-started.md) | [getting-started.md](docs/getting-started.md) |
| Arquitetura (arc42) | [architecture/README.md](docs/pt-br/architecture/README.md) | [architecture/README.md](docs/architecture/README.md) |
| Modelo C4 | [architecture/c4-model.md](docs/pt-br/architecture/c4-model.md) | [architecture/c4-model.md](docs/architecture/c4-model.md) |
| Decisões arquiteturais | [adr/README.md](docs/pt-br/adr/README.md) | [adr/README.md](docs/adr/README.md) |
| Implantação | [deployment.md](docs/pt-br/deployment.md) | [deployment.md](docs/deployment.md) |

## Situação atual

Endereço: [lapslab.com.br](https://lapslab.com.br). Apenas o frontend compilado está publicado,
como arquivos estáticos na Vercel. O backend
ainda não foi implantado; ver [Implantação](docs/pt-br/deployment.md).

## Início rápido

```bash
cp .env.example .env          # preencha as variáveis
docker compose up --build -d  # aplicação em http://localhost:8080
```

Detalhes em [Primeiros passos](docs/pt-br/getting-started.md).

## Segurança

Vulnerabilidades devem ser relatadas conforme o [`SECURITY.md`](SECURITY.md), nunca por
issue pública.
