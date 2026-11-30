# Contribuição

**Idioma:** [English](../contributing.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

As alterações chegam à `main` por meio de um branch e de um pull request revisado. Todo push
na `main` publica o frontend na Vercel, de modo que a `main` deve estar sempre em condição de
ser implantada. Antes de um pull request, execute as verificações descritas em
[Testes](testing.md); uma mudança de comportamento atualiza a documentação nos dois idiomas;
uma mudança arquitetural vem acompanhada de um ADR. Problemas de segurança nunca são
relatados publicamente: siga o [`SECURITY.md`](../../SECURITY.md).

## 1. Fluxo de trabalho

1. Crie um branch a partir da `main` com o nome da alteração, por exemplo `fix/news-route-permission`.
2. Faça commits pequenos, cada um com um único propósito. Código, documentação e formatação
   ficam em commits separados.
3. Execute as verificações descritas em [Testes](testing.md#1-como-executar) e registre o
   resultado no pull request.
4. Abra um pull request para a `main` descrevendo o problema, a alteração e a evidência.
5. Integre após a revisão. O push na `main` aciona `.github/workflows/vercel.yml`, que
   publica o frontend.

**Mensagens de commit** seguem o padrão Conventional Commits, como no histórico recente:
`tipo(escopo): descrição`, com tipos como `feat`, `fix`, `docs`, `ci`, `chore`.

## 2. Convenções de código

**Comentários explicam o porquê, não o quê.** A maior parte dos trechos não óbvios do código
expõe o motivo de existir, muitas vezes nomeando o defeito que evita. Código novo segue a
mesma prática; um comentário que apenas repete o código é removido.

| Área | Convenção |
|---|---|
| Erros no backend | Lançar `ResponseStatusException`; o `GlobalExceptionHandler` o converte em resposta ([Referência da API](api-reference.md#erros)) |
| Testes do backend | JUnit e Mockito, objetos construídos com `new`, um `@DisplayName` por teste redigido como afirmação sobre um comportamento |
| Esquema | Uma nova migração Flyway com cabeçalho em prosa; uma migração aplicada nunca é editada ([ADR 0004](adr/0004-flyway-owns-the-schema.md)) |
| Autorização | A autoridade é resolvida a partir do banco a cada requisição; nunca ler um papel do token ([ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)) |
| Integrações | Um novo serviço externo degrada em vez de fazer a requisição falhar ([ADR 0005](adr/0005-degrade-external-integrations.md)) |
| Textos da interface | Escritos primeiro em português do Brasil, com traduções para inglês e francês; sem travessões |
| Código da interface | Componentes do portal ficam em `routes/portal.tsx`; componentes compartilhados, em `components/` |
| Design visual | Seguir o [`laps-signal-lab/DESIGN.md`](../../laps-signal-lab/DESIGN.md); apenas tema claro |

## 3. Documentação

* A documentação fica em `docs/` (inglês) e em `docs/pt-br/` (português do Brasil), com os
  mesmos nomes de arquivo. Uma alteração atualiza os dois idiomas no mesmo pull request.
* Os documentos não usam travessões, nem no texto nem como decoração.
* Cada página termina com o commit em que foi conferida contra o código; atualize-o quando a
  página for conferida novamente.
* Uma decisão arquitetural é registrada como novo ADR, a partir do modelo em
  [`adr/README.md`](adr/README.md). Um ADR aceito não é reescrito; um novo o substitui.

## 4. Dados e segredos

* Nunca versione o `.env` nem qualquer credencial. O `.env.example` relaciona as variáveis
  com valores vazios ou de exemplo.
* Nunca copie dados pessoais de membros reais para issues, pull requests, dados de teste ou
  documentação. Os registros de membros estão sujeitos à LGPD.
* Não crie contas em ambientes compartilhados sem a concordância da coordenação.

## 5. Relato de problemas

| Tipo | Canal |
|---|---|
| Vulnerabilidade de segurança | E-mail, conforme o [`SECURITY.md`](../../SECURITY.md); nunca uma issue pública |
| Defeito | Issue com os passos para reproduzir e os comportamentos esperado e observado |
| Proposta | Issue que exponha o problema, a evidência e o horizonte no [Roteiro](roadmap.md#6-como-propor-um-item) |

## Próximos documentos

[Testes](testing.md) · [Roteiro](roadmap.md) · [Decisões arquiteturais](adr/README.md)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
