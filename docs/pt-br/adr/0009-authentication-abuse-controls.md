# 0009. Controles contra abuso na autenticação

* Situação: Aceita
* Data: 15/08/2026
* Idioma: [English](../../adr/0009-authentication-abuse-controls.md) · Português (Brasil)

## Contexto

Login, definição de senha e cadastro por convite são endpoints públicos. O endereço que
recebe um código de verificação é um campo editado pelo próprio membro, de modo que o envio
irrestrito transformaria a plataforma em um retransmissor de e-mails.

## Decisão

* **Prova de trabalho:** o navegador resolve um desafio de `/api/v1/auth/challenge` antes do
  login, da definição de senha e do cadastro por convite.
* **Limite de requisições por duas chaves** no `AuthRateLimiter`, por endereço IP e por
  conta, com espaço de chaves limitado (padrão de 10 tentativas por minuto e bloqueio de 60
  segundos).
* **Orçamento de e-mails** no `EmailSendBudget`: 60 segundos entre mensagens, 5 por conta por
  dia, 200 por dia no total.
* O endereço IP do cliente é obtido conforme `LAPS_TRUSTED_PROXY_HOPS`.

## Consequências

* Tentativas automatizadas tornam-se lentas e custosas.
* Um `LAPS_TRUSTED_PROXY_HOPS` incorreto ou permite que clientes falsifiquem o próprio
  endereço, ou agrupa todos os clientes sob o endereço do proxy, de modo que um único cliente
  poderia bloquear o login de todos. O valor deve ser verificado em cada host.
