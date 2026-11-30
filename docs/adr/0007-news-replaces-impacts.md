# 0007. News replaces the Impacts module

* Status: Accepted
* Date: 2026-11-14 (migrations V34 and V35)
* Language: English · [Português (Brasil)](../pt-br/adr/0007-news-replaces-impacts.md)

## Context

The Impacts module let each member publish dated records of scholarships, awards and
contributions. The public profile redesign aimed to present people and their research rather
than volumes of activity, and prizes and scholarships were better communicated by the
laboratory as news.

## Decision

* News items are published by administrators only, with an image, tags, title, subtitle,
  associated people and an optional external link.
* Prizes and scholarships are news items with type tags, shown under "Prêmios e Bolsas".
* The Impacts API and table are removed entirely (V35), without migrating records.

## Consequences

* Members no longer publish such records themselves.
* The former specification is kept for the record in
  [`archive/impacts-api.md`](../archive/impacts-api.md).
