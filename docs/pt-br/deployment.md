# Implantação

**Idioma:** [English](../deployment.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

O modelo de implantação separa as duas partes da plataforma
([ADR 0008](adr/0008-static-frontend-on-vercel.md)). O **frontend** é distribuído como o build
estático compilado em `laps-signal-lab/dist/client` e publicado na Vercel. Os serviços de
**backend** são utilizados como estão: a aplicação Spring Boot e o seu banco PostgreSQL, sem
modificações, em um host ainda a ser definido.

No momento desta redação, apenas o frontend está publicado. Até que o backend seja implantado
e o frontend aponte para ele, as páginas que dependem de dados (equipe, notícias, portal,
Central de Comando) não conseguem carregá-los.

| Componente | Local | Publicação |
|---|---|---|
| Frontend (`dist/client`) | Vercel, arquivos estáticos; endereço previsto `lapslab.com.br` | Automática a cada push na `main` |
| API (backend) | Não implantada | Ver seção 3 |
| PostgreSQL | Não implantado | Junto com a API |

## 1. Frontend na Vercel

O workflow [`.github/workflows/vercel.yml`](../../.github/workflows/vercel.yml) é executado a
cada push na `main`, ou manualmente. Ele instala o Node 22, obtém as configurações do projeto
na Vercel, compila e publica em produção. O endereço resultante é registrado no resumo da
execução no GitHub Actions.

O [`vercel.json`](../../vercel.json) define:

* a instalação com `npm ci --ignore-scripts`, porque a etapa de pós-instalação do `sharp`
  falha na imagem Linux da Vercel e não é necessária ao build;
* o comando de build `npm run build`, publicando `laps-signal-lab/dist/client`;
* a reescrita de todos os caminhos para `index.html`, para que o roteamento no navegador
  funcione.

Segredos do repositório: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## 2. Conexão entre frontend e backend

Um build de produção chama a API na própria origem, a menos que `VITE_API_BASE` seja
definida no momento do build (`laps-signal-lab/src/lib/api.ts`). Na Vercel, chamadas a
`/api/v1/*` na mesma origem são reescritas para `index.html`. Quando o backend tiver um
endereço público:

1. defina `VITE_API_BASE` com esse endereço no ambiente do projeto na Vercel e recompile;
2. inclua o domínio do frontend em `LAPS_CORS_ALLOWED_ORIGINS` no backend;
3. confirme que o cookie de sessão é aceito entre as duas origens.

O terceiro ponto exige verificação explícita. O cookie de sessão usa `SameSite=Lax`
([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)), e os navegadores não enviam
cookies `Lax` em requisições entre sites diferentes. Dois domínios registráveis distintos
impediriam, portanto, o login. Por esse motivo, os dois são publicados sob `lapslab.com.br`
([ADR 0010](adr/0010-single-domain-lapslab.md)): o frontend em `lapslab.com.br` e o backend
em um host do mesmo domínio, por exemplo `api.lapslab.com.br`. Nesse caso,
`LAPS_CORS_ALLOWED_ORIGINS` deve incluir `https://lapslab.com.br`.

**Cabeçalhos de segurança.** A Content Security Policy, o `frame-ancestors 'none'`, a política
de referência e a política de permissões são definidos pela API (`SecurityConfig`). As páginas
servidas pela Vercel não os recebem. Eles devem ser declarados no `vercel.json`, em `headers`,
com `connect-src` estendido ao endereço do backend, por exemplo
`connect-src 'self' https://api.lapslab.com.br`. Copiado sem alteração, o `connect-src 'self'`
bloquearia todas as chamadas à API.

## 3. Opções de hospedagem do backend

O repositório oferece dois caminhos prontos. Ambos constroem a mesma imagem do
[`Dockerfile`](../../Dockerfile) e a executam com um usuário sem privilégios.

### Opção A: servidor institucional com Docker Compose

```bash
cp .env.example .env      # valores de produção
docker compose up --build -d
```

Inicia o PostgreSQL 16 e a aplicação, com volumes persistentes para o banco
(`laps-db-data`) e para as mídias (`laps-uploads`). O endpoint de saúde é
`/actuator/health`. Coloque um proxy reverso com HTTPS à frente e ajuste
`LAPS_TRUSTED_PROXY_HOPS` ao número de proxies.

### Opção B: Render

O [`render.yaml`](../../render.yaml) declara um serviço web Docker (`laps-app`) e um
PostgreSQL gerenciado (`laps-db`), ambos no plano gratuito. As variáveis marcadas com
`sync: false` devem ser preenchidas no painel do Render. Limitações conhecidas do plano
gratuito:

* sem disco persistente: sem o Cloudinary, as mídias enviadas se perdem a cada nova
  implantação;
* o Brevo recusa chamadas de endereços IP não reconhecidos, de modo que as faixas de saída
  do Render precisam ser liberadas, ou os e-mails de verificação falham;
* `LAPS_TRUSTED_PROXY_HOPS` ainda não foi verificado no Render. Um valor baixo demais permite
  que um único cliente esgote o limite de login para todos os membros.

## 4. Antes da primeira implantação do backend

* Antes de aplicar as migrações a um banco já existente, execute a consulta de triagem da
  V29. Essa migração interrompe a inicialização se dois membros compartilharem o mesmo
  e-mail, sem distinção de maiúsculas.
* Faça backup do banco antes de aplicar migrações.
* Gere um `LAPS_JWT_SECRET` longo e aleatório; nunca reutilize o valor do `.env.example`.
* Execute a verificação descrita em [Primeiros passos](getting-started.md#6-verificação).

## Histórico

Foi tentada a implantação da aplicação inteira como serviço de contêiner na Vercel
(`89ee1b37`). O envio da imagem exige o Vercel Container Registry habilitado no projeto, e a
implantação voltou a ser apenas do frontend estático (`fc0730fb`).

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
