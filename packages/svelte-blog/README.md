# CASL with Svelte 5 and a REST API

This example uses Svelte 5, SvelteKit, and CASL to build a blog where guests can read published articles, writers can manage their own articles, and admins can manage all articles.

The [root layout](src/routes/+layout.svelte) calls `provideAbility` from `@casl/svelte` and updates the shared ability with the API-provided session rules or the guest rules defined in [ability.ts](src/lib/ability.ts). The article list, detail page, and editor call `useAbility` to react to permission changes.

[session.ts](src/lib/session.ts) manages login and the browser session. [http.ts](src/lib/http.ts) handles JSON requests to the REST API, while [articles.ts](src/lib/articles.ts) calls the article endpoints and tags each record with `subject('Article', item)` so CASL can evaluate record-level conditions. The API also enforces authorization on its own requests.

SvelteKit uses file-based routing in [src/routes](src/routes). The app runs in the browser because it stores the session in local storage.

## Run locally

From the repository root, install the example, API, and Playwright dependencies.

```sh
pnpm --filter ./packages/svelte-blog --filter ./packages/fastify-ucast-sql-blog --filter ./packages/ui-tests install --frozen-lockfile
```

Initialize a SQLite database and start the Fastify API.

```sh
export IMPLEMENTATION=mikro DATABASE_URL=./blog-svelte.sqlite AUTH_SECRET=local-blog-secret SERVER_PORT=3000
pnpm --dir packages/fastify-ucast-sql-blog schema:mikro
pnpm --dir packages/fastify-ucast-sql-blog seed:mikro
pnpm --dir packages/fastify-ucast-sql-blog start
```

In another terminal, run `pnpm --dir packages/svelte-blog dev` and open [the journal](http://localhost:8080). Sign in as `writer@casl.io`, `another.writer@casl.io`, or `admin@casl.io` with password `123456`.

Vite proxies `/api` to `http://127.0.0.1:3000`. Set `API_PROXY_TARGET` to change the proxy target or `VITE_API_URL` to change the browser's API base URL.

Run `pnpm --dir packages/svelte-blog build` to build the static site into `dist`. Configure your host to serve `index.html` for client routes and forward `/api` to the backend.

## Run the UI tests

Keep the API and app running with the settings above.

```sh
pnpm --dir packages/ui-tests exec playwright install chromium
pnpm --dir packages/ui-tests test.blog.svelte
```
