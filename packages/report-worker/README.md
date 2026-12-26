# Check access again when a background report is ready

A team member requests a report and leaves the team while it runs. Should the original requester still be able to download it?

In [access.js](./access.js) the caller must own the report **and** belong to its team. The app checks both conditions before saving a request and again before showing its status or result. The worker can finish even if the requester has lost access.

Use Node 24.24+ on 24.x or 26.15.1+ on 26.x. The workspace root pins an older Node version. Run these commands inside `packages/report-worker`, where Volta selects Node 24.24.0.

```sh
npm install --ignore-scripts
npm test
```

The [test](./report.test.js) uses a temporary SQLite queue. A separate process totals two invoices. A colleague and the former member get `ForbiddenError`. With membership restored, the owner reads 125 cents from the same job. No account or server is needed.

Try removing the `teamId` condition. The former member's test should fail. Removing `ownerId` instead breaks the colleague check.

In a real app, load the user and memberships from the current session on every request. Load the immutable input and unique job ID from your own records. Never take those permissions or owner IDs from the request body. The small sum here makes it easy to check the result. Keep quick calculations in the request in a real app.
