# 0005. Integrações externas degradam em vez de falhar

* Situação: Aceita
* Data: 24/05/2026
* Idioma: [English](../../adr/0005-degrade-external-integrations.md) · Português (Brasil)

## Contexto

O laboratório não pode garantir contas pagas para serviços de mídia, e-mail ou tradução, e um
ambiente local ou de teste geralmente não dispõe de nenhum deles.

## Decisão

Cada integração possui uma alternativa local, e a sua ausência nunca faz falhar a requisição
do usuário:

| Integração | Alternativa |
|---|---|
| Cloudinary | Arquivos gravados em `LAPS_MEDIA_DIR` |
| Brevo ou Resend | Código de verificação exibido na tela |
| MyMemory | Texto original em português mantido |

## Consequências

* A plataforma funciona apenas com o banco de dados configurado.
* Exibir códigos de verificação na tela só é aceitável onde não há e-mail; uma implantação de
  produção deve configurar um provedor de e-mail.
* O armazenamento local de mídia exige um volume persistente.
