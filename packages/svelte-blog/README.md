# CASL with Svelte 5 and a REST API

This example uses Svelte 5, Vite, and CASL to build a blog where guests can read published articles, writers can manage their own articles, and admins can manage all articles.

[App.svelte](src/App.svelte) calls `provideAbility` from `@casl/svelte` and updates the shared ability with the session's API-provided rules or the guest rules. The article list, detail page, and editor call `useAbility` to react to permission changes. [blog.ts](src/blog.ts) tags article records with `subject('Article', item)` so CASL can evaluate conditions on individual articles. The API also enforces authorization on its own requests.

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

## Run the UI tests

Keep the API and app running with the settings above.

```sh
pnpm --dir packages/ui-tests exec playwright install chromium
pnpm --dir packages/ui-tests test.blog.svelte
```
