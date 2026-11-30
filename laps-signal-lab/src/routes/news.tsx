import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * English alias for Notícias. The page lives at /noticias, but /news is the
 * address people guess (and type) — without this it fell through to the 404
 * screen. `replace` keeps the alias out of the back-button history.
 */
export const Route = createFileRoute("/news")({
  beforeLoad: () => {
    throw redirect({ to: "/noticias", replace: true });
  },
});
