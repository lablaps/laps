# Referência da API

**Idioma:** [English](../api-reference.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

A API é uma interface REST sob `/api/v1` que troca JSON sobre HTTPS e mantém a sessão em um
cookie. Os endpoints dividem-se em quatro grupos por nível de acesso: leituras públicas,
autenticação e convites, portal do membro e Central de Comando. Esta página relaciona cada
endpoint com a sua finalidade. Os campos de requisição e de resposta são definidos pelos
records Java declarados em cada controlador, que constituem o contrato de referência.

## 1. Convenções

| Aspecto | Regra |
|---|---|
| Caminho base | `/api/v1` |
| Formato | JSON. Envios de arquivo usam `multipart/form-data`, com um único campo chamado `file`. |
| Sessão | Cookie `laps_jwt` (`HttpOnly`, `Secure`, `SameSite=Lax`), definido pela entrada no sistema ou pelo cadastro por convite. Clientes em navegador devem enviar credenciais (`credentials: "include"`). |
| Níveis de acesso | Anônimo; `MEMBER`; `MANAGER`. O nível é recalculado a partir do banco a cada requisição ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)). |
| Identificadores | Membros e projetos aceitam o slug público ou o UUID; os demais recursos usam o UUID. |
| Paginação | Endpoints paginados aceitam `page` (a partir de 0) e `size`, e retornam um objeto de página do Spring Data (`content`, `number`, `size`, `totalElements`, `totalPages`). Os que aceitam `sort` estão indicados. |
| Contas bloqueadas | Um membro com senha temporária recebe `403` nas escritas do portal até trocar a senha. |

### Prova de trabalho

A entrada no sistema, a definição da primeira senha e o cadastro por convite exigem prova de
trabalho ([ADR 0009](adr/0009-authentication-abuse-controls.md)). O cliente obtém um desafio
em `GET /auth/challenge`, que retorna `nonce`, `difficultyBits` e `expiresInSeconds`. Em
seguida, procura uma cadeia `solution` tal que `SHA-256(nonce + ":" + solution)` comece com
pelo menos `difficultyBits` bits zero, e envia os dois valores como `powNonce` e
`powSolution`.

### Erros

Todo corpo de erro tem a forma `{ "code", "message", "timestamp" }`.

| Status | `code` | Causa típica |
|---|---|---|
| 400 | `validation_failed` | Um campo da requisição não passou na validação; `message` relaciona os campos |
| 400 | `bad_request` | Outra entrada inválida |
| 401 | `unauthenticated` | Credenciais inválidas |
| 401 | `unauthenticated_v3` | Ausência de sessão válida em caminho protegido (emitido pela cadeia de segurança) |
| 403 | `forbidden` | Nível de acesso insuficiente, ou conta bloqueada |
| 404 | `not_found` | Recurso inexistente |
| 409 | `conflict` | Violação de unicidade, como um e-mail já em uso |
| 410 | `gone` | Convite expirado ou já utilizado |
| 413 | `file_too_large` | Arquivo acima do limite de tamanho |
| 415 | `unsupported_media_type` | Arquivo de tipo não aceito |
| 429 | `rate_limited` | Limite de requisições atingido; o cabeçalho `Retry-After` informa a espera em segundos |

## 2. Leituras públicas

Acesso anônimo, apenas `GET`. Os dados de membros passam por `MemberPublicView`, que omite os
contatos ocultos, exceto quando quem consulta é administrador.

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/members` | Lista paginada de membros; filtros `role`, `status`; aceita `sort` |
| GET | `/members/{slugOrId}` | Perfil público de um membro |
| GET | `/projects` | Todos os projetos |
| GET | `/projects/{slugOrId}` | Um projeto |
| GET | `/publications` | Busca paginada; filtros `q`, `yearFrom`, `yearTo`, `memberId`, `status`, `type`, `hasDoi`; aceita `sort` |
| GET | `/areas` | Áreas de pesquisa |
| GET | `/professor` | Perfil institucional do coordenador do laboratório |
| GET | `/graph` | Nós e arestas da rede de colaboração |
| GET | `/news` | Notícias paginadas; filtros `category` (`AWARD`, `SCHOLARSHIP`, `NATIONAL`, `INTERNATIONAL`), `memberId`; tamanho de página padrão 12 |
| GET | `/news/{id}` | Uma notícia |

## 3. Autenticação e convites

Atendidos por uma cadeia de filtros separada e permissiva; o abuso é controlado por prova de
trabalho e limites de requisição, e não por sessão
([ADR 0009](adr/0009-authentication-abuse-controls.md)).

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/auth/challenge` | Emitir um desafio de prova de trabalho |
| POST | `/auth/login` | Entrar com `username` (slug) ou `email`, `password` e a prova de trabalho; define o cookie de sessão |
| POST | `/auth/set-password` | Definir a primeira senha de uma conta que não a possui; responde igualmente, exista a conta ou não |
| POST | `/auth/logout` | Remover o cookie de sessão |
| GET | `/invites/{token}` | Validar um convite |
| POST | `/invites/{token}/register` | Criar uma conta a partir de um convite, com prova de trabalho; define o cookie de sessão |

## 4. Portal do membro

Exige `MEMBER` ou `MANAGER`. Todos os caminhos referem-se ao membro autenticado.

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/me` | Perfil próprio e indicadores da conta |
| PUT | `/me` | Atualizar o perfil próprio |
| PUT | `/me/password` | Trocar a própria senha; renova a sessão |
| POST | `/me/email/request-verification` | Enviar um código de verificação ao e-mail de acesso (exibido na tela quando não há provedor de e-mail configurado) |
| POST | `/me/email/verify` | Confirmar o e-mail com o código |
| GET | `/me/advisors` | Membros aptos a orientar um projeto |
| GET | `/me/projects` | Vínculos próprios com projetos |
| PUT | `/me/projects` | Substituir os vínculos próprios com projetos |
| POST | `/me/projects/new` | Criar um projeto, com orientador opcional; título e descrição são traduzidos automaticamente |
| GET | `/me/publications` | Publicações próprias |
| POST | `/me/publications` | Submeter uma publicação à moderação |
| POST | `/me/media/photo` | Enviar a foto de perfil |
| POST | `/me/media/banner` | Enviar o banner do perfil (com retirada prevista, ver [Roteiro](roadmap.md)) |

## 5. Central de Comando

Exige `MANAGER`. Alterações em membros, credenciais e permissões são gravadas no registro de
auditoria ([ADR 0006](adr/0006-append-only-audit-log.md)).

**Membros e acesso**

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/admin/members` | Quadro completo de membros, com indicadores de conta e acesso de gestão |
| POST | `/admin/members` | Cadastrar um membro; retorna uma senha temporária |
| PUT | `/admin/members/{id}` | Atualizar o registro de um membro |
| DELETE | `/admin/members/{id}` | Excluir logicamente um membro |
| POST | `/admin/members/{id}/promote` | Alterar o papel acadêmico, com registro no histórico de papéis |
| PUT | `/admin/members/{id}/management-access` | Conceder ou revogar o acesso à Central de Comando |
| POST | `/admin/members/{id}/reset-password` | Emitir uma senha temporária e revogar todas as sessões |
| PUT | `/admin/members/{id}/projects` | Substituir os vínculos de um membro com projetos |
| GET | `/admin/auth-status` | Situação de senha e de verificação de e-mail de cada conta |
| POST | `/admin/invites` | Criar um convite para um papel acadêmico |

**Conteúdo**

| Método | Caminho | Finalidade |
|---|---|---|
| GET | `/admin/publications` | Todas as publicações, com os autores |
| POST | `/admin/publications` | Criar uma publicação com vínculos de autoria |
| PUT | `/admin/publications/{id}` | Atualizar uma publicação e os autores |
| DELETE | `/admin/publications/{id}` | Excluir uma publicação |
| GET | `/admin/publications/pending` | Submissões aguardando moderação |
| POST | `/admin/publications/{id}/approve` | Aprovar uma submissão |
| POST | `/admin/publications/{id}/reject` | Rejeitar uma submissão, com nota opcional |
| POST | `/admin/projects` | Criar um projeto |
| PUT | `/admin/projects/{id}` | Atualizar um projeto |
| PUT | `/admin/projects/{id}/members` | Substituir os participantes de um projeto |
| DELETE | `/admin/projects/{id}` | Excluir um projeto |
| POST | `/admin/news` | Publicar uma notícia |
| PUT | `/admin/news/{id}` | Atualizar uma notícia |
| DELETE | `/admin/news/{id}` | Excluir uma notícia |
| POST | `/admin/media/photo` | Enviar uma foto e retornar o seu endereço |
| GET | `/admin/audit` | Registro de auditoria, do mais recente ao mais antigo; `size` limitado a 200 |

## 6. Fora da API

| Caminho | Finalidade |
|---|---|
| `/actuator/health` | Verificação de saúde usada pelo Docker Compose e pelo Render |
| `/uploads/**` | Mídias gravadas em disco local quando o Cloudinary não está configurado |
| Rotas da interface | Quando a API serve o frontend, o `SpaController` retorna `index.html` para cada rota da aplicação de página única |

## Próximos documentos

[Esquema do banco de dados](database-schema.md) · [Arquitetura: visão de execução](architecture/README.md#6-visão-de-execução)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
