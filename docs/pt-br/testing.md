# Testes

**Idioma:** [English](../testing.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

O backend tem 177 testes automatizados em 32 classes, todos aprovados, e nenhum deles requer
banco de dados. O frontend não tem testes automatizados; as suas verificações são a checagem
de tipos, o lint e o build de produção. Nenhuma integração contínua executa essas
verificações, de modo que todas são feitas manualmente antes de integrar uma alteração. Esta
página descreve o que os testes cobrem, como executá-los e onde estão as lacunas.

## 1. Como executar

```bash
cd laps-api && mvn -Dskip.frontend=true test      # backend, em menos de um minuto

cd laps-signal-lab
npx tsc --noEmit                                   # verificação de tipos
npm run lint                                       # ESLint, com regras de formatação
npm run build                                      # build de produção
```

A opção `-Dskip.frontend=true` é obrigatória: sem ela, o build do Maven executa `npm ci` no
módulo do frontend e apaga o seu `node_modules`.

## 2. Testes do backend

**Estilo.** Os testes usam JUnit 5 com Mockito e AssertJ. Os objetos são construídos com
`new`, sem contexto Spring, de modo que a suíte é rápida e dispensa infraestrutura. Cada teste
tem um `@DisplayName` redigido como afirmação sobre um comportamento, por exemplo "the shell
fallback does not swallow API, upload or actuator paths".

**Distribuição** no commit `e67720d8`:

| Pacote | Classes | Testes | Assuntos principais |
|---|---|---|---|
| `security` | 12 | 60 | Entrada no sistema, cookies, JWT e a sua versão, prova de trabalho, limites de requisição, lista de administradores, IP do cliente atrás de proxies, hash de tokens |
| `portal` | 5 | 36 | Reivindicação e verificação de e-mail, troca de senha, vínculos com projetos, submissão de publicações |
| `news` | 3 | 19 | Validação de entrada, regras do serviço, contrato da migração |
| `admin` | 3 | 18 | Acesso de gestão, autoria de publicações, intercâmbio |
| `web` | 1 | 18 | Encaminhamento das rotas da interface para `index.html` |
| Raiz | 2 | 9 | Teste de fumaça do contexto da aplicação; remoção do módulo Impactos |
| `config` | 1 | 5 | Conversão do `DATABASE_URL` do Render |
| `email` | 1 | 5 | Orçamento de envio de e-mails |
| `member` | 2 | 3 | Contratos das migrações de permissões e de versão de sessão |
| `publication` | 1 | 3 | Visibilidade de publicações não aprovadas |
| `roletracking` | 1 | 1 | Transições de papel |
| **Total** | **32** | **177** | |

**Dois tipos especiais de teste.**

* `ApplicationContextSmokeTest` é o único teste que inicia a aplicação. Usa um banco H2 em
  memória, com o esquema gerado a partir das entidades e o Flyway desativado, porque as
  migrações são escritas para o PostgreSQL.
* Os testes de contrato de migração (`*MigrationContractTest`) leem o texto SQL de uma
  migração e verificam propriedades dele, como a presença de uma restrição. Não o executam.

## 3. Verificações do frontend

| Verificação | Comando | Situação em `e67720d8` |
|---|---|---|
| Tipos | `npx tsc --noEmit` | Aprovada |
| Lint | `npm run lint` | 589 erros, dos quais 576 de formatação, resolvidos por `npm run lint -- --fix` |
| Build | `npm run build` | Gera `dist/client` |

## 4. Lacunas

| Lacuna | Consequência | Solução sugerida |
|---|---|---|
| Ausência de integração contínua | Uma regressão pode chegar à `main` sem ser notada | Um workflow que execute os quatro comandos acima em cada pull request |
| Nenhum teste executa as migrações | Uma migração que falhe no PostgreSQL só é descoberta na implantação | Um teste com Testcontainers, ou um job de CI com serviço PostgreSQL, que inicie a aplicação contra um banco vazio |
| O mapeamento do Hibernate nunca é validado contra o esquema migrado | Uma divergência impede a inicialização em produção (`ddl-auto: validate`) | O mesmo teste acima |
| Nenhum teste compara as regras de segurança com as rotas da interface | `/news` é encaminhada pelo `SpaController`, mas não é liberada no `SecurityConfig`; um visitante anônimo recebe 401 na implantação em imagem única | Um teste que solicite cada rota da interface anonimamente, passando por toda a cadeia de filtros |
| Ausência de testes no frontend | O comportamento da interface só é verificado manualmente | Testes de componentes para os formulários do portal e da Central de Comando e, depois, testes de ponta a ponta para entrada no sistema e convite |

A segunda e a terceira lacunas foram verificadas manualmente em 30/11/2026: a aplicação
iniciou contra um banco PostgreSQL 16.14 vazio, o Flyway aplicou as 35 migrações e o
Hibernate aceitou o esquema ([Esquema do banco de dados](database-schema.md)). A mesma
execução confirmou o defeito em `/news`.

## Próximos documentos

[Contribuição](contributing.md) · [Primeiros passos](getting-started.md)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
