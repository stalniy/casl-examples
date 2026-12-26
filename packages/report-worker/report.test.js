import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ForbiddenError } from '@casl/ability';
import { read, request } from './access.js';

test('a completed report still requires current team membership', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'casl-reports-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  copyFileSync(new URL('./report.mjs', import.meta.url), join(cwd, 'report.mjs'));
  const cli = fileURLToPath(import.meta.resolve('@primitivesystemsdev/first-worker/examples/first-worker.mjs'));
  execFileSync(process.execPath, [cli, '--init', '--from', './report.mjs#total'], { cwd });
  const jobs = await import(pathToFileURL(join(cwd, 'first-job/client.mjs')).href);

  const owner = { id: 1, teamIds: [7] };
  const colleague = { id: 2, teamIds: [7] };
  const report = { id: 'march', ownerId: 1, teamId: 7, input: Buffer.from('[50,75]') };
  await assert.rejects(request(colleague, report, jobs), ForbiddenError);
  assert.equal(await request(owner, report, jobs), 'pending');
  assert.equal(await read(owner, report, jobs), 'pending');

  // A different process finishes the saved calculation. No second request is needed.
  execFileSync(process.execPath, ['first-job/worker.mjs', 'work-checked', report.id], {
    cwd, input: report.input
  });

  const formerMember = { id: 1, teamIds: [] };
  await assert.rejects(read(formerMember, report, jobs), ForbiddenError);
  await assert.rejects(read(colleague, report, jobs), ForbiddenError);
  assert.deepEqual(await read(owner, report, jobs), { totalCents: 125 });
});
