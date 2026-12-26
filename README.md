# CASL Examples

This repository is a monorepo of [CASL](https://github.com/stalniy/casl) examples. Examples illustrate integrations with major frameworks. This repository uses [pnpm](https://pnpm.js.org/) to manage all examples as a monorepo but you are not restricted to use pnpm. If you are interested in particular example, just navigate to its folder and use whatever package manager you like.

You can find examples in [packages](./packages) folder. See `README.md` of the specific example for details.

## Examples

Currently this repository contains the next examples:

| Example                                      |  Description                              | Demo      |
|----------------------------------------------|-------------------------------------------|-----------|
| [CASL hello world](./packages/hello-world)   | hello world example to start playing with | [CASL HelloWorld]          |
| [CASL report worker](./packages/report-worker) | Check team membership again before reading a completed report |  |
| [CASL React todo](./packages/react-todo)     | user roles in Todo app | [CASL React Todo] |
| [CASL React blog](./packages/react-blog)     | ACL in Blog app  with REST API |  |
| [CASL Angular todo](./packages/angular-todo) | user roles in Todo app | [CASL Angular Todo] |
| [CASL Vue todo](./packages/vue-todo)         | user roles in Todo app | [CASL Vue Todo] |
| [CASL Vue blog](./packages/vue-blog)  | ACL in Blog app with REST API |  |
| [CASL Svelte blog](./packages/svelte-blog)  | ACL in Blog app with REST API |  |
| [CASL Express API](./packages/express-blog)  | ACL in REST API for Blog app |  |
| [CASL FeathersJS API](./packages/feathersjs-blog)  | ACL in Feathers services for Blog app |  |
| [CASL Fastify+Prisma API](./packages/fastify-prisma-blog)  | ACL in REST API for Blog app |  |
| [CASL Fastify+UCAST SQL API](./packages/fastify-ucast-sql-blog)  | ACL in REST API for Blog app with MikroORM, TypeORM, Sequelize, Objection and Drizzle ORM (1.x RC) |  |

[CASL HelloWorld]: https://stackblitz.com/fork/github/stalniy/casl-examples/tree/master/packages/hello-world
[CASL React Todo]: https://stackblitz.com/fork/github/stalniy/casl-examples/tree/master/packages/react-todo
[CASL Angular Todo]: https://stackblitz.com/fork/github/stalniy/casl-examples/tree/master/packages/angular-todo
[CASL Vue Todo]: https://stackblitz.com/fork/github/stalniy/casl-examples/tree/master/packages/vue-todo


## Want to contribute?

Want to file a bug, contribute some code, or full example? Excellent! Read up on guidelines for [contributing].

[contributing]: https://github.com/stalniy/casl/blob/master/CONTRIBUTING.md

## License

All examples are published by [MIT license](./LICENSE)
