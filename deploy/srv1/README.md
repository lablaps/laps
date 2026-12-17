# Deploy srv1 — site LAPS

Stack split do site LAPS para o srv1, substituindo o deploy anterior na Vercel:

- **laps-front** — nginx servindo o SPA estático (build Vite). O Traefik
  roteia `/api/` e `/uploads/` direto para a API, no mesmo host.
- **laps-api** — Spring Boot (Java 21). Fica na `uemaia-edge` (para o front
  alcançá-la) e na `laps-internal` (para falar com o banco).
- **laps-db** — Postgres 16 dedicado, somente na `laps-internal`, sem porta
  publicada no host.

Os Dockerfiles usados são os existentes no repo (`laps-signal-lab/Dockerfile`
e `laps-api/Dockerfile`); este diretório só define a orquestração.

## Pré-requisitos no srv1

1. Checkout deste repo em `/opt/uemaia/src/laps`.
2. Env file em `/etc/portal-proplad/laps.env` (dono `root:deployer`, modo
   `0640`), criado a partir de [`deploy/srv1/.env.example`](.env.example) com
   os valores reais preenchidos. É esse arquivo que o compose lê (interpolação
   do banco e `env_file` da API) — nunca commite a versão real.
3. Rede externa `uemaia-edge` já existente no host (criada pelo stack de edge).
4. Rotas do Traefik e registro DNS de `lapslab.com.br` vêm do repo `devops`
   (PR companion) — este stack não publica porta no host.

Diretórios de dados (bind mounts, criados/gerenciados no host):
`/opt/uemaia/data/laps/postgres` e `/opt/uemaia/data/laps/uploads`.

## Comandos

A partir do checkout em `/opt/uemaia/src/laps`:

Build e deploy são feitos pelo workflow `build-srv1.yml` do Actions
(builda as imagens e as envia ao srv1 — nunca buildar no host). Comandos
manuais úteis, a partir do checkout em `/opt/uemaia/src/laps`:

```bash
docker compose --env-file /etc/portal-proplad/laps.env -f deploy/srv1/compose.yml ps
docker compose --env-file /etc/portal-proplad/laps.env -f deploy/srv1/compose.yml logs -f
docker compose --env-file /etc/portal-proplad/laps.env -f deploy/srv1/compose.yml up -d
```

## Smoke pós-deploy

```bash
# API saudável (actuator, via container)
docker exec laps-api curl -fs http://127.0.0.1:8080/actuator/health

# Front respondendo já com o Host de produção (via Traefik local)
curl -i -H "Host: lapslab.com.br" http://127.0.0.1/
```

## Observações

- **O banco começa vazio**: o Flyway aplica as migrations `V1+` e cria o
  schema no primeiro boot; o conteúdo (páginas, membros, mídia) é cadastrado
  depois, via painel admin — o primeiro acesso usa o bootstrap
  (`LAPS_BOOTSTRAP_*` no env file).
- **Rollback**: `docker compose ... down` derruba os containers, mas os bind
  mounts em `/opt/uemaia/data/laps/` persistem — banco e uploads não são
  tocados por um `down`. Para voltar, basta subir de novo com `up -d`.
