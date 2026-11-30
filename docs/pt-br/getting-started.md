# Primeiros Passos

**Idioma:** [English](../getting-started.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

A plataforma pode ser executada localmente de dois modos. O **modo de desenvolvimento**
executa a API e o frontend como processos separados, com recarga automática. O **modo de
pilha completa** executa a imagem de produção e um banco PostgreSQL por meio do Docker
Compose. Os dois leem a configuração de um arquivo `.env` derivado de
[`.env.example`](../../.env.example).

## 1. Pré-requisitos

| Ferramenta | Versão | Finalidade |
|---|---|---|
| JDK | 21 | Compilar e executar a API (`laps-api`) |
| Maven | 3.9, ou o `mvnw` incluído | Build e testes da API |
| Node.js | 20 ou 22 | Build e servidor de desenvolvimento do frontend (`laps-signal-lab`) |
| PostgreSQL | 16 | Banco de dados (apenas no modo de desenvolvimento) |
| Docker com Compose | atual | Apenas no modo de pilha completa |

O frontend usa **npm** (`package-lock.json`). O arquivo `bun.lock` está presente, mas não é
usado por nenhum caminho de build ou implantação.

## 2. Configuração

```bash
cp .env.example .env
```

O `.env.example` é a lista oficial de variáveis. O conjunto mínimo é:

| Variável | Significado |
|---|---|
| `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` | Acesso ao PostgreSQL |
| `LAPS_JWT_SECRET` | Chave que assina os tokens de sessão |
| `LAPS_MANAGER_EMAILS` | Endereços com acesso à Central de Comando |

A API importa um arquivo `.env` do seu **diretório de trabalho** quando ele existe
(`spring.config.import: optional:file:.env[.properties]`). O Docker Compose lê o arquivo na
raiz do repositório. O arquivo nunca deve ser versionado; os dois `.gitignore` o excluem.

As integrações externas são opcionais. Cada uma passa a um comportamento mais simples quando
não está configurada ([ADR 0005](adr/0005-degrade-external-integrations.md)):

| Integração | Variáveis | Comportamento na ausência |
|---|---|---|
| Cloudinary (mídia) | `CLOUDINARY_*` | Arquivos gravados em disco local (`LAPS_MEDIA_DIR`) |
| Brevo ou Resend (e-mail) | `LAPS_EMAIL_*` | Códigos de verificação exibidos na tela |
| MyMemory (tradução de biografias e de textos de projetos) | `LAPS_TRANSLATE_*` | O texto original é mantido |

## 3. Modo de desenvolvimento

**Banco de dados.** Sem `.env`, a API se conecta ao banco `lapsnew` em `localhost:5432` com
o usuário `postgres`. O Flyway cria o esquema na primeira inicialização.

**API** (porta 8080). Iniciada pelo Maven, a API usa `laps-api/` como diretório de trabalho,
de modo que o `.env` da raiz do repositório não é lido. Crie um link uma única vez:

```bash
ln -s ../.env laps-api/.env      # uma vez, a partir da raiz; copiar também funciona
cd laps-api
mvn -Dskip.frontend=true spring-boot:run
```

A opção `-Dskip.frontend=true` é obrigatória no trabalho com o backend. Sem ela, o build do
Maven executa `npm ci` no módulo do frontend e apaga o seu `node_modules`.

**Frontend** (porta 5173):

```bash
cd laps-signal-lab
npm ci
npm run dev
```

Em desenvolvimento, o frontend chama a API em `http://<host>:8080`. Defina `VITE_API_BASE`
para usar outra API.

## 4. Modo de pilha completa

```bash
docker compose up --build -d
```

Dois contêineres são iniciados: `laps-db` (PostgreSQL 16) e `laps-app` (a API servindo o
frontend compilado). A aplicação responde em `http://localhost:8080`, ou em `APP_HOST_PORT`
quando definida. As mídias enviadas persistem no volume `laps-uploads`.

## 5. Primeiro administrador

Em um banco vazio, defina `LAPS_BOOTSTRAP_EMAIL`, `LAPS_BOOTSTRAP_FULL_NAME`,
`LAPS_BOOTSTRAP_SLUG` e `LAPS_BOOTSTRAP_PASSWORD`, e inclua o mesmo endereço em
`LAPS_MANAGER_EMAILS`. Na inicialização, o `BootstrapAdminRunner` cria a conta caso ela não
exista. Os demais membros ingressam por convite emitido na Central de Comando.

## 6. Verificação

Não há integração contínua para testes. Execute os passos abaixo antes de integrar qualquer
alteração:

```bash
cd laps-api && mvn -Dskip.frontend=true test     # não requer banco de dados

cd laps-signal-lab
npx tsc --noEmit                                  # verificação de tipos
npm run lint
npm run build
```

Situação no momento desta redação: a suíte do backend passa (177 testes) e a verificação de
tipos passa. O `npm run lint` aponta 589 erros, dos quais 576 são de formatação e se resolvem
com `npm run lint -- --fix`; um commit de formatação está pendente
([riscos](architecture/README.md#11-riscos-e-dívida-técnica)).

## Próximos documentos

[Arquitetura](architecture/README.md) · [Implantação](deployment.md)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
