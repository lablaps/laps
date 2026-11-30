# 0010. Domínio único: lapslab.com.br

* Situação: Aceita
* Data: 30/11/2026
* Idioma: [English](../../adr/0010-single-domain-lapslab.md) · Português (Brasil)

## Contexto

A [ADR 0008](0008-static-frontend-on-vercel.md) separa frontend e backend em duas origens. O
cookie de sessão usa `SameSite=Lax` ([ADR 0002](0002-session-cookie-and-versioned-jwt.md)),
que os navegadores não enviam em requisições entre sites diferentes. Um frontend em um
endereço `*.vercel.app` e um backend em outro domínio tornariam o login impossível.

## Decisão

Frontend e backend são publicados sob o domínio registrável `lapslab.com.br`. O frontend é
servido em `lapslab.com.br`. O backend é servido sob o mesmo domínio, por exemplo em um
subdomínio como `api.lapslab.com.br`; o nome exato do host é definido na implantação do
backend.

## Consequências

* As requisições do frontend ao backend são do mesmo site, de modo que o cookie de sessão
  `SameSite=Lax` é enviado e o login funciona sem enfraquecer a política do cookie.
* Continuam sendo de origens diferentes se o backend usar um subdomínio: `VITE_API_BASE` deve
  apontar para o endereço do backend, e `LAPS_CORS_ALLOWED_ORIGINS` deve incluir
  `https://lapslab.com.br`.
* O domínio deve ser configurado na Vercel para o frontend e no host do backend, ambos com
  HTTPS.
