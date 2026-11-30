# Roteiro

**Idioma:** [English](../roadmap.md) · Português (Brasil) · [Índice da documentação](README.md)

## Resumo

Este roteiro expõe os caminhos possíveis da plataforma a partir do seu estado atual, em três
horizontes. O primeiro coloca em produção, com segurança, o que já existe. O segundo conclui
o trabalho já planejado. O terceiro propõe direções nas quais a plataforma pode crescer como
sistema de informação de um grupo de pesquisa. Os itens dos dois primeiros horizontes vêm dos
[riscos e dívida técnica](architecture/README.md#11-riscos-e-dívida-técnica) e dos documentos
de planejamento em [`tasks/`](../../tasks/todo.md). Os do terceiro são propostas: cada um
exige uma decisão da coordenação do laboratório antes do início do trabalho.

## 1. Posicionamento

Sistemas de gestão universitária costumam tratar de matrícula, disciplinas, notas, horários e
registros funcionais. O LAPS não é um sistema desse tipo e não deve se tornar um. Essas
funções pertencem aos sistemas institucionais da universidade, e duplicá-las criaria um
segundo registro, inconsistente, de dados acadêmicos. O domínio da plataforma é o grupo de
pesquisa: as pessoas e a sua trajetória no laboratório, os projetos, as publicações, as
notícias e os reconhecimentos. As direções abaixo aprofundam esse domínio, em vez de avançar
sobre o da universidade.

## 2. Horizonte 1: estabilizar e implantar

Pré-requisito para todo o restante, na ordem de execução.

| # | Item | Motivo | Fonte |
|---|---|---|---|
| 1.1 | Liberar `/news` no `SecurityConfig` e remover a regra de `GET /api/v1/export` | A primeira retorna 401 a visitantes anônimos na implantação em imagem única; a segunda exporia qualquer exportação futura | [Testes](testing.md#4-lacunas), [§11](architecture/README.md#11-riscos-e-dívida-técnica) |
| 1.2 | Declarar cabeçalhos de segurança para o frontend na Vercel | As páginas são servidas sem política de segurança de conteúdo nem proteção contra enquadramento | [Implantação](deployment.md) |
| 1.3 | Criar um workflow de integração contínua: testes do backend, verificação de tipos, lint, build | Nenhuma verificação é executada automaticamente | [Testes](testing.md#4-lacunas) |
| 1.4 | Commit de formatação e, depois, os erros de lint restantes | O lint passa a servir como critério de integração | [Testes](testing.md#3-verificações-do-frontend) |
| 1.5 | Escolher o provedor do backend e implantar a API e o banco sob `lapslab.com.br` | As páginas de dados em produção não carregam conteúdo | [ADR 0008](adr/0008-static-frontend-on-vercel.md), [ADR 0010](adr/0010-single-domain-lapslab.md) |
| 1.6 | Antes da primeira migração sobre dados existentes: executar a consulta de triagem da V29, gerar um snapshot, implantar, verificar | A V29 impede a inicialização se dois e-mails diferirem apenas em maiúsculas e minúsculas | `tasks/todo.md`, tarefa 8 |
| 1.7 | Verificação de ponta a ponta, anônima e autenticada, na plataforma implantada | Ponto de verificação pendente do plano de papéis | `tasks/todo.md` |

## 3. Horizonte 2: concluir o trabalho planejado

| # | Item | Fonte |
|---|---|---|
| 2.1 | Página da equipe: níveis acadêmicos como hierarquia, com a rede de colaboração abaixo; graduandos agrupados por curso | `tasks/todo.md`, rodada 3, fase 11 |
| 2.2 | Membros alteram o próprio curso de graduação no portal | Rodada 3, fase 12 |
| 2.3 | Ingresso a partir do e-mail; troca de senha sugerida, e não obrigatória | Rodada 3, fase 13 |
| 2.4 | Campo próprio para o Google Acadêmico no perfil do membro | Rodada 1, fase 4 ([plano do perfil](../superpowers/plans/2026-11-14-public-profile-and-credibility.md)) |
| 2.5 | Envio que substitua as fotos circulares legadas | Rodada 1, fase 5 |
| 2.6 | Retirar o editor de banner e, depois, as colunas de banner e `POST /me/media/banner` | Rodada 1, fase 6 |
| 2.7 | Banco de dados como fonte única para publicações e áreas de pesquisa | Rodada 1, fase 8 |
| 2.8 | Corrigir os avisos de hooks em `admin.tsx`, remover código morto e o `bun.lock` não utilizado | Rodada 1, fase 7 |
| 2.9 | Corrigir ou remover `laps-signal-lab/Dockerfile` | [§11](architecture/README.md#11-riscos-e-dívida-técnica) |
| 2.10 | Atualizar para o Spring Boot 4; a 3.5 é a última linha 3.x | §11 |
| 2.11 | Atualizar `tasks/todo.md`: o endurecimento de sessão que ele lista como pendente já está implementado ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md)) | §11 |

## 4. Horizonte 3: direções de crescimento

Cada direção informa o que existe hoje, o que acrescentaria e a decisão que exige.

### 4.1 Trajetória acadêmica e orientação

**Hoje.** `role_history` registra cada período em que um membro ocupou um papel acadêmico,
com datas; a permissão `ADVISE_PROJECTS` indica quem pode orientar; os projetos registram a
participação como `LEAD`, `CO_LEAD` e `RESEARCHER`.
**Direção.** Uma visão interna da trajetória de cada membro no laboratório (ingresso,
transições, conclusão) e a orientação como registro explícito entre membros, e não como
inferência a partir dos projetos.
**Decisão.** Quais dados de orientação o laboratório deseja manter, e com qual base legal.

### 4.2 Metadados bibliográficos por identificador

**Hoje.** As publicações são digitadas manualmente, com DOI opcional; os membros podem
vincular o currículo Lattes; um campo para o Google Acadêmico está planejado.
**Direção.** Completar uma publicação a partir do DOI, por meio de um serviço público de
metadados bibliográficos, e registrar o ORCID iD de cada membro, reduzindo a digitação e os
erros.
**Decisão.** Qual serviço utilizar. Como toda integração, ele deve degradar em vez de fazer a
requisição falhar ([ADR 0005](adr/0005-degrade-external-integrations.md)).

### 4.3 Relatórios institucionais

**Hoje.** Os dados necessários aos relatórios existem (publicações por ano e tipo, projetos,
papéis acadêmicos ao longo do tempo), mas não há como extraí-los. Uma regra de segurança
para `GET /api/v1/export` permanece sem endpoint correspondente.
**Direção.** Uma exportação restrita a administradores, para um período escolhido, em
formatos adequados a relatórios institucionais e de agências de fomento. Em coerência com a
direção do site, esses números pertencem a relatórios internos, e não a contadores nos
perfis públicos.
**Decisão.** Os formatos e períodos exigidos pela coordenação e pelo programa de
pós-graduação.

### 4.4 Governança de dados pessoais (LGPD)

**Hoje.** Os membros são excluídos logicamente; indicadores de visibilidade controlam quais
contatos são públicos; o registro de auditoria é somente de inclusão.
**Direção.** Exportação, pelo próprio membro, dos seus dados; um prazo de retenção definido
após a saída do membro; a base legal registrada para cada categoria de dados. Um ponto exige
decisão antes de tudo isso: o registro de auditoria grava o conteúdo das requisições, que
pode incluir nomes e e-mails, em uma tabela da qual o banco proíbe exclusões. Pedidos de
eliminação e a integridade da trilha de auditoria precisam ser conciliados, por exemplo
registrando identificadores em vez de valores.
**Decisão.** Prazos de retenção e bases legais, com o encarregado de dados da universidade.
Esta direção se liga à documentação institucional prevista para a terceira fase.

### 4.5 Acessibilidade

**Hoje.** Não há registro de avaliação de acessibilidade.
**Direção.** Avaliar o site público e o portal segundo as WCAG 2.2, nível AA, e corrigir o que
for encontrado. A legislação brasileira exige acessibilidade nos sítios mantidos por órgãos
públicos (Lei nº 13.146/2015, art. 63).
**Decisão.** Nenhuma além do agendamento.

## 5. Orientações para o trabalho futuro

Estes princípios mantêm o trabalho novo coerente com as decisões já tomadas.

1. **Mudar a arquitetura apenas por meio de um ADR.** Para rever uma decisão, como o artefato
   único ([ADR 0001](adr/0001-single-deployable-monolith.md)), redija um novo registro que a
   substitua.
2. **Nunca editar uma migração aplicada.** Toda mudança de esquema é uma nova migração com
   cabeçalho em prosa ([ADR 0004](adr/0004-flyway-owns-the-schema.md)).
3. **Integrações degradam.** Um serviço externo ausente ou com falha nunca faz a requisição
   falhar ([ADR 0005](adr/0005-degrade-external-integrations.md)).
4. **A autoridade vem do banco.** Nunca confiar em um papel transportado pelo token
   ([ADR 0002](adr/0002-session-cookie-and-versioned-jwt.md),
   [ADR 0003](adr/0003-academic-roles-separate-from-permissions.md)).
5. **Manter a direção do site.** A pessoa antes dos números: nenhum contador de volume nos
   perfis, apenas tema claro, nenhum travessão nos textos da interface e nos documentos.
6. **Uma fase de cada vez.** Cada fase é aprovada pela coordenação antes do início da
   seguinte.
7. **A documentação acompanha o código.** Uma mudança de comportamento atualiza a
   documentação nos dois idiomas, na mesma alteração ([Contribuição](contributing.md)).

## 6. Como propor um item

Abra uma issue que exponha o problema, a evidência e o horizonte a que pertence. Um item que
altere a arquitetura inclui um rascunho de ADR. A coordenação aprova o item e a sua posição
na ordem antes do início do trabalho.

## Próximos documentos

[Contribuição](contributing.md) · [Arquitetura: riscos](architecture/README.md#11-riscos-e-dívida-técnica)

*Conferido contra o código no commit `e67720d8` (30/11/2026).*
