# 0001. Monólito com artefato único

* Situação: Aceita
* Data: 24/05/2026
* Idioma: [English](../../adr/0001-single-deployable-monolith.md) · Português (Brasil)

## Contexto

A plataforma é mantida por uma pessoa de cada vez e precisa funcionar em infraestrutura
gratuita ou institucional. Serviços separados de frontend e backend exigiriam duas
implantações, configuração entre origens e versões coordenadas.

## Decisão

O frontend React é compilado para o diretório `static/` da aplicação Spring Boot durante o
build da imagem ([`Dockerfile`](../../../Dockerfile), em três estágios). Um único artefato
serve a API REST e a interface a partir da mesma origem.

## Consequências

* Requisições na mesma origem: sem configuração de CORS no caminho normal, e o cookie de
  sessão funciona sem considerações entre sites.
* Uma única imagem para construir, implantar e reverter.
* O frontend ainda pode ser compilado e publicado separadamente, como faz a
  [ADR 0008](0008-static-frontend-on-vercel.md).
