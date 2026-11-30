# Watch Logbook
<!-- travelers-watch logbook v1.2 · created by /checkwatch · bearing sections change only through /fixwatch · settings through /configwatch · closed only by a post-project review -->

> The bearing for this project. The Checkpoint log and the Path log are append-only history.
> Write each item clean: where an item came from goes in the Path log, not in the sections.

## Status
<!-- Bearing: confirmed | under review since <date> · <reason> | closed <date> · post-project review -->
- **Bearing:** confirmed
- **Checkpoint cadence:** every 3 commits or 2 sessions
- **Last checkpoint:** 2026-11-30 @ e67720d8

## Standard
- **Mode:** lens preset + rubric
- **Name:** Software lens + rubrica de documentação
- **Criteria:**
  - **Objective anchor:** cada documento planejado das três fases existe em pt-BR em docs/ e foi conferido contra o código em um commit indicado, até 21/12/2026
  - Toda afirmação técnica (versão, contagem, rota, papel) é verificável no código; nenhum fato desatualizado
  - Cada documento existe nos dois idiomas, com conteúdo equivalente e links cruzados; sem travessões nem marcas decorativas de traço
  - Estrutura em pirâmide invertida: resumo primeiro, detalhes em níveis mais profundos
  - Cada público tem um ponto de entrada claro: desenvolvedor, membro/administrador, institucional
  - Nenhum segredo, credencial ou dado pessoal (.env, banco) nos documentos
  - Documentação entra em commits pequenos e revisáveis, um documento ou seção por vez
  - Quando uma fase do Round 3 ou do plano JWT mudar comportamento documentado, o documento é atualizado na mesma fase
- **Boundary notes:** os documentos descrevem o tratamento de dados sob a LGPD, mas não certificam conformidade; isso exige um revisor qualificado.

## Context
- **Field / domain:** plataforma do LAPS (Laboratório de Aquisição e Processamento de Sinais, UEMA): site público, portal de membros e Central de Comando
- **Stakeholders:** Icaro (autor e decisor); orientador (revisor da documentação); futuros mantenedores (estudantes); membros e administradores do laboratório; UEMA e orientadores
- **Referenced works:** CLAUDE.md, SECURITY.md, laps-signal-lab/DESIGN.md, os três planos em docs/superpowers/plans, tasks/todo.md
- **Current state:** README.md e laps-api/README.md vazios; a única visão geral é o CLAUDE.md, em inglês, voltado a agentes e com fatos desatualizados (migrações, Render, papéis antigos); docs/impactos.md descreve uma API já removida
- **Evidence scanned:** README.md, laps-api/README.md, CLAUDE.md, SECURITY.md, DESIGN.md, docs/, tasks/plan.md, tasks/todo.md, git log (30), git status

## Scope
Documentação bilíngue do projeto LAPS, em tom acadêmico e profissional, para publicação no GitHub: inglês em docs/, pt-BR em docs/pt-br/, com os mesmos nomes de arquivo em inglês técnico; inclui arc42, C4 e ADRs; não abrange mudanças de código nem a tradução dos documentos de agentes e planos.

## Constraints
- Prazo final: 21/12/2026 (três semanas a partir de 30/11/2026)
- Fase 1 (mantenedores: README, instalação, arquitetura, deploy) até 07/12; Fase 2 (guia do portal e da Central de Comando) até 14/12; Fase 3 (visão institucional e LGPD) até 21/12
- Autor único: Icaro, com rascunhos do Claude; cada fase é aprovada antes da próxima
- Inglês na raiz de docs/, pt-BR em docs/pt-br/; README.md raiz em pt-BR com links para os dois idiomas; docs/superpowers permanece em inglês
- Documentos em inglês existentes são mantidos; CLAUDE.md continua em inglês, mas seus fatos desatualizados são corrigidos
- docs/impactos.md movido para docs/archive/impacts-api.md, mantido como histórico
- Frontend e backend publicados sob o domínio lapslab.com.br
- Sem travessões nem marcas decorativas de traço, como na interface do LAPS
- Somente documentação: nenhuma mudança de comportamento no código

## Problem
### Original problem
Quem não é o autor não tem como descobrir o que é o LAPS, como executá-lo, publicá-lo e mantê-lo, nem como usar o portal e a Central de Comando; o pouco que existe está em inglês e em parte errado.

### Final objective
Uma pasta docs/ em pt-BR com um ponto de entrada para cada um dos três públicos, cada fato conferido contra o código, concluída até 21/12/2026.

## Tools
- Markdown no repositório: versionado junto com o código e renderizado pelo GitHub
- Diagramas Mermaid: o GitHub renderiza, sem arquivos de imagem para manter sincronizados
- arc42 e modelo C4 (Mermaid): estrutura reconhecida para descrever a arquitetura, renderizada pelo GitHub
- ADRs: registro das decisões, com datas do histórico do git
- Claude Code e a Traveler's Watch: rascunhos a partir do código, com confirmação do autor

## Relations
- Problem ↔ Constraints: três públicos com um autor; Resolved: fases por público (desenvolvedores, usuários, UEMA), uma por semana
- CLAUDE.md desatualizado ↔ código (git log, tasks/todo.md); Resolved: corrigir os fatos no CLAUDE.md, em inglês
- Constraints ↔ trabalho em andamento: Round 3 e o plano JWT podem mudar autenticação, onboarding e /team durante a escrita, e três semanas para três fases é apertado *Accepted risk (PM).*

## Checkpoint log
<!-- one line per checkpoint, appended by /checkwatch: - <YYYY-MM-DD> @ <sha or ·> · <verdict> · <one-line reason> -->
- 2026-11-30 @ e67720d8 · On path · Fase 1 entregue nos dois idiomas antes de 07/12; reavaliação corrigiu 9 imprecisões e diagramas C4 ilegíveis; commit e67720d8 misturou código à documentação
- 2026-11-30 @ e67720d8 · Drifting · api-reference.md e database-schema.md novos só em inglês, fora do índice e com links quebrados; nenhum commit desde e67720d8 (13 arquivos staged, 2 untracked)
- 2026-11-30 @ e67720d8 · On path · deriva resolvida: README no padrão de sumário pedido pelo PM; api-reference, database-schema, testing, contributing e roadmap nos dois idiomas e indexados; 44 arquivos sem links quebrados; migrações e mapeamento validados em PostgreSQL 16.14; defeito /news (401) registrado

## Path log
### 2026-11-30 · Bearing set
- **Trigger:** initial /checkwatch
- **Proposed by:** Claude
- **Change:** bearing established
- **Reason:** início da documentação em pt-BR
- **Impact:** seções rascunhadas a partir das evidências (README e CLAUDE.md desatualizados, impactos.md obsoleto); prazo e fases definidos pelo PM; tensão de prazo aceita como risco
- **PM confirmation:** IDJ, 2026-11-30

### 2026-11-30 · Documentação bilíngue com arc42, C4 e ADRs
- **Trigger:** scope change
- **Proposed by:** PM
- **Change:** Scope passa a documentação bilíngue (docs/ em inglês, docs/pt-br/ em pt-BR) com arc42, C4 e ADRs; Standard troca "100% pt-BR" por equivalência entre idiomas e pirâmide invertida; Constraints de localização e do arquivo histórico atualizadas; orientador incluído como stakeholder; arc42, C4 e ADRs incluídos em Tools
- **Reason:** a documentação será publicada no GitHub e lida pelo orientador; exige tom acadêmico, estrutura reconhecida e versão em inglês
- **Impact:** Fase 1 ampliada; parte da Fase 3 (visão institucional) já coberta pelo arc42; prazo de 21/12 mantido
- **PM confirmation:** IDJ, 2026-11-30

### 2026-11-30 · Domínio lapslab.com.br
- **Trigger:** new information
- **Proposed by:** PM
- **Change:** Constraints: frontend e backend publicados sob lapslab.com.br
- **Reason:** domínio definido pelo PM
- **Impact:** resolve o risco do cookie SameSite=Lax entre domínios distintos, desde que o backend fique sob o mesmo domínio registrável; registrado na ADR 0010
- **PM confirmation:** IDJ, 2026-11-30
