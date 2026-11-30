# 0008. Frontend estático na Vercel, backend como está

* Situação: Aceita; host do backend ainda em aberto
* Data: 23/11/2026
* Idioma: [English](../../adr/0008-static-frontend-on-vercel.md) · Português (Brasil)

## Contexto

A implantação do monólito inteiro como serviço de contêiner na Vercel (`89ee1b37`) falhou,
pois o envio da imagem exige o Vercel Container Registry habilitado. O frontend precisava
estar no ar primeiro.

## Decisão

* O frontend é distribuído como o seu build compilado, `laps-signal-lab/dist/client`, e
  publicado na Vercel pelo workflow `vercel.yml` a cada push na `main`.
* Os serviços de backend são utilizados como estão: a mesma imagem Spring Boot e o banco
  PostgreSQL, sem modificações, em um host a ser definido (servidor institucional com Docker
  Compose, ou Render).

## Consequências

* Até que o backend seja implantado e `VITE_API_BASE` aponte para ele, as páginas de produção
  que dependem de dados não conseguem carregá-los.
* Frontend e backend passam a ser duas origens. Devem compartilhar um mesmo domínio
  registrável para que o cookie de sessão `SameSite=Lax` continue funcionando
  ([ADR 0002](0002-session-cookie-and-versioned-jwt.md)), e o backend deve incluir o frontend
  em `LAPS_CORS_ALLOWED_ORIGINS`.
* Em produção, isso se afasta parcialmente da [ADR 0001](0001-single-deployable-monolith.md);
  a imagem única continua disponível para auto-hospedagem.
