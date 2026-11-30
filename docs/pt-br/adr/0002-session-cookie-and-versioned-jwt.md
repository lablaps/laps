# 0002. Cookie de sessão com JWT versionado

* Situação: Aceita
* Data: 14/11/2026 (versão de autenticação, migração V33); sessão em cookie desde 24/05/2026
* Idioma: [English](../../adr/0002-session-cookie-and-versioned-jwt.md) · Português (Brasil)

## Contexto

Um token legível por JavaScript pode ser roubado por qualquer script injetado na página. Um
token cujas declarações são tomadas como verdadeiras continua concedendo um privilégio
revogado até expirar. Um token que não pode ser revogado sobrevive a uma troca de senha.

## Decisão

* A sessão é um JWT assinado em um cookie com os atributos `HttpOnly`, `Secure` (em HTTPS) e
  `SameSite=Lax`. O token não é devolvido no corpo da resposta.
* O token carrega apenas o identificador do membro e uma versão de autenticação. A validade
  padrão é de uma hora (`LAPS_JWT_TTL=PT1H`).
* O `JwtAuthFilter` carrega o membro a cada requisição, recusa o token se a sua versão diferir
  da armazenada e recalcula a autoridade.
* Uma troca de senha pelo membro ou uma redefinição por um administrador incrementa a versão.
* Os tokens CSRF estão desativados; a proteção vem do `SameSite=Lax` combinado com alterações
  de estado apenas por métodos diferentes de GET.

## Consequências

* Rebaixamentos e trocas de senha valem a partir da requisição seguinte.
* Uma leitura no banco por requisição autenticada.
* Frontend e API precisam estar no mesmo site. Se forem implantados em domínios registráveis
  distintos, os navegadores não enviarão o cookie e o login falhará
  ([Implantação](../deployment.md#2-conexão-entre-frontend-e-backend)).
