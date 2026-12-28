# 0002 Use React with TanStack Router and TanStack Query

## Status

Accepted

## Context

SGI needs a front end that is reactive and easy to deploy for small businesses. It does not need server-side caching or SEO.

## Decision

The chosen stack is:

- React: a reactive front end with a mature ecosystem.
- TanStack Router: a type-safe router for React.
- TanStack Query: simplifies data fetching and caching.

Next.js and TanStack Start were discarded because their features are not useful for a client-side app.

## Consequences

- Positive: reactive by default, fast UI development, and type-safe data in loaders.
- Negative: render cascades can affect performance, and SEO is poor if a public portal is needed.
